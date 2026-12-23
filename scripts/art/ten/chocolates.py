"""
Box of Chocolates: a heart-shaped box on a dark table by candlelight, seen from above.

open (plate: the box open, six empty cups, the leaflet beside it); lid (cut-out: the lid on it, with its shadow),
lid-up (cut-out: the same lid in the hand); choc-0 … choc-5 (cut-outs, in their cups); and close to the eye, as
held up to be looked at: big-0 … big-5 whole, bite-0 … bite-5 with a bite out of them; leaf (cut-out: the
folded leaflet, with its shadow).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

CAM = Vector((0.0, -0.40, 0.69))
cam = camera(tuple(CAM), (0.0, 0.004, 0.0), lens=55, focus=(0, 0.0, 0.03), fstop=2.8)
# ---------- the table ----------
tb = wood("table", (0.010, 0.0055, 0.0035), (0.058, 0.028, 0.014), scale=5.0, rough=(0.22, 0.5))
collect("table", [box("table", (3, 2, 0.05), (0, 0.2, -0.025), tb, 0.002)])
# ---------- the box ----------
HW = 0.1130


def heart(scale=1.0, n=220, off=0.0):
    """A plump heart, point towards us. `off`: pushed in or out by so much, evenly."""
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        y = y * 0.93 + 1.6 * (abs(x) / 16) ** 2
        pts.append(Vector((x / 16 * HW, (y + 2.4) / 16 * HW * 0.98, 0)) * scale)
    # rounded: the notch and the point softened by a running average
    for _ in range(26):
        pts = [(pts[i - 1] + pts[i] * 2 + pts[(i + 1) % n]) / 4 for i in range(n)]
    if off:
        out = []
        for i in range(n):
            d = (pts[(i + 1) % n] - pts[i - 1]).normalized()
            out.append(pts[i] + Vector((d.y, -d.x, 0)) * -off)
        for _ in range(4):
            out = [(out[i - 1] + out[i] * 2 + out[(i + 1) % n]) / 4 for i in range(n)]
        pts = out
    return pts


def wallm(name, rings, m, close_bottom=False, close_top=False):
    """Rings of the heart at heights: [(offset, z), …], joined up."""
    n = 220
    vs = []
    for off, z in rings:
        vs += [Vector((p.x, p.y, z)) for p in heart(1.0, n, off)]
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(rings) - 1) for i in range(n)]
    if close_bottom:
        fs.append(tuple(range(n)))
    if close_top:
        fs.append(tuple(range((len(rings) - 1) * n, len(rings) * n)))
    return mesh(name, vs, fs, m)


redp = mottled("redpaper", (0.150, 0.006, 0.013), (0.215, 0.010, 0.019), scale=40, rough=(0.30, 0.42), grain=0.10, dist=0.0004, Coat_Weight=0.35, Coat_Roughness=0.2)
goldp = metal("goldfoil", (0.83, 0.55, 0.20), (0.18, 0.36), 60)
inner = paper("innerp", (0.055, 0.018, 0.012), rough=0.8)
SH = 0.030
base = [wallm("tray", [(-0.001, 0.0), (0.0, 0.001), (0.0, SH), (-0.0006, SH + 0.0006), (-0.0022, SH + 0.0006), (-0.0026, SH), (-0.0026, 0.0022)], redp),
        wallm("trim", [(0.0004, SH - 0.0050), (0.0010, SH - 0.0045), (0.0010, SH - 0.0020), (0.0004, SH - 0.0015)], goldp),
        wallm("floor", [(-0.0024, 0.0022)], inner, True)]
collect("tray", base)
# the lid: a shallow heart, padded with satin, a ribbon across it and a bow
satin = fabric("satin", (0.300, 0.010, 0.022), (0.200, 0.006, 0.014), scale=500, sheen=0.9, grain=0.12, dist=0.0003, rough=0.42)
LZ = SH - 0.013
n = 220
lidr = [(0.0026, LZ), (0.0034, LZ + 0.0008), (0.0034, LZ + 0.0190), (0.0026, LZ + 0.0200)]
lid = [wallm("lidwall", lidr, redp), wallm("lidtrim", [(0.0036, LZ + 0.0010), (0.0043, LZ + 0.0014), (0.0043, LZ + 0.0040), (0.0036, LZ + 0.0044)], goldp)]
edge_ = heart(1.0, n, 0.0024)
mid_ = Vector((0, 0.012, 0))
vs = []
RINGS = 26
for k in range(RINGS):
    t = k / (RINGS - 1)
    q = 1 - t
    for p in edge_:
        d_ = p - mid_
        # the notch between the lobes is drawn down, as satin is where it is tucked
        tuck = 0.0050 * math.exp(-((p.x / 0.018) ** 2)) * (1 if p.y > 0.02 else 0) * q ** 2
        vs.append((mid_.x + d_.x * q, mid_.y + d_.y * q, LZ + 0.0198 + 0.0160 * (1 - q ** 3.2) ** 0.62 - tuck))
pad = mesh("pad", vs, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(RINGS - 1) for i in range(n)], satin)
lid.append(pad)
TOPZ = LZ + 0.0198 + 0.0155


def ribbon(name, line, up, w, m):
    vs = []
    for i, p in enumerate(line):
        d = (line[min(i + 1, len(line) - 1)] - line[max(0, i - 1)]).normalized()
        s_ = d.cross(up(i)).normalized()
        for k in range(5):
            q = -1 + k / 2
            vs.append(p + s_ * (w / 2 * q) - up(i) * 0.0006 * q * q)
    return subsurf(solid(mesh(name, vs, grid(5, len(line)), m), 0.0005), 1)


gsat = mottled("goldsatin", (0.52, 0.31, 0.10), (0.72, 0.47, 0.18), scale=120, rough=(0.26, 0.40), grain=0.10, dist=0.0002, Sheen_Weight=0.4, Specular_IOR_Level=0.8)
from mathutils.bvhtree import BVHTree
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
tree_ = [BVHTree.FromObject(o, dg) for o in (pad, lid[0])]


def on_lid(x, y):
    best = LZ
    for t in tree_:
        h = t.ray_cast(Vector((x, y, 0.5)), Vector((0, 0, -1)))
        if h[0]:
            best = max(best, h[0].z)
    return best


BX, BY = 0.026, 0.036
a0 = math.radians(-38)
dirv = Vector((math.cos(a0), math.sin(a0), 0))
line = []
for i in range(120):
    s_ = -0.16 + 0.32 * i / 119
    p = Vector((BX, BY, 0)) + dirv * s_
    z = on_lid(p.x, p.y)
    if z > LZ + 0.001:
        line.append(Vector((p.x, p.y, z + 0.0008)))
e0, e1 = line[0], line[-1]
line = [Vector((e0.x, e0.y, LZ + 0.001)) - dirv * 0.0016, Vector((e0.x, e0.y, (LZ + e0.z) / 2)) - dirv * 0.0018] + line + [Vector((e1.x, e1.y, (LZ + e1.z) / 2)) + dirv * 0.0018, Vector((e1.x, e1.y, LZ + 0.001)) + dirv * 0.0016]
lid.append(ribbon("band", line, lambda i: Vector((0, 0, 1)) if 3 < i < len(line) - 4 else (Vector((0, 0, 0.4)) + dirv * (-1 if i <= 3 else 1)).normalized(), 0.0165, gsat))
bz = on_lid(BX, BY) + 0.002
sd = Vector((-dirv.y, dirv.x, 0))
c0 = Vector((BX, BY, bz))


def loop(ang, ln, hgt, w):
    d = Vector((math.cos(ang), math.sin(ang), 0))
    pts = []
    for i in range(34):
        t = i / 33 * 2 * math.pi
        r_ = (1 - math.cos(t)) / 2
        pts.append(c0 + d * (ln * r_ ** 0.8) + Vector((0, 0, 0.004 + hgt * (0.5 + 0.5 * math.sin(t)) * (0.25 + 0.75 * r_))))
    return ribbon("loop", pts, lambda i: Vector((0, 0, 1)) * math.cos(i / 33 * 2 * math.pi + math.pi / 2) * -1 + d * math.sin(i / 33 * 2 * math.pi + math.pi / 2) * 1.0 + Vector((0, 0, 0.001)), w, gsat)


for (da, ln, hg) in ((0.55, 0.040, 0.018), (-0.55, 0.040, 0.018), (math.pi - 0.55, 0.040, 0.018), (math.pi + 0.55, 0.040, 0.018)):
    lid.append(loop(a0 + da, ln, hg, 0.0145))
lid.append(ball("knot", 0.0078, c0 + Vector((0, 0, 0.008)), gsat, (1.1, 1.0, 0.85), 24))
for (da, ln) in ((math.pi / 2 + 0.35, 0.052), (-math.pi / 2 + 0.25, 0.056)):
    d = Vector((math.cos(a0 + da), math.sin(a0 + da), 0))
    pts = []
    for i in range(18):
        t = i / 17
        p = c0 + d * (0.004 + ln * t) + sd.cross(Vector((0, 0, 1))) * 0.004 * math.sin(t * 5)
        pts.append(Vector((p.x, p.y, on_lid(p.x, p.y) + 0.0016 + 0.0035 * abs(math.sin(t * 6)))))
    lid.append(ribbon("tail", pts, lambda i: Vector((0, 0, 1)), 0.0135, gsat))
collect("lid", lid)

# ---------- six cups ----------
SPOT = [(-0.0555, 0.0400), (0.0555, 0.0400), (0.0, 0.0165), (-0.0480, -0.0110), (0.0480, -0.0110), (0.0, -0.0390)]
cupm = mottled("cupm", (0.50, 0.30, 0.105), (0.70, 0.46, 0.18), scale=200, rough=(0.30, 0.45), metal=0.75, grain=0.05, dist=0.0003)
cups = []
for k, (x, y) in enumerate(SPOT):
    c_ = lathe("cup", [(0.0, 0.0030), (0.0160, 0.0030), (0.0172, 0.0040), (0.0205, 0.0130), (0.0222, 0.0195)], cupm, 288, ripple=lambda a, j: 1 + (0.030 * math.sin(a * 36) * min(1, j / 2.0) if j > 1 else 0))
    c_.location = (x, y, 0)
    solid(c_, 0.00025)
    cups.append(c_)
collect("cups", cups)

# ---------- six chocolates ----------
def choc(name, a, c, rough=(0.22, 0.38), **kw):
    return mottled(name, a, c, scale=60, rough=rough, grain=0.05, dist=0.0005, Subsurface_Weight=0.08, Subsurface_Scale=0.002, Coat_Weight=0.25, Coat_Roughness=0.2, **kw)


milk = choc("milk", (0.115, 0.042, 0.016), (0.165, 0.064, 0.026))
darkc = choc("darkc", (0.030, 0.0105, 0.0060), (0.050, 0.019, 0.010))
whitec = choc("whitec", (0.66, 0.50, 0.30), (0.78, 0.62, 0.40))
cocoa = mottled("cocoa", (0.060, 0.024, 0.011), (0.150, 0.066, 0.031), scale=240, rough=(0.9, 1.0), grain=1.0, dist=0.0016)
leafg = metal("goldleaf", (0.90, 0.62, 0.22), (0.20, 0.45), 300)
berry = simple("berry", (0.42, 0.018, 0.045), 0.5, grain=0.6, scale=600, dist=0.0008, Subsurface_Weight=0.3, Subsurface_Scale=0.002)
nutm = mottled("nut", (0.20, 0.080, 0.026), (0.46, 0.235, 0.090), scale=130, rough=(0.45, 0.6), grain=0.3, dist=0.0006)
R = 0.0172
FILL = [(0.075, 0.028, 0.012), (0.56, 0.255, 0.060), (0.36, 0.016, 0.050), (0.60, 0.42, 0.22), (0.50, 0.040, 0.085), (0.27, 0.125, 0.045)]


def make(k, at, tag, bitten=False, scale=1.0):
    """Chocolate k with its middle at `at` (it sits upright on z), all its trimmings with it."""
    o = []
    if k == 0:                                        # a truffle rolled in cocoa
        body = ball("c", R * 0.98, (0, 0, 0), cocoa, seg=96)
        bpy.context.view_layer.update()
        for v in body.data.vertices:
            d = v.co.normalized()
            v.co *= 1 + 0.040 * noise.noise(d * 2.2) + 0.022 * noise.noise(d * 7)
        shell = cocoa
    elif k == 1:                                      # a milk square, white lines over it
        body = box("c", (R * 1.86, R * 1.86, R * 1.30), (0, 0, -R * 0.12), milk, R * 0.20, seg=6)
        shell = milk
        for j in range(5):
            x = -R * 0.56 + j * R * 0.28
            o.append(tube("line", [(x - R * 0.17, -R * 0.915, R * 0.36), (x - R * 0.16, -R * 0.84, R * 0.505), (x - R * 0.13, -R * 0.70, R * 0.545), (x - R * 0.05, -R * 0.25, R * 0.548), (x + R * 0.06, R * 0.30, R * 0.548), (x + R * 0.13, R * 0.70, R * 0.545), (x + R * 0.16, R * 0.84, R * 0.505), (x + R * 0.17, R * 0.915, R * 0.36)], R * 0.046, whitec, res=5))
    elif k == 2:                                      # a dark heart
        n_ = 90
        pts = []
        for i in range(n_):
            t = 2 * math.pi * i / n_
            pts.append(Vector((16 * math.sin(t) ** 3, 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 1.8, 0)) / 16 * R * 1.16)
        for _ in range(4):
            pts = [(pts[i - 1] + pts[i] * 2 + pts[(i + 1) % n_]) / 4 for i in range(n_)]
        vs, prof = [], [(0.92, -0.62), (0.985, -0.55), (1.0, -0.35), (0.985, 0.05), (0.93, 0.30), (0.82, 0.45), (0.62, 0.54), (0.34, 0.585), (0.10, 0.60)]
        for (s_, z) in prof:
            vs += [Vector((p.x * s_, p.y * s_, z * R)) for p in pts]
        fs = [(j * n_ + i, j * n_ + (i + 1) % n_, (j + 1) * n_ + (i + 1) % n_, (j + 1) * n_ + i) for j in range(len(prof) - 1) for i in range(n_)]
        fs += [tuple(range(n_ - 1, -1, -1)), tuple(range((len(prof) - 1) * n_, len(prof) * n_))]
        body = mesh("c", vs, fs, darkc)
        shell = darkc
    elif k == 3:                                      # a dark dome with a scrap of gold leaf
        body = lathe("c", [(0.0, -0.72 * R), (0.90 * R, -0.72 * R), (0.99 * R, -0.62 * R), (1.0 * R, -0.35 * R), (0.93 * R, 0.10 * R), (0.74 * R, 0.46 * R), (0.44 * R, 0.68 * R), (0.0, 0.76 * R)], darkc, 96)
        subsurf(body, 2)
        shell = darkc
        rn = random.Random(5)
        vs, m_ = [], 13
        for j in range(m_):
            for i in range(m_):
                x, y = (-0.30 + 0.60 * i / (m_ - 1)) * R, (-0.24 + 0.52 * j / (m_ - 1)) * R
                q = math.sqrt(x * x + y * y) / R
                vs.append((x + 0.05 * R * noise.noise(Vector((i * 0.9, j * 0.9, 1))), y + 0.05 * R * noise.noise(Vector((i * 0.9, j * 0.9, 6))), (0.765 - 0.42 * q * q + 0.045 * abs(noise.noise(Vector((i * 0.7, j * 0.7, 9))))) * R))
        def on_leaf(f):
            i, j = f[0] % m_ - m_ / 2 + 0.5, f[0] // m_ - m_ / 2 + 0.5
            a = math.atan2(j, i)
            return math.hypot(i * 1.15, j) < (m_ / 2) * (0.72 + 0.30 * noise.noise(Vector((math.cos(a) * 1.9, math.sin(a) * 1.9, 4)))) and rn.random() > 0.04
        o.append(mesh("leaf", vs, [f for f in grid(m_, m_) if on_leaf(f)], leafg))
    elif k == 4:                                      # white chocolate, raspberry crumbs
        body = lathe("c", [(0.0, -0.70 * R), (0.88 * R, -0.70 * R), (0.98 * R, -0.60 * R), (1.0 * R, -0.20 * R), (0.95 * R, 0.28 * R), (0.80 * R, 0.47 * R), (0.55 * R, 0.54 * R), (0.0, 0.55 * R)], whitec, 96)
        subsurf(body, 2)
        shell = whitec
        rn = random.Random(9)
        for _ in range(34):
            a = rn.uniform(0, 6.283)
            q = 0.66 * math.sqrt(rn.random()) * R
            o.append(ball("crumb", rn.uniform(0.035, 0.095) * R, (q * math.cos(a), q * math.sin(a), 0.57 * R), berry, (1, rn.uniform(0.6, 1), 0.8), 10))
    else:                                             # milk, a whole hazelnut on top
        body = lathe("c", [(0.0, -0.70 * R), (0.90 * R, -0.70 * R), (1.0 * R, -0.58 * R), (0.98 * R, -0.20 * R), (0.84 * R, 0.16 * R), (0.62 * R, 0.30 * R), (0.0, 0.32 * R)], milk, 96, ripple=lambda a, j: 1 + (0.055 * math.sin(a * 9) if 1 < j < 5 else 0))
        subsurf(body, 2)
        shell = milk
        o.append(ball("hazel", 0.46 * R, (0, 0, 0.50 * R), nutm, (1, 1, 1.05), 40))
    if bitten:
        # what is inside: a shell as thick as real chocolate's, then the filling
        fm, N, L = mat(f"fill{k}")
        b = bsdf(N)
        tc = N.new("ShaderNodeTexCoord")
        tc.object = body
        ln = N.new("ShaderNodeVectorMath")
        ln.operation = "LENGTH" if k not in (1,) else "ABSOLUTE"
        sc_ = N.new("ShaderNodeVectorMath")
        sc_.operation = "MULTIPLY"
        dims = {0: (1.0, 1.0, 1.0), 1: (0.93, 0.93, 0.65), 2: (1.08, 1.0, 0.66), 3: (1.02, 1.02, 0.80), 4: (1.05, 1.05, 0.72), 5: (1.08, 1.08, 0.72)}[k]
        sc_.inputs[1].default_value = tuple(1 / (d * R) for d in dims)
        L.new(tc.outputs["Object"], sc_.inputs[0])
        L.new(sc_.outputs[0], ln.inputs[0])
        if k == 1:
            sp = N.new("ShaderNodeSeparateXYZ")
            L.new(ln.outputs[0], sp.inputs[0])
            m1, m2 = N.new("ShaderNodeMath"), N.new("ShaderNodeMath")
            m1.operation = m2.operation = "MAXIMUM"
            L.new(sp.outputs[0], m1.inputs[0])
            L.new(sp.outputs[1], m1.inputs[1])
            L.new(m1.outputs[0], m2.inputs[0])
            L.new(sp.outputs[2], m2.inputs[1])
            dist = m2.outputs[0]
        else:
            dist = ln.outputs["Value"]
        sh = {0: (0.050, 0.018, 0.009), 1: (0.13, 0.050, 0.020), 2: (0.040, 0.014, 0.008), 3: (0.040, 0.014, 0.008), 4: (0.72, 0.56, 0.35), 5: (0.13, 0.050, 0.020)}[k]
        r_ = ramp(N, [(0.0, FILL[k]), (0.795, FILL[k]), (0.825, sh), (1.0, sh)])
        L.new(dist, r_.inputs["Fac"])
        L.new(r_.outputs["Color"], b.inputs["Base Color"])
        setp(b, Roughness={0: 0.5, 1: 0.22, 2: 0.30, 3: 0.6, 4: 0.42, 5: 0.7}[k], Subsurface_Weight=0.25, Subsurface_Scale=0.003)
        bump(N, L, b, tnoise(N, L, 520, 6, 0.7), {5: 0.9, 3: 0.6}.get(k, 0.35), 0.0010)
        cutters = []
        for (cx, cy, cz, cr) in ((1.02, -0.62, 0.62, 0.80), (0.50, -1.10, 0.60, 0.74), (1.26, 0.02, 0.58, 0.70), (1.05, -0.98, -0.10, 0.86), (0.02, -1.36, 0.45, 0.58)):
            c_ = ball("tooth", cr * R, (cx * R, cy * R, cz * R), fm, seg=48)
            cutters.append(c_)
        flat = []
        for ob in o:                 # a curve cannot be cut: made a mesh first
            if ob.type == "CURVE":
                bpy.context.view_layer.update()
                me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
                new = link(bpy.data.objects.new(ob.name, me))
                bpy.data.objects.remove(ob)
                ob = new
            flat.append(ob)
        o = flat
        for ob in [body] + o:
            for c_ in cutters:
                md = ob.modifiers.new("bite", "BOOLEAN")
                md.object = c_
                md.operation = "DIFFERENCE"
                md.solver = "EXACT"
                md.material_mode = "TRANSFER"
        for c_ in cutters:
            c_.hide_render = True
            c_.hide_viewport = False
            c_["cutter"] = 1
        if k == 0 or k == 4:
            pass
    else:
        cutters = []
    root = link(bpy.data.objects.new("root", None))
    for x in [body] + o + cutters:
        x.parent = root
    root.location = at
    root.scale = (scale,) * 3
    collect(tag, [body] + [x for x in o])
    return root


ROT = [0.3, 0.42, -0.15, 0.2, 0.0, 0.6]
for k, (x, y) in enumerate(SPOT):
    r_ = make(k, (x, y, 0.0165), f"choc{k}")
    r_.rotation_euler = (0, 0, ROT[k])
# held up: on the way to the eye, tipped so that its face shows
look = (Vector((0, 0.004, 0)) - CAM).normalized()
HOLD = CAM + look * 0.285 + Vector((0, 0.012, 0.006))
for k in range(6):
    for bit in (False, True):
        r_ = make(k, HOLD, f"{'bite' if bit else 'big'}{k}", bit)
        r_.rotation_euler = (math.radians(4), math.radians(-4), 0.25 if k == 1 else 0.0)
        if k == 5:
            r_.rotation_euler = (math.radians(12), 0, 0)

# ---------- the leaflet ----------
crm = paper("cream", (0.80, 0.71, 0.55), rough=0.8, grain=0.25)
LX, LY = 0.018, 0.158
vs = []
for lay, (w, h_, lift, z0) in enumerate(((0.118, 0.066, 0.0, 0.0006), (0.118, 0.066, 0.011, 0.0012))):
    for j in range(14):
        t = j / 13
        for i in range(20):
            x = -w / 2 + w * i / 19
            vs.append((LX + x, LY - h_ / 2 + h_ * t, z0 + lift * (1 - t) ** 1.6 + 0.0006 * math.sin(x * 60 + lay)))
leaf = [solid(mesh("leafA", vs[:280], grid(20, 14), crm), 0.0003), solid(mesh("leafB", vs[280:], grid(20, 14), crm), 0.0003)]
for o in leaf:
    o.rotation_euler = (0, 0, 0)
root = link(bpy.data.objects.new("leafroot", None))
root.location = (LX, LY, 0)
for o in leaf:
    o.parent = root
    o.matrix_parent_inverse = Matrix.Translation((-LX, -LY, 0))
root.rotation_euler = (0, 0, math.radians(5))
collect("leaf", leaf)

# ---------- round it: rose petals, a candle out of the picture, a cup's edge ----------
pet = mottled("petal", (0.150, 0.004, 0.012), (0.300, 0.012, 0.028), scale=60, rough=(0.45, 0.6), grain=0.15, dist=0.0005, Sheen_Weight=0.5, Subsurface_Weight=0.2, Subsurface_Scale=0.002)
rn = random.Random(12)
extras = []
for (x, y, a, s_) in ((-0.135, 0.105, 0.4, 1.0), (-0.112, 0.140, 2.2, 0.85), (0.150, -0.075, 1.2, 1.0), (-0.128, -0.100, 3.6, 0.9), (0.118, -0.128, 5.0, 0.8), (0.215, 0.075, 0.9, 1.0), (-0.235, -0.030, 4.2, 1.05), (0.255, -0.110, 2.8, 0.9), (-0.290, 0.120, 5.6, 1.0), (0.330, 0.050, 3.2, 1.0), (-0.350, -0.120, 1.1, 0.9)):
    vs = []
    for j in range(16):
        t = j / 15
        w = 0.0165 * math.sin(math.pi * min(1, 0.06 + 0.94 * t) ** 0.75) + 0.002
        for i in range(13):
            q = -1 + i / 6
            vs.append((q * w * s_, (t - 0.5) * 0.034 * s_, (0.0012 + 0.0075 * q * q * (0.4 + 0.6 * t) + 0.0055 * (2 * t - 1) ** 2 + 0.0009 * math.sin(t * 9 + q * 3)) * s_))
    p_ = subsurf(solid(mesh("petal", vs, grid(13, 16), pet), 0.00035), 1)
    p_.location = (x, y, 0.0004)
    p_.rotation_euler = (rn.uniform(-0.1, 0.1), rn.uniform(-0.1, 0.1), a)
    extras.append(p_)
collect("extras", extras)
candle((-0.300, 0.205, 0.0), 0.075, 0.028, power=1.6, tag="extras")
candle((0.345, 0.225, 0.0), 0.095, 0.026, power=1.6, tag="extras")

# ---------- light ----------
world((0.016, 0.011, 0.010), 0.5)
area("key", (-0.52, 0.44, 0.60), (0, 0, 0.01), 0.18, 7.5, (1.0, 0.70, 0.42))
area("fill", (0.70, -0.30, 0.70), (0, 0, 0), 0.5, 2.2, (1.0, 0.60, 0.42))
area("rim", (0.35, 0.60, 0.30), (0, 0, 0.03), 0.14, 3.0, (1.0, 0.58, 0.28))
heldl = area("heldl", HOLD + Vector((-0.16, 0.05, 0.10)), HOLD, 0.05, 0.42, (1.0, 0.74, 0.48))
heldf = area("heldf", HOLD + Vector((0.14, -0.10, 0.07)), HOLD, 0.08, 0.16, (1.0, 0.72, 0.52))
setup(exposure=0.15, samples=200)

BIG = tuple(f"{a}{k}" for a in ("big", "bite") for k in range(6))
IN = tuple(f"choc{k}" for k in range(6))
for k, (x, y) in enumerate(SPOT):
    anchor(f"choc{k}", (x, y, 0.0165))
    anchor(f"choc{k}r", (x + 0.022, y, 0.0165))
anchor("hold", tuple(HOLD))
anchor("lid", (0, 0.004, TOPZ))
anchor("lidTop", (0, 0.095, TOPZ - 0.01))
anchor("lidBottom", tuple(min(heart(), key=lambda p: p.y)))
anchor("boxL", (-HW, 0.03, SH))
anchor("boxR", (HW, 0.03, SH))
R5 = Matrix.Rotation(math.radians(5), 3, "Z")
anchor("leaf", [tuple(Vector((LX, LY, 0.006)) + R5 @ Vector(q)) for q in ((-0.059, 0.033, 0), (0.059, 0.033, 0), (0.059, -0.033, 0.004), (-0.059, -0.033, 0.004))])


def lamps_for_hand(on):
    for o in (heldl, heldf):
        o.hide_render = not on


lamps_for_hand(False)
plate("open", hide=BIG + IN + ("lid", "leaf"))
cutout("lid", "lid", hide=BIG + IN + ("leaf",), catcher=("table", "tray"))
for k in range(6):
    cutout(f"choc-{k}", f"choc{k}", hide=BIG + ("lid", "leaf"), holdout=("cups",))
cutout("leaf", "leaf", hide=BIG + IN + ("lid",), catcher=("table",))
if "--test" in argv:
    plate("test-closed", hide=BIG)
    plate("test-full", hide=BIG + ("lid",))
cam.data.dof.use_dof = False
lamps_for_hand(True)
for k in range(6):
    for a in ("big", "bite"):
        cutout(f"{a}-{k}", f"{a}{k}", hide=tuple(b for b in BIG if b != f"{a}{k}") + ("lid", "leaf"))
