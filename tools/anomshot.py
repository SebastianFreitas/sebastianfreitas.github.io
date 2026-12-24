"""Shoot void anomalies for review: py -3 tools/anomshot.py <run> <ids|all> [--size WxH] [--t 0.5] [--phone] [--webm] [--seeds 1,2,3]

<ids> is one number or a comma list (7,19); all is every registered effect. Each
id loads /?anom=N&anomt=T with the camera at x 200000 (the way tools/hudshot.py's
--x does) and writes snapshots/<run>/anom-NN.png, then anom-sheet.png (6
columns). --t takes a comma list (0.15,0.5,0.85); several values write
anom-NN-tXX.png, all in the sheet. --phone shoots at 844x390 as a touch phone
and prints Bridge.phone. --webm also records anom-NN.webm per id without anomt, in real time,
with the pointer held so the ship flies for 8 s (the file opens with the gate;
the printed lead-in is where the flight starts). Anomalies.report() is printed
per id. Ids not registered yet are reported and skipped. Exits 1 on any console
error.

--seeds 1,2,3,4,5 loads one page for the whole run, forces each id once per
seed, writes anom-NN-sK.png and one sheet anom-NN-seeds.png per id, and prints
every footprint; it takes one --t and no --webm. It also exits 1 when an id's footprints are too alike."""
from __future__ import annotations

import argparse
import importlib.util
import json
import shutil
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("snap_mod", ROOT / "tools" / "snap.py")
snap = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(snap)
nav = snap.nav
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

CAM_X = 200000
FLY_SECS = 8
COLS, CELL_W = 6, 480
PHONE_SIZE = "844x390"
PHONE_OPTS = {"is_mobile": True, "has_touch": True}
DEFS = "() => window.Anomalies ? Anomalies.defs().map(d => d.n) : []"
REPORT = "() => window.Anomalies ? Anomalies.report() : null"


def still(browser, base, out_dir, n, w, h, t, name, opts):
    ctx, page = snap.new_ctx(browser, {"width": w, "height": h}, **opts)
    page.goto(f"{base}/?anom={n}&anomt={t}")
    snap.press_gate(page)
    snap.set_view(page, "void", CAM_X)
    page.reload()
    page.wait_for_load_state("load")
    snap.press_gate(page)
    snap.settle(page, 2500)
    path = out_dir / f"{name}.png"
    snap.shot(page, out_dir, path.stem)
    print("shot:", path)
    print(f"report {n}:", json.dumps(page.evaluate(REPORT)))
    if opts:
        print("Bridge.phone:", json.dumps(page.evaluate("() => !!(window.Bridge && Bridge.phone)")))
    ctx.close()
    return path


def clip(browser, base, out_dir, n, w, h, opts):
    """Real time, as tools/gwebm.py records: the faked clock would not match the video's."""
    vd = Path(tempfile.mkdtemp(prefix="anomshot_"))
    try:
        ctx = browser.new_context(viewport={"width": w, "height": h}, record_video_dir=str(vd),
                                  record_video_size={"width": w, "height": h}, **opts)
        ctx.add_init_script(nav.INIT)
        ctx.route("**/*.mp4", lambda route: route.abort())
        page = ctx.new_page()
        snap.watch_errors(page)
        t0 = time.time()
        page.goto(f"{base}/?anom={n}")
        nav.wait_gate_done(page)
        snap.set_view(page, "void", CAM_X)
        page.reload()
        nav.wait_gate_done(page)
        page.wait_for_timeout(1500)
        lead = time.time() - t0
        page.mouse.move(w * 0.8, h * 0.4)
        page.mouse.down()
        page.wait_for_timeout(FLY_SECS * 1000)
        print(f"report {n} (flying):", json.dumps(page.evaluate(REPORT)))
        page.mouse.up()
        video = page.video
        ctx.close()
        path = out_dir / f"anom-{n:02d}.webm"
        shutil.copyfile(video.path(), path)
        print(f"wrote {path}  (flight starts at {lead:.1f} s)")
    finally:
        shutil.rmtree(vd, ignore_errors=True)


def short_gate(page):
    """Only as long as the gate takes: snap.press_gate runs on to 60 s after load."""
    snap.settle(page, snap.GATE_BOOT)
    for _ in range(300):
        if page.evaluate("document.getElementById('site-gate').classList.contains('done')"):
            break
        page.clock.run_for(100)
    else:
        raise RuntimeError("the loading gate never reached .done in 30 s of faked time")
    page.evaluate("window.__snapRelease()")
    snap.settle(page, 1500)


def camera(page):
    cam = page.evaluate("() => window.Bridge && Bridge.camX")
    print("Bridge.camX:", cam, " inVoid:", page.evaluate("() => Anomalies.report().inVoid"))
    return cam


def overlap(a, b):
    """Intersection over union of two [x, y, w, h] boxes."""
    w = max(0, min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0]))
    h = max(0, min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1]))
    union = a[2] * a[3] + b[2] * b[3] - w * h
    return w * h / union if union else 0


def alike(seeds, hits):
    """Why the footprints of one id are too alike; hits is (seed, first mask) pairs."""
    why = [f"seeds {s} and {r}: form {m['form']} twice, boxes overlap {overlap(m['box'], q['box']):.2f}"
           for i, (s, m) in enumerate(hits) for r, q in hits[i + 1:]
           if m["form"] == q["form"] and overlap(m["box"], q["box"]) > 0.5]
    forms = {m["form"] for _, m in hits}
    if len(seeds) >= 5 and len(forms) < 3:
        why.append(f"only {len(forms)} different forms in {len(seeds)} seeds")
    covs = [m["cov"] for _, m in hits]
    if len(covs) > 1 and max(covs) < 1.5 * min(covs):
        why.append(f"cov {min(covs):.3f} to {max(covs):.3f}, ratio under 1.5")
    return why


def seeded(browser, base, out_dir, ids, seeds, w, h, t, opts):
    """One page for the whole run; returns True when some id's footprints are too alike."""
    ctx, page = snap.new_ctx(browser, {"width": w, "height": h}, **opts)
    url = f"{base}/?anom=0&anomt={t}"   # no effect has id 0: nothing starts by itself
    page.goto(base + "/404.html")
    snap.set_view(page, "void", CAM_X)
    page.goto(url)
    short_gate(page)
    cam = camera(page)
    if cam is None or abs(cam - CAM_X) >= 1:
        page.goto(url)
        short_gate(page)
        snap.set_view(page, "void", CAM_X)
        page.reload()
        page.wait_for_load_state("load")
        short_gate(page)
        camera(page)
    page.evaluate("() => Anomalies.kit.foot ? Anomalies.kit.foot.warm().then(() => true) : false")
    known = page.evaluate(DEFS)
    failed = False
    for n in sorted(known) if ids == "all" else [int(v) for v in ids.split(",")]:
        if n not in known:
            print(f"skipped {n}: not registered")
            continue
        paths, labels, hits = [], [], []
        for seed in seeds:
            page.evaluate("() => { if (Anomalies.kit.foot) Anomalies.kit.foot.log.length = 0; }")
            page.evaluate("([n, s]) => Anomalies.force(n, s)", [n, seed])
            page.clock.run_for(400)   # an effect may bake one part a frame (Smoke: up to 12)
            path = out_dir / f"anom-{n:02d}-s{seed}.png"
            snap.shot(page, out_dir, path.stem)
            print("shot:", path)
            log = page.evaluate("() => Anomalies.kit.foot ? Anomalies.kit.foot.log : []")
            for m in log:
                print(seed, m["form"], m["box"], m["cov"])
            if log:
                hits.append((seed, log[0]))
            paths.append(path)
            labels.append(f"s{seed} {log[0]['form']}" if log else f"s{seed}")
        sheet(paths, out_dir / f"anom-{n:02d}-seeds.png", labels, len(paths))
        if not hits:
            print(f"{n}: no footprint yet")
            continue
        for why in alike(seeds, hits):
            print(f"FAIL {n}: {why}")
            failed = True
    ctx.close()
    return failed


def sheet(paths, out, labels=None, cols=COLS):
    tiles = []
    for p, label in zip(paths, labels or [p.stem[5:] for p in paths]):
        im = Image.open(p).convert("RGB")
        im = im.resize((CELL_W, round(im.height * CELL_W / im.width)), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, 6 * len(label) + 8, 14), fill=(0, 0, 0))
        d.text((4, 2), label, fill=(255, 255, 255))
        tiles.append(im)
    th = tiles[0].height
    rows = (len(tiles) + cols - 1) // cols
    canvas = Image.new("RGB", (cols * CELL_W, rows * th), (0, 0, 0))
    for i, im in enumerate(tiles):
        canvas.paste(im, ((i % cols) * CELL_W, (i // cols) * th))
    canvas.save(out)
    print("sheet:", out)


def run(a):
    out_dir = snap.SHOTS / a.run
    out_dir.mkdir(parents=True, exist_ok=True)
    w, h = (int(v) for v in (PHONE_SIZE if a.phone else a.size).lower().split("x"))
    opts = PHONE_OPTS if a.phone else {}
    times = [float(v) for v in a.t.split(",")]
    failed = False
    httpd, base = nav.start_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=snap.CHROME)
            if a.seeds:
                seeds = [int(v) for v in a.seeds.split(",")]
                failed = seeded(browser, base, out_dir, a.ids, seeds, w, h, times[0], opts)
                browser.close()
                return report_errors() or int(failed)
            ctx, page = snap.new_ctx(browser, {"width": w, "height": h})
            page.goto(base + "/")
            known = page.evaluate(DEFS)
            ctx.close()
            ids = sorted(known) if a.ids == "all" else [int(v) for v in a.ids.split(",")]
            if not ids:
                print("no effects registered")
            shots = []
            for n in ids:
                if n not in known:
                    print(f"skipped {n}: not registered")
                    continue
                for t in times:
                    name = f"anom-{n:02d}" + (f"-t{round(t * 100):02d}" if len(times) > 1 else "")
                    shots.append(still(browser, base, out_dir, n, w, h, t, name, opts))
                if a.webm:
                    clip(browser, base, out_dir, n, w, h, opts)
            if shots:
                sheet(shots, out_dir / "anom-sheet.png")
            browser.close()
    finally:
        httpd.shutdown()
    return report_errors()


def report_errors():
    if snap.ERRORS:
        print("console errors:")
        for e in snap.ERRORS:
            print("  ", e)
        return 1
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("run")
    ap.add_argument("ids")
    ap.add_argument("--size", default="1440x900")
    ap.add_argument("--t", default="0.5")
    ap.add_argument("--phone", action="store_true")
    ap.add_argument("--webm", action="store_true")
    ap.add_argument("--seeds")
    a = ap.parse_args()
    if a.seeds and (a.webm or "," in a.t):
        ap.error("--seeds takes one --t and no --webm")
    return run(a)


if __name__ == "__main__":
    sys.exit(main())
