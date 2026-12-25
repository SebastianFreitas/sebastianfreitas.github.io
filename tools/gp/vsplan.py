#!/usr/bin/env python3
"""One real level from the VoidScape page's map toy -> tools/gp/data/vs-plan.json.

  py -3 tools/gp/vsplan.py    builds levels from seeds 1 to 600 with the toy's own
                              code and keeps the one that reads best small.
Then run tools/gp/vsfig.py. The toy's file is served with an export added, never edited.
"""
import functools, json, math, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

import vsfig

ROOT = vsfig.GP.parents[1]
TAIL = "return { report };"
EXPORT = """window.__vsPlan = seed => {
    let s = seed;
    const old = Math.random;
    Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const len = 2 + seed % 2;   // 10 or 13 main cells; the toy's own lengths (10 to 19) give 34 or more
    try { sPlan = ForgeMissions.genPlan({ mods: [], len }); } finally { Math.random = old; }
    const r = v => Math.round(v * 1e4) / 1e4;
    const sd = sSide({ W: 1000, H: 600 }, { pw: 400, lh: 14, kh: 22 });
    return { seed, len, cells: sPlan.cells.map(c => ({ type: c.type, main: !!c.main, mi: c.mi, x: c.x, y: c.y, z: c.z })),
      parts: sd.parts.map(q => [r(q.x0), r(q.y0), r(q.x1), r(q.y1), r(q.l), r(q.th), q.wall ? 1 : 0, q.ci]) };
  };
  """


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def fits(plan):
    cells = plan["cells"]
    main = sum(c["main"] for c in cells)
    z = {c["type"]: c["z"] for c in cells}
    return 9 <= main <= 14 and sum(c["type"] == "stairs" for c in cells) >= 3 and z["boss"] > z["start"]


def score(plan):
    """Higher reads better: a big drawing, start and boss far apart, a clear climb, few cells over each other."""
    view = vsfig.View(55, 30)
    items = vsfig.climb(view, plan)
    v = vsfig.fit(view, items)
    cells = plan["cells"]
    tops = {}
    for tag, c, q in items:
        if c != "w":
            tops.setdefault(tag, []).append([v.at(p) for p in q])
    over = sum(any(not vsfig.apart(p, q) for p in tops[a] for q in tops[b]) for a in tops for b in tops if a < b
               and abs(cells[a]["x"] - cells[b]["x"]) + abs(cells[a]["y"] - cells[b]["y"]) > 1)
    mids = {}
    for t in ("start", "boss"):
        i = next(i for i, c in enumerate(cells) if c["type"] == t)
        x0, y0, x1, y1 = vsfig.bbox([p for q in tops[i] for p in q])
        mids[t] = ((x0 + x1) / 2, (y0 + y1) / 2)
    dx, dy = mids["boss"][0] - mids["start"][0], mids["start"][1] - mids["boss"][1]
    ok = dx > 0 and dy > 0
    return ok, math.hypot(dx, dy) + 2 * v.k - 25 * over, over, math.hypot(dx, dy), v.k


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    source = (ROOT / "js" / "pages" / "voidscape-mapgen.js").read_text(encoding="utf-8")
    assert source.count(TAIL) == 1
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page()
        page.route("**/voidscape-mapgen.js*", lambda route: route.fulfill(
            content_type="text/javascript", body=source.replace(TAIL, EXPORT + TAIL)))
        page.goto("http://127.0.0.1:%d/projects/voidscape.html" % server.server_port)
        page.wait_for_function("window.__vsPlan")
        plans = [page.evaluate("s => window.__vsPlan(s)", seed) for seed in range(1, 601)]
        browser.close()
    server.shutdown()
    good = [p for p in plans if fits(p)]
    best = max(good, key=lambda p: score(p)[:2])
    out = vsfig.GP / "data" / "vs-plan.json"
    out.write_text(json.dumps(best, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    cells = best["cells"]
    ok, _, over, far, k = score(best)
    z = {c["type"]: c["z"] for c in cells}
    print("%d of %d fit; seed %d: %d main, %d side, %d stairs, climb %s, start to boss %.0f px, %d overlaps, %.1f px a cell, %d bytes"
          % (len(good), len(plans), best["seed"], sum(c["main"] for c in cells), sum(not c["main"] for c in cells),
             sum(c["type"] == "stairs" for c in cells), z["boss"] - z["start"], far, over, k, out.stat().st_size))


if __name__ == "__main__":
    main()
