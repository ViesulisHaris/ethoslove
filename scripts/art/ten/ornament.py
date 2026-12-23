"""
The Ornament: a Christmas tree close up at night, a gift box open below it, one glass ball.

Pictures: dark, lit (plates: the tree's lights off / on), box (cut-out: the front of the gift box, over the ball
while it lies in it), cap (cut-out: the ball's gold cap and loop), and the ball itself in two passes, body (its
own shading, in white) and gloss (what it reflects), dark and lit: the page paints the sender's words and photos
on the body and lays the gloss over them, so the ball can be turned.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = 0.045
HOOK = Vector((0.0, 0.0, 0.092))          # where the loop hangs on the twig
HANG = Vector((0.0, 0.0, 0.094 - R - 0.021))   # the ball's middle, hung
REST = Vector((0.0, -0.030, -0.092))      # the ball's middle, in its box

camera((0.0, -0.62, 0.012), (0.0, 0.0, 0.004), lens=72, focus=(0.0, -0.02, 0.0), fstop=3.2)

# ---------- the tree ----------
needles = needle_mat("needles", (0.006, 0.020, 0.011), (0.036, 0.082, 0.034))
twig = simple("twig", (0.05, 0.028, 0.014), 0.8, grain=0.4, scale=200)
tree = []
# the branch it hangs from: across the top, its tip just past the hook
b1, line = fir("hero", (-0.200, 0.030, 0.128), (0.95, -0.12, -0.10), 0.265, 5200, needles, twig, 3, droop=0.10, sub=9)
tree += b1
b2, _ = fir("hero2", (0.235, 0.045, 0.142), (-0.93, -0.16, -0.18), 0.185, 3600, needles, twig, 8, droop=0.12, sub=7)
tree += b2
rnd = random.Random(5)
for i in range(44):
    x = rnd.uniform(-0.34, 0.34)
    z = rnd.uniform(-0.12, 0.24)
    y = rnd.uniform(0.07, 0.24)
    if y < 0.13 and abs(x) < 0.075 and -0.06 < z < 0.10:
        x = 0.10 * (1 if x > 0 else -1) + x

    s = 1 if x < 0 else -1
    o, _ = fir(f"back{i}", (x - s * 0.10, y + 0.05, z + 0.03), (s * rnd.uniform(0.5, 1), -0.5, rnd.uniform(-0.55, 0.0)), rnd.uniform(0.15, 0.23), 1500, needles, twig, 20 + i, sub=6)
    tree += o
collect("tree", tree)
# the dark inside of the tree
inner = box("inner", (2.4, 0.02, 1.8), (0, 0.42, 0), simple("deep", (0.004, 0.008, 0.006), 1.0))
collect("tree", [inner])

# ---------- the lights ----------
WARM = (1.0, 0.60, 0.24)
bulbs = []
cable = simple("cable", (0.008, 0.02, 0.010), 0.5)
glow = emit("bulb", WARM, 48.0)
off = simple("bulb_off", (0.30, 0.24, 0.16), 0.15, Transmission_Weight=0.7)
spots = [(-0.150, -0.005, 0.105), (-0.072, -0.010, 0.128), (0.082, 0.0, 0.118), (0.158, 0.005, 0.085), (-0.118, 0.045, 0.020), (0.120, 0.050, 0.010),
         (-0.180, 0.030, -0.045), (0.185, 0.035, -0.060), (-0.090, 0.075, -0.085), (0.098, 0.080, -0.080), (0.045, 0.095, 0.040), (-0.045, 0.100, -0.010),
         (0.255, 0.050, 0.040), (-0.262, 0.040, 0.060), (-0.245, 0.060, -0.110), (0.262, 0.065, -0.125), (0.010, 0.120, 0.150), (-0.21, 0.08, 0.16), (0.215, 0.085, 0.165)]
rnd = random.Random(12)
for i in range(26):
    spots.append((rnd.uniform(-0.45, 0.45), rnd.uniform(0.14, 0.30), rnd.uniform(-0.20, 0.27)))
STATE_LIT = []
for i, p in enumerate(spots):
    b = ball(f"bulb{i}", 0.0030, p, off, (1, 1, 1.5), 16)
    collect("bulb", [b])
    bulbs.append(b)
    if i < 19:
        STATE_LIT.append(lamp(f"tree{i}", (p[0], p[1] - 0.006, p[2]), 0.10, WARM, 0.004))
    else:
        STATE_LIT.append(lamp(f"tree{i}", (p[0], p[1] - 0.006, p[2]), 0.05, WARM, 0.004))

# far lights past the tree's edge: the rest of the room
far = bokeh("far", 34, lambda r: (r.choice((-1, 1)) * r.uniform(0.34, 0.95), r.uniform(0.9, 1.6), r.uniform(-0.45, 0.55)), [((1.0, 0.58, 0.22), 6), ((1.0, 0.75, 0.45), 3)], (10, 18, 30), (0.003, 0.006), 4, "far")

# ---------- the box it came in ----------
kraft = paper("boxpaper", (0.20, 0.018, 0.022), rough=0.6)
inside = paper("boxin", (0.55, 0.43, 0.30))
BW, BD, BH, T = 0.106, 0.096, 0.056, 0.0024
bz = REST.z - 0.034
by = REST.y
sides = [box("b_back", (BW, T, BH), (0, by + BD / 2, bz + BH / 2 - 0.012), kraft, 0.0006), box("b_l", (T, BD, BH), (-BW / 2, by, bz + BH / 2 - 0.012), kraft, 0.0006), box("b_r", (T, BD, BH), (BW / 2, by, bz + BH / 2 - 0.012), kraft, 0.0006)]
floor_ = box("b_floor", (BW, BD, T), (0, by, bz - 0.012), inside)
collect("boxback", sides + [floor_])
front = box("b_front", (BW + T, T, BH), (0, by - BD / 2, bz + BH / 2 - 0.012), kraft, 0.0006)
rib = fabric("ribbon", (0.62, 0.44, 0.20), scale=700, sheen=0.4, rough=0.45, grain=0.1)
band = box("b_band", (0.014, T * 1.5, BH + 0.001), (0, by - BD / 2 - 0.0006, bz + BH / 2 - 0.012), rib, 0.0004)
# tissue paper: a crumpled sheet standing up round the ball, back and front apart
tis = paper("tissue", (0.80, 0.76, 0.70), rough=0.8, grain=0.2, through=0.35)


def tissue(name, a0, a1, r0, r1, h, seed, thing):
    nu, nv = 90, 14
    verts = []
    for j in range(nv):
        v = j / (nv - 1)
        for i in range(nu):
            u = i / (nu - 1)
            a = a0 + (a1 - a0) * u
            rr = r0 + (r1 - r0) * v
            q = Vector((math.cos(a) * 3.2, math.sin(a) * 3.2, v * 1.6 + seed))
            w = noise.noise(q) * 0.005 + noise.noise(q * 2.7) * 0.0045 + noise.noise(q * 6.0) * 0.0022
            top = h * (0.86 + 0.26 * noise.noise(Vector((a * 2.2, seed, 3.0))) + 0.10 * noise.noise(Vector((a * 6.0, seed, 9.0))))
            verts.append(((rr + w) * math.cos(a) * 1.10, by + (rr + w) * math.sin(a) * 0.80, bz + 0.002 + top * v + w * 0.6))
    ob = mesh(name, verts, grid(nu, nv), tis, smooth=False)
    solid(ob, 0.0002)
    collect(thing, [ob])
    return ob


tissue("t_back", 0.10, math.pi - 0.10, 0.041, 0.047, 0.062, 2.0, "boxback")
tissue("t_back2", -0.1, math.pi + 0.10, 0.043, 0.049, 0.054, 7.0, "boxback")
tissue("t_front", math.pi + 0.05, 2 * math.pi - 0.05, 0.042, 0.047, 0.044, 11.0, "boxfront")
tissue("t_front2", math.pi - 0.1, 2 * math.pi + 0.1, 0.044, 0.050, 0.038, 16.0, "boxfront")
collect("boxfront", [front, band])
# what the box stands on: a sill of dark wood, out of the light
sill = box("sill", (3.0, 0.34, 0.03), (0, 0.02, bz - 0.030), wood("sillwood", (0.016, 0.009, 0.005), (0.085, 0.044, 0.021)), 0.003)
collect("sill", [sill])

# ---------- the ball ----------
white = simple("ballwhite", (0.80, 0.80, 0.80), 0.34, 0.0, Specular_IOR_Level=0.0)
black = simple("ballgloss", (0.0, 0.0, 0.0), 0.075, 0.0, Specular_IOR_Level=0.95, Coat_Weight=1.0, Coat_Roughness=0.02)
b_body = ball("ball_body", R, HANG, white, seg=128)
b_gloss = ball("ball_gloss", R, HANG, black, seg=128)
collect("body", [b_body])
collect("gloss", [b_gloss])
gold = metal("gold", (0.80, 0.55, 0.20), (0.14, 0.32), 60)
cap = lathe("cap", [(0.0, 0.0085), (0.0030, 0.0085), (0.0078, 0.0070), (0.0088, 0.0058), (0.0088, 0.0004), (0.0094, -0.0010), (0.0084, -0.0012)], gold, 96, ripple=lambda a, k: 1.0 + (0.035 * math.sin(a * 22) if k >= 3 else 0.0))
cap.location = HANG + Vector((0, 0, R - 0.0012))
loop = tube("loop", [(0.0045 * math.cos(a), 0.0, 0.0125 + 0.0050 * math.sin(a)) for a in [i / 14 * 2 * math.pi for i in range(14)]], 0.00065, gold, closed=True)
loop.location = HANG + Vector((0, 0, R - 0.0012))
collect("cap", [cap, loop])

# ---------- light ----------
world((0.010, 0.016, 0.034), 0.7)
moon = area("moon", (-0.55, -0.55, 0.62), (0, 0, 0.02), 0.5, 3.4, (0.50, 0.64, 1.0))
key = area("key", (0.52, -0.42, 0.40), (0.0, -0.02, -0.01), 0.16, 1.5, (1.0, 0.62, 0.32))
window = area("windowrefl", (-0.30, -0.80, 0.34), (0, 0, 0.03), 0.22, 1.2, (0.66, 0.78, 1.0), 0.30)
# what the ball itself mirrors: one tall soft window up on its shoulder, never on the lettering across its middle
for l in (moon, key, window):
    l.visible_glossy = False
gn = Vector((-0.52, -0.62, 0.58)).normalized()
gl = 2 * -gn.y * gn + Vector((0, 1, 0))
soft = area("soft", tuple(HANG + gl * 0.9), tuple(HANG), 0.20, 2.2, (0.90, 0.94, 1.0), 0.34)
soft.visible_diffuse = False
setup(exposure=0.35, samples=200)

anchor("hook", tuple(HANG + Vector((0, 0, R + 0.0155))))
anchor("ball", tuple(HANG))
anchor("ballEdge", tuple(HANG + Vector((R, 0, 0))))
anchor("rest", tuple(REST))
anchor("restEdge", tuple(REST + Vector((R, 0, 0))))
anchor("rim", (0, by - BD / 2, bz + BH - 0.012))
for i, p in enumerate(spots[:19]):
    anchor(f"bulb{i}", p)

HIDE = ("body", "gloss", "cap", "boxfront")


def lights(on):
    for b in bulbs:
        b.data.materials.clear()
        b.data.materials.append(glow if on else off)
    for l in STATE_LIT:
        l.hide_render = not on
    for f in far:
        f.hide_render = not on
    key.data.energy = 1.5 if on else 0.7
    moon.data.energy = 1.8 if on else 12.0


for state, on in (("dark", False), ("lit", True)):
    lights(on)
    plate(state, hide=HIDE)
    # the box and the ball are lit as they stand, whatever the tree is doing: drawn once with it off, once on
    cutout(f"box-{state}", "boxfront", hide=("body", "gloss", "cap"))
    cutout(f"body-{state}", "body", hide=("gloss", "cap", "boxfront"))
    cutout(f"gloss-{state}", "gloss", hide=("body", "cap", "boxfront"))
    cutout(f"cap-{state}", "cap", hide=("gloss",))
