"""
The stage of the Funny gifts: a dark theatre, one spotlight, and either a cat on a velvet cushion that
gives you the finger (The Announcement) or a gold trophy with a brass plaque (The Award).
States: --state dark (spot off) | lit; --nocat (empty stage); --blink (cat, eyes shut);
--prop trophy [--cam plaque] [--blank] (plaque without words, the page lays them on).
Each render writes <name>.json beside the picture.

  blender.exe --background --factory-startup --python scripts/art/funny/stage.py -- --out DIR --name NAME [--state dark] [--nocat] [--blink] [--prop trophy] [--cam plaque] [--blank] [--preview]

Units are metres. Nothing here is template code: it only renders pictures.
"""
import bpy, bmesh, math, random, sys, os, time
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
OUT = arg("--out", os.path.dirname(os.path.abspath(__file__)))
PREVIEW = "--preview" in argv
CLAY = "--clay" in argv
NOCAT = "--nocat" in argv
STATE = arg("--state", "lit")
BLINK = "--blink" in argv
BLANK = "--blank" in argv
DUSTY = "--dusty" in argv         # the plaque under years of dust (the recipient rubs it clean)
FUR = arg("--fur", "cream")
PROP = arg("--prop", "cat")          # cat | trophy
CAM = arg("--cam", "wide")           # wide | plaque
SAMPLES = int(arg("--samples", "40" if PREVIEW else "260"))
random.seed(11)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = sc.collection

# ---------- helpers ----------
def link(ob):
    col.objects.link(ob); return ob

def mesh_obj(name, bm, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new(name, me))

def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links

def bsdf(nodes):
    return next(n for n in nodes if n.type == "BSDF_PRINCIPLED")

def setp(node, **kw):
    for k, v in kw.items():
        key = k.replace("_", " ")
        if key in node.inputs: node.inputs[key].default_value = v

def simple(name, color, rough=0.5, metal=0.0, **kw):
    m, N, L = mat(name); b = bsdf(N)
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    setp(b, **kw)
    return m

def emit(name, color, strength):
    m, N, L = mat(name)
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL"); N.remove(bsdf(N))
    e = N.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (*color, 1); e.inputs["Strength"].default_value = strength
    L.new(e.outputs[0], out.inputs["Surface"])
    return m

def aim(ob, target):
    ob.rotation_euler = (Vector(target) - Vector(ob.location)).to_track_quat("-Z", "Y").to_euler()

def smoothstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

# ---------- materials ----------
def stage_wood():
    m, N, L = mat("stage")
    b = bsdf(N)
    tc = N.new("ShaderNodeTexCoord"); oi = N.new("ShaderNodeObjectInfo")
    off = N.new("ShaderNodeVectorMath"); off.operation = "SCALE"; off.inputs["Scale"].default_value = 37.0
    comb = N.new("ShaderNodeCombineXYZ"); L.new(oi.outputs["Random"], comb.inputs["X"]); L.new(oi.outputs["Random"], comb.inputs["Z"])
    L.new(comb.outputs[0], off.inputs[0])
    add = N.new("ShaderNodeVectorMath"); add.operation = "ADD"
    L.new(tc.outputs["Object"], add.inputs[0]); L.new(off.outputs[0], add.inputs[1])
    mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.2, 16.0, 16.0)
    L.new(add.outputs[0], mp.inputs["Vector"])
    grain = N.new("ShaderNodeTexNoise"); grain.inputs["Scale"].default_value = 7.0; grain.inputs["Detail"].default_value = 10; grain.inputs["Roughness"].default_value = 0.6
    L.new(mp.outputs["Vector"], grain.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.32; ramp.color_ramp.elements[0].color = (0.010, 0.006, 0.004, 1)
    ramp.color_ramp.elements[1].position = 0.78; ramp.color_ramp.elements[1].color = (0.060, 0.032, 0.016, 1)
    L.new(grain.outputs["Fac"], ramp.inputs["Fac"])
    tint = N.new("ShaderNodeMixRGB"); tint.blend_type = "MULTIPLY"; tint.inputs["Fac"].default_value = 1.0
    tr = N.new("ShaderNodeMapRange"); tr.inputs["To Min"].default_value = 0.6; tr.inputs["To Max"].default_value = 1.25
    L.new(oi.outputs["Random"], tr.inputs["Value"])
    L.new(ramp.outputs["Color"], tint.inputs["Color1"]); L.new(tr.outputs["Result"], tint.inputs["Color2"])
    L.new(tint.outputs["Color"], b.inputs["Base Color"])
    wear = N.new("ShaderNodeTexNoise"); wear.inputs["Scale"].default_value = 2.4; wear.inputs["Detail"].default_value = 6
    L.new(tc.outputs["Generated"], wear.inputs["Vector"])
    rr = N.new("ShaderNodeMapRange"); rr.inputs["From Min"].default_value = 0.3; rr.inputs["From Max"].default_value = 0.7
    rr.inputs["To Min"].default_value = 0.20; rr.inputs["To Max"].default_value = 0.50
    L.new(wear.outputs["Fac"], rr.inputs["Value"]); L.new(rr.outputs["Result"], b.inputs["Roughness"])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.2; bump.inputs["Distance"].default_value = 0.002
    L.new(grain.outputs["Fac"], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    setp(b, Coat_Weight=0.2, Coat_Roughness=0.2)
    return m

def velvet(name, color, sheen=(1.0, 0.35, 0.30)):
    m, N, L = mat(name); b = bsdf(N)
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 420.0; n.inputs["Detail"].default_value = 2
    mixc = N.new("ShaderNodeMixRGB"); mixc.blend_type = "MULTIPLY"; mixc.inputs["Fac"].default_value = 0.35
    mixc.inputs["Color1"].default_value = (*color, 1)
    L.new(n.outputs["Fac"], mixc.inputs["Color2"]); L.new(mixc.outputs["Color"], b.inputs["Base Color"])
    setp(b, Roughness=0.95, Sheen_Weight=1.0, Sheen_Roughness=0.35, Specular_IOR_Level=0.1)
    if "Sheen Tint" in b.inputs: b.inputs["Sheen Tint"].default_value = (*sheen, 1)
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.08; bump.inputs["Distance"].default_value = 0.0005
    L.new(n.outputs["Fac"], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m

def gold():
    m, N, L = mat("gold"); b = bsdf(N)
    b.inputs["Base Color"].default_value = (0.62, 0.40, 0.13, 1); b.inputs["Metallic"].default_value = 1.0
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 60.0; n.inputs["Detail"].default_value = 5
    rr = N.new("ShaderNodeMapRange"); rr.inputs["To Min"].default_value = 0.25; rr.inputs["To Max"].default_value = 0.5
    L.new(n.outputs["Fac"], rr.inputs["Value"]); L.new(rr.outputs["Result"], b.inputs["Roughness"])
    return m

FURS = {  # melanin, redness, skin colour
    "cream": (0.10, 0.75, (0.72, 0.60, 0.50)),
    "ginger": (0.42, 1.0, (0.55, 0.30, 0.14)),
    "grey": (0.55, 0.0, (0.28, 0.28, 0.30)),
}

def fur_material():
    mel, red, _ = FURS[FUR]
    m, N, L = mat("fur")
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL"); N.remove(bsdf(N))
    h = N.new("ShaderNodeBsdfHairPrincipled"); h.parametrization = "MELANIN"
    setp(h, Melanin=mel, Melanin_Redness=red, Roughness=0.38, Radial_Roughness=0.55, Coat=0.1, Random_Color=0.18, Random_Roughness=0.15)
    L.new(h.outputs[0], out.inputs["Surface"])
    return m

def eye_material():
    """Object space: the eye looks down -Y. Amber iris, a tall oval pupil, a wet coat."""
    m, N, L = mat("eye"); b = bsdf(N)
    tc = N.new("ShaderNodeTexCoord"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Object"], sep.inputs[0])
    def math_(op, a=None, bv=None):
        n = N.new("ShaderNodeMath"); n.operation = op
        for i, v in enumerate((a, bv)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    R = 0.024
    x2 = math_("POWER", sep.outputs["X"], 2.0); z2 = math_("POWER", sep.outputs["Z"], 2.0)
    r = math_("SQRT", math_("ADD", x2, z2))
    rn = math_("DIVIDE", r, R)
    # pupil: an oval, 0.30 R wide, 0.62 R tall
    px = math_("POWER", math_("DIVIDE", sep.outputs["X"], R * 0.30), 2.0)
    pz = math_("POWER", math_("DIVIDE", sep.outputs["Z"], R * 0.62), 2.0)
    pup = math_("LESS_THAN", math_("ADD", px, pz), 1.0)
    iris = N.new("ShaderNodeValToRGB")
    e = iris.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.55, 0.50, 0.06, 1)
    e[1].position = 0.80; e[1].color = (0.03, 0.015, 0.004, 1)
    mid = e.new(0.45); mid.color = (0.85, 0.42, 0.03, 1)
    rim = e.new(0.72); rim.color = (0.45, 0.16, 0.01, 1)
    L.new(rn, iris.inputs["Fac"])
    fib = N.new("ShaderNodeTexNoise"); fib.inputs["Scale"].default_value = 900.0
    mixf = N.new("ShaderNodeMixRGB"); mixf.blend_type = "MULTIPLY"; mixf.inputs["Fac"].default_value = 0.35
    L.new(iris.outputs["Color"], mixf.inputs["Color1"]); L.new(fib.outputs["Fac"], mixf.inputs["Color2"])
    fin = N.new("ShaderNodeMixRGB"); fin.inputs["Color2"].default_value = (0.0, 0.0, 0.0, 1)
    L.new(pup, fin.inputs["Fac"]); L.new(mixf.outputs["Color"], fin.inputs["Color1"])
    L.new(fin.outputs["Color"], b.inputs["Base Color"])
    # a little of its own glow, so the eyes hold in the dark like a cat's do
    L.new(fin.outputs["Color"], b.inputs["Emission Color"] if "Emission Color" in b.inputs else b.inputs["Emission"])
    setp(b, Emission_Strength=0.25, Roughness=0.08, Coat_Weight=1.0, Coat_Roughness=0.03, Specular_IOR_Level=0.6)
    return m

# ---------- the cat ----------
def add_ball(bm, co, r, s=(1, 1, 1), rot=None):
    M = Matrix.Translation(Vector(co))
    if rot is not None: M = M @ rot
    M = M @ Matrix.Diagonal((r * s[0], r * s[1], r * s[2], 1.0))
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=1.0, matrix=M)

def add_chain(bm, pts, radii):
    """Overlapping balls along a polyline: a limb or a tail."""
    for i in range(len(pts) - 1):
        a, b = Vector(pts[i]), Vector(pts[i + 1]); ra, rb = radii[i], radii[i + 1]
        n = max(2, int((b - a).length / (min(ra, rb) * 0.45)))
        for k in range(n + (1 if i == len(pts) - 2 else 0)):
            t = k / n
            add_ball(bm, a.lerp(b, t), ra + (rb - ra) * t)

HEAD = Vector((0.0, -0.050, 0.448))
EYES = [Vector((-0.044, -0.128, 0.462)), Vector((0.044, -0.128, 0.462))]
NOSE = Vector((0.0, -0.170, 0.428))
PAW = Vector((0.170, -0.150, 0.385))        # the raised one
FINGER_TIP = Vector((0.172, -0.158, 0.505))

def build_cat(z0):
    bm = bmesh.new()
    # haunches, torso, chest ruff, neck
    add_ball(bm, (0, 0.030, 0.125), 0.150, (1.0, 1.10, 0.84))
    add_ball(bm, (0, -0.005, 0.245), 0.116, (0.96, 1.0, 1.15))
    add_ball(bm, (0, -0.062, 0.300), 0.086, (1.0, 0.9, 1.0))
    add_ball(bm, (0, -0.045, 0.375), 0.080)
    # head, cheeks, muzzle, chin, brow
    add_ball(bm, HEAD, 0.100, (1.14, 0.95, 0.92))
    add_ball(bm, (-0.058, -0.105, 0.418), 0.046); add_ball(bm, (0.058, -0.105, 0.418), 0.046)
    add_ball(bm, (-0.021, -0.146, 0.412), 0.029); add_ball(bm, (0.021, -0.146, 0.412), 0.029)
    add_ball(bm, (0, -0.134, 0.392), 0.024)
    add_ball(bm, (0, -0.150, 0.436), 0.020, (1.0, 1.0, 0.9))
    add_ball(bm, (0, -0.118, 0.492), 0.050, (1.5, 0.7, 0.55))
    # ears: cones, leaning out a little
    for sx in (-1, 1):
        rot = Matrix.Rotation(math.radians(9 * sx), 4, "Y") @ Matrix.Rotation(math.radians(6), 4, "X")
        M = Matrix.Translation(Vector((0.062 * sx, -0.035, 0.565))) @ rot @ Matrix.Diagonal((1.0, 0.55, 1.0, 1.0))
        bmesh.ops.create_cone(bm, cap_ends=True, segments=28, radius1=0.046, radius2=0.006, depth=0.115, matrix=M)
    # the planted front leg and its paw
    add_chain(bm, [(-0.048, -0.085, 0.270), (-0.052, -0.118, 0.150), (-0.052, -0.128, 0.040)], [0.046, 0.037, 0.033])
    add_ball(bm, (-0.052, -0.150, 0.024), 0.037, (1.0, 1.35, 0.68))
    # the raised arm: shoulder, elbow out to the side, wrist up, a fist
    add_chain(bm, [(0.060, -0.078, 0.292), (0.138, -0.112, 0.262), (0.166, -0.142, 0.345)], [0.047, 0.040, 0.035])
    add_ball(bm, PAW, 0.043, (1.05, 0.85, 1.0))
    # knuckles either side, and the finger
    for dx in (-0.031, -0.011, 0.031):
        add_ball(bm, (PAW.x + dx, PAW.y - 0.018, PAW.z + 0.026), 0.0165)
    add_chain(bm, [(PAW.x + 0.010, PAW.y - 0.014, PAW.z + 0.030), tuple(FINGER_TIP)], [0.0185, 0.0165])
    # hind feet
    for sx in (-1, 1):
        add_ball(bm, (0.100 * sx, -0.105, 0.030), 0.041, (0.9, 1.65, 0.66))
    # tail: round the planted side, tip lifted
    add_chain(bm, [(-0.060, 0.150, 0.060), (-0.170, 0.110, 0.045), (-0.222, -0.010, 0.042), (-0.190, -0.120, 0.042), (-0.125, -0.178, 0.050), (-0.095, -0.186, 0.085)],
              [0.036, 0.033, 0.031, 0.029, 0.027, 0.023])
    raw = mesh_obj("cat_raw", bm)
    rm = raw.modifiers.new("rm", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = 0.0045; rm.use_smooth_shade = True
    sm = raw.modifiers.new("sm", "SMOOTH"); sm.factor = 0.75; sm.iterations = 14
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(raw.evaluated_get(dg))
    bpy.data.objects.remove(raw)
    for p in me.polygons: p.use_smooth = True
    cat = link(bpy.data.objects.new("cat", me))
    cat.location = (0, 0, z0)

    # where the fur is long, short, or absent
    vl = cat.vertex_groups.new(name="len"); vd = cat.vertex_groups.new(name="dens")
    for v in me.vertices:
        p = v.co
        w = 1.0
        w = min(w, 0.42 + 0.58 * smoothstep(0.105, 0.175, (p - HEAD).length))          # face
        if p.z > 0.515: w = min(w, 0.30)                                                 # ears
        w = min(w, 0.26 + 0.74 * smoothstep(0.055, 0.11, (p - PAW).length))             # fist
        if p.z > PAW.z + 0.03 and p.x > 0.12: w = min(w, 0.22)                           # finger
        if p.z < 0.07: w = min(w, 0.45)                                                  # feet
        d = 1.0
        for e in EYES: d = min(d, smoothstep(0.026, 0.034, (p - e).length))
        d = min(d, smoothstep(0.011, 0.016, (p - NOSE).length))
        vl.add([v.index], w, "REPLACE"); vd.add([v.index], d, "REPLACE")

    skin = simple("skin", FURS[FUR][2], 0.7, Subsurface_Weight=0.2, Subsurface_Scale=0.01)
    cat.data.materials.append(skin)
    if CLAY: return cat
    cat.data.materials.append(fur_material())
    cat.modifiers.new("fur", "PARTICLE_SYSTEM")
    ps = cat.particle_systems[-1]; s = ps.settings
    s.type = "HAIR"; s.use_advanced_hair = True
    s.count = 5000 if PREVIEW else 9000   # 16000 x 60 ran an 8 GB card out of memory
    s.hair_length = 0.036; s.hair_step = 5
    s.emit_from = "FACE"; s.distribution = "RAND"; s.use_even_distribution = True
    # a hair is hair_length long when its start speed is 0.009; more speed, longer hair
    s.normal_factor = 0.0075; s.object_align_factor = (0.0, 0.0, -0.0062); s.factor_random = 0.0022
    s.length_random = 0.35
    s.child_type = "INTERPOLATED"
    for k in ("child_percent", "child_nbr"):
        if hasattr(s, k): setattr(s, k, 10)
    s.rendered_child_count = 30 if PREVIEW else 45
    s.clump_factor = 0.35; s.clump_shape = -0.2
    s.roughness_1 = 0.012; s.roughness_1_size = 0.02; s.roughness_2 = 0.02; s.roughness_endpoint = 0.014; s.roughness_end_shape = 1.0
    s.child_length = 1.0
    s.shape = 0.4; s.root_radius = 0.12; s.tip_radius = 0.015; s.radius_scale = 0.001
    s.render_step = 4; s.display_step = 3
    s.material = 2
    ps.vertex_group_length = "len"; ps.vertex_group_density = "dens"
    cat.show_instancer_for_render = True
    return cat

def cat_face(cat):
    em = eye_material()
    lidm = simple("lid", tuple(c * 0.9 for c in FURS[FUR][2]), 0.75, Subsurface_Weight=0.15, Subsurface_Scale=0.005)
    for i, e in enumerate(EYES):
        sx = -1 if i == 0 else 1
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=0.024)
        eye = mesh_obj(f"eye{i}", bm); eye.parent = cat; eye.location = e
        eye.rotation_euler = (math.radians(-4), 0, math.radians(9 * sx))     # a little wall-eyed forward
        eye.data.materials.append(em)
        # the lid: the top of a slightly bigger ball, its edge low and sloping to the nose
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=40, radius=0.0262)
        cut = -0.0235 if BLINK else 0.0045
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < cut], context="VERTS")
        lid = mesh_obj(f"lid{i}", bm); lid.parent = cat; lid.location = e
        lid.rotation_euler = (math.radians(-10), math.radians(-13 * sx), 0) if not BLINK else (math.radians(-55), math.radians(-6 * sx), 0)
        sol = lid.modifiers.new("t", "SOLIDIFY"); sol.thickness = 0.002; sol.offset = 1
        lid.data.materials.append(lidm)
    # nose
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=1.0, matrix=Matrix.Diagonal((0.0125, 0.008, 0.0085, 1.0)))
    for v in bm.verts:
        if v.co.z < 0: v.co.x *= 1.0 + v.co.z * 60.0                       # a soft triangle, point down
    nose = mesh_obj("nose", bm); nose.parent = cat; nose.location = NOSE
    nose.data.materials.append(simple("nose", (0.55, 0.22, 0.22), 0.35, Subsurface_Weight=0.3, Subsurface_Scale=0.004))
    # whiskers
    wm = simple("whisker", (0.85, 0.82, 0.76), 0.4)
    rw = random.Random(4)
    for sx in (-1, 1):
        for k in range(4):
            cu = bpy.data.curves.new("wh", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.00045; cu.bevel_resolution = 2
            sp = cu.splines.new("BEZIER"); sp.bezier_points.add(1)
            a = Vector((0.030 * sx, -0.158, 0.418 - k * 0.006))
            b_ = a + Vector((sx * rw.uniform(0.10, 0.125), rw.uniform(-0.035, -0.01), 0.022 - k * 0.019))
            for bp, co in zip(sp.bezier_points, (a, b_)):
                bp.co = co; bp.handle_left_type = bp.handle_right_type = "AUTO"
            sp.bezier_points[1].radius = 0.2
            ob = link(bpy.data.objects.new("wh", cu)); ob.parent = cat; ob.data.materials.append(wm)

# ---------- the trophy ----------
def lathe(name, profile, seg=128):
    bm = bmesh.new(); n = len(profile); vs = []
    for k in range(seg):
        a = 2 * math.pi * k / seg
        vs.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in profile])
    for k in range(seg):
        k2 = (k + 1) % seg
        for i in range(n - 1): bm.faces.new((vs[k][i], vs[k2][i], vs[k2][i + 1], vs[k][i + 1]))
    return mesh_obj(name, bm)

def polished_gold():
    m, N, L = mat("gold_polished"); b = bsdf(N)
    b.inputs["Base Color"].default_value = (0.80, 0.56, 0.20, 1); b.inputs["Metallic"].default_value = 1.0
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 14.0; n.inputs["Detail"].default_value = 6
    rr = N.new("ShaderNodeMapRange"); rr.inputs["From Min"].default_value = 0.35; rr.inputs["From Max"].default_value = 0.75
    rr.inputs["To Min"].default_value = 0.10; rr.inputs["To Max"].default_value = 0.30
    L.new(n.outputs["Fac"], rr.inputs["Value"]); L.new(rr.outputs["Result"], b.inputs["Roughness"])
    sc_ = N.new("ShaderNodeTexNoise"); sc_.inputs["Scale"].default_value = 900.0
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.03; bump.inputs["Distance"].default_value = 0.0003
    L.new(sc_.outputs["Fac"], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m

def black_marble():
    m, N, L = mat("marble"); b = bsdf(N)
    tc = N.new("ShaderNodeTexCoord")
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 2.2; n.inputs["Detail"].default_value = 9; n.inputs["Roughness"].default_value = 0.6
    if "Distortion" in n.inputs: n.inputs["Distortion"].default_value = 1.2
    L.new(tc.outputs["Object"], n.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB"); e = ramp.color_ramp.elements
    e[0].position = 0.488; e[0].color = (0.006, 0.006, 0.007, 1); e[1].position = 0.512; e[1].color = (0.006, 0.006, 0.007, 1)
    v = e.new(0.50); v.color = (0.16, 0.15, 0.14, 1)
    L.new(n.outputs["Fac"], ramp.inputs["Fac"]); L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    setp(b, Roughness=0.10, Coat_Weight=0.5, Coat_Roughness=0.05)
    return m

def cube(name, size, loc, bevel=0.003):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); ob = bpy.context.active_object; ob.name = name; ob.scale = size
    if bevel:
        bv = ob.modifiers.new("b", "BEVEL"); bv.width = bevel; bv.segments = 3
    return ob

PLAQUE_Z = 0.0
def build_trophy(z0, lines):
    global PLAQUE_Z
    K = 1.45
    root = link(bpy.data.objects.new("trophy", None)); root.location = (0, -0.01, z0); root.scale = (K, K, K)
    g = polished_gold(); mar = black_marble()
    parts = []
    parts.append(cube("base", (0.215, 0.215, 0.115), (0, 0, 0.0575))); parts[-1].data.materials.append(mar)
    parts.append(cube("step", (0.165, 0.165, 0.022), (0, 0, 0.126))); parts[-1].data.materials.append(mar)
    top = 0.137
    prof = [(0.0, 0.0), (0.064, 0.0), (0.066, 0.006), (0.054, 0.014), (0.032, 0.022), (0.019, 0.036), (0.014, 0.060), (0.020, 0.070), (0.025, 0.078),
            (0.020, 0.086), (0.014, 0.096), (0.016, 0.112), (0.030, 0.127), (0.060, 0.152), (0.082, 0.192), (0.092, 0.242), (0.097, 0.292), (0.101, 0.322),
            (0.106, 0.332), (0.108, 0.336), (0.104, 0.338), (0.099, 0.330), (0.093, 0.300), (0.087, 0.242), (0.075, 0.192), (0.054, 0.158), (0.0, 0.144)]
    cup = lathe("cup", prof); cup.location = (0, 0, top); cup.data.materials.append(g)
    ss = cup.modifiers.new("s", "SUBSURF"); ss.levels = 1; ss.render_levels = 2
    parts.append(cup)
    for sx in (-1, 1):
        cu = bpy.data.curves.new("handle", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0080; cu.bevel_resolution = 8; cu.resolution_u = 32
        sp = cu.splines.new("BEZIER"); sp.bezier_points.add(3)
        pts = [(0.090, 0.300), (0.168, 0.292), (0.150, 0.205), (0.066, 0.172)]
        for bp, (x, z) in zip(sp.bezier_points, pts):
            bp.co = (x * sx, 0, top + z); bp.handle_left_type = bp.handle_right_type = "AUTO"
        h = link(bpy.data.objects.new("handle", cu)); h.data.materials.append(g); parts.append(h)
    # the plaque, with the words cut into it
    PY = -0.1075
    pl = cube("plaque", (0.172, 0.003, 0.070), (0, PY - 0.0015, 0.0575), bevel=0.0008); parts.append(pl)
    if DUSTY:
        dm, DN, DL = mat("plaque_dusty"); db = bsdf(DN)
        tcd = DN.new("ShaderNodeTexCoord")
        n1 = DN.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 26; n1.inputs["Detail"].default_value = 6; n1.inputs["Roughness"].default_value = 0.65
        n2 = DN.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 900; n2.inputs["Detail"].default_value = 2
        DL.new(tcd.outputs["Object"], n1.inputs["Vector"]); DL.new(tcd.outputs["Object"], n2.inputs["Vector"])
        rp = DN.new("ShaderNodeValToRGB")
        rp.color_ramp.elements[0].position = 0.30; rp.color_ramp.elements[0].color = (0.86, 0.86, 0.86, 1)
        rp.color_ramp.elements[1].position = 0.72; rp.color_ramp.elements[1].color = (1, 1, 1, 1)
        DL.new(n1.outputs["Fac"], rp.inputs["Fac"])
        mixc = DN.new("ShaderNodeMixRGB"); mixc.inputs[1].default_value = (0.86, 0.66, 0.30, 1); mixc.inputs[2].default_value = (0.085, 0.086, 0.092, 1)
        DL.new(rp.outputs["Color"], mixc.inputs[0]); DL.new(mixc.outputs["Color"], db.inputs["Base Color"])
        inv = DN.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0
        DL.new(rp.outputs["Color"], inv.inputs[1]); DL.new(inv.outputs[0], db.inputs["Metallic"])
        db.inputs["Roughness"].default_value = 0.92
        bp = DN.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.35; bp.inputs["Distance"].default_value = 0.0003
        DL.new(n2.outputs["Fac"], bp.inputs["Height"]); DL.new(bp.outputs["Normal"], db.inputs["Normal"])
        pl.data.materials.append(dm)
    else:
        pl.data.materials.append(simple("plaque_brass", (0.86, 0.66, 0.30), 0.30, 1.0))
    ink = simple("engraved", (0.004, 0.003, 0.002), 0.8)
    sizes = [0.0118, 0.0118, 0.0118, 0.0070]
    y = 0.0575 + 0.020
    for i, t in enumerate([] if BLANK else lines):
        fc = bpy.data.curves.new("txt", "FONT"); fc.body = t; fc.align_x = "CENTER"; fc.align_y = "CENTER"; fc.size = sizes[min(i, 3)]
        fc.extrude = 0.0002; fc.space_character = 1.12
        to = link(bpy.data.objects.new("txt", fc)); to.location = (0, PY - 0.0032, y); to.rotation_euler = (math.pi / 2, 0, 0)
        to.data.materials.append(ink); parts.append(to)
        y -= 0.0165 if i < len(lines) - 2 else 0.0175
    for p in parts: p.parent = root
    PLAQUE_Z = z0 + 0.0575 * K
    return root

# ---------- the stage ----------
wood = stage_wood()
PL = 0.115
for i in range(-22, 23):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(random.uniform(-0.4, 0.4), i * PL, -0.02))
    p = bpy.context.active_object; p.scale = (7.0, PL - 0.0025, 0.04); p.data.materials.append(wood)
    bv = p.modifiers.new("b", "BEVEL"); bv.width = 0.0015; bv.segments = 2

# the curtain: heavy pleats, 1.45 m behind the cushion
CY = 1.45
bm = bmesh.new()
NU, NV = 520, 36
rc = random.Random(3)
ph = [rc.uniform(0, 6.28) for _ in range(8)]
grid = []
for j in range(NV):
    z = 3.9 * j / (NV - 1)
    row = []
    for i in range(NU):
        x = -2.6 + 5.2 * i / (NU - 1)
        fold = math.sin(x * 2 * math.pi / 0.21 + 0.5 * math.sin(x * 2.3 + ph[0]))
        fold = math.copysign(abs(fold) ** 0.7, fold)
        amp = 0.055 * (1.0 + 0.25 * math.sin(x * 1.1 + ph[1])) * (0.85 + 0.15 * math.cos(z * 0.9))
        y = CY + amp * fold + 0.012 * math.sin(z * 2.1 + x * 3.0 + ph[2])
        row.append(bm.verts.new((x, y, z)))
    grid.append(row)
for j in range(NV - 1):
    for i in range(NU - 1):
        bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
curtain = mesh_obj("curtain", bm)
curtain.data.materials.append(velvet("curtain_velvet", (0.20, 0.008, 0.014)))

# the cushion: a round velvet pouf with gold piping
CUSH_H = 0.105
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=32, radius=1.0)
for v in bm.verts:
    # flatten top and bottom, pinch the middle a touch where the cat sits
    r = math.hypot(v.co.x, v.co.y)
    v.co.z = math.copysign(abs(v.co.z) ** 0.55, v.co.z)
    if v.co.z > 0: v.co.z *= 1.0 - 0.16 * max(0.0, 1.0 - r / 0.75) ** 2
cushion = mesh_obj("cushion", bm); cushion.scale = (0.335, 0.335, CUSH_H / 2); cushion.location = (0, -0.01, CUSH_H / 2)
cushion.data.materials.append(velvet("cushion_velvet", (0.10, 0.006, 0.020), sheen=(1.0, 0.45, 0.45)))
bpy.ops.mesh.primitive_torus_add(major_radius=0.336, minor_radius=0.0065, major_segments=128, minor_segments=12, location=(0, -0.01, CUSH_H / 2))
pipe = bpy.context.active_object; pipe.data.materials.append(gold())
for p in pipe.data.polygons: p.use_smooth = True

SEAT = CUSH_H * 0.80
if PROP == "trophy":
    for o in (cushion, pipe): bpy.data.objects.remove(o)
    PL_H = 0.075
    plinth = lathe("plinth", [(0.0, 0.0), (0.30, 0.0), (0.305, 0.006), (0.305, 0.020), (0.292, 0.030), (0.286, PL_H - 0.012), (0.292, PL_H - 0.004), (0.288, PL_H), (0.0, PL_H)])
    plinth.location = (0, -0.01, 0); plinth.data.materials.append(simple("plinth", (0.018, 0.010, 0.006), 0.28, Coat_Weight=0.4, Coat_Roughness=0.1))
    if not NOCAT:
        build_trophy(PL_H, arg("--words", "LIFETIME ACHIEVEMENT|IN STEALING|THE BLANKET|awarded to JAKE, 2026").split("|"))
    # something bright for the gold to hold: two tall warm cards the camera never sees
    for sx, e in ((-1, 5.0), (1, 9.0)):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(1.5 * sx, -1.2, 1.1)); cd_ = bpy.context.active_object; cd_.scale = (0.5, 2.2, 1)
        aim(cd_, (0, 0, 0.5)); cd_.data.materials.append(emit("card%d" % sx, (1.0, 0.78, 0.55), e))
        cd_.visible_camera = False; cd_.visible_diffuse = False; cd_.visible_volume_scatter = False
elif not NOCAT:
    cat = build_cat(SEAT)
    cat_face(cat)

# ---------- light ----------
target = Vector((0.02, -0.05, SEAT + 0.30))
spot = bpy.data.lights.new("spot", "SPOT"); spot.energy = float(arg("--spot", "2200")) * (0.0 if STATE == "dark" else 1.0); spot.color = (1.0, 0.86, 0.68)
spot.spot_size = math.radians(float(arg("--cone", "9.5"))); spot.spot_blend = 0.22; spot.shadow_soft_size = 0.035
so = link(bpy.data.objects.new("spot", spot)); so.location = (0.55, -1.25, 3.55); aim(so, target)
# a cold edge from behind, so the fur has a rim
if PROP == "trophy" and STATE != "dark":
    # a soft card in front of the plinth: the brass plaque faces the dark house and has nothing to reflect otherwise
    cardl = bpy.data.lights.new("card", "AREA"); cardl.shape = "RECTANGLE"; cardl.size = 0.70; cardl.size_y = 0.10
    cardl.energy = float(arg("--card", "0.5")); cardl.color = (1.0, 0.88, 0.70)
    cardo = bpy.data.objects.new("card", cardl); sc.collection.objects.link(cardo); cardo.location = (-0.04, -1.05, PLAQUE_Z + 0.035)   # where both cameras see it mirrored in the plaque
    cardo.rotation_euler = (Vector((0, -0.17, PLAQUE_Z)) - Vector(cardo.location)).to_track_quat("-Z", "Y").to_euler()
    cardo.visible_camera = False; cardo.visible_volume_scatter = False
rim = bpy.data.lights.new("rim", "AREA"); rim.size = 0.5; rim.energy = float(arg("--rim", "70")); rim.color = (0.45, 0.62, 1.0)
ro = link(bpy.data.objects.new("rim", rim)); ro.location = (-1.15, 0.95, 1.25); aim(ro, target)
ro.visible_camera = False; ro.visible_volume_scatter = False
# footlights: a low warm wash that finds the curtain's folds
foot = bpy.data.lights.new("foot", "AREA"); foot.shape = "RECTANGLE"; foot.size = 3.4; foot.size_y = 0.12; foot.energy = float(arg("--foot", "5")); foot.color = (1.0, 0.55, 0.30)
fo = link(bpy.data.objects.new("foot", foot)); fo.location = (0, 0.55, 0.05); aim(fo, (0, CY, 1.9)); fo.visible_camera = False; fo.visible_volume_scatter = False

# haze, so the beam is a thing you can see
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.0, 2.0)); hz = bpy.context.active_object; hz.scale = (5.2, 5.6, 4.2)
hm, HN, HL = mat("haze"); ho = next(n for n in HN if n.type == "OUTPUT_MATERIAL"); HN.remove(bsdf(HN))
vs = HN.new("ShaderNodeVolumeScatter"); vs.inputs["Density"].default_value = float(arg("--haze", "0.045")); vs.inputs["Anisotropy"].default_value = 0.45
vs.inputs["Color"].default_value = (1.0, 0.95, 0.9, 1)
HL.new(vs.outputs[0], ho.inputs["Volume"]); hz.data.materials.append(hm)

# dust in the beam
dm = simple("dust", (0.9, 0.85, 0.8), 0.6)
rd = random.Random(8)
axis = (target - Vector(so.location)); L_ = axis.length; axis.normalize()
side = axis.cross(Vector((0, 0, 1))).normalized(); up = side.cross(axis)
for i in range(120):
    t = rd.uniform(0.45, 0.98); rad = math.tan(spot.spot_size / 2) * L_ * t * math.sqrt(rd.random()) * 0.95; a = rd.uniform(0, 6.28)
    pos = Vector(so.location) + axis * (L_ * t) + side * (rad * math.cos(a)) + up * (rad * math.sin(a))
    if (pos - target).length < 0.42: continue
    bpy.ops.mesh.primitive_ico_sphere_add(radius=rd.uniform(0.0006, 0.0014), location=pos, subdivisions=1)
    bpy.context.active_object.data.materials.append(dm)

world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.003, 0.003, 0.006, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.5

# ---------- camera ----------
cd = bpy.data.cameras.new("cam"); cam = link(bpy.data.objects.new("cam", cd)); sc.camera = cam
cd.lens = float(arg("--lens", "85")); cd.sensor_width = 36
cam.location = (0.10, -3.05, 0.36); aim(cam, (0.0, 0.0, float(arg("--lookz", "0.60"))))
if PROP == "trophy" and CAM == "plaque":
    cam.location = (0.07, -1.50, 0.22); aim(cam, (0.0, -0.16, PLAQUE_Z + 0.085))
cd.dof.use_dof = True; cd.dof.aperture_fstop = float(arg("--fstop", "2.4")); cd.dof.aperture_blades = 9
cd.dof.focus_distance = (Vector((0, -0.13, SEAT + 0.46)) - Vector(cam.location)).length
if PROP == "trophy": cd.dof.focus_distance = (Vector((0, -0.17, PLAQUE_Z)) - Vector(cam.location)).length

# ---------- render ----------
sc.render.engine = "CYCLES"
sc.render.resolution_x = int(arg("--w", "723")); sc.render.resolution_y = int(arg("--h", "1286"))
sc.render.resolution_percentage = 50 if PREVIEW else 100
cy = sc.cycles
cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03 if PREVIEW else 0.01
cy.use_denoising = True
try: cy.denoiser = arg("--denoiser", "OPENIMAGEDENOISE")
except Exception: pass
cy.max_bounces = 8; cy.glossy_bounces = 6; cy.volume_bounces = 1; cy.transparent_max_bounces = 24; cy.transmission_bounces = 6
cy.caustics_reflective = False; cy.caustics_refractive = False
cy.sample_clamp_indirect = 6.0; cy.volume_step_rate = 2.0
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for t in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = t; prefs.get_devices()
            devs = [d for d in prefs.devices if d.type == t]
            if devs:
                for d in prefs.devices: d.use = d.type == t
                cy.device = "GPU"; print("GPU:", t, [d.name for d in devs]); break
        except Exception: pass
except Exception as ex:
    print("cpu", ex)

vw = sc.view_settings
vw.view_transform = "Filmic"; vw.look = arg("--look", "High Contrast"); vw.exposure = float(arg("--exposure", "0.0")); vw.gamma = 1.0

sc.use_nodes = True
T = sc.node_tree; T.nodes.clear()
rl = T.nodes.new("CompositorNodeRLayers")
gl = T.nodes.new("CompositorNodeGlare"); gl.glare_type = "FOG_GLOW"; gl.quality = "HIGH"; gl.threshold = 1.4; gl.size = 8; gl.mix = -0.45
ldn = T.nodes.new("CompositorNodeLensdist"); ldn.inputs[1].default_value = 0.0; ldn.inputs[2].default_value = 0.010; ldn.use_fit = True
el = T.nodes.new("CompositorNodeEllipseMask"); el.width = 1.10; el.height = 1.0
bl = T.nodes.new("CompositorNodeBlur"); bl.filter_type = "FAST_GAUSS"; bl.use_relative = True; bl.factor_x = 28; bl.factor_y = 28
vr = T.nodes.new("CompositorNodeMapRange"); vr.inputs["To Min"].default_value = 0.42; vr.inputs["To Max"].default_value = 1.0
mx = T.nodes.new("CompositorNodeMixRGB"); mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0
co = T.nodes.new("CompositorNodeComposite")
T.links.new(rl.outputs["Image"], gl.inputs["Image"]); T.links.new(gl.outputs["Image"], ldn.inputs["Image"])
T.links.new(el.outputs["Mask"], bl.inputs["Image"]); T.links.new(bl.outputs["Image"], vr.inputs["Value"])
T.links.new(ldn.outputs["Image"], mx.inputs[1]); T.links.new(vr.outputs["Value"], mx.inputs[2])
T.links.new(mx.outputs["Image"], co.inputs["Image"])

sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_depth = "16"
name = arg("--name", PROP + "-reveal" + ("-empty" if NOCAT else "") + ("-clay" if CLAY else ""))
sc.render.filepath = os.path.join(OUT, name + ".png")

# what the template needs to know about this picture: points as [x, y] fractions of the frame, y down
from bpy_extras.object_utils import world_to_camera_view
import json
bpy.context.view_layer.update()
def P(p):
    c = world_to_camera_view(sc, cam, Vector(p)); return [round(c.x, 5), round(1 - c.y, 5)]
anch = {"cushion": P((0, -0.01, CUSH_H)), "floor": P((0, -0.35, 0))}
if PROP == "trophy":
    K = 1.45; cx, cy = 0.0, -0.01 + (-0.1075 - 0.003) * K; zc = 0.075 + 0.0575 * K; hw, hh = 0.086 * K, 0.035 * K
    anch = {"plaque": [P((cx - hw, cy, zc + hh)), P((cx + hw, cy, zc + hh)), P((cx + hw, cy, zc - hh)), P((cx - hw, cy, zc - hh))],
            "cup": P((0, -0.01, 0.075 + (0.137 + 0.24) * K)), "rim": P((0, -0.01, 0.075 + (0.137 + 0.338) * K)), "base": P((0, -0.2, 0.075))}
else:
    anch.update({"eyeLeft": P(EYES[0] + Vector((0, -0.024, SEAT))), "eyeRight": P(EYES[1] + Vector((0, -0.024, SEAT))),
                 "finger": P(FINGER_TIP + Vector((0, 0, SEAT))), "nose": P(NOSE + Vector((0, 0, SEAT))), "earTop": P((0, -0.035, SEAT + 0.625)), "seat": P((0, -0.15, SEAT))})
with open(os.path.join(OUT, name + ".json"), "w") as fh: json.dump(anch, fh)
t0 = time.time()
bpy.ops.render.render(write_still=True)
print("Saved", sc.render.filepath, "seconds", round(time.time() - t0, 1))
