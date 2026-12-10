"""One cutscene capture tool: steps the real genesis page on the faked clock.
usage: py -3 tools/cshot.py <scene> <round> --beat <id> [--t a,b] [--fps 12] [--at t1,t2,..]
         [--also beat:t ...] [--crop x0,y0,x1,y1] [--closeup x0,y0,x1,y1] [--cols 4] [--cell 480]
         [--size 1920x1080] [--eval "<js>"] [--dump "<js expr>"] [--clip] [--root <checkout>]
         [--grid (with --t a,b)] [--against <round>]
Times are seconds from the start of --beat and may run on into the beats after it
(--t a,b at --fps; --at explicit; neither: the whole beat). Every time is checked before the first
frame; a time at the very end is shot 0.05 s before it. A cell's label is the time shot, then the
beat and time the page really is at (the page settles a moment into the beat: 0 is shot there).
Writes snapshots/cshot/<scene>/r<round>/ (the round's old files are replaced): frames/f_<t*60>.png,
sheet.png, closeup.png (--closeup), data.json (--dump: [{t, at, value}], at = the time reached),
clip.webm (--clip, ffmpeg VP9, every frame 1/fps long). --also beat:t adds a frame of another beat
as an extra cell (frames/f_<beat>_<t*60>.png). --root serves another checkout.
--grid (needs --t a,b; refuses --at and --fps): a tick is 1/12 s on the --beat clock; for each tick starting in
[a,b) two frames are shot at 0.5 and 0.9 of it and the differing pixels counted (a pair whose real page times fall
in different ticks is "straddle", not counted); prints GRID lines, data.json
gets the per-tick counts and real times, the sheet shows only the moving ticks (none moving: no sheet).
--against <round>: each frame is compared with the same-named file in that round's frames/ (read before
this round replaces its files); prints AGAINST lines.
Exits 1 on a console error, an unknown beat, a bad time or a time past the end of the cutscene."""
import sys, json, math, time, shutil, subprocess, importlib.util
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops
ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("snap", ROOT / "tools" / "snap.py")
snap = importlib.util.module_from_spec(spec); spec.loader.exec_module(snap)
from playwright.sync_api import sync_playwright

argv = sys.argv[1:]
if "--help" in argv or "-h" in argv or len(argv) < 2:
    print(__doc__); sys.exit(0)
FLAGS = {"--clip", "--grid"}
def opts(name):
    return [argv[i + 1] for i, a in enumerate(argv) if a == name and i + 1 < len(argv)]
def opt(name, default=None):
    v = opts(name); return v[-1] if v else default
def die(msg):
    print("cshot:", msg); sys.exit(1)
def num(x, what):
    try: return float(x)
    except ValueError: die(f"{what}: {x!r} is not a number")
pos = [a for i, a in enumerate(argv) if not a.startswith("--") and not (i and argv[i - 1].startswith("--") and argv[i - 1] not in FLAGS)]
if len(pos) < 2: die("needs <scene> <round> first (--help)")
scene, rnd = pos[0], pos[1]
beat = opt("--beat")
def box(name):
    v = opt(name); return tuple(int(x) for x in v.split(",")) if v else None
crop, closeup = box("--crop"), box("--closeup")
fps, cols, cell = float(opt("--fps", 12)), int(opt("--cols", 4)), int(opt("--cell", 480))
if not 0 < fps <= 60: die("--fps must be above 0 and at most 60 (the page ticks 60 times a second)")
W, H = (int(x) for x in opt("--size", "1920x1080").split("x"))
dump, ev = opt("--dump"), opt("--eval")
if opt("--root"):
    snap.nav.ROOT = str(Path(opt("--root")).resolve())   # serve that checkout read-only
if beat not in snap.BEAT_IDS:
    die(f"unknown beat {beat!r}; beats: {', '.join(snap.BEAT_IDS)}")
also = []
for a in opts("--also"):
    b, _, t = a.partition(":")
    if b not in snap.BEAT_IDS: die(f"unknown beat {b!r}; beats: {', '.join(snap.BEAT_IDS)}")
    also.append((b, num(t, "--also " + a)))
at, ab = opt("--at"), None
if at is not None: at = [num(x, "--at") for x in at.split(",")]
elif opt("--t") is not None:
    ab = opt("--t").split(",")
    if len(ab) != 2: die("--t takes two times: a,b")
    ab = num(ab[0], "--t"), num(ab[1], "--t")
    if ab[1] < ab[0]: die(f"--t {ab[0]:g},{ab[1]:g}: the second time is before the first")
grid, against = "--grid" in argv, opt("--against")
if grid:
    if at is not None: die("--grid takes --t a,b, not --at")
    if "--fps" in argv: die("--grid shoots two frames per 1/12 s tick, not --fps")
    if ab is None: die("--grid needs --t a,b")
    ticks = [n for n in range(math.ceil(ab[0] * 12 - 1e-9), math.ceil(ab[1] * 12 - 1e-9))]   # tick n = [n/12, (n+1)/12)
out = ROOT / "snapshots" / "cshot" / scene / f"r{rnd}"
WHERE = "Gen.BEATS[Gen.beat].id + ' ' + Gen.local.toFixed(2) + 's'"

def load(browser, base, bid):
    page = snap.genesis_page(browser, base)
    page.set_viewport_size({"width": W, "height": H})
    page.add_init_script("Math.random = () => 0.5")
    page.goto(f"{base}/?genesis=1&gbeat={bid}")
    page.wait_for_load_state("load")
    snap.press_gate(page, 0)
    snap.settle(page, 120)
    for _ in range(120):                           # the scene's clock may start a few frames after the gate (exactly 16 ms keeps the frame phase)
        if page.evaluate("Gen.local"): break
        page.clock.run_for(16)
    else: die("the cutscene clock never started (Gen.local stayed 0)")
    page._at = page.evaluate("Gen.local")          # seconds stepped since the beat began
    return page, page.evaluate("Gen.BEATS.map(b => [b.id, b.dur])")

def span(durs, bid):
    """(the beat's own length, seconds from its start to the end of the cutscene)."""
    k = [b for b, _ in durs].index(bid)
    return durs[k][1], sum(d for _, d in durs[k:])

def check(bid, end, ts):
    """Refuse a time outside the cutscene; return the times sorted, the very end pulled in 0.05 s."""
    bad = [t for t in ts if not 0 <= t <= end]
    if bad: die(f"time {bad[0]:g} s is outside the cutscene from beat {bid} (0 to {end:.2f} s)")
    return sorted({min(t, max(0, end - 0.05)) for t in ts})   # at the very end the cutscene has closed

def shoot(page, t, name):
    """Step to t s after the beat's start (17 ms before, then one 17 ms tick), then screenshot.
    Returns the file and where the page really is (beat id, seconds into it)."""
    ms = max(0, round((t - page._at) * 1000) - 17)
    if ms: page.clock.run_for(ms)
    page.clock.run_for(17)
    page._at += (ms + 17) / 1000
    f = out / "frames" / name
    page.screenshot(path=str(f), animations="disabled", caret="hide")
    real.append(page.evaluate(f"Gen.secs('{beat}')"))   # the --beat clock, running on past the beat's end (Gen.local restarts)
    return f, page.evaluate(WHERE)

t0 = time.time()
frames, extra, data = [], [], []     # (label, path)
real = []                            # Gen.local after each shoot(), unrounded
httpd, base = snap.nav.start_server()
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(args=snap.CHROME)
        page, durs = load(browser, base, beat)
        dur, end = span(durs, beat)
        if grid: times = [(n + q) / 12 for n in ticks for q in (0.5, 0.9)]
        elif at is not None: times = at
        else:
            a, b = ab or (0, max(0, dur - 0.05))                      # whole beat: stop inside it
            times = [a + k / fps for k in range(int((b - a) * fps + 1e-9) + 1)]   # never past b
        times = check(beat, end, times)                  # every time is checked before any stepping
        also = [(b, check(b, span(durs, b)[1], [t])[0]) for b, t in also]
        if ev: page.evaluate(ev)
        olds = {}                                        # the older round, read before this one replaces its files
        if against is not None:
            for nm in [f"f_{round(t * 60):04d}.png" for t in times] + [f"f_{b}_{round(t * 60):04d}.png" for b, t in also]:
                of = ROOT / "snapshots" / "cshot" / scene / f"r{against}" / "frames" / nm
                if of.exists(): olds[nm] = Image.open(of).convert("RGB")
        for old in ("sheet.png", "closeup.png", "data.json", "clip.webm"): (out / old).unlink(missing_ok=True)
        shutil.rmtree(out / "frames", ignore_errors=True)
        (out / "frames").mkdir(parents=True)
        for t in times:
            f, where = shoot(page, t, f"f_{round(t * 60):04d}.png")
            frames.append((f"{t:.2f} {where}", f))
            if dump: data.append({"t": round(t, 4), "at": round(page._at, 4), "value": page.evaluate(dump)})
        for b, t in also:
            pg, _ = load(browser, base, b)
            if ev: pg.evaluate(ev)
            f, where = shoot(pg, t, f"f_{b}_{round(t * 60):04d}.png")
            extra.append((where, f))
        errs = list(snap.ERRORS)
        snap.close_shared(); browser.close()
finally:
    httpd.shutdown()
if errs:
    die("console errors:\n" + "\n".join(str(e) for e in errs))

def diffpx(a, b):
    """Pixels that differ between two images (exact, any channel)."""
    if a.size != b.size: return a.size[0] * a.size[1]
    d = ImageChops.difference(a, b); r, g, bl = d.split()
    return a.size[0] * a.size[1] - ImageChops.lighter(ImageChops.lighter(r, g), bl).histogram()[0]
shown = frames
if grid:
    rt = [(real[2 * i], real[2 * i + 1]) for i in range(len(ticks))]      # where the page really was for each pair
    straddle = [math.floor(r0 * 12) != math.floor(r1 * 12) for r0, r1 in rt]
    px = [(n, 0 if straddle[i] else diffpx(Image.open(frames[2 * i][1]).convert("RGB"), Image.open(frames[2 * i + 1][1]).convert("RGB"))) for i, n in enumerate(ticks)]
    moving = [(n, c) for n, c in px if c]
    print(f"GRID: {len(px)} ticks, {len(moving)} with motion inside, {sum(straddle)} straddled")
    for i, (n, c) in enumerate(px):
        if c: print(f"t={n / 12:.4f} px={c} real={rt[i][0]:.4f},{rt[i][1]:.4f}")
        elif straddle[i]: print(f"t={n / 12:.4f} straddle real={rt[i][0]:.4f},{rt[i][1]:.4f}")
    shown = [fr for i, (n, c) in enumerate(px) if c for fr in frames[2 * i:2 * i + 2]]
if against is not None:
    res = [(f.name, diffpx(Image.open(f).convert("RGB"), olds[f.name])) for _, f in frames + extra if f.name in olds]
    miss = [f.name for _, f in frames + extra if f.name not in olds]
    print(f"AGAINST r{against}: {len(res)} compared, {sum(1 for _, c in res if c)} differ")
    for nm, c in res:
        if c: print(f"{nm} px={c}")
    for nm in miss: print(f"{nm} missing in r{against}")
written = []
def sheet(box_, name):
    cells = []
    for label, f in shown + extra:
        im = Image.open(f).convert("RGB")
        if box_: im = im.crop(box_)
        cells.append((label, im.resize((cell, max(1, round(im.height * cell / im.width))), Image.LANCZOS)))
    th = cells[0][1].height + 14; rows = (len(cells) + cols - 1) // cols
    sh = Image.new("RGB", (cols * cell, rows * th), (20, 20, 20)); d = ImageDraw.Draw(sh)
    for k, (label, im) in enumerate(cells):
        x, y = (k % cols) * cell, (k // cols) * th
        sh.paste(im, (x, y + 14)); d.text((x + 3, y + 1), label, fill=(255, 220, 120))
    sh.save(out / name); written.append(out / name)
if shown or extra:
    sheet(crop, "sheet.png")
    if closeup: sheet(closeup, "closeup.png")
if dump or grid:
    payload = {"ticks": [{"t": round(n / 12, 4), "px": "straddle" if straddle[i] else c, "real": [round(rt[i][0], 4), round(rt[i][1], 4)]} for i, (n, c) in enumerate(px)], **({"dump": data} if dump else {})} if grid else data
    (out / "data.json").write_text(json.dumps(payload), encoding="utf-8"); written.append(out / "data.json")
if "--clip" in argv:
    ff = shutil.which("ffmpeg")
    if not ff:
        try:
            import imageio_ffmpeg; ff = imageio_ffmpeg.get_ffmpeg_exe()
        except Exception:
            die("ffmpeg is missing (no ffmpeg on PATH, no imageio_ffmpeg)")
    lst = out / "clip.txt"
    lst.write_text("".join(f"file 'frames/{f.name}'\nduration {1 / fps:.5f}\n" for _, f in frames), encoding="utf-8")
    vf = ["crop=%d:%d:%d:%d" % (crop[2] - crop[0], crop[3] - crop[1], crop[0], crop[1])] if crop else []
    vf.append("crop=trunc(iw/2)*2:trunc(ih/2)*2")
    r = subprocess.run([ff, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-vf", ",".join(vf),
                        "-r", str(fps), "-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p", str(out / "clip.webm")], capture_output=True, text=True, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    lst.unlink()
    if r.returncode: die("ffmpeg failed: " + r.stderr[-300:])
    written.append(out / "clip.webm")
print(out / "frames", f"({len(frames) + len(extra)} png)")
for w in written: print(w)
print(f"cshot: {len(frames) + len(extra)} frames in {time.time() - t0:.1f} s")
