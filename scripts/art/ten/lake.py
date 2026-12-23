"""
Northern Lights: a frozen lake at night, mountains, firs, a cabin with its window lit, two people on the ice.

The sky is not here: the page draws it (stars, and the lights the finger paints). Pictures:
land (cut-out: everything but the sky and the lake), lake (cut-out: the ice, whose alpha is also the mask of what
it reflects), two (cut-out: the couple, seen from behind), glow (light: the whole view lit by nothing but green
light from the sky, on black, for the page to add as the lights come up), glow-two (the same light on the couple).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

camera((0.0, -9.0, 1.75), (0.0, 30.0, 6.9), lens=33, focus=(0, 3, 1), fstop=None)
white = snow("snow", (0.62, 0.70, 0.84), 0.35)

# ---------- the ice ----------
ice, N, L = mat("ice")
b = bsdf(N)
big = tnoise(N, L, 0.10, 9, 0.62, (0.45, 1.6, 1))
r = ramp(N, [(0.50, (0.006, 0.013, 0.026)), (0.60, (0.022, 0.040, 0.066)), (0.74, (0.17, 0.23, 0.32))])
L.new(big, r.inputs["Fac"])
L.new(r.outputs["Color"], b.inputs["Base Color"])
L.new(nmap(N, L, big, 0.05, 0.62, 0.52, 0.74), b.inputs["Roughness"])
crack = N.new("ShaderNodeTexVoronoi")
crack.feature = "DISTANCE_TO_EDGE"
crack.inputs["Scale"].default_value = 0.35
tc = N.new("ShaderNodeTexCoord")
L.new(tc.outputs["Object"], crack.inputs["Vector"])
bump(N, L, b, big, 0.18, 0.05)
lake = box("lake", (400, 125, 0.1), (0, 40, -0.05), ice)
collect("lake", [lake])

# ---------- the shores and the mountains ----------
def hills(name, y0, depth, x0, x1, height, seed, nu=150, nv=34, rough=1.0, ridge=False, m=white, scale=0.05):
    verts = []
    for j in range(nv):
        v = j / (nv - 1)
        for i in range(nu):
            x = x0 + (x1 - x0) * i / (nu - 1)
            y = y0 + depth * v
            q = Vector((x * scale, y * scale * 0.7, seed))
            n = 0.5 + 0.5 * noise.noise(q) + 0.28 * noise.noise(q * 2.3) + 0.14 * noise.noise(q * 5.1) + 0.07 * noise.noise(q * 11.0) * rough
            if ridge:
                n = 1 - abs(1 - 1.15 * n) + 0.10 * noise.noise(q * 9.0)
            up = math.sin(min(1, v * 1.25) * math.pi / 2)
            verts.append((x, y, height(x) * n * up - 0.25 * (1 - v)))
    return mesh(name, verts, grid(nu, nv), m)


mount = mottled("mount", (0.10, 0.13, 0.19), (0.55, 0.62, 0.74), scale=0.20, rough=(0.7, 0.9), grain=0.6, dist=1.2)
far = [hills("m1", 190, 120, -330, 330, lambda x: 58 + 26 * math.cos((x + 95) / 70), 3.0, 260, 60, 1.6, True, mount, 0.012),
       hills("m2", 130, 60, -260, 260, lambda x: 24 + 12 * math.cos((x - 80) / 46), 8.0, 240, 40, 1.4, True, mount, 0.020)]
shoreL = hills("sl", 24, 42, -120, -5.5, lambda x: 3.4 + max(0, (-x - 9)) * 0.10, 12.0, 160, 40)
shoreR = hills("sr", 30, 40, 8.5, 130, lambda x: 3.0 + max(0, x - 11) * 0.09, 15.0, 160, 40)
back = hills("bk", 84, 30, -160, 160, lambda x: 4.5, 17.0, 200, 24)
collect("land", far + [shoreL, shoreR, back])

# ---------- firs: a few made, many placed ----------
bark = simple("bark", (0.020, 0.013, 0.010), 0.9)
green = mottled("green", (0.004, 0.012, 0.010), (0.014, 0.034, 0.024), scale=2.0, rough=(0.7, 0.9), grain=0.3, dist=0.05)


def tree(name, h, seed):
    rnd = random.Random(seed)
    verts, faces, fm = [], [], []
    tiers = 15
    for t in range(tiers):
        k = t / (tiers - 1)
        z = h * (0.10 + 0.88 * k)
        r = h * 0.215 * (1 - k) ** 0.85 + 0.03
        n = int(15 - 7 * k)
        for i in range(n):
            a = 2 * math.pi * (i + rnd.random() * 0.8) / n
            rr = r * rnd.uniform(0.72, 1.12)
            dz = -h * 0.055 * rnd.uniform(0.7, 1.4) * (1 - 0.5 * k)
            w = rr * rnd.uniform(0.24, 0.34)
            c, s = math.cos(a), math.sin(a)
            o = len(verts)
            verts += [(0, 0, z + h * 0.035), (c * rr * 0.6 - s * w, s * rr * 0.6 + c * w, z + dz * 0.35), (c * rr, s * rr, z + dz), (c * rr * 0.6 + s * w, s * rr * 0.6 - c * w, z + dz * 0.35), (c * rr * 0.58, s * rr * 0.58, z + dz * 0.1 + h * 0.018)]
            faces += [(o, o + 1, o + 4), (o + 1, o + 2, o + 4), (o, o + 4, o + 3), (o + 4, o + 2, o + 3)]
            sn = rnd.random() < 0.62
            fm += [1 if sn else 0] * 4
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(green)
    me.materials.append(white)
    for p, k in zip(me.polygons, fm):
        p.material_index = k
    return me


kinds = [tree(f"fir{i}", 1.0, 30 + i) for i in range(6)]
rnd = random.Random(8)
deps = bpy.context.evaluated_depsgraph_get()


def ground(x, y):
    hit, loc, *_ = sc.ray_cast(bpy.context.evaluated_depsgraph_get(), Vector((x, y, 300)), Vector((0, 0, -1)))
    return loc.z if hit else 0


placed = []


def plant(x, y, h):
    ob = link(bpy.data.objects.new("tree", rnd.choice(kinds)))
    ob.location = (x, y, ground(x, y) - h * 0.03)
    ob.scale = (h * rnd.uniform(0.85, 1.1), h * rnd.uniform(0.85, 1.1), h)
    ob.rotation_euler = (0, 0, rnd.uniform(0, 6.28))
    placed.append(ob)


spots = []
for _ in range(150):
    spots.append((rnd.uniform(-70, -8.0), rnd.uniform(29, 60), rnd.uniform(3.4, 8.2)))
for _ in range(150):
    spots.append((rnd.uniform(10.5, 75), rnd.uniform(35, 66), rnd.uniform(3.4, 8.4)))
for _ in range(210):
    spots.append((rnd.uniform(-90, 90), rnd.uniform(92, 108), rnd.uniform(4.5, 9.0)))
for (x, y, h) in [(-9.0, 26, 6.2), (-11.2, 28, 8.2), (-13.6, 27, 6.6), (-7.4, 29.5, 4.4), (13.4, 33, 7.4), (15.8, 34, 9.2), (18.6, 33, 7.0), (11.6, 36, 5.2), (-6.4, 7.0, 0), (22, 30, 8.4), (-19, 25, 8.6), (-24, 24, 9.6), (28, 29, 9.8)]:
    if h:
        spots.append((x, y, h))
CAB = Vector((-3.9, 30.5, 0))
for (x, y, h) in spots:
    if abs(x - CAB.x) < 4.0 and y < 40:
        continue
    plant(x, y, h)
collect("land", placed)

# ---------- the cabin ----------
gz = max(0.35, ground(CAB.x, CAB.y))
knoll = ball("knoll", 1, (CAB.x, CAB.y + 1.2, -0.15), white, (5.2, 4.6, 1.0), 64)
collect("land", [knoll])
gz = 0.72
logs = wood("logs", (0.022, 0.013, 0.009), (0.075, 0.042, 0.024), scale=2.0)
cabin = []
for k in range(9):
    cabin.append(tube("log", [(CAB.x - 1.55, CAB.y - 1.1, gz + 0.11 + k * 0.215), (CAB.x + 1.55, CAB.y - 1.1, gz + 0.11 + k * 0.215)], 0.115, logs, res=4))
    for s in (-1, 1):
        cabin.append(tube("log", [(CAB.x + s * 1.45, CAB.y - 1.25, gz + 0.2 + k * 0.215), (CAB.x + s * 1.45, CAB.y + 1.3, gz + 0.2 + k * 0.215)], 0.115, logs, res=4))
gable = mesh("gable", [(CAB.x - 1.5, CAB.y - 1.02, gz + 1.9), (CAB.x + 1.5, CAB.y - 1.02, gz + 1.9), (CAB.x, CAB.y - 1.02, gz + 3.05)], [(0, 1, 2)], logs, False)
cabin.append(gable)
for s in (-1, 1):
    rf = box("roof", (2.25, 3.2, 0.30), (CAB.x + s * 0.93, CAB.y, gz + 2.62), white, 0.12, (0, s * math.radians(38), 0))
    cabin.append(rf)
    cabin.append(box("eave", (2.1, 3.0, 0.07), (CAB.x + s * 0.90, CAB.y - 0.02, gz + 2.43), logs, 0, (0, s * math.radians(38), 0)))
cabin.append(box("chim", (0.42, 0.42, 1.0), (CAB.x + 0.85, CAB.y + 0.3, gz + 3.1), simple("stone", (0.05, 0.05, 0.055), 0.9, grain=0.5, scale=8, dist=0.05)))
cabin.append(box("chims", (0.50, 0.50, 0.12), (CAB.x + 0.85, CAB.y + 0.3, gz + 3.64), white, 0.05))
lit = emit("window", (1.0, 0.55, 0.20), 9.0)
fr = simple("frame", (0.03, 0.018, 0.012), 0.7)
for (wx, wz, ww, wh) in ((-0.72, 1.12, 0.70, 0.70), (0.0, 2.32, 0.42, 0.42)):
    cabin.append(box("win", (ww, 0.02, wh), (CAB.x + wx, CAB.y - 1.235, gz + wz), lit))
    for dx in (-ww / 2, 0, ww / 2):
        cabin.append(box("mu", (0.05, 0.05, wh + 0.06), (CAB.x + wx + dx, CAB.y - 1.25, gz + wz), fr))
    for dz in (-wh / 2, 0, wh / 2):
        cabin.append(box("mu", (ww + 0.06, 0.05, 0.05), (CAB.x + wx, CAB.y - 1.25, gz + wz + dz), fr))
cabin.append(box("door", (0.72, 0.06, 1.42), (CAB.x + 0.66, CAB.y - 1.23, gz + 0.74), simple("door", (0.06, 0.016, 0.014), 0.7)))
collect("land", cabin)
w1 = lamp("cabin1", (CAB.x - 0.72, CAB.y - 1.9, gz + 1.0), 34, (1.0, 0.52, 0.20), 0.3)
w2 = lamp("cabin2", (CAB.x + 0.66, CAB.y - 1.7, gz + 1.7), 12, (1.0, 0.56, 0.24), 0.05)
box("lantern", (0.10, 0.10, 0.16), (CAB.x + 0.66, CAB.y - 1.40, gz + 1.66), lit)["thing"] = "land"

# ---------- the two of them ----------
def melted(name, obs, m, voxel=0.010, times=8):
    """Several shapes run into one, as a padded coat is: no seam where the arm meets the shoulder."""
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    bm = bmesh.new()
    for ob in obs:
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
        me.transform(ob.matrix_world)
        bm.from_mesh(me)
        ob.hide_render = True
        ob.hide_viewport = True
    ob = from_bm(name, bm, m)
    r = ob.modifiers.new("remesh", "REMESH")
    r.mode = "VOXEL"
    r.voxel_size = voxel
    r.use_smooth_shade = True
    sm_ = ob.modifiers.new("smooth", "SMOOTH")
    sm_.factor = 0.5
    sm_.iterations = times
    return ob


def person(x, y, h, coat, hat, scarf, lean, skirt):
    s = h / 1.72
    o = []
    cm = fabric(f"coat{x}", coat, scale=60, sheen=0.5, grain=0.4, dist=0.004)
    hm = fabric(f"hat{x}", hat, scale=90, sheen=0.8, grain=0.8, dist=0.006)
    sm = fabric(f"scarf{x}", scarf, scale=90, sheen=0.8, grain=0.8, dist=0.006)
    boot = simple(f"boot{x}", (0.022, 0.013, 0.009) if not skirt else (0.075, 0.040, 0.022), 0.6)
    leg = simple(f"leg{x}", (0.014, 0.016, 0.024), 0.85)
    P = lambda a, b, z: (x + a * s, y + b * s, z * s)
    parts = []
    for d in (-1, 1):
        parts.append(tube("legt", [P(d * 0.080, 0, 0.16), P(d * 0.086, 0.004, 0.50), P(d * 0.082, 0, 0.92)], 0.086 * s, leg, radii=[0.74, 0.90, 1.10]))
    bpy.context.view_layer.update()
    o.append(melted("legs", parts, leg, 0.010, 4))
    for d in (-1, 1):
        o.append(tube("shaft", [P(d * 0.082, 0, 0.05), P(d * 0.081, 0, 0.14), P(d * 0.081, 0, 0.30 if skirt else 0.21)], 0.080 * s, boot, radii=[1.02, 0.96, 1.06]))
        o.append(ball("boot", 0.088 * s, P(d * 0.086, 0.045, 0.055), boot, (0.92, 1.45, 0.72), 24))
    hem = 0.52 if skirt else 0.76
    parts = []
    if skirt:  # a long coat, wider at its foot
        rows = [(0.0, hem), (0.232, hem), (0.236, hem + 0.02), (0.208, 0.80), (0.166, 1.02), (0.172, 1.20), (0.158, 1.36), (0.085, 1.455), (0.0, 1.47)]
    else:
        rows = [(0.0, hem), (0.196, hem), (0.206, hem + 0.03), (0.200, 0.94), (0.192, 1.08), (0.204, 1.26), (0.184, 1.38), (0.092, 1.460), (0.0, 1.475)]
    b = lathe("torso", [(r * s, z * s) for r, z in rows], cm, 48, ripple=lambda a, k: 1 - 0.27 * abs(math.sin(a)) ** 1.4)
    b.location = (x, y, 0)
    parts.append(b)
    w = 0.150 if skirt else 0.172
    hands = []
    for d in (-1, 1):
        inner = d == lean
        # the inner arms come down to the one place where the hands meet
        e, hd = (0.245, 0.250) if not inner else (0.235, 0.262)
        hz = 0.79 if not inner else 0.80
        parts.append(ball("shoulder", 0.082 * s, P(d * w, 0, 1.352), cm, (1.0, 1.0, 0.92), 24))
        parts.append(tube("arm", [P(d * w, 0, 1.352), P(d * (w + 0.052), -0.012, 1.18), P(d * e, -0.022, 1.02), P(d * hd, 0.0, hz + 0.05)], 0.068 * s, cm, radii=[1.10, 1.0, 0.90, 0.80]))
        hands.append(P(d * (hd + 0.002), 0.004, hz))
    bpy.context.view_layer.update()
    o.append(melted("coat", parts, cm))
    for q in hands:
        o.append(ball("mitt", 0.046 * s, q, sm, (0.86, 0.95, 1.30), 24))
        o.append(ball("cuff", 0.054 * s, (q[0], q[1], q[2] + 0.050 * s), hm, (1.0, 1.0, 0.42), 24))
    # quilting: the seams of a down jacket for him, a belt for her
    if skirt:
        o.append(lathe("belt", [(0.171 * s, 1.050 * s), (0.180 * s, 1.056 * s), (0.180 * s, 1.092 * s), (0.171 * s, 1.098 * s)], hm, 48, ripple=lambda a, k: 1 - 0.27 * abs(math.sin(a)) ** 1.4))
        o[-1].location = (x, y, 0)
    # head and hat lean as one, to the other
    tilt = math.radians(lean * (13 if skirt else 7))
    neck = Vector(P(0, 0, 1.45))
    R_ = Matrix.Rotation(tilt, 3, "Y")
    Q = lambda a, b, z: tuple(neck + R_ @ (Vector(P(a, b, z)) - neck))
    hair = simple(f"hair{x}", (0.045, 0.022, 0.012) if skirt else (0.016, 0.010, 0.008), 0.55)
    o.append(ball("scarf", 0.118 * s, P(0, 0, 1.468), sm, (1.0, 0.98, 0.46), 32))
    o.append(ball("scarf2", 0.106 * s, P(0, 0.004, 1.520), sm, (1.0, 1.0, 0.36), 32))
    o.append(tube("tail", [P(0.040, -0.105, 1.47), P(0.052, -0.172, 1.38), P(0.060, -0.180, 1.24), P(0.054, -0.176, 1.12)], 0.034 * s, sm, radii=[0.9, 1.0, 1.05, 1.1]))
    heads = [ball("head", 0.104 * s, Q(0, 0, 1.625), hair, (0.95, 1.02, 1.14), 40)]
    heads.append(ball("hat", 0.116 * s, Q(0, 0, 1.690), hm, (1.0, 1.05, 0.96), 40))
    for ob in heads:
        ob.rotation_euler = (0, tilt, 0)
    o += heads
    bpy.ops.mesh.primitive_torus_add(location=Q(0, 0, 1.658), major_radius=0.106 * s, minor_radius=0.025 * s, rotation=(0.08, tilt, 0), major_segments=64, minor_segments=20)
    t = bpy.context.active_object
    t.scale = (1.0, 1.04, 1.25)
    shade(t)
    t.data.materials.append(hm)
    o.append(t)
    o.append(ball("pom", 0.046 * s, Q(0, 0, 1.838), sm, seg=28))
    if skirt:  # her hair, loose down her back
        ps = [ball("hairball", 0.100 * s, Q(0, -0.020, 1.575), hair, (1.02, 0.92, 1.0), 28), ball("hairlow", 0.092 * s, P(lean * 0.012, -0.075, 1.455), hair, (1.12, 0.62, 1.25), 28), ball("hairend", 0.070 * s, P(lean * 0.006, -0.100, 1.335), hair, (1.10, 0.55, 1.30), 28)]
        bpy.context.view_layer.update()
        o.append(melted("hair", ps, hair, 0.008, 6))
    return o


two = person(-0.262, -0.9, 1.80, (0.030, 0.042, 0.075), (0.16, 0.014, 0.018), (0.30, 0.024, 0.028), 1, False) + person(0.232, -0.9, 1.63, (0.30, 0.062, 0.050), (0.60, 0.52, 0.42), (0.66, 0.58, 0.46), -1, True)
collect("two", two)

# ---------- light ----------
world((0.012, 0.020, 0.042), 0.55, (0.004, 0.008, 0.022))
sun = bpy.data.lights.new("moon", "SUN")
sun.energy = 0.42
sun.color = (0.56, 0.70, 1.0)
sun.angle = 0.02
so = link(bpy.data.objects.new("moon", sun))
so.rotation_euler = (math.radians(52), 0, math.radians(-38))
rimlight = area("moonrim", (-3.4, 2.6, 4.6), (0, -0.9, 1.0), 1.5, 260, (0.60, 0.74, 1.0))
setup(exposure=0.55, look="Medium High Contrast", samples=180, bloom=-0.5, vignette=0.0)

anchor("horizon", (0, 600, 1.75))
anchor("shore", (0, 84, 0))
anchor("feet", (0.0, -0.9, 0.0))
anchor("heads", (0.0, -0.9, 1.75))
anchor("cabin", (CAB.x, CAB.y, gz + 1.2))
anchor("chimney", (CAB.x + 0.85, CAB.y + 0.3, gz + 3.72))
cutout("land", "land", hide=("two",), holdout=("lake",))
cutout("lake", "lake")
cutout("two", "two")
# the same view with every lamp out but the sky itself, green
if wanted("glow") or wanted("glow-two"):
    for o in sc.objects:
        if o.type == "LIGHT":
            o.hide_render = True
    for m in bpy.data.materials:
        if m.name.startswith("window"):
            for n in m.node_tree.nodes:
                if n.type == "EMISSION":
                    n.inputs["Strength"].default_value = 0
    bg = next(n for n in sc.world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Strength"].default_value = 0.0
    up = bpy.data.lights.new("skyglow", "AREA")
    up.energy = 120000
    up.color = (0.20, 1.0, 0.52)
    up.shape = "RECTANGLE"
    up.size, up.size_y = 200, 60
    uo = link(bpy.data.objects.new("skyglow", up))
    uo.location = (0, 70, 90)
    aim(uo, (0, 20, 0))
    uo.visible_camera = False
    plate("glow", hide=("two",))
    cutout("glow-two", "two")
if "--test" in argv:
    pass
