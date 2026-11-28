"""HUD colour census: py -3 tools/hudrec.py . <run> <hudshot args...> [--pair <before run>]
Runs tools/hudshot.py with a canvas recorder. Writes every text, stroke and fill of one HUD frame (colour, alpha, screen box, layer) to snapshots/<run>/<shot name>.json (gitignored),
and prints the census: wing draw ops (box centre y >= 700, x < 777 left, x > 1224 right) whose colour is off the HUD palette, all of them in <shot name>-census.txt.
--pair <before run> also writes <shot name>-pair.png: that run's same shot (y 700-1009) stacked above this run's.
The page clock is stopped (tools/snap.py), so nothing here may await a timer: the frame is run with page.clock.run_for."""
import importlib.util, json, re, sys
from pathlib import Path
ROOT = Path(sys.argv[1]).resolve(); ARGS = sys.argv[2:]; PAIR = None
if "--pair" in ARGS:
    i = ARGS.index("--pair"); PAIR = ARGS[i + 1]; del ARGS[i:i + 2]
OUT = ROOT / "snapshots" / ARGS[0]; OUT.mkdir(parents=True, exist_ok=True)
spec = importlib.util.spec_from_file_location("hudshot", ROOT / "tools" / "hudshot.py")
hs = importlib.util.module_from_spec(spec); spec.loader.exec_module(hs)
snap = hs.snap
REC = r"""(() => {
  const P = CanvasRenderingContext2D.prototype, R = window.__rec = { on: false, arm: false, stat: new Map(), live: new Map(), sc: null };
  const pts = new WeakMap(), BIG = 1e9;
  const tp = (c, x, y) => { const m = c.getTransform(), d = window.devicePixelRatio || 1; return [(m.a * x + m.c * y + m.e) / d, (m.b * x + m.d * y + m.f) / d]; };
  const add = (c, x, y) => { let b = pts.get(c); if (!b) { b = [BIG, BIG, -BIG, -BIG]; pts.set(c, b); } const q = tp(c, x, y); b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); };
  const wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { if (R.on) { try { f(this, a); } catch (e) {} } return o.apply(this, a); }; };
  const push = (c, k, style, b, s) => {
    if (!b || b[0] > b[2]) return;
    const id = c.canvas.id, lay = id === "bhud" ? "slow" : id === "bhud-fast" ? "fast" : "stat";
    if (lay === "stat" && R.sc !== c.canvas) { R.sc = c.canvas; R.stat.clear(); }
    if (lay !== "stat" && !R.arm) return;
    const q = lay === "stat" ? 1 : 4, rb = b.map(v => Math.round(v / q) * q);
    const o = { k, lay, col: typeof style === "string" ? style : "gradient", ga: +c.globalAlpha.toFixed(2), lw: k === "S" ? c.lineWidth : 0, b: rb, s: s || "" };
    (lay === "stat" ? R.stat : R.live).set(k + lay + o.col + rb.join(",") + o.s, o);
  };
  wrap("beginPath", c => pts.set(c, [BIG, BIG, -BIG, -BIG]));
  wrap("moveTo", (c, a) => add(c, a[0], a[1])); wrap("lineTo", (c, a) => add(c, a[0], a[1]));
  wrap("arc", (c, a) => { add(c, a[0] - a[2], a[1] - a[2]); add(c, a[0] + a[2], a[1] + a[2]); });
  wrap("ellipse", (c, a) => { add(c, a[0] - a[2], a[1] - a[3]); add(c, a[0] + a[2], a[1] + a[3]); });
  wrap("rect", (c, a) => { add(c, a[0], a[1]); add(c, a[0] + a[2], a[1] + a[3]); });
  wrap("bezierCurveTo", (c, a) => { add(c, a[0], a[1]); add(c, a[2], a[3]); add(c, a[4], a[5]); });
  wrap("quadraticCurveTo", (c, a) => { add(c, a[0], a[1]); add(c, a[2], a[3]); });
  wrap("stroke", c => push(c, "S", c.strokeStyle, pts.get(c)));
  wrap("fill", c => push(c, "F", c.fillStyle, pts.get(c)));
  const rect = (c, a) => { const p = tp(c, a[0], a[1]), q = tp(c, a[0] + a[2], a[1] + a[3]); return [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]; };
  wrap("fillRect", (c, a) => push(c, "F", c.fillStyle, rect(c, a)));
  wrap("strokeRect", (c, a) => push(c, "S", c.strokeStyle, rect(c, a)));
  wrap("fillText", (c, a) => { const w = c.measureText(a[0]).width, m = c.getTransform(), d = window.devicePixelRatio || 1, k = Math.hypot(m.a, m.b) / d, p = tp(c, a[1], a[2]), al = c.textAlign,
    l = al === "right" ? p[0] - w * k : al === "center" ? p[0] - w * k / 2 : p[0], fs = parseFloat(c.font.match(/([\d.]+)px/)[1]) * k;
    push(c, "T", c.fillStyle, [l, p[1] - 0.75 * fs, l + w * k, p[1] + 0.22 * fs], a[0] + "~" + Math.round(fs * 10) / 10); });
  let api = null;
  Object.defineProperty(window, "HudC25", { configurable: true, get: () => api, set: v => { api = v;
    ["draw", "resize"].forEach(n => { const o = v[n]; v[n] = function (...a) { R.on = n === "resize" || R.arm; try { return o.apply(this, a); } finally { R.on = false; } }; }); } });
})();"""
ARM = """() => { const R = window.__rec; R.live.clear(); R.stat.clear(); R.sc = null; R.arm = true; document.dispatchEvent(new CustomEvent("site:genesis-done", { detail: { camX: window.Bridge ? Bridge.camX : null } })); }"""
COLLECT = """() => { const R = window.__rec; R.arm = false;
  return { stat: [...R.stat.values()], live: [...R.live.values()], env: window.Bridge ? Object.assign({}, Bridge.env, { sig: (Bridge.env.sig || []).length }) : null, vw: innerWidth, vh: innerHeight, dpr: devicePixelRatio }; }"""
def palette(lines):
    """The HUD palette read from js/hud/hud-c25.js, never typed here: the named colours, the ambient-bar pair, and the nose-only set."""
    src = (ROOT / "js" / "hud" / "hud-c25.js").read_text(encoding="utf-8").split("\n")
    txt = "\n".join(src[i - 1] for i in lines)
    val = lambda n: re.search(r"\b" + n + r'\s*=\s*"([\d,]+)"', txt).group(1)
    names = ["GOLD", "GREY", "REDT", "RED", "C_TOP", "C_NOSE"]
    pal = {val(n) for n in names}
    hull = re.search(r'\[C_HULL, C_HULL_GLOW\]\s*=\s*\["([\d,]+)",\s*"([\d,]+)"\]', txt)
    pal |= set(hull.groups()) | {val("BAR_AMB"), val("BAR_AMB_T")}
    nose = {val("CREAM"), "240,236,222", "239,230,204", "200,48,47", "216,106,102", "163,40,42", "208,72,74", "236,242,248"}
    return {c.replace(",", ", ") for c in pal}, {c.replace(",", ", ") for c in nose}
PAL, NOSE = palette([7, 9, 10, 530])
def rgb(col):
    m = re.match(r"#([0-9a-f]{6})$", col)
    if m: h = m.group(1); return ", ".join(str(int(h[i:i + 2], 16)) for i in (0, 2, 4))
    m = re.match(r"rgba?\(([^)]*)\)", col)
    return ", ".join(v.strip() for v in m.group(1).split(",")[:3]) if m else None
def census(d, name):
    left = right = out = 0; bad = []
    for o in d["stat"] + d["live"]:
        b = o["b"]; cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
        if cy < 700 or 777 <= cx <= 1224 or (12 <= cx <= 97 and 727 <= cy <= 752): continue
        c = rgb(o["col"])
        if c in PAL or (c in NOSE and 400 <= cx <= 620 and 775 <= cy <= 960): continue
        out += 1; left += cx < 777; right += cx > 1224; bad.append(o)
    lines = [f'{o["col"]}  {o["k"]}  {o["b"]}  {o["s"]}' for o in bad]
    (OUT / (name + "-census.txt")).write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"census: {name} left {left} right {right} outside {out}")
    for l in lines[:12]: print("  " + l)
def pair(name, vh):
    from PIL import Image
    a, b = Image.open(ROOT / "snapshots" / PAIR / (name + ".png")), Image.open(OUT / (name + ".png"))
    ca, cb = (im.crop((0, round(700 * im.height / vh), im.width, im.height)) for im in (a, b))
    pic = Image.new("RGB", (max(ca.width, cb.width), ca.height + cb.height))
    pic.paste(ca, (0, 0)); pic.paste(cb, (0, ca.height)); pic.save(OUT / (name + "-pair.png"))
o_new, o_shot = snap.new_ctx, snap.shot
def new_ctx(*a, **k):
    ctx, page = o_new(*a, **k); ctx.add_init_script(REC); return ctx, page
def shot(page, out_dir, name, full_page=False):
    page.evaluate(ARM); page.clock.run_for(120); d = page.evaluate(COLLECT); (OUT / (name + ".json")).write_text(json.dumps(d), encoding="utf-8")
    print("rec:", name, len(d["stat"]), len(d["live"]), "env:", json.dumps({k: (round(v, 3) if isinstance(v, float) else v) for k, v in (d["env"] or {}).items() if not isinstance(v, (dict, list))}))
    census(d, name)
    r = o_shot(page, out_dir, name, full_page)
    if PAIR: pair(name, d["vh"])
    return r
snap.new_ctx, snap.shot = new_ctx, shot
sys.argv = ["hudshot.py"] + ARGS
sys.exit(hs.main())
