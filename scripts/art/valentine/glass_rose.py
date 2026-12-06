"""
Look test: a rose under a glass dome, by a window at night. One still, two states (dark / lit).

  blender.exe --background --factory-startup --python rose_dome.py -- --out DIR --state lit [--preview] [--cam close]

Units are metres. Nothing here is template code: it only renders pictures.
"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
OUT = arg("--out", os.path.dirname(os.path.abspath(__file__)))
STATE = arg("--state", "lit")
PREVIEW = "--preview" in argv
CAM = arg("--cam", "main")
SAMPLES = int(arg("--samples", "48" if PREVIEW else "320"))
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = sc.collection

# ---------- helpers ----------
def obj_from(name, verts, faces, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    col.objects.link(ob)
    return ob

def grid_faces(nu, nv):
    return [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]

def lathe(name, profile, seg=96):
    verts, faces = [], []
    n = len(profile)
    for s in range(seg):
        a = 2 * math.pi * s / seg
        for r, z in profile: verts.append((r * math.cos(a), r * math.sin(a), z))
    for s in range(seg):
        s2 = (s + 1) % seg
        for k in range(n - 1): faces.append((s * n + k, s2 * n + k, s2 * n + k + 1, s * n + k + 1))
    return obj_from(name, verts, faces)

def box(name, size, loc):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    return ob

def mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links

def bsdf(nodes):
    return next(n for n in nodes if n.type == "BSDF_PRINCIPLED")

def setp(node, **kw):
    for k, v in kw.items():
        key = k.replace("_", " ")
        if key in node.inputs: node.inputs[key].default_value = v

def subsurf(ob, lv=2):
    m = ob.modifiers.new("sub", "SUBSURF"); m.levels = lv; m.render_levels = lv

# ---------- materials ----------
def wood_material():
    m, N, L = mat("table")
    b = bsdf(N)
    tc = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.0, 14.0, 1.0)
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    warp = N.new("ShaderNodeTexNoise"); warp.inputs["Scale"].default_value = 2.2; warp.inputs["Detail"].default_value = 3
    L.new(tc.outputs["Object"], warp.inputs["Vector"])
    mixv = N.new("ShaderNodeMixRGB"); mixv.blend_type = "ADD"; mixv.inputs["Fac"].default_value = 0.35
    L.new(mp.outputs["Vector"], mixv.inputs["Color1"]); L.new(warp.outputs["Color"], mixv.inputs["Color2"])
    grain = N.new("ShaderNodeTexNoise"); grain.inputs["Scale"].default_value = 9.0; grain.inputs["Detail"].default_value = 12; grain.inputs["Roughness"].default_value = 0.62
    L.new(mixv.outputs["Color"], grain.inputs["Vector"])
    fine = N.new("ShaderNodeTexNoise"); fine.inputs["Scale"].default_value = 160.0; fine.inputs["Detail"].default_value = 4
    L.new(mp.outputs["Vector"], fine.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.30; ramp.color_ramp.elements[0].color = (0.012, 0.007, 0.004, 1)
    ramp.color_ramp.elements[1].position = 0.75; ramp.color_ramp.elements[1].color = (0.075, 0.038, 0.018, 1)
    L.new(grain.outputs["Fac"], ramp.inputs["Fac"])
    L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    # wear: polished paths and dull patches
    wear = N.new("ShaderNodeTexNoise"); wear.inputs["Scale"].default_value = 3.0; wear.inputs["Detail"].default_value = 6
    L.new(tc.outputs["Object"], wear.inputs["Vector"])
    rr = N.new("ShaderNodeMapRange"); rr.inputs["From Min"].default_value = 0.3; rr.inputs["From Max"].default_value = 0.7
    rr.inputs["To Min"].default_value = 0.16; rr.inputs["To Max"].default_value = 0.42
    L.new(wear.outputs["Fac"], rr.inputs["Value"])
    L.new(rr.outputs["Result"], b.inputs["Roughness"])
    # scratches + grain as bump
    scr = N.new("ShaderNodeTexVoronoi"); scr.feature = "DISTANCE_TO_EDGE"; scr.inputs["Scale"].default_value = 26.0
    smp = N.new("ShaderNodeMapping"); smp.inputs["Scale"].default_value = (1.0, 0.08, 1.0); smp.inputs["Rotation"].default_value = (0, 0, 0.5)
    L.new(tc.outputs["Object"], smp.inputs["Vector"]); L.new(smp.outputs["Vector"], scr.inputs["Vector"])
    sr = N.new("ShaderNodeMapRange"); sr.inputs["From Min"].default_value = 0.0; sr.inputs["From Max"].default_value = 0.012; sr.inputs["To Min"].default_value = 0.0; sr.inputs["To Max"].default_value = 1.0
    L.new(scr.outputs["Distance"], sr.inputs["Value"])
    addb = N.new("ShaderNodeMath"); addb.operation = "ADD"
    mulg = N.new("ShaderNodeMath"); mulg.operation = "MULTIPLY"; mulg.inputs[1].default_value = 0.6
    L.new(grain.outputs["Fac"], mulg.inputs[0])
    mulf = N.new("ShaderNodeMath"); mulf.operation = "MULTIPLY"; mulf.inputs[1].default_value = 0.25
    L.new(fine.outputs["Fac"], mulf.inputs[0])
    add2 = N.new("ShaderNodeMath"); add2.operation = "ADD"
    L.new(mulg.outputs[0], add2.inputs[0]); L.new(mulf.outputs[0], add2.inputs[1])
    mscr = N.new("ShaderNodeMath"); mscr.operation = "MULTIPLY"; mscr.inputs[1].default_value = 0.5
    L.new(sr.outputs["Result"], mscr.inputs[0])
    L.new(add2.outputs[0], addb.inputs[0]); L.new(mscr.outputs[0], addb.inputs[1])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.18; bump.inputs["Distance"].default_value = 0.002
    L.new(addb.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    setp(b, Specular_IOR_Level=0.5, Coat_Weight=0.15, Coat_Roughness=0.25)
    return m

def dark_wood(name, c=(0.02, 0.011, 0.006), rough=0.38):
    m, N, L = mat(name)
    b = bsdf(N)
    tc = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (2.0, 2.0, 22.0)
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 30.0; n.inputs["Detail"].default_value = 8
    L.new(mp.outputs["Vector"], n.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (c[0] * 0.4, c[1] * 0.4, c[2] * 0.4, 1); ramp.color_ramp.elements[1].color = (c[0] * 2.2, c[1] * 2.2, c[2] * 2.2, 1)
    L.new(n.outputs["Fac"], ramp.inputs["Fac"]); L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.1
    L.new(n.outputs["Fac"], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m

def glass_material(name, dust=0.10, droplets=False):
    """Glass that lets light through to what is inside (shadow rays pass), with dust and smears."""
    m, N, L = mat(name)
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    N.remove(bsdf(N))
    tc = N.new("ShaderNodeTexCoord")
    g = N.new("ShaderNodeBsdfGlass"); g.inputs["IOR"].default_value = 1.5; g.inputs["Color"].default_value = (0.97, 0.985, 0.98, 1)
    # smears: stretched noise drives roughness
    smp = N.new("ShaderNodeMapping"); smp.inputs["Scale"].default_value = (5.0, 5.0, 1.4)
    L.new(tc.outputs["Object"], smp.inputs["Vector"])
    smear = N.new("ShaderNodeTexNoise"); smear.inputs["Scale"].default_value = 6.0; smear.inputs["Detail"].default_value = 5
    L.new(smp.outputs["Vector"], smear.inputs["Vector"])
    rr = N.new("ShaderNodeMapRange"); rr.inputs["From Min"].default_value = 0.45; rr.inputs["From Max"].default_value = 0.8; rr.inputs["To Min"].default_value = 0.0; rr.inputs["To Max"].default_value = 0.09
    L.new(smear.outputs["Fac"], rr.inputs["Value"]); L.new(rr.outputs["Result"], g.inputs["Roughness"])
    # dust: fine specks, more of them low on the dome
    specks = N.new("ShaderNodeTexNoise"); specks.inputs["Scale"].default_value = 420.0; specks.inputs["Detail"].default_value = 2
    L.new(tc.outputs["Object"], specks.inputs["Vector"])
    sr = N.new("ShaderNodeMapRange"); sr.inputs["From Min"].default_value = 0.62; sr.inputs["From Max"].default_value = 0.8; sr.inputs["To Min"].default_value = 0.0; sr.inputs["To Max"].default_value = 1.0
    L.new(specks.outputs["Fac"], sr.inputs["Value"])
    film = N.new("ShaderNodeTexNoise"); film.inputs["Scale"].default_value = 9.0; film.inputs["Detail"].default_value = 4
    L.new(tc.outputs["Object"], film.inputs["Vector"])
    fr = N.new("ShaderNodeMapRange"); fr.inputs["From Min"].default_value = 0.4; fr.inputs["From Max"].default_value = 0.75; fr.inputs["To Min"].default_value = 0.15; fr.inputs["To Max"].default_value = 1.0
    L.new(film.outputs["Fac"], fr.inputs["Value"])
    mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
    L.new(sr.outputs["Result"], mul.inputs[0]); L.new(fr.outputs["Result"], mul.inputs[1])
    amt = N.new("ShaderNodeMath"); amt.operation = "MULTIPLY"; amt.inputs[1].default_value = dust
    L.new(mul.outputs[0], amt.inputs[0])
    hazeadd = N.new("ShaderNodeMath"); hazeadd.operation = "ADD"; hazeadd.inputs[1].default_value = dust * 0.12
    L.new(amt.outputs[0], hazeadd.inputs[0])
    d = N.new("ShaderNodeBsdfDiffuse"); d.inputs["Color"].default_value = (0.75, 0.72, 0.68, 1)
    mix = N.new("ShaderNodeMixShader")
    L.new(hazeadd.outputs[0], mix.inputs["Fac"]); L.new(g.outputs[0], mix.inputs[1]); L.new(d.outputs[0], mix.inputs[2])
    if droplets:
        v = N.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 55.0
        L.new(tc.outputs["Object"], v.inputs["Vector"])
        dr = N.new("ShaderNodeMapRange"); dr.inputs["From Min"].default_value = 0.0; dr.inputs["From Max"].default_value = 0.22; dr.inputs["To Min"].default_value = 1.0; dr.inputs["To Max"].default_value = 0.0
        L.new(v.outputs["Distance"], dr.inputs["Value"])
        streak_mp = N.new("ShaderNodeMapping"); streak_mp.inputs["Scale"].default_value = (40.0, 1.0, 2.5)
        L.new(tc.outputs["Object"], streak_mp.inputs["Vector"])
        streak = N.new("ShaderNodeTexNoise"); streak.inputs["Scale"].default_value = 3.0
        L.new(streak_mp.outputs["Vector"], streak.inputs["Vector"])
        addh = N.new("ShaderNodeMath"); addh.operation = "ADD"
        L.new(dr.outputs["Result"], addh.inputs[0]); L.new(streak.outputs["Fac"], addh.inputs[1])
        bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.03; bump.inputs["Distance"].default_value = 0.001
        L.new(addh.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], g.inputs["Normal"])
    lp = N.new("ShaderNodeLightPath")
    tr = N.new("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = (0.93, 0.95, 0.95, 1)
    fin = N.new("ShaderNodeMixShader")
    L.new(lp.outputs["Is Shadow Ray"], fin.inputs["Fac"]); L.new(mix.outputs[0], fin.inputs[1]); L.new(tr.outputs[0], fin.inputs[2])
    L.new(fin.outputs[0], out.inputs["Surface"])
    return m

def petal_material():
    m, N, L = mat("petal")
    b = bsdf(N)
    uv = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ"); L.new(uv.outputs["UV"], sep.inputs[0])
    # along the petal: nearly black-red at the base, deep red, a tired darker rim
    ramp = N.new("ShaderNodeValToRGB")
    e = ramp.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.035, 0.002, 0.004, 1)
    e[1].position = 1.0; e[1].color = (0.09, 0.004, 0.008, 1)
    mid = e.new(0.55); mid.color = (0.20, 0.004, 0.012, 1)
    mid2 = e.new(0.9); mid2.color = (0.13, 0.003, 0.008, 1)
    L.new(sep.outputs["Y"], ramp.inputs["Fac"])
    # veins and blotches
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 260.0; n.inputs["Detail"].default_value = 6
    vmp = N.new("ShaderNodeMapping"); vmp.inputs["Scale"].default_value = (1.0, 0.12, 1.0)
    L.new(uv.outputs["UV"], vmp.inputs["Vector"]); L.new(vmp.outputs["Vector"], n.inputs["Vector"])
    mixc = N.new("ShaderNodeMixRGB"); mixc.blend_type = "MULTIPLY"; mixc.inputs["Fac"].default_value = 0.45
    vr = N.new("ShaderNodeValToRGB"); vr.color_ramp.elements[0].color = (0.45, 0.45, 0.45, 1); vr.color_ramp.elements[1].color = (1, 1, 1, 1)
    L.new(n.outputs["Fac"], vr.inputs["Fac"])
    L.new(ramp.outputs["Color"], mixc.inputs["Color1"]); L.new(vr.outputs["Color"], mixc.inputs["Color2"])
    L.new(mixc.outputs["Color"], b.inputs["Base Color"])
    setp(b, Roughness=0.5, Subsurface_Weight=0.22, Subsurface_Scale=0.004, Sheen_Weight=0.25, Sheen_Roughness=0.4, Specular_IOR_Level=0.35)
    if "Subsurface Radius" in b.inputs: b.inputs["Subsurface Radius"].default_value = (1.0, 0.12, 0.08)
    if "Sheen Tint" in b.inputs: b.inputs["Sheen Tint"].default_value = (1.0, 0.55, 0.5, 1)
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.25; bump.inputs["Distance"].default_value = 0.0006
    L.new(n.outputs["Fac"], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m

def leaf_material():
    m, N, L = mat("leaf")
    b = bsdf(N)
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 90.0; n.inputs["Detail"].default_value = 5
    ramp = N.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color = (0.004, 0.014, 0.005, 1); ramp.color_ramp.elements[1].color = (0.018, 0.045, 0.012, 1)
    L.new(n.outputs["Fac"], ramp.inputs["Fac"]); L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    setp(b, Roughness=0.42, Subsurface_Weight=0.15, Subsurface_Scale=0.002)
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.3; bump.inputs["Distance"].default_value = 0.0005
    L.new(n.outputs["Fac"], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m

def simple(name, color, rough=0.5, metal=0.0, **kw):
    m, N, L = mat(name)
    b = bsdf(N)
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    setp(b, **kw)
    return m

def brass():
    m, N, L = mat("brass")
    b = bsdf(N)
    b.inputs["Base Color"].default_value = (0.55, 0.36, 0.14, 1); b.inputs["Metallic"].default_value = 1.0
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 35.0; n.inputs["Detail"].default_value = 6
    rr = N.new("ShaderNodeMapRange"); rr.inputs["To Min"].default_value = 0.22; rr.inputs["To Max"].default_value = 0.55
    L.new(n.outputs["Fac"], rr.inputs["Value"]); L.new(rr.outputs["Result"], b.inputs["Roughness"])
    return m

def emit(name, color, strength):
    m, N, L = mat(name)
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    N.remove(bsdf(N))
    e = N.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (*color, 1); e.inputs["Strength"].default_value = strength
    L.new(e.outputs[0], out.inputs["Surface"])
    return m

# ---------- the rose ----------
def petal_mesh(name, theta0, r0, h, span, open_, curl, seed, nu=19, nv=17, zoff=0.0):
    rnd = random.Random(seed)
    p1, p2, p3 = rnd.uniform(0, 6.28), rnd.uniform(0, 6.28), rnd.uniform(0.6, 1.4)
    verts, uvs = [], []
    for j in range(nv):
        v = j / (nv - 1)
        for i in range(nu):
            u = -1 + 2 * i / (nu - 1)
            ve = v * (1 - 0.22 * u * u)                       # rounded top edge
            wprof = 0.22 + 0.78 * math.sin(min(v / 0.72, 1.0) * math.pi / 2)
            ang = theta0 + u * span * wprof
            tip = max(0.0, ve - 0.72)
            rad = r0 + open_ * h * (ve ** 1.7) + curl * h * tip * tip * 9.0 + curl * h * 0.7 * (abs(u) ** 3) * v
            z = h * ve - curl * h * tip * tip * 3.0
            # tired edges: a slow wave, stronger at the rim
            wob = (math.sin(u * 3.1 * p3 + p1) * 0.5 + math.sin(v * 5.0 + p2) * 0.5) * h * 0.035 * (0.3 + v)
            rad += wob
            z += math.sin(u * 4.3 + p2) * h * 0.02 * v
            verts.append((rad * math.cos(ang), rad * math.sin(ang), z + zoff))
            uvs.append((0.5 + u * 0.5, v))
    ob = obj_from(name, verts, grid_faces(nu, nv))
    uvl = ob.data.uv_layers.new(name="UVMap")
    for loop in ob.data.loops: uvl.data[loop.index].uv = uvs[loop.vertex_index]
    sol = ob.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.0005; sol.offset = 0
    subsurf(ob, 3)
    return ob

def build_rose(at, lean=(0.05, 0.03)):
    root = bpy.data.objects.new("rose", None); col.objects.link(root)
    pm = petal_material()
    layers = [  # count, r0, h, span, open, curl, zoff
        (3, 0.0025, 0.040, 2.3, 0.03, 0.00, 0.006),
        (3, 0.0050, 0.044, 1.9, 0.07, 0.02, 0.004),
        (4, 0.0080, 0.047, 1.55, 0.13, 0.05, 0.002),
        (5, 0.0110, 0.049, 1.20, 0.22, 0.16, 0.000),
        (5, 0.0140, 0.048, 1.02, 0.32, 0.30, -0.002),
        (6, 0.0165, 0.045, 0.90, 0.44, 0.46, -0.004),
        (5, 0.0180, 0.041, 0.80, 0.54, 0.60, -0.007),
    ]
    golden = 2.39996
    k = 0
    head = bpy.data.objects.new("head", None); col.objects.link(head); head.parent = root
    for (count, r0, h, span, open_, curl, zoff) in layers:
        for c in range(count):
            th = k * golden + random.uniform(-0.12, 0.12)
            ob = petal_mesh(f"petal{k}", th, r0, h * random.uniform(0.94, 1.05), span, open_ * random.uniform(0.9, 1.12), curl * random.uniform(0.8, 1.25), 100 + k, zoff=zoff)
            ob.data.materials.append(pm); ob.parent = head
            k += 1
    # receptacle + sepals
    lm = leaf_material()
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.011, location=(0, 0, -0.004), segments=24, ring_count=12)
    rec = bpy.context.active_object; rec.scale = (1, 1, 1.25); rec.data.materials.append(lm); rec.parent = head
    for p in rec.data.polygons: p.use_smooth = True
    for s in range(5):
        a = s * 2 * math.pi / 5 + 0.3
        verts = []
        nu, nv = 5, 8
        for j in range(nv):
            v = j / (nv - 1)
            w = 0.006 * (1 - v) ** 0.8 * (0.35 + 0.65 * math.sin(min(v * 3, 1) * math.pi / 2))
            for i in range(nu):
                u = -1 + 2 * i / (nu - 1)
                r = 0.010 + 0.030 * v
                zz = -0.004 - 0.020 * v * v - 0.004 * v
                verts.append((r * math.cos(a) - u * w * math.sin(a), r * math.sin(a) + u * w * math.cos(a), zz + 0.002 * (1 - u * u)))
        sp = obj_from(f"sepal{s}", verts, grid_faces(nu, nv)); sp.data.materials.append(lm); sp.parent = head
        subsurf(sp, 1)
    # stem: a slight S from the base up to the head
    stem_h = at[2]
    pts = []
    n = 24
    for i in range(n + 1):
        t = i / n
        x = lean[0] * (t ** 2) + 0.006 * math.sin(t * math.pi * 1.4)
        y = lean[1] * (t ** 2)
        pts.append(Vector((x, y, t)))
    cu = bpy.data.curves.new("stem", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0024; cu.bevel_resolution = 6
    sp = cu.splines.new("NURBS"); sp.points.add(n); sp.use_endpoint_u = True
    return root, head, lm, pts, cu, sp

def leaf_mesh(name, length=0.05, width=0.026):
    nu, nv = 9, 14
    verts, uvs = [], []
    for j in range(nv):
        v = j / (nv - 1)
        w = width * 0.5 * math.sin(math.pi * (v ** 0.75)) ** 0.9
        for i in range(nu):
            u = -1 + 2 * i / (nu - 1)
            x = u * w * (1 + 0.06 * math.sin(v * 40 + u * 3))        # a hint of serration
            y = v * length
            z = 0.005 * abs(u) ** 1.4 * math.sin(math.pi * v) - 0.012 * v * v
            verts.append((x, y, z)); uvs.append((0.5 + 0.5 * u, v))
    ob = obj_from(name, verts, grid_faces(nu, nv))
    sol = ob.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.0004
    subsurf(ob, 1)
    return ob

def loose_petal(name, loc, rot, scale=1.0, seed=0):
    rnd = random.Random(seed)
    nu, nv = 11, 11
    L_, W_ = 0.040 * scale, 0.034 * scale
    verts, uvs = [], []
    for j in range(nv):
        v = j / (nv - 1)
        w = W_ * 0.5 * (0.2 + 0.8 * math.sin(min(v / 0.7, 1) * math.pi / 2))
        for i in range(nu):
            u = -1 + 2 * i / (nu - 1)
            ve = v * (1 - 0.2 * u * u)
            x = u * w; y = ve * L_
            z = 0.008 * scale * (u * u) * (0.4 + v) + 0.006 * scale * math.sin(ve * math.pi) + 0.004 * scale * max(0, ve - 0.75) * 4
            z += 0.0012 * math.sin(u * 5 + seed) * v
            verts.append((x, y - L_ * 0.5, z)); uvs.append((0.5 + 0.5 * u, v))
    ob = obj_from(name, verts, grid_faces(nu, nv))
    uvl = ob.data.uv_layers.new(name="UVMap")
    for loop in ob.data.loops: uvl.data[loop.index].uv = uvs[loop.vertex_index]
    sol = ob.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.0005
    subsurf(ob, 2)
    ob.location = loc; ob.rotation_euler = rot
    return ob

# ---------- build ----------
TABLE_Z = 0.0
BASE_H = 0.028
BASE_R = 0.135
DOME_R = 0.112
DOME_H = 0.31

# table: a thick top that runs to the window wall
table = box("table", (2.4, 1.5, 0.05), (0, 0.25, -0.025))
table.data.materials.append(wood_material())
bev = table.modifiers.new("bev", "BEVEL"); bev.width = 0.004; bev.segments = 3

# base of the dome: a turned dark wooden plinth with a shallow lip
prof = [(0.0, 0.0), (BASE_R, 0.0), (BASE_R + 0.004, 0.004), (BASE_R + 0.004, 0.012), (BASE_R - 0.002, 0.018), (BASE_R - 0.006, 0.020), (BASE_R - 0.010, BASE_H), (DOME_R + 0.006, BASE_H), (DOME_R + 0.004, BASE_H - 0.003), (0.0, BASE_H - 0.003)]
base = lathe("base", prof)
base.data.materials.append(dark_wood("plinth", (0.016, 0.009, 0.005), 0.33))

# the dome: straight wall, round shoulder, a plain glass knob
dp = []
wall_h = DOME_H - DOME_R * 0.85
dp.append((DOME_R, 0.0)); dp.append((DOME_R, wall_h * 0.5)); dp.append((DOME_R, wall_h))
for i in range(1, 17):
    a = (i / 16) * (math.pi / 2)
    dp.append((DOME_R * math.cos(a), wall_h + DOME_R * 0.85 * math.sin(a)))
dp[-1] = (0.0001, DOME_H)
dome = lathe("dome", dp, seg=128)
dome.location = (0, 0, BASE_H - 0.003)
sol = dome.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.0028; sol.offset = -1
subsurf(dome, 1)
gm = glass_material("dome_glass", dust=0.16)
dome.data.materials.append(gm)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.017, location=(0, 0, BASE_H - 0.003 + DOME_H + 0.013), segments=32, ring_count=16)
knob = bpy.context.active_object; knob.data.materials.append(gm)
for p in knob.data.polygons: p.use_smooth = True
LIFT = float(arg("--lift", "0"))          # the gift lifts the glass: metres up, 9 = gone
dome.location.z += LIFT; knob.location.z += LIFT
if LIFT >= 9: dome.hide_render = True; knob.hide_render = True

# the rose, standing in a small brass holder
HEAD_Z = BASE_H + 0.185
root, head, lm, pts, cu, spn = build_rose((0, 0, HEAD_Z))
stem_len = HEAD_Z - BASE_H + 0.004
for i, p in enumerate(pts):
    spn.points[i].co = (p.x, p.y, p.z * stem_len, 1)
stem = bpy.data.objects.new("stem", cu); col.objects.link(stem); stem.parent = root
stem.data.materials.append(simple("stemgreen", (0.012, 0.03, 0.01), 0.5))
top = pts[-1]
head.location = (top.x, top.y, top.z * stem_len + 0.006)
head.rotation_euler = (math.radians(26), math.radians(8), math.radians(40))
root.location = (-0.012, 0.0, BASE_H - 0.003)
# leaves
for (t, yaw, pitch, sc_) in [(0.42, 0.6, 0.5, 1.0), (0.46, 2.5, 0.35, 0.9), (0.66, -1.9, 0.6, 0.8)]:
    lf = leaf_mesh("leaf", 0.052 * sc_, 0.028 * sc_)
    lf.data.materials.append(lm); lf.parent = root
    px = 0.05 * t * t + 0.006 * math.sin(t * math.pi * 1.4); py = 0.03 * t * t
    lf.location = (px, py, t * stem_len)
    lf.rotation_euler = (pitch, 0, yaw)
bpy.ops.mesh.primitive_cone_add(radius1=0.014, radius2=0.006, depth=0.022, location=(-0.012, 0.0, BASE_H + 0.008), vertices=40)
holder = bpy.context.active_object; holder.data.materials.append(brass())
for p in holder.data.polygons: p.use_smooth = True

# fallen petals: three under the dome, three on the table
pm = bpy.data.materials["petal"]
fallen = [
    ((0.165, -0.125, 0.001), (0.06, 0.04, 1.1), 1.0, 4),
    ((-0.125, -0.075, 0.001), (-0.05, 0.10, 3.7), 1.05, 5),
    ((0.105, -0.330, 0.001), (0.03, -0.05, 5.5), 0.95, 6),
]
for i, (loc, rot, s, seed) in enumerate(fallen):
    lp = loose_petal(f"fallen{i}", loc, rot, s, seed); lp.data.materials.append(pm)

# the candle: a used pillar on a brass dish, behind and to the left
CX, CY = -0.215, -0.070
dish = lathe("dish", [(0.0, 0.0), (0.050, 0.0), (0.058, 0.006), (0.060, 0.012), (0.056, 0.012), (0.048, 0.005), (0.0, 0.005)], 64)
dish.location = (CX, CY, 0); dish.data.materials.append(bpy.data.materials["brass"])
CAND_H = 0.105
cp = [(0.0, 0.0), (0.030, 0.0), (0.0305, CAND_H * 0.6), (0.030, CAND_H - 0.004), (0.027, CAND_H), (0.020, CAND_H - 0.006), (0.006, CAND_H - 0.011), (0.0, CAND_H - 0.012)]
candle = lathe("candle", cp, 64); candle.location = (CX, CY, 0.005)
wax, WN, WL = mat("wax")
wb = bsdf(WN)
wb.inputs["Base Color"].default_value = (0.78, 0.72, 0.60, 1); wb.inputs["Roughness"].default_value = 0.48
setp(wb, Subsurface_Weight=1.0, Subsurface_Scale=0.009)
if "Subsurface Radius" in wb.inputs: wb.inputs["Subsurface Radius"].default_value = (1.0, 0.55, 0.25)
wn = WN.new("ShaderNodeTexNoise"); wn.inputs["Scale"].default_value = 18.0
wbump = WN.new("ShaderNodeBump"); wbump.inputs["Strength"].default_value = 0.2; wbump.inputs["Distance"].default_value = 0.002
WL.new(wn.outputs["Fac"], wbump.inputs["Height"]); WL.new(wbump.outputs["Normal"], wb.inputs["Normal"])
candle.data.materials.append(wax)
# drips
for i in range(5):
    a = random.uniform(0, 6.28); ln = random.uniform(0.02, 0.06)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.004, location=(CX + 0.0305 * math.cos(a), CY + 0.0305 * math.sin(a), 0.005 + CAND_H - ln * 0.5 - 0.006), segments=12, ring_count=8)
    d = bpy.context.active_object; d.scale = (0.8, 0.8, ln / 0.008); d.data.materials.append(wax)
    for p in d.data.polygons: p.use_smooth = True
bpy.ops.mesh.primitive_cylinder_add(radius=0.0009, depth=0.012, location=(CX, CY, 0.005 + CAND_H - 0.006), vertices=8)
wick = bpy.context.active_object; wick.rotation_euler = (0.15, 0.1, 0); wick.data.materials.append(simple("wick", (0.01, 0.008, 0.006), 0.9))
FLAME_Z = 0.005 + CAND_H + 0.012
if STATE == "lit":
    fl = lathe("flame", [(0.0, -0.012), (0.0035, -0.008), (0.0048, -0.002), (0.0040, 0.006), (0.0022, 0.014), (0.0006, 0.021), (0.0, 0.024)], 24)
    fl.location = (CX, CY, FLAME_Z)
    fm, FN, FL = mat("flame")
    fo = next(n for n in FN if n.type == "OUTPUT_MATERIAL"); FN.remove(bsdf(FN))
    tc = FN.new("ShaderNodeTexCoord"); sp_ = FN.new("ShaderNodeSeparateXYZ"); FL.new(tc.outputs["Generated"], sp_.inputs[0])
    fr = FN.new("ShaderNodeValToRGB")
    fr.color_ramp.elements[0].color = (0.10, 0.16, 0.6, 1); fr.color_ramp.elements[1].color = (1.0, 0.72, 0.30, 1)
    e2 = fr.color_ramp.elements.new(0.28); e2.color = (1.0, 0.50, 0.12, 1)
    FL.new(sp_.outputs["Z"], fr.inputs["Fac"])
    fe = FN.new("ShaderNodeEmission"); fe.inputs["Strength"].default_value = 60.0
    FL.new(fr.outputs["Color"], fe.inputs["Color"]); FL.new(fe.outputs[0], fo.inputs["Surface"])
    fl.data.materials.append(fm)
    fl.visible_shadow = False
    ld = bpy.data.lights.new("candlelight", "POINT"); ld.energy = float(arg("--candle", "5.0")); ld.color = (1.0, 0.56, 0.24); ld.shadow_soft_size = 0.012
    lo = bpy.data.objects.new("candlelight", ld); col.objects.link(lo); lo.location = (CX, CY, FLAME_Z + 0.004)
    # the candle, helped: a small soft warm source from the same side, as a gaffer would add
    kd = bpy.data.lights.new("kick", "AREA"); kd.size = 0.25; kd.energy = float(arg("--kick", "1.6")); kd.color = (1.0, 0.60, 0.30)
    ko = bpy.data.objects.new("kick", kd); col.objects.link(ko); ko.location = (-0.42, -0.30, 0.34); ko.visible_camera = False; ko.visible_glossy = False; ko.visible_transmission = False
    ko.rotation_euler = (Vector((0.0, 0.0, 0.22)) - Vector(ko.location)).to_track_quat("-Z", "Y").to_euler()

# the window wall: 1.05 m behind the rose
WY = 1.05
WIN_W, WIN_H, SILL_Z = 1.10, 1.60, 0.10
wallm = simple("wall", (0.022, 0.024, 0.028), 0.85)
framem = dark_wood("frame", (0.014, 0.010, 0.008), 0.45)
for nm, size, loc in [
    ("wall_l", (2.0, 0.12, 4.0), (-WIN_W / 2 - 1.0, WY + 0.06, 1.0)),
    ("wall_r", (2.0, 0.12, 4.0), (WIN_W / 2 + 1.0, WY + 0.06, 1.0)),
    ("wall_b", (WIN_W, 0.12, 2.0), (0, WY + 0.06, SILL_Z - 1.0)),
    ("wall_t", (WIN_W, 0.12, 2.0), (0, WY + 0.06, SILL_Z + WIN_H + 1.0)),
]:
    w = box(nm, size, loc); w.data.materials.append(wallm)
for nm, size, loc in [
    ("fr_l", (0.05, 0.07, WIN_H), (-WIN_W / 2 + 0.025, WY, SILL_Z + WIN_H / 2)),
    ("fr_r", (0.05, 0.07, WIN_H), (WIN_W / 2 - 0.025, WY, SILL_Z + WIN_H / 2)),
    ("fr_b", (WIN_W, 0.09, 0.05), (0, WY - 0.01, SILL_Z + 0.025)),
    ("fr_t", (WIN_W, 0.07, 0.05), (0, WY, SILL_Z + WIN_H - 0.025)),
    ("mull_v", (0.028, 0.045, WIN_H), (0.21, WY, SILL_Z + WIN_H / 2)),
    ("mull_h", (WIN_W, 0.045, 0.028), (0, WY, SILL_Z + 0.78)),
]:
    f = box(nm, size, loc); f.data.materials.append(framem)
pane = box("pane", (WIN_W, 0.004, WIN_H), (0, WY + 0.012, SILL_Z + WIN_H / 2))
pane.data.materials.append(glass_material("pane_glass", dust=0.003, droplets=False))

# the city: lights far away, which the lens turns into discs
palette = [((1.0, 0.58, 0.24), 14), ((1.0, 0.74, 0.46), 8), ((0.28, 0.52, 0.66), 2), ((1.0, 0.36, 0.10), 5), ((0.70, 0.76, 0.9), 1)]
bag = [c for c, n in palette for _ in range(n)]
mats = {}
rc = random.Random(21)
for i in range(130):
    c = rc.choice(bag); stren = rc.choice([12, 25, 40, 70, 110, 160])
    key = (c, stren)
    if key not in mats: mats[key] = emit(f"city{len(mats)}", c, stren * float(arg("--city", "1.0")))
    near = i % 3 == 0
    y = rc.uniform(3.2, 7.0) if near else rc.uniform(22, 60)
    if i % 7 == 1 or i == 0: cl = (rc.uniform(-0.38, 0.38), rc.uniform(-0.06, 0.42))
    x = (cl[0] + rc.gauss(0, 0.07)) * y
    z = (cl[1] + rc.gauss(0, 0.06)) * y + 0.3
    bpy.ops.mesh.primitive_ico_sphere_add(radius=(rc.uniform(0.004, 0.009) if near else rc.uniform(0.05, 0.14) * (y / 30)), location=(x, y + WY, z), subdivisions=1)
    bpy.context.active_object.data.materials.append(mats[key])
# a dark blue night behind the lights
sky = box("sky", (160, 0.1, 120), (0, 70, 10)); sky.data.materials.append(emit("sky", (0.012, 0.022, 0.05), 0.35))

# cold light through the window: the dim fill, and the only light in the dark state
moon = bpy.data.lights.new("windowlight", "AREA"); moon.shape = "RECTANGLE"; moon.size = 1.0; moon.size_y = 1.5
moon.color = (0.42, 0.58, 1.0); moon.energy = float(arg("--moon", "5" if STATE == "lit" else "70"))
mo = bpy.data.objects.new("windowlight", moon); col.objects.link(mo); mo.visible_camera = False; mo.visible_transmission = False
mo.location = (0.55, WY + 0.45, 0.95)
mo.rotation_euler = (Vector((0, 0, 0.15)) - Vector(mo.location)).to_track_quat("-Z", "Y").to_euler()
# a streetlamp far below the window: a faint warm kick on the dome's far edge in both states
lamp = bpy.data.lights.new("street", "SPOT"); lamp.energy = float(arg("--street", "40")); lamp.color = (1.0, 0.62, 0.3); lamp.spot_size = math.radians(40); lamp.shadow_soft_size = 0.1
la = bpy.data.objects.new("street", lamp); col.objects.link(la); la.visible_camera = False; la.visible_transmission = False
la.location = (-0.9, WY + 1.6, 0.2)
la.rotation_euler = (Vector((0.0, 0, 0.22)) - Vector(la.location)).to_track_quat("-Z", "Y").to_euler()

# haze in the room
hz = box("haze", (3.0, 2.2, 2.6), (0, 0.0, 1.0))
hm, HN, HL = mat("haze")
ho = next(n for n in HN if n.type == "OUTPUT_MATERIAL"); HN.remove(bsdf(HN))
vs = HN.new("ShaderNodeVolumeScatter"); vs.inputs["Density"].default_value = float(arg("--haze", "0.026")); vs.inputs["Anisotropy"].default_value = 0.55
vs.inputs["Color"].default_value = (0.9, 0.92, 1.0, 1)
HL.new(vs.outputs[0], ho.inputs["Volume"])
hz.data.materials.append(hm)

# world: almost nothing
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.004, 0.006, 0.012, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6

# ---------- camera ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); col.objects.link(cam); sc.camera = cam
bpy.context.view_layer.update(); focus_pt = head.matrix_world.translation + Vector((0, -0.02, 0.02))
if CAM == "close":
    cd.lens = 85; cam.location = (0.16, -0.78, 0.235); look = Vector((0.005, 0, 0.215)); cd.dof.aperture_fstop = 2.0
else:
    cd.lens = float(arg("--lens", "58")); cam.location = (0.06, -1.22, 0.25); look = Vector((-0.075, 0, 0.325)); cd.dof.aperture_fstop = float(arg("--fstop", "1.8"))
cam.rotation_euler = (look - Vector(cam.location)).to_track_quat("-Z", "Y").to_euler()
cd.dof.use_dof = True; cd.dof.focus_distance = (focus_pt - Vector(cam.location)).length; cd.dof.aperture_blades = 9; cd.dof.aperture_ratio = 1.0
cd.sensor_width = 36

# ---------- render ----------
sc.render.engine = "CYCLES"
W, H = 1080, 1920
sc.render.resolution_x = W; sc.render.resolution_y = H
sc.render.resolution_percentage = int(arg("--pct", "50" if PREVIEW else "100"))
cy = sc.cycles
cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02 if PREVIEW else 0.008
cy.use_denoising = True
try: cy.denoiser = "OPENIMAGEDENOISE"
except Exception: pass
cy.max_bounces = 14; cy.transmission_bounces = 14; cy.glossy_bounces = 8; cy.volume_bounces = 1; cy.transparent_max_bounces = 16
cy.caustics_reflective = False; cy.caustics_refractive = False
cy.sample_clamp_indirect = 6.0
cy.volume_step_rate = 2.0
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for t in ("OPTIX", "CUDA", "HIP", "ONEAPI"):
        try:
            prefs.compute_device_type = t; prefs.get_devices()
            devs = [d for d in prefs.devices if d.type == t]
            if devs:
                for d in prefs.devices: d.use = d.type == t
                cy.device = "GPU"; print("GPU:", t, [d.name for d in devs]); break
        except Exception: pass
except Exception as ex:
    print("cpu", ex)

vs_ = sc.view_settings
vs_.view_transform = "Filmic"; vs_.look = arg("--look", "High Contrast"); vs_.exposure = float(arg("--exposure", "0.0" if STATE == "lit" else "0.25")); vs_.gamma = 1.0

# compositor: bloom round the flame and the city, a breath of chromatic softness, a vignette
sc.use_nodes = True
T = sc.node_tree; T.nodes.clear()
rl = T.nodes.new("CompositorNodeRLayers")
gl = T.nodes.new("CompositorNodeGlare"); gl.glare_type = "FOG_GLOW"; gl.quality = "HIGH"; gl.threshold = 1.2; gl.size = 8; gl.mix = -0.35
ld_ = T.nodes.new("CompositorNodeLensdist"); ld_.inputs[1].default_value = 0.0; ld_.inputs[2].default_value = 0.012; ld_.use_fit = True
el = T.nodes.new("CompositorNodeEllipseMask"); el.width = 1.05; el.height = 0.95
bl = T.nodes.new("CompositorNodeBlur"); bl.filter_type = "FAST_GAUSS"; bl.use_relative = True; bl.factor_x = 28; bl.factor_y = 28
vr = T.nodes.new("CompositorNodeMapRange"); vr.inputs["To Min"].default_value = 0.38; vr.inputs["To Max"].default_value = 1.0
mx = T.nodes.new("CompositorNodeMixRGB"); mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0
co = T.nodes.new("CompositorNodeComposite")
T.links.new(rl.outputs["Image"], gl.inputs["Image"]); T.links.new(gl.outputs["Image"], ld_.inputs["Image"])
T.links.new(el.outputs["Mask"], bl.inputs["Image"]); T.links.new(bl.outputs["Image"], vr.inputs["Value"])
T.links.new(ld_.outputs["Image"], mx.inputs[1]); T.links.new(vr.outputs["Value"], mx.inputs[2])
T.links.new(mx.outputs["Image"], co.inputs["Image"])

# a loose petal alone, on nothing, lit by the room: the gift drops these from the rose
SPRITE = arg("--sprite")
if SPRITE:
    k = int(SPRITE)
    for ob in list(sc.objects):
        if ob.type == "MESH" or ob.type == "CURVE": ob.visible_camera = False
    hz.hide_render = True
    rots = [(1.25, 0.2, 0.6), (1.5, -0.3, 2.4), (1.0, 0.5, 4.0), (1.7, 0.1, 5.2)]
    sp = loose_petal("sprite", (-0.02, -0.07, HEAD_Z - 0.02), rots[k % 4], 1.0, 20 + k); sp.data.materials.append(pm)
    sc.render.film_transparent = True
    sc.use_nodes = False
from bpy_extras.object_utils import world_to_camera_view
import json
bpy.context.view_layer.update()
def frac(p):
    c = world_to_camera_view(sc, cam, Vector(p)); return [round(c.x, 5), round(1 - c.y, 5)]
anch = {"head": frac(head.matrix_world.translation), "plinth": frac((0, -0.06, BASE_H)), "plinthLeft": frac((-BASE_R, 0, BASE_H)), "plinthRight": frac((BASE_R, 0, BASE_H)),
        "knob": frac((0, 0, BASE_H + DOME_H + 0.02)), "table": frac((0, -0.2, 0)), "sprite": frac((-0.02, -0.07, HEAD_Z - 0.02))}
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_depth = "8"
if SPRITE: sc.render.image_settings.color_mode = "RGBA"
name = arg("--name", f"rose-dome-{STATE}" + ("-close" if CAM == "close" else ""))
sc.render.filepath = os.path.join(OUT, name + ".png")
import time
t0 = time.time()
bpy.ops.render.render(write_still=True)
print("Saved", sc.render.filepath, "seconds", round(time.time() - t0, 1))
with open(os.path.join(OUT, name + ".json"), "w") as fh: json.dump(anch, fh)
if "--blend" in argv:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "rose-dome.blend"))
