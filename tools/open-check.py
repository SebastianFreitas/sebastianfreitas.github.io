"""The Mainland opening check: prints GenOpen.audit() and the landfall -> firstlock hand-over.
usage: py -3 tools/open-check.py
Serves this checkout and jumps the clock on the GPU the way cshot.py --fast does.
Exits 1 on a missed threshold or a console error."""
import sys, json, math, time, importlib.util
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("snap", ROOT / "tools" / "snap.py")
snap = importlib.util.module_from_spec(spec); spec.loader.exec_module(snap)
from playwright.sync_api import sync_playwright

# numbers of the state, G.cam and G.zoom, with the clock that bobs the figures held at t
READ = """([expr, t]) => {
  const keep = Gen.t; if (t != null) Gen.t = t;
  const S = eval(expr), o = {};
  for (const k in S) if (typeof S[k] === "number") o[k] = S[k];
  const r = { S: o, cam: Gen.cam, zoom: Gen.zoom, t: Gen.t, local: Gen.local, beat: Gen.BEATS[Gen.beat].id, H: Gen.H, front: !!S.spikeFront };
  Gen.t = keep; return r;
}"""


GPU = ["--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=d3d11"]   # cshot.py's: software drawing is far too slow here


# screen fractions (x, y) of the centres at the six still times; None = not fixed
STILLS = {
    1.0: {"o": (0.57, "mouth")},
    4.2: {"o": (0.24, 0.43), "a": (0.55, 0.43), "m": (0.80, 0.43)},
    5.5: {"o": (0.22, 0.46), "a": (0.565, 0.41), "m": (0.80, 0.43)},
    8.2: {"o": (0.20, 0.50), "a": (0.52, 0.34), "m": (0.78, 0.34)},
    10.9: {"o": (0.82, None), "a": (0.48, 0.24), "m": (0.22, 0.30)},
    14.0: {"o": (0.84, None), "a": (0.26, None), "m": (0.13, None)},
}


def misses(audit, mouth, a, b):
    bad = []
    for pair, d in audit["minDist"].items():
        if d < 1.25: bad.append(f"gap {pair} {d:.3f} at {audit['minAt'][pair]} s")
    for k, most in (("run", 0.08), ("face", 0.14), ("leg", 1.1), ("wave", 1.1)):   # phases: share of a running step
        if audit["maxStep"][k] > most: bad.append(f"{k} changes {audit['maxStep'][k]:.4f} in a frame, over {most}")
    for k, v in audit["maxMove"].items():
        if v > 0.014: bad.append(f"move {k} {v:.5f}")
    for k, v in audit["maxDv"].items():
        if v > 0.001: bad.append(f"speed change {k} {v:.5f}")
    for k, v in audit["maxBank"].items():
        if v > 0.02: bad.append(f"bank step {k} {v:.5f} at {audit['bankAt'][k]} s")
    if audit["bankPeak"]["m"] < 0.12: bad.append(f"Almur's lean peaks at {audit['bankPeak']['m']:.3f}, 10.9-11.6 s")
    gaps = audit["clear"]
    if gaps["maelu"] is None or gaps["maelu"] < 12: bad.append(f"Almur's top to Maelu's feet {gaps['maelu']} px")
    if gaps["head"] is None or gaps["head"] < 20: bad.append(f"Almur's feet to Obrokxus's head {gaps['head']} px")
    if audit["low"] > 520: bad.append(f"Almur's feet down to y {audit['low']:.0f}")
    w = audit["wave"]
    if w["tipGap"] is not None and w["tipGap"] < 10: bad.append(f"wave tip to god feet {w['tipGap']:.1f} px at {w['tipAt']}")
    if w["up"] < 18: bad.append(f"{w['up']} wave spires standing at 11.6 s, not 18")
    if w["gone"]: bad.append(f"{w['gone']} wave spires still standing at 13.5 s")
    flips = [(k, t, v) for k, l in audit["flips"].items() for t, v in l]
    if len(flips) != 2: bad.append(f"{len(flips)} face flips, not 2")
    bad += [f"flip {k} at {t} s moves {v:.5f}" for k, t, v in flips if v >= 0.0005]
    at = {float(t): f for t, f in audit["fractions"].items()}
    for t, figs in STILLS.items():
        for k, want in figs.items():
            for axis, w, got in zip("xy", want, at[t][k]):
                if w == "mouth": w = mouth - 0.075
                if w is not None and abs(got - w) > 0.02: bad.append(f"still {t} {k} {axis} {got} not {w:.3f}")
    for k in ("ou", "mu", "au"):
        if abs(b["S"][k] - a["S"][k]) > 0.002: bad.append(f"hand-over {k}")
    for k in ("oy", "my", "ay"):
        if abs(b["S"][k] - a["S"][k]) > 0.004 * b["H"]: bad.append(f"hand-over {k}")
    for k in ("cam", "zoom"):
        if abs(b[k] - a[k]) > 0.002: bad.append(f"hand-over G.{k}")
    for k in ("scar", "corrupt", "army", "oHide"):
        if abs(b["S"][k] - a["S"][k]) > 0.002: bad.append(f"hand-over {k} {a['S'][k]:.4f} to {b['S'][k]:.4f}")
    if a["front"]: bad.append("a spike front still scales the spires at the end")   # no front: every factor is 1
    return bad


# leg phase per u of ground run, 2.2-9.7 s (his run eases out from there) in 0.1 s steps; the bolt's knock-back (5.3-6.2) is not running
LEGS = """() => {
  const r = [];
  for (let i = 22; i < 97; i++) {
    if (i >= 53 && i < 62) continue;
    const a = GenOpen.at(i / 10), b = GenOpen.at((i + 1) / 10), du = a.u.o - b.u.o;
    if (du > 1e-6) r.push((b.legPhase - a.legPhase) / du);
  }
  return [Math.min(...r), Math.max(...r), r.length];
}"""

# what drawSaga hands the two gods at firstlock's local t
GODS = """(t) => {
  const F = GenFig, draw = F.drawGod, keep = Gen.local, o = {};
  F.drawGod = (c, x, y, h, st, p) => { o[p.kind] = { face: p.face, tilt: p.tilt || 0 }; };
  Gen.local = t;
  GenSaga.drawSaga(document.createElement("canvas").getContext("2d"));
  F.drawGod = draw; Gen.local = keep;
  return o;
}"""


# the wave and leg phase he is drawn with now: the options drawSaga hands him, else the clock's
HIM = """() => {
  const F = GenFig, draw = F.drawTitan, o = { t: Gen.t };
  F.drawTitan = (c, x, y, h, kind, p) => { if (kind === "centihorse") { o.wave = p.wavePhase ?? Gen.t * 2; o.leg = p.legPhase ?? Gen.t * 2.4; } };
  GenSaga.drawSaga(document.createElement("canvas").getContext("2d"));
  F.drawTitan = draw;
  return o;
}"""


def run(page, cond, ms=16):
    end = time.time() + 40
    while time.time() < end:
        if page.evaluate(cond): return
        page.clock.fast_forward(ms if page.evaluate("!!(window.Gen && Gen.active)") else 200)
    raise SystemExit("open-check: the clock never reached " + cond)


errs = []
httpd, base = snap.nav.start_server()
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chromium", args=GPU)
        _, page = snap.new_ctx(browser, viewport={"width": 1920, "height": 1080})
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        page.add_init_script("Math.random = () => 0.5")
        page.goto(f"{base}/?genesis=1&gbeat=landfall")
        page.wait_for_load_state("load")
        page.evaluate("window.__snapRelease()")
        run(page, "!!(window.Gen && Gen.local)")
        audit = page.evaluate("GenOpen.audit()")
        print("audit", json.dumps(audit))
        mouth = page.evaluate("GenPaint.rexSurfY(Gen.FLEE_START_U) / Gen.H")
        page.evaluate("Gen.local = 15.9")   # landfall depends on beat time only: jump, no 16 s of frames
        run(page, "Gen.local >= 15.97")
        a = page.evaluate(READ, ["GenOpen.state()", None])
        h0 = page.evaluate(HIM)
        run(page, "Gen.BEATS[Gen.beat].id === 'firstlock' && Gen.local >= 0.015")
        h1 = page.evaluate(HIM)
        # firstlock's own state (sagaAt, not restaged), at the same bob clock
        b = page.evaluate(READ, ["GenSaga.sagaAt()", a["t"]])
        legs = page.evaluate(LEGS)
        g0, g1 = page.evaluate(GODS, 0), page.evaluate(GODS, 0.02)
        browser.close()
finally:
    httpd.shutdown()

print(f"read {a['beat']} {a['local']:.3f} s, {b['beat']} {b['local']:.3f} s")
keys = sorted(k for k in a["S"] if k in b["S"])
deltas = {k: b["S"][k] - a["S"][k] for k in keys}
deltas["G.cam"] = b["cam"] - a["cam"]
deltas["G.zoom"] = b["zoom"] - a["zoom"]
off = {k: round(v, 4) for k, v in deltas.items() if round(v, 3) != 0}
print(f"end deltas ({len(deltas)} fields), not 0 at 3 decimals:", json.dumps(off) if off else "none")
S = b["S"]
for name, k in (("him", "ou"), ("Almur", "mu"), ("Maelu", "au")):
    print(f"firstlock first frame x fraction {name}: {S[k] - b['cam'] + 0.5:.3f}")
print(f"firstlock first frame oHide: {S['oHide']:g}")
bad = misses(audit, mouth, a, b)
print(f"leg phase per u, 2.2-9.7 s: {legs[0]:.4f} to {legs[1]:.4f} over {legs[2]} steps")
if legs[1] > 1.1 * legs[0]: bad.append("leg phase per u varies over 10 %")
print("firstlock gods at 0.00 and 0.02 s:", json.dumps([g0, g1]))
for k in ("almur", "maelu"):
    if k not in g0 or k not in g1: bad.append(f"firstlock {k} not drawn")
    elif g0[k]["face"] != g1[k]["face"] or g0[k]["tilt"] != g1[k]["tilt"]: bad.append(f"firstlock {k} face or tilt pops")
for k, rate in (("wave", 2), ("leg", 2.4)):   # a standing step: rate * the clock between the two frames
    if k not in h0 or k not in h1:
        bad.append(f"hand-over {k} phase: he is not drawn")
        continue
    d = (h1[k] - h0[k] + math.pi) % (2 * math.pi) - math.pi
    steps = abs(d) / (rate * (h1["t"] - h0["t"]))
    print(f"hand-over {k} phase step: {d:.4f} rad over {h1['t'] - h0['t']:.3f} s, {steps:.2f} standing steps")
    if steps > 1.5: bad.append(f"hand-over {k} phase steps {steps:.2f} standing steps")
print("misses:\n  " + "\n  ".join(bad) if bad else "all thresholds pass")
if errs:
    print("console errors:\n" + "\n".join(errs[:10]))
if bad or errs:
    sys.exit(1)
