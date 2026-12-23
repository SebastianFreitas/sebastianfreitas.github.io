"""Before|after side-by-side webm or mp4 from two cshot rounds' frames (same crop, labelled strip above).
usage: py -3 tools/pairvid.py <before frames dir> <after frames dir> <out.webm|out.mp4> --left <label> --right <label>
         (--box x0,y0,x1,y1 --scale s | --auto <after data.json[,more.json]> [--follow w,h,s])
         [--frames "a,b;c,d"] [--title t]
Pairs f_*.png or f_*.jpg by frame number (in both folders), in frame-number order; frame f_<n> is at t = n/60 s.
--frames a,b: only frames with a <= t <= b (seconds on the round's clock). Several windows "a,b;c,d" are
joined in the order given. Each frame's time is in the label strip.
--box: one fixed crop for every frame, shown at --scale.
--auto: the file (several: comma-separated, merged by t) is cshot.py --dump output ([{t, at, value}], value.sx/top/fy = his centre x, highest point,
foot, screen px). The box is the bounds of sx (x, 63 px each side) and top..fy (y) over the clip, plus 60 px
on every side, clamped to the frame. At most 640 wide: that fixed crop. Wider: a 480 wide window centred
on each frame's sx, slid to stay in the frame. Scale = min(2, 960 / crop width); the pair is at most 1920 wide.
A null or missing value takes its nearest neighbour's.
--follow w,h,s (with --auto, instead of the box above): a w x h page px crop on every frame, centred on sx,
its top edge 16 px above top, slid to stay in the frame, shown s times larger. sx and top are averaged over
5 frames and the crop is taken at sub-pixel positions.
Writes <out>.webm (24 fps, VP9 crf 28), or <out>.mp4 (24 fps, H.264 crf 18, yuv420p, faststart) when the name
ends in .mp4, and <out without the extension>_mid.png (the middle pair); prints "paired: n"
and exits 1 with nothing written when n is 0. ffmpeg: PATH, else imageio_ffmpeg (as cshot.py --clip)."""
import sys, os, re, json, shutil, argparse, tempfile, subprocess
from PIL import Image, ImageDraw, ImageFont

GAP, PAD = 8, 40

def die(msg):
    print("pairvid: " + msg); sys.exit(1)

def nums(s, n, what):
    try:
        v = [float(x) for x in s.split(",")]
    except ValueError:
        v = []
    if len(v) != n: die(f"{what} needs {n} comma-separated numbers")
    return v

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("before"); ap.add_argument("after"); ap.add_argument("out")
ap.add_argument("--left", default="BEFORE"); ap.add_argument("--right", default="AFTER")
ap.add_argument("--box"); ap.add_argument("--scale", type=float); ap.add_argument("--auto")
ap.add_argument("--frames"); ap.add_argument("--title", default=""); ap.add_argument("--follow")
a = ap.parse_args()
if bool(a.box) == bool(a.auto): die("give exactly one of --box and --auto")
if a.box and not a.scale: die("--box needs --scale")
if a.follow and not a.auto: die("--follow needs --auto")
spans = [nums(s, 2, "--frames") for s in a.frames.split(";")] if a.frames else None
fol = nums(a.follow, 3, "--follow") if a.follow else None
box = [int(x) for x in nums(a.box, 4, "--box")] if a.box else None

def frames(d):
    return {int(m.group(1)): f for f in os.listdir(d) if (m := re.fullmatch(r"f_(\d+)\.(?:png|jpg)", f))} if os.path.isdir(d) else {}
fb, fa = frames(a.before), frames(a.after)
both = sorted(n for n in fb if n in fa)
nn = both if spans is None else [n for lo, hi in spans for n in both if lo <= n / 60 <= hi]
print("paired:", len(nn))
if not nn: sys.exit(1)

W, H = Image.open(f"{a.before}/{fb[nn[0]]}").size
follow = None  # per-frame crop (x0, y0, x1, y1): --follow, or --auto wider than 640
if a.auto:
    try:
        data = [e for p in a.auto.split(",") for e in json.load(open(p, encoding="utf-8"))]
    except (OSError, ValueError):
        die("cannot read --auto file")
    have = {}
    for e in data:
        v = e.get("value") if isinstance(e, dict) else None
        if isinstance(v, dict) and all(isinstance(v.get(k), (int, float)) for k in ("sx", "top", "fy")):
            have[round(e["t"] * 60)] = v
    if not have: die("--auto file has no usable value")
    keys = sorted(have)
    def val(n):
        return have[n] if n in have else have[min(keys, key=lambda k: abs(k - n))]
    if fol:
        cw, fh, sc = fol
        if not (0 < cw <= W and 0 < fh <= H and sc > 0): die("--follow crop does not fit the frame")
        follow, box, mode = {}, [0, 0, cw, fh], "follow"
        for i, n in enumerate(both):
            near = [val(m) for m in both[max(0, i - 2):i + 3]]
            x = min(max(sum(v["sx"] for v in near) / len(near) - cw / 2, 0), W - cw)
            y = min(max(sum(v["top"] for v in near) / len(near) - 16, 0), H - fh)
            follow[n] = (x, y, x + cw, y + fh)
    else:
        vs = [val(n) for n in nn]
        sxs = [v["sx"] for v in vs]
        x0, x1 = min(sxs) - 63 - 60, max(sxs) + 63 + 60
        y0, y1 = min(v["top"] for v in vs) - 60, max(v["fy"] for v in vs) + 60
        x0, x1, y0, y1 = max(0, int(x0)), min(W, int(x1 + .999)), max(0, int(y0)), min(H, int(y1 + .999))
        if x1 - x0 <= 640:
            box, cw, mode = [x0, y0, x1, y1], x1 - x0, "fixed"
        else:
            cw, mode = 480, "follow"
            xs = {n: int(min(max(v["sx"] - cw / 2, 0), W - cw)) for n, v in zip(nn, vs)}
            follow = {n: (x, y0, x + cw, y1) for n, x in xs.items()}
            box = [x0, y0, x1, y1]
        sc = min(2, (1920 - GAP) / 2 / cw)
else:
    cw, mode, sc = box[2] - box[0], "box", a.scale
print(f"mode: {mode} box: {box} scale: {sc:.3f}")
ch = box[3] - box[1]
w, h = int(cw * sc) // 2 * 2, int(ch * sc) // 2 * 2
if w < 2 or h < 2: die("empty crop")

ff = shutil.which("ffmpeg")
if not ff:
    try:
        import imageio_ffmpeg; ff = imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        die("ffmpeg is missing (no ffmpeg on PATH, no imageio_ffmpeg)")
try:
    font = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 22)
except OSError:
    font = ImageFont.load_default()

tw_ = w * 2 + GAP
tmp = tempfile.mkdtemp(prefix="pairvid_")
try:
    for i, n in enumerate(nn):
        fr = Image.new("RGB", (tw_, h + PAD), (8, 8, 10))
        bx = follow[n] if follow else tuple(box)
        for j, d, f in ((0, a.before, fb[n]), (1, a.after, fa[n])):
            im = Image.open(f"{d}/{f}").convert("RGB")
            # sub-pixel box only for --follow (always inside the frame); crop() pads a --box past the edge with black
            im = im.resize((w, h), Image.LANCZOS, box=bx) if fol else im.crop(bx).resize((w, h), Image.LANCZOS)
            fr.paste(im, (j * (w + GAP), PAD))
        dr = ImageDraw.Draw(fr)
        dr.text((8, 8), a.left, fill=(200, 200, 200), font=font)
        dr.text((w + GAP + 8, 8), a.right, fill=(255, 210, 120), font=font)
        t = f"{a.title} {n / 60:5.2f}s".strip()
        dr.text((tw_ - dr.textlength(t, font=font) - 8, 8), t, fill=(160, 160, 160), font=font)
        fr.save(f"{tmp}/{i:04d}.png")
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    enc = (["-c:v", "libx264", "-crf", "18", "-movflags", "+faststart"] if a.out.lower().endswith(".mp4")
           else ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "28"])
    r = subprocess.run([ff, "-y", "-loglevel", "error", "-framerate", "24", "-i", f"{tmp}/%04d.png", *enc,
                        "-pix_fmt", "yuv420p", a.out], capture_output=True, text=True,
                       creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    if r.returncode: die("ffmpeg failed: " + r.stderr[-300:])
    shutil.copy(f"{tmp}/{len(nn) // 2:04d}.png", re.sub(r"\.(webm|mp4)$", "", a.out, flags=re.I) + "_mid.png")
finally:
    shutil.rmtree(tmp, ignore_errors=True)
print(a.out, len(nn), "frames", (tw_, h + PAD))
