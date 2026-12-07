"""
The pictures the three group gifts are made of: the Wish Jar, A Candle Each, the Signed Book.
One run renders one picture and writes a .json beside it (points as fractions of the frame, y down).

  blender.exe --background --factory-startup --python scripts/art/group/group_art.py -- --scene jar|cake|book --out DIR [--preview] ...

  jar:   --settled 0..24 [--standing 1]         a whole frame: that many notes in the jar, one more standing in its mouth
         --sprite roll | --sprite unroll --u 0..15    cut-outs: the note that is pulled out, and it unrolling
  cake:  --n 3..25 --candles off|on             whole frames: the cake with n candles, dark, and lit (its flames are a cut-out)
         --sprite flame | --sprite card
  book:  --view open | --view read [--print 1] [--turndeg 5..170 [--leafprint 1]] | --lean K [--leanof N]

The room (table, candle, window, city, haze), the materials and the render settings are the approved
ones of the rose under glass: they are read out of scripts/art/valentine/glass_rose.py by their
marker lines, so the look cannot drift. render_all.sh beside this file renders everything;
`node scripts/art/valentine/pack_frames.mjs <raw> <slug>` packs a gift's pictures.
"""
import os, sys, json
from mathutils import Euler

HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, "..", "valentine", "glass_rose.py"), encoding="utf8").read().split("\n")
def _at(marker, start=0):
    for i in range(start, len(_src)):
        if _src[i].startswith(marker): return i
    raise SystemExit("glass_rose.py changed: no line starts with " + marker)
def _block(a, b):
    i = _at(a); return "\n".join(_src[i:_at(b, i)])

exec("\n".join(_src[:_at("# ---------- the rose ----------")]), globals())  # arguments, helpers, materials
SAMPLES = int(arg("--samples", "48" if PREVIEW else "200"))
SPRITE = arg("--sprite")
ANCH = {}
SCENE = arg("--scene", "jar")
rnd = random.Random(11)

# ---------- shared pieces ----------
def paper(name, color, rough=0.82, sss=0.12):
    m, N, L = mat(name)
    b = bsdf(N)
    tc = N.new("ShaderNodeTexCoord")
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 420.0; n.inputs["Detail"].default_value = 3
    L.new(tc.outputs["Object"], n.inputs["Vector"])
    blot = N.new("ShaderNodeTexNoise"); blot.inputs["Scale"].default_value = 14.0; blot.inputs["Detail"].default_value = 4
    L.new(tc.outputs["Object"], blot.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25; ramp.color_ramp.elements[0].color = (color[0] * 0.82, color[1] * 0.80, color[2] * 0.76, 1)
    ramp.color_ramp.elements[1].position = 0.8; ramp.color_ramp.elements[1].color = (*color, 1)
    L.new(blot.outputs["Fac"], ramp.inputs["Fac"]); L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    setp(b, Subsurface_Weight=sss, Subsurface_Scale=0.002, Specular_IOR_Level=0.25)
    if "Subsurface Radius" in b.inputs: b.inputs["Subsurface Radius"].default_value = (1.0, 0.82, 0.62)
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.12; bump.inputs["Distance"].default_value = 0.0004
    L.new(n.outputs["Fac"], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m

def look_at(ob, target):
    ob.rotation_euler = (Vector(target) - Vector(ob.location)).to_track_quat("-Z", "Y").to_euler()

def flame_at(x, y, z, energy=1.2, scale=1.0, light=True):
    fl = lathe("flame", [(0.0, -0.012), (0.0035, -0.008), (0.0048, -0.002), (0.0040, 0.006), (0.0022, 0.014), (0.0006, 0.021), (0.0, 0.024)], 20)
    fl.location = (x, y, z); fl.scale = (scale, scale, scale)
    if "flame" not in bpy.data.materials:
        fm, FN, FL = mat("flame")
        fo = next(n for n in FN if n.type == "OUTPUT_MATERIAL"); FN.remove(bsdf(FN))
        tc = FN.new("ShaderNodeTexCoord"); sp_ = FN.new("ShaderNodeSeparateXYZ"); FL.new(tc.outputs["Generated"], sp_.inputs[0])
        fr = FN.new("ShaderNodeValToRGB")
        fr.color_ramp.elements[0].color = (0.10, 0.16, 0.6, 1); fr.color_ramp.elements[1].color = (1.0, 0.72, 0.30, 1)
        e2 = fr.color_ramp.elements.new(0.28); e2.color = (1.0, 0.50, 0.12, 1)
        FL.new(sp_.outputs["Z"], fr.inputs["Fac"])
        fe = FN.new("ShaderNodeEmission"); fe.inputs["Strength"].default_value = 60.0
        FL.new(fr.outputs["Color"], fe.inputs["Color"]); FL.new(fe.outputs[0], fo.inputs["Surface"])
    fl.data.materials.append(bpy.data.materials["flame"])
    fl.visible_shadow = False
    if light:
        ld = bpy.data.lights.new("fl", "POINT"); ld.energy = energy; ld.color = (1.0, 0.56, 0.24); ld.shadow_soft_size = 0.008
        lo = bpy.data.objects.new("fl", ld); col.objects.link(lo); lo.location = (x, y, z + 0.004 * scale)
    return fl

# the table and its brass
exec(_block("table = box(", "# base of the dome"), globals())
brass()

# ---------- the jar of notes ----------
def scroll_mesh(name, radius, length, turns=1.9, seed=0):
    """A rolled note: a spiral of paper, a touch telescoped, so both ends show the roll."""
    r_ = random.Random(seed)
    nu, nv = 44, 7
    tele = r_.uniform(-0.004, 0.004)
    verts = []
    for j in range(nv):
        v = j / (nv - 1)
        for i in range(nu):
            t = i / (nu - 1)
            ang = t * turns * 2 * math.pi
            rad = radius * (0.42 + 0.58 * t) * (1 + 0.03 * math.sin(v * 5 + seed))
            x = (v - 0.5) * length + tele * (1 - t)
            verts.append((x, rad * math.cos(ang), rad * math.sin(ang)))
    faces = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]
    ob = obj_from(name, verts, faces)
    sol = ob.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.00035; sol.offset = 0
    subsurf(ob, 1)
    return ob

PAPERS = None
def paper_set():
    global PAPERS
    if PAPERS is None:
        PAPERS = [paper("cream", (0.80, 0.73, 0.60)), paper("ivory", (0.86, 0.82, 0.74)), paper("kraft", (0.42, 0.28, 0.16), 0.9, 0.05),
                  paper("rose", (0.60, 0.33, 0.31)), paper("sage", (0.40, 0.45, 0.34)), paper("dusk", (0.36, 0.42, 0.50))]
    return PAPERS

def make_scroll(i, radius, length):
    ob = scroll_mesh(f"scroll{i}", radius, length, seed=i)
    papers = paper_set()
    ob.data.materials.append(papers[[0, 1, 0, 3, 2, 1, 4, 0, 5, 1, 3, 0][i % 12]])
    # the thread that keeps it rolled
    bpy.ops.mesh.primitive_torus_add(major_radius=radius * 1.02, minor_radius=0.0007, major_segments=40, minor_segments=8)
    tie = bpy.context.active_object; tie.rotation_euler = (0, math.pi / 2, 0); tie.location = ((rnd.uniform(-0.12, 0.12)) * length, 0, 0)
    tie.data.materials.append(THREAD); tie.parent = ob
    for p in tie.data.polygons: p.use_smooth = True
    return ob

def settle(sizes, inner_r, floor_z, seed=3):
    """Drop cylinders into a tube, ten times life size (the solver is poor with small things), and
    return each one's resting matrix at life size."""
    S = 10.0
    r_ = random.Random(seed)
    bpy.ops.rigidbody.world_add()
    rbw = sc.rigidbody_world
    rbw.substeps_per_frame = 20; rbw.solver_iterations = 40
    sc.frame_start = 1; sc.frame_end = 400
    rbw.point_cache.frame_start = 1; rbw.point_cache.frame_end = 400
    def rigid(ob, kind, shape):
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True); bpy.context.view_layer.objects.active = ob
        bpy.ops.rigidbody.object_add(type=kind)
        ob.rigid_body.collision_shape = shape; ob.rigid_body.friction = 0.7; ob.rigid_body.restitution = 0.05
        ob.rigid_body.use_margin = True; ob.rigid_body.collision_margin = 0.004
    # the tube and its floor
    seg = 48
    verts, faces = [], []
    for s in range(seg):
        a = 2 * math.pi * s / seg
        verts.append((inner_r * S * math.cos(a), inner_r * S * math.sin(a), floor_z * S))
        verts.append((inner_r * S * math.cos(a), inner_r * S * math.sin(a), floor_z * S + 60))
    for s in range(seg):
        s2 = (s + 1) % seg
        faces.append((s * 2, s2 * 2, s2 * 2 + 1, s * 2 + 1))
    tube = obj_from("sim_tube", verts, faces, smooth=False)
    rigid(tube, "PASSIVE", "MESH")
    bpy.ops.mesh.primitive_cylinder_add(radius=inner_r * S * 1.5, depth=0.5, location=(0, 0, floor_z * S - 0.25))
    fl = bpy.context.active_object; rigid(fl, "PASSIVE", "BOX")
    props = []
    for i, (rad, ln) in enumerate(sizes):
        bpy.ops.mesh.primitive_cylinder_add(radius=rad * S, depth=ln * S, vertices=16,
                                            location=(r_.uniform(-0.15, 0.15), r_.uniform(-0.15, 0.15), floor_z * S + 1.0 + i * 1.1))
        p = bpy.context.active_object
        # lying down, more or less: the cylinder's own axis is Z, the scroll's is X
        p.rotation_euler = (r_.uniform(-0.5, 0.5), math.pi / 2 + r_.uniform(-0.6, 0.6), r_.uniform(0, 6.28))
        rigid(p, "ACTIVE", "CYLINDER"); p.rigid_body.mass = 1.0
        p.rigid_body.linear_damping = 0.2; p.rigid_body.angular_damping = 0.4
        props.append(p)
    for f in range(1, 400):
        sc.frame_set(f)
    bpy.context.view_layer.update()
    out = []
    for p in props:
        mw = p.matrix_world.copy()
        loc, rot, _ = mw.decompose()
        # cylinder Z axis -> scroll X axis
        fix = Matrix.Rotation(-math.pi / 2, 4, "Y")
        out.append(Matrix.Translation(loc / S) @ rot.to_matrix().to_4x4() @ fix)
    for o in props + [tube, fl]:
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.rigidbody.world_remove()
    sc.frame_set(1)
    return out

CFG_JAR = {}
def build_jar():
    global THREAD
    THREAD = simple("thread", (0.22, 0.025, 0.03), 0.75)
    JR, WALL, NECK = 0.066, 0.150, 0.050
    prof = [(0.0, 0.0), (JR - 0.008, 0.0), (JR - 0.002, 0.003), (JR, 0.010), (JR, WALL * 0.5), (JR, WALL),
            (JR - 0.002, WALL + 0.012), (JR - 0.008, WALL + 0.024), (NECK + 0.004, WALL + 0.034), (NECK, WALL + 0.042),
            (NECK, WALL + 0.058), (NECK + 0.004, WALL + 0.061), (NECK + 0.004, WALL + 0.069), (NECK, WALL + 0.071)]
    jar = lathe("jar", prof, seg=128)
    sol = jar.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.0032; sol.offset = -1
    subsurf(jar, 1)
    jar.data.materials.append(glass_material("jar_glass", dust=0.10))
    TOP = WALL + 0.071
    # the notes: rolled, tied, dropped in. Always the same twenty-four, of which the first `settled` are drawn:
    # they are the ones that fell first, so a jar with fewer notes is the same jar, emptier.
    sizes = [(rnd.uniform(0.0105, 0.0135), rnd.uniform(0.058, 0.078)) for _ in range(24)]
    rest = settle(sizes, JR - 0.0045, 0.0045)
    shown = int(arg("--settled", "24"))
    if not SPRITE:
        for i, ((rad, ln), mw) in enumerate(zip(sizes, rest)):
            if i >= shown: break
            s = make_scroll(i, rad, ln)
            s.matrix_world = mw
    # twine round the neck, twice, and a kraft tag
    twine = simple("twine", (0.34, 0.24, 0.13), 0.9)
    for k, dz in enumerate((0.047, 0.0495)):
        bpy.ops.mesh.primitive_torus_add(major_radius=NECK + 0.0012, minor_radius=0.0011, major_segments=96, minor_segments=8, location=(0, 0, WALL + dz))
        t = bpy.context.active_object; t.rotation_euler = (0.02 * (1 - 2 * k), 0.015, 0); t.data.materials.append(twine)
        for p in t.data.polygons: p.use_smooth = True
    tag = box("tag", (0.027, 0.0006, 0.042), (0.030, -NECK - 0.0165, WALL + 0.016))
    tag.rotation_euler = (math.radians(-13), math.radians(6), math.radians(14))
    bv = tag.modifiers.new("b", "BEVEL"); bv.width = 0.0002
    tag.data.materials.append(paper("tagkraft", (0.26, 0.19, 0.12), 0.92, 0.02))
    cu = bpy.data.curves.new("tagstring", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0006
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(1)
    a, b_ = sp.bezier_points
    a.co = (0.018, -NECK - 0.0015, WALL + 0.048); a.handle_left = a.co; a.handle_right = (0.026, -NECK - 0.012, WALL + 0.050)
    b_.co = (0.031, -NECK - 0.0125, WALL + 0.034); b_.handle_left = (0.031, -NECK - 0.014, WALL + 0.044); b_.handle_right = b_.co
    so = bpy.data.objects.new("tagstring", cu); col.objects.link(so); so.data.materials.append(twine)
    # the cork, out and lying on the table
    cork, CN, CL = mat("cork")
    cb = bsdf(CN)
    cn = CN.new("ShaderNodeTexNoise"); cn.inputs["Scale"].default_value = 160.0; cn.inputs["Detail"].default_value = 5
    cv = CN.new("ShaderNodeTexVoronoi"); cv.inputs["Scale"].default_value = 420.0
    cr = CN.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].color = (0.16, 0.09, 0.045, 1); cr.color_ramp.elements[1].color = (0.42, 0.27, 0.14, 1)
    CL.new(cn.outputs["Fac"], cr.inputs["Fac"]); CL.new(cr.outputs["Color"], cb.inputs["Base Color"]); cb.inputs["Roughness"].default_value = 0.9
    cbump = CN.new("ShaderNodeBump"); cbump.inputs["Strength"].default_value = 0.5; cbump.inputs["Distance"].default_value = 0.0008
    CL.new(cv.outputs["Distance"], cbump.inputs["Height"]); CL.new(cbump.outputs["Normal"], cb.inputs["Normal"])
    ck = lathe("cork", [(0.0, 0.0), (NECK - 0.004, 0.0), (NECK - 0.002, 0.002), (NECK + 0.003, 0.030), (NECK + 0.001, 0.033), (0.0, 0.033)], 64)
    ck.data.materials.append(cork)
    ck.location = (0.100, -0.030, 0.0)
    # the next note, standing in the mouth of the jar, half out
    STAND = dict(loc=(0.012, -0.006, TOP - 0.012), rot=(0.3, math.radians(-74), 0.5))
    def standing():
        up = make_scroll(60, 0.0125, 0.078)
        up.location = STAND["loc"]; up.rotation_euler = STAND["rot"]
        return up
    if arg("--standing", "0") == "1" and not SPRITE: standing()
    ANCH.update(jarLeft=(-JR, 0, WALL * 0.5), jarRight=(JR, 0, WALL * 0.5), jarFoot=(0, -JR, 0.0), mouth=(0, 0, TOP), rollTop=(0.012 + 0.037 * 0.27, -0.006, TOP + 0.024),
                rollFoot=(0.012 - 0.037 * 0.27, -0.006, TOP - 0.048), tag=(0.030, -NECK - 0.0165, WALL + 0.016), cork=(0.100, -0.030, 0.03))
    CFG_JAR["standing"] = standing
    return dict(focus=(0.0, -JR, 0.10), candle=(-0.185, -0.030), cam=(0.045, -1.02, 0.235), look=(-0.062, 0, 0.228), lens=58, fstop=1.8, top=TOP)


# ---------- the birthday cake: one candle a person ----------
def build_cake():
    PLATE_Z, PR = 0.088, 0.128
    stand = lathe("stand", [(0.0, 0.0), (0.062, 0.0), (0.066, 0.004), (0.058, 0.010), (0.030, 0.016), (0.017, 0.030), (0.014, 0.052),
                            (0.018, 0.068), (0.050, 0.078), (PR - 0.006, PLATE_Z - 0.006), (PR, PLATE_Z - 0.002), (PR + 0.002, PLATE_Z + 0.003),
                            (PR - 0.004, PLATE_Z + 0.002), (PR - 0.012, PLATE_Z), (0.0, PLATE_Z)], 96)
    sm, SN, SL = mat("stoneware")
    sb = bsdf(SN)
    n = SN.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 60.0; n.inputs["Detail"].default_value = 6
    r = SN.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = (0.020, 0.022, 0.026, 1); r.color_ramp.elements[1].color = (0.055, 0.058, 0.064, 1)
    SL.new(n.outputs["Fac"], r.inputs["Fac"]); SL.new(r.outputs["Color"], sb.inputs["Base Color"])
    rr = SN.new("ShaderNodeMapRange"); rr.inputs["To Min"].default_value = 0.18; rr.inputs["To Max"].default_value = 0.42
    SL.new(n.outputs["Fac"], rr.inputs["Value"]); SL.new(rr.outputs["Result"], sb.inputs["Roughness"])
    setp(sb, Coat_Weight=0.4, Coat_Roughness=0.12)
    stand.data.materials.append(sm)

    R, H = 0.090, 0.104
    Z0 = PLATE_Z
    # the cake: buttercream put on with a palette knife
    prof = [(0.0, 0.0), (R, 0.0), (R + 0.0015, 0.004)]
    for k in range(1, 30): prof.append((R, 0.004 + (H - 0.012) * k / 29))
    for k in range(1, 9):
        a = k / 8 * math.pi / 2
        prof.append((R - 0.008 + 0.008 * math.cos(a), H - 0.008 + 0.008 * math.sin(a)))
    for k in range(1, 12): prof.append((max(0.0, (R - 0.008) * (1 - k / 11)), H))
    cake = lathe("cake", prof, 192)
    cake.location = (0, 0, Z0)
    tex = bpy.data.textures.new("lumps", "CLOUDS"); tex.noise_scale = 0.035; tex.noise_depth = 2
    dm = cake.modifiers.new("lumps", "DISPLACE"); dm.texture = tex; dm.strength = 0.0035; dm.mid_level = 0.5
    cm, CN, CL = mat("buttercream")
    cb = bsdf(CN)
    cb.inputs["Base Color"].default_value = (0.80, 0.69, 0.53, 1); cb.inputs["Roughness"].default_value = 0.46
    setp(cb, Subsurface_Weight=0.6, Subsurface_Scale=0.006, Specular_IOR_Level=0.4)
    if "Subsurface Radius" in cb.inputs: cb.inputs["Subsurface Radius"].default_value = (1.0, 0.6, 0.3)
    tc = CN.new("ShaderNodeTexCoord")
    mp = CN.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.0, 1.0, 9.0)
    CL.new(tc.outputs["Object"], mp.inputs["Vector"])
    wv = CN.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "Z"; wv.inputs["Scale"].default_value = 7.0
    wv.inputs["Distortion"].default_value = 5.5; wv.inputs["Detail"].default_value = 2.0; wv.inputs["Detail Scale"].default_value = 1.4
    CL.new(mp.outputs["Vector"], wv.inputs["Vector"])
    fine = CN.new("ShaderNodeTexNoise"); fine.inputs["Scale"].default_value = 380.0; fine.inputs["Detail"].default_value = 3
    CL.new(tc.outputs["Object"], fine.inputs["Vector"])
    mulf = CN.new("ShaderNodeMath"); mulf.operation = "MULTIPLY"; mulf.inputs[1].default_value = 0.12
    CL.new(fine.outputs["Fac"], mulf.inputs[0])
    addh = CN.new("ShaderNodeMath"); addh.operation = "ADD"
    CL.new(wv.outputs["Fac"], addh.inputs[0]); CL.new(mulf.outputs[0], addh.inputs[1])
    bump = CN.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.5; bump.inputs["Distance"].default_value = 0.003
    CL.new(addh.outputs[0], bump.inputs["Height"]); CL.new(bump.outputs["Normal"], cb.inputs["Normal"])
    cake.data.materials.append(cm)

    # dark chocolate poured over the top, running down where it liked
    rc = random.Random(5)
    drips = [(rc.uniform(0, 6.283), rc.uniform(0.016, 0.062), rc.uniform(0.045, 0.085)) for _ in range(26)]
    def reach(a):
        d = 0.007
        for (a0, ln, w) in drips:
            da = math.atan2(math.sin(a - a0), math.cos(a - a0))
            d = max(d, 0.007 + ln * math.exp(-(da / w) ** 2 * 3.2))
        return d
    seg, rings_top, rings_side = 256, 10, 18
    verts, faces = [], []
    for s_ in range(seg):
        a = 2 * math.pi * s_ / seg
        d = reach(a)
        ring = []
        for k in range(rings_top):
            ring.append(((R - 0.008) * k / (rings_top - 1), H + 0.0022))
        for k in range(1, 7):
            b_ = k / 6 * math.pi / 2
            ring.append((R - 0.008 + 0.0102 * math.sin(b_), H - 0.008 + 0.0102 * math.cos(b_)))
        for k in range(1, rings_side + 1):
            t = k / rings_side
            # a drip is fatter at its foot
            bulge = 0.0011 * math.exp(-((t - 0.93) / 0.09) ** 2) * min(1.0, d / 0.03)
            ring.append((R + 0.0022 + bulge, H - 0.008 - d * t))
        for (rad, z) in ring: verts.append((rad * math.cos(a), rad * math.sin(a), z))
    nr = rings_top + 6 + rings_side
    for s_ in range(seg):
        s2 = (s_ + 1) % seg
        for k in range(nr - 1): faces.append((s_ * nr + k, s2 * nr + k, s2 * nr + k + 1, s_ * nr + k + 1))
    choc = obj_from("chocolate", verts, faces)
    choc.location = (0, 0, Z0)
    sol = choc.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.0022; sol.offset = 1
    subsurf(choc, 1)
    chm = simple("chocolate", (0.040, 0.016, 0.008), 0.16, Coat_Weight=0.5, Coat_Roughness=0.08, Specular_IOR_Level=0.6)
    choc.data.materials.append(chm)

    # gold sugar pearls, thrown on
    gold = simple("pearl", (0.72, 0.50, 0.18), 0.28, 1.0)
    for i in range(46):
        a, rad = rc.uniform(0, 6.283), 0.078 * math.sqrt(rc.uniform(0.02, 1))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=rc.uniform(0.0014, 0.0024), segments=12, ring_count=8, location=(rad * math.cos(a), rad * math.sin(a), Z0 + H + 0.0052))
        o = bpy.context.active_object; o.data.materials.append(gold)
        for p_ in o.data.polygons: p_.use_smooth = True

    # the candles: thin tapers, one a person; two wait to be lit
    waxes = [(0.80, 0.72, 0.58), (0.62, 0.36, 0.33), (0.66, 0.50, 0.22), (0.44, 0.48, 0.38), (0.82, 0.78, 0.70)]
    wmats = []
    for i, c in enumerate(waxes):
        m_ = simple(f"taper{i}", c, 0.42, Subsurface_Weight=0.8, Subsurface_Scale=0.004)
        wmats.append(m_)
    wickm = simple("wick", (0.012, 0.010, 0.008), 0.9)
    n = int(arg("--n", "14"))
    rc = random.Random(100 + n)
    if n <= 7: rings = [(0.046, n)]
    elif n <= 13: rings = [(0.060, n)]
    else:
        inner = max(4, round(n * 0.3)); rings = [(0.064, n - inner), (0.030, inner)]
    spots = []
    for rad, cnt in rings:
        off = rc.uniform(0, 6.283)
        spots += [(rad, off + 2 * math.pi * k / cnt) for k in range(cnt)]
    ON = arg("--candles", "on") == "on"
    each = 0.42 * math.sqrt(14 / n)
    TOPZ = Z0 + H + 0.004
    tips = []
    for i, (rad, a) in enumerate(spots):
        x, y = rad * math.cos(a) + rc.uniform(-0.004, 0.004), rad * math.sin(a) + rc.uniform(-0.004, 0.004)
        h = rc.uniform(0.078, 0.104)
        t = lathe(f"taper{i}", [(0.0, -0.012), (0.0031, -0.012), (0.0031, h * 0.5), (0.0027, h - 0.002), (0.0018, h), (0.0, h - 0.0012)], 20)
        tilt = (rc.uniform(-0.05, 0.05), rc.uniform(-0.05, 0.05), rc.uniform(0, 6))
        t.location = (x, y, TOPZ); t.rotation_euler = tilt
        t.data.materials.append(wmats[i % len(wmats)])
        tip = Matrix.Translation((x, y, TOPZ)) @ Euler(tilt).to_matrix().to_4x4() @ Vector((0, 0, h))
        bpy.ops.mesh.primitive_cylinder_add(radius=0.00045, depth=0.008, vertices=8, location=(tip.x, tip.y, tip.z + 0.003))
        w = bpy.context.active_object; w.rotation_euler = (rc.uniform(-0.2, 0.2), rc.uniform(-0.2, 0.2), 0); w.data.materials.append(wickm)
        if ON and not SPRITE:
            fl = flame_at(tip.x, tip.y, tip.z + 0.013, energy=each, scale=0.62)
            fl.visible_camera = False      # the gift draws each flame itself, so one can be lit at a time
        tips.append((tip.x, tip.y, tip.z + 0.007))
    front = min(tips, key=lambda p: p[1])
    ANCH["tips"] = tips
    ANCH.update(cakeLeft=(-R, 0, Z0 + H * 0.5), cakeRight=(R, 0, Z0 + H * 0.5), cakeTop=(0, 0, Z0 + H), cakeFoot=(0, -R, Z0), standFoot=(0, -0.066, 0))

    # on the table: the matches, and plates waiting behind
    mb = box("matchbox", (0.053, 0.036, 0.015), (0.172, 0.020, 0.0076)); mb.rotation_euler = (0, 0, math.radians(24))
    mb.data.materials.append(paper("matchbox", (0.20, 0.035, 0.03), 0.8, 0.0))
    bv = mb.modifiers.new("b", "BEVEL"); bv.width = 0.0006
    wood = simple("matchwood", (0.62, 0.48, 0.30), 0.8)
    burnt = simple("burnt", (0.012, 0.010, 0.010), 0.9)
    for i, (x, y, rz) in enumerate([(0.128, -0.045, 1.9), (0.146, -0.062, 2.3)]):
        st = box(f"match{i}", (0.044, 0.0021, 0.0021), (x, y, 0.0011)); st.rotation_euler = (0, 0, rz); st.data.materials.append(wood)
        hd = Vector((x, y, 0.0013)) + Vector((math.cos(rz), math.sin(rz), 0)) * 0.022
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0019, segments=12, ring_count=8, location=hd)
        o = bpy.context.active_object; o.scale = (1.5, 1, 1); o.rotation_euler = (0, 0, rz); o.data.materials.append(burnt)
    plate_m = simple("plate", (0.60, 0.57, 0.52), 0.3, Coat_Weight=0.3)
    for k in range(4):
        pl = lathe(f"plate{k}", [(0.0, 0.002), (0.055, 0.002), (0.082, 0.011), (0.084, 0.013), (0.055, 0.005), (0.0, 0.005)], 64)
        pl.location = (-0.255, 0.210, k * 0.0075); pl.data.materials.append(plate_m)

    # the cake is its own light; a soft warm helper models its side
    kd = bpy.data.lights.new("kick", "AREA"); kd.size = 0.30; kd.energy = float(arg("--kick", "3.6" if ON else "1.5")); kd.color = (1.0, 0.60, 0.30)
    ko = bpy.data.objects.new("kick", kd); col.objects.link(ko); ko.location = (-0.46, -0.36, 0.40)
    ko.visible_camera = False; ko.visible_glossy = False; ko.visible_transmission = False
    look_at(ko, (0.0, 0.0, 0.15))
    return dict(focus=front, candle=None, cam=(0.03, -1.06, 0.335), look=(-0.012, 0, 0.268), lens=58, fstop=2.0)

# ---------- the signed book: a page a person ----------
def extrude_profile(name, pts, y0, y1):
    """A closed outline in (x, z), pulled from y0 to y1."""
    n = len(pts)
    verts = [(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts]
    faces = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    faces += [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    return obj_from(name, verts, faces, smooth=False)

def handwriting(body, size, at, rot_z, width, mat_, font, align="LEFT", spacing=1.18):
    cu = bpy.data.curves.new("ink", "FONT"); cu.body = body; cu.font = font; cu.size = size
    cu.align_x = align; cu.space_line = spacing; cu.offset = 0.00011
    cu.text_boxes[0].width = width
    ob = bpy.data.objects.new("ink", cu); col.objects.link(ob)
    ob.location = at; ob.rotation_euler = (0, 0, rot_z)
    ob.data.materials.append(mat_)
    ob.visible_shadow = False
    return ob

def build_book():
    PW, PD = 0.132, 0.190          # one page: width, depth (front to back)
    TL, TR = 0.0065, 0.0125        # thickness of the two halves: most of the book is still to come
    BOARD = 0.0032
    book = bpy.data.objects.new("book", None); col.objects.link(book)
    leather, LN, LL = mat("leather")
    lb = bsdf(LN)
    lv = LN.new("ShaderNodeTexVoronoi"); lv.inputs["Scale"].default_value = 900.0
    ln_ = LN.new("ShaderNodeTexNoise"); ln_.inputs["Scale"].default_value = 30.0; ln_.inputs["Detail"].default_value = 5
    lr = LN.new("ShaderNodeValToRGB"); lr.color_ramp.elements[0].color = (0.030, 0.012, 0.008, 1); lr.color_ramp.elements[1].color = (0.085, 0.032, 0.018, 1)
    LL.new(ln_.outputs["Fac"], lr.inputs["Fac"]); LL.new(lr.outputs["Color"], lb.inputs["Base Color"]); lb.inputs["Roughness"].default_value = 0.5
    lbump = LN.new("ShaderNodeBump"); lbump.inputs["Strength"].default_value = 0.35; lbump.inputs["Distance"].default_value = 0.0004
    LL.new(lv.outputs["Distance"], lbump.inputs["Height"]); LL.new(lbump.outputs["Normal"], lb.inputs["Normal"])
    # the boards and the spine, a little wider than the pages
    for side, w in ((-1, PW + 0.006), (1, PW + 0.006)):
        b = box("board", (w, PD + 0.010, BOARD), (side * (w / 2 + 0.004), 0, BOARD / 2))
        bv = b.modifiers.new("b", "BEVEL"); bv.width = 0.0012; bv.segments = 3
        b.data.materials.append(leather); b.parent = book
    sp_ = box("spine", (0.012, PD + 0.010, 0.0022), (0, 0, 0.0011)); sp_.data.materials.append(leather); sp_.parent = book

    # the two halves of the pages: they dive into the gutter and lie flat toward the fore-edge
    def top(x, t):  # height of the top leaf, x from the gutter outward
        return BOARD + 0.0012 + t * (1 - math.exp(-x / 0.011)) - 0.0010 * (x / PW) ** 2
    edge, EN, EL = mat("pageedge")
    eb = bsdf(EN)
    tc = EN.new("ShaderNodeTexCoord")
    wv = EN.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "Z"; wv.inputs["Scale"].default_value = 2600.0; wv.inputs["Distortion"].default_value = 0.4
    EL.new(tc.outputs["Object"], wv.inputs["Vector"])
    er = EN.new("ShaderNodeValToRGB"); er.color_ramp.elements[0].color = (0.50, 0.44, 0.34, 1); er.color_ramp.elements[1].color = (0.80, 0.74, 0.62, 1)
    EL.new(wv.outputs["Fac"], er.inputs["Fac"]); EL.new(er.outputs["Color"], eb.inputs["Base Color"]); eb.inputs["Roughness"].default_value = 0.85
    ebump = EN.new("ShaderNodeBump"); ebump.inputs["Strength"].default_value = 0.6; ebump.inputs["Distance"].default_value = 0.0003
    EL.new(wv.outputs["Fac"], ebump.inputs["Height"]); EL.new(ebump.outputs["Normal"], eb.inputs["Normal"])
    page_m = paper("page", (0.84, 0.79, 0.68), 0.8, 0.10)
    N_ = 48
    for side, t in ((-1, TL), (1, TR)):
        pts = [(side * (0.0006 + PW * i / N_), top(PW * i / N_, t)) for i in range(N_ + 1)]
        pts += [(side * (0.0006 + PW), BOARD), (side * 0.0006, BOARD)]
        if side < 0: pts = pts[::-1]
        blk = extrude_profile("block", pts, -PD / 2, PD / 2); blk.data.materials.append(edge); blk.parent = book
        # the top leaf, its own sheet of paper, a hair above the block
        verts = []
        nv = 9
        for j in range(nv):
            y = -PD / 2 + PD * j / (nv - 1)
            for i in range(N_ + 1):
                x = PW * i / N_
                lift = 0.0009 * math.sin(x / PW * math.pi) * (0.4 + 0.6 * math.sin(j / (nv - 1) * math.pi))
                verts.append((side * (0.0006 + x), y, top(x, t) + 0.00025 + lift * (1.0 if side > 0 else 0.5)))
        faces = grid_faces(N_ + 1, nv)
        if side < 0: faces = [f[::-1] for f in faces]
        leaf = obj_from("leaf", verts, faces); leaf.data.materials.append(page_m); leaf.parent = book
        sol = leaf.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.00012

    # a ribbon out of the gutter, over the front edge and onto the table
    cu = bpy.data.curves.new("ribbon", "CURVE"); cu.dimensions = "3D"; cu.extrude = 0.0035
    spl = cu.splines.new("BEZIER"); spl.bezier_points.add(3)
    pts = [(0.004, 0.050, BOARD + 0.004), (0.006, -PD / 2 + 0.004, BOARD + 0.004), (0.012, -PD / 2 - 0.016, 0.0012), (0.040, -PD / 2 - 0.060, 0.0008)]
    for bp, c in zip(spl.bezier_points, pts):
        bp.co = c; bp.handle_left_type = "AUTO"; bp.handle_right_type = "AUTO"; bp.tilt = math.pi / 2
    rib = bpy.data.objects.new("ribbon", cu); col.objects.link(rib); rib.parent = book
    rib.data.materials.append(simple("satin", (0.085, 0.006, 0.010), 0.36, Sheen_Weight=0.2))

    VIEW = arg("--view", "open")
    # reading view, a page with a photo: a print held by two bits of paper tape at the head of the right page.
    # The gift lays the person's own photo over the dark window; their words are the gift's, never baked in.
    PRINT = dict(cx=0.068, cy=0.046, w=0.078, h=0.074, win_w=0.068, win_h=0.056, win_dy=0.005, rz=math.radians(-2.5))
    pz = top(0.068, TR) + 0.0011
    def on_print(dx, dy, dz=0.0):
        c, s_ = math.cos(PRINT["rz"]), math.sin(PRINT["rz"])
        return (PRINT["cx"] + dx * c - dy * s_, PRINT["cy"] + dx * s_ + dy * c, pz + dz)
    TAPES = [(-0.034, 0.034, 0.7), (0.035, 0.035, -0.6)]
    printpaper = paper("printpaper", (0.86, 0.84, 0.80), 0.55, 0.0)
    window = simple("window", (0.030, 0.026, 0.024), 0.3)
    tape = simple("tape", (0.70, 0.62, 0.44), 0.6)
    if arg("--print", "0") == "1":
        card = box("print", (PRINT["w"], PRINT["h"], 0.0004), on_print(0, 0)); card.rotation_euler = (0, 0, PRINT["rz"]); card.parent = book
        card.data.materials.append(printpaper)
        pic = box("picture", (PRINT["win_w"], PRINT["win_h"], 0.0001), on_print(0, PRINT["win_dy"], 0.00028)); pic.rotation_euler = (0, 0, PRINT["rz"]); pic.parent = book
        pic.data.materials.append(window)
        for (dx, dy, rz) in TAPES:
            tp = box("tape", (0.022, 0.0075, 0.0001), on_print(dx, dy, 0.0005)); tp.rotation_euler = (0, 0, rz + PRINT["rz"]); tp.data.materials.append(tape); tp.parent = book

    # the leaf being turned: it comes up off the right page about the gutter, its far edge leading, stands, and goes
    # over onto the left page. --turndeg is its angle at the gutter: 0 lying on the right page, 180 on the left.
    TURN = float(arg("--turndeg", "0"))
    if TURN:
        th = math.radians(TURN)
        kappa = 0.9 * math.sin(th) / PW
        nseg, nv = 96, 9
        z0 = top(0.0, TR) + 0.0006
        under_print = arg("--print", "0") == "1"
        def rest(x):
            """The lowest the leaf can be at x from the gutter: lying on the page under it (and on that page's print,
            if it has one: a straight line out of the gutter went through both, the dark bar of 7 Dec 2026), or, past
            the gutter, on the left-hand page."""
            if x < 0: return top(-x, TL) + 0.0016
            f = top(x, TR) + 0.0018
            if under_print:
                lo, hi, ramp = PRINT["cx"] - PRINT["w"] / 2 - 0.004, PRINT["cx"] + PRINT["w"] / 2 + 0.004, 0.008
                k = min(max((x - (lo - ramp)) / ramp, 0.0), 1.0) * min(max(((hi + ramp) - x) / ramp, 0.0), 1.0)
                k = k * k * (3 - 2 * k)
                f = max(f, f + k * (pz + 0.0018 - f))
            return f
        # the leaf's section, marched along its own length so the paper never stretches: each step goes the way the
        # curl says, or, where that would take it into the pages, along them
        d = PW / nseg
        prof = [(0.0, 0.0)]
        for i in range(1, nseg + 1):
            ph = th + kappa * PW * (i - 0.5) / nseg
            px, pz_ = prof[-1]
            cx, cz = px + math.cos(ph) * d, pz_ + math.sin(ph) * d
            if cz < rest(0.0008 + cx) - z0:
                sgn = 1.0 if math.cos(ph) >= 0 else -1.0
                lo_, hi_ = 0.0, d
                for _ in range(28):
                    m = (lo_ + hi_) / 2
                    if math.hypot(m, rest(0.0008 + px + sgn * m) - z0 - pz_) > d: hi_ = m
                    else: lo_ = m
                cx = px + sgn * lo_; cz = rest(0.0008 + cx) - z0
            prof.append((cx, cz))
        sagk = 0.004 * math.sin(th) * 0.5
        def sag_at(px, y):
            return sagk * (1 - math.sin((y + PD / 2) / PD * math.pi)) * (abs(px) / PW)
        verts = []
        for j in range(nv):
            y = -PD / 2 + PD * j / (nv - 1)
            for (px, pz_) in prof:
                verts.append((0.0008 + px, y, z0 + pz_ + sag_at(px, y)))
        lf = obj_from("turning", verts, grid_faces(nseg + 1, nv)); lf.data.materials.append(page_m); lf.parent = book
        sol = lf.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.00014; sol.offset = 0

        def leaf_at(x, y, off=0.0):
            """A point of the turning leaf's face: x across the page from the gutter, y along it, `off` off the paper."""
            s = min(max(x - 0.0008, 0.0), PW)
            f = s / PW * nseg; i = min(int(f), nseg - 1); t_ = f - i
            px = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * t_; pz_ = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * t_
            tx, tz = prof[i + 1][0] - prof[i][0], prof[i + 1][1] - prof[i][1]
            ln = math.hypot(tx, tz) or 1.0
            return (0.0008 + px - tz / ln * off, y, z0 + pz_ + sag_at(px, y) + tx / ln * off)

        def leaf_patch(name, w, h, centre, rz, off, mat_, n=14):
            """A rectangle lying on the leaf and bending with it: the print, its window, a bit of tape."""
            c, s_ = math.cos(rz), math.sin(rz)
            verts = []
            for j in range(n + 1):
                b = -h / 2 + h * j / n
                for i in range(n + 1):
                    a = -w / 2 + w * i / n
                    verts.append(leaf_at(centre[0] + a * c - b * s_, centre[1] + a * s_ + b * c, off))
            ob = obj_from(name, verts, grid_faces(n + 1, n + 1)); ob.data.materials.append(mat_); ob.parent = book
            return ob

        # the page being turned had a photo: its print goes over with it
        if arg("--leafprint", "0") == "1":
            leaf_patch("leafprint", PRINT["w"], PRINT["h"], on_print(0, 0), PRINT["rz"], 0.0005, printpaper)
            leaf_patch("leafwindow", PRINT["win_w"], PRINT["win_h"], on_print(0, PRINT["win_dy"]), PRINT["rz"], 0.0008, window)
            for (dx, dy, rz) in TAPES:
                leaf_patch("leaftape", 0.022, 0.0075, on_print(dx, dy), rz + PRINT["rz"], 0.0010, tape, n=6)

    BROT = math.radians(-7)
    book.rotation_euler = (0, 0, BROT); book.location = (0.004, 0.0, 0.0)
    def world(p):
        c, s_ = math.cos(BROT), math.sin(BROT)
        return (0.004 + p[0] * c - p[1] * s_, p[0] * s_ + p[1] * c, p[2])

    # the pen that went round the office
    lac = simple("lacquer", (0.012, 0.012, 0.016), 0.12, Coat_Weight=0.6)
    L_ = 0.136
    pen = lathe("pen", [(0.0, 0.0), (0.0030, 0.001), (0.0052, 0.010), (0.0058, 0.045), (0.0061, 0.050), (0.0061, 0.090), (0.0056, 0.118), (0.0040, 0.132), (0.0, L_)], 32)
    pen.data.materials.append(lac)
    ring = lathe("penring", [(0.0062, 0.046), (0.0066, 0.047), (0.0066, 0.051), (0.0062, 0.052)], 32); ring.data.materials.append(bpy.data.materials["brass"]); ring.parent = pen
    nib = lathe("nib", [(0.0, -0.016), (0.0012, -0.012), (0.0026, -0.002), (0.0030, 0.002)], 16); nib.scale = (1, 0.35, 1); nib.data.materials.append(bpy.data.materials["brass"]); nib.parent = pen
    pen.rotation_euler = (math.radians(90), 0, math.radians(-64)); pen.location = (0.060, -0.150, 0.0062)

    # where the gift lays its words and the photo: the corners of each page and of the print's window,
    # clockwise from the top left as the reader sees them
    def page(side, t):
        xs = (0.004, PW - 0.002) if side > 0 else (-(PW - 0.002), -0.004)
        return [world((xs[0], PD / 2 - 0.002, top(abs(xs[0]), t) + 0.0004)), world((xs[1], PD / 2 - 0.002, top(abs(xs[1]), t) + 0.0004)),
                world((xs[1], -PD / 2 + 0.002, top(abs(xs[1]), t) + 0.0004)), world((xs[0], -PD / 2 + 0.002, top(abs(xs[0]), t) + 0.0004))]
    ANCH["pageRight"] = page(1, TR); ANCH["pageLeft"] = page(-1, TL)
    hw, hh = PRINT["win_w"] / 2, PRINT["win_h"] / 2
    ANCH["photo"] = [world(on_print(-hw, PRINT["win_dy"] + hh, 0.0005)), world(on_print(hw, PRINT["win_dy"] + hh, 0.0005)),
                     world(on_print(hw, PRINT["win_dy"] - hh, 0.0005)), world(on_print(-hw, PRINT["win_dy"] - hh, 0.0005))]
    ANCH["printFoot"] = world(on_print(0, -PRINT["h"] / 2, 0.0005))
    if TURN:
        # the turning leaf, as seventeen points along its head and seventeen along its foot, gutter first: the same
        # stretch of paper as pageRight, so what lies on the page can be laid on the leaf strip by strip
        S_ = 16
        xs_ = [0.004 + (PW - 0.006) * i / S_ for i in range(S_ + 1)]
        ANCH["leafTop"] = [world(leaf_at(x, PD / 2 - 0.002, 0.0003)) for x in xs_]
        ANCH["leafBottom"] = [world(leaf_at(x, -PD / 2 + 0.002, 0.0003)) for x in xs_]
    def read_view():
        # over the right page, steep enough to read it; the frame's upright is the book's own
        tgt = Vector(world((0.070, 0.016, 0.016)))
        off = Vector(world((0.0, -0.155, 0.325))) - Vector(world((0.0, 0.0, 0.0)))
        return dict(focus=tuple(tgt), candle=(-0.150, 0.200), cam=tuple(tgt + off), look=tuple(tgt), lens=45, fstop=5.6)
    OPEN = dict(focus=(0.06, -0.01, 0.016), candle=(-0.150, 0.200), cam=(0.0, -0.62, 0.365), look=(0.0, 0.045, 0.080), lens=45, fstop=2.8)
    # leaning in: the camera goes from the table's edge to over the page in --leanof steps (the ones in between are drawn)
    LEAN = int(arg("--lean", "0"))
    if LEAN:
        R = read_view()
        t = LEAN / float(arg("--leanof", "6")); t = t * t * (3 - 2 * t)
        mix = lambda a, b: tuple(p + (q - p) * t for p, q in zip(a, b))
        return dict(focus=mix(OPEN["focus"], R["focus"]), candle=OPEN["candle"], cam=mix(OPEN["cam"], R["cam"]), look=mix(OPEN["look"], R["look"]),
                    lens=45, fstop=OPEN["fstop"] + (R["fstop"] - OPEN["fstop"]) * t)
    return read_view() if VIEW == "read" else OPEN

# ---------- cut-outs: one thing alone, on nothing ----------
def unroll_sheet(u):
    """The note out of the jar, facing the reader: u = 0 still rolled at the top, 1 open with both ends lifting."""
    L_, W_ = 0.185, 0.100
    pitch, rin = 0.0020, 0.0035
    def curl(length, sign):
        # a spiral that takes up `length` of paper, wound toward the reader
        r0 = math.sqrt(rin * rin + length * pitch / math.pi)
        pts, th, done = [], 0.0, 0.0
        while done < length:
            r = max(rin * 0.7, r0 - pitch * th / (2 * math.pi))
            pts.append((-sign * r * math.sin(th), r0 - r * math.cos(th)))
            dth = 0.0016 / r
            th += dth; done += r * dth
        return pts
    flat = max(0.0, u * (L_ - 0.024))
    lower = L_ - 0.010 - flat
    line = [(-(0.0), 0.0)]
    topc = curl(0.010, -1)                       # the head of the note lifts a little
    head = [(y, z) for (y, z) in reversed(topc)]
    n_flat = max(2, int(flat / 0.002))
    body = [(-flat * i / n_flat, 0.0009 * math.sin(i / n_flat * math.pi * 1.5) * u) for i in range(n_flat + 1)]
    foot = [(-flat + y, z) for (y, z) in curl(lower, 1)]
    line = head + body[1:] + foot[1:]
    nv = 11
    verts = []
    for j in range(nv):
        v = j / (nv - 1)
        for (y, z) in line:
            verts.append(((v - 0.5) * W_ * (1 + 0.006 * math.sin(y * 40)), y, z + 0.0012 * (2 * v - 1) ** 2 + 0.00016 * math.sin(y * 210 + v * 1.5) + 0.0003 * math.sin(y * 55 + 1.0)))
    faces = [(j * len(line) + i, j * len(line) + i + 1, (j + 1) * len(line) + i + 1, (j + 1) * len(line) + i) for j in range(nv - 1) for i in range(len(line) - 1)]
    ob = obj_from("sheet", verts, faces)
    sol = ob.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.00028; sol.offset = 0
    subsurf(ob, 1)
    ob.data.materials.append(paper("sheet", (0.86, 0.82, 0.74), 0.8, 0.10))
    return ob, L_, W_, flat

def in_front(ob, cam, dist, up=0.0, tilt=0.0):
    ob.matrix_world = cam.matrix_world @ Matrix.Translation((0, up, -dist)) @ Matrix.Rotation(tilt, 4, "X")

def hand_lights(cam, dist):
    for nm, pos, energy, color, size in [("key", (-0.22, 0.26, -dist + 0.11), 3.4, (1.0, 0.64, 0.36), 0.22), ("fill", (0.24, -0.10, -dist + 0.20), 0.6, (0.60, 0.70, 1.0), 0.30)]:
        d = bpy.data.lights.new(nm, "AREA"); d.size = size; d.energy = energy; d.color = color
        o = bpy.data.objects.new(nm, d); col.objects.link(o)
        o.matrix_world = cam.matrix_world @ Matrix.Translation(pos)
        o.rotation_euler = ((cam.matrix_world @ Vector((0, 0, -dist))) - o.matrix_world.translation).to_track_quat("-Z", "Y").to_euler()

# ---------- build ----------
CFG = {"jar": build_jar, "cake": build_cake, "book": build_book}[SCENE]()

if CFG.get("candle"):
    CX, CY = CFG["candle"]
    exec(_block("dish = lathe(", "# the window wall"), globals())   # the used pillar candle on its brass dish, lit
    ANCH["flame"] = (CX, CY, FLAME_Z + 0.006)

exec(_block("# the window wall", "# ---------- camera ----------"), globals())  # window wall, city, window light, streetlamp, haze, world

# ---------- camera ----------
exec(_src[_at("cd = bpy.data.cameras.new")], globals())
focus_pt = Vector(CFG["focus"])
cd.lens = float(arg("--lens", str(CFG["lens"]))); cam.location = CFG["cam"]; look = Vector(CFG["look"]); cd.dof.aperture_fstop = float(arg("--fstop", str(CFG["fstop"])))
cam.rotation_euler = (look - Vector(cam.location)).to_track_quat("-Z", "Y").to_euler()
bpy.context.view_layer.update()
exec(_block("cd.dof.use_dof = True", "# a loose petal alone"), globals())       # depth of field, Cycles, Filmic, bloom and vignette

from bpy_extras.object_utils import world_to_camera_view
def frac(p):
    c = world_to_camera_view(sc, cam, Vector(p)); return [round(c.x, 5), round(1 - c.y, 5)]

if SPRITE:
    for ob in list(sc.objects):
        if ob.type in ("MESH", "CURVE", "FONT"): ob.visible_camera = False
    hz.hide_render = True
    sc.render.film_transparent = True
    sc.use_nodes = False
    DIST = 0.36
    if SPRITE == "roll":
        CFG_JAR["standing"]()
    elif SPRITE == "unroll":
        u = int(arg("--u", "15")) / 15.0
        u = u * u * (3 - 2 * u)
        sheet, L_, W_, flat = unroll_sheet(u)
        in_front(sheet, cam, DIST, up=0.088, tilt=math.radians(-6))
        hand_lights(cam, DIST)
        cd.dof.focus_distance = DIST; cd.dof.aperture_fstop = 11
        bpy.context.view_layer.update()
        mw = sheet.matrix_world
        ANCH.clear()
        ANCH["text"] = [tuple(mw @ Vector(p)) for p in [(-W_ * 0.43, -0.010, 0.001), (W_ * 0.43, -0.010, 0.001), (W_ * 0.43, -(L_ - 0.040), 0.001), (-W_ * 0.43, -(L_ - 0.040), 0.001)]]
        ANCH["rollAt"] = tuple(mw @ Vector((0, -flat, 0.008)))
    elif SPRITE == "card":
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=24, y_subdivisions=32, size=1)
        card = bpy.context.active_object
        CW, CH = 0.104, 0.150
        for v in card.data.vertices:
            x, y = v.co.x * 2, v.co.y * 2
            v.co.z = 0.0016 * (x * x) - 0.0010 * y * y
            v.co.x *= CW; v.co.y *= CH
        for p_ in card.data.polygons: p_.use_smooth = True
        sol = card.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.0006
        card.data.materials.append(paper("card", (0.87, 0.83, 0.75), 0.72, 0.04))
        in_front(card, cam, DIST, up=0.0, tilt=math.radians(-5))
        hand_lights(cam, DIST)
        cd.dof.focus_distance = DIST; cd.dof.aperture_fstop = 11
        bpy.context.view_layer.update()
        mw = card.matrix_world
        ANCH.clear()
        ANCH["text"] = [tuple(mw @ Vector(p)) for p in [(-CW * 0.42, CH * 0.44, 0.001), (CW * 0.42, CH * 0.44, 0.001), (CW * 0.42, -CH * 0.44, 0.001), (-CW * 0.42, -CH * 0.44, 0.001)]]
    elif SPRITE == "flame":
        fl = flame_at(0, 0, 0, light=False)
        subsurf(fl, 2)
        # alone and large, the flame is soft at its edge and keeps its colours: blue foot, amber body, pale heart
        fm2, FN2, FL2 = mat("flame_cut")
        fo2 = next(n_ for n_ in FN2 if n_.type == "OUTPUT_MATERIAL"); FN2.remove(bsdf(FN2))
        tc2 = FN2.new("ShaderNodeTexCoord"); sp2 = FN2.new("ShaderNodeSeparateXYZ"); FL2.new(tc2.outputs["Generated"], sp2.inputs[0])
        fr2 = FN2.new("ShaderNodeValToRGB")
        fr2.color_ramp.elements[0].color = (0.05, 0.12, 0.7, 1); fr2.color_ramp.elements[1].color = (1.0, 0.80, 0.42, 1)
        e3 = fr2.color_ramp.elements.new(0.22); e3.color = (1.0, 0.42, 0.08, 1)
        e4 = fr2.color_ramp.elements.new(0.5); e4.color = (1.0, 0.70, 0.26, 1)
        FL2.new(sp2.outputs["Z"], fr2.inputs["Fac"])
        fe2 = FN2.new("ShaderNodeEmission"); fe2.inputs["Strength"].default_value = 2.6
        FL2.new(fr2.outputs["Color"], fe2.inputs["Color"])
        lw = FN2.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.35
        ftr = FN2.new("ShaderNodeBsdfTransparent")
        fmx = FN2.new("ShaderNodeMixShader")
        FL2.new(lw.outputs["Facing"], fmx.inputs["Fac"]); FL2.new(fe2.outputs[0], fmx.inputs[1]); FL2.new(ftr.outputs[0], fmx.inputs[2])
        FL2.new(fmx.outputs[0], fo2.inputs["Surface"])
        fl.data.materials.clear(); fl.data.materials.append(fm2)
        fl.matrix_world = cam.matrix_world @ Matrix.Translation((0, -0.01, -DIST)) @ Matrix.Rotation(math.radians(90), 4, "X") @ Matrix.Scale(3.2, 4)
        fl.rotation_euler = (0, 0, 0); fl.location = cam.matrix_world @ Vector((0, -0.01, -DIST))
        cd.dof.focus_distance = DIST; cd.dof.aperture_fstop = 11
        bpy.context.view_layer.update()
        ANCH.clear()
        ANCH["wick"] = tuple(fl.matrix_world @ Vector((0, 0, -0.012)))
        ANCH["tip"] = tuple(fl.matrix_world @ Vector((0, 0, 0.024)))

bpy.context.view_layer.update()
def as_frac(v):
    return [as_frac(x) for x in v] if isinstance(v, (list,)) else frac(v)
anch = {k: as_frac(v) for k, v in ANCH.items()}

sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_depth = "8"
if SPRITE: sc.render.image_settings.color_mode = "RGBA"
name = arg("--name", f"group-{SCENE}")
sc.render.filepath = os.path.join(OUT, name + ".png")
import time
t0 = time.time()
bpy.ops.render.render(write_still=True)
print("Saved", sc.render.filepath, "seconds", round(time.time() - t0, 1))
with open(os.path.join(OUT, name + ".json"), "w") as fh: json.dump(anch, fh)
