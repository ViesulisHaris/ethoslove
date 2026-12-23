"""
Christmas Cracker: a table by candlelight, a cracker across it.

Pictures: table (plate: the cloth, holly, candles, no cracker), whole / left / right (cut-outs with the shadow
they throw on the cloth: the cracker before it is pulled, and its two torn halves in the places they had),
crown, slip, roll (cut-outs: what falls out, lying on the cloth where the cracker was).
Args: --paper red|green|navy|gold
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

PAPER = arg("--paper", "red")
PAPERS = {
    "red": ((0.21, 0.006, 0.010), (0.31, 0.012, 0.017)),
    "green": ((0.012, 0.085, 0.045), (0.022, 0.125, 0.065)),
    "navy": ((0.012, 0.026, 0.085), (0.020, 0.042, 0.130)),
    "gold": ((0.46, 0.30, 0.10), (0.60, 0.42, 0.17)),
}[PAPER]
Z = 0.027                      # the cracker's axis above the cloth
TILT = math.radians(-13)        # it lies a little across the table
camera((0.0, -0.66, 0.50), (0.0, 0.085, 0.0), lens=47, focus=(0, -0.01, Z), fstop=2.6)

# ---------- the cloth ----------
nu, nv = 200, 150
verts = []
for j in range(nv):
    for i in range(nu):
        x = -1.0 + 2.0 * i / (nu - 1)
        y = -0.55 + 1.5 * j / (nv - 1)
        z = noise.noise(Vector((x * 2.2, y * 2.6, 0.5))) * 0.0030 + noise.noise(Vector((x * 7, y * 5, 3.5))) * 0.0008
        verts.append((x, y, z - 0.003 - 0.35 * max(0, y - 0.72)))
linen = fabric("linen", (0.055, 0.058, 0.066), (0.028, 0.030, 0.036), scale=900, sheen=0.25, grain=0.4, dist=0.0005)
cloth = subsurf(mesh("cloth", verts, grid(nu, nv), linen), 1)
collect("cloth", [cloth])

# ---------- the cracker ----------
crepe = mottled("crepe", *PAPERS, rough=(0.45, 0.62), scale=30, grain=0.0, Sheen_Weight=0.25)
N, L = crepe.node_tree.nodes, crepe.node_tree.links
bump(N, L, bsdf(N), tnoise(N, L, 520, 3, 0.6, (0.16, 1, 1)), 0.35, 0.0006)
foil = metal("foil", (0.86, 0.60, 0.24), (0.16, 0.34), 120)
core = paper("core", (0.62, 0.50, 0.36))
inner = paper("innerpaper", (0.80, 0.74, 0.64))
A, RR = 0.034, 0.0235           # half length of the barrel, its radius
NECK, END = 0.0085, 0.118


def radius(x):
    a = abs(x)
    if a < A - 0.004:
        return RR
    if a < 0.052:
        t = (a - (A - 0.004)) / (0.052 - (A - 0.004))
        return RR + (NECK - RR) * (t * t * (3 - 2 * t))
    if a < 0.056:
        return NECK
    t = (a - 0.056) / (END - 0.056)
    return NECK + (0.0265 - NECK) * math.sin(min(1, t * 1.15) * math.pi / 2) ** 0.8


def skin(name, x0, x1, torn=None, m=None, off=0.0):
    """The cracker's paper from x0 to x1. Gathered at the necks, fluted at the ends, torn where it was pulled apart."""
    seg, n = 132, 84
    verts = []
    rnd = random.Random(9)
    for i in range(n):
        for s in range(seg):
            a = 2 * math.pi * s / seg
            x = x0 + (x1 - x0) * i / (n - 1)
            if torn is not None:
                edge = 0.0045 * noise.noise(Vector((math.cos(a) * 3.1, math.sin(a) * 3.1, torn))) + 0.0022 * noise.noise(Vector((math.cos(a) * 9, math.sin(a) * 9, torn + 4)))
                w = (i / (n - 1)) if x1 == 0 else 1 - i / (n - 1)
                x += edge * max(0, w - 0.9) * 10
            r = radius(x) + off
            ax = abs(x)
            pleat = 0.0
            if ax > A - 0.002:
                k = min(1, (ax - A + 0.002) / 0.014)
                pleat = k * (0.10 * math.sin(a * 13 + 0.6 * math.sin(a * 2)) + 0.05 * math.sin(a * 23 + 1.3))
            else:
                pleat = 0.004 * math.sin(a * 5 + x * 60)
            r *= 1 + pleat
            verts.append((x, r * math.cos(a), r * math.sin(a)))
    faces = [(i * seg + s, i * seg + (s + 1) % seg, (i + 1) * seg + (s + 1) % seg, (i + 1) * seg + s) for i in range(n - 1) for s in range(seg)]
    ob = mesh(name, verts, faces, m or crepe)
    ob.data.materials.append(inner)
    solid(ob, 0.00035, -1)
    ob.modifiers["thick"].material_offset = 1
    return ob


def band(name, x, w, m=foil, off=0.0006):
    seg, n = 132, 5
    verts = []
    for i in range(n):
        for s in range(seg):
            a = 2 * math.pi * s / seg
            xx = x + w * (i / (n - 1) - 0.5)
            verts.append((xx, (radius(xx) + off) * math.cos(a), (radius(xx) + off) * math.sin(a)))
    return mesh(name, verts, [(i * seg + s, i * seg + (s + 1) % seg, (i + 1) * seg + (s + 1) % seg, (i + 1) * seg + s) for i in range(n - 1) for s in range(seg)], m)


def cord(x):
    pts = []
    for k in range(3):
        for i in range(14):
            a = i / 14 * 2 * math.pi
            pts.append((x + (k - 1) * 0.0016 + 0.0004 * math.sin(a * 2), (NECK + 0.0011) * math.cos(a), (NECK + 0.0011) * math.sin(a)))
    c = tube("cord", pts, 0.0010, foil)
    bow = []
    for s in (-1, 1):
        lp = [(x, -NECK * 0.4, NECK + 0.001), (x + 0.004 * s, -0.006, NECK + 0.007), (x + 0.013 * s, -0.012, NECK + 0.007), (x + 0.014 * s, -0.016, NECK + 0.001), (x + 0.005 * s, -0.012, NECK + 0.0015), (x, -NECK * 0.4, NECK + 0.001)]
        bow.append(tube("bow", lp, 0.0009, foil))
        bow.append(tube("tail", [(x, -NECK * 0.4, NECK + 0.001), (x + 0.003 * s, -0.012, 0.004), (x + 0.007 * s, -0.021, -0.008), (x + 0.010 * s, -0.026, -0.017)], 0.0009, foil))
    return [c] + bow


def star(at, r):
    v = [(0, 0, 0.0012)]
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5
        q = r if i % 2 == 0 else r * 0.45
        v.append((q * math.cos(a), q * math.sin(a), 0))
    ob = mesh("star", v, [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], foil, smooth=False)
    solid(ob, 0.0004)
    ob.location = at
    return ob


def place(obs, dx=0.0):
    root = link(bpy.data.objects.new("root", None))
    root.location = (0, -0.005, Z)
    root.rotation_euler = (math.radians(-6), 0, TILT)
    for o in obs:
        o.parent = root
    return root


whole = [skin("w", -END, END)] + [band("b1", -0.0262, 0.0055), band("b2", 0.0262, 0.0055), band("b3", -0.0205, 0.0018), band("b4", 0.0205, 0.0018)] + cord(-0.054) + cord(0.054)
st = star((0, -0.010, RR * 0.93), 0.0125)
st.rotation_euler = (math.radians(24), 0, 0)
whole.append(st)
place(whole)
collect("whole", whole)
L_ = [skin("l", -END, 0.0, torn=1.0), band("lb1", -0.0262, 0.0055), band("lb3", -0.0205, 0.0018)] + cord(-0.054)
tubeL = lathe("tubel", [(RR - 0.0012, -0.030), (RR - 0.0012, -0.002)], core, 64)
tubeL.rotation_euler = (0, math.radians(90), 0)
L_.append(solid(tubeL, 0.0008))
place(L_)
collect("left", L_)
R_ = [skin("r", 0.0, END, torn=6.0), band("rb1", 0.0262, 0.0055), band("rb3", 0.0205, 0.0018)] + cord(0.054)
tubeR = lathe("tuber", [(RR - 0.0012, 0.002), (RR - 0.0012, 0.030)], core, 64)
tubeR.rotation_euler = (0, math.radians(90), 0)
R_.append(solid(tubeR, 0.0008))
place(R_)
collect("right", R_)

# ---------- what falls out ----------
CROWN = {"red": (0.62, 0.42, 0.12), "green": (0.42, 0.03, 0.06), "navy": (0.62, 0.42, 0.12), "gold": (0.42, 0.03, 0.06)}[PAPER]  # yellow with red and navy, scarlet with green and gold
cm = paper("crownpaper", CROWN, rough=0.75, grain=0.25, through=0.25)
seg = 180
verts = []
for j in range(9):
    for i in range(seg + 1):
        a = 2 * math.pi * i / seg
        pt = abs(((a / (2 * math.pi) * 9) % 1) - 0.5) * 2     # nine points
        h = 0.019 + 0.019 * pt
        v = j / 8
        r = 0.046 + 0.004 * v + 0.0016 * noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, v)))
        verts.append((r * math.cos(a), r * math.sin(a) * 0.9, h * v + 0.0006))
crown = mesh("crown", verts, [(j * (seg + 1) + i, j * (seg + 1) + i + 1, (j + 1) * (seg + 1) + i + 1, (j + 1) * (seg + 1) + i) for j in range(8) for i in range(seg)], cm, smooth=False)
solid(crown, 0.0003)
crown.location = (0.004, 0.105, 0.0)
crown.rotation_euler = (math.radians(4), 0, 0.3)
collect("crown", [crown])
sm = paper("slip", (0.86, 0.80, 0.68), rough=0.85, grain=0.3)
verts = []
SW, SH = 0.172, 0.070
for j in range(14):
    for i in range(50):
        x, y = SW * (i / 49 - 0.5), SH * (j / 13 - 0.5)
        verts.append((x, y, 0.0012 + 0.0030 * (abs(x) / (SW / 2)) ** 3 + 0.0009 * math.sin(x * 60 + y * 30)))
slip = solid(mesh("slip", verts, grid(50, 14), sm), 0.0003)
slip.location = (0.0, -0.030, 0.0)
slip.rotation_euler = (0, 0, math.radians(3.5))
collect("slip", [slip])
bpy.context.view_layer.update()
anchor("slip", [tuple(slip.matrix_world @ Vector(p)) for p in ((-SW / 2, SH / 2, 0.003), (SW / 2, SH / 2, 0.003), (SW / 2, -SH / 2, 0.003), (-SW / 2, -SH / 2, 0.003))])
roll = lathe("roll", [(0.0062, -0.032), (0.0066, 0.0), (0.0062, 0.032)], sm, 48)
rolls = [solid(roll, 0.0012)]
rolls.append(lathe("rollin", [(0.0040, -0.0315), (0.0040, 0.0315)], sm, 48))
rolls.append(lathe("rollrib", [(0.0070, -0.004), (0.0073, 0.0), (0.0070, 0.004)], simple("satin", (0.45, 0.02, 0.04), 0.3, Sheen_Weight=0.5), 48))
rr_ = link(bpy.data.objects.new("rollroot", None))
rr_.location = (0.006, -0.115, 0.0072)
rr_.rotation_euler = (math.radians(90), 0, math.radians(78))
for o in rolls:
    o.parent = rr_
collect("roll", rolls)

# ---------- round it: candles, holly, a glass ----------
metal("brass")
candle((-0.105, 0.300, 0.0), 0.095, 0.024, power=2.4, tag="around")
candle((0.115, 0.400, 0.0), 0.135, 0.022, power=2.4, tag="around")
candle((-0.40, 0.36, 0.0), 0.13, 0.026, power=2.2, tag="around")
candle((0.46, 0.33, 0.0), 0.10, 0.024, power=2.2, tag="around")
nd = needle_mat()
g = []
for i, (p, d_, l_) in enumerate([((-0.36, 0.13, 0.010), (0.9, 0.35, 0.08), 0.20), ((0.40, 0.17, 0.010), (-0.95, 0.35, 0.06), 0.22), ((0.02, 0.33, 0.008), (0.95, 0.05, 0.10), 0.22), ((-0.02, 0.33, 0.008), (-0.95, 0.12, 0.10), 0.24), ((0.18, 0.36, 0.008), (0.95, -0.15, 0.10), 0.22), ((-0.20, 0.34, 0.008), (-0.95, -0.12, 0.10), 0.22), ((0.33, -0.12, 0.008), (0.8, 0.6, 0.06), 0.2), ((-0.34, -0.15, 0.008), (-0.9, 0.3, 0.06), 0.2)]):
    o, _ = fir(f"sprig{i}", p, d_, l_, 2600, nd, seed=40 + i, droop=0.05, sub=8)
    g += o
berry = simple("berry", (0.35, 0.008, 0.012), 0.22, Coat_Weight=0.6)
rnd = random.Random(3)
for (x, y) in [(-0.05, 0.315), (0.055, 0.325), (0.19, 0.325), (-0.20, 0.30), (0.38, 0.19), (-0.34, 0.15), (0.40, -0.09)]:
    for k in range(4):
        g.append(ball("berry", rnd.uniform(0.0045, 0.0062), (x + rnd.uniform(-0.012, 0.012), y + rnd.uniform(-0.012, 0.012), 0.012 + rnd.uniform(0, 0.007)), berry, seg=20))
collect("around", g)
bokeh("far", 46, lambda r: (r.uniform(-1.2, 1.2), r.uniform(1.3, 2.4), r.uniform(-0.42, 0.10)), [((1.0, 0.58, 0.22), 6), ((1.0, 0.75, 0.45), 3), ((1.0, 0.36, 0.12), 2)], (8, 14, 24), (0.004, 0.008), 9, "around")

world((0.010, 0.013, 0.024), 0.8)
area("moon", (0.5, -0.35, 0.7), (0, 0, 0), 0.45, 2.2, (0.55, 0.68, 1.0))
area("key", (-0.42, 0.28, 0.34), (0, -0.01, 0.01), 0.16, 5.2, (1.0, 0.60, 0.30))
setup(exposure=0.45, samples=200)

anchor("mid", (0, -0.005, Z))
root = whole[0].parent
bpy.context.view_layer.update()
for nm, x in (("endL", -END), ("endR", END), ("neckL", -0.054), ("neckR", 0.054)):
    anchor(nm, tuple(root.matrix_world @ Vector((x, 0, 0))))
anchor("crown", (0.004, 0.105, 0.012))
anchor("roll", (0.006, -0.115, 0.007))
LOOSE = ("whole", "left", "right", "crown", "slip", "roll")
if PAPER == "red":
    plate("table", hide=LOOSE)
for t in ("whole", "left", "right", "crown"):
    cutout(f"{t}-{PAPER}", t, hide=[o for o in LOOSE if o != t], catcher=("cloth",))
if PAPER == "red":
    for t in ("slip", "roll"):
        cutout(t, t, hide=[o for o in LOOSE if o != t], catcher=("cloth",))
if "--test" in argv:
    plate("test-whole", hide=("left", "right", "crown", "slip", "roll"))
    plate("test-out", hide=("whole", "left", "right"))
