"""
The Last Piece: a table seen from straight above, one lamp, a mug, the lid of the puzzle's box.

table (plate); drawer, sleeve (cut-outs with their shadows: a little sliding box, open, and the sleeve that covers it);
the pieces themselves are cut from the sender's photo by the page.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

cam = camera((0.0, 0.0, 1.30), (0.0, 0.0, 0.0), lens=50, focus=(0, 0, 0.0), fstop=5.6)
cam.rotation_euler = (0, 0, 0)
# height of the view: 36/50*1.30 = 0.936 m; the phone sees 0.4325 m of the width
planks = []
rn = random.Random(3)
tones = [((0.030, 0.0145, 0.0070), (0.130, 0.066, 0.031)), ((0.036, 0.018, 0.0085), (0.150, 0.078, 0.037)), ((0.026, 0.0125, 0.0062), (0.115, 0.057, 0.027))]
ms = [wood(f"plank{i}", a, c, along="y", scale=4.5 + i, rough=(0.30, 0.55), coat=0.12) for i, (a, c) in enumerate(tones)]
x = -1.1
i = 0
while x < 1.1:
    w = rn.uniform(0.150, 0.190)
    p_ = box("plank", (w - 0.0022, 1.7, 0.04), (0, 0, 0), ms[i % 3], 0.0018)
    p_.location = (x + w / 2, rn.uniform(-0.2, 0.2), -0.02 + rn.uniform(-0.0004, 0.0004))
    planks.append(p_)
    x += w
    i += 1
planks.append(box("under", (3, 2, 0.02), (0, 0, -0.045), simple("dark", (0.004, 0.003, 0.002), 0.9)))
collect("table", planks)
props = []
# a mug of cocoa, top right of the phone's view
MGX, MGY = 0.178, 0.372
mug = mottled("mugm", (0.10, 0.155, 0.150), (0.150, 0.215, 0.205), scale=30, rough=(0.25, 0.4), grain=0.1, dist=0.0006, Coat_Weight=0.4)
props.append(lathe("mug", [(0.0, 0.002), (0.034, 0.002), (0.041, 0.008), (0.0435, 0.040), (0.0435, 0.086), (0.0425, 0.0885), (0.0405, 0.087), (0.0400, 0.040), (0.0, 0.030)], mug, 128))
props[-1].location = (MGX, MGY, 0)
subsurf(props[-1], 1)
props.append(tube("handle", [(MGX - 0.040, MGY - 0.012, 0.070), (MGX - 0.066, MGY - 0.024, 0.071), (MGX - 0.072, MGY - 0.026, 0.045), (MGX - 0.062, MGY - 0.021, 0.022), (MGX - 0.038, MGY - 0.011, 0.024)], 0.0062, mug, res=8))
co = mottled("cocoa", (0.075, 0.030, 0.013), (0.150, 0.066, 0.030), scale=60, rough=(0.2, 0.35), grain=0.1, dist=0.0008)
props.append(lathe("coco", [(0.0, 0.074), (0.0400, 0.0745)], co, 96))
props[-1].location = (MGX, MGY, 0)
foam = simple("foam", (0.62, 0.45, 0.28), 0.7, grain=0.6, scale=400, dist=0.001, Subsurface_Weight=0.4, Subsurface_Scale=0.004)
for k in range(5):
    a = k * 1.3
    q = 0.021 * (0.5 + 0.5 * math.sin(k * 2.2))
    props.append(ball("mm", 0.0098, (MGX + q * math.cos(a), MGY + q * math.sin(a), 0.0785), simple("marsh", (0.80, 0.74, 0.68), 0.7, Subsurface_Weight=0.5, Subsurface_Scale=0.004), (1.05, 0.9, 0.72), 28))
# the lid of the puzzle's box, face down out at the left; a pair of glasses at the right; a biscuit on a saucer
props.append(box("lidbox", (0.30, 0.38, 0.045), (-0.475, 0.13, 0.0225), mottled("kraft", (0.24, 0.155, 0.088), (0.33, 0.22, 0.13), scale=40, rough=(0.7, 0.85), grain=0.2, dist=0.0005), 0.0015, (0, 0, math.radians(9))))
wire = metal("wireg", (0.62, 0.46, 0.22), (0.2, 0.35))
GX, GY = 0.44, -0.12
for s in (-1, 1):
    ring = [(GX + s * 0.032 + 0.0245 * math.cos(a), GY + 0.0225 * math.sin(a), 0.010 + 0.004 * math.sin(a)) for a in [i / 40 * 2 * math.pi for i in range(40)]]
    props.append(tube("rimg", ring, 0.0013, wire, closed=True, res=5))
    props.append(tube("templ", [(GX + s * 0.056, GY + 0.004, 0.012), (GX + s * 0.060, GY + 0.030, 0.010), (GX + s * 0.052, GY + 0.105, 0.004), (GX + s * 0.040, GY + 0.135, 0.002)], 0.0012, wire, res=4))
props.append(tube("bridge", [(GX - 0.008, GY + 0.006, 0.012), (GX, GY + 0.010, 0.013), (GX + 0.008, GY + 0.006, 0.012)], 0.0012, wire, res=4))
por = simple("porc", (0.62, 0.58, 0.52), 0.2, Coat_Weight=0.4)
sau = lathe("saucer", [(0.0, 0.004), (0.036, 0.004), (0.052, 0.009), (0.071, 0.0165), (0.0725, 0.0165), (0.052, 0.006), (0.0, 0.001)], por, 128)
subsurf(sau, 1)
sau.location = (0.40, 0.26, 0)
props.append(sau)
bis = mottled("bisc", (0.30, 0.155, 0.058), (0.46, 0.26, 0.105), scale=60, rough=(0.75, 0.9), grain=0.5, dist=0.0016)
for (x, y, z, r_) in ((0.392, 0.262, 0.010, 0.2), (0.415, 0.246, 0.017, 1.1)):
    q = lathe("biscuit", [(0.0, 0.0), (0.0265, 0.0), (0.0285, 0.0025), (0.0275, 0.0065), (0.0, 0.0078)], bis, 90, ripple=lambda a, k: 1 + (0.030 * math.sin(a * 14) if k < 4 else 0))
    q.location = (x, y, z)
    q.rotation_euler = (0.10 * r_, 0, r_)
    props.append(q)
    for k in range(9):
        a = k * 2.4
        props.append(ball("chip", 0.0033, (x + 0.020 * math.sqrt(k / 9) * math.cos(a), y + 0.020 * math.sqrt(k / 9) * math.sin(a), z + 0.0075), simple("chip", (0.03, 0.012, 0.006), 0.35), (1.1, 0.9, 0.6), 12))
collect("table", props)

# ---------- the little sliding box ----------
kr = paper("kraftp", (0.40, 0.262, 0.150), rough=0.85, grain=0.35)
cream = paper("creamp", (0.72, 0.63, 0.47), rough=0.85, grain=0.3)
vel = fabric("velvet", (0.115, 0.010, 0.020), (0.050, 0.004, 0.009), scale=300, sheen=1.0, grain=0.3, dist=0.0006)
BX, BY, BW, BD, BH = 0.0, -0.285, 0.170, 0.108, 0.026
T_ = 0.0014
dr = [box("dfloor", (BW - 0.004, BD - 0.004, T_), (BX, BY, 0.0022), kr), box("dvel", (BW - 0.008, BD - 0.008, 0.006), (BX, BY, 0.0058), vel, 0.003)]
for s in (-1, 1):
    dr.append(box("dside", (BW - 0.004, T_, BH - 0.004), (BX, BY + s * (BD / 2 - 0.0028), BH / 2), kr, 0.0004))
    dr.append(box("dend", (T_, BD - 0.004, BH - 0.004), (BX + s * (BW / 2 - 0.0028), BY, BH / 2), kr, 0.0004))
collect("drawer", dr)
sl = [box("stop", (BW, BD, T_), (BX, BY, BH), kr, 0.0005)]
for s in (-1, 1):
    sl.append(box("sside", (BW, T_, BH), (BX, BY + s * (BD / 2), BH / 2), kr, 0.0004))
sl.append(box("label", (BW * 0.80, BD * 0.62, 0.0004), (BX, BY, BH + 0.0010), cream))
collect("sleeve", sl)

# ---------- light: one lamp over the table, up and to the left ----------
world((0.020, 0.017, 0.016), 0.6)
area("lamp", (-0.42, 0.50, 0.95), (0.02, 0.0, 0), 0.17, 19, (1.0, 0.76, 0.50), glossy=False)
area("window", (0.95, -0.55, 0.9), (0, 0, 0), 0.7, 2.2, (0.62, 0.74, 1.0), glossy=False)
setup(exposure=0.2, samples=200, vignette=0.55)
anchor("sleeve", [(BX - BW / 2, BY + BD / 2, BH), (BX + BW / 2, BY + BD / 2, BH), (BX + BW / 2, BY - BD / 2, BH), (BX - BW / 2, BY - BD / 2, BH)])
anchor("label", [(BX - BW * 0.4, BY + BD * 0.31, BH), (BX + BW * 0.4, BY + BD * 0.31, BH), (BX + BW * 0.4, BY - BD * 0.31, BH), (BX - BW * 0.4, BY - BD * 0.31, BH)])
anchor("velvet", (BX, BY, 0.009))
LR = Matrix.Rotation(math.radians(9), 3, "Z")
anchor("lid", [tuple(Vector((-0.475, 0.13, 0.045)) + LR @ Vector(q)) for q in ((-0.150, 0.190, 0), (0.150, 0.190, 0), (0.150, -0.190, 0), (-0.150, -0.190, 0))])
anchor("mug", (MGX, MGY, 0.08))
plate("table", hide=("drawer", "sleeve"))
cutout("drawer", "drawer", hide=("sleeve",), catcher=("table",))
cutout("sleeve", "sleeve", hide=("drawer",), catcher=("table",))
if "--test" in argv:
    plate("test-closed")
    plate("test-open", hide=("sleeve",))
