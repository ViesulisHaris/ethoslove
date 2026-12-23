"""
Fireflies: a meadow at the end of dusk, a jar on a tree stump.

dusk (plate: the meadow and the stump, no jar); jar (cut-out: the glass, on the stump); lid-on (cut-out),
lid-off (cut-out: the lid laid on the stump, with its shadow); glow (light: the same view lit by nothing but what is
in the jar, on black); grass (cut-out: the nearest blades, in front of everything).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

camera((0.0, -1.62, 0.60), (0.0, 0.0, 0.505), lens=52, focus=(0, 0.0, 0.42), fstop=1.6)
# ---------- the ground, a long way back ----------
soil = mottled("soil", (0.006, 0.010, 0.005), (0.014, 0.024, 0.010), scale=4, rough=(0.9, 1.0), grain=0.4, dist=0.01)


def gz(x, y):
    return 0.05 * noise.noise(Vector((x * 0.5, y * 0.5, 3))) + max(0, y - 6) * 0.012 + 0.9 * max(0, noise.noise(Vector((x * 0.04, y * 0.03, 8)))) * min(1, max(0, y - 8) / 20)


nu, nv = 160, 160
collect("land", [mesh("ground", [(-40 + 80 * i / (nu - 1), y, gz(-40 + 80 * i / (nu - 1), y)) for j in range(nv) for y in [-1.6 + 60 * (j / (nv - 1)) ** 2] for i in range(nu)], grid(nu, nv), soil)])
# grass: one mesh of many blades
gm, N, L = mat("grass")
b = bsdf(N)
oi = N.new("ShaderNodeUVMap")
oi.uv_map = "g"
sep = N.new("ShaderNodeSeparateXYZ")
L.new(oi.outputs[0], sep.inputs[0])
r1 = ramp(N, [(0.0, (0.008, 0.016, 0.006)), (0.6, (0.060, 0.100, 0.028)), (1.0, (0.160, 0.180, 0.066))])
L.new(sep.outputs["Y"], r1.inputs["Fac"])
hs = N.new("ShaderNodeHueSaturation")
L.new(nmap(N, L, sep.outputs["X"], 0.45, 0.54), hs.inputs["Hue"])
L.new(r1.outputs["Color"], hs.inputs["Color"])
L.new(hs.outputs["Color"], b.inputs["Base Color"])
setp(b, Roughness=0.5, Specular_IOR_Level=0.3, Subsurface_Weight=0.0)


def blades(name, spots, hh, ww, seed, lean=0.35, seg=5, heads=0.0):
    rn = random.Random(seed)
    vs, fs, uv = [], [], []
    for (x, y) in spots:
        h = hh * rn.uniform(0.55, 1.25)
        a = rn.uniform(0, 6.283)
        ln = h * lean * rn.uniform(0.3, 1.6)
        dx, dy = math.cos(a), math.sin(a)
        w = ww * rn.uniform(0.7, 1.3)
        fa = rn.uniform(-0.9, 0.9)
        wx, wy = math.cos(fa), math.sin(fa)
        z0 = gz(x, y) - 0.01
        c = rn.random()
        o = len(vs)
        head = rn.random() < heads
        for k in range(seg + 1):
            t = k / seg
            cx, cy = x + dx * ln * t * t, y + dy * ln * t * t
            z = z0 + h * (t - 0.18 * t * t * (ln / h))
            q = w * (1 - t) ** 0.7 * 0.5 + 0.0002
            if head and t > 0.72:
                q = w * (1.5 - 4.5 * abs(t - 0.88))
            vs += [(cx - wx * q, cy - wy * q, z), (cx + wx * q, cy + wy * q, z)]
            uv += [(c, t), (c, t)]
            if k:
                e = o + k * 2
                fs.append((e - 2, e - 1, e + 1, e))
    ob = mesh(name, vs, fs, gm, True)
    ul = ob.data.uv_layers.new(name="g")
    for l in ob.data.loops:
        ul.data[l.index].uv = uv[l.vertex_index]
    return ob


rn = random.Random(6)
STUMP = Vector((0.0, 0.0, 0.0))
SR, SHT = 0.265, 0.235


def scatter(n_, x0, x1, y0, y1, clear=0.0, power=1.0):
    out = []
    while len(out) < n_:
        x, y = rn.uniform(x0, x1), y0 + (y1 - y0) * rn.random() ** power
        if (x * x + y * y) ** 0.5 < clear:
            continue
        out.append((x, y))
    return out


collect("land", [blades("g1", scatter(26000, -2.2, 2.2, -0.75, 1.7, SR * 1.05), 0.25, 0.0058, 1), blades("g2", scatter(30000, -5.5, 5.5, 1.5, 7, 0, 1.3), 0.34, 0.010, 2), blades("g3", scatter(26000, -16, 16, 6, 24, 0, 1.2), 0.45, 0.030, 3, seg=3), blades("tall", scatter(520, -2.0, 2.0, 0.35, 2.2, 0.5), 0.56, 0.0042, 4, 0.30, 7, 0.75)])
# flowers here and there
fl = simple("daisy", (0.50, 0.50, 0.55), 0.7)
ye = simple("daisyc", (0.50, 0.26, 0.03), 0.7)
fw = []
for (x, y) in scatter(80, -2.2, 2.2, -0.35, 2.6, SR * 1.2):
    h = rn.uniform(0.22, 0.36)
    z = gz(x, y) + h
    fw.append(tube("stem", [(x, y, 0), (x + 0.01, y, z * 0.5), (x, y, z)], 0.0013, bpy.data.materials["grass"], res=1))
    vs, fs = [], []
    k_ = 11
    for i in range(k_):
        a = 2 * math.pi * i / k_
        o = len(vs)
        for (r_, w) in ((0.003, 0.0014), (0.011, 0.0034), (0.0155, 0.0008)):
            vs += [(r_ * math.cos(a) - w * math.sin(a), r_ * math.sin(a) + w * math.cos(a), 0.003 * (r_ / 0.0155)), (r_ * math.cos(a) + w * math.sin(a), r_ * math.sin(a) - w * math.cos(a), 0.003 * (r_ / 0.0155))]
        fs += [(o, o + 1, o + 3, o + 2), (o + 2, o + 3, o + 5, o + 4)]
    d = mesh("daisy", vs, fs, fl, False)
    d.location = (x, y, z)
    d.rotation_euler = (rn.uniform(0.3, 1.1), rn.uniform(-0.4, 0.4), 0)
    c_ = ball("dc", 0.0042, (x, y, z + 0.001), ye, (1, 1, 0.6), 12)
    fw += [d, c_]
collect("land", fw)
# trees along the edge, a big one near at the left
tm = simple("treem", (0.0035, 0.0055, 0.0055), 1.0)
tr = []


def crown(x, y, h, r_, seed):
    rr = random.Random(seed)
    tr.append(tube("trunk", [(x, y, gz(x, y) - 0.2), (x + 0.05 * h, y, h * 0.3), (x, y, h * 0.7)], 0.030 * h, tm, res=3, radii=[1.4, 0.9, 0.4]))
    vs, fs = [], []
    for k in range(9):
        a = rr.uniform(0, 6.283)
        c = Vector((x + r_ * 0.62 * math.cos(a) * rr.random() ** 0.5, y + r_ * 0.5 * math.sin(a), h * rr.uniform(0.42, 0.92)))
        q = r_ * rr.uniform(0.42, 0.66)
        for _ in range(520):
            d = Vector((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, 1))).normalized() * q * rr.uniform(0.72, 1.06)
            p = c + d
            s_ = h * rr.uniform(0.020, 0.042)
            u_ = Vector((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, 1))).normalized() * s_
            w_ = u_.cross(d).normalized() * s_ * 0.6
            o = len(vs)
            vs += [p - u_, p + w_, p + u_, p - w_]
            fs.append((o, o + 1, o + 2, o + 3))
    tr.append(mesh("crown", vs, fs, tm, False))


for i in range(34):
    x = -44 + i * 2.7 + rn.uniform(-0.8, 0.8)
    crown(x, 42 + rn.uniform(-3, 6), rn.uniform(5.5, 10.5) * (0.62 if abs(x) < 7 else 1.0), rn.uniform(2.4, 3.8), 100 + i)
crown(-10.5, 21, 9.0, 4.0, 7)
crown(12.5, 24, 8.0, 3.8, 8)
collect("land", tr)
# a rail fence going off to the right
fe = wood("fencew", (0.015, 0.011, 0.009), (0.060, 0.048, 0.040), coat=0, rough=(0.8, 0.95), scale=4)
fp = []
for i in range(9):
    x, y = 1.05 + i * 0.95, 3.3 + i * 1.25
    fp.append(tube("post", [(x, y, -0.1), (x + 0.01, y, 0.45), (x, y, 0.98)], 0.050, fe, res=4))
    if i:
        for z in (0.42, 0.78):
            fp.append(tube("rail", [(x - 0.95, y - 1.25, z + gz(x, y)), (x - 0.47, y - 0.62, z - 0.02), (x, y, z + 0.02)], 0.032, fe, res=4))
collect("land", fp)

# ---------- the stump ----------
bk, N, L = mat("bark")
b = bsdf(N)
nn = tnoise(N, L, 13, 10, 0.7, (2.6, 2.6, 0.55))
r = ramp(N, [(0.35, (0.012, 0.008, 0.006)), (0.65, (0.085, 0.060, 0.042))])
L.new(nn, r.inputs["Fac"])
L.new(r.outputs["Color"], b.inputs["Base Color"])
setp(b, Roughness=0.95, Specular_IOR_Level=0.2)
bump(N, L, b, nn, 1.0, 0.018)
tp, N, L = mat("rings")
b = bsdf(N)
tc = N.new("ShaderNodeTexCoord")
ln = N.new("ShaderNodeVectorMath")
ln.operation = "LENGTH"
wob = N.new("ShaderNodeTexNoise")
wob.inputs["Scale"].default_value = 5
L.new(tc.outputs["Object"], wob.inputs["Vector"])
sep = N.new("ShaderNodeVectorMath")
sep.operation = "MULTIPLY"
sep.inputs[1].default_value = (1, 1, 0)
L.new(tc.outputs["Object"], sep.inputs[0])
L.new(sep.outputs[0], ln.inputs[0])
ad = N.new("ShaderNodeMath")
ad.operation = "MULTIPLY_ADD"
ad.inputs[1].default_value = 0.055
L.new(wob.outputs[0], ad.inputs[0])
L.new(ln.outputs["Value"], ad.inputs[2])
sn = N.new("ShaderNodeMath")
sn.operation = "SINE"
mu = N.new("ShaderNodeMath")
mu.operation = "MULTIPLY"
mu.inputs[1].default_value = 420
L.new(ad.outputs[0], mu.inputs[0])
L.new(mu.outputs[0], sn.inputs[0])
fine = tnoise(N, L, 60, 6)
mm = N.new("ShaderNodeMath")
mm.operation = "MULTIPLY_ADD"
mm.inputs[1].default_value = 0.22
L.new(sn.outputs[0], mm.inputs[0])
L.new(fine, mm.inputs[2])
r = ramp(N, [(0.25, (0.075, 0.046, 0.026)), (0.75, (0.255, 0.170, 0.100))])
L.new(mm.outputs[0], r.inputs["Fac"])
L.new(r.outputs["Color"], b.inputs["Base Color"])
setp(b, Roughness=0.8)
bump(N, L, b, mm.outputs[0], 0.5, 0.002)
prof = [(1.32, -0.05), (1.16, 0.03), (1.05, 0.09), (1.0, 0.15), (0.985, SHT - 0.012), (0.965, SHT)]
st = lathe("stump", [(SR * a, z) for a, z in prof], bk, 260, ripple=lambda a, k: 1 + 0.055 * noise.noise(Vector((math.cos(a) * 2.2, math.sin(a) * 2.2, k * 0.12))) + 0.022 * noise.noise(Vector((math.cos(a) * 9, math.sin(a) * 9, k * 0.2))) + (0.16 * max(0, math.sin(a * 4 + 0.7)) * (1 - k / 5) ** 2))
tpv = []
for j in range(20):
    for i in range(120):
        a = 2 * math.pi * i / 120
        rr = SR * 0.965 * (1 + 0.055 * noise.noise(Vector((math.cos(a) * 2.2, math.sin(a) * 2.2, 0.60))) + 0.022 * noise.noise(Vector((math.cos(a) * 9, math.sin(a) * 9, 1.0)))) * (j / 19)
        tpv.append((rr * math.cos(a), rr * math.sin(a), SHT + 0.0016 * noise.noise(Vector((rr * 20 * math.cos(a), rr * 20 * math.sin(a), 2)))))
top = mesh("stumptop", tpv, [(j * 120 + i, j * 120 + (i + 1) % 120, (j + 1) * 120 + (i + 1) % 120, (j + 1) * 120 + i) for j in range(19) for i in range(120)], tp)
moss = mottled("moss", (0.014, 0.030, 0.006), (0.040, 0.070, 0.014), scale=80, rough=(0.95, 1.0), grain=1.0, dist=0.008)
ms = []
for (a, z, s_) in ((3.7, 0.16, 0.055), (3.9, 0.10, 0.075), (4.25, 0.055, 0.085), (5.5, 0.05, 0.070), (5.75, 0.10, 0.055), (3.45, 0.20, 0.035)):
    ms.append(ball("moss", s_, (SR * 1.0 * math.cos(a), SR * 1.0 * math.sin(a), z), moss, (1.0, 0.45, 0.8), 28))
    ms[-1].rotation_euler = (0, 0, a + math.pi / 2)
collect("stump", [st, top] + ms)

# ---------- the jar ----------
JX, JY, JZ = -0.015, -0.01, SHT + 0.002
gls = glass("jarg", (0.94, 0.985, 0.975), pass_through=(0.92, 0.95, 0.94))
JR, JH = 0.098, 0.255
jar = lathe("jar", [(0.0, 0.004), (JR * 0.86, 0.003), (JR * 0.97, 0.010), (JR, 0.026), (JR, JH * 0.70), (JR * 0.965, JH * 0.78), (JR * 0.82, JH * 0.865), (JR * 0.735, JH * 0.90), (JR * 0.735, JH * 0.985), (JR * 0.75, JH), (JR * 0.70, JH), (JR * 0.69, JH * 0.90), (JR * 0.77, JH * 0.855), (JR * 0.915, JH * 0.77), (JR * 0.95, JH * 0.69), (JR * 0.95, 0.030), (JR * 0.90, 0.014), (0.0, 0.012)], gls, 160)
outward(jar)
jar.location = (JX, JY, JZ)
subsurf(jar, 1)
twn = simple("twine", (0.34, 0.235, 0.125), 0.95, grain=0.9, scale=500, dist=0.0015)
tw = []
for k in range(4):
    z = JZ + JH * 0.905 - k * 0.0042
    tw.append(tube("twine", [(JX + (JR * 0.750) * math.cos(a), JY + (JR * 0.750) * math.sin(a), z + 0.001 * math.sin(a * 2 + k)) for a in [i / 48 * 2 * math.pi for i in range(48)]], 0.0024, twn, closed=True, res=4))
kx, ky, kz = JX + 0.030, JY - JR * 0.735, JZ + JH * 0.895
for s in (-1, 1):
    tw.append(tube("tbow", [(kx, ky, kz), (kx + s * 0.014, ky - 0.006, kz + 0.014), (kx + s * 0.030, ky - 0.006, kz + 0.005), (kx + s * 0.018, ky - 0.006, kz - 0.006), (kx, ky, kz)], 0.0021, twn, res=4))
    tw.append(tube("ttail", [(kx, ky, kz), (kx + s * 0.008, ky - 0.008, kz - 0.018), (kx + s * 0.015, ky - 0.010, kz - 0.044)], 0.0020, twn, res=4))
# grass and a few clover heads in the bottom of it
rn2 = random.Random(3)
ins = []
vs, fs = [], []
for _ in range(120):
    a, q = rn2.uniform(0, 6.28), JR * 0.80 * math.sqrt(rn2.random())
    p = Vector((JX + q * math.cos(a), JY + q * math.sin(a), JZ + 0.014))
    d = Vector((rn2.gauss(0, 0.5), rn2.gauss(0, 0.5), 1)).normalized() * rn2.uniform(0.02, 0.055)
    o = len(vs)
    vs += [p + Vector((-0.0013, 0, 0)), p + Vector((0.0013, 0, 0)), p + d]
    fs.append((o, o + 1, o + 2))
ins.append(mesh("jgrass", vs, fs, simple("jgrassm", (0.030, 0.070, 0.018), 0.6), False))
collect("jar", [jar] + tw + ins)
zinc = metal("zinc", (0.50, 0.50, 0.48), (0.28, 0.55), 60)


def lid(tag, at, rot):
    o = lathe("lid", [(0.0, 0.030), (JR * 0.70, 0.030), (JR * 0.775, 0.027), (JR * 0.800, 0.020), (JR * 0.800, 0.001), (JR * 0.785, 0.0), (JR * 0.780, 0.019), (0.0, 0.0215)], zinc, 160, ripple=lambda a, k: 1 + (0.010 * math.sin(a * 60) if 2 < k < 6 else 0))
    holes = []
    for k in range(7):
        a, q = (k * math.pi / 3, 0.030) if k else (0, 0)
        holes.append(lathe("hole", [(0.0, 0.0304), (0.0034, 0.0303)], simple("holem", (0.002, 0.002, 0.002), 1), 16))
        holes[-1].location = (q * math.cos(a), q * math.sin(a), 0)
    root = link(bpy.data.objects.new("lidroot", None))
    for x in [o] + holes:
        x.parent = root
    root.location = at
    root.rotation_euler = rot
    collect(tag, [o] + holes)


lid("lidon", (JX, JY, JZ + JH - 0.020), (0, 0, 0))
lid("lidoff", (0.155, -0.075, SHT + 0.0765 * 0 + 0.002), (math.radians(0), math.radians(0), 0.3))

# ---------- the nearest grass ----------
near = scatter(360, -1.15, 1.15, -1.02, -0.72)
collect("near", [blades("ng", [p for p in near if abs(p[0]) > 0.10 or rn.random() < 0.5], 0.33, 0.0052, 9, 0.42, 9, 0.35)])

# ---------- light: a sky still blue, a line of orange where the sun went ----------
w = bpy.data.worlds.new("w")
sc.world = w
w.use_nodes = True
nt = w.node_tree
bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
tc = nt.nodes.new("ShaderNodeTexCoord")
se = nt.nodes.new("ShaderNodeSeparateXYZ")
nt.links.new(tc.outputs["Generated"], se.inputs[0])
r = ramp(nt.nodes, [(0.0, (0.30, 0.115, 0.050)), (0.035, (0.34, 0.135, 0.075)), (0.10, (0.150, 0.085, 0.120)), (0.22, (0.034, 0.045, 0.110)), (0.55, (0.008, 0.014, 0.045))])
nt.links.new(se.outputs["Z"], r.inputs["Fac"])
# the sun went down in front of us: behind, the sky is plain night (or the jar mirrors a second sunset)
away = nt.nodes.new("ShaderNodeMapRange")
away.inputs["From Min"].default_value = 0.05
away.inputs["From Max"].default_value = 0.75
nt.links.new(se.outputs["Y"], away.inputs["Value"])
mxw = nt.nodes.new("ShaderNodeMixRGB")
mxw.inputs[1].default_value = (0.010, 0.015, 0.040, 1)
nt.links.new(away.outputs["Result"], mxw.inputs[0])
nt.links.new(r.outputs["Color"], mxw.inputs[2])
nt.links.new(mxw.outputs[0], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 1.15
area("skyfill", (0.8, -1.4, 2.4), (0, 0, 0.3), 1.6, 30, (0.45, 0.58, 1.0), glossy=False)
area("west", (-2.6, 3.2, 1.1), (0, 0, 0.35), 0.9, 70, (1.0, 0.46, 0.22))
inj = lamp("injar", (JX, JY, JZ + 0.115), 2.6, (1.0, 0.66, 0.20), 0.045)
inj.hide_render = True
inj.visible_camera = False
inj.visible_transmission = False
inj.visible_glossy = False
setup(exposure=0.45, look="Medium High Contrast", samples=200, bloom=-0.4, vignette=0.35)
anchor("jarTop", (JX, JY, JZ + JH))
anchor("jarBottom", (JX, JY - JR, JZ + 0.012))
anchor("jarL", (JX - JR, JY, JZ + 0.10))
anchor("jarR", (JX + JR, JY, JZ + 0.10))
anchor("mouthL", (JX - JR * 0.72, JY, JZ + JH))
anchor("mouthR", (JX + JR * 0.72, JY, JZ + JH))
anchor("lidon", (JX, JY, JZ + JH))
anchor("lidoff", (0.155, -0.075, SHT + 0.02))
anchor("horizon", (0, 40, 0.6))
anchor("stump", (0, -SR, SHT))
MV = ("jar", "lidon", "lidoff", "near")
plate("dusk", hide=MV)
cutout("jar", "jar", hide=("lidon", "lidoff", "near"))
cutout("lid-on", "lidon", hide=("jar", "lidoff", "near"))
cutout("lid-off", "lidoff", hide=("jar", "lidon", "near"), catcher=("stump",))
cutout("grass", "near", hide=("jar", "lidon", "lidoff"))
if "--test" in argv:
    plate("test-off", hide=("lidoff",))
if wanted("glow"):
    keep = bg.inputs["Strength"].default_value
    bg.inputs["Strength"].default_value = 0
    inj.hide_render = False
    plate("glow", hide=("lidon", "lidoff"), lamps=("injar",))
    bg.inputs["Strength"].default_value = keep
