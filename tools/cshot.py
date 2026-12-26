"""One cutscene capture tool: steps the real genesis page on the faked clock.
usage: py -3 tools/cshot.py <scene> <round> --beat <id> [--t a,b] [--fps 12] [--at t1,t2,..]
         [--also beat:t ...] [--crop x0,y0,x1,y1] [--closeup x0,y0,x1,y1] [--cols 4] [--cell 480]
         [--size 1920x1080] [--eval "<js>"] [--dump "<js expr>"] [--clip] [--root <checkout>]
         [--grid (with --t a,b)] [--against <round>] [--fast] [--evalfile <path>]
Times are seconds from the start of --beat and may run on into the beats after it
(--t a,b at --fps; --at explicit; neither: the whole beat). Every time is checked before the first
frame; a time at the very end is shot 0.05 s before it. A cell's label is the time shot, then the
beat and time the page really is at (the page settles a moment into the beat: 0 is shot there).
Writes snapshots/cshot/<scene>/r<round>/ (the round's old files are replaced): frames/f_<t*60>.png,
sheet.png, closeup.png (--closeup), data.json (--dump: [{t, at, value}], at = the time reached),
clip.webm (--clip, ffmpeg VP9, every frame a whole number of 1/60 s draws, the nearest to 1/fps). --also beat:t adds a frame of another beat
as an extra cell (frames/f_<beat>_<t*60>.png). --root serves another checkout.
--reduced: the page sees prefers-reduced-motion: reduce.
--evalfile <path>: like --eval, the JS read from a file; both may be given (the file runs first).
--fast: review clips on the GPU (same picture to the eye, not pixel-exact). Goes straight to the beat (no
homepage visit), one page frame per output frame (never over 50 ms, the site's dt clamp), CSS transitions follow
the scene clock, JPEG frames (frames/f_<t*60>.jpg), quicker clip encode; prints the renderer and the time split.
Refuses --against, --pair, --grid and --fig.
--grid (needs --t a,b; refuses --at and --fps): a tick is 1/12 s on the --beat clock; for each tick starting in
[a,b) two frames are shot at 0.5 and 0.9 of it and the differing pixels counted (a pair whose real page times fall
in different ticks is "straddle", not counted); prints GRID lines, data.json
gets the per-tick counts and real times, the sheet shows only the moving ticks (none moving: no sheet).
--against <round>: each frame is compared with the same-named file in that round's frames/ (read before
this round replaces its files); prints AGAINST lines. --pair <round> = --against plus pair_<frame name>.png
per compared frame in the round (that round's frame left, this one right); with --closeup too, also
pair_closeup.png: each paired frame's --closeup box x4 NEAREST, that round left, this one right, 16 px gap,
rows stacked 16 px apart in frame order.
Rebox mode (--rebox <old round>, checked ahead of --beat; no browser, nothing shot or deleted):
  py -3 tools/cshot.py <scene> <round> --rebox <old round> --box <frame>=x0,y0,x1,y1 [--box ...] [--x 3] [--name pairbox]
  one row per --box (in order): that box from r<old>/frames/<frame>.png left, from r<round>'s right, x --x NEAREST,
  a label strip above each row; writes r<round>/<name>.png (default pairbox.png) and prints its size.
Sheet mode (--sheet <name>, checked ahead of --beat; no browser, nothing shot or deleted):
  py -3 tools/cshot.py <scene> <round> --sheet <name> --row "<label> | <L> <R> <x> | <L> <R> <x> ..." [--row ...] [--max 2400]
  one row per --row (in order): a label strip, then pairs side by side (16 px gap): crop L left, crop R right, each x NEAREST.
  A crop is <round>:<file relative to r<round>/>[=x0,y0,x1,y1] (no box = whole file). Writes r<round>/<name>.png, prints its
  size; a row wider than --max lowers its widest pair's x one at a time (never crops) and prints the change.
Figure mode (--fig, checked ahead of --beat; no cutscene, the real GenFig.drawWarlock on a plain canvas):
  py -3 tools/cshot.py mainland <round> --fig cadmus|mordrial|aelius|velindra [--h 1400] [--face -1] [--wide 1.7]
    [--beside mordrial (cadmus only)] [--x3] [--pose stand,walk,half,cast] [--pair <round>] [--thin 4]
    [--eval "<js>" (run after the scripts load, before drawing)]
  writes fig_<name>[_beside][_x3][_L]_<pose>.png into the round (never frames/, sheet, closeup, data, clip;
  nothing is deleted). walk: Gen.t stepped 1/60 so the walk eases in, shot where the hem sway is widest;
  half: cast at hot 0.5; cast: where the returned cast point is furthest out; stand: Gen.t 0; the Gen.t used is printed. --x3 pastes a 3x
  nearest-neighbour copy beside it. --pair <round>: pair_<same name> (that round's picture left, new right)
  and "diff px: n". --thin 4: prints each piece of the 4 reds, void and horn colours (area in scene px2, box),
  failing ones (no 40x40 square at h 1400) marked, then "failing: n of m"; writes nothing.
  --sweep (--fig velindra only, --h default 420): writes fig_velindra_sweep[_L].png, 4 rows of 8 (still sway over 5.6 s,
  its silhouette, motion states at WALK h/s, their silhouettes) and prints shape checks a-d with limit, source state, OK/FAIL.
  --anim body (--fig velindra, face 1): her body motion apart from her path, at h 460 with the anchor held at the canvas
  centre, 60 Hz after a 2 s warm-up: runs rest (6 s), swim (three surges then 2 s stopped), cast (stand 1 s, cast 3 s). One
  line per run, px at 115: moving px/frame (mean, p95, max), the 4 extremes (top/bottom/back/front) speed p95 and max and
  |accel| p95, and direction reversals per second (speed over 0.1 px/frame on both sides).
Scene mode, --follow [--pair-clip <round>]: also crops each frame on Velindra (GenFig.velDbg.scr): 3.2 h wide, 1.9 h above
  to 0.5 h below her anchor, to 736x552 nearest; writes follow/f_<t*60>.png (and with --clip clip_follow.webm), prints her
  screen h min/max; frames before she is first drawn are skipped. --pair-clip <round> (needs --follow --clip): pair_follow.webm,
  that round's clip_follow.webm left, this one right, 8 px dark gap (read before this round replaces its files).
Scene mode, --clip --pair-clip <round> (no --follow): pair.webm after clip.webm, every frame whose name (.jpg or .png) is in
  both r<round>/frames/ and this round's: that round left, this one right (the old one scaled to the new one's size), 8 px dark
  gap, a 28 px label strip on top, clip.webm's ffmpeg settings and rate; prints the paired and unpartnered counts. The two
  rounds must differ.
Exits 1 on a console error, an unknown beat, a bad time, a time past the end of the cutscene, or --follow with Velindra never drawn."""
import sys, atexit, json, math, time, shutil, subprocess, tempfile, importlib.util
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops
ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("snap", ROOT / "tools" / "snap.py")
snap = importlib.util.module_from_spec(spec); spec.loader.exec_module(snap)
from playwright.sync_api import sync_playwright

argv = sys.argv[1:]
if "--help" in argv or "-h" in argv or len(argv) < 2:
    print(__doc__); sys.exit(0)
FLAGS = {"--clip", "--grid", "--x3", "--sweep", "--follow", "--fast", "--reduced"}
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
if len(pos) > 2: die(f"stray arguments {pos[2:]} (repeat the flag: --also a:1 --also b:2)")
scene, rnd = pos[0], pos[1]
beat = opt("--beat")
def box(name):
    v = opt(name); return tuple(int(x) for x in v.split(",")) if v else None
crop, closeup = box("--crop"), box("--closeup")
fps, cols, cell = float(opt("--fps", 12)), int(opt("--cols", 4)), int(opt("--cell", 480))
if not 0 < fps <= 60: die("--fps must be above 0 and at most 60 (the page ticks 60 times a second)")
W, H = (int(x) for x in opt("--size", "1920x1080").split("x"))
dump, ev = opt("--dump"), opt("--eval")
evfile, fast = opt("--evalfile"), "--fast" in argv
if evfile:
    if not Path(evfile).is_file(): die(f"--evalfile {evfile!r}: no such file")
    evfile = Path(evfile).read_text(encoding="utf-8-sig")
evals = [js for js in (evfile, ev) if js]
if fast:
    for flag in ("--against", "--pair", "--grid", "--fig"):
        if flag in argv: die(f"--fast is for review clips; it does not go with {flag}")
EXT = "jpg" if fast else "png"
GPU = ["--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=d3d11", "--disable-lcd-text", "--force-color-profile=srgb"]
# the CSS transitions follow the scene clock: each is held paused and moved by the step (a new one starts at 0)
ANIMS_JS = """(ms) => {
  if (!window.Gen || !Gen.active) return;
  const seen = window.__cshotAnims || (window.__cshotAnims = new WeakSet());
  for (const a of document.getAnimations()) {
    if (seen.has(a)) a.currentTime += ms;
    else { seen.add(a); a.pause(); a.currentTime = 0; }
  }
}"""
if opt("--root"):
    snap.nav.ROOT = str(Path(opt("--root")).resolve())   # serve that checkout read-only
BACKDROP = (0x0e, 0x12, 0x15)
FIG_JS = """({name, beside, h, face, pose, W, Hc}) => {
  const F = GenFig, G = Gen, ORB = G.ORB_STYLE;
  const md = { lit: "#a3101c", shade: "#5c0810", glow: "170,18,28", core: "#f2e6d8", claw: true, shape: "mordrial" };
  const who = { cadmus: [ORB.cadmus, "c", 1.7], mordrial: [md, "md", 0], aelius: [ORB.aelius, "ael", 3.4], velindra: [ORB.velindra, "v", 5.1] };
  const draw = (g, k, x, y, ph) => {
    const w = who[k];
    return F.drawWarlock(g, x, y, h, Object.assign({}, w[0]), { face: k === name ? face : 1, pose: pose === "half" ? "stand" : pose, cast: pose === "half" ? 0.5 : undefined, key: w[1], ph: w[2], air: 0 });
  };
  const xs = beside ? { mordrial: 0.55 * h, cadmus: 1.30 * h } : { [name]: 0.5 * W };
  const yf = Hc - 0.06 * h, order = Object.keys(xs);
  const scratch = document.createElement("canvas").getContext("2d");
  F.wkMem = {};
  const sway = () => {                       // the number drawWarlock computes for the hem, from its own memory
    const th = Math.PI * xs[name] / (0.45 * h), amt = F.wkMem[who[name][1]].amt;
    const idle = 0.008 * h * Math.sin(G.t * 2 * Math.PI / 2.75 + who[name][2]);
    return Math.abs(idle * (1 - amt) - 0.035 * h * Math.cos(2 * th) * amt);
  };
  let best = 0;
  if (pose !== "stand") {
    let bv = -1; G.t = 0;
    for (let i = 0; i < 12 + 165; i++) {     // 0.2 s so the walk eases in, then one cycle of the idle drift (2.75 s)
      G.t = i / 60;
      let gp = null; for (const k of order) { const r = draw(scratch, k, xs[k], yf); if (k === name) gp = r; }
      const v = pose === "walk" ? sway() : Math.abs(gp.gx - xs[name]);   // the returned cast point, furthest out
      if (i >= 12 && v > bv + 1e-9) { bv = v; best = G.t; }
    }
  }
  G.t = best;
  const cv = document.createElement("canvas"); cv.width = Math.round(W); cv.height = Math.round(Hc);
  const g = cv.getContext("2d"); g.fillStyle = "#0e1215"; g.fillRect(0, 0, cv.width, cv.height);
  for (const k of order) draw(g, k, xs[k], yf);
  return { t: best, png: cv.toDataURL("image/png") };
}"""
SWEEP_JS = """({h, face}) => {
  const F = GenFig, G = Gen, style = G.ORB_STYLE.velindra, look = F.WARLOCK_LOOKS.velindra;
  /* with `folds` the outline is drawn with a point every 0.02 h: the same split here, so the drawn polygon is found by its length and its points pair with these */
  const rest = !look.folds ? look.robe : look.robe.flatMap((p, i) => { const q = look.robe[(i + 1) % look.robe.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.02)); return Array.from({ length: n }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
  const WALK = 0.9, DT = 1 / 60, cw = Math.round(h), ch = Math.round(1.66 * h), lab = Math.round(0.07 * h), y0 = ch - 0.06 * h;
  const mk = (w, hh) => { const c = document.createElement("canvas"); c.width = w; c.height = hh; return c; };
  const scratch = mk(8, 8).getContext("2d"); let cur = null, polys = [];
  const mv = scratch.moveTo.bind(scratch), ln = scratch.lineTo.bind(scratch);
  scratch.moveTo = (x, y) => { polys.push(cur = [[x, y]]); mv(x, y); };
  scratch.lineTo = (x, y) => { if (cur) cur.push([x, y]); ln(x, y); };
  const knee = rest.reduce((b, p, i) => p[0] < rest[b][0] ? i : b, 0);
  const W = { a1: { v: -9 }, a2: { v: 9 }, b: { v: -9 }, c1: { v: 9 }, c2: { v: -9 }, d: { v: 0, first: "-" } };
  const put = (k, v, s, up) => { if (up ? v > W[k].v : v < W[k].v) { W[k].v = v; W[k].s = s; } };
  const meas = (x, y, s, still) => {                       // the robe polygon back in figure space (lx toward the face, ly up)
    const r = polys.find((p) => p.length === rest.length).map((p) => [(p[0] - x) / (face * h), (y - p[1]) / h]), n = r.length;
    if (still) { put("a1", r[knee][1], s, 1); put("a2", r[knee][0], s, 0); }
    r.forEach((p, i) => { if (rest[i][1] < 1) put("b", p[1] - rest[i][1], s, 1); });
    let wd = [], mx = 0;
    for (let ly = 0.02; ly < 1.4; ly += 0.01) {
      let lo = 9, hi = -9;
      for (let i = 0; i < n; i++) { const p = r[i], q = r[(i + 1) % n]; if ((p[1] - ly) * (q[1] - ly) < 0) { const x = p[0] + (q[0] - p[0]) * (ly - p[1]) / (q[1] - p[1]); lo = Math.min(lo, x); hi = Math.max(hi, x); } }
      wd.push([ly, hi - lo]); mx = Math.max(mx, hi - lo);
    }
    const top = wd.filter((e) => e[1] >= 0.97 * mx); put("c1", top[0][0], s, 0); put("c2", top[top.length - 1][0], s, 1);
    const cr = (a, b, c, d) => { const o = (p, q, z) => (q[0] - p[0]) * (z[1] - p[1]) - (q[1] - p[1]) * (z[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
    let hit = "";
    for (let i = 0; i < n && !hit; i++) for (let j = i + 2; j < n && !hit; j++) if (!(i === 0 && j === n - 1) && cr(r[i], r[(i + 1) % n], r[j], r[(j + 1) % n])) hit = i + "x" + j;
    if (hit) { if (!W.d.v) W.d.first = s + " t=" + Gen.t.toFixed(3) + " seg " + hit; W.d.v++; }
  };
  const run = (segs, tEnd, s, still, g) => {                // real drawWarlock, memory kept; the last state lands at the cell centre
    const tot = segs.reduce((a, q) => a + q[2], 0), N = Math.round(tot / DT); let x = cw / 2, y = y0, pose;
    F.wkMem = {};
    for (let i = 0; i <= N; i++) {
      let e = i * DT, q = segs.find((z) => (e -= z[2]) < 1e-9) || segs[segs.length - 1]; pose = q[3];
      if (i) { x += q[0] * h * DT; y -= q[1] * h * DT; }
      Gen.t = tEnd - tot + i * DT; polys = []; cur = null;
      F.drawWarlock(scratch, x, y, h, Object.assign({}, style), { face, pose, key: "v", ph: 5.1, air: 0 });
      if (i % 2 === 0) meas(x, y, s, still);
    }
    if (g) { g.translate(cw / 2 - x, y0 - y); F.drawWarlock(g, x, y, h, Object.assign({}, style), { face, pose, key: "v", ph: 5.1, air: 0 }); }
  };
  const st = (n, v, vy) => [n, [[v, vy || 0, 2.5, v || vy ? "walk" : "stand"]]], stop = (s) => ["stop " + s + " s", [[WALK, 0, 2.5, "walk"], [0, 0, s, "stand"]]];
  const r3 = [st("walk", WALK), st("2x walk", 2 * WALK), st("back", -WALK), st("rise", 0, 2), st("fall", 0, -2), stop(0.15), stop(0.45), stop(0.9)];
  const out = mk(8 * cw, 4 * (ch + lab)), o = out.getContext("2d");
  o.font = Math.round(0.045 * h) + "px sans-serif"; o.textAlign = "center";
  const cells = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [(k * 0.7).toFixed(2) + " s", [[0, 0, 0.5, "stand"]], 5 + k * 0.7, 0]).concat(r3.map((c) => [c[0], c[1], 20, 0]));
  cells.forEach((c, i) => {
    const col = i % 8, r = i < 8 ? 0 : 2, tmp = mk(cw, ch), g = tmp.getContext("2d");
    run(c[1], c[2], c[0], 0, g);
    const sil = mk(cw, ch), sg = sil.getContext("2d"); sg.drawImage(tmp, 0, 0); sg.globalCompositeOperation = "source-in"; sg.fillStyle = "#000"; sg.fillRect(0, 0, cw, ch);
    [[r, tmp, "#0e1215", "#9aa"], [r + 1, sil, "#d8d4cc", "#222"]].forEach(([rr, im, bg, tc]) => {
      const top = rr * (ch + lab); o.fillStyle = bg; o.fillRect(col * cw, top, cw, ch + lab); o.drawImage(im, col * cw, top);
      o.fillStyle = tc; o.fillText(c[0], (col + 0.5) * cw, top + ch + 0.05 * h);
    });
  });
  run([[0, 0, 20, "stand"]], 0, "still", 1); run([[0, 0, 2.5, "cast"]], 20, "cast", 0);
  r3.forEach((c) => run(c[1], 20, c[0], 0));
  return { png: out.toDataURL("image/png"), W };
}"""
ANIM_JS = """({h, face}) => {
  const F = GenFig, G = Gen, style = G.ORB_STYLE.velindra, DT = 1 / 60, WALK = 0.9, sc = (c) => c.getContext("2d");
  const cv = document.createElement("canvas"); cv.width = cv.height = 8; const g = sc(cv); F.velWant = true;   // she fills velDbg only when asked
  const draw = (x, pose) => F.drawWarlock(g, x, 1000, h, Object.assign({}, style), { face, pose, key: "v", ph: 5.1, air: 0 });
  const go = (v, tEnd, keep) => {                            // real draw loop at 60 Hz ending at tEnd; returns the velDbg per frame
    const n = Math.round((2.5 + 6) / DT), t0 = tEnd - n * DT, rows = []; let x = 500; F.wkMem = {};
    const t1 = performance.now();
    for (let i = 0; i <= n; i++) { G.t = t0 + i * DT; if (i) x += v * h * face * DT; draw(x, v ? "walk" : "stand"); if (i >= 150) rows.push(JSON.parse(JSON.stringify(F.velDbg.cloth))); }
    return { rows, ms: (performance.now() - t1) / (n + 1), x };
  };
  const rms = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length); };
  const out = {};
  [["rest", 0], ["walk", WALK]].forEach(([nm, v]) => {
    const r = go(v, 20), P = r.rows.map((c) => c.b[1]), Q = r.rows.map((c) => c.b[9]);
    const mp = P.reduce((s, a) => s + a, 0) / P.length, mq = Q.reduce((s, a) => s + a, 0) / Q.length; let best = -1e9, lag = 0;
    for (let L = 0; L <= 90; L++) { let s = 0; for (let i = 0; i + L < P.length; i++) s += (P[i] - mp) * (Q[i + L] - mq); if (s > best) { best = s; lag = L; } }
    let zc = [], mx = 0, pk = 0; const mean = [0,1,2,3,4,5,6,7,8,9].map((k) => r.rows.reduce((s, c) => s + c.b[k], 0) / r.rows.length);
    r.rows.forEach((c, i) => { mx = Math.max(mx, ...c.b.map(Math.abs)); pk += Math.max(...c.b.map(Math.abs)); if (i % Math.floor(r.rows.length / 5) === 3 && zc.length < 5) { let z = 0; for (let k = 1; k < 10; k++) if ((c.b[k - 1] - mean[k - 1]) * (c.b[k] - mean[k]) < 0) z++; zc.push(z); } });
    const f = go(v, 8.0);                                    // continuous play to t = 8.0 (the last row), against a cold seek there
    const cont = f.rows[f.rows.length - 1]; F.wkMem = {}; G.t = 8.0; draw(f.x, v ? "walk" : "stand"); const cold = F.velDbg.cloth;
    let dd = 0; ["b", "f"].forEach((k) => cont[k].forEach((a, i) => { dd = Math.max(dd, Math.abs(a - cold[k][i])); }));
    out[nm] = { lag, ratio: rms(Q) / rms(P), zc, max: mx, typ: pk / r.rows.length, det: dd, ms: r.ms, lv: ["b", "f"].map((k) => r.rows[0][k].map((_, i) => Math.max(...r.rows.map((c) => Math.abs(c[k][i]))) * 115)) };
  });
  return out;
}"""
LEAN_JS = """({h, face}) => {
  const F = GenFig, G = Gen, style = G.ORB_STYLE.velindra, DT = 1 / 60;
  const g = document.createElement("canvas").getContext("2d");
  const surge = (t) => { const k = Math.min(Math.floor(t / 1.467), 2), tau = t - k * 1.467; return (1 - Math.exp(-tau / 0.55)) / (1 - Math.exp(-1.467 / 0.55)) * 1.4 + k * 1.4; };
  // scripted x path (h): rest 1 s, draw-back 0.35 s, one surge of 1.467 s (a share of 1.4 h), then stop
  const xs = (t) => t < 1 ? 0 : t < 1.35 ? -0.1 * (t - 1) / 0.35 : t < 2.8 ? -0.1 + (1.4 + 0.1) * (1 - Math.exp(-(t - 1.35) / 0.55)) / (1 - Math.exp(-1.45 / 0.55)) : 1.4;
  F.wkMem = {}; const th = [], sp = []; let px = 0;
  for (let i = 0; i < 600; i++) {
    G.t = 10 + i * DT; const x = 500 + xs(i * DT) * h * face;
    F.drawWarlock(g, x, 1000, h, Object.assign({}, style), { face, pose: i * DT < 1 ? "stand" : "walk", key: "v", ph: 5.1, air: 0 });
    const m = F.wkMem && Object.values(F.wkMem)[0]; th.push(m ? (m.qp || 0) * 0.20 * 180 / Math.PI : 0); sp.push(Math.abs((xs(i * DT) - px) * 60)); px = xs(i * DT);
  }
  const pk = Math.max(...th.map(Math.abs)), ip = th.findIndex((v) => Math.abs(v) === pk), s0 = 60 + 21;
  const stop = th.slice(170).reduce((a, v) => Math.max(a, Math.abs(v)), 0);
  return { pk, ip, stop, th: th.filter((_, i) => i % 15 === 0).map((v) => +v.toFixed(1)), sp: sp.filter((_, i) => i % 15 === 0).map((v) => +v.toFixed(1)) };
}"""
BODY_JS = """({h, face}) => {
  const F = GenFig, G = Gen, style = G.ORB_STYLE.velindra, DT = 1 / 60, S = 115 / h;   // S: canvas px to px at her 115 px scene size
  const cw = Math.round(2 * h), ch = Math.round(1.7 * h), y0 = ch - 0.06 * h, cx = cw / 2;
  const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch; const g = cv.getContext("2d", { willReadFrequently: true });
  const surge = (t) => { t = Math.min(t, 3 * 1.467); const k = Math.min(Math.floor(t / 1.467), 2), tau = t - k * 1.467; return (1 - Math.exp(-tau / 0.55)) / (1 - Math.exp(-1.467 / 0.55)) * 1.4 + k * 1.4; };
  const pct = (a, p) => { const s = a.slice().sort((u, v) => u - v); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
  const run = (secs, pathAt, poseAt, first) => {
    F.wkMem = {}; const tt = 100;                                   // a fresh memory and the same clock start for every run
    const nW = 120, nM = Math.round(secs / DT), prev = [], pts = [], mv = [], ys = [];
    let last = null;
    for (let i = -nW; i < nM; i++) {
      G.t = tt + (i + nW) * DT; const s = i < 0 ? 0 : i * DT, x = 500 + pathAt(s) * h * face;
      g.clearRect(0, 0, cw, ch); g.save(); g.translate(cx - x, 0);
      F.drawWarlock(g, x, y0, h, Object.assign({}, style), { face, pose: i < 0 ? first : poseAt(s), key: "v", ph: 5.1, air: 0 }); g.restore();
      if (i < 0) continue;
      const d = g.getImageData(0, 0, cw, ch).data, m = new Uint8Array(cw * ch);
      let top = ch, bot = -1, lo = cw, hi = -1;
      for (let k = 0; k < m.length; k++) if (d[k * 4 + 3] > 128) { m[k] = 1; const r = (k / cw) | 0, c = k - r * cw; if (r < top) top = r; if (r > bot) bot = r; if (c < lo) lo = c; if (c > hi) hi = c; }
      if (last) { let n = 0; for (let k = 0; k < m.length; k++) n += m[k] ^ last[k]; mv.push(n * S * S); }
      last = m;
      const rowX = (r) => { let s = 0, n = 0; for (let c = 0; c < cw; c++) if (m[r * cw + c]) { s += c; n++; } return s / n; };
      const colY = (c) => { let s = 0, n = 0; for (let r = 0; r < ch; r++) if (m[r * cw + c]) { s += r; n++; } return s / n; };
      const bk = face > 0 ? lo : hi, fr = face > 0 ? hi : lo;
      ys.push([top, bot]); pts.push([[rowX(top) - cx, top - y0], [rowX(bot) - cx, bot - y0], [bk - cx, colY(bk) - y0], [fr - cx, colY(fr) - y0]].map((p) => [p[0] * S, p[1] * S]));
    }
    const spd = [[], [], [], []], acc = [], rev = [0, 0, 0, 0];
    for (let e = 0; e < 4; e++) {
      const v = []; for (let i = 1; i < pts.length; i++) v.push([pts[i][e][0] - pts[i - 1][e][0], pts[i][e][1] - pts[i - 1][e][1]]);
      v.forEach((u) => spd[e].push(Math.hypot(u[0], u[1])));
      for (let i = 1; i < v.length; i++) {
        acc.push(Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]));
        if (spd[e][i] > 0.1 && spd[e][i - 1] > 0.1 && v[i][0] * v[i - 1][0] + v[i][1] * v[i - 1][1] < 0) rev[e]++;
      }
    }
    const mean = mv.reduce((a, b) => a + b, 0) / mv.length;
    return { mean, p95: pct(mv, 0.95), max: Math.max(...mv), sp95: spd.map((a) => pct(a, 0.95)), spMax: spd.map((a) => Math.max(...a)), acc95: pct(acc, 0.95), rev: rev.reduce((a, b) => a + b, 0) / secs, frames: pts.length,
      yTop: [Math.min(...ys.map((v) => v[0])), Math.max(...ys.map((v) => v[0]))].map((v) => (v - y0) * S), yBot: [Math.min(...ys.map((v) => v[1])), Math.max(...ys.map((v) => v[1]))].map((v) => (v - y0) * S) };
  };
  return {
    rest: run(6, () => 0, () => "stand", "stand"),
    swim: run(3 * 1.467 + 2, surge, () => "walk", "stand"),
    cast: run(4, () => 0, (s) => s < 1 ? "stand" : "cast", "stand"),
  };
}"""
ROWS_JS = """({h, face, ratio, mode}) => {
  const F = GenFig, G = Gen, style = G.ORB_STYLE.velindra, hh = 420, cw = Math.round(ratio * hh), ch = Math.round(1.66 * hh), lab = Math.round(0.07 * hh), y0 = ch - 0.06 * hh, WALK = 0.9, DT = 1 / 60;
  const mk = (w, k) => { const c = document.createElement("canvas"); c.width = w; c.height = k; return c; };
  const scratch = mk(8, 8).getContext("2d");
  const step = (x, pose) => F.drawWarlock(scratch, x, y0, hh, Object.assign({}, style), { face, pose, key: "v", ph: 5.1, air: 0 });
  const frames = [];                                         // [label, canvas]
  F.wkMem = {}; let x = cw / 2;
  const grab = (label, pose) => { const c = mk(cw, ch), g = c.getContext("2d"); g.fillStyle = "#0e1215"; g.fillRect(0, 0, cw, ch); g.translate(cw / 2 - x, 0); F.drawWarlock(g, x, y0, hh, Object.assign({}, style), { face, pose, key: "v", ph: 5.1, air: 0 }); frames.push([label, c]); };
  if (mode === "pulse") {
    const t0 = 2.2, n0 = Math.round(t0 / DT);                // 2.2 s = 2 cycles: phase 0 at the start
    for (let i = 0; i <= n0 + 66; i++) {
      G.t = i * DT; x += WALK * hh * DT * face; step(x, "walk");
      if (i >= n0 && (i - n0) % 11 === 0 && frames.length < 6) grab("phase " + (((i - n0) / 66) % 1).toFixed(2), "walk");
    }
  } else {
    for (let i = 0; i < 60; i++) { G.t = 5 + i * DT; step(x, "stand"); }
    [0, 5, 10, 14, 18].forEach((k, j) => {
      for (let i = j ? [0, 5, 10, 14, 18][j - 1] + 1 : 0; i <= k; i++) { G.t = 6 + i * DT; step(x, "cast"); }
      grab((k / 60).toFixed(2) + " s", "cast");
    });
  }
  const out = mk(frames.length * cw, ch + lab), o = out.getContext("2d");
  o.fillStyle = "#0e1215"; o.fillRect(0, 0, out.width, out.height); o.font = Math.round(0.045 * hh) + "px sans-serif"; o.textAlign = "center"; o.fillStyle = "#9aa";
  frames.forEach((f, i) => { o.drawImage(f[1], i * cw, 0); o.fillText(f[0], (i + 0.5) * cw, ch + 0.05 * hh); });
  return { png: out.toDataURL("image/png") };
}"""
THIN_COLS = {"#a3101c": "red", "#801019": "red", "#5c0810": "red", "#36040a": "red", "#080a0c": "void", "#e2c79c": "horn", "#a8825a": "horn"}

def fig_mode():
    import base64, io
    import numpy as np
    from scipy import ndimage
    name = opt("--fig")
    if name not in ("cadmus", "mordrial", "aelius", "velindra"): die(f"--fig {name!r}: cadmus, mordrial, aelius or velindra")
    sweep = "--sweep" in argv
    if sweep and name != "velindra": die("--sweep goes with --fig velindra")
    h, face = int(num(opt("--h", 420 if sweep else 1400), "--h")), int(num(opt("--face", 1), "--face"))
    if face not in (1, -1): die("--face is 1 or -1")
    anim = opt("--anim")
    if anim not in (None, "lean", "body", "cloth"): die(f"--anim {anim!r}: lean, body or cloth")
    if opt("--anim") == "lean":
        if name != "velindra": die("--anim goes with --fig velindra")
        httpd, base = snap.nav.start_server()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(args=snap.CHROME); page = browser.new_page(); errs = []
                page.on("pageerror", lambda e: errs.append(str(e)))
                page.goto(f"{base}/404.html")
                for js in ("lib/util", "lib/paint", "genesis/genesis-titanfight", "genesis/genesis-state", "genesis/genesis-paint", "genesis/genesis-figures"):
                    page.add_script_tag(url=f"{base}/js/{js}.js")
                r = page.evaluate(LEAN_JS, {"h": h, "face": face}); browser.close()
        finally:
            httpd.shutdown()
        if errs: die("page errors:\n" + "\n".join(errs))
        print(f"lean: peak {r['pk']:.1f} deg at frame {r['ip']} (surge starts at frame 81); late peak {r['stop']:.1f} deg; angle every 0.25 s {r['th']}")
        return
    if opt("--anim") == "body":
        if name != "velindra": die("--anim goes with --fig velindra")
        httpd, base = snap.nav.start_server()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(args=snap.CHROME); page = browser.new_page(); errs = []
                page.on("pageerror", lambda e: errs.append(str(e)))
                page.goto(f"{base}/404.html")
                for js in ("lib/util", "lib/paint", "genesis/genesis-titanfight", "genesis/genesis-state", "genesis/genesis-paint", "genesis/genesis-figures"):
                    page.add_script_tag(url=f"{base}/js/{js}.js")
                r = page.evaluate(BODY_JS, {"h": 460, "face": face}); browser.close()
        finally:
            httpd.shutdown()
        if errs: die("page errors:\n" + "\n".join(errs))
        for nm, v in r.items():
            f2 = lambda a: "/".join(f"{x:.2f}" for x in a)
            print(f"{nm} ({v['frames']} frames, px at 115): moving px/frame mean {v['mean']:.1f} p95 {v['p95']:.1f} max {v['max']:.1f} | extremes top/bottom/back/front speed p95 {f2(v['sp95'])} max {f2(v['spMax'])} px/frame, |accel| p95 {v['acc95']:.3f} | reversals {v['rev']:.1f}/s | y vs feet line, px at 115: top {v['yTop'][0]:.1f} to {v['yTop'][1]:.1f}, bottom {v['yBot'][0]:.1f} to {v['yBot'][1]:.1f}")
        return
    if opt("--anim") == "cloth":
        if name != "velindra": die("--anim goes with --fig velindra")
        httpd, base = snap.nav.start_server()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(args=snap.CHROME); page = browser.new_page(); errs = []
                page.on("pageerror", lambda e: errs.append(str(e)))
                page.goto(f"{base}/404.html")
                for js in ("lib/util", "lib/paint", "genesis/genesis-titanfight", "genesis/genesis-state", "genesis/genesis-paint", "genesis/genesis-figures"):
                    page.add_script_tag(url=f"{base}/js/{js}.js")
                r = page.evaluate(ANIM_JS, {"h": h, "face": face}); browser.close()
        finally:
            httpd.shutdown()
        if errs: die("page errors:\n" + "\n".join(errs))
        for nm, v in r.items():
            print(f"{nm}: (a) lag pin->tip {v['lag']} frames (12-40)  (b) tip/pin RMS {v['ratio']:.2f} (>=3)  (c) zero crossings {v['zc']} (2-4)  (d) max |back| {v['max']:.3f} h = {v['max'] * 115:.1f} px, typical per-frame peak {v['typ']:.3f} h = {v['typ'] * 115:.1f} px (<=0.20)  (e) seek diff {v['det']:.4f} h (<0.01)  (f) {v['ms']:.3f} ms/frame")
            for side, a in zip(("back", "front"), v["lv"]): print(f"  {nm} max |u| per level, {side} (px at 115): " + " ".join(f"{x:.1f}" for x in a))
        return
    beside = opt("--beside")
    if beside not in (None, "mordrial") or (beside and name != "cadmus"): die("--beside mordrial goes with --fig cadmus")
    poses = ["sweep"] if sweep else opt("--pose", "stand").split(",")
    if not sweep and any(p not in ("stand", "walk", "half", "cast", "pulse", "bloom") for p in poses): die("--pose is stand, walk, half and/or cast (pulse and bloom for velindra), comma separated")
    if any(p in ("pulse", "bloom") for p in poses) and name != "velindra": die("--pose pulse and bloom go with --fig velindra")
    thin, pair, x3 = opt("--thin"), opt("--pair"), "--x3" in argv
    W, Hc = (2.0 if beside else num(opt("--wide", 1.2), "--wide")) * h, 1.66 * h   # --wide 1.7: room for Velindra's legs
    out = ROOT / "snapshots" / "cshot" / scene / f"r{rnd}"; out.mkdir(parents=True, exist_ok=True)
    suffix = ("_beside" if beside else "") + ("_x3" if x3 else "") + ("_L" if face == -1 else "")
    httpd, base = snap.nav.start_server(); shots = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=snap.CHROME)
            page = browser.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e))); page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            page.goto(f"{base}/404.html")
            for js in ("lib/util", "lib/paint", "genesis/genesis-titanfight", "genesis/genesis-state", "genesis/genesis-paint", "genesis/genesis-figures"):
                page.add_script_tag(url=f"{base}/js/{js}.js")
            for js in evals: page.evaluate(js)
            for pose in poses:
                if pose in ("pulse", "bloom"):
                    r = page.evaluate(ROWS_JS, {"h": h, "face": face, "ratio": W / h, "mode": pose}); shots.append((pose, Image.open(io.BytesIO(base64.b64decode(r["png"].split(",", 1)[1]))).convert("RGB"))); continue
                if sweep:
                    r = page.evaluate(SWEEP_JS, {"h": h, "face": face}); shots.append((pose, Image.open(io.BytesIO(base64.b64decode(r["png"].split(",", 1)[1]))).convert("RGB"))); sw = r["W"]; continue
                r = page.evaluate(FIG_JS, {"name": name, "beside": bool(beside), "h": h, "face": face, "pose": pose, "W": W, "Hc": Hc})
                im = Image.open(io.BytesIO(base64.b64decode(r["png"].split(",", 1)[1]))).convert("RGB")
                print(f"{pose}: Gen.t = {r['t']:.4f}")
                shots.append((pose, im))
            browser.close()
    finally:
        httpd.shutdown()
    if errs: die("page errors:\n" + "\n".join(errs))
    if sweep:
        for k, lim, hi, what in (("a1", 0.56, 1, "knee ly max"), ("a2", -0.36, 0, "knee lx min"), ("b", 0.13, 1, "rise below ly 1"), ("c1", 0.35, 0, "widest ly low"), ("c2", 0.75, 1, "widest ly high"), ("d", 0, 1, "crossing steps")):
            v = sw[k]["v"]; print(f"{k} {what}: {v:.3f} limit {lim} from {sw[k].get('first' if k == 'd' else 's', '-')}  " + ("OK" if (v <= lim if hi else v >= lim) else "FAIL"))
    if thin is not None:
        sq, mn = num(thin, "--thin") * 10 * h / 1400, 50 * h / 1400   # 4 scene px = 40 px at h 1400
        sq = max(1, round(sq))
        for pose, im in shots:
            a = np.asarray(im, dtype=int); rows, bad = [], 0
            for hexc, kind in THIN_COLS.items():
                c = np.array([int(hexc[i:i + 2], 16) for i in (1, 3, 5)])
                lab, n = ndimage.label((np.abs(a - c) <= 2).all(axis=2))
                for k, sl in enumerate(ndimage.find_objects(lab), 1):
                    m = lab[sl] == k; px = int(m.sum())
                    if px < mn: continue
                    fail = not ndimage.binary_erosion(m, np.ones((sq, sq)), border_value=0).any()
                    bad += fail
                    rows.append(f"  {hexc} {kind} area {px / (h / 140) ** 2:.1f} px2 box x{sl[1].start}-{sl[1].stop - 1} y{sl[0].start}-{sl[0].stop - 1}" + ("  FAIL" if fail else ""))
            print(f"thin {thin} {name} {pose}: {len(rows)} pieces")
            print("\n".join(rows)); print(f"failing: {bad} of {len(rows)}")
        return
    for pose, im in shots:
        if x3:
            big = im.resize((im.width * 3, im.height * 3), Image.NEAREST)
            both = Image.new("RGB", (im.width + 12 + big.width, big.height), BACKDROP); both.paste(im, (0, 0)); both.paste(big, (im.width + 12, 0)); im = both
        fn = f"fig_{name}_sweep{suffix}.png" if sweep else f"fig_{name}{suffix}_{pose}.png"
        old = None
        if pair is not None:
            of = ROOT / "snapshots" / "cshot" / scene / f"r{pair}" / fn
            old = Image.open(of).convert("RGB") if of.exists() else None
        im.save(out / fn); print(out / fn)
        if pair is not None:
            if old is None: print(f"{fn} missing in r{pair}"); continue
            pr = Image.new("RGB", (old.width + 12 + im.width, max(old.height, im.height)), BACKDROP)
            pr.paste(old, (0, 0)); pr.paste(im, (old.width + 12, 0)); pr.save(out / f"pair_{fn}")
            print(out / f"pair_{fn}"); print(f"diff px: {diffpx(im, old)}")

def diffpx(a, b):
    """Pixels that differ between two images (exact, any channel)."""
    if a.size != b.size: return a.size[0] * a.size[1]
    d = ImageChops.difference(a, b); r, g, bl = d.split()
    return a.size[0] * a.size[1] - ImageChops.lighter(ImageChops.lighter(r, g), bl).histogram()[0]

def rebox_mode():
    old, k = opt("--rebox"), int(num(opt("--x", 3), "--x"))
    if k < 1: die("--x must be a whole number of 1 or more")
    specs = opts("--box")
    if not specs: die("--rebox needs at least one --box <frame>=x0,y0,x1,y1")
    base = ROOT / "snapshots" / "cshot" / scene
    rows = []
    for s in specs:
        fr, eq, bx = s.partition("=")
        try: b = tuple(int(v) for v in bx.split(","))
        except ValueError: b = ()
        if not eq or not fr or len(b) != 4: die(f"--box {s!r}: expected <frame>=x0,y0,x1,y1")
        fn = fr if fr.endswith(".png") else fr + ".png"
        ims = []
        for r in (old, rnd):
            f = base / f"r{r}" / "frames" / fn
            if not f.exists(): die(f"frame missing: {f}")
            ims.append(Image.open(f).convert("RGB"))
        for im in ims:
            if not (0 <= b[0] < b[2] <= im.width and 0 <= b[1] < b[3] <= im.height):
                die(f"--box {s!r}: not inside {fn} ({im.width}x{im.height}) or empty")
        z = [im.crop(b).resize(((b[2] - b[0]) * k, (b[3] - b[1]) * k), Image.NEAREST) for im in ims]
        rows.append((f"{fn[:-4]}   r{old} left | r{rnd} right", z))
    sw = max(z[0].width + 16 + z[1].width for _, z in rows)
    sh = sum(14 + max(z[0].height, z[1].height) for _, z in rows) + (len(rows) - 1) * 16
    pb = Image.new("RGB", (sw, sh), BACKDROP); d = ImageDraw.Draw(pb); y = 0
    for label, (a, b) in rows:
        rw = a.width + 16 + b.width
        d.rectangle([0, y, rw - 1, y + 13], fill=(20, 20, 20)); d.text((3, y + 1), label, fill=(255, 220, 120))
        pb.paste(a, (0, y + 14)); pb.paste(b, (a.width + 16, y + 14))
        y += 14 + max(a.height, b.height) + 16
    out = base / f"r{rnd}"; out.mkdir(parents=True, exist_ok=True)
    fp = out / (opt("--name", "pairbox") + ".png"); pb.save(fp); print(fp, f"{pb.width} x {pb.height}")

def sheet_mode():
    name, mx = opt("--sheet"), int(num(opt("--max", 2400), "--max"))
    base = ROOT / "snapshots" / "cshot" / scene
    def crop(c):
        f, eq, bx = c.partition("=")
        r, _, fn = f.partition(":")
        fp = base / f"r{r}" / fn
        if not fp.exists(): die(f"file missing: {fp}")
        im = Image.open(fp).convert("RGB")
        if not eq: return im
        b = tuple(int(v) for v in bx.split(","))
        if not (len(b) == 4 and 0 <= b[0] < b[2] <= im.width and 0 <= b[1] < b[3] <= im.height):
            die(f"crop {c!r}: not inside {fn} ({im.width}x{im.height}) or empty")
        return im.crop(b)
    rows = []
    for s in opts("--row"):
        label, *prs = [p.strip() for p in s.split("|")]
        pairs = []
        for p in prs:
            l, r, k = p.split()
            pairs.append([crop(l), crop(r), int(k)])
        if not pairs: die(f"--row {s!r}: no pairs")
        w = lambda: sum(a.width * k + 16 + b.width * k for a, b, k in pairs) + 16 * (len(pairs) - 1)
        while w() > mx:
            q = max((q for q in pairs if q[2] > 1), key=lambda q: q[2], default=None)
            if q is None: die(f"--row {label!r}: {w()} px wide even at x1")
            q[2] -= 1; print(f"row {label!r}: x lowered to {q[2]} to fit {mx}")
        rows.append((label, pairs, w()))
    if not rows: die("--sheet needs at least one --row")
    hs = [max(max(a.height, b.height) * k for a, b, k in pr) for _, pr, _ in rows]
    sw, sh = max(w for _, _, w in rows), sum(14 + h + 16 for h in hs) - 16
    pb = Image.new("RGB", (sw, sh), BACKDROP); d = ImageDraw.Draw(pb); y = 0
    for (label, pr, w), h in zip(rows, hs):
        d.rectangle([0, y, w - 1, y + 13], fill=(20, 20, 20)); d.text((3, y + 1), label, fill=(255, 220, 120))
        x = 0
        for a, b, k in pr:
            for im in (a, b):
                pb.paste(im.resize((im.width * k, im.height * k), Image.NEAREST), (x, y + 14)); x += im.width * k + 16
        y += 14 + h + 16
    out = base / f"r{rnd}"; out.mkdir(parents=True, exist_ok=True)
    fp = out / (name + ".png"); pb.save(fp); print(fp, f"{pb.width} x {pb.height}")

if opt("--fig"):
    fig_mode(); sys.exit(0)
if opt("--sheet") is not None:
    sheet_mode(); sys.exit(0)
if opt("--rebox") is not None:
    rebox_mode(); sys.exit(0)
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
grid, against = "--grid" in argv, opt("--against", opt("--pair"))
follow, pairclip = "--follow" in argv, opt("--pair-clip")
if "--pair-clip" in argv and (pairclip is None or pairclip.startswith("--")): die("--pair-clip needs a round")
if pairclip is not None and "--clip" not in argv: die("--pair-clip needs --clip")
if pairclip is not None and not follow and pairclip == rnd: die(f"--pair-clip {pairclip}: that is this round, whose frames are replaced; name an older round")
if grid:
    if at is not None: die("--grid takes --t a,b, not --at")
    if "--fps" in argv: die("--grid shoots two frames per 1/12 s tick, not --fps")
    if ab is None: die("--grid needs --t a,b")
    ticks = [n for n in range(math.ceil(ab[0] * 12 - 1e-9), math.ceil(ab[1] * 12 - 1e-9))]   # tick n = [n/12, (n+1)/12)
out = ROOT / "snapshots" / "cshot" / scene / f"r{rnd}"
WHERE = "Gen.BEATS[Gen.beat].id + ' ' + Gen.local.toFixed(2) + 's'"

# --clip: the page's pacer paints on a 16.67 ms slot, the faked rAF comes every 16 ms, so it drops a paint now and then
# (a 32 ms step, so the beat clock steps 16 and 48 ms alternately). The page sees a 60.0 Hz clock instead: every tick paints.
CLIPK = 1000 / 60 / 16
CLIPCLOCK = f"""(() => {{ const k = {CLIPK}, now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window);
  performance.now = () => now() * k;
  window.requestAnimationFrame = f => raf(t => f(t * k)); }})();"""

def tick(page, ms):
    """--fast: jump the clock ms (due timers and frames fire once), then move the transitions."""
    page.clock.fast_forward(ms)
    page.evaluate(ANIMS_JS, ms)

def want(page):
    """The figures fill their measuring numbers only when asked: ask before the first draw, so t = 0 has them too."""
    if dump: page.evaluate("GenFig.cadWant = GenFig.aelWant = GenFig.velWant = GenFig.houndWant = true; if (window.GenRexOut) GenRexOut.probeWant = true")
    if follow: page.evaluate("GenFig.velWant = true")      # her screen anchor, for the crop

def load_fast(browser, base, bid):
    _, page = snap.new_ctx(browser, viewport={"width": W, "height": H})
    if "--reduced" in argv: page.emulate_media(reduced_motion="reduce")
    page.add_init_script("Math.random = () => 0.5")
    page.goto(f"{base}/?genesis=1&gbeat={bid}")
    page.wait_for_load_state("load")
    want(page)
    page.evaluate("document.fonts.ready")
    page.evaluate("window.__snapRelease()")        # nothing to hold: let the gate's site:enter through
    deadline = time.time() + 60
    while not page.evaluate("!!(window.Gen && Gen.local)"):
        if time.time() > deadline: die("the cutscene clock never started (Gen.local stayed 0)")
        tick(page, 16 if page.evaluate("!!(window.Gen && Gen.active)") else 200)
    page._bid, page._at = bid, page.evaluate(f"Gen.secs('{bid}')")
    return page, page.evaluate("Gen.BEATS.map(b => [b.id, b.dur])")

def load(browser, base, bid):
    if fast: return load_fast(browser, base, bid)
    page = snap.genesis_page(browser, base)
    page.set_viewport_size({"width": W, "height": H})
    if "--reduced" in argv: page.emulate_media(reduced_motion="reduce")
    page.add_init_script("Math.random = () => 0.5")
    if "--clip" in argv: page.add_init_script(CLIPCLOCK)
    page.goto(f"{base}/?genesis=1&gbeat={bid}")
    page.wait_for_load_state("load")
    want(page)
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

def shoot(page, t, name, track=False, calls=0):
    """Step to t s after the beat's start (17 ms before, then one 17 ms tick), then screenshot.
    calls (--clip): instead step that many 16 ms draws, so every frame is the same step apart.
    Returns the file and where the page really is (beat id, seconds into it)."""
    if fast: return shoot_fast(page, t, name, track)
    k = CLIPK if "--clip" in argv else 1                  # --clip: the page's clock runs k times the faked one
    if calls:
        for _ in range(calls - 1): page.clock.run_for(16)
        ms = 16 * (calls - 1)
    else:
        ms = max(0, round((t - page._at) * 1000 / k) - 17)
        if ms: page.clock.run_for(ms)
    if track: page.evaluate("GenFig.velDbg = null")       # --follow: the first Velindra drawn in the last tick sets velDbg.scr
    last = 16 if calls else 17
    page.clock.run_for(last)
    page._at += (ms + last) / 1000 * k
    f = out / "frames" / name
    page.screenshot(path=str(f), animations="disabled", caret="hide")
    if track: scrs.append(page.evaluate("GenFig.velDbg && GenFig.velDbg.scr"))
    real.append(page.evaluate(f"Gen.secs('{beat}')"))   # the --beat clock, running on past the beat's end (Gen.local restarts)
    return f, page.evaluate(WHERE)

def shoot_fast(page, t, name, track=False):
    step, left = min(1 / fps, 0.05), None
    for _ in range(int(max(0, t - page._at) / step) * 3 + 20):
        left = t - page._at
        if left <= 0.008: break
        if track: page.evaluate("GenFig.velDbg = null")   # every tick: velDbg.scr keeps the first draw after a clear
        tick(page, max(1, round(min(left, step) * 1000)))
        page._at = page.evaluate(f"Gen.secs('{page._bid}')")
    else: die(f"the cutscene clock stopped at {page._at:.3f} s, short of {t:g} s")
    f = out / "frames" / name
    page.screenshot(path=str(f), type="jpeg", quality=92, caret="hide")
    if track: scrs.append(page.evaluate("GenFig.velDbg && GenFig.velDbg.scr"))
    real.append(page.evaluate(f"Gen.secs('{beat}')"))
    return f, page.evaluate(WHERE)

t0 = time.time()
frames, extra, data = [], [], []     # (label, path)
scrs = []                            # --follow: Velindra's screen {x, y, h} after each main frame (None: not drawn)
real = []                            # Gen.local after each shoot(), unrounded
httpd, base = snap.nav.start_server()
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chromium", args=GPU) if fast else p.chromium.launch(args=snap.CHROME)
        page, durs = load(browser, base, beat)
        if fast:
            renderer = page.evaluate("""(() => { const g = document.createElement("canvas").getContext("webgl");
              const x = g && g.getExtension("WEBGL_debug_renderer_info"); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : "none"; })()""")
        started = time.time()
        dur, end = span(durs, beat)
        clipstep = False
        if grid: times = [(n + q) / 12 for n in ticks for q in (0.5, 0.9)]
        elif at is not None: times = at
        else:
            a, b = ab or (0, max(0, dur - 0.05))                      # whole beat: stop inside it
            clipstep = "--clip" in argv and not fast   # --fast steps 1/fps on its own clock
            dt = max(1, int(60 / fps + 0.5)) / 60 if clipstep else 1 / fps   # --clip: whole 16 ms draws a frame, so no frame gets an extra draw
            if clipstep: a = page._at + max(1, round((a - page._at) * 60)) / 60   # the first frame sits on a draw, so the last stays inside the beat
            times =[a + k * dt for k in range(int((b - a) / dt + 1e-9) + 1)]   # never past b
        times = check(beat, end, times)                  # every time is checked before any stepping
        also = [(b, check(b, span(durs, b)[1], [t])[0]) for b, t in also]
        for js in evals: page.evaluate(js)
        olds = {}                                        # the older round, read before this one replaces its files
        if against is not None:
            for nm in [f"f_{round(t * 60):04d}.png" for t in times] + [f"f_{b}_{round(t * 60):04d}.png" for b, t in also]:
                of = ROOT / "snapshots" / "cshot" / scene / f"r{against}" / "frames" / nm
                if of.exists(): olds[nm] = Image.open(of).convert("RGB")
        oldclip = None
        if pairclip is not None and not follow:          # the older round's frames must be there before anything is shot
            oldframes = ROOT / "snapshots" / "cshot" / scene / f"r{pairclip}" / "frames"
            if not oldframes.is_dir(): die(f"--pair-clip {pairclip}: {oldframes} does not exist")
        if pairclip is not None and follow:              # the older round's follow clip, kept aside before this round replaces its files
            oc = ROOT / "snapshots" / "cshot" / scene / f"r{pairclip}" / "clip_follow.webm"
            if not oc.exists(): die(f"--pair-clip {pairclip}: {oc} does not exist")
            oldclip = out / "_old_follow.webm"; out.mkdir(parents=True, exist_ok=True); shutil.copyfile(oc, oldclip)
            atexit.register(oldclip.unlink, missing_ok=True)   # also when the run dies
        for old in ("sheet.png", "closeup.png", "data.json", "clip.webm", "clip_follow.webm", "pair_follow.webm", "pair.webm"): (out / old).unlink(missing_ok=True)
        shutil.rmtree(out / "frames", ignore_errors=True); shutil.rmtree(out / "follow", ignore_errors=True)
        (out / "frames").mkdir(parents=True)
        for t in times:
            f, where = shoot(page, t, f"f_{round(t * 60):04d}.{EXT}", follow, max(1, round((t - page._at) * 60)) if clipstep else 0)
            frames.append((f"{t:.2f} {where}", f))
            if dump: data.append({"t": round(t, 4), "at": round(page._at, 4), "value": page.evaluate(dump)})
        for b, t in also:
            pg, _ = load(browser, base, b)
            for js in evals: pg.evaluate(js)
            f, where = shoot(pg, t, f"f_{b}_{round(t * 60):04d}.{EXT}")
            extra.append((where, f))
        errs = list(snap.ERRORS)
        stepped = time.time()
        snap.close_shared(); browser.close()
finally:
    httpd.shutdown()
if errs:
    die("console errors:\n" + "\n".join(str(e) for e in errs))

if not grid and len(times) > 1:
    st = [(b - a) * 1000 for a, b in zip(real, real[1:len(times)])]
    off = [f"{real[i + 1]:.2f}s {d:.2f}" for i, d in enumerate(st) if abs(d - sorted(st)[len(st) // 2]) > 1]
    print(f"STEP: {len(times)} frames, beat clock step min/max {min(st):.2f} / {max(st):.2f} ms" + (f"; {len(off)} off-step: " + ", ".join(off[:8]) if off else ""))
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
    if opt("--pair") is not None:
        for _, f in frames + extra:
            if f.name in olds:
                new = Image.open(f).convert("RGB"); pr = Image.new("RGB", (new.width * 2 + 12, new.height), BACKDROP)
                pr.paste(olds[f.name], (0, 0)); pr.paste(new, (new.width + 12, 0)); pr.save(out / f"pair_{f.name}")
        if closeup:
            rows = []
            for _, f in frames + extra:
                if f.name in olds:
                    z = [im.crop(closeup).resize(((closeup[2] - closeup[0]) * 4, (closeup[3] - closeup[1]) * 4), Image.NEAREST) for im in (olds[f.name], Image.open(f).convert("RGB"))]
                    rows.append(z)
            if rows:
                zw, zh = rows[0][0].size; pc = Image.new("RGB", (zw * 2 + 16, len(rows) * zh + (len(rows) - 1) * 16), BACKDROP)
                for k, (a, b) in enumerate(rows): pc.paste(a, (0, k * (zh + 16))); pc.paste(b, (zw + 16, k * (zh + 16)))
                pc.save(out / "pair_closeup.png"); print(out / "pair_closeup.png", f"{pc.width} x {pc.height}")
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
made = []
if follow:
    (out / "follow").mkdir(exist_ok=True); last = None; skipped = 0; hs = [s["h"] for s in scrs if s]
    for (_, f), s in zip(frames, scrs):
        last = s or last
        if not last: skipped += 1; continue
        hh = last["h"]; x0, y0 = last["x"] - 1.6 * hh, last["y"] - 1.9 * hh
        im = Image.open(f).convert("RGB").crop((round(x0), round(y0), round(x0 + 3.2 * hh), round(y0 + 2.4 * hh))).resize((736, 552), Image.NEAREST)
        to = out / "follow" / (f.stem + ".png"); im.save(to); made.append(to)   # png also with --fast
    if skipped: print(f"follow: skipped the first {skipped} frame(s), Velindra not drawn yet")
    print(f"follow: {len(made)} frames in {out / 'follow'}; her screen h {min(hs):.1f} to {max(hs):.1f} px" if hs else "follow: Velindra was never drawn")
clip_t = time.time()
if "--clip" in argv:
    ff = shutil.which("ffmpeg")
    if not ff:
        try:
            import imageio_ffmpeg; ff = imageio_ffmpeg.get_ffmpeg_exe()
        except Exception:
            die("ffmpeg is missing (no ffmpeg on PATH, no imageio_ffmpeg)")
    clipdt = 1 / fps if fast else max(1, int(60 / fps + 0.5)) / 60  # the step the frames were shot at
    lst = out / "clip.txt"
    lst.write_text("".join(f"file 'frames/{f.name}'\nduration {clipdt:.5f}\n" for _, f in frames), encoding="utf-8")
    vf = ["crop=%d:%d:%d:%d" % (crop[2] - crop[0], crop[3] - crop[1], crop[0], crop[1])] if crop else []
    vf.append("crop=trunc(iw/2)*2:trunc(ih/2)*2")
    enc = ["-r", f"{1 / clipdt:.5f}", "-c:v", "libvpx-vp9", *(["-deadline", "realtime", "-cpu-used", "5", "-row-mt", "1", "-b:v", "8M"] if fast else []), "-pix_fmt", "yuv420p"]
    r = subprocess.run([ff, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-vf", ",".join(vf),
                        *enc, str(out / "clip.webm")], capture_output=True, text=True, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    lst.unlink()
    if r.returncode: die("ffmpeg failed: " + r.stderr[-300:])
    written.append(out / "clip.webm")
    if pairclip is not None and not follow:
        old, new = ({f.stem: f for f in d.iterdir() if f.suffix in (".jpg", ".png")} for d in (oldframes, out / "frames"))
        names = sorted(old.keys() & new.keys())
        if not names: die(f"--pair-clip {pairclip}: no frame of this round has a partner in {oldframes}")
        with tempfile.TemporaryDirectory() as tmp:
            for i, nm in enumerate(names):
                a, b = Image.open(old[nm]).convert("RGB"), Image.open(new[nm]).convert("RGB")
                if a.size != b.size: a = a.resize(b.size, Image.LANCZOS)
                pr = Image.new("RGB", (b.width * 2 + 8, b.height + 28), "#0e1215"); d = ImageDraw.Draw(pr)
                pr.paste(a, (0, 28)); pr.paste(b, (b.width + 8, 28))
                d.text((3, 9), f"before {pairclip}", fill=(255, 220, 120)); d.text((b.width + 11, 9), f"after {rnd}", fill=(255, 220, 120))
                pr.save(Path(tmp) / f"{i:05d}.png", compress_level=1)
            plst = Path(tmp) / "pair.txt"
            plst.write_text("".join(f"file '{i:05d}.png'\nduration {clipdt:.5f}\n" for i in range(len(names))), encoding="utf-8")
            r = subprocess.run([ff, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(plst), "-vf", "crop=trunc(iw/2)*2:trunc(ih/2)*2",
                                *enc, str(out / "pair.webm")], capture_output=True, text=True, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
            if r.returncode: die("ffmpeg failed: " + r.stderr[-300:])
        written.append(out / "pair.webm")
        print(f"pair: {len(names)} frames paired; without a partner: {len(old) - len(names)} in r{pairclip}, {len(new) - len(names)} in r{rnd}")
    if made:
        lst.write_text("".join(f"file 'follow/{f.name}'\nduration {clipdt:.5f}\n" for f in made), encoding="utf-8")
        def ffrun(args):
            r = subprocess.run([ff, "-y", "-loglevel", "error"] + args, capture_output=True, text=True, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
            if r.returncode: die("ffmpeg failed: " + r.stderr[-300:])
        ffrun(["-f", "concat", "-safe", "0", "-i", str(lst), "-r", f"{1 / clipdt:.5f}", "-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p", str(out / "clip_follow.webm")])
        written.append(out / "clip_follow.webm")
        if oldclip:
            ffrun(["-i", str(oldclip), "-i", str(out / "clip_follow.webm"), "-filter_complex", "[0:v]pad=iw+8:ih:0:0:color=0x0e1215[a];[a][1:v]hstack", "-r", f"{1 / clipdt:.5f}", "-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p", str(out / "pair_follow.webm")])
            written.append(out / "pair_follow.webm")
        lst.unlink()
print(out / "frames", f"({len(frames) + len(extra)} {EXT})")
for w in written: print(w)
if fast:
    print(f"fast: start {started - t0:.1f} s, stepping {stepped - started:.1f} s, clip {time.time() - clip_t if '--clip' in argv else 0:.1f} s; renderer: {renderer}")
print(f"cshot: {len(frames) + len(extra)} frames in {time.time() - t0:.1f} s")
if follow and not made: die("--follow wrote nothing, Velindra is never drawn in these frames" + (" (no clip_follow.webm)" if "--clip" in argv else ""))
