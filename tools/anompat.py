"""Make the void anomalies' erosion patterns: py -3 tools/anompat.py [--sheet <path>]

Writes art/anom/<name>.png for each maker in MAKERS: 256 px tileable height
fields (white is kept longest, black is eaten first). Seeds are fixed, so two
runs write identical bytes. --sheet also writes each pattern tiled 2 x 2, four a
row, with its name. Prints each pattern's numbers and exits 1 when any of them
fails."""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "art" / "anom"
N = 256
LEVELS = 32
MAX_BYTES = 40_000


def noise(rng, cells, x, y, down=None):
    """Value noise, 0..1, with `cells` lattice cells across the tile (and `down`
    cells down it, if that differs); wraps at N."""
    down = down or cells
    grid = rng.random((down, cells))
    fx, fy = x * cells / N, y * down / N
    ix, iy = np.floor(fx).astype(int), np.floor(fy).astype(int)
    tx, ty = fx - ix, fy - iy
    tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    x0, x1 = ix % cells, (ix + 1) % cells
    y0, y1 = iy % down, (iy + 1) % down
    top = grid[y0, x0] * (1 - tx) + grid[y0, x1] * tx
    low = grid[y1, x0] * (1 - tx) + grid[y1, x1] * tx
    return top * (1 - ty) + low * ty


def static():
    """Torn scanlines: level bands of dashes, with large areas going together."""
    rng = np.random.default_rng(11)
    img = np.zeros((N, N))
    y = 0
    while y < N:
        h = min(int(rng.integers(1, 7)), N - y)
        kind = rng.random()
        if kind < 0.11:
            row = np.zeros(N)
        elif kind < 0.21:
            row = np.full(N, 255.0)
        else:
            row = np.empty(N)
            x = 0
            while x < N:
                w = int(rng.integers(8, 121))
                row[x:x + w] = rng.uniform(40, 225)
                x += w
            row = np.roll(row, int(rng.integers(N)))
        img[y:y + h] = row
        y += h
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    blotch = 0.65 * noise(rng, 3, xx, yy) + 0.35 * noise(rng, 6, xx, yy)
    blotch = (blotch - blotch.min()) / (blotch.max() - blotch.min())
    img = np.clip(img * (0.55 + 0.7 * blotch), 0, 255)
    # put the tile's edge inside a band, not on a band's border
    step = np.abs(img - np.roll(img, 1, axis=0)).mean(axis=1)
    return np.roll(img, -int(np.argmin(step)), axis=0)


def blocks():
    """Cracked angular shards: wrapped Voronoi cells of flat height."""
    rng = np.random.default_rng(23)
    seeds = []
    for _ in range(4000):
        p = rng.uniform(0, N, 2)
        gap = rng.uniform(34, 72)
        if all(np.hypot(*((p - q + N / 2) % N - N / 2)) >= gap for q in seeds):
            seeds.append(p)
    seeds = np.array(seeds)
    count = len(seeds)
    # the nine wrapped copies of every seed
    pts = np.concatenate([seeds + (dx, dy) for dx in (-N, 0, N) for dy in (-N, 0, N)])
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    pix = np.stack([xx, yy], axis=-1).reshape(-1, 2)
    d2 = ((pix[:, None, :] - pts[None, :, :]) ** 2).sum(axis=2)
    near = d2.argmin(axis=1)
    own = pts[near]
    span = np.hypot(*(pts[None, :, :] - own[:, None, :]).transpose(2, 0, 1))
    span[np.arange(len(pix)), near] = np.inf
    edge = (d2 - d2[np.arange(len(pix)), near][:, None]) / (2 * span)
    edge[np.arange(len(pix)), near] = np.inf
    edge = edge.min(axis=1)
    cell = near % count

    # heights spread evenly over the range, dealt to the cells at random
    heights = rng.permutation(np.linspace(55, 245, count))
    img = heights[cell]
    crack = edge < 1.25

    for c in rng.choice(count, round(count / 3), replace=False):
        inside = np.flatnonzero(cell == c)
        # each pixel relative to its cell's own seed, so a cell over the edge stays whole
        local = pix[inside] - own[inside]
        subs = [local[rng.integers(len(local))]]
        for _ in range(int(rng.integers(2, 4))):
            far = np.min([((local - s) ** 2).sum(axis=1) for s in subs], axis=0)
            subs.append(local[rng.choice(len(local), p=far / far.sum())])
        subs = np.array(subs)
        dist = ((local[:, None, :] - subs[None, :, :]) ** 2).sum(axis=2)
        first = dist.argmin(axis=1)
        gap = np.hypot(*(subs[None, :, :] - subs[first][:, None, :]).transpose(2, 0, 1))
        gap[np.arange(len(inside)), first] = np.inf
        cut = (dist - dist[np.arange(len(inside)), first][:, None]) / (2 * gap)
        cut[np.arange(len(inside)), first] = np.inf
        img[inside] = np.clip(heights[c] + rng.uniform(-60, 60, len(subs)), 45, 250)[first]
        crack[inside] |= cut.min(axis=1) < 1.1

    img[crack] = 0
    return img.reshape(N, N)


def smoke():
    """Wispy billows: ridged fractal noise, domain-warped."""
    rng = np.random.default_rng(37)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    wx = noise(rng, 3, xx, yy) + 0.5 * noise(rng, 6, xx, yy) - 0.75
    wy = noise(rng, 3, xx, yy) + 0.5 * noise(rng, 6, xx, yy) - 0.75
    x, y = xx + 70 * wx, yy + 70 * wy
    total = np.zeros((N, N))
    amp = 1.0
    for cells in (3, 6, 12, 24):
        total += amp * (1 - np.abs(2 * noise(rng, cells, x, y) - 1)) ** 2
        amp *= 0.5
    lo, hi = np.percentile(total, (0.5, 99.5))
    t = np.clip((total - lo) / (hi - lo), 0, 1)
    return 20 + 225 * t


def rescale(v, ranks=(0, 0.2, 0.5, 0.8, 1), out=(0, 80, 135, 190, 255)):
    """Move the values at the given ranks to the given greys, for the histogram."""
    return np.interp(v, np.quantile(v, ranks), out)


def quiet_edge(img):
    """Roll the tile sideways so that its edge falls where columns differ least."""
    step = np.abs(img - np.roll(img, 1, axis=1)).mean(axis=0)
    return np.roll(img, -int(np.argmin(step)), axis=1)


def bent():
    """Wood grain: level lines that meander together, some dying out."""
    rng = np.random.default_rng(41)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    phase = 7 * yy / N + 1.6 * noise(rng, 3, xx, yy) + 0.6 * noise(rng, 6, xx, yy)
    return rescale(np.cos(2 * np.pi * phase) * (0.55 + 0.45 * noise(rng, 4, xx, yy)))


def sink():
    """Slumped terraces: five broad flat steps with soft wandering edges."""
    rng = np.random.default_rng(43)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    x = xx + 44 * (noise(rng, 4, xx, yy) - 0.5) + 14 * (noise(rng, 9, xx, yy) - 0.5)
    y = yy + 44 * (noise(rng, 4, xx, yy) - 0.5) + 14 * (noise(rng, 9, xx, yy) - 0.5)
    v = noise(rng, 5, x, y, down=3)
    step = np.searchsorted(np.percentile(v, (14, 40, 65, 85)), v)
    return quiet_edge(np.array([25.0, 90.0, 150.0, 185.0, 230.0])[step])


def slow():
    """Hanging drips: wide heads tapering to points below."""
    rng = np.random.default_rng(47)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    img = 0.22 * noise(rng, 5, xx, yy, down=3)

    def drip(x, y, width, length, bright):
        cap = 0.4 * width
        # rows measured from the head, the cap above it, wrapped
        dy = (yy - y + cap) % N - cap
        t = np.clip(dy / length, 0, 1)
        sway = np.sin(2 * np.pi * (t * rng.uniform(0.6, 1.4) + rng.random()))
        dx = (xx - x - 6 * sway + N / 2) % N - N / 2
        half = np.maximum(width / 2 * (1 - t) ** 0.7, 0.5)
        side = np.hypot(dx / half, np.minimum(dy, 0) / cap)
        v = bright * (1 - 0.6 * t) * (1 - 0.45 * side ** 2)
        np.maximum(img, np.where((side <= 1) & (dy <= length), v, 0), out=img)

    heads = []
    while len(heads) < 26:
        # the farthest of a few candidates, so the heads spread without lining up
        cand = rng.uniform(0, N, (8, 2))
        far = [min((np.hypot(*((c - q + N / 2) % N - N / 2)) for q in heads), default=0)
               for c in cand]
        heads.append(cand[int(np.argmax(far))])
    for x, y in heads:
        width, length = rng.uniform(32, 60), rng.uniform(80, 200)
        bright = rng.uniform(0.7, 1)
        drip(x, y, width, length, bright)
        if rng.random() < 0.25:
            side = rng.choice((-1, 1))
            drip(x + side * 0.65 * width, y + rng.uniform(10, 40), 24, 0.6 * length,
                 0.85 * bright)
    return rescale(img)


def rain():
    """Thin upright strokes of unequal length in clumps, bare lanes between."""
    rng = np.random.default_rng(53)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    img = np.zeros((N, N))
    x = 0
    while x < N:
        w = int(rng.integers(5, 15))
        if N - x - w < 5:
            w = N - x
        if rng.random() < 0.18:
            img[:, x:x + w] = rng.uniform(0, 40)
        else:
            col = np.full(N, rng.uniform(40, 65))
            for _ in range(int(rng.integers(1, 3))):
                length = int(rng.integers(60, 201))
                along = np.sin(np.pi * np.arange(length) / (length - 1))
                rows = (int(rng.integers(N)) + np.arange(length)) % N
                stroke = 70 + (rng.uniform(150, 255) - 70) * along
                col[rows] = np.maximum(col[rows], stroke)
            across = np.linspace(-1, 1, w)
            img[:, x:x + w] = col[:, None] * (1 - 0.35 * across ** 2)
        x += w
    return quiet_edge(rescale(img * (0.6 + 0.8 * noise(rng, 3, xx, yy, down=1))))


def bolt():
    """Forking veins: bright trunks, greyer twigs."""
    rng = np.random.default_rng(59)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    img = np.full((N, N), -10.0)

    def walk(p, heading, steps, order, forks):
        at = set(rng.choice(np.arange(steps // 5, steps), forks, replace=False))
        turn = heading
        for i in range(steps):
            turn += rng.normal(0, 0.16) + 0.04 * (heading - turn)
            p = p + 2 * np.array((np.cos(turn), np.sin(turn)))
            dx = (xx - p[0] + N / 2) % N - N / 2
            dy = (yy - p[1] + N / 2) % N - N / 2
            near = 1 - 0.14 * order - np.hypot(dx, dy) / (34 - 8 * order)
            np.maximum(img, near, out=img)
            if i in at:
                side = rng.choice((-1, 1))
                walk(p, turn + side * rng.uniform(0.6, 1.2), int(steps * 0.45),
                     order + 1, int(order == 0))

    for k in range(5):
        start = np.array(((k + rng.random()) * N / 5, rng.uniform(0, N)))
        walk(start, rng.uniform(0, 2 * np.pi), int(rng.integers(55, 80)), 0,
             int(rng.integers(2, 4)))
    return rescale(img, (0, 0.2, 0.5, 0.95, 1), (0, 75, 132, 185, 255))


def motes():
    """Packed specks in clusters."""
    rng = np.random.default_rng(61)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    thick = noise(rng, 3, xx, yy)
    thick = (thick - thick.min()) / (thick.max() - thick.min())
    seeds = []
    for _ in range(20000):
        if len(seeds) == 260:
            break
        p = rng.uniform(0, N, 2)
        gap = rng.uniform(9, 22)
        if rng.random() > 0.15 + 0.85 * thick[int(p[1]), int(p[0])]:
            continue
        if all(np.hypot(*((p - q + N / 2) % N - N / 2)) >= gap for q in seeds):
            seeds.append(p)
    near = np.full((N, N), np.inf)
    img = np.zeros((N, N))
    for x, y in seeds:
        d = np.hypot((xx - x + N / 2) % N - N / 2, (yy - y + N / 2) % N - N / 2)
        r = rng.uniform(8, 16)
        img = np.where(d < near, np.clip(1 - d / r, 0, 1), img)
        near = np.minimum(near, d)
    return rescale(img)


def wrap(d):
    """An offset on the tile taken the short way round."""
    return (d + N / 2) % N - N / 2


def warped(rng, xx, yy, amp):
    """The pixel grid pushed up to `amp` px each way by soft noise."""
    x = xx + 2 * amp * (noise(rng, 6, xx, yy) - 0.5)
    y = yy + 2 * amp * (noise(rng, 6, xx, yy) - 0.5)
    return x, y


def spaced(rng, count, gap):
    """`count` wrapped points no two closer than `gap`."""
    pts = []
    while len(pts) < count:
        p = rng.uniform(0, N, 2)
        if all(np.hypot(*wrap(p - q)) >= gap for q in pts):
            pts.append(p)
    return np.array(pts)


def bugs():
    """Clots: a few dense heaps of small bumps, bare ground between."""
    rng = np.random.default_rng(67)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    img = np.zeros((N, N))
    for parent in spaced(rng, int(rng.integers(7, 10)), 70):
        sigma = rng.uniform(14, 18)
        for _ in range(int(rng.integers(30, 51))):
            off = rng.normal(0, sigma, 2)
            x, y = parent + off
            d = np.hypot(wrap(xx - x), wrap(yy - y))
            height = max(1 - np.hypot(*off) / (3.5 * sigma), 0.25)
            np.maximum(img, height * (1 - d / rng.uniform(5, 11)), out=img)
    return rescale(img + 0.2 * noise(rng, 3, xx, yy))


def copy():
    """Level slivers with pointed ends, staggered, like light on rippled water."""
    rng = np.random.default_rng(71)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    img = np.zeros((N, N))
    for _ in range(160):
        x, y = rng.uniform(0, N, 2)
        a, b, peak = rng.uniform(30, 90), rng.uniform(3, 9), rng.uniform(0.35, 1)
        lens = 1 - (wrap(xx - x) / a) ** 2 - (wrap(yy - y) / b) ** 2
        np.maximum(img, peak * lens, out=img)
    return quiet_edge(rescale(img * (0.6 + 0.4 * noise(rng, 3, xx, yy))))


def leaks():
    """Worm tracks: channels of even width that turn and end."""
    rng = np.random.default_rng(73)
    freq = np.fft.fftfreq(N, 1 / N)
    ring = np.hypot(*np.meshgrid(freq, freq))
    band = (ring >= N / 26) & (ring <= N / 22)
    return rescale(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * band).real)


def glass_points(rng):
    """Glass's impact points; its gate draws them again."""
    return spaced(rng, int(rng.integers(5, 7)), 80)


def glass():
    """Shell fracture: nested ridges round impact points, broken into sectors."""
    rng = np.random.default_rng(79)
    pts = glass_points(rng)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    x, y = warped(rng, xx, yy, 6)
    d = np.array([np.hypot(wrap(x - px), wrap(y - py)) for px, py in pts])
    near = d.argmin(axis=0)
    img = np.zeros((N, N))
    for i, (px, py) in enumerate(pts):
        period = rng.uniform(10, 22)
        count = int(rng.integers(5, 10))
        cuts = (np.arange(count) + rng.uniform(-0.3, 0.3, count)) / count
        turn = (np.arctan2(wrap(y - py), wrap(x - px)) / (2 * np.pi) + rng.random()) % 1
        sector = np.searchsorted(cuts, turn) % count
        height, phase = rng.permutation(np.linspace(0.45, 1, count)), rng.random(count)
        ridge = height[sector] * (0.15 + 0.85 * ((d[i] / period + phase[sector]) % 1))
        img = np.where(near == i, ridge, img)
    return rescale(img)


def farblast():
    """Spatter: an even mid-grey body, many bright flecks, fewer dark pits."""
    rng = np.random.default_rng(83)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    base = 0.6 * noise(rng, N // 3, xx, yy) + 0.4 * noise(rng, N // 6, xx, yy)
    img = np.interp(base, (base.min(), base.max()), (70, 170))
    x, y = warped(rng, xx, yy, 6)

    def fleck(p, radius, value):
        img[np.hypot(wrap(x - p[0]), wrap(y - p[1])) <= radius] = value

    for p in spaced(rng, 90, 14):
        fleck(p, rng.uniform(3, 10), rng.uniform(0, 30))
    for p in spaced(rng, 260, 10):
        fleck(p, 2 + 6 * rng.random() ** 3, rng.uniform(235, 255))
    return img


def chain():
    """Splinters: straight tapered needles at every angle."""
    rng = np.random.default_rng(89)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    img = 0.2 * noise(rng, 12, xx, yy)
    for p in spaced(rng, 70, 18):
        angle = rng.uniform(0, 2 * np.pi)
        length, width = rng.uniform(50, 140), rng.uniform(9, 20)
        ux, uy = np.cos(angle), np.sin(angle)
        # measured from the needle's middle, so the wrap falls clear of it
        dx = wrap(xx - p[0] - ux * length / 2)
        dy = wrap(yy - p[1] - uy * length / 2)
        t = (dx * ux + dy * uy) / length + 0.5
        half = np.maximum(width / 2 * (1 - t), 0.5)
        side = np.abs(dy * ux - dx * uy) / half
        v = rng.uniform(0.7, 1) * (1 - 0.5 * t) * (1 - 0.6 * side ** 2)
        np.maximum(img, np.where((t >= 0) & (t <= 1) & (side <= 1), v, 0), out=img)
    return rescale(img)


def swell():
    """Blisters: fat lumpy domes with thin low valleys."""
    rng = np.random.default_rng(97)
    seeds = spaced(rng, int(rng.integers(14, 19)), 48)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    x, y = warped(rng, xx, yy, 18)
    img = np.zeros((N, N))
    heights = rng.permutation(np.linspace(55, 245, len(seeds)))
    for i, (seed, h) in enumerate(zip(seeds, heights)):
        gap = min(np.hypot(*wrap(seed - q)) for j, q in enumerate(seeds) if j != i)
        rad = 0.62 * gap
        for _ in range(int(rng.integers(2, 4))):
            px, py = seed + rng.uniform(-0.35, 0.35, 2) * rad
            d = np.hypot(wrap(x - px), wrap(y - py))
            np.maximum(img, h * (1 - (d / rad) ** 2), out=img)
    # a fine grain, or the domes' gentle tops quantise into flat plates
    return rescale(img + 48 * noise(rng, 48, xx, yy))


def quantise(img, levels):
    step = 255 / (levels - 1)
    return np.round(np.round(img / step) * step).astype(np.uint8)


def write(name, img):
    path = OUT / f"{name}.png"
    for levels in (LEVELS, 16):
        arr = quantise(img, levels)
        Image.fromarray(arr).save(path, optimize=True)
        if path.stat().st_size <= MAX_BYTES:
            break
    return path, arr


def run_width(a):
    """Mean length of the level runs over 160, wrapped."""
    on = a > 160
    return on.sum() / (on & ~np.roll(on, 1, 1)).sum()


def thinness(a):
    """Share of the pixels over 200 that a 5 px erosion takes away."""
    low = a.copy()
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            low = np.minimum(low, np.roll(a, (dy, dx), (0, 1)))
    return 1 - (low > 200).sum() / (a > 200).sum()


def grain(a):
    """Correlation at a 4 px shift less that at 24 px, mean of both axes."""
    def corr(s, axis):
        return np.corrcoef(a.ravel(), np.roll(a, s, axis).ravel())[0, 1]
    return np.mean([corr(4, axis) - corr(24, axis) for axis in (0, 1)])


def streakiness(a):
    # axis 1 is across columns (horizontal neighbours), axis 0 across rows
    return np.abs(np.diff(a, axis=0)).mean() / np.abs(np.diff(a, axis=1)).mean()


def flatness(a):
    return np.mean((a == np.roll(a, 1, 0)) & (a == np.roll(a, -1, 0))
                   & (a == np.roll(a, 1, 1)) & (a == np.roll(a, -1, 1)))


def width_over_rain(a):
    return run_width(a) / run_width(quantise(rain(), LEVELS).astype(float))


def neighbourhood(a, reach, pick):
    """`pick` (np.minimum or np.maximum) over the square `reach` px each way, wrapped."""
    out = a
    for axis in (0, 1):
        line = out
        for step in range(-reach, reach + 1):
            out = pick(out, np.roll(line, step, axis))
    return out


def parts(mask):
    """The pixels of each 8-connected part of a mask, wrapped."""
    left = set(zip(*np.nonzero(mask)))
    found = []
    while left:
        part = [left.pop()]
        for y, x in part:
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    q = ((y + dy) % N, (x + dx) % N)
                    if q in left:
                        left.remove(q)
                        part.append(q)
        found.append(part)
    return found


def clumping(a):
    """Variance over mean of the local maxima counted in cells of 32 px."""
    top = (a == neighbourhood(a, 1, np.maximum)) & (a - neighbourhood(a, 2, np.minimum) > 20)
    counts = np.zeros((8, 8))
    for part in parts(top):
        y, x = min(part)
        counts[y // 32, x // 32] += 1
    return counts.var() / counts.mean()


def channel(a):
    """Correlation at a 12 px lag, mean of both axes."""
    return np.mean([np.corrcoef(a.ravel(), np.roll(a, 12, axis).ravel())[0, 1]
                    for axis in (0, 1)])


def ridge_skew(a):
    """Skewness of the difference taken outward from the nearest of glass's points."""
    pts = glass_points(np.random.default_rng(79))
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    dx = np.array([wrap(xx - px) for px, _ in pts])
    dy = np.array([wrap(yy - py) for _, py in pts])
    near = np.hypot(dx, dy).argmin(axis=0)[None]
    dx = np.take_along_axis(dx, near, 0)[0]
    dy = np.take_along_axis(dy, near, 0)[0]
    step = (np.roll(a, -1, 1) - a) * dx + (np.roll(a, -1, 0) - a) * dy
    step /= np.maximum(np.hypot(dx, dy), 1)
    step -= step.mean()
    return (step ** 3).mean() / step.std() ** 3


def flecks(a):
    return sum(len(part) <= 60 for part in parts(a > 192))


def coherence(a):
    """Mean structure-tensor coherence over blocks of 16 px."""
    gy = (np.roll(a, -1, 0) - np.roll(a, 1, 0)) / 2
    gx = (np.roll(a, -1, 1) - np.roll(a, 1, 1)) / 2
    xx, yy, xy = (g.reshape(N // 16, 16, N // 16, 16).sum(axis=(1, 3))
                  for g in (gx * gx, gy * gy, gx * gy))
    return np.mean(np.hypot(xx - yy, 2 * xy) / np.maximum(xx + yy, 1e-9))


def dome_core(a):
    """Share of the area over 128 that a 6 px erosion leaves."""
    low = a
    for dy in range(-6, 7):
        for dx in range(-6, 7):
            if dy * dy + dx * dx <= 36:
                low = np.minimum(low, np.roll(a, (dy, dx), (0, 1)))
    return (low > 128).sum() / (a > 128).sum()


# each pattern's own gates: (name of the number, how to measure it, low, high)
OWN = {
    "static": [("streak", streakiness, 3, np.inf)],
    "blocks": [("flat", flatness, 0.55, 1)],
    "smoke": [("streak", streakiness, 0.7, 1.4)],
    "bent": [("streak", streakiness, 2, 6), ("flat", flatness, 0, 0.2)],
    "sink": [("flat", flatness, 0.80, 1), ("levels", lambda a: len(np.unique(a)), 5, 5)],
    "slow": [("streak", streakiness, 0, 0.6), ("width/rain", width_over_rain, 2, np.inf)],
    "rain": [("streak", streakiness, 0, 0.25)],
    "bolt": [("thin", thinness, 0.9, 1)],
    "motes": [("grain", grain, 0.4, np.inf)],
    "bugs": [("clumping", clumping, 3, np.inf)],
    "copy": [("streak", streakiness, 4, 12)],
    "leaks": [("lag12", channel, -1, -0.25)],
    "glass": [("skew", lambda a: abs(ridge_skew(a)), 1, np.inf)],
    "farblast": [("flecks", flecks, 150, np.inf), ("streak", streakiness, 0.8, 1.25)],
    "chain": [("coherence", coherence, 0.45, 1), ("streak", streakiness, 0.8, 1.25)],
    "swell": [("core", dome_core, 0.35, 1), ("flat", flatness, 0, 0.2)],
}


def check(name, path, arr):
    a = arr.astype(float)
    size = path.stat().st_size
    hi, mid, top = (a > 128).mean(), (a > 64).mean(), (a > 192).mean()
    # axis 1 is across columns (horizontal neighbours), axis 0 across rows
    across = np.abs(np.diff(a, axis=1)).mean()
    down = np.abs(np.diff(a, axis=0)).mean()
    seam_x = np.abs(a[:, -1] - a[:, 0]).mean() / across
    seam_y = np.abs(a[-1] - a[0]).mean() / down
    streak, flat = streakiness(a), flatness(a)
    fails = []
    if size > MAX_BYTES:
        fails.append("size")
    if not 0.35 <= hi <= 0.65 or mid < 0.70 or top > 0.30:
        fails.append("histogram")
    if seam_x > 1.5 or seam_y > 1.5:
        fails.append("seam")
    extra = ""
    for label, measure, low, high in OWN[name]:
        value = measure(a)
        if not low <= value <= high:
            fails.append(label)
        if label not in ("streak", "flat"):
            extra += f", {label} {value:.3g}"
    print(f"{name}: {size} bytes, >128 {hi:.3f}, >64 {mid:.3f}, >192 {top:.3f}, "
          f"seam x {seam_x:.2f} y {seam_y:.2f}, streak {streak:.2f}, flat {flat:.3f}{extra}: "
          f"{'FAIL ' + ', '.join(fails) if fails else 'ok'}")
    return not fails


MAKERS = (
    static, blocks, smoke,
    bent, sink, slow, rain, bolt, motes,
    bugs, copy, leaks, glass, farblast, chain, swell,
)


def sheet(path, names, tiles):
    """Every tile with its name under it, four a row."""
    side, gap, label = 2 * N, 16, 16
    rows = (len(tiles) + 3) // 4
    page = Image.new("L", (4 * side + 3 * gap, rows * (side + label + gap) - gap), 255)
    draw = ImageDraw.Draw(page)
    font = ImageFont.load_default()
    for i, (name, tile) in enumerate(zip(names, tiles)):
        x, y = i % 4 * (side + gap), i // 4 * (side + label + gap)
        page.paste(Image.fromarray(tile), (x, y))
        draw.text((x + 2, y + side + 2), name, fill=0, font=font)
    path.parent.mkdir(parents=True, exist_ok=True)
    page.save(path)


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--sheet", type=Path)
    args = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    ok = True
    tiles = []
    for make in MAKERS:
        path, arr = write(make.__name__, make())
        ok &= check(make.__name__, path, arr)
        tiles.append(np.tile(arr, (2, 2)))
    if args.sheet:
        sheet(args.sheet, [make.__name__ for make in MAKERS], tiles)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
