"""
Darkroom: a bench under a red safelight, a tray of developer, two lines to hang prints on.

red, lit (plates: the safelight, and the lamp after the cord is pulled); sheet-red (cut-out: a blank sheet lying in
the tray); water-a, water-b (light: what the liquid's surface catches, on black, two ripples of it);
pegs-red, pegs-lit (cut-outs: the six pegs, over the prints); cord-red, cord-lit (cut-out).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

camera((0.0, -0.86, 0.86), (0.0, 0.045, 0.235), lens=41, focus=(0, -0.02, 0.06), fstop=3.2)
steel = metal("steel", (0.55, 0.56, 0.58), (0.24, 0.5), 20)
bench = mottled("bench", (0.055, 0.050, 0.046), (0.120, 0.108, 0.098), scale=9, rough=(0.35, 0.6), grain=0.12, dist=0.001)
collect("room", [box("bench", (4, 1.1, 0.05), (0, 0.12, -0.025), bench, 0.004)])
# tiles behind the bench, plaster above
tm, N, L = mat("tiles")
b = bsdf(N)
tc = N.new("ShaderNodeTexCoord")
mp = N.new("ShaderNodeMapping")
mp.inputs["Rotation"].default_value = (math.radians(90), 0, 0)
L.new(tc.outputs["Object"], mp.inputs["Vector"])
br = N.new("ShaderNodeTexBrick")
br.offset = 0.5
br.inputs["Scale"].default_value = 3.2
br.inputs["Brick Width"].default_value = 0.42
br.inputs["Row Height"].default_value = 0.21
br.inputs["Mortar Size"].default_value = 0.006
br.inputs["Mortar Smooth"].default_value = 0.6
br.inputs["Color1"].default_value = (0.38, 0.40, 0.38, 1)
br.inputs["Color2"].default_value = (0.30, 0.32, 0.31, 1)
br.inputs["Mortar"].default_value = (0.08, 0.08, 0.075, 1)
L.new(mp.outputs["Vector"], br.inputs["Vector"])
L.new(br.outputs["Color"], b.inputs["Base Color"])
L.new(nmap(N, L, br.outputs["Fac"], 0.16, 0.8), b.inputs["Roughness"])
inv = N.new("ShaderNodeMath")
inv.operation = "SUBTRACT"
inv.inputs[0].default_value = 1.0
L.new(br.outputs["Fac"], inv.inputs[1])
bump(N, L, b, inv.outputs[0], 0.5, 0.003)
collect("room", [box("wall", (5, 0.06, 2.4), (0, 0.70, 0.9), tm)])

# ---------- the trays ----------
enam = simple("enamel", (0.62, 0.60, 0.55), 0.22, Coat_Weight=0.5)
enr = simple("enamelr", (0.40, 0.030, 0.026), 0.24, Coat_Weight=0.5)
rim = simple("rimb", (0.02, 0.025, 0.05), 0.3)
TX, TY, TW, TD = 0.0, -0.105, 0.345, 0.385


def tray(cx, cy, w, d, m, name, h=0.052):
    """A photographer's dish: sloping sides, a rolled rim, a lip in one corner."""
    def ring(w_, d_, z, r=0.022, n=12):
        pts = []
        for (sx, sy, a0) in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for i in range(n):
                a = math.radians(a0 + 90 * i / (n - 1))
                pts.append((cx + sx * (w_ / 2 - r) + r * math.cos(a), cy + sy * (d_ / 2 - r) + r * math.sin(a), z))
        return pts
    rs = [ring(w - 0.030, d - 0.030, 0.004), ring(w - 0.024, d - 0.024, 0.006), ring(w - 0.006, d - 0.006, h - 0.004), ring(w + 0.004, d + 0.004, h), ring(w + 0.012, d + 0.012, h - 0.002), ring(w + 0.014, d + 0.014, h - 0.007), ring(w + 0.004, d + 0.004, h - 0.012), ring(w - 0.016, d - 0.016, 0.0)]
    k = len(rs[0])
    vs = [p for r_ in rs for p in r_]
    fs = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(len(rs) - 1) for i in range(k)]
    fs.append(tuple(range(k)))
    return mesh(name, vs, fs, m)


collect("room", [tray(TX, TY, TW, TD, enam, "tray"), tray(-0.46, -0.06, 0.34, 0.36, enr, "tray2"), tray(0.47, -0.08, 0.34, 0.36, enam, "tray3")])
LV = 0.026


def liquid(name, cx, cy, w, d, seed, m, amp=0.0011):
    nu = nv = 120
    vs = []
    for j in range(nv):
        for i in range(nu):
            x, y = cx + (i / (nu - 1) - 0.5) * w, cy + (j / (nv - 1) - 0.5) * d
            z = amp * (noise.noise(Vector((x * 9, y * 9, seed))) + 0.45 * noise.noise(Vector((x * 22, y * 22, seed + 4))))
            vs.append((x, y, LV + z))
    return mesh(name, vs, grid(nu, nv), m)


dev, N, L = mat("dev")
out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
N.remove(bsdf(N))
g = N.new("ShaderNodeBsdfGlossy")
g.inputs["Roughness"].default_value = 0.02
t = N.new("ShaderNodeBsdfTransparent")
t.inputs["Color"].default_value = (0.93, 0.90, 0.84, 1)
f = N.new("ShaderNodeFresnel")
f.inputs["IOR"].default_value = 1.33
mx = N.new("ShaderNodeMixShader")
L.new(f.outputs[0], mx.inputs[0])
L.new(t.outputs[0], mx.inputs[1])
L.new(g.outputs[0], mx.inputs[2])
L.new(mx.outputs[0], out.inputs["Surface"])
collect("water", [liquid("liq", TX, TY, TW - 0.022, TD - 0.022, 1, dev)])
collect("room", [liquid("liq2", -0.46, -0.06, 0.318, 0.338, 5, dev), liquid("liq3", 0.47, -0.08, 0.318, 0.338, 9, dev)])
black, N, L = mat("mirrorblack")
b = bsdf(N)
b.inputs["Base Color"].default_value = (0, 0, 0, 1)
setp(b, Roughness=0.03, Specular_IOR_Level=0.5)
collect("wa", [liquid("wa", TX, TY, TW - 0.022, TD - 0.022, 1, black, 0.0016)])
collect("wb", [liquid("wb", TX, TY, TW - 0.022, TD - 0.022, 31, black, 0.0026)])
# the sheet lying in it
PW, PD = 0.232, 0.290
sh = paper("sheetp", (0.74, 0.72, 0.68), rough=0.35, grain=0.05)
vs = []
for j in range(20):
    for i in range(16):
        x, y = (i / 15 - 0.5), (j / 19 - 0.5)
        vs.append((TX + x * PW, TY + y * PD, 0.0085 + 0.0022 * (abs(x * 2) ** 3 + abs(y * 2) ** 3)))
collect("sheet", [solid(mesh("sheet", vs, grid(16, 20), sh), 0.0005)])

# ---------- the lines and the pegs ----------
wire = metal("wire", (0.5, 0.5, 0.52), (0.3, 0.5))
LINES = [(0.30, 0.598), (0.24, 0.392)]
for (y, z) in LINES:
    collect("room", [tube("line", [(x, y, z - 0.012 * (1 - (x / 1.6) ** 2)) for x in [-1.6 + 3.2 * i / 20 for i in range(21)]], 0.0011, wire, res=2)])
pw = wood("pegw", (0.18, 0.10, 0.05), (0.48, 0.31, 0.17), along="z", scale=20, coat=0, rough=(0.6, 0.8))
spring = metal("spring", (0.6, 0.6, 0.62), (0.2, 0.4))
SLOT = []
for (y, z) in LINES:
    for x in (-0.150, 0.0, 0.150):
        zz = z - 0.012 * (1 - (x / 1.6) ** 2)
        SLOT.append((x, y, zz))
        pg = []
        for s in (-1, 1):
            q = box("peg", (0.0085, 0.0052, 0.046), (x, y - 0.004 + s * 0.0040, zz + 0.002), pw, 0.0012, (s * math.radians(-4), 0, 0))
            pg.append(q)
        pg.append(tube("sp", [(x - 0.0055, y - 0.012, zz + 0.004), (x, y - 0.0130, zz + 0.0055), (x + 0.0055, y - 0.012, zz + 0.004)], 0.0011, spring, res=3))
        for o in pg:
            o.rotation_euler.y += math.radians(random.Random(int(x * 1000) + int(z * 99)).uniform(-4, 4))
        collect("pegs", pg)
# the cord of the lamp
CX, CY = 0.205, 0.02
cordm = simple("cordm", (0.5, 0.47, 0.40), 0.9, grain=0.6, scale=600)
kn = lathe("knob", [(0.0, -0.021), (0.0068, -0.019), (0.0108, -0.010), (0.0110, 0.0), (0.0080, 0.012), (0.0040, 0.019), (0.0, 0.020)], pw, 40)
subsurf(kn, 1)
kn.location = (CX, CY, 0.395)
collect("cord", [tube("cord", [(CX, CY, 1.8), (CX, CY, 1.0), (CX, CY, 0.41)], 0.0014, cordm, res=3), kn])

# ---------- things on the bench and the wall ----------
amber = glass("amber", (0.42, 0.13, 0.02), pass_through=(0.5, 0.2, 0.05))
lab = paper("label", (0.62, 0.56, 0.42), rough=0.8)
bake = simple("bake", (0.012, 0.011, 0.010), 0.28)


def bottle(x, y, r_, h):
    o = [lathe("bottle", [(0.0, 0.003), (r_ * 0.96, 0.003), (r_, 0.010), (r_, h * 0.68), (r_ * 0.82, h * 0.77), (r_ * 0.36, h * 0.84), (r_ * 0.34, h * 0.96), (r_ * 0.40, h * 0.965)], amber, 56),
         lathe("juice", [(0.0, 0.006), (r_ * 0.93, 0.008), (r_ * 0.93, h * 0.55), (0.0, h * 0.55)], simple("juice", (0.03, 0.012, 0.006), 0.1), 48),
         lathe("cap", [(r_ * 0.44, h * 0.90), (r_ * 0.45, h * 1.01), (0.0, h * 1.02)], bake, 40),
         lathe("lab", [(r_ * 1.012, h * 0.20), (r_ * 1.012, h * 0.52)], lab, 56)]
    for q in o:
        q.location = (x, y, 0)
    outward(o[0])
    return o


rm = []
for (x, y, r_, h) in ((-0.235, 0.40, 0.040, 0.205), (-0.145, 0.45, 0.034, 0.165), (0.150, 0.46, 0.043, 0.215), (0.50, 0.42, 0.040, 0.20), (0.60, 0.46, 0.036, 0.17), (-0.56, 0.44, 0.044, 0.22), (-0.90, 0.40, 0.040, 0.20)):
    rm += bottle(x, y, r_, h)
gl = glass("clear")
rm.append(lathe("cyl", [(0.0, 0.004), (0.034, 0.004), (0.034, 0.008), (0.019, 0.012), (0.019, 0.200), (0.021, 0.203)], gl, 56))
outward(rm[-1]).location = (0.045, 0.47, 0)
rm.append(lathe("cylj", [(0.0, 0.013), (0.0178, 0.013), (0.0178, 0.105), (0.0, 0.105)], simple("cylj", (0.10, 0.05, 0.02), 0.1), 40))
rm[-1].location = (0.045, 0.47, 0)
# the tongs, resting on the dish
for s in (-1, 1):
    rm.append(tube("tong", [(0.150 + s * 0.004, 0.075, 0.057), (0.178 + s * 0.007, -0.02, 0.064), (0.205 + s * 0.003, -0.115, 0.057)], 0.0034, steel, res=4))
rm.append(ball("tongend", 0.006, (0.150, 0.076, 0.057), simple("rub", (0.3, 0.03, 0.02), 0.6), (1.6, 1.2, 1), 20))
# the clock
CK = Vector((-0.045, 0.54, 0.118))
face = simple("face", (0.72, 0.70, 0.62), 0.5)
rm.append(lathe("clock", [(0.0, 0.030), (0.060, 0.030), (0.066, 0.024), (0.066, -0.020), (0.060, -0.026), (0.0, -0.026)], bake, 72))
rm.append(lathe("clockf", [(0.0, 0.0312), (0.054, 0.0312)], face, 64))
for q in rm[-2:]:
    q.rotation_euler = (math.radians(78), 0, 0)
    q.location = CK
for k in range(12):
    a = k * math.pi / 6
    rm.append(box("tick", (0.0024, 0.0012, 0.0075 if k % 3 else 0.0115), CK + Vector((0.044 * math.sin(a), -0.0325, 0.044 * math.cos(a) + 0.004)), bake, 0, (math.radians(-12), a, 0)))
rm.append(box("hand", (0.0028, 0.0012, 0.040), CK + Vector((0.008, -0.034, 0.016)), bake, 0, (math.radians(-12), 0.5, 0)))
rm.append(box("handb", (0.0036, 0.0012, 0.028), CK + Vector((-0.012, -0.034, 0.006)), bake, 0, (math.radians(-12), -1.25, 0)))
rm.append(box("clockbase", (0.085, 0.05, 0.055), (CK.x, CK.y + 0.01, 0.027), bake, 0.006))
# the enlarger, at the right
EX = 0.83
rm.append(box("ebase", (0.42, 0.40, 0.030), (EX, 0.35, 0.015), wood("ebasew", (0.030, 0.014, 0.007), (0.140, 0.072, 0.034), scale=5), 0.004))
rm.append(tube("ecol", [(EX, 0.52, 0.02), (EX, 0.50, 0.5), (EX, 0.48, 1.2)], 0.018, steel, res=6))
rm.append(lathe("ehead", [(0.0, 0.98), (0.060, 0.97), (0.085, 0.90), (0.085, 0.74), (0.070, 0.70), (0.055, 0.60), (0.030, 0.55), (0.030, 0.51), (0.0, 0.51)], bake, 64))
rm[-1].location = (EX, 0.30, 0)
# boxes of paper, stacked
for (x, y, w, h_, c, r_) in ((-0.83, 0.30, 0.30, 0.045, (0.42, 0.20, 0.03), 0.10), (-0.82, 0.31, 0.26, 0.038, (0.05, 0.08, 0.10), -0.12), (0.30, 0.50, 0.17, 0.036, (0.42, 0.20, 0.03), 0.05)):
    z = 0.0225 if h_ == 0.045 else 0.064 if x < 0 else 0.018
    rm.append(box("pbox", (w, w * 0.8, h_), (x, y, z), simple(f"pb{x}{w}", c, 0.6), 0.002, (0, 0, r_)))
# the safelight on the wall
SLX, SLZ = -0.345, 0.50
rm.append(lathe("hood", [(0.055, 0.060), (0.078, 0.0), (0.080, 0.0), (0.057, 0.062), (0.022, 0.085), (0.0, 0.088)], bake, 64))
rm[-1].location = (SLX, 0.52, SLZ)
rm.append(tube("arm", [(SLX, 0.52, SLZ + 0.08), (SLX, 0.56, SLZ + 0.13), (SLX, 0.68, SLZ + 0.13)], 0.008, bake, res=5))
collect("room", rm)
redglow = emit("redglow", (1.0, 0.035, 0.012), 26)
sl = ball("safel", 0.058, (SLX, 0.52, SLZ + 0.004), redglow, (1, 1, 0.75), 40)
collect("room", [sl])
# prints of nothing in particular are not here: only theirs hang on the lines

# ---------- the two lights ----------
world((0.010, 0.002, 0.002), 0.25)
bg = next(n for n in sc.world.node_tree.nodes if n.type == "BACKGROUND")
REDC = (1.0, 0.045, 0.018)
red = [lamp("red1", (SLX, 0.44, SLZ - 0.06), 2.6, REDC, 0.05), spot("red2", (0.10, 0.02, 1.35), (0.0, -0.09, 0.0), 26, REDC, 46, 0.9, 0.10), area("red3", (-0.7, -0.7, 0.9), (0, 0, 0.2), 0.5, 0.9, REDC)]
wht = [area("white1", (0.12, 0.06, 1.35), (0, 0.02, 0.1), 0.16, 17, (1.0, 0.79, 0.56)), area("white2", (-0.9, -0.8, 1.0), (0, 0, 0.2), 0.7, 4, (1.0, 0.80, 0.62))]


def light(which):
    for o in red:
        o.hide_render = which != "red"
    for o in wht:
        o.hide_render = which != "lit"
    e = next(n for n in redglow.node_tree.nodes if n.type == "EMISSION")
    e.inputs["Strength"].default_value = 26 if which == "red" else 0.25
    bg.inputs["Color"].default_value = (0.010, 0.002, 0.002, 1) if which == "red" else (0.05, 0.045, 0.040, 1)
    bg.inputs["Strength"].default_value = 0.25 if which == "red" else 0.6


setup(exposure=0.25, look="High Contrast", samples=200, bloom=-0.45, vignette=0.4)
z0 = LV
anchor("sheet", [(TX - PW / 2, TY + PD / 2, 0.010), (TX + PW / 2, TY + PD / 2, 0.010), (TX + PW / 2, TY - PD / 2, 0.010), (TX - PW / 2, TY - PD / 2, 0.010)])
anchor("liquid", [(TX - TW / 2 + 0.012, TY + TD / 2 - 0.012, z0), (TX + TW / 2 - 0.012, TY + TD / 2 - 0.012, z0), (TX + TW / 2 - 0.012, TY - TD / 2 + 0.012, z0), (TX - TW / 2 + 0.012, TY - TD / 2 + 0.012, z0)])
anchor("slots", [(x, y, z - 0.012) for (x, y, z) in SLOT])
anchor("slotw", [(x + 0.0625, y, z - 0.012) for (x, y, z) in SLOT])
anchor("knob", (CX, CY, 0.395))
OFF = ("wa", "wb", "sheet", "pegs", "cord")
for w in ("red", "lit"):
    light(w)
    plate(w, hide=OFF)
    if w == "red":
        cutout("sheet-red", "sheet", hide=("wa", "wb", "pegs", "cord", "water"))
        for k in ("a", "b"):
            sc.render.film_transparent = False
            hide = tuple(o for o in ("wa", "wb", "sheet", "pegs", "cord", "water") if o != "w" + k)
            cutout(f"water-{k}", "w" + k, hide=hide)
    cutout(f"pegs-{w}", "pegs", hide=("wa", "wb", "sheet", "cord"))
    cutout(f"cord-{w}", "cord", hide=("wa", "wb", "sheet", "pegs"))
if "--test" in argv:
    light("red")
    plate("test-red", hide=("wa", "wb"))
    light("lit")
    plate("test-lit", hide=("wa", "wb"))
