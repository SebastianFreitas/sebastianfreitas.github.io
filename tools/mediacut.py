#!/usr/bin/env python3
"""Review sheets and encodes for the game-page media (clips, posters, pictures).

  py -3 tools/mediacut.py probe [--slug s]
  py -3 tools/mediacut.py sheet <run> [--slug s]
  py -3 tools/mediacut.py encode <run> <picks.json>
  py -3 tools/mediacut.py apply <run> <picks.json> --owner-ok

Everything is written under <sebas>/media-work/<run>/ (a run given as a path must
not be inside the repo). Nothing enters media/ except `apply --owner-ok`.
Needs ffmpeg and ffprobe on PATH and Pillow only.
"""
import argparse, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parent.parent
MAIN = ROOT.parents[2] if ROOT.parent.name == "worktrees" else ROOT   # the repo the worktree belongs to
MEDIA_WORK = MAIN.parent / "media-work"
SLUGS = ["conclusus", "heavylight", "sector-zero", "voidscape"]
REF = re.compile(r"media/([\w-]+)/([\w.-]+\.(?:mp4|jpg|webp))")
LAPLACE = ImageFilter.Kernel((3, 3), [0, 1, 0, 1, -4, 1, 0, 1, 0], scale=1, offset=128)


def inside(p, base):
    try:
        p.resolve().relative_to(base.resolve())
        return True
    except ValueError:
        return False


def run_dir(run, make=True):
    p = Path(run) if re.search(r"[\\/:]", run) else MEDIA_WORK / run
    p = p.resolve()
    for repo in {ROOT, MAIN}:
        if inside(p, repo):
            sys.exit(f"refused: {p} is inside the repo ({repo}); output goes under {MEDIA_WORK}")
    if make:
        p.mkdir(parents=True, exist_ok=True)
    return p


def sh(args, check=True):
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if check and r.returncode:
        sys.exit(f"failed: {' '.join(map(str, args))}\n{r.stderr[-600:]}")
    return r


def page_refs(slug):
    """Clips, pictures and posters tools/gp/<slug>.body.html references (the body sits in projects/ so its ../media paths match; og.jpg skipped)."""
    html = (ROOT / "tools" / "gp" / f"{slug}.body.html").read_text(encoding="utf-8")
    seen = {}
    for s, f in REF.findall(html):
        if s == slug and f != "og.jpg":
            seen[f] = 1
    clips = sorted(f[:-4] for f in seen if f.endswith(".mp4"))
    pics = sorted(f for f in seen if f.endswith(".webp"))
    posters = sorted(f for f in seen if f.endswith(".jpg") and f[:-4] in clips)
    return clips, pics, posters


def slugs_of(a):
    return [a.slug] if a.slug else SLUGS


def vinfo(path):
    r = sh(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
            "stream=width,height:format=duration,bit_rate,size", "-of", "json", str(path)])
    j = json.loads(r.stdout)
    s, f = j["streams"][0], j["format"]
    return {"w": s["width"], "h": s["height"], "dur": round(float(f["duration"]), 2),
            "kbps": round(int(f.get("bit_rate", 0)) / 1000), "bytes": int(f["size"])}


def band_box(path, w, h, dur):
    """Union of cropdetect boxes over three 2 s windows: the picture area inside the black band."""
    x0, y0, x1, y1 = w, h, 0, 0
    for k in (0.2, 0.5, 0.8):
        r = sh(["ffmpeg", "-hide_banner", "-ss", f"{dur * k:.2f}", "-t", "2", "-i", str(path),
                "-vf", "cropdetect=limit=24:round=2:reset=0", "-an", "-f", "null", "-"], check=False)
        m = re.findall(r"crop=(\d+):(\d+):(\d+):(\d+)", r.stderr)
        if m:
            cw, ch, cx, cy = map(int, m[-1])
            x0, y0, x1, y1 = min(x0, cx), min(y0, cy), max(x1, cx + cw), max(y1, cy + ch)
    if x1 <= x0 or y1 <= y0:
        return [0, 0, w, h]
    return [x0, y0, x1 - x0, y1 - y0]


def cmd_probe(a):
    out = {}
    for slug in slugs_of(a):
        clips, pics, posters = page_refs(slug)
        d = {"clips": {}, "pictures": {}, "posters": posters}
        for c in clips:
            p = ROOT / "media" / slug / f"{c}.mp4"
            i = vinfo(p)
            i["band"] = band_box(p, i["w"], i["h"], i["dur"])      # [x, y, w, h]
            sd = ROOT / "media" / slug / "sd" / f"{c}.mp4"
            if sd.exists():
                i["sd"] = vinfo(sd)
            d["clips"][c] = i
            print(f"{slug}/{c}.mp4 {i['w']}x{i['h']} {i['dur']}s {i['kbps']}kbps band {i['band']}")
        for n in pics:
            with Image.open(ROOT / "media" / slug / n) as im:
                d["pictures"][n] = {"w": im.width, "h": im.height}
            print(f"{slug}/{n} {im.width}x{im.height}")
        out[slug] = d
        print(f"== {slug}: {len(clips)} clips, {len(pics)} pictures, {len(posters)} posters")
    rd = run_dir(a.run)
    (rd / "probe.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    print("wrote", rd / "probe.json")


# ---- sheet -----------------------------------------------------------

BG = (18, 18, 22)


def label(im, xy, text, fill=(0, 0, 0)):
    d = ImageDraw.Draw(im)
    b = d.textbbox(xy, text)
    d.rectangle((b[0] - 3, b[1] - 2, b[2] + 3, b[3] + 2), fill=fill)
    d.text(xy, text, fill=(255, 255, 255))


def score(im):
    g = im.convert("L")
    br = ImageStat.Stat(g).mean[0]
    sharp = ImageStat.Stat(g.filter(LAPLACE)).var[0]
    return sharp * min(1.0, br / 60) * (1.0 if br < 230 else 0.3), br, sharp


def candidates(path, dur, tmp):
    """Six frames: the best (brightness x sharpness) of three samples in each sixth of the clip."""
    lo, hi = dur * 0.03, dur * 0.97
    seg = (hi - lo) / 6
    out = []
    for k in range(6):
        best = None
        for f in (0.2, 0.5, 0.8):
            t = lo + seg * (k + f)
            fp = tmp / "f.png"
            sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", f"{t:.3f}", "-i", str(path),
                "-frames:v", "1", str(fp)])
            im = Image.open(fp).convert("RGB")
            im.load()
            s, br, sharp = score(im)
            if best is None or s > best[0]:
                best = (s, t, br, sharp, im)
        out.append(best)
    return out


def clip_block(slug, name, tmp):
    p = ROOT / "media" / slug / f"{name}.mp4"
    i = vinfo(p)
    box = band_box(p, i["w"], i["h"], i["dur"])
    cands = candidates(p, i["dur"], tmp)
    w, h = i["w"], i["h"]
    sheet = Image.new("RGB", (3 * w + 20, 2 * h + 10 + 30), BG)
    label(sheet, (4, 8), f"{slug}/{name}.mp4  {w}x{h}  {i['dur']}s  {i['kbps']}kbps  band box x,y,w,h = {box}", BG)
    meta = []
    for k, (s, t, br, sharp, im) in enumerate(cands):
        x, y = (k % 3) * (w + 10), 30 + (k // 3) * (h + 10)
        ImageDraw.Draw(im).rectangle((box[0], box[1], box[0] + box[2] - 1, box[1] + box[3] - 1),
                                     outline=(255, 40, 40), width=2)
        sheet.paste(im, (x, y))
        label(sheet, (x + 6, y + 6), f"{name}-{k + 1}  t={t:.2f}s  bright {br:.0f}  sharp {sharp:.0f}")
        meta.append({"id": f"{name}-{k + 1}", "t": round(t, 2), "bright": round(br), "sharp": round(sharp)})
    return sheet, meta, box


def hud_box(im):
    """Debug HUD ("198.0 FPS", "BASIC < BASIC >"): near-white text clustered in a corner strip.
    Returns [x, y, w, h] or None; the owner checks it on the sheet."""
    g = im.convert("L")
    w, h = g.size
    best = None
    sw, sh_ = max(1, w // 3), max(1, h // 8)
    for cx in (0, w - sw):
        for cy in (0, h - sh_):
            strip = g.crop((cx, cy, cx + sw, cy + sh_)).point(lambda v: 255 if v > 225 else 0)
            bb = strip.getbbox()
            n = strip.histogram()[255]
            if bb and (best is None or n > best[0]):
                best = (n, [cx + bb[0], cy + bb[1], bb[2] - bb[0], bb[3] - bb[1]])
    return best[1] if best and best[0] > 40 else None


def propose_crop(slug, name, im):
    """Default crop: the non-black area; room.webp also loses the HUD strip."""
    bb = im.convert("L").point(lambda v: 255 if v > 12 else 0).getbbox() or (0, 0, im.width, im.height)
    x0, y0, x1, y1 = bb
    hud = None
    if name == "room.webp":
        hud = hud_box(im)
        if hud:
            if hud[1] + hud[3] / 2 < im.height / 2:
                y0 = max(y0, hud[1] + hud[3] + 2)
            else:
                y1 = min(y1, hud[1] - 2)
    return [x0, y0, x1 - x0, y1 - y0], hud


def pic_block(slug, name):
    im = Image.open(ROOT / "media" / slug / name).convert("RGB")
    crop, hud = propose_crop(slug, name, im)
    k = min(1.0, 1280 / im.width)
    disp = im.resize((round(im.width * k), round(im.height * k)))
    d = ImageDraw.Draw(disp)
    c = crop
    d.rectangle([v * k for v in (c[0], c[1], c[0] + c[2] - 1, c[1] + c[3] - 1)], outline=(60, 255, 90), width=3)
    if hud:
        d.rectangle([v * k for v in (hud[0], hud[1], hud[0] + hud[2], hud[1] + hud[3])], outline=(255, 40, 40), width=3)
    prev = im.crop((c[0], c[1], c[0] + c[2], c[1] + c[3]))
    prev = prev.resize((350, max(1, round(prev.height * 350 / prev.width))))
    sheet = Image.new("RGB", (disp.width + 360, max(disp.height, prev.height + 40) + 30), BG)
    label(sheet, (4, 8), f"{slug}/{name}  {im.width}x{im.height}  crop x,y,w,h = {crop}"
          + (f"  HUD box (red) = {hud}" if hud else ""), BG)
    sheet.paste(disp, (0, 30))
    sheet.paste(prev, (disp.width + 10, 70))
    label(sheet, (disp.width + 10, 40), "crop preview, 350 px", BG)
    return sheet, crop, hud


def cmd_sheet(a):
    rd = run_dir(a.run)
    meta = {}
    tmp = Path(tempfile.mkdtemp(prefix="mediacut-", dir=rd))
    try:
        for slug in slugs_of(a):
            clips, pics, _ = page_refs(slug)
            blocks, meta[slug] = [], {}
            for c in clips:
                b, m, box = clip_block(slug, c, tmp)
                blocks.append(b)
                meta[slug][c] = {"frames": m, "band": box}
            for n in pics:
                b, crop, hud = pic_block(slug, n)
                blocks.append(b)
                meta[slug][n] = {"crop": crop, "hud": hud}
            W, H = max(b.width for b in blocks), sum(b.height + 12 for b in blocks)
            page = Image.new("RGB", (W, H), BG)
            y = 0
            for b in blocks:
                page.paste(b, (0, y))
                y += b.height + 12
            page.save(rd / f"{slug}.png")
            tiles = 6 * len(clips) + len(pics)
            print(f"{rd / (slug + '.png')} {W}x{H} {tiles} tiles ({len(clips)} clips x 6 frames, {len(pics)} pictures)")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    (rd / "sheet.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
    ex = {"_doc": {
        "slug": "conclusus | heavylight | sector-zero | voidscape",
        "name": "clip or poster: file name without extension (pins); picture: with extension (levels.webp)",
        "kind": "poster (JPG at native size) | clip (mp4 + sd copy) | picture (WebP)",
        "t": "poster only: seconds into the clip, a tile time from sheet.json",
        "crop": "optional [x, y, w, h] on the original; a poster without crop uses its clip's crop",
    }, "items": [
        {"slug": "conclusus", "name": "pins", "kind": "poster", "t": 12.5},
        {"slug": "conclusus", "name": "pins", "kind": "clip", "crop": [0, 50, 1280, 620]},
        {"slug": "voidscape", "name": "room.webp", "kind": "picture", "crop": [0, 40, 1600, 860]}]}
    (rd / "picks.example.json").write_text(json.dumps(ex, indent=1), encoding="utf-8")


# ---- encode / apply --------------------------------------------------

def cropf(c):
    return f"crop={c[2]}:{c[3]}:{c[0]}:{c[1]}," if c else ""


def kb(p):
    return f"{p.stat().st_size / 1024:.0f} KB"


def cmd_encode(a):
    rd = run_dir(a.run)
    items = json.loads(Path(a.picks).read_text(encoding="utf-8"))["items"]
    clip_crop = {(i["slug"], i["name"]): i.get("crop") for i in items if i["kind"] == "clip"}
    done = []
    for it in items:
        slug, name, kind = it["slug"], it["name"], it["kind"]
        out = rd / "out" / slug
        (out / "sd").mkdir(parents=True, exist_ok=True)
        if kind == "poster":
            src = ROOT / "media" / slug / f"{name}.mp4"
            crop = it.get("crop") or clip_crop.get((slug, name))
            dst = out / f"{name}.jpg"
            sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(it["t"]), "-i", str(src),
                "-frames:v", "1", "-vf", cropf(crop).rstrip(",") or "null", "-q:v", "2", str(dst)])
            with Image.open(dst) as im:
                w, h = im.size
        elif kind == "picture":
            dst = out / name
            with Image.open(ROOT / "media" / slug / name) as im:
                im = im.convert("RGB")
                c = it.get("crop")
                if c:
                    im = im.crop((c[0], c[1], c[0] + c[2], c[1] + c[3]))
                im.save(dst, "WEBP", quality=88, method=6)
                w, h = im.size
        elif kind == "clip":
            src = ROOT / "media" / slug / f"{name}.mp4"
            dst = out / f"{name}.mp4"
            sdd = out / "sd" / f"{name}.mp4"
            base = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src)]
            sh(base + ["-c:v", "libx264", "-crf", "24", "-preset", "slow", "-vf", cropf(it.get("crop")) + "scale=-2:min(720\\,ih)",
                       "-movflags", "+faststart", "-an", str(dst)])
            sh(base + ["-c:v", "libx264", "-crf", "28", "-preset", "slow", "-vf", cropf(it.get("crop")) + "scale=-2:min(480\\,ih)",
                       "-movflags", "+faststart", "-an", str(sdd)])
            v = vinfo(dst)
            w, h = v["w"], v["h"]
            print(f"  sd {sdd.relative_to(rd)} {kb(sdd)}")
        else:
            sys.exit(f"unknown kind {kind!r}")
        old = ROOT / "media" / slug / (dst.name)
        print(f"{slug}/{dst.name}: {kb(dst)} (was {kb(old) if old.exists() else '-'}) new {w}x{h}")
        done.append({"slug": slug, "file": dst.name, "kind": kind, "w": w, "h": h})
    (rd / "encode.json").write_text(json.dumps(done, indent=1), encoding="utf-8")


def cmd_apply(a):
    if not a.owner_ok:
        sys.exit("refused: apply copies into media/; run it only after the owner's verdict, with --owner-ok")
    rd = run_dir(a.run, make=False)
    done = json.loads((rd / "encode.json").read_text(encoding="utf-8"))
    for d in done:
        src = rd / "out" / d["slug"] / d["file"]
        shutil.copy2(src, ROOT / "media" / d["slug"] / d["file"])
        if d["kind"] == "clip":
            shutil.copy2(rd / "out" / d["slug"] / "sd" / d["file"], ROOT / "media" / d["slug"] / "sd" / d["file"])
        print(f"copied media/{d['slug']}/{d['file']}")
    print("\nBody edits:")
    for d in done:
        what = "width/height" if d["kind"] != "poster" else "the poster file (the clip's width/height change with its crop)"
        print(f"projects/{d['slug']}.html: {d['file']} -> {what} = {d['w']}x{d['h']}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    p = sp.add_parser("probe", help="size, duration, bitrate, black band box per clip; size per picture")
    p.add_argument("--slug", choices=SLUGS)
    p.add_argument("--run", default="probe", help="run folder for probe.json (default: probe)")
    p.set_defaults(f=cmd_probe)
    p = sp.add_parser("sheet", help="one review PNG per page plus picks.example.json")
    p.add_argument("run")
    p.add_argument("--slug", choices=SLUGS)
    p.set_defaults(f=cmd_sheet)
    p = sp.add_parser("encode", help="posters, pictures, clips and sd copies from a picks file")
    p.add_argument("run")
    p.add_argument("picks")
    p.set_defaults(f=cmd_encode)
    p = sp.add_parser("apply", help="copy an encoded run into media/ (needs --owner-ok)")
    p.add_argument("run")
    p.add_argument("picks")
    p.add_argument("--owner-ok", action="store_true")
    p.set_defaults(f=cmd_apply)
    a = ap.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
