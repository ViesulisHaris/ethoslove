"""
What the ten gifts of December 2026 are rendered with: materials, lights, a lens, one way to save a picture.

  blender.exe --background --factory-startup --python scripts/art/ten/<scene>.py -- --out DIR [--only a,b] [--preview]

Every scene is one wide view (2400 x 1600, `FRAME`), so a phone sees its middle 740 pixels and a laptop
sees nearly all of it. A scene is saved as a few kinds of picture of that one view:

- a plate: the whole view, opaque;
- a cut-out: one thing alone on nothing, lit by the scene, in the place it has in the view;
- a light: the whole view with only some lamps on, for the page to add over a plate (screen), so a thing
  can come on by degrees.

Points the page needs (a hook, a wick, a rim) go to <name>.json as fractions of the view, y down.
Units are metres. Nothing here is template code.
"""
import bpy, bmesh, json, math, os, random, sys, time
from mathutils import Vector, Matrix, noise
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


OUT = os.path.abspath(arg("--out", "."))
PREVIEW = "--preview" in argv
ONLY = arg("--only", "").split(",") if "--only" in argv else None
W, H = 2400, 1600

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = sc.collection
ANCHORS = {}


# ---------- small helpers ----------
def link(ob):
    col.objects.link(ob)
    return ob


def shade(ob, on=True):
    for p in ob.data.polygons:
        p.use_smooth = on
    return ob


def mesh(name, verts, faces, m=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    ob = link(bpy.data.objects.new(name, me))
    if smooth:
        shade(ob)
    if m:
        me.materials.append(m)
    return ob


def from_bm(name, bm, m=None, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    if smooth:
        shade(ob)
    if m:
        me.materials.append(m)
    return ob


def grid(nu, nv):
    return [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]


def lathe(name, profile, m=None, seg=96, ripple=None):
    """A turned thing: (radius, height) points spun round z. `ripple(angle, k)` scales the radius of point k."""
    n = len(profile)
    verts, faces = [], []
    for s in range(seg):
        a = 2 * math.pi * s / seg
        for k, (r, z) in enumerate(profile):
            q = r * (ripple(a, k) if ripple else 1.0)
            verts.append((q * math.cos(a), q * math.sin(a), z))
    for s in range(seg):
        t = (s + 1) % seg
        for k in range(n - 1):
            faces.append((s * n + k, t * n + k, t * n + k + 1, s * n + k + 1))
    return mesh(name, verts, faces, m)


def box(name, size, loc, m=None, bevel=0.0, rot=(0, 0, 0), seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b = ob.modifiers.new("bev", "BEVEL")
        b.width = bevel
        b.segments = seg
        b.harden_normals = False
        shade(ob)
        ob.data.use_auto_smooth = True
    if m:
        ob.data.materials.append(m)
    return ob


def ball(name, r, loc, m=None, scale=(1, 1, 1), seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = scale
    shade(ob)
    if m:
        ob.data.materials.append(m)
    return ob


def tube(name, pts, r, m=None, closed=False, res=8, radii=None):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    sp = cu.splines.new("NURBS")
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (*p, 1)
        if radii:
            sp.points[i].radius = radii[i]
    sp.use_endpoint_u = not closed
    sp.use_cyclic_u = closed
    sp.order_u = min(4, len(pts))
    ob = link(bpy.data.objects.new(name, cu))
    if m:
        cu.materials.append(m)
    return ob


def subsurf(ob, lv=2):
    m = ob.modifiers.new("sub", "SUBSURF")
    m.levels = lv
    m.render_levels = lv
    return ob


def outward(ob):
    """Every face looking out: glass bends light the wrong way round otherwise."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def solid(ob, t, offset=0.0):
    m = ob.modifiers.new("thick", "SOLIDIFY")
    m.thickness = t
    m.offset = offset
    return ob


def aim(ob, target):
    ob.rotation_euler = (Vector(target) - Vector(ob.location)).to_track_quat("-Z", "Y").to_euler()
    return ob


def collect(name, obs):
    """Tag objects as one thing, so it can be shown alone or left out."""
    for ob in obs:
        ob["thing"] = name
    return obs


def things(name):
    return [o for o in sc.objects if o.get("thing") == name]


# ---------- materials ----------
def mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links


def bsdf(N):
    return next(n for n in N if n.type == "BSDF_PRINCIPLED")


def setp(node, **kw):
    for k, v in kw.items():
        key = k.replace("_", " ")
        if key in node.inputs:
            node.inputs[key].default_value = v


def ramp(N, stops):
    r = N.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position, e[0].color = stops[0][0], (*stops[0][1], 1)
    e[1].position, e[1].color = stops[-1][0], (*stops[-1][1], 1)
    for p, c in stops[1:-1]:
        x = e.new(p)
        x.color = (*c, 1)
    return r


def nmap(N, L, src, lo, hi, a=0.0, b=1.0):
    r = N.new("ShaderNodeMapRange")
    r.inputs["From Min"].default_value = a
    r.inputs["From Max"].default_value = b
    r.inputs["To Min"].default_value = lo
    r.inputs["To Max"].default_value = hi
    L.new(src, r.inputs["Value"])
    return r.outputs["Result"]


def tnoise(N, L, scale, detail=4, rough=0.55, stretch=None, coord="Object", distort=0.0):
    tc = N.new("ShaderNodeTexCoord")
    v = tc.outputs[coord]
    if stretch:
        mp = N.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = stretch
        L.new(v, mp.inputs["Vector"])
        v = mp.outputs["Vector"]
    n = N.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    n.inputs["Roughness"].default_value = rough
    n.inputs["Distortion"].default_value = distort
    L.new(v, n.inputs["Vector"])
    return n.outputs["Fac"]


def bump(N, L, b, src, strength=0.2, dist=0.002):
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = strength
    bp.inputs["Distance"].default_value = dist
    L.new(src, bp.inputs["Height"])
    L.new(bp.outputs["Normal"], b.inputs["Normal"])
    return bp


def simple(name, color, rough=0.5, metal=0.0, grain=0.0, scale=60.0, dist=0.001, **kw):
    m, N, L = mat(name)
    b = bsdf(N)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    setp(b, **kw)
    if grain:
        bump(N, L, b, tnoise(N, L, scale, 6), grain, dist)
    return m


def mottled(name, a, c, rough=(0.4, 0.7), scale=20.0, grain=0.15, dist=0.001, stretch=None, metal=0.0, **kw):
    """Two tones of one colour in patches, with the shine wandering along: anything that is not brand new."""
    m, N, L = mat(name)
    b = bsdf(N)
    n = tnoise(N, L, scale, 7, 0.6, stretch)
    r = ramp(N, [(0.32, a), (0.7, c)])
    L.new(n, r.inputs["Fac"])
    L.new(r.outputs["Color"], b.inputs["Base Color"])
    L.new(nmap(N, L, n, rough[0], rough[1], 0.3, 0.7), b.inputs["Roughness"])
    b.inputs["Metallic"].default_value = metal
    setp(b, **kw)
    if grain:
        bump(N, L, b, n, grain, dist)
    return m


def wood(name="wood", dark=(0.012, 0.007, 0.004), light=(0.075, 0.038, 0.018), along="x", rough=(0.18, 0.44), coat=0.15, scale=9.0):
    m, N, L = mat(name)
    b = bsdf(N)
    st = {"x": (1.0, 14.0, 14.0), "y": (14.0, 1.0, 14.0), "z": (14.0, 14.0, 1.0)}[along]
    g = tnoise(N, L, scale, 11, 0.62, st, distort=0.6)
    fine = tnoise(N, L, 160.0, 4, 0.5, st)
    r = ramp(N, [(0.30, dark), (0.75, light)])
    L.new(g, r.inputs["Fac"])
    L.new(r.outputs["Color"], b.inputs["Base Color"])
    wear = tnoise(N, L, 3.0, 6)
    L.new(nmap(N, L, wear, rough[0], rough[1], 0.3, 0.7), b.inputs["Roughness"])
    add = N.new("ShaderNodeMath")
    add.operation = "MULTIPLY_ADD"
    add.inputs[1].default_value = 0.35
    L.new(fine, add.inputs[0])
    L.new(g, add.inputs[2])
    bump(N, L, b, add.outputs[0], 0.2, 0.002)
    setp(b, Coat_Weight=coat, Coat_Roughness=0.25)
    return m


def metal(name="brass", color=(0.55, 0.36, 0.14), rough=(0.2, 0.5), scale=35.0):
    m, N, L = mat(name)
    b = bsdf(N)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = 1.0
    L.new(nmap(N, L, tnoise(N, L, scale, 6), rough[0], rough[1]), b.inputs["Roughness"])
    return m


def fabric(name, color, dark=None, scale=420.0, sheen=0.6, tint=(1, 1, 1), grain=0.25, dist=0.0006, rough=0.92):
    m, N, L = mat(name)
    b = bsdf(N)
    dark = dark or tuple(c * 0.6 for c in color)
    n = tnoise(N, L, scale, 3)
    big = tnoise(N, L, scale / 14, 4)
    r = ramp(N, [(0.3, dark), (0.72, color)])
    mx = N.new("ShaderNodeMath")
    mx.operation = "MULTIPLY_ADD"
    mx.inputs[1].default_value = 0.5
    half = N.new("ShaderNodeMath")
    half.operation = "MULTIPLY"
    half.inputs[1].default_value = 0.5
    L.new(big, half.inputs[0])
    L.new(n, mx.inputs[0])
    L.new(half.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], r.inputs["Fac"])
    L.new(r.outputs["Color"], b.inputs["Base Color"])
    setp(b, Roughness=rough, Sheen_Weight=sheen, Sheen_Roughness=0.4, Specular_IOR_Level=0.15)
    if "Sheen Tint" in b.inputs:
        b.inputs["Sheen Tint"].default_value = (*tint, 1)
    bump(N, L, b, n, grain, dist)
    return m


def paper(name, color, scale=900.0, rough=0.88, grain=0.35, through=0.0):
    m, N, L = mat(name)
    b = bsdf(N)
    fib = tnoise(N, L, scale, 5, 0.7, (1.0, 0.25, 0.25))
    mot = tnoise(N, L, 45.0, 3)
    r = ramp(N, [(0.3, tuple(c * 0.88 for c in color)), (0.7, tuple(min(1, c * 1.06) for c in color))])
    L.new(mot, r.inputs["Fac"])
    L.new(r.outputs["Color"], b.inputs["Base Color"])
    setp(b, Roughness=rough, Specular_IOR_Level=0.25)
    if through:
        setp(b, Subsurface_Weight=through, Subsurface_Scale=0.002)
    bump(N, L, b, fib, grain, 0.0004)
    return m


def glass(name="glass", tint=(0.97, 0.985, 0.98), rough=0.0, dust=0.0, pass_through=(0.93, 0.95, 0.95)):
    """Glass that lets light in to what it holds: shadow rays go straight through."""
    m, N, L = mat(name)
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    N.remove(bsdf(N))
    g = N.new("ShaderNodeBsdfGlass")
    g.inputs["IOR"].default_value = 1.48
    g.inputs["Color"].default_value = (*tint, 1)
    g.inputs["Roughness"].default_value = rough
    last = g
    if dust:
        d = N.new("ShaderNodeBsdfDiffuse")
        d.inputs["Color"].default_value = (0.7, 0.68, 0.64, 1)
        mx = N.new("ShaderNodeMixShader")
        L.new(nmap(N, L, tnoise(N, L, 9.0, 6), dust * 0.2, dust, 0.4, 0.75), mx.inputs["Fac"])
        L.new(g.outputs[0], mx.inputs[1])
        L.new(d.outputs[0], mx.inputs[2])
        last = mx
    lp = N.new("ShaderNodeLightPath")
    tr = N.new("ShaderNodeBsdfTransparent")
    tr.inputs["Color"].default_value = (*pass_through, 1)
    fin = N.new("ShaderNodeMixShader")
    L.new(lp.outputs["Is Shadow Ray"], fin.inputs["Fac"])
    L.new(last.outputs[0], fin.inputs[1])
    L.new(tr.outputs[0], fin.inputs[2])
    L.new(fin.outputs[0], out.inputs["Surface"])
    return m


def emit(name, color, strength):
    m, N, L = mat(name)
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    N.remove(bsdf(N))
    e = N.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*color, 1)
    e.inputs["Strength"].default_value = strength
    L.new(e.outputs[0], out.inputs["Surface"])
    return m


def snow(name="snow", color=(0.80, 0.85, 0.93), scale=6.0):
    m, N, L = mat(name)
    b = bsdf(N)
    b.inputs["Base Color"].default_value = (*color, 1)
    setp(b, Roughness=0.62, Subsurface_Weight=0.35, Subsurface_Scale=0.05, Specular_IOR_Level=0.35)
    if "Subsurface Radius" in b.inputs:
        b.inputs["Subsurface Radius"].default_value = (0.5, 0.7, 1.0)
    big = tnoise(N, L, scale, 8, 0.62)
    fine = tnoise(N, L, scale * 45, 4, 0.7)
    add = N.new("ShaderNodeMath")
    add.operation = "MULTIPLY_ADD"
    add.inputs[1].default_value = 0.12
    L.new(fine, add.inputs[0])
    L.new(big, add.inputs[2])
    bump(N, L, b, add.outputs[0], 0.55, 0.03)
    return m


def wax(name="wax", color=(0.78, 0.72, 0.60)):
    m, N, L = mat(name)
    b = bsdf(N)
    b.inputs["Base Color"].default_value = (*color, 1)
    setp(b, Roughness=0.48, Subsurface_Weight=1.0, Subsurface_Scale=0.009)
    if "Subsurface Radius" in b.inputs:
        b.inputs["Subsurface Radius"].default_value = (1.0, 0.55, 0.25)
    bump(N, L, b, tnoise(N, L, 18.0), 0.2, 0.002)
    return m


# ---------- things that come up more than once ----------
def candle(at, h=0.105, r=0.030, lit=True, power=5.0, dish=True, tag=None, color=(0.78, 0.72, 0.60)):
    """A used pillar candle on a brass dish. Returns the flame's place."""
    x, y, z = at
    made = []
    wx = bpy.data.materials.get("wax") or wax("wax", color)
    br = bpy.data.materials.get("brass") or metal()
    if dish:
        d = lathe("dish", [(0.0, 0.0), (r * 1.7, 0.0), (r * 1.95, 0.006), (r * 2.0, 0.012), (r * 1.88, 0.012), (r * 1.6, 0.005), (0.0, 0.005)], br, 64)
        d.location = (x, y, z)
        made.append(d)
        z += 0.005
    c = lathe("candle", [(0.0, 0.0), (r, 0.0), (r * 1.015, h * 0.6), (r, h - 0.004), (r * 0.9, h), (r * 0.66, h - 0.006), (r * 0.2, h - 0.011), (0.0, h - 0.012)], wx, 64)
    c.location = (x, y, z)
    made.append(c)
    rnd = random.Random(hash((round(x, 3), round(y, 3))) & 0xFFFF)
    for _ in range(5):
        a, ln = rnd.uniform(0, 6.28), rnd.uniform(0.02, h * 0.55)
        made.append(ball("drip", 0.004, (x + r * 1.01 * math.cos(a), y + r * 1.01 * math.sin(a), z + h - ln * 0.5 - 0.006), wx, (0.8, 0.8, ln / 0.008), 12))
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0009, depth=0.012, location=(x, y, z + h - 0.006), vertices=8)
    w = bpy.context.active_object
    w.rotation_euler = (0.15, 0.1, 0)
    w.data.materials.append(simple("wick", (0.01, 0.008, 0.006), 0.9))
    made.append(w)
    fz = z + h + 0.012
    if lit:
        fl = lathe("flame", [(0.0, -0.012), (0.0035, -0.008), (0.0048, -0.002), (0.0040, 0.006), (0.0022, 0.014), (0.0006, 0.021), (0.0, 0.024)], flame_mat(), 24)
        fl.location = (x, y, fz)
        fl.visible_shadow = False
        made.append(fl)
        lp = lamp("candlelight", (x, y, fz + 0.004), power, (1.0, 0.56, 0.24), 0.012)
        made.append(lp)
    if tag:
        collect(tag, made)
    return (x, y, fz)


def flame_mat():
    old = bpy.data.materials.get("flame")
    if old:
        return old
    m, N, L = mat("flame")
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    N.remove(bsdf(N))
    tc = N.new("ShaderNodeTexCoord")
    sp = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Generated"], sp.inputs[0])
    r = ramp(N, [(0.0, (0.10, 0.16, 0.6)), (0.28, (1.0, 0.50, 0.12)), (1.0, (1.0, 0.72, 0.30))])
    L.new(sp.outputs["Z"], r.inputs["Fac"])
    e = N.new("ShaderNodeEmission")
    e.inputs["Strength"].default_value = 60.0
    L.new(r.outputs["Color"], e.inputs["Color"])
    L.new(e.outputs[0], out.inputs["Surface"])
    return m


def lamp(name, loc, energy, color=(1.0, 0.72, 0.38), radius=0.02):
    d = bpy.data.lights.new(name, "POINT")
    d.energy = energy
    d.color = color
    d.shadow_soft_size = radius
    ob = link(bpy.data.objects.new(name, d))
    ob.location = loc
    ob.visible_camera = False
    return ob


def area(name, loc, target, size, energy, color=(1, 1, 1), size_y=None, glossy=True):
    d = bpy.data.lights.new(name, "AREA")
    d.energy = energy
    d.color = color
    d.size = size
    if size_y:
        d.shape = "RECTANGLE"
        d.size_y = size_y
    ob = link(bpy.data.objects.new(name, d))
    ob.location = loc
    aim(ob, target)
    ob.visible_camera = False
    ob.visible_transmission = False
    ob.visible_glossy = glossy
    return ob


def spot(name, loc, target, energy, color=(1, 1, 1), angle=40, blend=0.5, radius=0.05):
    d = bpy.data.lights.new(name, "SPOT")
    d.energy = energy
    d.color = color
    d.spot_size = math.radians(angle)
    d.spot_blend = blend
    d.shadow_soft_size = radius
    ob = link(bpy.data.objects.new(name, d))
    ob.location = loc
    aim(ob, target)
    ob.visible_camera = False
    return ob


def bokeh(name, count, where, palette, strengths=(12, 25, 40, 70, 110), size=(0.004, 0.010), seed=21, tag=None):
    """Small lights far behind what is in focus: the lens makes discs of them. `where(rnd)` gives a place."""
    rnd = random.Random(seed)
    bag = [c for c, n in palette for _ in range(n)]
    mats, made = {}, []
    for i in range(count):
        c, s = rnd.choice(bag), rnd.choice(strengths)
        if (c, s) not in mats:
            mats[(c, s)] = emit(f"{name}{len(mats)}", c, s)
        bpy.ops.mesh.primitive_ico_sphere_add(radius=rnd.uniform(*size), location=where(rnd), subdivisions=1)
        ob = bpy.context.active_object
        ob.data.materials.append(mats[(c, s)])
        made.append(ob)
    if tag:
        collect(tag, made)
    return made


def fir(name, base, direction, length, needles=900, m=None, twig=None, seed=1, needle=(0.014, 0.024), droop=0.12, spread=1.0, sub=7):
    """A fir branch: a twig with side twigs, needles all round. One mesh for the needles."""
    rnd = random.Random(seed)
    d = Vector(direction).normalized()
    side = d.cross(Vector((0, 0, 1)))
    side = side.normalized() if side.length > 0.01 else Vector((1, 0, 0))
    up = side.cross(d).normalized()
    lines = []

    def run(start, dr, ln, thick):
        pts = []
        n = 10
        for i in range(n + 1):
            t = i / n
            p = start + dr * (ln * t) - Vector((0, 0, 1)) * (droop * ln * t * t)
            pts.append(p)
        lines.append((pts, thick))
        return pts

    main = run(Vector(base), d, length, 1.0)
    for k in range(sub):
        t = 0.12 + 0.8 * k / max(1, sub - 1)
        at = main[min(10, int(t * 10))]
        s = 1 if k % 2 else -1
        ang = rnd.uniform(0.6, 0.85)
        dr = (d * math.cos(ang) + side * s * math.sin(ang) * spread + up * rnd.uniform(-0.12, 0.2)).normalized()
        run(at, dr, length * (0.52 * (1 - t) + 0.14), 0.6)
    twig = twig or simple("twig", (0.035, 0.02, 0.010), 0.8, grain=0.4, scale=200)
    made = []
    for pts, thick in lines:
        made.append(tube(name + "-twig", pts, 0.0028 * thick, twig, res=3, radii=[1 - 0.6 * i / 10 for i in range(11)]))
    total = sum((l[0][-1] - l[0][0]).length for l in lines)
    verts, faces = [], []
    for pts, thick in lines:
        ln = (pts[-1] - pts[0]).length
        for _ in range(int(needles * ln / total)):
            t = rnd.random() ** 0.9 * 10
            i = min(9, int(t))
            p = pts[i].lerp(pts[i + 1], t - i)
            ax = (pts[i + 1] - pts[i]).normalized()
            a = rnd.uniform(0, 2 * math.pi)
            q = ax.orthogonal().normalized()
            r = Matrix.Rotation(a, 3, ax) @ q
            lean = rnd.uniform(0.55, 0.95)
            nd = (ax * lean + r * (1.15 - lean * 0.5)).normalized()
            nl = rnd.uniform(*needle)
            wd = ax.cross(nd).normalized() * 0.00075
            tip = p + nd * nl - Vector((0, 0, 0.0015))
            midp = p + nd * nl * 0.5
            hv = nd.cross(wd).normalized() * 0.0005
            b0 = len(verts)
            verts += [p - wd * 0.5, p + wd * 0.5, midp + wd + hv, midp - wd + hv, tip]
            faces += [(b0, b0 + 1, b0 + 2, b0 + 3), (b0 + 3, b0 + 2, b0 + 4)]
    m = m or needle_mat()
    made.append(mesh(name + "-needles", verts, faces, m, smooth=False))
    return made, main


def needle_mat(name="needles", a=(0.006, 0.022, 0.010), b_=(0.030, 0.075, 0.028)):
    old = bpy.data.materials.get(name)
    if old:
        return old
    m, N, L = mat(name)
    b = bsdf(N)
    r = ramp(N, [(0.3, a), (0.75, b_)])
    L.new(tnoise(N, L, 45.0, 4), r.inputs["Fac"])
    L.new(r.outputs["Color"], b.inputs["Base Color"])
    setp(b, Roughness=0.42, Specular_IOR_Level=0.45, Subsurface_Weight=0.05, Subsurface_Scale=0.002)
    return m


# ---------- the lens ----------
def camera(loc, look, lens=50.0, focus=None, fstop=2.0, sensor=36.0, blades=9):
    """`lens` in mm for a sensor `sensor` mm tall: the phone's crop is the middle of the picture, so height is what is composed."""
    cd = bpy.data.cameras.new("cam")
    cd.lens = lens
    cd.sensor_fit = "VERTICAL"
    cd.sensor_height = sensor
    cd.clip_start = 0.01
    cd.clip_end = 3000
    cam = link(bpy.data.objects.new("cam", cd))
    cam.location = loc
    aim(cam, look)
    sc.camera = cam
    if fstop:
        cd.dof.use_dof = True
        cd.dof.focus_distance = (Vector(focus if focus is not None else look) - Vector(loc)).length
        cd.dof.aperture_fstop = fstop
        cd.dof.aperture_blades = blades
    bpy.context.view_layer.update()
    return cam


def frac(p):
    bpy.context.view_layer.update()
    c = world_to_camera_view(sc, sc.camera, Vector(p))
    return [round(c.x, 5), round(1 - c.y, 5)]


def anchor(name, p):
    ANCHORS[name] = frac(p) if not isinstance(p, list) else [frac(q) for q in p]


def world(color=(0.004, 0.006, 0.012), strength=0.6, top=None):
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
    bg.inputs["Strength"].default_value = strength
    if top is None:
        bg.inputs["Color"].default_value = (*color, 1)
    else:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(tc.outputs["Generated"], sep.inputs[0])
        r = ramp(nt.nodes, [(0.0, color), (0.55, top)])
        nt.links.new(sep.outputs["Z"], r.inputs["Fac"])
        nt.links.new(r.outputs["Color"], bg.inputs["Color"])
    return w


def haze(size, loc, density=0.02, color=(0.9, 0.92, 1.0), aniso=0.5):
    hz = box("haze", size, loc)
    m, N, L = mat("haze")
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    N.remove(bsdf(N))
    v = N.new("ShaderNodeVolumeScatter")
    v.inputs["Density"].default_value = density
    v.inputs["Anisotropy"].default_value = aniso
    v.inputs["Color"].default_value = (*color, 1)
    L.new(v.outputs[0], out.inputs["Volume"])
    hz.data.materials.append(m)
    hz["thing"] = "haze"
    return hz


# ---------- the picture ----------
def setup(exposure=0.0, look="High Contrast", samples=220, bloom=-0.35, vignette=0.42, threshold=1.2):
    sc.render.engine = "CYCLES"
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.render.resolution_percentage = int(arg("--pct", "36" if PREVIEW else "100"))
    cy = sc.cycles
    cy.samples = int(arg("--samples", "40" if PREVIEW else str(samples)))
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.03 if PREVIEW else 0.012
    cy.use_denoising = True
    cy.max_bounces = 10
    cy.transmission_bounces = 10
    cy.glossy_bounces = 6
    cy.volume_bounces = 0
    cy.transparent_max_bounces = 24
    cy.caustics_reflective = False
    cy.caustics_refractive = False
    cy.sample_clamp_indirect = 6.0
    cy.volume_step_rate = 2.5
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for t in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = t
            prefs.get_devices()
            if any(d.type == t for d in prefs.devices):
                for d in prefs.devices:
                    d.use = d.type == t
                cy.device = "GPU"
                break
        except Exception:
            pass
    # OptiX denoises on the card: OpenImageDenoise needs memory this laptop often does not have free.
    for dn in ("OPTIX", "OPENIMAGEDENOISE"):
        try:
            cy.denoiser = dn
            break
        except Exception:
            pass
    vs = sc.view_settings
    vs.view_transform = "Filmic"
    vs.look = look
    vs.exposure = exposure
    sc.use_nodes = True
    T = sc.node_tree
    T.nodes.clear()
    rl = T.nodes.new("CompositorNodeRLayers")
    gl = T.nodes.new("CompositorNodeGlare")
    gl.glare_type = "FOG_GLOW"
    gl.quality = "HIGH"
    gl.threshold = threshold
    gl.size = 8
    gl.mix = bloom
    el = T.nodes.new("CompositorNodeEllipseMask")
    el.width = 1.1
    el.height = 1.1
    bl = T.nodes.new("CompositorNodeBlur")
    bl.filter_type = "FAST_GAUSS"
    bl.use_relative = True
    bl.factor_x = 30
    bl.factor_y = 30
    vr = T.nodes.new("CompositorNodeMapRange")
    vr.inputs["To Min"].default_value = 1 - vignette
    vr.inputs["To Max"].default_value = 1.0
    mx = T.nodes.new("CompositorNodeMixRGB")
    mx.blend_type = "MULTIPLY"
    mx.inputs[0].default_value = 1.0
    co = T.nodes.new("CompositorNodeComposite")
    T.links.new(rl.outputs["Image"], gl.inputs["Image"])
    T.links.new(el.outputs["Mask"], bl.inputs["Image"])
    T.links.new(bl.outputs["Image"], vr.inputs["Value"])
    T.links.new(gl.outputs["Image"], mx.inputs[1])
    T.links.new(vr.outputs["Value"], mx.inputs[2])
    T.links.new(mx.outputs["Image"], co.inputs["Image"])


def wanted(name):
    return ONLY is None or name in ONLY or any(o.endswith("*") and name.startswith(o[:-1]) for o in ONLY)


def _save(name, alpha):
    im = sc.render.image_settings
    im.file_format = "PNG"
    im.color_depth = "8"
    im.color_mode = "RGBA" if alpha else "RGB"
    im.compression = 20
    sc.render.filepath = os.path.join(OUT, name + ".png")
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print("SAVED", name, round(time.time() - t0, 1), "s", flush=True)
    with open(os.path.join(OUT, name + ".json"), "w") as fh:
        json.dump(ANCHORS, fh)


def plate(name, hide=(), lamps=None):
    """The whole view. `hide`: things left out. `lamps`: names of the only lamps on (a light pass)."""
    if not wanted(name):
        return
    was = {o: o.hide_render for o in sc.objects}
    for o in sc.objects:
        if o.get("thing") in hide:
            o.hide_render = True
        if lamps is not None and o.type == "LIGHT" and not any(o.name.startswith(l) for l in lamps):
            o.hide_render = True
    sc.render.film_transparent = False
    sc.use_nodes = True
    _save(name, False)
    for o, v in was.items():
        o.hide_render = v


def cutout(name, show, hide=(), catcher=None, holdout=None, samples=None):
    """One thing alone on nothing, in its place, lit by the scene. `catcher`: things that keep only the shadow it throws on them.
    `holdout`: things in front of it, which cut it away."""
    if not wanted(name):
        return
    show = (show,) if isinstance(show, str) else show
    was = {o: (o.hide_render, o.visible_camera, o.is_shadow_catcher, o.is_holdout) for o in sc.objects}
    for o in sc.objects:
        t = o.get("thing")
        if t in hide or t == "haze":
            o.hide_render = True
        elif catcher and t in catcher:
            o.is_shadow_catcher = True
        elif holdout and t in holdout:
            o.is_holdout = True
        elif catcher and t not in show and o.type != "LIGHT":
            o.hide_render = True      # or its shadow would be caught as well
        elif t not in show and o.type != "LIGHT":
            o.visible_camera = False
    sc.render.film_transparent = True
    sc.use_nodes = False
    old = sc.cycles.samples
    if samples:
        sc.cycles.samples = samples
    dof = sc.camera.data.dof.use_dof
    _save(name, True)
    sc.camera.data.dof.use_dof = dof
    sc.cycles.samples = old
    for o, (a, b, c, d) in was.items():
        o.hide_render, o.visible_camera, o.is_shadow_catcher, o.is_holdout = a, b, c, d
