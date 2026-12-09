"""
Do Not Press: a big red button on a dark control desk. States: --open 0 (cover shut) | 112; --press 0.008 (button down);
--state calm | alarm (every lamp red, the work light off) | off (lights out, only the button's ember);
--blank (no words on the plate or the tape: the page lays them on). Each render writes <name>.json beside the picture.

  blender.exe --background --factory-startup --python scripts/art/funny/red_button.py -- --out DIR --name NAME [--open 0] [--press 0.008] [--state alarm|off] [--blank] [--preview]

Units are metres. Nothing here is template code: it only renders pictures.
"""
import bpy, bmesh, math, random, sys, os, time
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
OUT = arg("--out", os.path.dirname(os.path.abspath(__file__)))
PREVIEW = "--preview" in argv
STATE = arg("--state", "calm")
BLANK = "--blank" in argv
DIM = {"calm": 1.0, "alarm": 0.12, "off": 0.0}[STATE]
GLOW = {"calm": 1.0, "alarm": 2.6, "off": 0.22}[STATE]
SAMPLES = int(arg("--samples", "40" if PREVIEW else "300"))
random.seed(5)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = sc.collection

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
def cube(name, size, loc, bevel=0.0, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); ob = bpy.context.active_object; ob.name = name; ob.scale = size
    if rot: ob.rotation_euler = rot
    if bevel:
        bv = ob.modifiers.new("b", "BEVEL"); bv.width = bevel; bv.segments = 3
    return ob
def cyl(name, r, h, loc, verts=48, rot=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts); ob = bpy.context.active_object; ob.name = name
    if rot: ob.rotation_euler = rot
    for p in ob.data.polygons: p.use_smooth = len(p.vertices) == 4
    return ob
def lathe(name, profile, seg=128):
    bm = bmesh.new(); n = len(profile); vs = []
    for k in range(seg):
        a = 2 * math.pi * k / seg
        vs.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in profile])
    for k in range(seg):
        k2 = (k + 1) % seg
        for i in range(n - 1): bm.faces.new((vs[k][i], vs[k2][i], vs[k2][i + 1], vs[k][i + 1]))
    return mesh_obj(name, bm)
def text(name, body, size, loc, material, rotz=0.0, extrude=0.0003, spacing=1.1):
    fc = bpy.data.curves.new(name, "FONT"); fc.body = body; fc.align_x = "CENTER"; fc.align_y = "CENTER"; fc.size = size
    fc.extrude = extrude; fc.space_character = spacing
    ob = link(bpy.data.objects.new(name, fc)); ob.location = loc; ob.rotation_euler = (0, 0, rotz); ob.data.materials.append(material)
    return ob

# ---------- materials ----------
def painted_metal():
    m, N, L = mat("panel"); b = bsdf(N)
    tc = N.new("ShaderNodeTexCoord")
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 9.0; n.inputs["Detail"].default_value = 8
    L.new(tc.outputs["Object"], n.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color = (0.016, 0.020, 0.022, 1); ramp.color_ramp.elements[1].color = (0.040, 0.048, 0.050, 1)
    L.new(n.outputs["Fac"], ramp.inputs["Fac"]); L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    rr = N.new("ShaderNodeMapRange"); rr.inputs["From Min"].default_value = 0.3; rr.inputs["From Max"].default_value = 0.7; rr.inputs["To Min"].default_value = 0.28; rr.inputs["To Max"].default_value = 0.55
    L.new(n.outputs["Fac"], rr.inputs["Value"]); L.new(rr.outputs["Result"], b.inputs["Roughness"])
    # orange peel of old paint, and long scratches
    op = N.new("ShaderNodeTexNoise"); op.inputs["Scale"].default_value = 700.0
    L.new(tc.outputs["Object"], op.inputs["Vector"])
    smp = N.new("ShaderNodeMapping"); smp.inputs["Scale"].default_value = (1.0, 0.04, 1.0); smp.inputs["Rotation"].default_value = (0, 0, 0.6)
    L.new(tc.outputs["Object"], smp.inputs["Vector"])
    scr = N.new("ShaderNodeTexVoronoi"); scr.feature = "DISTANCE_TO_EDGE"; scr.inputs["Scale"].default_value = 120.0
    L.new(smp.outputs["Vector"], scr.inputs["Vector"])
    sr = N.new("ShaderNodeMapRange"); sr.inputs["From Max"].default_value = 0.01; sr.inputs["To Min"].default_value = 0.0; sr.inputs["To Max"].default_value = 1.0
    L.new(scr.outputs["Distance"], sr.inputs["Value"])
    add = N.new("ShaderNodeMath"); add.operation = "ADD"; mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 0.4
    L.new(op.outputs["Fac"], mul.inputs[0]); L.new(mul.outputs[0], add.inputs[0]); L.new(sr.outputs["Result"], add.inputs[1])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.12; bump.inputs["Distance"].default_value = 0.0006
    L.new(add.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Metallic"].default_value = 0.0
    return m

def hazard():
    """Yellow and black diagonal stripes, scuffed."""
    m, N, L = mat("hazard"); b = bsdf(N)
    tc = N.new("ShaderNodeTexCoord"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Object"], sep.inputs[0])
    add = N.new("ShaderNodeMath"); add.operation = "ADD"; L.new(sep.outputs["X"], add.inputs[0]); L.new(sep.outputs["Y"], add.inputs[1])
    sc_ = N.new("ShaderNodeMath"); sc_.operation = "MULTIPLY"; sc_.inputs[1].default_value = 5.2; L.new(add.outputs[0], sc_.inputs[0])
    fr = N.new("ShaderNodeMath"); fr.operation = "FRACT"; L.new(sc_.outputs[0], fr.inputs[0])
    gt = N.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"; gt.inputs[1].default_value = 0.5; L.new(fr.outputs[0], gt.inputs[0])
    mix = N.new("ShaderNodeMixRGB"); mix.inputs["Color1"].default_value = (0.012, 0.012, 0.012, 1); mix.inputs["Color2"].default_value = (0.75, 0.48, 0.02, 1)
    L.new(gt.outputs[0], mix.inputs["Fac"])
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 40.0; n.inputs["Detail"].default_value = 8
    L.new(tc.outputs["Object"], n.inputs["Vector"])
    dirt = N.new("ShaderNodeMixRGB"); dirt.blend_type = "MULTIPLY"; dirt.inputs["Fac"].default_value = 0.6
    vr = N.new("ShaderNodeValToRGB"); vr.color_ramp.elements[0].position = 0.3; vr.color_ramp.elements[0].color = (0.35, 0.33, 0.3, 1); vr.color_ramp.elements[1].position = 0.65
    L.new(n.outputs["Fac"], vr.inputs["Fac"]); L.new(mix.outputs["Color"], dirt.inputs["Color1"]); L.new(vr.outputs["Color"], dirt.inputs["Color2"])
    L.new(dirt.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.45
    return m

def red_plastic(glow):
    m, N, L = mat("red"); b = bsdf(N)
    b.inputs["Base Color"].default_value = (0.55, 0.008, 0.006, 1)
    setp(b, Roughness=0.16, Subsurface_Weight=0.35, Subsurface_Scale=0.01, Coat_Weight=0.6, Coat_Roughness=0.06, Emission_Strength=glow)
    key = "Emission Color" if "Emission Color" in b.inputs else "Emission"
    b.inputs[key].default_value = (1.0, 0.02, 0.01, 1)
    if "Subsurface Radius" in b.inputs: b.inputs["Subsurface Radius"].default_value = (1.0, 0.1, 0.05)
    return m

def clear_cover():
    m, N, L = mat("cover")
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL"); N.remove(bsdf(N))
    # thin acrylic: it reflects but does not bend what is behind it. Real glass (IOR 1.49, even 1.30) drew a second,
    # shifted button through the lid, as bright as the button itself.
    g = N.new("ShaderNodeBsdfGlossy")
    tc = N.new("ShaderNodeTexCoord"); n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 60.0; n.inputs["Detail"].default_value = 6
    L.new(tc.outputs["Object"], n.inputs["Vector"])
    rr = N.new("ShaderNodeMapRange"); rr.inputs["From Min"].default_value = 0.5; rr.inputs["From Max"].default_value = 0.8; rr.inputs["To Min"].default_value = 0.02; rr.inputs["To Max"].default_value = 0.16
    L.new(n.outputs["Fac"], rr.inputs["Value"]); L.new(rr.outputs["Result"], g.inputs["Roughness"])
    tr = N.new("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = (0.94, 0.96, 0.96, 1)
    fr = N.new("ShaderNodeFresnel")
    # seen from inside, Fresnel takes the wall for the way out of the glass and turns it into a mirror past 41 degrees:
    # hand it the inverse there, which it inverts back
    IOR_ = float(arg("--ior", "1.45")); geo = N.new("ShaderNodeNewGeometry")
    io = N.new("ShaderNodeMapRange"); io.inputs["To Min"].default_value = IOR_; io.inputs["To Max"].default_value = 1.0 / IOR_
    L.new(geo.outputs["Backfacing"], io.inputs["Value"]); L.new(io.outputs["Result"], fr.inputs["IOR"])
    lp = N.new("ShaderNodeLightPath"); mx_ = N.new("ShaderNodeMath"); mx_.operation = "MULTIPLY"   # no reflection on shadow rays
    inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0
    L.new(lp.outputs["Is Shadow Ray"], inv.inputs[1]); L.new(fr.outputs["Fac"], mx_.inputs[0]); L.new(inv.outputs[0], mx_.inputs[1])
    mix = N.new("ShaderNodeMixShader")
    L.new(mx_.outputs[0], mix.inputs["Fac"]); L.new(tr.outputs[0], mix.inputs[1]); L.new(g.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs["Surface"])
    return m

chrome = simple("chrome", (0.75, 0.76, 0.78), 0.18, 1.0)
steel = simple("steel", (0.35, 0.36, 0.37), 0.35, 1.0)
blackp = simple("black_plate", (0.008, 0.008, 0.009), 0.22, Coat_Weight=0.4, Coat_Roughness=0.1)
white = simple("engrave_white", (0.80, 0.78, 0.72), 0.6)

# ---------- the desk ----------
panel = cube("panel", (1.6, 1.6, 0.02), (0, 0.3, -0.01)); panel.data.materials.append(painted_metal())
# seams between panel sections
for x in (-0.19, 0.19):
    s = cube("seam", (0.0025, 1.6, 0.004), (x, 0.3, 0.0)); s.data.materials.append(simple("seam", (0.003, 0.003, 0.003), 0.8))

def screw(x, y, z=0.0, r=0.0048):
    h = cyl("screw", r, 0.003, (x, y, z + 0.001), 24); h.data.materials.append(steel)
    sl = cube("slot", (r * 1.7, r * 0.22, 0.001), (x, y, z + 0.0026), rot=(0, 0, random.uniform(0, 3.1))); sl.data.materials.append(simple("slotd", (0.004, 0.004, 0.004), 0.9))

# hazard plate under the button
hz_plate = cube("hazard_plate", (0.175, 0.175, 0.003), (0, 0, 0.0015), bevel=0.0008); hz_plate.data.materials.append(hazard())
for sx in (-1, 1):
    for sy in (-1, 1): screw(0.076 * sx, 0.076 * sy, 0.003)

# the button
collar = lathe("collar", [(0.0, 0.0), (0.047, 0.0), (0.049, 0.002), (0.049, 0.010), (0.046, 0.013), (0.036, 0.014), (0.034, 0.016), (0.0, 0.016)]); collar.location = (0, 0, 0.003); collar.data.materials.append(chrome)
ring = lathe("ring", [(0.050, 0.0), (0.060, 0.0), (0.061, 0.0015), (0.060, 0.003), (0.050, 0.003)]); ring.location = (0, 0, 0.003); ring.data.materials.append(simple("ring_yellow", (0.75, 0.48, 0.02), 0.4))
PRESS = float(arg("--press", "0.0"))
cap = lathe("cap", [(0.0, 0.004), (0.030, 0.004), (0.030, 0.016), (0.052, 0.016), (0.056, 0.019), (0.057, 0.024), (0.054, 0.031), (0.046, 0.039), (0.034, 0.045), (0.018, 0.049), (0.0, 0.0505)])
cap.location = (0, 0, 0.003 + 0.010 - PRESS); cap.data.materials.append(red_plastic(float(arg("--glow", "0.35")) * GLOW))
ss = cap.modifiers.new("s", "SUBSURF"); ss.levels = 1; ss.render_levels = 2

# the safety cover, flipped open behind the button
hinge = link(bpy.data.objects.new("hinge", None)); hinge.location = (0, 0.082, 0.006)
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -0.5], context="FACES")
cover = mesh_obj("cover", bm, smooth=False); cover.scale = (0.150, 0.158, 0.085); cover.location = (0, -0.079, 0.0425); cover.parent = hinge
sol = cover.modifiers.new("t", "SOLIDIFY"); sol.thickness = 0.0032; sol.offset = -1
bv = cover.modifiers.new("b", "BEVEL"); bv.width = 0.004; bv.segments = 4
cover.data.materials.append(clear_cover())
hinge.rotation_euler = (-math.radians(float(arg("--open", "112"))), 0, 0)   # minus: up and back
for sx in (-1, 1):
    hb = cube("hinge_block", (0.022, 0.016, 0.012), (0.055 * sx, 0.086, 0.006), bevel=0.001); hb.data.materials.append(simple("hinge_y", (0.70, 0.45, 0.02), 0.45))
pin = cyl("pin", 0.003, 0.145, (0, 0.086, 0.009), 16, rot=(0, math.pi / 2, 0)); pin.data.materials.append(steel)

# the engraved plate in front of the button
PLY = -0.128
plate = cube("label", (0.185, 0.050, 0.0025), (0, PLY, 0.00125), bevel=0.0006); plate.data.materials.append(blackp)
if not BLANK: text("words", arg("--words", "DO NOT PRESS"), 0.0205, (0, PLY, 0.0026), white, spacing=1.14)
for sx in (-1, 1): screw(0.084 * sx, PLY, 0.0025, 0.0032)
# a strip of masking tape with a later thought
tape_words = arg("--tape", "(I mean it, Emma)")
if tape_words:
    tp = cube("tape", (0.128, 0.024, 0.0005), (0.012, PLY - 0.047, 0.0004), rot=(0, 0, math.radians(-3.5))); tp.data.materials.append(simple("tape", (0.62, 0.55, 0.40), 0.75))
    if not BLANK: text("tape_words", tape_words, 0.0118, (0.012, PLY - 0.047, 0.0008), simple("marker", (0.01, 0.01, 0.02), 0.5), rotz=math.radians(-3.5), extrude=0.0, spacing=1.05)

# things further back, for the lens to melt: toggles, lamps, a second panel of lights
for i in range(7):
    x = -0.27 + i * 0.09
    b_ = cyl("tog_base", 0.011, 0.006, (x, 0.30, 0.003), 24); b_.data.materials.append(chrome)
    lev = cyl("tog", 0.0035, 0.034, (x, 0.30 + (0.006 if i % 3 else -0.006), 0.020), 16, rot=(math.radians(-20 if i % 3 else 20), 0, 0)); lev.data.materials.append(chrome)
lamp_cols = [(1.0, 0.45, 0.05), (0.1, 1.0, 0.25), (1.0, 0.05, 0.03), (1.0, 0.45, 0.05), (0.2, 0.5, 1.0), (1.0, 0.45, 0.05)]
rl_ = random.Random(2)
for i in range(9):
    x = -0.36 + i * 0.09; c = lamp_cols[i % len(lamp_cols)]; on = rl_.random() < 0.6
    if STATE == "alarm": c = (1.0, 0.04, 0.02); on = True
    if STATE == "off": on = False
    bz = cyl("bezel", 0.012, 0.006, (x, 0.42, 0.003), 24); bz.data.materials.append(chrome)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0085, location=(x, 0.42, 0.006), segments=24, ring_count=12)
    lp_ = bpy.context.active_object; lp_.data.materials.append(emit("lamp%d" % i, c, 14.0 if on else 0.15))
back = cube("back", (1.8, 0.02, 0.8), (0, 0.78, 0.36)); back.data.materials.append(painted_metal())
back.rotation_euler = (math.radians(-12), 0, 0)
for i in range(46):
    c = rl_.choice(lamp_cols); on = rl_.random() < 0.55
    if STATE == "alarm": c = (1.0, 0.04, 0.02)
    if not on or STATE == "off": continue
    x = rl_.uniform(-0.75, 0.75); z = rl_.uniform(0.06, 0.66)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=rl_.uniform(0.004, 0.008), location=(x, 0.765 - z * 0.21, z), segments=12, ring_count=8)
    bpy.context.active_object.data.materials.append(emit("bl%d" % i, c, rl_.choice([6, 12, 25])))

# ---------- light ----------
# the button's own red, on the desk around it
rd = bpy.data.lights.new("red", "POINT"); rd.energy = float(arg("--red", "0.5")) * GLOW; rd.color = (1.0, 0.03, 0.02); rd.shadow_soft_size = 0.03
ro = link(bpy.data.objects.new("red", rd)); ro.location = (0, 0, 0.085)
# a cold work light from the back left, low, so every edge has a line on it
kd = bpy.data.lights.new("key", "AREA"); kd.shape = "RECTANGLE"; kd.size = 0.5; kd.size_y = 0.16; kd.energy = float(arg("--key", "4.0")) * DIM; kd.color = (0.60, 0.74, 1.0)
ko = link(bpy.data.objects.new("key", kd)); ko.location = (-0.42, 0.50, 0.34); aim(ko, (0, 0, 0.02)); ko.visible_camera = False
# a small warm lamp from the right front
wd = bpy.data.lights.new("warm", "AREA"); wd.size = 0.16; wd.energy = float(arg("--warm", "2.2")) * DIM; wd.color = (1.0, 0.62, 0.32)
wo = link(bpy.data.objects.new("warm", wd)); wo.location = (0.36, -0.34, 0.30); aim(wo, (0, -0.05, 0.02)); wo.visible_camera = False

bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.3, 0.4)); hzv = bpy.context.active_object; hzv.scale = (2.0, 2.0, 1.0)
hm, HN, HL = mat("haze"); ho = next(n for n in HN if n.type == "OUTPUT_MATERIAL"); HN.remove(bsdf(HN))
vs = HN.new("ShaderNodeVolumeScatter"); vs.inputs["Density"].default_value = float(arg("--haze", "0.035")); vs.inputs["Anisotropy"].default_value = 0.4
HL.new(vs.outputs[0], ho.inputs["Volume"]); hzv.data.materials.append(hm)

world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.002, 0.003, 0.005, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.5

# ---------- camera ----------
cd = bpy.data.cameras.new("cam"); cam = link(bpy.data.objects.new("cam", cd)); sc.camera = cam
cd.lens = float(arg("--lens", "50")); cd.sensor_width = 36
cam.location = (0.03, -0.52, 0.33); aim(cam, (0.0, float(arg("--looky", "0.055")), 0.03))
cd.dof.use_dof = True; cd.dof.aperture_fstop = float(arg("--fstop", "3.2")); cd.dof.aperture_blades = 9
cd.dof.focus_distance = (Vector((0, -0.04, 0.03)) - Vector(cam.location)).length

# ---------- render ----------
sc.render.engine = "CYCLES"
sc.render.resolution_x = int(arg("--w", "723")); sc.render.resolution_y = int(arg("--h", "1286"))
sc.render.resolution_percentage = 50 if PREVIEW else 100
cy = sc.cycles
cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03 if PREVIEW else 0.01
cy.use_denoising = True
try: cy.denoiser = arg("--denoiser", "OPENIMAGEDENOISE")
except Exception: pass
cy.max_bounces = 12; cy.glossy_bounces = 8; cy.transmission_bounces = 12; cy.volume_bounces = 1; cy.transparent_max_bounces = 16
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
                cy.device = "GPU"; print("GPU:", t); break
        except Exception: pass
except Exception as ex:
    print("cpu", ex)

vw = sc.view_settings
vw.view_transform = "Filmic"; vw.look = arg("--look", "High Contrast"); vw.exposure = float(arg("--exposure", "0.0")); vw.gamma = 1.0
sc.use_nodes = True
T = sc.node_tree; T.nodes.clear()
rl = T.nodes.new("CompositorNodeRLayers")
gl = T.nodes.new("CompositorNodeGlare"); gl.glare_type = "FOG_GLOW"; gl.quality = "HIGH"; gl.threshold = 1.3; gl.size = 8; gl.mix = -0.4
ldn = T.nodes.new("CompositorNodeLensdist"); ldn.inputs[1].default_value = 0.0; ldn.inputs[2].default_value = 0.010; ldn.use_fit = True
el = T.nodes.new("CompositorNodeEllipseMask"); el.width = 1.10; el.height = 1.0
bl = T.nodes.new("CompositorNodeBlur"); bl.filter_type = "FAST_GAUSS"; bl.use_relative = True; bl.factor_x = 28; bl.factor_y = 28
vr = T.nodes.new("CompositorNodeMapRange"); vr.inputs["To Min"].default_value = 0.40; vr.inputs["To Max"].default_value = 1.0
mx = T.nodes.new("CompositorNodeMixRGB"); mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0
co = T.nodes.new("CompositorNodeComposite")
T.links.new(rl.outputs["Image"], gl.inputs["Image"]); T.links.new(gl.outputs["Image"], ldn.inputs["Image"])
T.links.new(el.outputs["Mask"], bl.inputs["Image"]); T.links.new(bl.outputs["Image"], vr.inputs["Value"])
T.links.new(ldn.outputs["Image"], mx.inputs[1]); T.links.new(vr.outputs["Value"], mx.inputs[2])
T.links.new(mx.outputs["Image"], co.inputs["Image"])

sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_depth = "16"
sc.render.filepath = os.path.join(OUT, arg("--name", "red-button") + ".png")

# what the template needs to know about this picture: points as [x, y] fractions of the frame, y down
from bpy_extras.object_utils import world_to_camera_view
import json
bpy.context.view_layer.update()
def P(p):
    c = world_to_camera_view(sc, cam, Vector(p)); return [round(c.x, 5), round(1 - c.y, 5)]
def quad(cx, cy, w, h, z, rot=0.0):
    out = []
    for dx, dy in ((-w / 2, h / 2), (w / 2, h / 2), (w / 2, -h / 2), (-w / 2, -h / 2)):
        x = cx + dx * math.cos(rot) - dy * math.sin(rot); y = cy + dx * math.sin(rot) + dy * math.cos(rot)
        out.append(P((x, y, z)))
    return out
anch = {"label": quad(0, PLY, 0.160, 0.040, 0.0026), "tape": quad(0.012, PLY - 0.047, 0.118, 0.019, 0.0008, math.radians(-3.5)),
        "button": P((0, 0, 0.055)), "buttonLeft": P((-0.057, 0, 0.035)), "buttonRight": P((0.057, 0, 0.035)), "buttonTop": P((0, 0.03, 0.062)), "buttonBottom": P((0, -0.057, 0.02)),
        "coverTop": P((0, 0, 0.091)), "plate": [P((-0.0875, 0.0875, 0.003)), P((0.0875, 0.0875, 0.003)), P((0.0875, -0.0875, 0.003)), P((-0.0875, -0.0875, 0.003))]}
with open(os.path.join(OUT, arg("--name", "red-button") + ".json"), "w") as fh: json.dump(anch, fh)
t0 = time.time()
bpy.ops.render.render(write_still=True)
print("Saved", sc.render.filepath, "seconds", round(time.time() - t0, 1))
