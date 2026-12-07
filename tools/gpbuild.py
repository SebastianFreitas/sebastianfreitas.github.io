#!/usr/bin/env python3
"""Build the four game pages and the homepage Work rows from tools/gp/.

  py -3 tools/gpbuild.py           write projects/<slug>.html and the index.html rows
  py -3 tools/gpbuild.py --check   build in memory; exit 1 naming every file that differs

Sources: tools/gp/games.json (the data), page.html (the template),
<slug>.body.html (the sections between the opener header.gp-head and the
end nav.case-nav, which the template builds from games.json). ?v= numbers are
kept from the existing output (a new tag takes that file's highest) and
ignored by --check. Output files are CRLF, as the repo's are.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GP = ROOT / "tools" / "gp"
OPEN, CLOSE = "<!-- gp:rows -->", "<!-- /gp:rows -->"
VER = re.compile(r"([\w./-]+)\?v=(\d+)")
BOOT = "pages/game-page.js"
# scripts every page loads, before and after its own
PRE = ["lib/util.js", "site/xp.js", "site/surge.js"]
POST = ["site/banner.js", "site/shapes.js", "site/barwear.js", "site/redlines.js", "site/back.js"]


def read(path):
    return Path(path).read_bytes().decode("utf-8").replace("\r\n", "\n")


def write(path, text):
    Path(path).write_bytes(text.replace("\n", "\r\n").encode("utf-8"))


def fill(tpl, vals):
    return re.sub(r"\{\{(\w+)\}\}", lambda m: vals[m.group(1)], tpl)


def keep_versions(new, old):
    """?v= digits from the existing output; a tag it lacks takes its highest."""
    have = {p: n for p, n in VER.findall(old)}
    top = max([int(n) for n in have.values()] or [0])
    return VER.sub(lambda m: "%s?v=%s" % (m.group(1), have.get(m.group(1), top)), new)


def blind(text):
    return VER.sub(lambda m: m.group(1) + "?v=", text)


def switcher(games, here):
    """nav.gp-switch: all four games in switchOrder, the current one a span."""
    out = ['<nav class="gp-switch" aria-label="Games">']
    for g in sorted(games, key=lambda g: g["switchOrder"]):
        if g is here:
            out.append('  <span class="gp-sw-item gp-sw-here" aria-current="page"><span class="gp-sw-bn"><i>%s</i><b>%s</b></span></span>'
                       % (g["code"], g["title"]))
            continue
        s = g["switch"]
        out.append('  <a class="gp-sw-item" href="%s.html" aria-label="%s"><span class="gp-sw-bn" data-banner="tab" data-banner-on="before" '
                   'data-banner-seed="%s" data-title="%s" data-banner-tilt="%s"><i>%s</i><b>%s</b></span><span class="go" aria-hidden="true"></span></a>'
                   % (g["slug"], g["title"], s["seed"], s["dataTitle"], s["tilt"], g["code"], g["title"]))
    out.append("</nav>")
    return "\n".join(out)


def opener(g):
    """header.gp-head, one row per line: picture, detail line, h1, lead, meta."""
    p = g["page"]
    meta = [("Genre", p["genre"]), ("Engine", g["engine"]), ("Language", g["language"]), ("Role", p["role"])]
    meta += [tuple(x) for x in p["meta"]]
    L = ['  <header class="gp-head">',
         '    <img class="gp-art" src="../media/%s" alt="" fetchpriority="high" style="--gp-pos:%s">' % (p["art"], p["artPos"]),
         '    <div class="gp-det"><i></i><span>%s</span><s></s><span>%s</span></div>' % (g["obj"], g["status"]),
         '    <h1>%s</h1>' % g["title"],
         '    <p class="gp-lead">%s</p>' % p["lead"],
         '    <dl class="gp-meta">']
    L += ['      <div><dt>%s</dt><dd>%s</dd></div>' % kv for kv in meta]
    L += ['    </dl>', '  </header>']
    return "\n".join(L)


def endnav(games, g):
    """The end nav.case-nav: back to Work, and the next game in ring order."""
    nxt = games[(games.index(g) + 1) % len(games)]
    return "\n".join([
        '    <nav class="case-nav" aria-label="More work">',
        '      <a class="gp-up" data-banner="tab" data-banner-on="before" data-wear="button" href="../#%s"><span class="go go-back" aria-hidden="true"></span>Back to Work</a>' % g["slug"],
        '      <a class="next gp-next" data-banner="tab" data-banner-on="before" data-wear="button" rel="next" href="%s.html"><small>Next game</small><b>%s</b><span class="go" aria-hidden="true"></span></a>' % (nxt["slug"], nxt["title"]),
        '    </nav>'])


def social(g):
    """og:image and the large twitter card only when media/<slug>/og.jpg exists."""
    if not (ROOT / "media" / g["slug"] / "og.jpg").exists():
        return '<meta name="twitter:card" content="summary">\n'
    return ('<meta property="og:image" content="https://sebastianfreitas.github.io/media/%s/og.jpg">\n'
            '<meta property="og:image:width" content="1200">\n'
            '<meta property="og:image:height" content="630">\n'
            '<meta property="og:image:alt" content="%s">\n'
            '<meta name="twitter:card" content="summary_large_image">\n' % (g["slug"], g["title"] + ": the page's title over a frame from the game."))


def scripts(g):
    """The script block: shared head, the page's own, shared tail, then inline boots."""
    own = g["page"]["scripts"]
    src = [s for s in own if not s.startswith("<") and s != BOOT]
    last = [s for s in own if s == BOOT]   # the stage boot runs after every other script
    inline = [s for s in own if s.startswith("<")]
    pre = PRE + ["lib/pacer.js"] if "pages/play.js" in src else PRE   # pacer only where play.js uses it
    tags = ['<script defer src="../js/%s?v=0"></script>' % s for s in pre + src + POST + last]
    return "\n".join(tags + inline) + "\n"


def page(games, g, tpl):
    p = g["page"]
    body = read(GP / (g["slug"] + ".body.html"))
    return fill(tpl, {
        "title": g["title"] + ", " + p["kind"], "slug": g["slug"], "description": p["description"],
        "css": "".join('<link rel="stylesheet" href="../css/%s?v=0">\n' % c for c in p["css"]),
        "social": social(g), "opener": opener(g), "body": body, "endnav": endnav(games, g), "switch": switcher(games, g),
        "gap": "\n" if p["gap2"] else "", "scripts": scripts(g),
    })


def row(g):
    """One Work row (a.obj) of index.html, from the shared fields and g.card."""
    c, s = g["card"], g["slug"]
    engine = c.get("engine", g["engine"])
    props = [("Engine", engine), ("Language", g["language"]), ("Role", c["role"])]
    ghost = props + [("Status", g["status"])] + [tuple(x) for x in c["ghostProps"]]
    L = ['  <a class="obj slab%s" data-wornquad id="%s" href="projects/%s.html">' % (" is-flip" if c["flip"] else "", s, s),
         '    <img class="obj-shot" src="media/%s/%s" alt="" loading="lazy" decoding="async">' % (s, c["picture"]),
         '    <video class="obj-clip" src="media/%s/%s" muted loop playsinline preload="none"></video>' % (s, c["clip"]),
         '    <div class="obj-ghost" aria-hidden="true" inert>',
         '      <div class="g-head"><span class="g-id">%s</span><div class="g-title">%s</div></div>' % (g["obj"], g["title"]),
         '      <div class="g-line">%s</div>' % c["ghostLine"],
         '      <div class="g-props">']
    L += ['        <div><span class="g-dt">%s</span><span class="g-dd">%s</span></div>' % kv for kv in ghost]
    L += ['      </div>', '    </div>',
          '    <div class="obj-det"><i></i><span class="obj-id">%s</span><s></s><span>%s</span></div>' % (g["obj"], g["status"]),
          '    <h3 data-banner="tab" data-banner-on="before" data-wear="paper" data-title="%s" data-banner-seed="%s" data-seed="%s" id="%s-title">%s</h3>'
          % (c["dataTitle"], c["seed"], c["dataSeed"], s, g["title"]),
          '    <p class="obj-hook">%s</p>' % c["hook"],
          '    <p class="obj-line">%s</p>' % c["line"],
          '    <dl class="props">']
    L += ['      <div><dt>%s</dt><dd>%s</dd></div>' % kv for kv in props]
    L += ['    </dl>', '    <span class="obj-go">Open the game page<span class="go" aria-hidden="true"></span></span>', '  </a>']
    return "\n".join(L)


def rows(games, old):
    """index.html with the rows between the gp:rows markers (added on first build)."""
    block = "\n" + "\n\n".join(row(g) for g in games) + "\n\n"
    if OPEN not in old:
        sec = re.search(r'<section id="work" class="work" aria-label="Work">\n', old)
        end = old.index("</section>", sec.end())
        return old[:sec.end()] + OPEN + "\n" + block + CLOSE + "\n" + old[end:]
    a = old.index(OPEN) + len(OPEN) + 1
    return old[:a] + block + old[old.index(CLOSE):]


def build():
    """{path: new text} for the four pages and index.html."""
    games = json.loads(read(GP / "games.json"))["games"]
    tpl = read(GP / "page.html")
    out = {}
    for g in games:
        path = ROOT / "projects" / (g["slug"] + ".html")
        out[path] = keep_versions(page(games, g, tpl), read(path))
    idx = ROOT / "index.html"
    out[idx] = rows(games, read(idx))
    return out


def main():
    check = "--check" in sys.argv[1:]
    bad = []
    for path, text in build().items():
        old = read(path)
        if blind(old) != blind(text):
            bad.append(path.relative_to(ROOT).as_posix())
            if not check:
                write(path, text)
    if check:
        for b in bad:
            print("differs: " + b)
        sys.exit(1 if bad else 0)
    print("wrote: " + (", ".join(bad) or "nothing (already current)"))


if __name__ == "__main__":
    main()
