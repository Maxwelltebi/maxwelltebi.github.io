"""Paint the hero's front layer: a dark clifftop in silhouette, a leaning pole, grass, and a figure on the ledge
with a laptop, rim-lit by the moon and warmed by the screen. 1536 x 1024 RGBA, transparent above the land.

Original procedural painting for the devfolio hero. Usage: python paint_cliff.py OUT_DIR
Prints the scene geometry (LAND, LAPTOP, WIRES) for src/components/hero/scene.ts.
"""
import sys
import json
import numpy as np
import cv2
from scipy.interpolate import PchipInterpolator

W, H = 1536, 1024
SS = 3  # supersampling for clean antialiased edges
MOON = np.array([822.0, 150.0])
SCREEN = np.array([716.0, 674.0])  # the laptop screen's lit face
rng = np.random.default_rng(784)


def fbm1(n, base, octaves, seed):
    r = np.random.default_rng(seed)
    out = np.zeros(n)
    amp, tot, size = 1.0, 0.0, base
    for _ in range(octaves):
        g = r.random(int(n / size) + 4)
        out += amp * np.interp(np.arange(n) / size, np.arange(len(g)), g)
        tot += amp
        amp *= 0.5
        size /= 2
    return out / tot


def fbm2(h, w, base, octaves, seed):
    r = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp, tot, size = 1.0, 0.0, base
    for _ in range(octaves):
        gh, gw = int(h / size) + 3, int(w / size) + 3
        g = r.random((gh, gw)).astype(np.float32)
        out += amp * cv2.resize(g, (int(gw * size), int(gh * size)), interpolation=cv2.INTER_CUBIC)[:h, :w]
        tot += amp
        amp *= 0.5
        size /= 2
    return np.clip(out / tot, 0, 1)


def P(pts):
    """Final-pixel points -> supersampled int32 polygon."""
    return (np.asarray(pts, np.float64) * SS).round().astype(np.int32).reshape(-1, 1, 2)


def poly(m, pts):
    cv2.fillPoly(m, [P(pts)], 255, cv2.LINE_AA)


def ell(m, c, ax, ang=0):
    cv2.ellipse(m, (int(c[0] * SS), int(c[1] * SS)), (int(ax[0] * SS), int(ax[1] * SS)), ang, 0, 360, 255, -1, cv2.LINE_AA)


def limb(m, a, b, wa, wb):
    """A tapered capsule from a (width wa) to b (width wb)."""
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    n = np.array([-d[1], d[0]]) / (np.hypot(*d) + 1e-9)
    poly(m, [a + n * wa / 2, b + n * wb / 2, b - n * wb / 2, a - n * wa / 2])
    ell(m, a, (wa / 2, wa / 2))
    ell(m, b, (wb / 2, wb / 2))


# ---------------------------------------------------------------- land
ctrl = np.array(
    [
        (-30, 598), (110, 579), (230, 548), (330, 514), (410, 499), (470, 501), (525, 522), (572, 580),
        (612, 676), (650, 734), (720, 742), (800, 738), (880, 727), (955, 712), (1020, 701), (1068, 706),
        (1102, 738), (1134, 806), (1162, 884), (1188, 962), (1206, 1040),
    ],
    float,
)
xs = np.arange(-40, W + 40)
prof = PchipInterpolator(ctrl[:, 0], ctrl[:, 1], extrapolate=True)(xs)
prof += (fbm1(len(xs), 70, 5, 3) - 0.5) * 9
prof[xs > 1206] = 4000  # nothing past the cliff's foot

hs, ws = H * SS, W * SS
land = np.zeros((hs, ws), np.uint8)
top = [(x, y) for x, y in zip(xs, prof) if y < 3000]
poly(land, top + [(1206, H + 10), (-40, H + 10)])

# rocks
for c, ax, ang in [((980, 702), (24, 15), -8), ((1036, 700), (30, 19), 6), ((196, 556), (26, 15), -10),
                   ((84, 584), (17, 10), 0), ((1095, 740), (16, 12), 20)]:
    r = rng.random()
    pts = []
    for t in np.linspace(0, 2 * np.pi, 22, endpoint=False):
        k = 0.82 + 0.3 * rng.random()
        pts.append((c[0] + np.cos(t) * ax[0] * k, c[1] + np.sin(t) * ax[1] * k * (0.75 if np.sin(t) < 0 else 1)))
    a = np.deg2rad(ang)
    rot = [(c[0] + (x - c[0]) * np.cos(a) - (y - c[1]) * np.sin(a), c[1] + (x - c[0]) * np.sin(a) + (y - c[1]) * np.cos(a)) for x, y in pts]
    poly(land, rot)

# the pole, leaning a little, with a crossbar and two insulators
base, tip = np.array([459.0, 503.0]), np.array([447.0, 338.0])
limb(land, base, tip, 11, 8)
limb(land, (406, 361), (484, 345), 6, 6)        # upper crossbar
limb(land, (420, 384), (474, 373), 5, 5)        # lower crossbar
limb(land, (461, 392), (461, 414), 14, 14)      # transformer drum
limb(land, (453, 395), (461, 395), 3, 3)
INS = [(418, 357), (472, 346), (430, 380), (466, 372)]
for x, y in INS:
    limb(land, (x, y), (x, y - 8), 5.5, 4.5)
for t in np.linspace(0.08, 0.5, 5):  # climbing pegs
    p = base + (tip - base) * t
    side = 1 if int(t * 20) % 2 else -1
    limb(land, p, p + np.array([side * 9, -1]), 2.4, 2.4)
INS = INS[:2]
WIRE_TOPS = [(x, y - 9) for x, y in INS]

# grass along the ridge, swaying right in the wind
def grass(m, x0, x1, density, hmin, hmax, seed, skip=None):
    r = np.random.default_rng(seed)
    patch = fbm1(W + 80, 40, 4, seed)
    for x in np.arange(x0, x1, 1.0 / density):
        if skip and skip[0] < x < skip[1]:
            continue
        y = np.interp(x, xs, prof)
        if y > 2000:
            continue
        p = patch[int(x) + 40]
        h = hmin + (hmax - hmin) * (p**1.6) * (0.4 + 0.6 * r.random())
        lean = 0.25 + 0.55 * r.random() + 0.25 * p
        pts = []
        for s in np.linspace(0, 1, 6):
            pts.append((x + lean * h * s**1.8, y + 3 - h * s))
        pts = np.array(pts)
        for k in range(len(pts) - 1):
            wdt = max(1, int(round((1.7 - 1.3 * k / 5) * SS / 1.5)))
            cv2.line(m, tuple((pts[k] * SS).astype(int)), tuple((pts[k + 1] * SS).astype(int)), 255, wdt, cv2.LINE_AA)


grass(land, -30, 1104, 1.3, 3, 30, 41, skip=(560, 735))
grass(land, 560, 735, 0.6, 2, 9, 42)

# ---------------------------------------------------------------- the figure, facing the cloud sea
fig = np.zeros_like(land)
ell(fig, (601, 728), (29, 14))                                        # seat
poly(fig, [(581, 650), (618, 640), (640, 662), (647, 704), (637, 735), (572, 739), (566, 702), (570, 666)])  # torso
ell(fig, (617, 618), (18, 19), 10)                                    # hood
poly(fig, [(600, 622), (630, 628), (628, 648), (588, 656)])           # hood to shoulders
ell(fig, (628, 622), (12, 14), 8)                                     # face
ell(fig, (639, 624), (3, 3.5))                                        # nose
limb(fig, (622, 657), (652, 694), 17, 14)                             # upper arm
limb(fig, (652, 694), (694, 699), 14, 11)                             # forearm
ell(fig, (698, 698), (7, 5.5))                                        # hand
limb(fig, (606, 724), (688, 705), 28, 22)                             # thigh
limb(fig, (688, 705), (708, 738), 20, 15)                             # shin
ell(fig, (717, 742), (14, 5.5))                                       # shoe
# laptop: base on the thighs, screen raised at the far end and facing the face
limb(fig, (650, 705), (720, 699), 4.5, 4.5)
limb(fig, (719, 700), (729, 652), 4.5, 4)
# bag and a mug beside them
poly(fig, [(532, 742), (530, 712), (538, 700), (562, 700), (568, 712), (566, 742)])
limb(fig, (540, 701), (556, 698), 3, 3)
poly(fig, [(752, 744), (751, 731), (763, 731), (762, 744)])
cv2.ellipse(fig, (int(765.5 * SS), int(737 * SS)), (int(4 * SS), int(4 * SS)), 0, -90, 90, 255, int(1.6 * SS), cv2.LINE_AA)

# small grass in front of the legs, for depth
front = np.zeros_like(land)
grass(front, 560, 760, 0.9, 2, 11, 43)

# ---------------------------------------------------------------- down-sample to final size
def down(m):
    return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


A_land, A_fig, A_front = down(land), down(fig), down(front)
A = np.clip(np.maximum(np.maximum(A_land, A_fig), A_front), 0, 1)

# ---------------------------------------------------------------- shading
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
tex = fbm2(H, W, 60, 5, 7)
rgb = np.zeros((H, W, 3), np.float32)
land_col = np.array([9, 12, 24], np.float32)
fig_col = np.array([13, 14, 24], np.float32)
rgb[:] = land_col * (0.8 + 0.4 * tex)[..., None]
# rock face below the edge: faint vertical strata, catching a little sky light
strata = fbm2(H, W, 14, 3, 8)
face = np.clip((xx - 1040) / 60, 0, 1) * np.clip((yy - 700) / 80, 0, 1)
rgb += (face * (strata - 0.4) * 14)[..., None] * np.array([0.7, 0.8, 1.2], np.float32)
fm = np.clip(A_fig + A_front * 0, 0, 1)
rgb = rgb * (1 - fm[..., None]) + fig_col * fm[..., None]

# outward normals from the silhouette, and depth inside it
blur = cv2.GaussianBlur(A, (0, 0), 2.2)
gy, gx = np.gradient(blur)
gn = np.hypot(gx, gy) + 1e-6
nx, ny = -gx / gn, -gy / gn
inside = cv2.distanceTransform((A > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32)

# moon rim: thin cool light on edges facing the moon
lx, ly = MOON[0] - xx, MOON[1] - yy
ll = np.hypot(lx, ly) + 1e-3
moon_ndl = np.clip((nx * lx + ny * ly) / ll, 0, 1) ** 1.6
moon_rim = moon_ndl * np.exp(-inside / 1.8) * (0.45 + 0.4 * tex)
rgb += moon_rim[..., None] * np.array([96, 118, 170], np.float32)
# a broad moonlit sheen on slopes facing the moon, and a little more light near the ridge, so the hill has form
sheen = np.clip((nx * lx + ny * ly) / ll, 0, 1) * np.exp(-inside / 16) * (0.6 + 0.4 * tex)
rgb += (sheen * (1 - fm))[..., None] * np.array([26, 32, 52], np.float32)
rgb += (np.exp(-inside / 70) * (1 - fm))[..., None] * np.array([5, 7, 13], np.float32)

# laptop: warm rim on edges facing the screen, falling off with distance, plus a soft fill
sx, sy = SCREEN[0] - xx, SCREEN[1] - yy
sd = np.hypot(sx, sy) + 1e-3
s_ndl = np.clip((nx * sx + ny * sy) / sd, 0, 1)
fall = 1 / (1 + (sd / 46) ** 2)
warm_rim = s_ndl**1.4 * np.exp(-inside / 2.4) * fall * 1.5
fill = np.exp(-sd / 26) * 0.35 * np.exp(-inside / 7)
warm = np.array([255, 178, 104], np.float32)
rgb += (warm_rim + fill)[..., None] * warm
# the screen's lit face, seen nearly edge-on: a hot thin line
scr = np.zeros((H * SS, W * SS), np.uint8)
cv2.line(scr, (int(717.2 * SS), int(698 * SS)), (int(726.8 * SS), int(654 * SS)), 255, int(1.6 * SS), cv2.LINE_AA)
scr = down(scr)
rgb = rgb * (1 - scr[..., None]) + np.array([255, 236, 200], np.float32) * scr[..., None]
A = np.maximum(A, scr)

rgb = np.clip(rgb + rng.normal(0, 0.8, rgb.shape), 0, 255)
out = np.dstack([rgb, A * 255]).round().astype(np.uint8)
cv2.imwrite(f"{sys.argv[1]}/cliff.png", cv2.cvtColor(out, cv2.COLOR_RGBA2BGRA))

# ---------------------------------------------------------------- geometry for scene.ts
cols = 48
cw = W // cols
LAND = []
for i in range(cols):
    blk = A[:, i * cw:(i + 1) * cw]
    rows = np.where((blk > 0.5).any(axis=1))[0]
    LAND.append(int(rows[0]) if len(rows) else H)
print(json.dumps({"LAND": LAND, "LAPTOP": [int(SCREEN[0] - 8), int(SCREEN[1] + 4)], "WIRES": WIRE_TOPS}))
