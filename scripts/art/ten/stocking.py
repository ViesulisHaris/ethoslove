"""
The Stocking: a mantel by firelight, one knitted stocking on a brass hook.

Pictures: mantel (plate, no stocking), stocking-0 … stocking-5 (cut-outs with their shadow on the wall: how full
it is, 5 to the brim, 0 empty), and what is in it, each alone in front of the wall where a hand would hold it:
cane, orange, coin, ginger, box, scroll.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

camera((0.0, -1.55, 0.02), (0.0, 0.0, 0.0), lens=86, focus=(0, -0.05, 0), fstop=2.0)

# ---------- the wall and the mantel ----------
brickm, N, L = mat("brick")
b = bsdf(N)
tc = N.new("ShaderNodeTexCoord")
mp = N.new("ShaderNodeMapping")
mp.inputs["Rotation"].default_value = (math.radians(90), 0, 0)
L.new(tc.outputs["Object"], mp.inputs["Vector"])
br = N.new("ShaderNodeTexBrick")
br.inputs["Scale"].default_value = 4.6
br.inputs["Mortar Size"].default_value = 0.016
br.inputs["Mortar Smooth"].default_value = 0.4
br.inputs["Color1"].default_value = (0.070, 0.031, 0.022, 1)
br.inputs["Color2"].default_value = (0.040, 0.019, 0.015, 1)
br.inputs["Mortar"].default_value = (0.040, 0.034, 0.030, 1)
L.new(mp.outputs["Vector"], br.inputs["Vector"])
mix = N.new("ShaderNodeMixRGB")
mix.blend_type = "MULTIPLY"
mix.inputs[0].default_value = 0.6
L.new(br.outputs["Color"], mix.inputs[1])
rough = tnoise(N, L, 26.0, 8, 0.65)
L.new(nmap(N, L, rough, 0.35, 1.2, 0.3, 0.7), mix.inputs[2])
L.new(mix.outputs["Color"], b.inputs["Base Color"])
setp(b, Roughness=0.85)
h = N.new("ShaderNodeMath")
h.operation = "MULTIPLY_ADD"
h.inputs[1].default_value = -1.0
L.new(br.outputs["Fac"], h.inputs[0])
L.new(nmap(N, L, rough, 0.0, 0.5), h.inputs[2])
bump(N, L, b, h.outputs[0], 0.8, 0.006)
wall = box("wall", (6, 0.1, 4), (0, 0.055, 0), brickm)
collect("wall", [wall])
oak = wood("oak", (0.020, 0.011, 0.006), (0.110, 0.056, 0.026), scale=7.0)
MT = 0.182                       # top of the mantel
shelf = box("shelf", (6, 0.19, 0.040), (0, -0.045, MT - 0.020), oak, 0.004)
under = box("under", (6, 0.12, 0.018), (0, -0.030, MT - 0.049), oak, 0.004)
collect("mantel", [shelf, under])
metal("brass")
HK = Vector((-0.030, -0.143, MT - 0.034))
hook = tube("hook", [(HK.x, -0.120, MT + 0.004), (HK.x, -0.144, MT + 0.004), (HK.x, -0.1465, MT - 0.012), (HK.x, -0.1465, MT - 0.034), (HK.x, -0.153, MT - 0.043), (HK.x, -0.161, MT - 0.036), (HK.x, -0.161, MT - 0.027)], 0.0021, bpy.data.materials["brass"])
collect("mantel", [hook])
# greenery along the shelf, candles on it, lights in the greenery
nd = needle_mat()
g = []
rnd = random.Random(4)
for i in range(22):
    x = -0.80 + i * 0.076
    if -0.20 < x < 0.20:
        continue                 # the middle of the shelf is where the presents are stood
    s = 1 if i % 2 else -1
    o, _ = fir(f"g{i}", (x, -0.070, MT + 0.020), (s, -0.25, 0.06), rnd.uniform(0.13, 0.19), 2200, nd, seed=60 + i, droop=0.26, sub=8)
    g += o
for i in range(34):
    x = rnd.uniform(-0.80, 0.80)
    if abs(x) < 0.20:
        continue
    b_ = ball("gl", 0.0032, (x, rnd.uniform(-0.15, -0.09), MT + rnd.uniform(0.002, 0.034)), bpy.data.materials.get("gleam") or emit("gleam", (1.0, 0.60, 0.24), 60), seg=12)
    g.append(b_)
    g.append(lamp("gll", (b_.location.x, b_.location.y - 0.006, b_.location.z), 0.035, (1.0, 0.6, 0.26), 0.004))
collect("mantel", g)
candle((-0.245, -0.03, MT), 0.11, 0.022, power=0.9, tag="mantel")
candle((0.255, -0.02, MT), 0.085, 0.024, power=0.9, tag="mantel")
candle((0.330, -0.03, MT), 0.13, 0.021, power=0.9, tag="mantel")
# the top of the fireplace: a stone lintel low in the picture, the fire's light coming up from under it
lint = box("lintel", (1.15, 0.10, 0.07), (0, -0.03, -0.325), mottled("stone", (0.05, 0.046, 0.043), (0.11, 0.10, 0.092), scale=30, grain=0.5, dist=0.003, rough=(0.6, 0.85)), 0.006)
collect("wall", [lint])

# ---------- the stocking ----------
WOOL, CREAM = (0.30, 0.012, 0.018), (0.74, 0.66, 0.54)


def knit(name, color, dark):
    """Rows of V stitches, from the thing's own (across, along) map."""
    m, N, L = mat(name)
    b = bsdf(N)
    uv = N.new("ShaderNodeUVMap")
    uv.uv_map = "knit"
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(uv.outputs[0], sep.inputs[0])

    def op(o, a=None, c=None, d=None):
        n = N.new("ShaderNodeMath")
        n.operation = o
        for i, v in enumerate((a, c, d)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L.new(v, n.inputs[i])
        return n.outputs[0]

    u, v = sep.outputs["X"], sep.outputs["Y"]
    tri = op("ABSOLUTE", op("SUBTRACT", op("FRACT", u), 0.5))            # 0 in the middle of a column, .5 at its edge
    lean = op("ADD", v, op("MULTIPLY", tri, 1.5))
    row = op("FRACT", lean)
    st = op("SINE", op("MULTIPLY", row, math.pi))
    edge = op("SINE", op("MULTIPLY", op("FRACT", op("MULTIPLY", u, 2.0)), math.pi))
    hgt = op("MULTIPLY", op("POWER", st, 0.6), op("POWER", edge, 0.55))
    fuzz = tnoise(N, L, 900, 4, 0.7)
    r = ramp(N, [(0.0, dark), (0.75, color)])
    L.new(op("MULTIPLY_ADD", fuzz, 0.35, op("MULTIPLY", hgt, 0.75)), r.inputs["Fac"])
    L.new(r.outputs["Color"], b.inputs["Base Color"])
    setp(b, Roughness=0.95, Sheen_Weight=0.8, Sheen_Roughness=0.5, Specular_IOR_Level=0.1)
    if "Sheen Tint" in b.inputs:
        b.inputs["Sheen Tint"].default_value = (*[min(1, c * 2.2 + 0.15) for c in color], 1)
    bump(N, L, b, op("MULTIPLY_ADD", fuzz, 0.18, hgt), 1.0, 0.0022)
    return m


red = knit("knitred", WOOL, tuple(c * 0.28 for c in WOOL))
cream = knit("knitcream", CREAM, tuple(c * 0.45 for c in CREAM))
TOP = Vector((-0.030, -0.090, 0.098))            # middle of the stocking's mouth
LEG, FOOT = 0.188, 0.112


def path(t):
    """The middle of the stocking from its mouth (0) to its toe (1): down the leg, round the heel, along the foot."""
    total = LEG + 0.075 + FOOT
    s = t * total
    if s < LEG:
        return Vector((0.004 * math.sin(s / LEG * 3), 0, -s)), Vector((0, 0, -1))
    s -= LEG
    if s < 0.075:
        a = s / 0.075 * math.radians(74)
        r = 0.075 / math.radians(74)
        return Vector((r * (1 - math.cos(a)), 0, -LEG - r * math.sin(a))), Vector((math.sin(a), 0, -math.cos(a)))
    s -= 0.075
    a = math.radians(74)
    r = 0.075 / a
    e = Vector((r * (1 - math.cos(a)), 0, -LEG - r * math.sin(a)))
    d = Vector((math.sin(a), 0, -math.cos(a)))
    return e + d * s, d


def width(t):
    pts = [(0.0, 0.0500), (0.30, 0.0470), (0.48, 0.0500), (0.60, 0.0590), (0.70, 0.0540), (0.85, 0.0450), (0.93, 0.0400), (0.975, 0.0290), (1.0, 0.0040)]
    for (a, x), (c, y) in zip(pts, pts[1:]):
        if t <= c:
            k = (t - a) / (c - a)
            k = k * k * (3 - 2 * k)
            return x + (y - x) * k
    return pts[-1][1]


def stocking(level, tag):
    """`level` 0 to 5: what is left in it. It empties from the top, so the leg goes flat first and the toe last."""
    f = level / 5
    top_of_stuff = 1.02 - 1.02 * f            # 0: full to the mouth
    nu, nv = 144, 150
    verts, uvs, mats = [], [], []
    for j in range(nv):
        t = j / (nv - 1)
        c, d = path(t)
        side = Vector((d.z, 0, -d.x)) * -1           # across the stocking, in the picture
        full = max(0.0, min(1.0, (t - top_of_stuff) / 0.16 + 0.5)) if level else 0.0
        full = full * full * (3 - 2 * full)
        w = width(t)
        ax = w * (0.80 + 0.27 * full)
        dp = 0.0075 + (0.0315 * full + 0.002) * min(1, w / 0.045)
        near = max(0.0, 1 - t / 0.19)                 # under the cuff it is held in
        dp = dp * (1 - 0.45 * near)
        for i in range(nu):
            a = 2 * math.pi * i / nu
            ca, sa = math.cos(a), math.sin(a)
            q = Vector((ca * 1.4, sa * 1.4, t * 6.2 + 1.7))
            lump = full * (1 - near) * (0.0115 * noise.noise(q) + 0.0060 * noise.noise(q * 2.1))
            fold = (1 - full) * (1 - near) * 0.0040 * math.sin(t * 34 + ca * 2.2) * min(1, w / 0.03) * (0.4 + 0.6 * abs(sa))
            p = c + side * ((ax + lump) * ca) + Vector((0, 1, 0)) * ((dp + lump * 0.9) * sa + fold)
            verts.append(TOP + p)
            uvs.append((i / nu * 34, t * 62))
    faces = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu)]
    ob = mesh("sock", verts, faces, red)
    ob.data.materials.append(cream)
    uvl = ob.data.uv_layers.new(name="knit")
    for p in ob.data.polygons:
        js = [ob.data.loops[l].vertex_index // nu for l in p.loop_indices]
        t = min(js) / (nv - 1)
        i0 = min(ob.data.loops[l].vertex_index % nu for l in p.loop_indices)
        wrap = i0 == 0 and any(ob.data.loops[l].vertex_index % nu == nu - 1 for l in p.loop_indices)
        for l in p.loop_indices:
            vi = ob.data.loops[l].vertex_index
            u, v = uvs[vi]
            if wrap and vi % nu == 0:
                u = 34.0
            uvl.data[l].uv = (u, v)
        mid = verts[ob.data.loops[p.loop_indices[0]].vertex_index]
        c, d = path(t)
        # heel: the back of the turn; toe: the last of the foot
        back = -(Vector(mid) - TOP - c).dot(Vector((d.z, 0, -d.x)) * -1) / max(0.001, width(t) * 0.95)
        hs = (t - 0.43) / 0.27
        heel = 0 < hs < 1 and back > 1 - 1.1 * math.sin(math.pi * hs) ** 0.6
        p.material_index = 1 if (t > 0.885 or heel) else 0
    made = [ob]
    # the cuff: a turned-down band of curly wool
    full = level / 5
    nu2, nv2 = 260, 60
    verts = []
    cw, cd = 0.0530 + 0.007 * full, 0.0230 + 0.024 * full
    for j in range(nv2):
        v = j / (nv2 - 1)
        for i in range(nu2):
            a = 2 * math.pi * i / nu2
            prof = math.sin(math.pi * min(1, max(0, v))) ** 0.35
            z = 0.012 - 0.066 * v
            r = 0.86 + 0.16 * prof
            q = Vector((math.cos(a) * cw * 95, math.sin(a) * cw * 95, z * 95))
            curl = 0.0040 * noise.noise(q * 1.5) + 0.0026 * abs(noise.noise(q * 3.4))
            verts.append((TOP.x + (cw * r + curl) * math.cos(a), TOP.y + (cd * r + curl) * math.sin(a), TOP.z + z + curl * 0.6))
    cuff = mesh("cuff", verts, [(j * nu2 + i, j * nu2 + (i + 1) % nu2, (j + 1) * nu2 + (i + 1) % nu2, (j + 1) * nu2 + i) for j in range(nv2 - 1) for i in range(nu2)], sherpa)
    subsurf(cuff, 1)
    made.append(cuff)
    lp = tube("loop", [(TOP.x - 0.004, TOP.y, TOP.z + 0.006), (HK.x - 0.006, -0.120, HK.z - 0.016), (HK.x - 0.003, -0.154, HK.z - 0.006), (HK.x + 0.003, -0.154, HK.z - 0.006), (HK.x + 0.006, -0.120, HK.z - 0.016), (TOP.x + 0.008, TOP.y, TOP.z + 0.006)], 0.0024, red)
    made.append(lp)
    collect(tag, made)


sherpa = fabric("sherpa", (0.80, 0.74, 0.64), (0.42, 0.37, 0.30), scale=260, sheen=0.9, grain=0.9, dist=0.0016)
for k in range(6):
    stocking(k, f"stocking-{k}")

# ---------- what is in it: each held up in front of the wall ----------
HOLD = Vector((0.0, -0.060, 0.030))
# a candy cane
cm, N, L = mat("cane")
b = bsdf(N)
uv = N.new("ShaderNodeUVMap")
sep = N.new("ShaderNodeSeparateXYZ")
L.new(uv.outputs[0], sep.inputs[0])
ma = N.new("ShaderNodeMath")
ma.operation = "MULTIPLY_ADD"
ma.inputs[1].default_value = 1.0
L.new(sep.outputs["X"], ma.inputs[0])
L.new(sep.outputs["Y"], ma.inputs[2])
fr = N.new("ShaderNodeMath")
fr.operation = "FRACT"
L.new(ma.outputs[0], fr.inputs[0])
r = ramp(N, [(0.0, (0.52, 0.010, 0.018)), (1.0, (0.86, 0.83, 0.78))])
r.color_ramp.interpolation = "CONSTANT"
r.color_ramp.elements[1].position = 0.46
L.new(fr.outputs[0], r.inputs["Fac"])
L.new(r.outputs["Color"], b.inputs["Base Color"])
setp(b, Roughness=0.16, Coat_Weight=0.6, Subsurface_Weight=0.15, Subsurface_Scale=0.004)
pts = [Vector((0.014, 0, -0.075 + 0.105 * i / 30)) for i in range(31)] + [Vector((0.014 - 0.018 + 0.018 * math.cos(a), 0, 0.030 + 0.018 * math.sin(a))) for a in [math.pi * i / 18 for i in range(1, 19)]] + [Vector((-0.022, 0, 0.030 - 0.010 * i / 4)) for i in range(1, 5)]
verts, uvs = [], []
ln = 0.0
SEG = 32
for i, p in enumerate(pts):
    if i:
        ln += (p - pts[i - 1]).length
    d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
    s_ = Vector((d.z, 0, -d.x))
    end = min(i, len(pts) - 1 - i)
    rr = 0.0066 * (math.sqrt(max(0.02, 1 - (1 - min(1, end / 2)) ** 2)) if end < 2 else 1)
    for k in range(SEG + 1):
        a = 2 * math.pi * k / SEG
        verts.append(HOLD + p + s_ * (rr * math.cos(a)) + Vector((0, 1, 0)) * (rr * math.sin(a)))
        uvs.append((k / SEG, ln / 0.022))
cane = mesh("cane", verts, grid(SEG + 1, len(pts)), cm)
u_ = cane.data.uv_layers.new(name="UVMap")
for l in cane.data.loops:
    u_.data[l.index].uv = uvs[l.vertex_index]
cane.rotation_euler = (0, 0, 0)
collect("cane", [cane])
# a clementine with its leaf
om, N, L = mat("orange")
b = bsdf(N)
rr = ramp(N, [(0.3, (0.62, 0.175, 0.008)), (0.7, (0.78, 0.27, 0.014))])
L.new(tnoise(N, L, 30, 5), rr.inputs["Fac"])
L.new(rr.outputs["Color"], b.inputs["Base Color"])
setp(b, Roughness=0.36, Subsurface_Weight=0.2, Subsurface_Scale=0.006, Coat_Weight=0.15)
v = N.new("ShaderNodeTexVoronoi")
v.inputs["Scale"].default_value = 330
tc = N.new("ShaderNodeTexCoord")
L.new(tc.outputs["Object"], v.inputs["Vector"])
bump(N, L, b, v.outputs["Distance"], 0.25, 0.0008)
o1 = ball("orange", 0.034, HOLD + Vector((0, 0, -0.012)), om, (1, 1, 0.9), 64)
stalk = tube("stalk", [HOLD + Vector((0, -0.004, 0.017)), HOLD + Vector((0.001, -0.005, 0.024)), HOLD + Vector((0.004, -0.006, 0.030))], 0.0018, simple("stalk", (0.05, 0.07, 0.02), 0.6))
lf = simple("leafg", (0.020, 0.075, 0.018), 0.32, grain=0.3, scale=160)
leaves = []
for (yaw, ln_, dz) in ((0.35, 0.040, 0.020), (2.75, 0.030, 0.019)):
    vs = []
    for j in range(12):
        t = j / 11
        w = 0.0105 * math.sin(math.pi * t ** 0.8)
        for i in range(5):
            q = -1 + i / 2
            vs.append(HOLD + Vector((math.cos(yaw) * ln_ * t - math.sin(yaw) * 0.25 * q * w, -0.006 - 0.004 * abs(q), dz + 0.014 * math.sin(t * 2.4) + q * w * 0.9)))
    leaves.append(subsurf(solid(mesh("leaf", vs, grid(5, 12), lf), 0.0004), 1))
collect("orange", [o1, stalk] + leaves)
# a chocolate coin
gold = simple("gold", (0.66, 0.40, 0.10), 0.34, 0.45, grain=0.05, scale=90, Coat_Weight=0.4, Coat_Roughness=0.2)
prof = [(0.0, 0.0034), (0.0215, 0.0034), (0.0225, 0.0046), (0.0290, 0.0048), (0.0312, 0.0036), (0.0318, 0.0), (0.0312, -0.0036), (0.0290, -0.0048), (0.0, -0.0046)]
coin = lathe("coin", prof, gold, 160, ripple=lambda a, k: 1 + (0.008 * math.sin(a * 56) if 3 <= k <= 7 else 0))
sv = [(0, 0, 0.0066)]
for i in range(10):
    a = math.pi / 2 + i * math.pi / 5
    q = 0.0165 if i % 2 == 0 else 0.0074
    sv.append((q * math.cos(a), q * math.sin(a), 0.0034))
cs = mesh("coinstar", sv, [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], gold, smooth=False)
for o in (coin, cs):
    o.rotation_euler = (math.radians(90), 0, math.radians(-12))
    o.location = HOLD + Vector((0, 0, -0.008))
collect("coin", [coin, cs])
# a gingerbread man
gb = mottled("ginger", (0.19, 0.070, 0.022), (0.31, 0.130, 0.045), scale=70, rough=(0.6, 0.8), grain=0.5, dist=0.0012)
bm = bmesh.new()


def blob(x, z, r, sx=1.0, sz=1.0):
    bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=14, radius=1.0, matrix=Matrix.Translation((x, 0, z)) @ Matrix.Diagonal((r * sx, 0.0068, r * sz, 1)))


blob(0, 0.036, 0.0215)
for i in range(9):
    blob(0, 0.018 - i * 0.004, 0.0155 + 0.0012 * i * (1 - i / 14), 1.05, 0.9)
for s in (-1, 1):
    for i in range(7):
        blob(s * (0.012 + i * 0.0045), 0.011 + i * 0.0014, 0.0098)
        blob(s * (0.0085 + i * 0.0021), -0.018 - i * 0.0048, 0.0112)
raw = from_bm("gb", bm, gb)
rm = raw.modifiers.new("rm", "REMESH")
rm.mode = "VOXEL"
rm.voxel_size = 0.0011
rm.use_smooth_shade = True
sm = raw.modifiers.new("sm", "SMOOTH")
sm.factor = 0.7
sm.iterations = 10
raw.location = HOLD + Vector((0, 0, -0.006))
icing = simple("icing", (0.85, 0.82, 0.78), 0.4, Subsurface_Weight=0.3, Subsurface_Scale=0.003)
bits = [raw]
at = HOLD + Vector((0, -0.0072, -0.006))
for s in (-1, 1):
    bits.append(ball("eye", 0.0021, at + Vector((s * 0.0068, 0, 0.040)), icing, (1, 0.7, 1), 16))
    bits.append(tube("wrist", [at + Vector((s * 0.0310, 0.002, 0.008 + 0.0035 * math.sin(k * 1.9) + k * 0.0021)) for k in range(6)], 0.0010, icing))
    bits.append(tube("ankle", [at + Vector((s * (0.0125 + k * 0.0028), 0.002, -0.0405 + 0.0022 * math.sin(k * 2.4))) for k in range(7)], 0.0010, icing))
bits.append(tube("smile", [at + Vector((0.0085 * math.sin(a), 0, 0.0365 - 0.0082 * math.cos(a))) for a in [(-1.05 + 2.1 * i / 8) for i in range(9)]], 0.0010, icing))
for k in range(3):
    bits.append(ball("button", 0.0026, at + Vector((0, 0.0005, 0.013 - k * 0.0115)), simple(f"btn{k}", [(0.45, 0.01, 0.02), (0.02, 0.16, 0.06), (0.45, 0.01, 0.02)][k], 0.2, Coat_Weight=0.5), (1, 0.7, 1), 16))
collect("ginger", bits)
# a very small present
gp = paper("giftpaper", (0.020, 0.075, 0.045), rough=0.5)
bx = box("giftbox", (0.056, 0.050, 0.050), HOLD + Vector((0, 0, -0.018)), gp, 0.0012)
rib = simple("satin", (0.62, 0.42, 0.15), 0.28, Sheen_Weight=0.5, Specular_IOR_Level=0.7)
rs = [box("rb1", (0.0085, 0.0512, 0.0512), HOLD + Vector((0, 0, -0.018)), rib, 0.0006), box("rb2", (0.0572, 0.0085, 0.0512), HOLD + Vector((0, 0, -0.018)), rib, 0.0006)]
for s in (-1, 1):
    vs = []
    for j in range(26):
        a = j / 25 * 2 * math.pi
        cx, cz = s * (0.0140 - 0.0135 * math.cos(a)), 0.0125 * math.sin(a) * (0.65 + 0.35 * (1 - math.cos(a)) / 2) + 0.012
        for i in range(4):
            vs.append(HOLD + Vector((cx, -0.012 + 0.0075 * i / 3 * 2 - 0.004 + 0.002 * s * math.cos(a), cz)))
    rs.append(solid(mesh("bowloop", vs, grid(4, 26), rib), 0.0005))
rs.append(ball("knot", 0.0052, HOLD + Vector((0, -0.008, 0.0105)), rib, (1.1, 0.9, 0.9), 20))
for o in [bx] + rs:
    o.rotation_euler = (0, 0, 0)
root = link(bpy.data.objects.new("giftroot", None))
root.location = HOLD
for o in [bx] + rs:
    o.parent = root
    o.matrix_parent_inverse = Matrix.Translation(-HOLD)
root.rotation_euler = (math.radians(10), math.radians(3), math.radians(24))
collect("box", [bx] + rs)
# the letter, rolled, a ribbon round it
sp = paper("letterpaper", (0.84, 0.77, 0.64), rough=0.85, grain=0.3)
rl = [solid(lathe("roll", [(0.0098, -0.052), (0.0104, 0.0), (0.0098, 0.052)], sp, 64), 0.0009), lathe("rollin", [(0.0062, -0.0512), (0.0062, 0.0512)], sp, 48), lathe("rollin2", [(0.0036, -0.050), (0.0036, 0.050)], sp, 32)]
sr = simple("satinred", (0.36, 0.012, 0.022), 0.3, Sheen_Weight=0.5)
rl.append(lathe("rrib", [(0.0107, -0.0048), (0.0111, 0.0), (0.0107, 0.0048)], sr, 64))
for s in (-1, 1):
    rl.append(tube("rbow", [Vector((0, -0.0105, 0)), Vector((0.0075 * s, -0.0135, 0.0085)), Vector((0.0165 * s, -0.0130, 0.0060)), Vector((0.0130 * s, -0.0130, -0.0010)), Vector((0, -0.0105, 0))], 0.0015, sr))
    rl.append(tube("rtail", [Vector((0, -0.0105, 0)), Vector((0.005 * s, -0.013, -0.010)), Vector((0.010 * s, -0.012, -0.021))], 0.0014, sr))
root = link(bpy.data.objects.new("rollroot", None))
root.location = HOLD
root.rotation_euler = (0, math.radians(9), 0)
for o in rl:
    o.parent = root
collect("scroll", rl)

# ---------- light: the fire from below, the candles, a little cold from the room ----------
world((0.010, 0.012, 0.020), 0.55)
fire = area("fire", (0.10, -0.42, -0.62), (0, -0.05, 0.02), 0.55, 11.0, (1.0, 0.44, 0.15), glossy=False)
area("key", (0.62, -0.75, 0.32), (0, -0.05, -0.02), 0.20, 4.2, (1.0, 0.64, 0.38), glossy=True)
area("room", (-0.95, -0.95, 0.40), (0, -0.05, -0.02), 0.5, 2.6, (0.50, 0.62, 1.0))
setup(exposure=0.35, samples=200)

ITEMS = ("cane", "orange", "coin", "ginger", "box", "scroll")
SOCKS = tuple(f"stocking-{k}" for k in range(6))
anchor("mouth", tuple(TOP + Vector((0, -0.02, 0.010))))
anchor("cuffBottom", tuple(TOP + Vector((0, -0.02, -0.055))))
anchor("cuffL", tuple(TOP + Vector((-0.056, -0.02, -0.02))))
anchor("cuffR", tuple(TOP + Vector((0.056, -0.02, -0.02))))
anchor("hold", tuple(HOLD))
anchor("shelf", (0, -0.10, MT))
anchor("toe", tuple(TOP + path(1.0)[0]))
plate("mantel", hide=ITEMS + SOCKS)
for s in SOCKS:
    cutout(s, s, hide=ITEMS + tuple(o for o in SOCKS if o != s), catcher=("wall", "mantel"))
for t in ITEMS:
    cutout(t, t, hide=SOCKS + tuple(o for o in ITEMS if o != t) + ("mantel",))
if "--test" in argv:
    for k in (5, 3, 0):
        plate(f"test-{k}", hide=ITEMS + tuple(o for o in SOCKS if o != f"stocking-{k}"))
