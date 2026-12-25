#!/usr/bin/env python3
"""VoidScape FIG. 01, the god run (vs-god-{wide,phone}), FIG. 07, the special run's bridge, FIG. 06, the gun tiers (vs-tiers-wide, -phone) and FIG. 03, the hub (vs-hub-wide, -phone), and FIG. 08, the bench (vs-bench-{1,2,3}-{wide,phone}) and FIG. 09, the map's three rules (vs-map-join, -climb, -roll):tools/gp/data/bridge-*.json -> tools/gp/fig/vs-bridge-*.svg.
Also the loop figure's two pictures, vs-run-thumb.svg (data/vs-plan.json, from vsplan.py) and vs-hub-thumb.svg.

  py -3 tools/gp/vsfig.py    writes the wide, phone and thumb drawings and prints
                             the label positions (percent of each viewBox) that
                             voidscape.body.html places its HTML words at.
Then run tools/gpbuild.py. The data is the game's generator run at depth 1
(seed 11) and depth 5 (seed 22).
"""
import json, math
from pathlib import Path

GP = Path(__file__).resolve().parent


def load(name):
    return json.loads((GP / "data" / (name + ".json")).read_text())["pieces"]


def rot(t):
    """Matrix of a Unity euler tilt (z, then x, then y)."""
    (sx, cx), (sy, cy), (sz, cz) = [(math.sin(math.radians(a)), math.cos(math.radians(a))) for a in t]
    return [[cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx],
            [cx * sz, cx * cz, -sx],
            [-sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx]]


def panels(piece, local=False):
    """[(kind, present, four corners)] per panel: its mid plane, in the world (or the piece's own frame)."""
    m, o = rot(piece["tilt"]), piece["origin"]
    tiles = []
    for kind, w, size, present in piece["tiles"]:
        d = [w[i] - o[i] for i in range(3)]
        tiles.append((kind, [sum(m[r][i] * d[r] for r in range(3)) for i in range(3)], size, present))
    flat = [c for k, c, _, _ in tiles if k in ("floor", "ceiling")]
    out = []
    for kind, c, size, present in tiles:
        x, y, z = c
        if kind in ("floor", "ceiling"):
            q = [[x - 3, y, z - 3], [x + 3, y, z - 3], [x + 3, y, z + 3], [x - 3, y, z + 3]]
        else:
            h = size[1] / 2
            thin_x = any(abs(abs(f[0] - x) - 3) < .6 and abs(f[2] - z) < 1.5 for f in flat)
            ax, az, bx, bz = (0, -3, 0, 3) if thin_x else (-3, 0, 3, 0)
            q = [[x + ax, y - h, z + az], [x + bx, y - h, z + bz], [x + bx, y + h, z + bz], [x + ax, y + h, z + az]]
        if not local:
            q = [[o[r] + sum(m[r][i] * v[i] for i in range(3)) for r in range(3)] for v in q]
        out.append(("wall" if kind == "corner" else kind, present, q))
    return out


class View:
    def __init__(self, yaw, pitch):
        self.y, self.p = math.radians(yaw), math.radians(pitch)
        self.k, self.dx, self.dy = 1, 0, 0

    def raw(self, v):
        x, y, z = v
        a = x * math.cos(self.y) + z * math.sin(self.y)
        b = -x * math.sin(self.y) + z * math.cos(self.y)
        return a, -(y * math.cos(self.p) + b * math.sin(self.p)), b * math.cos(self.p) - y * math.sin(self.p)

    def at(self, v):
        a, b, _ = self.raw(v)
        return a * self.k + self.dx, b * self.k + self.dy

    def place(self, pts, k, left=None, right=None, top=None, bottom=None):
        """The same view at scale k, with pts' box set against the given edges."""
        v = View(0, 0)
        v.y, v.p, v.k = self.y, self.p, k
        q = [v.at(p) for p in pts]
        xs, ys = [p[0] for p in q], [p[1] for p in q]
        v.dx = left - min(xs) if left is not None else right - max(xs)
        v.dy = top - min(ys) if top is not None else bottom - max(ys)
        return v


def n(v):
    s = "%.1f" % v
    return s[:-2] if s.endswith(".0") else s


def d_of(q):
    return "M" + " ".join("%s %s" % (n(x), n(y)) for x, y in q) + "Z"


def apart(a, b):
    """True when two convex quads do not overlap (touching counts as apart)."""
    for q in (a, b):
        for i in range(len(q)):
            ex, ey = q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]
            ln = math.hypot(ex, ey) or 1
            nx, ny = -ey / ln, ex / ln
            pa = [x * nx + y * ny for x, y in a]
            pb = [x * nx + y * ny for x, y in b]
            if max(pa) <= min(pb) + .3 or max(pb) <= min(pa) + .3:
                return True
    return False


def sides(view, items):
    """One piece's panels, a wall on the viewer's side of its floor renamed "near"."""
    mid = lambda q: [sum(v[i] for v in q) / 4 for i in range(3)]
    floors = [mid(q) for kind, _, q in items if kind == "floor"]
    out = []
    for kind, present, q in items:
        if kind == "wall" and floors:
            c = mid(q)
            f = min(floors, key=lambda f: math.hypot(c[0] - f[0], c[2] - f[2]))
            if view.raw((c[0] - f[0], 0, c[2] - f[2]))[2] < 0:
                kind = "near"
        out.append((kind, present, q))
    return out


def faces(view, items):
    """Far to near: [(class, 2D quad)]. A missing panel is drawn only on a floor."""
    out = []
    for kind, present, q in items:
        if not present and kind != "floor":
            continue
        depth = sum(view.raw(v)[2] for v in q) / 4
        out.append((-depth, "m" if not present else "wn" if kind == "near" else kind[0], [view.at(v) for v in q]))
    out.sort(key=lambda f: f[0])
    return [(c, q) for _, c, q in out]


def paths(fs):
    """Neighbours in the order that share a class and do not overlap go in one path."""
    runs = []
    for c, q in fs:
        if runs and runs[-1][0] == c and all(apart(q, o) for o in runs[-1][1]):
            runs[-1][1].append(q)
        else:
            runs.append((c, [q]))
    return "".join('<path class="%s" d="%s"/>' % (c, "".join(map(d_of, qs))) for c, qs in runs)


def squares(view, pieces, side):
    out = []
    for elite in (False, True):
        d = "".join("M%s %sh%sv%sh-%sz" % (n(x - side / 2), n(y - side / 2), n(side), n(side), n(side))
                    for x, y in (view.at(m["at"]) for p in pieces for m in p["enemies"] if m["elite"] == elite))
        if d:
            out.append('<path class="%s" d="%s"/>' % ("el" if elite else "en", d))
    return "".join(out)


def bbox(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def boss_box(view, pieces, pad):
    p = next(p for p in pieces if p["distance"] == 1)
    pts = [view.at(v) for _, _, q in panels(p) for v in q] + [view.at(m["at"]) for m in p["enemies"]]
    x0, y0, x1, y1 = bbox(pts)
    return x0 - pad, y0 - pad, x1 + pad, y1 + pad


def corners(box, arm):
    x0, y0, x1, y1 = box
    return '<path class="bk" d="%s"/>' % "".join(
        "M%s %sv%sh%s" % (n(x), n(y + sy * arm), n(-sy * arm), n(sx * arm))
        for x, sx in ((x0, 1), (x1, -1)) for y, sy in ((y0, 1), (y1, -1)))


def inside(p, q):
    s = [(q[i][0] - q[i - 1][0]) * (p[1] - q[i - 1][1]) - (q[i][1] - q[i - 1][1]) * (p[0] - q[i - 1][0]) for i in range(len(q))]
    return all(v >= 0 for v in s) or all(v <= 0 for v in s)


def seen(fs, cls):
    """Centres of the panels of one class that no later solid panel covers."""
    out = []
    for i, (c, q) in enumerate(fs):
        if c != cls:
            continue
        p = (sum(v[0] for v in q) / 4, sum(v[1] for v in q) / 4)
        if not any(o in "fw" and inside(p, r) for o, r in fs[i + 1:]):
            out.append(p)
    return out


def svg(name, w, h, cls, body):
    text = '<svg class="%s" viewBox="0 0 %d %d" aria-hidden="true">%s</svg>\n' % (cls, w, h, body)
    (GP / "fig" / (name + ".svg")).write_text(text, encoding="utf-8", newline="\n")
    print("%s: %d bytes" % (name, len(text.encode("utf-8"))))


def figure(name, cls, w, h, view, k, edges1, edges5, big, side):
    d1, d5 = load("bridge-d1-s11"), load("bridge-d5-s22")
    body, at = "", {}
    drawn = []
    for tag, pieces, edges in (("1", d1, edges1), ("5", d5, edges5)):
        items = [f for p in pieces for f in sides(view, panels(p))]
        pts = [v for _, _, q in items for v in q]
        v = view.place(pts, k, **edges)
        fs = faces(v, items)
        body += paths(fs) + squares(v, pieces, side)
        box = boss_box(v, pieces, 4)
        body += corners(box, 9)
        # the ends the words speak for: the near end of the first floor, the far end of the last
        first = [q for kd, pr, q in panels(pieces[0]) if kd == "floor" and pr]
        last = [q for kd, pr, q in panels(pieces[-1]) if kd == "floor" and pr]
        near = min(first, key=lambda q: q[0][2] + q[1][2])
        far = max(last, key=lambda q: q[2][2] + q[3][2])
        at["hub" + tag] = v.at([(near[0][i] + near[1][i]) / 2 for i in range(3)])
        at["goal" + tag] = v.at([(far[2][i] + far[3][i]) / 2 for i in range(3)])
        at["boss" + tag] = box
        at["box" + tag] = bbox([v.at(p) for p in pts])
        drawn.append((tag, len(pieces), sum(len(q) for c, q in [(c, [q]) for c, q in fs] if c == "m")))
    # the large piece: depth 1's piece 1, in its own frame
    items = sides(view, panels(d1[1], local=True))
    v = view.place([p for _, _, q in items for p in q], big[0], **big[1])
    fs = faces(v, items)
    body += paths(fs)
    at["big"] = bbox([p for _, q in fs for p in q])
    for key, c in (("floor", "f"), ("wall", "w"), ("ceiling", "c"), ("missing", "m")):
        at["on_" + key] = seen(fs, c) or [(sum(x for x, _ in q) / 4, sum(y for _, y in q) / 4) for cc, q in fs if cc == c]
    # a ceiling is only its outline, so its dot sits on an edge
    at["on_ceiling"] = [((q[i][0] + q[i - 1][0]) / 2, (q[i][1] + q[i - 1][1]) / 2) for c, q in fs if c == "c" for i in range(4)]
    for tag, count, holes in drawn:
        data = d1 if tag == "1" else d5
        want = sum(1 for p in data for t in p["tiles"] if t[0] == "floor" and not t[3])
        print("%s depth %s: pieces drawn %d, missing floors drawn %d, in data %d" % (name, tag, count, holes, want))
    return body, at, v


def arrow(tip, frm):
    """A cream leader ending in the hub lane's triangle head (10 long, 11 wide), the tip exactly on its target."""
    (x, y), (fx, fy) = tip, frm
    ln = math.hypot(x - fx, y - fy)
    ux, uy = (x - fx) / ln, (y - fy) / ln
    bx, by = x - ux * 10, y - uy * 10
    return ('<path class="ld" d="M%s %sL%s %s"/><path class="hd" d="M%s %sL%s %sL%s %sz"/>'
            % (n(fx), n(fy), n(bx), n(by), n(x), n(y), n(bx - uy * 5.5), n(by + ux * 5.5), n(bx + uy * 5.5), n(by - ux * 5.5)))


def leader(frm, to):
    return '<path class="ld" d="M%s %sL%s %s"/><circle class="dot" cx="%s" cy="%s" r="2.5"/>' % (
        n(frm[0]), n(frm[1]), n(to[0]), n(to[1]), n(to[0]), n(to[1]))


def pick(pts, frm):
    return min(pts, key=lambda p: math.hypot(p[0] - frm[0], p[1] - frm[1]))


# Where each drawing's words sit, in viewBox units: the leaders start there.
WIDE = {"size": (1040, 680), "view": (55, 30), "k": 2.2, "side": 5,
        "d1": {"left": 14, "top": 84}, "d5": {"left": 26, "bottom": 636},
        "big": (6, {"right": 930, "bottom": 650}),
        "words": {"floor": (695, 655), "wall": (660, 560), "ceiling": (750, 490), "missing": (900, 650),
                  "hub1": (30, 404), "goal1": (400, 62), "hub5": (34, 668), "goal5": (995, 62)}}
TALL = {"size": (350, 912), "view": (20, 50), "k": 1.35, "side": 4,
        "d1": {"left": 8, "top": 290}, "d5": {"right": 342, "bottom": 866},
        "big": (3.0, {"left": 130, "top": 48}),
        "words": {"floor": (100, 150), "wall": (96, 100), "ceiling": (118, 50), "missing": (225, 155),
                  "hub1": (30, 622), "goal1": (90, 270), "hub5": (50, 900), "goal5": (322, 260)}}


def build(name, cls, spec):
    w, h = spec["size"]
    body, at, _ = figure(name, cls, w, h, View(*spec["view"]), spec["k"], spec["d1"], spec["d5"], spec["big"], spec["side"])
    words = spec["words"]
    for key in ("floor", "wall", "ceiling", "missing"):
        body += leader(words[key], pick(at["on_" + key], words[key]))
    for tag in "15":
        x, y = words["hub" + tag]
        body += arrow(at["hub" + tag], (x, y - 10))
        x, y = words["goal" + tag]
        body += leader((x, y), at["goal" + tag])
    svg(name, w, h, cls, body)
    pct = lambda p: (round(p[0] / w * 100, 1), round(p[1] / h * 100, 1))
    for key, p in words.items():
        print("  word %-8s %s" % (key, pct(p)))
    for key in ("boss1", "boss5", "box1", "box5", "big"):
        x0, y0, x1, y1 = at[key]
        print("  %-5s %s %s" % (key, pct((x0, y0)), pct((x1, y1))))


def thumb():
    view = View(55, 30)
    items = [f for p in load("bridge-d1-s11") for f in sides(view, panels(p)) if f[0] != "ceiling" and f[1]]
    pts = [v for _, _, q in items for v in q]
    x0, y0, x1, y1 = bbox([view.at(p) for p in pts])
    k = min(228 / (x1 - x0), 138 / (y1 - y0))
    v = view.place(pts, k, left=(240 - (x1 - x0) * k) / 2, top=(150 - (y1 - y0) * k) / 2)
    svg("vs-bridge-thumb", 240, 150, "vs-bg", paths(faces(v, items)))


def union(rects):
    """The outline loops of a union of (x0, z0, x1, z1) rects, counter-clockwise in (x, z)."""
    rects = [[round(v, 3) for v in r] for r in rects]
    xs, zs = sorted({r[i] for r in rects for i in (0, 2)}), sorted({r[i] for r in rects for i in (1, 3)})
    edges = set()
    for x0, x1 in zip(xs, xs[1:]):
        for z0, z1 in zip(zs, zs[1:]):
            if any(r[0] <= x0 and x1 <= r[2] and r[1] <= z0 and z1 <= r[3] for r in rects):
                q = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
                for a, b in zip(q, q[1:] + q[:1]):
                    if (b, a) in edges:
                        edges.remove((b, a))
                    else:
                        edges.add((a, b))
    step, loops = {}, []
    for a, b in sorted(edges):
        step.setdefault(a, []).append(b)
    while step:
        start = at = min(step)
        loop = []
        while True:
            loop.append(at)
            nxt = step[at].pop()
            if not step[at]:
                del step[at]
            at = nxt
            if at == start:
                break
        turns = lambda a, b, c: (b[0] - a[0]) * (c[1] - b[1]) != (b[1] - a[1]) * (c[0] - b[0])
        loops.append([v for i, v in enumerate(loop) if turns(loop[i - 1], v, loop[(i + 1) % len(loop)])])
    return loops


def block(rects, y0, y1, tag=None, top="f", front=None):
    """A solid of one height over a footprint; front = (outward (x, z), class) recolours that side."""
    box = (min(r[0] for r in rects), y0, min(r[1] for r in rects), max(r[2] for r in rects), y1, max(r[3] for r in rects))
    return {"rects": rects, "box": box, "tag": tag, "top": top, "front": front}


def solid(view, blocks):
    """[(tag, class, 3D polygon)] far to near: the visible sides and the top of blocks that do not intersect."""
    near = [1 if view.raw(v)[2] < 0 else -1 for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1))]

    def behind(a, b):
        says = {near[i] * s > 0 for i in range(3)
                for s in (1 if a[i + 3] <= b[i] + .002 else -1 if b[i + 3] <= a[i] + .002 else 0,) if s}
        return says == {True}   # axes that disagree mean the two never cross on screen

    def screen(b):
        x0, y0, z0, x1, y1, z1 = b
        return bbox([view.at((x, y, z)) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)])

    at = [screen(b["box"]) for b in blocks]
    cross = lambda a, b: a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
    wait = {i: {j for j in range(len(blocks)) if j != i and cross(at[i], at[j]) and behind(blocks[j]["box"], blocks[i]["box"])}
            for i in range(len(blocks))}
    out = []
    while wait:
        free = [i for i in wait if not wait[i] & wait.keys()]
        assert free, "blocks have no far-to-near order"
        i = max(free, key=lambda i: view.raw([(blocks[i]["box"][a] + blocks[i]["box"][a + 3]) / 2 for a in range(3)])[2])
        del wait[i]
        b = blocks[i]
        y0, y1 = b["box"][1], b["box"][4]
        loops = union(b["rects"])
        walls = []
        for loop in loops:
            for p, q in zip(loop, loop[1:] + loop[:1]):
                nx, nz = q[1] - p[1], p[0] - q[0]
                if view.raw((nx, 0, nz))[2] >= 0:
                    continue
                f = b["front"]
                cls = f[1] if f and nx * f[0][0] + nz * f[0][1] > 0 else "w"
                quad = [(p[0], y1, p[1]), (q[0], y1, q[1]), (q[0], y0, q[1]), (p[0], y0, p[1])]
                walls.append((-sum(view.raw(v)[2] for v in quad), cls, quad))
        out += [(b["tag"], c, q) for _, c, q in sorted(walls, key=lambda s: s[0])]
        out += [(b["tag"], b["top"], [(x, y1, z) for x, z in loop]) for loop in loops]
    return out


def fit(view, items):
    """The view scaled and centred so the items fill a 240 x 150 thumb."""
    pts = [v for _, _, q in items for v in q]
    x0, y0, x1, y1 = bbox([view.at(p) for p in pts])
    k = min(228 / (x1 - x0), 138 / (y1 - y0))
    return view.place(pts, k, left=(240 - (x1 - x0) * k) / 2, top=(150 - (y1 - y0) * k) / 2)


def small(name, view, items):
    v = fit(view, items)
    svg(name, 240, 150, "vs-bg", paths([(c, [v.at(p) for p in q]) for _, c, q in items]))


TURNS = [(a, b, swap) for swap in (False, True) for a in (1, -1) for b in (1, -1)]
SLAB = .08   # cells added under each floor plate, so its sides show at thumb size


def level(view, plan, turn):
    """The plan's floors as solid items, in one of the eight turns and mirrors; walls left out."""
    a, b, swap = turn
    pt = lambda x, y: (a * y, b * x) if swap else (a * x, b * y)
    groups = {}
    for x0, y0, x1, y1, lift, th, wall, ci in plan["parts"]:
        if not wall:
            (p, q), (r, s) = pt(x0, y0), pt(x1, y1)
            groups.setdefault((ci, lift, th), []).append((min(p, r), min(q, s), max(p, r), max(q, s)))
    return solid(view, [block(rs, lift - th - SLAB, lift, ci, "el" if plan["cells"][ci]["type"] == "boss" else "f")
                        for (ci, lift, th), rs in groups.items()])


def climb(view, plan):
    """The items in the turn that takes start to boss furthest right and up."""
    ends = [next(i for i, c in enumerate(plan["cells"]) if c["type"] == t) for t in ("start", "boss")]

    def score(items):
        mids = []
        for i in ends:
            x0, y0, x1, y1 = bbox([view.at(v) for tag, _, q in items if tag == i for v in q])
            mids.append(((x0 + x1) / 2, (y0 + y1) / 2))
        dx, dy = mids[1][0] - mids[0][0], mids[0][1] - mids[1][1]
        x0, y0, x1, y1 = bbox([view.at(v) for _, _, q in items for v in q])
        k = min(228 / (x1 - x0), 138 / (y1 - y0))
        return (dx > 0 and dy > 0, k * math.hypot(dx, dy))

    return max((level(view, plan, t) for t in TURNS), key=score)


def run_thumb():
    view = View(55, 30)
    small("vs-run-thumb", view, climb(view, json.loads((GP / "data" / "vs-plan.json").read_text())))


# the hub's stations on the floor: metres from its centre, x east, z north
STATIONS = {"missions": (-1, -8), "bench": (-4, 4), "skills": (15, -6.5), "music": (18, 2), "special": (9, 8)}


def hub(view):
    """The hub as solid items (station or None, class, 3D polygon) in paint order, in metres, floor top at y 0."""
    floor = block([(-21, -9, 21, 9)], -1, 0)
    out = [f for f in solid(view, [floor]) if f[1] != "f"]
    out += [(None, "f", [(x, 0, z), (x + 6, 0, z), (x + 6, 0, z + 6), (x, 0, z + 6)])
            for x in range(-21, 21, 6) for z in range(-9, 9, 6)]

    def box(tag, x0, z0, x1, z1, y0, y1, **kw):
        return block([(x0, z0, x1, z1)], y0, y1, tag, **kw)

    # the two far sides: north (the doorway's gap left open) and west
    bs = [box(None, -21, 8, 6.8, 9, 0, 3), box(None, 11.2, 8, 21, 9, 0, 3), box(None, -21, -9, -20, 8, 0, 3)]
    x, z = STATIONS["missions"]
    bs.append(box("missions", x - 2.4, z - .5, x + 2.4, z + .5, 0, .5))
    for dx in (-1.7, 0, 1.7):
        for y in (.9, 2.6):
            bs.append(box("missions", x + dx - .7, z - .2, x + dx + .7, z + .2, y, y + 1.3, front=((0, -1), "el")))
    x, z = STATIONS["bench"]
    bs.append(box("bench", x - 2.4, z - 1.3, x + 2.4, z + 1.3, 1.6, 2.2))
    bs += [box("bench", x + sx * 1.8 - .3, z + sz * .8 - .3, x + sx * 1.8 + .3, z + sz * .8 + .3, 0, 1.6)
           for sx in (-1, 1) for sz in (-1, 1)]
    x, z = STATIONS["skills"]
    bs.append(box("skills", x - 1.6, z - .3, x + 1.6, z + .3, 0, 5))
    x, z = STATIONS["music"]
    bs.append(box("music", x - 1.4, z - 1.4, x + 1.4, z + 1.4, 0, 2.8))
    x, z = STATIONS["special"]
    bs += [box("special", x - 2.2, z - 1, x - 1.4, z + 1, 0, 4.8), box("special", x + 1.4, z - 1, x + 2.2, z + 1, 0, 4.8),
           box("special", x - 1.4, z - 1, x + 1.4, z + 1, 3.9, 4.8),
           box("special", x - 1.4, z + .4, x + 1.4, z + .6, 0, 3.9, top="el", front=((0, -1), "el"))]
    return out + solid(view, bs)


def hub_thumb():
    view = View(55, 30)
    small("vs-hub-thumb", view, hub(view))


# The hub close up (FIG. 03): the thumb's items with each station's use drawn on its own faces.
# Words: station -> (the dot on its drawing, in metres; the leader's start, in viewBox units).
HUB_WORDS = {"missions": ((-2.6, .2, -8.5), (250, 455)), "bench": ((-1.6, 2.2, 5.3), (674, 126)),
             "skills": ((13.4, 0, -6.8), (448, 573)), "special": ((7.6, 4.8, 9), (797, 219)),
             "music": ((19.4, .3, 2.8), (850, 555))}
# The phone's letters: a point beside each station, in viewBox units.
HUB_LETTERS = {"missions": (83, 130), "bench": (148, 87), "skills": (178, 191), "special": (315, 107), "music": (317, 191)}
GUN = [(x, 4.7 - d) for x, d in (   # on the bench top, d metres below the gun's top line: butt, grip, magazine, barrel, sight
    (-6.2, .1), (-6.2, 1), (-5.9, 1), (-5.2, .55), (-5, .6), (-5.2, 1.35), (-4.8, 1.35), (-4.6, .6), (-4.1, .6), (-4, 1.5),
    (-3.45, 1.4), (-3.5, .6), (-2.9, .55), (-2.9, .42), (-1.8, .42), (-1.8, .2), (-2.9, .2), (-2.9, 0), (-3.6, 0),
    (-3.6, -.2), (-4.3, -.2), (-4.3, 0), (-5.2, 0))]
YOU = (6.3, 0, -.5)   # the spawn, moved off the tile line it stands on so the word is clear of it


def close(view):
    """[(class, 3D polygon or segment)] far to near: the hub's items plus the details, each in its face's plane."""
    mx, _ = STATIONS["missions"]
    screens = [(mx + dx, y) for y in (.9, 2.6) for dx in (-1.7, 0, 1.7)]
    sx, sz = STATIONS["skills"]
    ux, uz = STATIONS["music"]
    out = []
    for tag, cls, q in hub(view):
        if tag == "special" and cls == "el":
            cls = "vs-hfo"   # the opening: black, so the door reads open and the arrow shows in it
        out.append((cls, q))
        xs, ys, zs = ({p[i] for p in q} for i in range(3))
        if tag == "missions" and cls == "el":
            cx, y, z = (min(xs) + max(xs)) / 2, min(ys), min(zs)
            i = next(i for i, (a, b) in enumerate(screens) if abs(a - cx) < .01 and abs(b - y) < .01)
            count = (3, 4)[i % 2]
            for j in range(count):
                h = y + 1.3 - (j + 1) * 1.3 / (count + 1)
                out.append(("vs-hfd", [(cx - .48, h, z), (cx + (.48 if j % 2 == 0 else .15), h, z)]))
        elif tag == "bench" and ys == {2.2}:
            out.append(("el", [(a, 2.2, b) for a, b in GUN]))
        elif tag == "skills" and zs == {sz - .3}:
            at = lambda a, b: (sx + a, b, sz - .3)
            for h in (4.3, 3.4, 2.5, 1.6, .7):
                out += [("ld", [at(-1.3, h), at(-.75, h)]),
                        ("el", [at(-.45, h - .16), at(.45, h - .16), at(.45, h + .16), at(-.45, h + .16)]),
                        ("ld", [at(.75, h), at(1.3, h)]), ("ld", [at(1.025, h - .28), at(1.025, h + .28)])]
        elif tag == "music" and xs == {ux + 1.4}:
            for h, r in ((2.15, .38), (.95, .75)):
                out.append(("ld", [(ux + 1.4, h + r * math.sin(a), uz + r * math.cos(a))
                                   for a in (i * math.pi / 12 for i in range(24))]))
    x = STATIONS["special"][0] - .7   # left of the middle: the near post hides the right half of the opening
    out += [("vs-hfa", [(x, 0, 2), (x, 0, 7.2)]), ("hd", [(x, 0, 8.3), (x - .6, 0, 7.1), (x + .6, 0, 7.1)])]
    return out


def hub_figure(name, w, h, words):
    view = View(55, 30)
    items = close(view)
    pts = [v for _, q in items for v in q]
    x0, y0, x1, y1 = bbox([view.at(p) for p in pts])
    k = min((w - 4) / (x1 - x0), (h - 4) / (y1 - y0))
    v = view.place(pts, k, left=(w - (x1 - x0) * k) / 2, top=(h - (y1 - y0) * k) / 2)
    body, run = "", []
    for c, q in items:
        if len(q) > 2:
            run.append((c, [v.at(p) for p in q]))
            continue
        a, b = (v.at(p) for p in q)   # a segment stays open
        body += paths(run) + '<path class="%s" d="M%s %sL%s %s"/>' % (c, n(a[0]), n(a[1]), n(b[0]), n(b[1]))
        run = []
    body += paths(run)
    pct = lambda p: (round(p[0] / w * 100, 1), round(p[1] / h * 100, 1))
    if words:
        for key, (to, frm) in words.items():
            body += leader(frm, v.at(to))
            print("  hub  %-8s %s  leader %d" % (key, pct(frm), math.dist(frm, v.at(to))))
    else:
        for key, p in HUB_LETTERS.items():
            print("  letter %-8s %s" % (key, pct(p)))
    print("  you %s" % (pct(v.at(YOU)),))
    svg(name, w, h, "vs-bg vs-hf", body)


OUTLINE = ("M34 13H72V26H34Z M72 14H94V23H72Z M77 14V23M82 14V23M87 14V23 M94 17H113V20H94Z M113 15H118V22H113Z "
       "M34 15L10 15V29H16L34 22 M54 26Q55 36 62 43L70 40Q64 34 64 26 M38 26L33 38H40L45 26 M42 13V9H54V13")


def tiers(name, spec):
    """FIG. 06: tier t (1 to 30) opens at item level 2t and rolls 2+3t to 4+3t percent. Lit columns at levels 10, 40, 61, dim bands between."""
    w, h, x0, x1, y0, step, hw, gap, gs, gy = spec
    wide = w > 500

    def x(level):
        return x0 + (level - 10) * (x1 - x0) / 51

    def y(percent):
        return y0 - percent * step

    def rect(cls, ax, t, bx):
        return '<rect class="%s" x="%s" y="%s" width="%s" height="%s"/>' % (cls, n(ax), n(y(4 + 3 * t)), n(bx - ax), n(2 * step))

    levels = (10, 40, 61)
    cx = [x(level) for level in levels]
    open_at = [[t for t in range(1, 31) if 2 * t <= level] for level in levels]
    best = [4 + 3 * o[-1] for o in open_at]
    assert best == [19, 64, 94] and [len(o) for o in open_at] == [5, 20, 30]
    assert (2 * 15, 2 + 3 * 15, 4 + 3 * 15) == (30, 47, 49)

    body = []
    for t in range(1, 31):
        start = x(2 * t)
        # a start before the first column or behind a column moves past it
        for i, c in enumerate(cx):
            if (i == 0 or start >= c - hw - gap) and start <= c + hw + gap:
                start = c + hw + gap
        for c in cx[1:]:
            if start < c - hw - gap:
                body.append(rect("td", start, t, c - hw - gap))
                start = c + hw + gap
    body += [rect("tl", c - hw, t, c + hw) for c, o in zip(cx, open_at) for t in o]
    body += ['<rect class="lk" x="%s" y="%s" width="%s" height="%s"/>' % (n(c - hw), n(y(94)), n(2 * hw), n(y(b + 2) - y(94)))
             for c, b in zip(cx[:2], best)]
    body.append('<path class="ld" d="M%s %sH%s"/>' % (n(cx[0] - hw), n(y0 + 4), n(cx[2] + hw)))
    # the outline spans 10 to 118 of its 120 x 48 box
    body += ['<g transform="translate(%s %s) scale(%s)"><path class="gn" d="%s"/></g>' % (n(c - 64 * gs), n(gy), gs, OUTLINE) for c in cx]
    my, clear = gy + 24 * gs, 14 if wide else 6
    ends = [(a + 54 * gs + clear, b - 54 * gs - clear) for a, b in zip(cx, cx[1:])]
    body += [arrow((b, my), (a, my)) for a, b in ends]

    band, mid = x(30), y(48)
    box, locked = cx[0] + hw, y(94) + 14
    if wide:
        body.append(leader((band - 35, mid), (band + 3, mid)))
    else:
        body.append(leader((band + 3, mid - 34), (band + 3, mid)))
        body.append(leader((box + 5, locked), (box, locked)))
    svg(name, w, h, "vs-bg vs-tr", "".join(body))

    def pc(px, py):
        return "left %.1f%%, top %.1f%%" % (100 * px / w, 100 * py / h)

    for level, c, b in zip(levels, cx, best):
        print("  numeral %d%% at level %d: %s" % (b, level, pc(c, y(b + 2 if b < 94 else b))))
    if wide:
        for c, b in zip(cx, best[:2]):
            print("  locked: %s" % pc(c, (y(94) + y(b + 2)) / 2))
        print("  tier: %s" % pc(band - 35, mid))
    else:
        print("  locked: %s" % pc(box, locked))
        print("  tier: %s" % pc((cx[0] + cx[1]) / 2, mid - 34))
    print("  foot: guns left %s; arrow label left %.1f%%" % (", ".join("%.1f%%" % (100 * c / w) for c in cx), 50 * sum(ends[0]) / w))


def bench_fig(tag, spec):
    """FIG. 08: gun parts in and out. Every count is a pile of one hex nut on a base line, its numeral (HTML) under the line."""
    sizes, p, nr, hr, side, bases, ends, third, cols, piles, scales, skull_y, tail, tips, lefts, gun, cap, cx3, burst, sy, (t3, h3) = spec

    def cost(level, mods, adds):
        return (level - 9) * (mods + 1) * (adds + 2)

    prices = [cost(10, i, i) for i in range(6)]
    assert prices == [2, 6, 12, 20, 30, 42]

    def nut(cx, cy):
        q = [(cx - nr, cy), (cx - nr / 2, cy - .866 * nr), (cx + nr / 2, cy - .866 * nr),
             (cx + nr, cy), (cx + nr / 2, cy + .866 * nr), (cx - nr / 2, cy + .866 * nr)]
        arc = "a%s %s 0 1 0 %%s 0" % (hr, hr)
        return d_of(q) + "M%s %s" % (n(cx - hr), n(cy)) + arc % n(2 * hr) + arc % n(-2 * hr) + "z"

    nuts = [0, 0, 0]

    def pile(part, left, count, across):
        nuts[part] += count
        return '<path class="nt" d="%s"/>' % "".join(
            nut(left + (i % across + .5) * p, bases[part] - 2 - (i // across + .5) * p) for i in range(count))

    def square(x, y, turn=None):
        rot = "" if turn is None else ' transform="rotate(%d %s %s)"' % (turn, n(x), n(y))
        return '<rect class="md" x="%s" y="%s" width="%s" height="%s"%s/>' % (n(x - side / 2), n(y - side / 2), side, side, rot)

    def line(part):
        return '<path class="ld" d="M%s %sH%s"/>' % (ends[part][0], bases[part], ends[part][1])

    one = line(0)
    for x, (left, across), count, s, tip in zip(cols, piles, (1, 5, 26), scales, tips):
        one += pile(0, left, count, across)
        one += ('<g transform="translate(%s %s) scale(%s)">'
                '<path class="sk" d="M4 11C4 5 8 2 12 2C16 2 20 5 20 11V14L17 16.5V21H7V16.5L4 14Z M7 16.5H17 M10.3 16.5V21 M13.7 16.5V21"/>'
                '<path class="sf" d="M7 9.5H10.5V13H7Z M13.5 9.5H17V13H13.5Z M12 13.5L11 15.5H13Z"/></g>'
                % (n(x - 12 * s), n(skull_y - 21 * s), s))
        one += arrow((x, tip), (x, tail))

    two = line(1) + '<g transform="translate(%s %s) scale(%s)"><path class="gn" d="%s"/></g>' % (gun + (OUTLINE,))
    for k, left in enumerate(lefts, 1):
        assert k * (k + 1) == prices[k - 1]
        two += pile(1, left, k * (k + 1), k)
        two += "".join(square(left + (c + .5) * p, bases[1] + third + p / 2) for c in range(k))

    pieces = (
        ("M34 15L10 15V29H16L34 22", "translate(-9 3) rotate(-12 22 22)"),
        ("M34 13H72V26H34Z", None),
        ("M42 13V9H54V13", "translate(-2 -7) rotate(-15 48 11)"),
        ("M72 14H94V23H72Z M77 14V23M82 14V23M87 14V23", "translate(6 -3) rotate(8 83 18.5)"),
        ("M94 17H113V20H94Z", "translate(11 4) rotate(14 103.5 18.5)"),
        ("M113 15H118V22H113Z", "translate(17 -4) rotate(-20 115.5 18.5)"),
        ("M54 26Q55 36 62 43L70 40Q64 34 64 26", "translate(4 7) rotate(10 62 34.5)"),
        ("M38 26L33 38H40L45 26", "translate(-5 6) rotate(-14 39 32)"),
    )
    three = line(2) + '<g transform="translate(%s %s) scale(%s)">' % burst
    for d, move in pieces:
        path = '<path class="gn" d="%s"/>' % d
        three += path if move is None else '<g transform="%s">%s</g>' % (move, path)
    three += "</g>"
    loose = zip((-.3, .2, -.1, .3, -.2, .1), (-12, 8, 15, -10, 20, -6))
    three += "".join(square(cx3 + p * (i - 2.5), sy + f * side, turn) for i, (f, turn) in enumerate(loose))
    three += arrow((cx3, h3), (cx3, t3)) + pile(2, cx3 - 1.5 * p, 3, 3)

    assert nuts == [32, 112, 3]
    assert two.count('class="md"') == 21 and three.count('class="md"') == 6
    cls = "vs-bg vs-bn vs-bn-%s" % ("w" if tag == "wide" else "t")
    for part, ((w, h), body) in enumerate(zip(sizes, (one, two, three)), 1):
        svg("vs-bench-%d-%s" % (part, tag), w, h, cls, body)

    def at(part, label, x, y):
        w, h = sizes[part - 1]
        print("  %d %s: left %.1f%%, top %.1f%%" % (part, label, 100 * x / w, 100 * y / h))

    for x, count, word in zip(cols, (1, 5, 26), ("ENEMY", "ELITE", "BOSS")):
        at(1, count, x, bases[0] + 6)
        at(1, word, x, bases[0] + third)
    for k, (left, price) in enumerate(zip(lefts, prices), 1):
        at(2, price, left + k * p / 2, bases[1] + 6)
    at(2, "caption", *cap)
    at(3, 3, cx3, bases[2] + 6)


def map_rules():
    """FIG. 09: pieces join at doorways, the main cells climb to the boss, one room's parts roll to exist."""
    def show(name, pts):
        x0, y0, x1, y1 = bbox(pts)
        print("%s box: %s, %s to %s, %s (%s x %s)" % (name, n(x0), n(y0), n(x1), n(y1), n(x1 - x0), n(y1 - y0)))

    def out(name, body):
        svg(name, 340, 240, "vs-bg vs-map-svg", body)

    def shapes(v, items):
        return paths([(c, [v.at(p) for p in q]) for _, c, q in items])

    base = View(55, 30)

    # join: three floor pieces and four doorway frames, each 1 wide and 1.5 high on an edge
    slabs = [(.5, 0, 3.5, 3), (1.25, 5.5, 2.75, 8.5), (0, 8.5, 4, 12.5)]
    on_z = lambda z, x: [(x, 0, z), (x + 1, 0, z), (x + 1, 1.5, z), (x, 1.5, z)]
    on_x = lambda x, z: [(x, 0, z), (x, 0, z + 1), (x, 1.5, z + 1), (x, 1.5, z)]
    frames = [("dl", on_z(3, 1.5)), ("dl", on_z(5.5, 1.5)), ("dr", on_z(8.5, 1.5)), ("dr", on_x(4, 10))]
    floor = solid(base, [block([r], -.3, 0) for r in slabs])
    pts = [p for _, _, q in floor for p in q] + [p for _, q in frames for p in q]
    v = base.place(pts, 25, left=17, top=54)
    tip, frm = v.at((2, 0, 5.5)), v.at((2, 0, 3))
    out("vs-map-join", shapes(v, floor) + arrow(tip, frm) + "".join(paths([(c, [v.at(p) for p in q])]) for c, q in frames))
    show("vs-map-join", [v.at(p) for p in pts])
    print("vs-map-join arrow: %s, %s to %s, %s" % (n(frm[0]), n(frm[1]), n(tip[0]), n(tip[1])))

    # climb: the main cells in order, side view; level = z / 12, 40 units a level
    plan = json.loads((GP / "data" / "vs-plan.json").read_text())
    cells = sorted((c for c in plan["cells"] if c.get("main")), key=lambda c: c["mi"])
    assert len(cells) == 10 and cells[0]["type"] == "start" and cells[-1]["type"] == "boss"
    for a, b in zip(cells, cells[1:]):
        assert b["z"] - a["z"] == (12 if a["type"] == "stairs" else 0)
    size = {"start": (30, 26), "room": (30, 26), "corridor": (24, 18), "stairs": (36, None), "boss": (42, 34)}
    rect = lambda x, y, w, h: "M%s %sH%sV%sH%sZ" % (n(x), n(y), n(x + w), n(y + h), n(x))
    path = lambda c, d: '<path class="%s" d="%s"/>' % (c, d)
    volumes, floors, ends, x = [], [], [], 14
    for c in cells:
        t, y = c["type"], 200 - 40 * c["z"] // 12
        w, h = size[t]
        if t == "stairs":
            volumes.append(path("c", "M%d %dV%dL%d %dV%d" % (x, y - 10, y - 26, x + 36, y - 58, y - 40)))
            floors.append(path("f", "M%d %dV%dH%dV%dH%dV%dH%dV%dH%dV%dL%d %dZ" % (
                x, y, y - 10, x + 9, y - 20, x + 18, y - 30, x + 27, y - 40, x + 36, y - 34, x, y + 6)))
        else:
            volumes.append(path("bk" if t == "boss" else "c", rect(x, y - h, w, h)))
            floors.append(path("el" if t == "boss" else "f", rect(x, y, w, 6)))
        ends.append((x, y, w, h))
        x += w
    assert x == 326
    out("vs-map-climb", "".join(volumes + floors))
    show("vs-map-climb", [p for x, y, w, h in ends for p in ((x, y - (h or 58)), (x + w, y + 6))])
    (sx, sy, _, _), (bx, by, bw, bh) = ends[0], ends[-1]
    print("vs-map-start: left %.1f%%, top %.1f%%" % (sx / 3.4, (sy + 6) / 2.4))
    print("vs-map-boss: left %.1f%%, top %.1f%%" % ((bx + bw / 2) / 3.4, (by - bh) / 2.4))

    # roll: one room three times; a part that did not roll is drawn over it, dashed
    def part(*boxes):
        return [block([(x0, z0, x1, z1)], y0, y1) for x0, z0, x1, z1, y0, y1 in boxes]

    ground = part((0, 0, 3, 3, -.2, 0))
    cube = part((.2, .3, 1.0, 1.1, 0, .8))
    low = part((2.0, .3, 2.9, 1.3, 0, .35))
    catwalk = part((0, 2.3, .15, 3, 0, .8), (2.85, 2.3, 3, 3, 0, .8), (0, 2.3, 3, 3, .8, .9))
    pts = [p for _, _, q in solid(base, ground + cube + low + catwalk) for p in q]
    body = ""
    for left, top, gone in ((14, 14, []), (107, 74, [cube]), (200, 134, [low, catwalk])):
        v = base.place(pts, 30, left=left, top=top)
        here = [b for p in (cube, low, catwalk) if p not in gone for b in p]
        body += shapes(v, solid(v, ground + here))
        for p in gone:
            body += shapes(v, [(t, "m", q) for t, _, q in solid(v, p)])
        show("vs-map-roll", [v.at(p) for p in pts])
    out("vs-map-roll", body)


def godrun(name, spec):
    """FIG. 01: one run, u 0 to 1. What the game asks rises a step a room; damage grows exponentially, passes it for good and leaves the top."""
    w, h, x0, x1, base, k, wu, au, drop = spec

    def x(u):
        return x0 + u * (x1 - x0)

    def y(height):
        return base - height * k

    def ask(u):
        return 25 + 14 * min(int(u * 8), 7)

    def dmg(u):
        return 14 * math.exp(3.9 * u)

    def when(height):
        return math.log(height / 14) / 3.9

    top = when(222)
    cross = max(when(25 + 14 * r) for r in range(8) if r / 8 <= when(25 + 14 * r) < (r + 1) / 8)
    assert int(cross * 8) == 3
    cx, cy = x(cross), y(ask(cross))

    wx, wh = x(wu), (ask(wu) + 222) / 2

    gaps = []
    at = cx + 9
    while at <= x1:
        u = (at - x0) / (x1 - x0)
        low, high = y(ask(u)), y(min(dmg(u), 222))
        if low - high >= 1:
            gaps.append("M%s %sV%s" % (n(at), n(high), n(low)))
        at += 9

    stair = "M%s %s" % (n(x0), n(y(25))) + "".join(
        ("V%s" % n(y(25 + 14 * r)) if r else "") + "H%s" % n(x((r + 1) / 8)) for r in range(8))
    line = "M" + "L".join("%s %s" % (n(x(top * i / 60)), n(y(dmg(top * i / 60)))) for i in range(61))
    drops = [0.04 + 0.062 * i for i in range(11)]
    drops.remove(min(drops, key=lambda u: abs(u - cross)))
    body = ['<path class="gp" d="%s"/>' % "".join(gaps), '<path class="ak" d="%s"/>' % stair, '<path class="dm" d="%s"/>' % line]
    body += ['<rect x="%s" y="%s" width="7" height="7"/>' % (n(x(u) - 3.5), n(y(dmg(u)) - 3.5)) for u in drops]
    body.append('<rect class="rd" x="%s" y="%s" width="13" height="13"/>' % (n(cx - 6.5), n(cy - 6.5)))
    sx, sy = cx - 37.5, cy - 37.5
    body.append(leader((sx, sy), (cx - 11.5, cy - 11.5)))
    body.append(arrow((x1, base), (x0, base)))
    svg(name, w, h, "vs-bg vs-gr", "".join(body))

    for word, px, py in (("damage (right edge, middle)", x(when(185)) - 14, y(185)),
                         ("asks (centre, top)", x(au), y(ask(0.82)) + drop),
                         ("nothing (centre, middle)", wx, y(wh)),
                         ("god run (centre, bottom)", sx, sy - 2)):
        print("  %s: left %.1f%%, top %.1f%%" % (word, 100 * px / w, 100 * py / h))
    print("  one run: left %.1f%%; crossing u %.3f" % (100 * x0 / w, cross))


if __name__ == "__main__":
    (GP / "fig").mkdir(exist_ok=True)
    build("vs-bridge-wide", "vs-bg vs-bg-wide", WIDE)
    build("vs-bridge-phone", "vs-bg vs-bg-tall", TALL)
    thumb()
    run_thumb()
    hub_thumb()
    hub_figure("vs-hub-wide", 1040, 620, HUB_WORDS)
    hub_figure("vs-hub-phone", 350, 250, None)
    tiers("vs-tiers-wide", (1040, 470, 130, 910, 410, 3.6, 44, 6, .85, 424))
    tiers("vs-tiers-phone", (350, 412, 34, 316, 372, 3.2, 26, 4, .45, 384))
    bench_fig("wide", (((290, 270), (480, 270), (270, 270)), 18, 7.5, 3, 9, (200, 200, 200), ((14, 276), (21, 459), (14, 256)), 40,
                       (54, 127, 222), ((45, 1), (100, 3), (168, 6)), (1.5, 2.25, 3), 69, 75, (176, 158, 122),
                       (21, 51, 99, 165, 249, 351), (12, 6, .9), (21, 52), 135, (74, 12, .9), 72, (90, 176)))
    bench_fig("phone", (((350, 200), (350, 226), (350, 158)), 14, 5.8, 2.3, 7, (134, 166, 120), ((13, 337),) * 3, 38,
                        (52, 140, 273), ((45, 1), (119, 3), (210, 9)), (1.25, 1.75, 2.25), 54, 60, (114, 100, 86),
                        (13, 33, 67, 115, 177, 253), (6, 4, .7), (13, 40), 175, (127, 10, .7), 58, (72, 100)))
    map_rules()
    godrun("vs-god-wide", (1040, 262, 40, 1000, 236, 1, 0.86, 0.857, 14))
    godrun("vs-god-phone", (350, 300, 12, 338, 276, 1.12, 0.84, 0.82, 24))
