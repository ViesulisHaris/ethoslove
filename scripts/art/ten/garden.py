"""
Build a Snowman: a snowed-in front garden at night, the house behind with its windows lit.

garden (plate, the empty lawn); man-1, man-2, man-3 (cut-outs with their shadow: one, two, three balls);
body (one ball where the first is rolled, for the page to turn snow under its light);
and what he wears: lie-x (on the snow, waiting), free-x (in the hand), on-x (on him, with its shadow):
arms, coal, carrot, scarf, hat. sign (cut-out with its shadow); sign-paint (its boards, painted all over).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

camera((0.0, -5.4, 1.28), (0.0, 0.0, 0.70), lens=57, focus=(0, -0.75, 0.4), fstop=1.15)
white = snow("snow", (0.78, 0.84, 0.94), 3.2)
packed = snow("packed", (0.80, 0.85, 0.94), 7.0)


def gz(x, y):
    """How high the snow lies: flat where the ball is rolled, drifting up at the back."""
    far = max(0, y - 1.2)
    q = Vector((x * 0.45, y * 0.45, 5))
    lie = min(1, max(0, (abs(x) - 1.0) / 1.5)) + min(1, far / 2)
    return 0.05 * noise.noise(q) * lie * 2.4 + 0.012 * far + 0.010 * noise.noise(Vector((x * 2.6, y * 2.2, 1))) + 0.004 * noise.noise(Vector((x * 7.1, y * 6.2, 4)))


nu, nv = 260, 200
vs = [(-14 + 28 * i / (nu - 1), y, gz(-14 + 28 * i / (nu - 1), y)) for j in range(nv) for y in [-5.3 + 26 * (j / (nv - 1)) ** 1.5] for i in range(nu)]
lawn = mesh("lawn", vs, grid(nu, nv), white)
collect("lawn", [lawn])
back = []
# ---------- the house ----------
HX, HY = -1.55, 9.0
wall = mottled("siding", (0.050, 0.060, 0.080), (0.085, 0.098, 0.125), scale=3, rough=(0.6, 0.8), grain=0.2, dist=0.01)
back.append(box("house", (6.4, 3.6, 3.0), (HX, HY + 1.8, 1.5), wall))
for k in range(20):
    back.append(box("board", (6.42, 0.03, 0.02), (HX, HY - 0.005, 0.15 + k * 0.15), wall))
back.append(mesh("gablew", [(HX - 3.2, HY, 3.0), (HX + 3.2, HY, 3.0), (HX, HY, 5.3)], [(0, 1, 2)], wall, False))
for s in (-1, 1):
    a = math.atan2(2.3, 3.2)
    back.append(box("roof", (4.5, 4.6, 0.34), (HX + s * 1.78, HY + 1.7, 4.36), white, 0.13, (0, s * a, 0)))
trim = simple("trim", (0.62, 0.62, 0.62), 0.6)
glow = emit("winlight", (1.0, 0.56, 0.20), 5.5)
gm, N, L = mat("paneglow")
out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
N.remove(bsdf(N))
e = N.new("ShaderNodeEmission")
r = ramp(N, [(0.35, (0.85, 0.30, 0.07)), (0.7, (1.0, 0.62, 0.26))])
L.new(tnoise(N, L, 1.6, 3), r.inputs["Fac"])
L.new(r.outputs["Color"], e.inputs["Color"])
e.inputs["Strength"].default_value = 2.1
L.new(e.outputs[0], out.inputs["Surface"])


def window(x, z, w, h):
    back.append(box("pane", (w, 0.03, h), (x, HY - 0.02, z), gm))
    for dx in (-w / 2, 0, w / 2):
        back.append(box("bar", (0.07, 0.09, h + 0.10), (x + dx, HY - 0.05, z), trim))
    for dz in (-h / 2, 0, h / 2):
        back.append(box("bar", (w + 0.10, 0.09, 0.07), (x, HY - 0.05, z + dz), trim))
    back.append(box("sill", (w + 0.3, 0.22, 0.13), (x, HY - 0.12, z - h / 2 - 0.02), white, 0.05))


window(HX - 1.95, 1.65, 1.15, 1.35)
window(HX + 1.95, 1.65, 1.15, 1.35)
window(HX, 3.75, 0.95, 1.0)
back.append(box("door", (1.0, 0.08, 2.1), (HX, HY - 0.02, 1.10), simple("doorp", (0.16, 0.014, 0.018), 0.45)))
for s in (-1, 1):
    back.append(box("jamb", (0.10, 0.12, 2.2), (HX + s * 0.55, HY - 0.04, 1.12), trim))
back.append(box("lintel", (1.3, 0.14, 0.12), (HX, HY - 0.04, 2.24), trim))
wr = []
for i in range(26):
    a = i / 26 * 2 * math.pi
    wr.append((HX + 0.26 * math.cos(a), HY - 0.12, 1.55 + 0.26 * math.sin(a)))
back.append(tube("wreath", wr, 0.075, simple("wreathg", (0.012, 0.045, 0.018), 0.8, grain=0.9, scale=40, dist=0.05), closed=True))
back.append(box("step", (1.9, 0.9, 0.16), (HX, HY - 0.4, 0.10), white, 0.05))
for s in (-1, 1):
    back.append(ball("porch", 0.085, (HX + s * 0.85, HY - 0.14, 1.95), glow, seg=16))
    lamp("porchl", (HX + s * 0.85, HY - 0.35, 1.95), 26, (1.0, 0.56, 0.22), 0.08)
for x in (HX - 1.95, HX + 1.95):
    area("spill", (x, HY - 0.3, 1.6), (x, HY - 4, 0), 1.1, 60, (1.0, 0.52, 0.18))
# ---------- firs with lights, a fence ----------
dark = mottled("green", (0.004, 0.012, 0.010), (0.014, 0.034, 0.024), scale=3.0, rough=(0.7, 0.9), grain=0.3, dist=0.03)


def tree(x, y, h, seed, lights=0):
    rnd = random.Random(seed)
    verts, faces, fm = [], [], []
    tiers = 22
    for t in range(tiers):
        k = t / (tiers - 1)
        z = h * (0.06 + 0.92 * k)
        rr0 = h * 0.24 * (1 - k) ** 0.85 + 0.03
        n = int(22 - 11 * k)
        for i in range(n):
            a = 2 * math.pi * (i + rnd.random() * 0.8) / n
            rr = rr0 * rnd.uniform(0.74, 1.12)
            dz = -h * 0.05 * rnd.uniform(0.7, 1.4)
            w = rr * rnd.uniform(0.17, 0.26)
            c, s = math.cos(a), math.sin(a)
            o = len(verts)
            verts += [(0, 0, z + h * 0.03), (c * rr * 0.6 - s * w, s * rr * 0.6 + c * w, z + dz * 0.35), (c * rr, s * rr, z + dz), (c * rr * 0.6 + s * w, s * rr * 0.6 - c * w, z + dz * 0.35), (c * rr * 0.58, s * rr * 0.58, z + dz * 0.1 + h * 0.014)]
            faces += [(o, o + 1, o + 4), (o + 1, o + 2, o + 4), (o, o + 4, o + 3), (o + 4, o + 2, o + 3)]
            fm += [1 if rnd.random() < 0.6 else 0] * 4
    ob = mesh("fir", verts, faces, dark, False)
    ob.data.materials.append(white)
    for p, k in zip(ob.data.polygons, fm):
        p.material_index = k
    ob.location = (x, y, gz(x, y) - 0.1)
    back.append(ob)
    for i in range(lights):
        k = (i + 0.5) / lights
        a = i * 2.399
        rr = (h * 0.24 * (1 - k * 0.94) ** 0.85) * 0.95
        if math.sin(a) > 0.35:
            continue
        back.append(ball("twinkle", 0.034, (x + rr * math.cos(a), y + rr * math.sin(a), gz(x, y) + h * (0.05 + 0.90 * k) - h * 0.03), bulb, seg=10))


bulb = emit("bulb", (1.0, 0.60, 0.24), 42)
tree(1.75, 5.6, 3.7, 3, 90)
tree(3.6, 7.2, 4.8, 5)
tree(5.4, 6.0, 3.9, 6)
tree(7.4, 8.4, 5.6, 7)
tree(-6.2, 6.6, 4.6, 8)
tree(-7.8, 8.2, 5.8, 9)
tree(10.0, 7.4, 5.0, 10)
tree(-10.2, 7.0, 4.6, 11)
lamp("treel", (1.75, 4.5, 1.6), 22, (1.0, 0.62, 0.28), 0.5)
fen = simple("fence", (0.34, 0.36, 0.40), 0.7, grain=0.3, scale=30, dist=0.004)
for i in range(74):
    x = -9.2 + i * 0.25
    if -2.45 < x < -0.65:
        continue
    y = 3.3
    back.append(box("picket", (0.10, 0.03, 0.72), (x, y, gz(x, y) + 0.32), fen, 0.006))
    back.append(ball("cap", 0.062, (x, y, gz(x, y) + 0.69), white, (1.0, 0.8, 0.55), 14))
for (x0, x1) in ((-9.3, -2.5), (-0.6, 9.3)):
    for z in (0.20, 0.50):
        back.append(box("rail", (x1 - x0, 0.03, 0.07), ((x0 + x1) / 2, 3.33, z + 0.03), fen))
        back.append(tube("railsnow", [(x0 + (x1 - x0) * i / 40, 3.32, z + 0.085 + 0.008 * math.sin(i * 1.7)) for i in range(41)], 0.026, white, res=4))
# a string of bulbs across the garden
n = 34
for i in range(n + 1):
    t = i / n
    x = -7.0 + 14.0 * t
    y = 4.4
    z = 2.62 + 0.36 * abs(math.sin(t * math.pi * 3.0 + 0.6)) * -1 + 0.25
    back.append(ball("strung", 0.036, (x, y, z), bulb, seg=12))
back.append(tube("wire", [(-7.0 + 14.0 * i / 90, 4.4, 2.92 - 0.36 * abs(math.sin(i / 90 * math.pi * 3.0 + 0.6))) for i in range(91)], 0.008, simple("wire", (0.01, 0.01, 0.01), 0.6), res=2))
collect("back", back)

# ---------- the snowman ----------
MX = -0.165
B = [(0.360, 0.335), (0.262, 0.835), (0.188, 1.198)]


def snowball(name, r, z, seed, lump=1.0, m=packed):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=(MX, 0, z), subdivisions=6)
    ob = bpy.context.active_object
    ob.name = name
    shade(ob)
    ob.data.materials.append(m)
    for v in ob.data.vertices:
        d = v.co.normalized()
        q = d * 1.7 + Vector((seed, 0, 0))
        k = 0.055 * noise.noise(q) + 0.030 * noise.noise(q * 2.4) + 0.013 * noise.noise(q * 6.0) + 0.006 * noise.noise(q * 14)
        v.co = d * r * (1 + k * lump)
        if v.co.z < -r * 0.86:
            v.co.z = -r * 0.86 - (v.co.z + r * 0.86) * -0.2
    return ob


for k, (r_, z_) in enumerate(B):
    o = [snowball(f"ball{k}", r_, z_, 3.0 + 5 * k)]
    # loose snow pressed into the join, and a skirt of it where he stands
    rn = random.Random(k)
    if k == 0:
        for i in range(46):
            a = i / 46 * 2 * math.pi
            q = rn.uniform(0.026, 0.060)
            o.append(ball("crumb", q, (MX + (r_ * 0.66 + rn.uniform(-0.01, 0.05)) * math.cos(a), (r_ * 0.66 + rn.uniform(-0.01, 0.05)) * math.sin(a), 0.012), packed, (1.2, 1.2, 0.7), 14))
    else:
        zj = z_ - r_ * 0.80
        for i in range(34):
            a = i / 34 * 2 * math.pi
            q = rn.uniform(0.016, 0.034)
            rr = r_ * 0.60
            o.append(ball("crumb", q, (MX + rr * math.cos(a), rr * math.sin(a), zj + rn.uniform(-0.012, 0.012)), packed, (1.2, 1.2, 0.8), 12))
    collect(f"b{k}", o)
plain = snow("plain", (0.82, 0.87, 0.95), 0.4)
collect("body", [ball("body", B[0][0], (MX, 0, B[0][1]), plain, seg=96)])

# ---------- what he wears, on him; each has a twin on the snow ----------
twigm = simple("twigm", (0.045, 0.026, 0.016), 0.8, grain=0.8, scale=120, dist=0.004)
coalm = mottled("coal", (0.006, 0.006, 0.007), (0.026, 0.026, 0.030), scale=60, rough=(0.25, 0.6), grain=0.9, dist=0.006)
carrotm = mottled("carrot", (0.52, 0.130, 0.012), (0.74, 0.235, 0.025), scale=24, rough=(0.4, 0.6), grain=0.4, dist=0.004, stretch=(1, 1, 5))
r1, z1 = B[1]
r2, z2 = B[2]


def lump(p, r, seed, m=coalm):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=p, subdivisions=3)
    ob = bpy.context.active_object
    ob.data.materials.append(m)
    for v in ob.data.vertices:
        d = v.co.normalized()
        v.co = d * r * (1 + 0.30 * noise.noise(d * 1.8 + Vector((seed, 0, 0))) + 0.10 * noise.noise(d * 5 + Vector((seed, 3, 0))))
    return ob


def on_ball(k, az, el, out=0.0):
    """A point on ball k: az from straight at us, el up."""
    r, z = B[k]
    q = r * 1.0 + out
    return Vector((MX + q * math.sin(az) * math.cos(el), -q * math.cos(az) * math.cos(el), z + q * math.sin(el)))


def arms(base):
    o = []
    for s in (-1, 1):
        a = Vector((MX + s * r1 * 0.80, -0.03, z1 + 0.05)) if base is None else base + Vector((s * 0.02, s * 0.05, 0.02))
        d = Vector((s * 0.80, -0.12, 0.60)).normalized() if base is None else Vector((1.0, 0.18 * s, 0.05)).normalized()
        if base is not None:
            a = a - d * 0.24
        up = Vector((0, 0, 1)) if base is None else Vector((0, 1, 0.25))
        L_ = 0.38
        main = [a + d * (L_ * i / 8) + up * (0.022 * math.sin(i * 1.3)) for i in range(9)]
        o.append(tube("arm", main, 0.0135, twigm, res=4, radii=[1.15 - 0.07 * i for i in range(9)]))
        tip = main[7]
        side = d.cross(Vector((0, 1, 0)) if base is None else Vector((0, 0, 1))).normalized()
        for (q, ln) in ((0.75, 0.13), (-0.65, 0.12), (0.15, 0.14)):
            e_ = (d + side * q).normalized()
            o.append(tube("finger", [tip, tip + e_ * ln * 0.5 + up * 0.006, tip + e_ * ln], 0.0078, twigm, res=3, radii=[1.1, 0.9, 0.6]))
        k_ = main[4]
        o.append(tube("spur", [k_, k_ + (d * 0.6 + side * -s * 0.8).normalized() * 0.07], 0.007, twigm, res=3, radii=[1, 0.6]))
    return o


def coal(base):
    o = []
    if base is None:
        ps = [on_ball(2, s * 0.36, 0.26, -0.004) for s in (-1, 1)]
        ps += [on_ball(2, a, -0.22 - 0.17 * math.cos(a * 2.3), -0.005) for a in (-0.52, -0.27, 0.0, 0.27, 0.52)]
        rs = [0.0255, 0.0255, 0.0135, 0.0150, 0.0155, 0.0150, 0.0135]
        ps += [on_ball(1, 0.0, e_, -0.004) for e_ in (0.42, 0.12, -0.18)]
        rs += [0.0235, 0.0245, 0.0235]
    else:
        rn = random.Random(4)
        rs = [0.0255, 0.0255, 0.0135, 0.0150, 0.0155, 0.0150, 0.0135, 0.0235, 0.0245, 0.0235]
        ps = [base + Vector((0.075 * math.cos(i * 2.4) * math.sqrt(i / 9), 0.075 * math.sin(i * 2.4) * math.sqrt(i / 9), r_ * 0.7)) for i, r_ in enumerate(rs)]
    for i, (p, r_) in enumerate(zip(ps, rs)):
        o.append(lump(p, r_, i * 3.1))
    return o


def carrot(base):
    n_ = 26
    if base is None:
        root, d = on_ball(2, 0.0, 0.02, -0.03), Vector((0.50, -1.0, -0.02)).normalized()
    else:
        root, d = base + Vector((-0.11, 0.0, 0.026)), Vector((1.0, -0.25, -0.05)).normalized()
    s_ = d.cross(Vector((0, 0, 1))).normalized()
    u_ = s_.cross(d)
    vs, seg = [], 40
    ln = 0.235
    for j in range(n_):
        t = j / (n_ - 1)
        rr = 0.0335 * (1 - t) ** 0.72 * (1 - 0.35 * max(0, 0.06 - t) / 0.06) + 0.0018
        rr *= 1 + 0.045 * math.sin(t * 46) * (1 - t)
        c = root + d * (ln * t) + u_ * (0.008 * math.sin(t * 3))
        for i in range(seg):
            a = 2 * math.pi * i / seg
            vs.append(c + s_ * rr * math.cos(a) + u_ * rr * math.sin(a))
    fs = [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i) for j in range(n_ - 1) for i in range(seg)]
    fs.append(tuple(range(seg - 1, -1, -1)))
    o = [mesh("carrot", vs, fs, carrotm)]
    if base is not None:
        gm_ = simple("tops", (0.03, 0.13, 0.03), 0.6)
        for k in range(7):
            q = (-d + s_ * math.sin(k * 2.1) * 0.5 + u_ * (0.25 + 0.2 * math.cos(k))).normalized()
            o.append(tube("top", [root, root + q * 0.045, root + q * 0.085 + Vector((0, 0, -0.012))], 0.0042, gm_, res=2, radii=[1, 0.8, 0.5]))
    return o


def knit(name, color, dark, su, sv):
    m, N, L = mat(name)
    b = bsdf(N)
    uv = N.new("ShaderNodeUVMap")
    uv.uv_map = "knit"
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(uv.outputs[0], sep.inputs[0])

    def op(o_, a=None, c=None, d=None):
        n = N.new("ShaderNodeMath")
        n.operation = o_
        for i, v in enumerate((a, c, d)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L.new(v, n.inputs[i])
        return n.outputs[0]

    u, v = op("MULTIPLY", sep.outputs["X"], su), op("MULTIPLY", sep.outputs["Y"], sv)
    tri = op("ABSOLUTE", op("SUBTRACT", op("FRACT", u), 0.5))
    row = op("FRACT", op("ADD", v, op("MULTIPLY", tri, 1.5)))
    st = op("SINE", op("MULTIPLY", row, math.pi))
    edge = op("SINE", op("MULTIPLY", op("FRACT", op("MULTIPLY", u, 2.0)), math.pi))
    hgt = op("MULTIPLY", op("POWER", st, 0.6), op("POWER", edge, 0.55))
    stripe = op("GREATER_THAN", op("FRACT", op("MULTIPLY", sep.outputs["Y"], 5.0)), 0.72)
    mx = N.new("ShaderNodeMixRGB")
    mx.inputs[1].default_value = (*color, 1)
    mx.inputs[2].default_value = (0.70, 0.62, 0.50, 1)
    L.new(stripe, mx.inputs[0])
    mul = N.new("ShaderNodeMixRGB")
    mul.blend_type = "MULTIPLY"
    mul.inputs[0].default_value = 1.0
    L.new(mx.outputs[0], mul.inputs[1])
    L.new(nmap(N, L, hgt, 0.30, 1.0), mul.inputs[2])
    L.new(mul.outputs[0], b.inputs["Base Color"])
    setp(b, Roughness=0.95, Sheen_Weight=0.18, Sheen_Roughness=0.5, Specular_IOR_Level=0.05)
    bump(N, L, b, hgt, 1.0, 0.006)
    return m


scarfm = knit("scarfm", (0.40, 0.010, 0.016), None, 12, 90)


def strip(name, line, normal, width, thick, m, v0=0.0, v1=1.0):
    """A knitted band along `line`, `normal(i)` is the way its face looks."""
    n_ = len(line)
    vs, uv = [], []
    ring = [(-1, 0), (-0.92, 0.75), (-0.5, 1), (0, 1), (0.5, 1), (0.92, 0.75), (1, 0), (0.92, -0.75), (0, -1), (-0.92, -0.75)]
    R_ = len(ring)
    for i, p in enumerate(line):
        d = (line[min(i + 1, n_ - 1)] - line[max(0, i - 1)]).normalized()
        nn = normal(i).normalized()
        w = d.cross(nn).normalized()
        nn = w.cross(d).normalized()
        for k, (a, b_) in enumerate(ring):
            vs.append(p + w * (a * width / 2) + nn * (b_ * thick / 2))
            uv.append(((a + 1) / 2, v0 + (v1 - v0) * i / (n_ - 1)))
    fs = [(j * R_ + i, j * R_ + (i + 1) % R_, (j + 1) * R_ + (i + 1) % R_, (j + 1) * R_ + i) for j in range(n_ - 1) for i in range(R_)]
    fs += [tuple(range(R_)), tuple(range((n_ - 1) * R_, n_ * R_))]
    ob = mesh(name, vs, fs, m)
    ul = ob.data.uv_layers.new(name="knit")
    for l in ob.data.loops:
        ul.data[l.index].uv = uv[l.vertex_index]
    return subsurf(ob, 1)


def fringe(end, d, w, m):
    o = []
    for k in range(9):
        a = end + w * (-0.5 + k / 8) * 0.088
        o.append(tube("fringe", [a, a + d * 0.030 + w * 0.003 * math.sin(k * 2), a + d * 0.058 + w * 0.006 * math.cos(k * 3)], 0.0046, m, res=2, radii=[1, 1, 0.6]))
    return o


def scarf(base):
    o = []
    fr_ = simple("fringem", (0.34, 0.014, 0.022), 0.95)
    if base is None:
        zc = (z1 + r1 * 0.80 + z2 - r2 * 0.72) / 2 + 0.012
        rr = 0.158
        for (lift, wide, dr, tw) in ((-0.018, 0.092, 0.012, 0.0), (0.026, 0.078, 0.0, 0.5)):
            line = [Vector((MX + (rr + dr) * math.sin(a), -(rr + dr) * math.cos(a), zc + lift + 0.012 * math.sin(a * 2 + tw))) for a in [i / 60 * 2 * math.pi for i in range(61)]]
            o.append(strip("wrap", line, lambda i: Vector((math.sin(i / 60 * 2 * math.pi), -math.cos(i / 60 * 2 * math.pi), 0.55)), wide, 0.030, scarfm, 0, 2.0))
        for (az, ln, sw) in ((-0.42, 0.34, -0.02), (-0.72, 0.26, -0.05)):
            top = Vector((MX + 0.175 * math.sin(az), -0.175 * math.cos(az), zc - 0.004))
            line = []
            for i in range(24):
                t = i / 23
                z = top.z - ln * t
                x = top.x + sw * t
                dz = z - z1
                rr_ = math.sqrt(max(0.0004, (r1 + 0.012) ** 2 - dz * dz)) if abs(dz) < r1 else 0.05
                yy = -math.sqrt(max(0.0004, rr_ ** 2 - (x - MX) ** 2)) - 0.012
                y = top.y * (1 - min(1, t * 4)) + min(yy, top.y) * min(1, t * 4)
                line.append(Vector((x, y - 0.008, z)))
            o.append(strip("tail", line, lambda i: Vector((math.sin(az) * 0.6, -1, 0.3)), 0.092, 0.024, scarfm, 0, ln * 2.2))
            o += fringe(line[-1], Vector((0, -0.12, -1)).normalized(), Vector((1, 0, 0)), fr_)
        # the knot: the band itself, brought once round in front
        ka = -0.55
        out = Vector((math.sin(ka), -math.cos(ka), 0))
        kc = Vector((MX, 0, zc - 0.002)) + out * 0.166
        line = [kc + Vector((0, 0, 0.062 * math.cos(t))) + out * (0.050 * math.sin(t) ** 0.8) for t in [math.pi * i / 22 for i in range(1, 22)]]
        o.append(strip("knot", line, lambda i: out * math.sin(math.pi * (i + 1) / 22) + Vector((0, 0, math.cos(math.pi * (i + 1) / 22))), 0.076, 0.026, scarfm, 0.0, 0.16))
    else:
        # folded, as from a drawer: five layers, the last end left hanging over the side
        line = []
        L_, step = 0.118, 0.029
        rnd = random.Random(5)
        ends = [L_ + rnd.uniform(-0.008, 0.008) for _ in range(6)]
        for k in range(5):
            s_ = 1 if k % 2 == 0 else -1
            z = 0.016 + k * step
            for i in range(9):
                line.append(Vector((s_ * (-ends[k] + (ends[k] + ends[k + 1]) * i / 8), 0, z + 0.003 * math.sin(i * 0.9 + k))))
            if k < 4:
                for q in (0.25, 0.5, 0.75):
                    line.append(Vector((s_ * (ends[k + 1] + step * 0.62 * math.sin(math.pi * q)), 0, z + step * (1 - math.cos(math.pi * q)) / 2)))
        top = line[-1]
        for i in range(1, 15):
            t = i / 14
            line.append(Vector((top.x + 0.052 * (1 - (1 - t) ** 2.4) + 0.075 * t ** 3, 0, max(0.014, top.z + 0.006 * math.sin(t * 3) - 0.125 * t ** 1.7))))

        def across(i):
            d = (line[min(i + 1, len(line) - 1)] - line[max(0, i - 1)])
            return Vector((-d.z, 0, d.x))

        parts = [strip("fold", line, across, 0.150, 0.025, scarfm, 0, 4.2)]
        d = (line[-1] - line[-2]).normalized()
        for k in range(12):
            q = line[-1] + Vector((0, (-0.5 + k / 11) * 0.142, 0))
            parts.append(tube("fringe", [q, q + d * 0.026, q + d * 0.050 + Vector((0, 0.006 * math.sin(k * 2.3), -0.004))], 0.0050, fr_, res=2, radii=[1, 1, 0.6]))
        root = link(bpy.data.objects.new("scarfroot", None))
        for ob in parts:
            ob.parent = root
        root.location = base + Vector((0, 0, 0.002))
        root.rotation_euler = (0, 0, math.radians(-16))
        o += parts
    return o


felt = fabric("felt", (0.020, 0.021, 0.026), (0.008, 0.008, 0.011), scale=60, sheen=0.7, grain=0.4, dist=0.002)
band = fabric("band", (0.36, 0.016, 0.024), scale=120, sheen=0.5, grain=0.4, dist=0.001)


def hat(base):
    prof = [(0.0, 0.0), (0.125, 0.0), (0.205, 0.004), (0.214, 0.014), (0.205, 0.024), (0.140, 0.022), (0.126, 0.034), (0.122, 0.11), (0.130, 0.205), (0.128, 0.222), (0.112, 0.231), (0.0, 0.226)]
    h_ = subsurf(lathe("hat", prof, felt, 96, ripple=lambda a, k: 1 + (0.018 * math.sin(a * 2 + 0.6) if 2 <= k <= 4 else 0.010 * math.sin(a * 3))), 1)
    b_ = lathe("hatband", [(0.1285, 0.038), (0.1290, 0.066), (0.1260, 0.094)], band, 96)
    solid(b_, 0.003, 1)
    tuft = [ball("hollyb", 0.012, (0.105 + 0.012 * math.cos(i * 2.1), -0.088 - 0.010 * abs(math.sin(i)), 0.070 + 0.014 * math.sin(i * 2.1)), simple("berry", (0.45, 0.008, 0.014), 0.2, Coat_Weight=0.6), seg=20) for i in range(3)]
    lf = simple("hollyl", (0.012, 0.055, 0.020), 0.3)
    for q in (0.5, 2.6):
        vs = []
        for j in range(9):
            t = j / 8
            w = 0.019 * math.sin(math.pi * t) * (1 + 0.35 * abs(math.sin(t * 13)))
            for i in (-1, 0, 1):
                vs.append((0.098 + 0.062 * t * math.cos(q) - i * w * math.sin(q), -0.096 - 0.006 * abs(i), 0.070 + 0.062 * t * math.sin(q) + i * w * math.cos(q)))
        tuft.append(solid(mesh("hollyleaf", vs, grid(3, 9), lf), 0.001))
    o = [h_, b_] + tuft
    root = link(bpy.data.objects.new("hatroot", None))
    for x in o:
        x.parent = root
    root.location = (MX + 0.012, 0.0, z2 + r2 * 0.80) if base is None else base + Vector((0, 0, 0.004))
    root.rotation_euler = (math.radians(-5), math.radians(6), 0) if base is None else (math.radians(3), 0, 0.3)
    return o


LIE = {"arms": (-0.33, -1.92), "coal": (-0.36, -1.42), "carrot": (0.02, -1.50), "scarf": (0.10, -1.98), "hat": (0.36, -1.52)}
WEAR = {"arms": arms, "coal": coal, "carrot": carrot, "scarf": scarf, "hat": hat}
for k, f in WEAR.items():
    collect("on" + k, f(None))
    x, y = LIE[k]
    collect("lie" + k, f(Vector((x, y, gz(x, y)))))

# ---------- the sign ----------
# three boards closed up into one straight, level face: the page paints words right across it
sg = wood("signw", (0.060, 0.033, 0.018), (0.20, 0.118, 0.064), scale=4.2, coat=0.0, rough=(0.6, 0.8))
SX, SY, SZ, SW, SB = 0.436, -0.10, 0.622, 0.585, 0.126
sign = [box("post", (0.050, 0.030, 0.86), (SX, SY + 0.03, 0.34), sg, 0.004)]
for k in range(3):
    sign.append(box("plank", (SW, 0.026, SB - 0.0012), (SX, SY, SZ + (k - 1) * SB), sg, 0.0035))
top = SZ + 1.5 * SB
sign.append(tube("plsnow", [(SX - SW / 2 + 0.012 + (SW - 0.024) * i / 12, SY, top + 0.004 + 0.003 * math.sin(i * 1.9)) for i in range(13)], 0.021, packed, res=5, radii=[0.45] + [0.9 + 0.25 * math.sin(i * 2.3) for i in range(11)] + [0.45]))
sign.append(ball("mound", 0.11, (SX, SY + 0.02, 0.0), packed, (1.2, 1.0, 0.5), 32))
collect("sign", sign)
# the same boards painted all over: the page shows as much of this as there are letters
cream = mottled("signpaint", (0.60, 0.52, 0.40), (0.80, 0.72, 0.58), scale=9, rough=(0.5, 0.7), grain=0.5, dist=0.003, stretch=(1, 1, 6))
collect("signpaint", [box("pplank", (SW, 0.026, SB - 0.0012), (SX, SY - 0.0006, SZ + (k - 1) * SB), cream, 0.0035) for k in range(3)])

# ---------- light ----------
world((0.012, 0.018, 0.042), 0.8, (0.004, 0.008, 0.026))
sun = bpy.data.lights.new("moon", "SUN")
sun.energy = 0.42
sun.color = (0.52, 0.66, 1.0)
sun.angle = 0.03
so = link(bpy.data.objects.new("moon", sun))
so.rotation_euler = (math.radians(48), 0, math.radians(38))
area("lantern", (-2.6, -2.7, 2.1), (MX, 0, 0.6), 0.30, 62, (1.0, 0.64, 0.34))
area("behind", (2.8, 2.7, 2.5), (MX, 0, 0.7), 0.8, 90, (1.0, 0.62, 0.32), glossy=False)
area("sky", (1.5, -3.5, 4.5), (0, 0, 0.3), 3.0, 40, (0.45, 0.60, 1.0))
setup(exposure=0.05, look="Medium High Contrast", samples=180, bloom=-0.45, vignette=0.35)

WORN = tuple("on" + k for k in WEAR)
LAID = tuple("lie" + k for k in WEAR)
BALLS = ("b0", "b1", "b2")
for k, (r_, z_) in enumerate(B):
    anchor(f"b{k}", (MX, 0, z_))
    anchor(f"b{k}r", (MX + r_, 0, z_))
anchor("ground", (MX, 0, 0))
anchor("near", (0, -2.4, 0))
anchor("far", (0, 0.9, 0))
for k, (x, y) in LIE.items():
    anchor("lie-" + k, (x, y, 0.05))
anchor("on-arms", (MX, 0, z1 + 0.2))
anchor("on-coal", tuple(on_ball(2, 0, 0)))
anchor("on-carrot", tuple(on_ball(2, 0, 0)))
anchor("on-scarf", (MX, -0.17, z1 + r1 * 0.8))
anchor("on-hat", (MX, 0, z2 + r2 + 0.10))
anchor("sign", [(SX + x * SW / 2, SY - 0.013, SZ + z * 1.5 * SB) for x, z in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
ALL = WORN + LAID + BALLS + ("body", "sign", "signpaint")


def but(*keep):
    return tuple(a for a in ALL if a not in keep)


plate("garden", hide=ALL)
cutout("man-1", "b0", hide=but("b0"), catcher=("lawn",))
cutout("man-2", ("b0", "b1"), hide=but("b0", "b1"), catcher=("lawn",))
cutout("man-3", BALLS, hide=but(*BALLS), catcher=("lawn",))
cutout("body", "body", hide=but("body"))
cutout("sign", "sign", hide=but("sign"), catcher=("lawn",))
cutout("sign-paint", "signpaint", hide=but("signpaint"))
for k in WEAR:
    cutout("on-" + k, "on" + k, hide=but("on" + k, *BALLS), catcher=BALLS if k not in ("hat",) else ("b2",), holdout=None)
    cutout("free-" + k, "on" + k, hide=but("on" + k))
    cutout("lie-" + k, "lie" + k, hide=but("lie" + k), catcher=("lawn",))
if "--test" in argv:
    plate("test-lie", hide=("body", "sign") + WORN + ("b1", "b2"))
    plate("test-on", hide=("body",) + LAID)
