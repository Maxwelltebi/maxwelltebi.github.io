"""Paint the hero's back layer: night sky, moon, stars and a moonlit sea of clouds. 1536 x 1024, opaque.

Original procedural painting for the devfolio hero. Usage: python paint_sky.py OUT_DIR
"""
import sys
import numpy as np
import cv2

W, H = 1536, 1024
MOON = np.array([822.0, 150.0])
HORIZON = 585
rng = np.random.default_rng(20261215)


def fbm(h, w, base, octaves=5, seed=0, gain=0.5):
    """Value-noise fbm in [0,1]; base = feature size in px of the first octave."""
    r = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp, tot, size = 1.0, 0.0, base
    for _ in range(octaves):
        gh, gw = max(2, int(h / size) + 3), max(2, int(w / size) + 3)
        g = r.random((gh, gw)).astype(np.float32)
        up = cv2.resize(g, (int(gw * size), int(gh * size)), interpolation=cv2.INTER_CUBIC)
        out += amp * up[:h, :w]
        tot += amp
        amp *= gain
        size /= 2
    return np.clip(out / tot, 0, 1)


def lerp(a, b, t):
    return a + (b - a) * t[..., None]


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# ---------- sky gradient ----------
stops = [
    (0, (6, 9, 22)),
    (260, (12, 20, 44)),
    (470, (24, 37, 72)),
    (HORIZON, (46, 58, 98)),
    (H, (40, 52, 90)),
]
sky = np.zeros((H, W, 3), np.float32)
for (y0, c0), (y1, c1) in zip(stops, stops[1:]):
    m = (yy >= y0) & (yy <= y1)
    t = smooth(y0, y1, yy)
    col = lerp(np.array(c0, np.float32), np.array(c1, np.float32), t)
    sky[m] = col[m]
# faint violet-warm breath on the horizon, strongest toward the right
hz = np.exp(-((yy - HORIZON) / 70) ** 2) * (0.5 + 0.5 * xx / W)
sky += hz[..., None] * np.array([18, 8, 14], np.float32)
# soft large-scale variation so the gradient isn't flat
sky *= (0.94 + 0.12 * fbm(H, W, 420, 3, seed=3))[..., None]

# ---------- milky way: a faint diagonal band ----------
# band through the upper left, rising to the right, kept away from the moon
u = (xx * 0.42 - yy) / np.hypot(0.42, 1)
band = np.exp(-((u + 40) / 120) ** 2) * smooth(HORIZON, 380, yy)
dust = fbm(H, W, 160, 6, seed=11)
dark = fbm(H, W, 90, 5, seed=12)
mw = band * np.clip(dust * 1.5 - 0.35, 0, 1) * (1 - 0.6 * smooth(0.55, 0.8, dark))
sky += mw[..., None] * np.array([46, 50, 78], np.float32)

# ---------- moon halo ----------
d = np.hypot(xx - MOON[0], yy - MOON[1])
halo = 0.55 * np.exp(-d / 46) + 0.22 * np.exp(-d / 170) + 0.10 * np.exp(-d / 520)
sky += halo[..., None] * np.array([150, 165, 200], np.float32)

# ---------- stars ----------
def stars(img, n, ymax, seed, bright=1.0, near=None):
    r = np.random.default_rng(seed)
    pts = []
    while len(pts) < n:
        x, y = r.random() * W, r.random() * ymax
        # fewer toward the horizon and near the moon
        keep = (1 - y / ymax) ** 0.6
        if np.hypot(x - MOON[0], y - MOON[1]) < 150:
            keep *= 0.1
        if near is not None:
            keep *= near(x, y)
        if r.random() < keep:
            pts.append((x, y, r.random()))
    for x, y, m in pts:
        mag = bright * (0.1 + 0.9 * m**12)  # most faint, a few bright
        rad = 0.5 + 1.2 * m**10
        tint = np.array([255, 246, 226]) if r.random() < 0.3 else np.array([214, 226, 255])
        x0, x1 = int(max(0, x - 6)), int(min(W, x + 7))
        y0, y1 = int(max(0, y - 6)), int(min(H, y + 7))
        sx, sy = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
        g = np.exp(-(((sx - x) ** 2 + (sy - y) ** 2) / (2 * rad**2)))
        img[y0:y1, x0:x1] += (g * mag)[..., None] * tint * 0.9
        if m > 0.985:  # a few with soft cross glints
            gl = np.exp(-np.abs(sx - x) / 0.8) * np.exp(-np.abs(sy - y) / 4.5) + np.exp(
                -np.abs(sy - y) / 0.8
            ) * np.exp(-np.abs(sx - x) / 4.5)
            img[y0:y1, x0:x1] += (gl * 0.35)[..., None] * tint


stars(sky, 950, HORIZON - 40, 5)
# denser, fainter dust of stars inside the milky way band
stars(sky, 900, HORIZON - 60, 6, bright=0.45, near=lambda x, y: float(band[int(y), int(x)]) ** 1.5)

# ---------- moon disc ----------
R = 30
disc = smooth(R + 1.0, R - 1.0, d)
maria = fbm(H, W, 22, 4, seed=21)
moon_col = np.array([236, 234, 222], np.float32) * (0.86 + 0.14 * smooth(0.35, 0.65, maria))[..., None]
# a slight terminator: darker on the lower left
shade = 0.88 + 0.12 * np.clip(((xx - MOON[0]) - (yy - MOON[1])) / (2 * R) + 0.5, 0, 1)
sky = sky * (1 - disc[..., None]) + moon_col * shade[..., None] * disc[..., None]

# ---------- distant peaks through the cloud sea ----------
def peak(img, cx, top, half, seed, col, rim):
    r = np.random.default_rng(seed)
    prof = top + np.abs(xx[0] - cx) / half * (HORIZON + 40 - top)
    prof += (fbm(1, W, 18, 4, seed=seed)[0] - 0.5) * 26
    m = smooth(prof - 1, prof + 1.2, yy) * (yy < HORIZON + 60)
    # moonlit left-facing slopes (moon is to the left of these peaks)
    lit = np.clip((cx - xx) / half, 0, 1) * smooth(prof + 26, prof, yy) * 0.8
    c = lerp(np.array(col, np.float32), np.array(rim, np.float32), lit)
    img[:] = img * (1 - m[..., None]) + c * m[..., None]


peak(sky, 1380, 512, 150, 31, (30, 41, 72), (96, 112, 150))
peak(sky, 1480, 545, 120, 32, (34, 46, 80), (90, 104, 142))

# ---------- the cloud sea: billow layers from far to near ----------
def cloud_layer(img, base, r, seed, far):
    """A bank of billows: union of discs along an undulating line, filled below, lit only near its top."""
    rr = np.random.default_rng(seed)
    wave = (fbm(1, W, max(60, r * 9), 3, seed=seed + 50)[0] - 0.5) * r * 2.4
    m = (yy > base + wave[None, :] + r * 0.4).astype(np.float32)
    x = -r * 2.0
    while x < W + r * 2:
        xi = int(np.clip(x, 0, W - 1))
        rad = r * (0.5 + 0.8 * rr.random() ** 1.5)
        cy = base + wave[xi] + r * 0.3 - rad * 0.5 + rr.normal(0, r * 0.15)
        m = np.maximum(m, (np.hypot(xx - x, yy - cy) < rad).astype(np.float32))
        if rr.random() < 0.08:  # now and then a towering mound
            for k in range(1, 3):
                rk = rad * (0.8 - 0.18 * k)
                m = np.maximum(m, (np.hypot(xx - x - rr.normal(0, rad * 0.2), yy - (cy - rad * 0.7 * k)) < rk).astype(np.float32))
        x += rad * (0.7 + 0.5 * rr.random())
    soft = cv2.GaussianBlur(m, (0, 0), max(0.7, r * 0.045))
    bump = cv2.GaussianBlur(m, (0, 0), max(2.0, r * 0.3))
    gy, gx = np.gradient(bump)
    nrm = np.hypot(gx, gy) + 1e-6
    nx, ny = -gx / nrm, -gy / nrm  # outward normal
    lx, ly = MOON[0] - xx, MOON[1] - yy
    ll = np.hypot(lx, ly) + 1e-3
    ndl = np.clip(nx * lx / ll + ny * ly / ll, 0, 1)
    # distance below the surface: light only reaches the top skin of each billow
    inside = cv2.distanceTransform((m > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32)
    skin = np.exp(-inside / (r * 0.42))
    tex = fbm(H, W, max(5, r * 0.45), 4, seed=seed + 100)
    lit = (ndl**1.2 * 0.85 + 0.15) * skin * (0.78 + 0.44 * tex)
    path = np.exp(-((xx - MOON[0]) / 330) ** 2)
    lit = np.clip(lit * (0.62 + 0.6 * path), 0, 1.1)
    shadow = np.array([13, 19, 38], np.float32)
    mid = np.array([48, 62, 100], np.float32)
    high = np.array([178, 192, 222], np.float32)
    col = np.where(
        (lit < 0.5)[..., None],
        lerp(shadow, mid, lit / 0.5),
        lerp(mid, high, np.clip((lit - 0.5) / 0.6, 0, 1)),
    )
    # a little ambient so deep valleys aren't black, then atmospheric perspective
    col += (1 - skin)[..., None] * np.array([6, 9, 18], np.float32) * tex[..., None]
    haze = np.array([50, 62, 102], np.float32)
    col = lerp(col, haze, np.full((H, W), far, np.float32))
    img[:] = img * (1 - soft[..., None]) + col * soft[..., None]


layers = [
    (HORIZON + 6, 8, 0.72),
    (HORIZON + 22, 12, 0.6),
    (HORIZON + 46, 18, 0.48),
    (HORIZON + 84, 28, 0.36),
    (HORIZON + 140, 42, 0.24),
    (HORIZON + 225, 62, 0.14),
    (HORIZON + 340, 90, 0.06),
]
for i, (b, r, far) in enumerate(layers):
    cloud_layer(sky, b, r, 400 + i, far)

# low wisps of mist drifting over the sea
wisp = fbm(H, W, 140, 5, seed=77)
wisp = smooth(0.52, 0.78, wisp) * np.exp(-((yy - (HORIZON + 120)) / 120) ** 2)
sky += wisp[..., None] * np.array([40, 46, 64], np.float32) * 0.6

# ---------- finish: painterly grain, clamp, dither ----------
grain = fbm(H, W, 3, 2, seed=91) - 0.5
sky += grain[..., None] * 6
sky += rng.normal(0, 1.1, sky.shape)
sky = np.clip(sky, 0, 255).astype(np.uint8)

out = sys.argv[1]
cv2.imwrite(f"{out}/sky.png", cv2.cvtColor(sky, cv2.COLOR_RGB2BGR))
print("sky done")
