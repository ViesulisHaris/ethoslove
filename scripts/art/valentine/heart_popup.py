"""
Heart Pop-up: a handmade card standing on a table, rendered as it opens, one frame per angle.

  blender.exe --background --factory-startup --python scripts/art/valentine/heart_popup.py -- --out ABS_RAW_DIR --open DEGREES --name frame-07 [--preview]

--open is half the angle between the two panels (the look test was 50). One Blender run per frame:
see render_heart_popup.sh. Writes ABS_RAW_DIR/<name>.png and <name>.json (where the two linings are
in the frame, so the gift can lay the sender's words on them).
"""
import os, sys, json, math, random, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paper_kit import *  # noqa: F401,F403  (resets the scene on import)
from bpy_extras.object_utils import world_to_camera_view

wbg.inputs["Color"].default_value = (0.045, 0.035, 0.03, 1); wbg.inputs["Strength"].default_value = float(arg("--amb", "0.6"))
# table and wall
bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 0.5, 0)); t = bpy.context.active_object; t.data.materials.append(wood_mat())
bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 1.1, 1.0), rotation=(math.pi / 2, 0, 0)); w = bpy.context.active_object
w.data.materials.append(plain("wall", (0.075, 0.055, 0.045), 0.9))

a = math.radians(float(arg("--open", "50")))
dL = Vector((-math.sin(a), -math.cos(a), 0)); dR = Vector((math.sin(a), -math.cos(a), 0))
nL = Vector((math.cos(a), -math.sin(a), 0)); nR = Vector((-math.cos(a), -math.sin(a), 0))
W, Hh = 0.105, 0.150
# panels built so that the front (u x v) faces the inside of the card
paper("panelL", [rect(-W, 0, 0, Hh)], (0, 0, 0), -dL, Z, P(CREAM), thick=0.0007, jit=0.00005)        # u=-dL: x in [-W,0] spans the panel
paper("panelR", [rect(0, 0, W, Hh)], (0, 0, 0), dR, Z, P(CREAM), thick=0.0007, jit=0.00005)
# blush lining glued inside, a little smaller, cut by hand
paper("lineL", [rect(-W + 0.006, 0.006, -0.004, Hh - 0.006)], nL * 0.0005, -dL, Z, P(BLUSH), thick=0.0004, jit=0.00016)
paper("lineR", [rect(0.004, 0.006, W - 0.006, Hh - 0.006)], nR * 0.0005, dR, Z, P(BLUSH), thick=0.0004, jit=0.00016)

def popup(d, zc, s, c, strips=((-0.25, 0.0),)):
    """A folded heart on a parallel-fold tab: crease d*2cos(a) in front of the spine."""
    F = dL * d + dR * d + Z * zc
    paper("hL", [half_heart(s)], F, -dR, Z, P(c), thick=0.0005, jit=0.00010)
    hr = [(-x, y) for x, y in half_heart(s)][::-1]
    paper("hR", [hr], F, dL, Z, P(c), thick=0.0005, jit=0.00010)
    for k0, k1 in strips:                       # the cream tabs that hold it to the panels
        paper("tabL", [rect(0, k0 * s, d, k0 * s + 0.011)], F - nR * 0.0007, -dR, Z, P(CREAM), thick=0.0005, jit=0.00006)
        paper("tabR", [rect(-d, k0 * s, 0, k0 * s + 0.011)], F - nL * 0.0007, dL, Z, P(CREAM), thick=0.0005, jit=0.00006)
popup(0.046, 0.062, 0.040, RED)
popup(0.024, 0.118, 0.017, ROSE)

# small hearts glued flat on the lining
for i, (px, pz, s, c, r) in enumerate([(-0.074, 0.112, 0.0085, RED, 0.25), (-0.085, 0.040, 0.006, CREAM, -0.3), (-0.060, 0.136, 0.0045, CREAM, 0.1)]):
    paper(f"gl{i}", [heart(px, pz, s, 40, r)], nL * 0.0010, -dL, Z, P(c), thick=0.0004, jit=0.00006)
for i, (px, pz, s, c, r) in enumerate([(0.078, 0.120, 0.0075, RED, -0.2), (0.088, 0.052, 0.0055, CREAM, 0.3), (0.062, 0.138, 0.0045, CREAM, -0.1)]):
    paper(f"gr{i}", [heart(px, pz, s, 40, r)], nR * 0.0010, dR, Z, P(c), thick=0.0004, jit=0.00006)

# on the table: the sheet the heart was cut from, scraps, a pencil, scissors
def flat(name, loops, x, y, rot, c, z=0.0005, **kw):
    uu = Vector((math.cos(rot), math.sin(rot), 0)); vv = Vector((-math.sin(rot), math.cos(rot), 0))
    return paper(name, loops, (x, y, z), uu, vv, P(c), **kw)
flat("offcut", [rect(-0.05, -0.06, 0.05, 0.06), heart(0.004, -0.012, 0.036, 64, 0.0)], -0.105, -0.150, 0.42, RED, jit=0.00012)
flat("blushsheet", [rect(-0.06, -0.05, 0.06, 0.05)], -0.155, -0.118, -0.15, BLUSH, z=0.0002, thick=0.0002)
for i in range(9):
    x, y = random.uniform(-0.06, 0.13), random.uniform(-0.19, -0.085)
    s = random.uniform(0.004, 0.011)
    tri = [(0, 0), (s * 2.2, s * 0.25), (s * 0.5, s)]
    flat(f"scrap{i}", [tri], x, y, random.uniform(0, 6.3), random.choice([RED, RED, BLUSH, CREAM]), z=0.0005 + 0.0001 * i, jit=0.00004)
flat("spare", [heart(0, 0, 0.011, 44, 0.0)], 0.070, -0.105, 0.5, BLUSH, z=0.0006)

# pencil
emp = bpy.data.objects.new("pencil", None); col.objects.link(emp)
def part(prim, mt, **kw):
    prim(**kw); o = bpy.context.active_object; o.data.materials.append(mt); o.parent = emp; return o
r = 0.0036
body = part(bpy.ops.mesh.primitive_cylinder_add, plain("lacquer", (0.30, 0.035, 0.03), 0.42), vertices=6, radius=r, depth=0.150, location=(0, 0, 0), rotation=(0, math.pi / 2, 0))
part(bpy.ops.mesh.primitive_cone_add, plain("cedar", (0.62, 0.42, 0.25), 0.7), vertices=24, radius1=r * 0.92, radius2=0.0010, depth=0.014, location=(0.082, 0, 0), rotation=(0, math.pi / 2, 0))
part(bpy.ops.mesh.primitive_cone_add, plain("lead", (0.03, 0.03, 0.035), 0.35), vertices=24, radius1=0.0010, radius2=0.0001, depth=0.004, location=(0.091, 0, 0), rotation=(0, math.pi / 2, 0))
part(bpy.ops.mesh.primitive_cylinder_add, plain("brass", (0.55, 0.40, 0.18), 0.38, 1.0), vertices=24, radius=r * 0.98, depth=0.010, location=(-0.080, 0, 0), rotation=(0, math.pi / 2, 0))
part(bpy.ops.mesh.primitive_cylinder_add, plain("rubber", (0.55, 0.25, 0.25), 0.85), vertices=24, radius=r * 0.90, depth=0.008, location=(-0.089, 0, 0), rotation=(0, math.pi / 2, 0))
emp.location = (0.085, -0.150, r * 0.87); emp.rotation_euler = (math.radians(30), 0, math.radians(197))

# window light from the left, with glazing bars; a low warm bounce from the right
area("window", (-0.75, -0.10, 0.50), (0.0, -0.03, 0.06), 0.55, float(arg("--key", "24")), (1.0, 0.93, 0.84), size_y=0.75)
blk = plain("bar", (0.02, 0.02, 0.02), 1.0)
for loc, scl in [((-0.42, -0.07, 0.30), (0.012, 0.6, 0.012)), ((-0.42, -0.07, 0.30), (0.012, 0.012, 0.6))]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.active_object; o.scale = scl
    o.rotation_euler = (0, math.radians(-35), 0) if scl[2] > 0.1 else (0, 0, 0); o.data.materials.append(blk); o.visible_camera = False
ww = area("wallwin", (-1.1, 0.45, 0.95), (0.05, 1.1, 0.42), 0.12, float(arg("--wall", "60")), (1.0, 0.86, 0.68)); ww.data.spread = math.radians(50)
for loc, scl in [((-0.72, 0.66, 0.78), (0.03, 0.03, 0.9)), ((-0.72, 0.66, 0.80), (0.9, 0.03, 0.03)), ((-0.72, 0.66, 0.60), (0.9, 0.03, 0.03))]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.active_object; o.scale = scl; o.rotation_euler = (0, 0, math.radians(120)); o.data.materials.append(blk); o.visible_camera = False
area("bounce", (0.6, -0.5, 0.25), (0, -0.03, 0.06), 0.5, float(arg("--fill", "5")), (1.0, 0.72, 0.5))
tgt = Vector((0.0, -0.045, 0.074))
cam = Vector((0.06, -0.60, 0.215))
focus = (dL * 0.046 + dR * 0.046 + Z * 0.062 - cam).length
camera(cam, tgt, float(arg("--lens", "52")), focus, float(arg("--fstop", "2.8")))

# two more glued hearts a side, so the card is less bare
for i, (px, pz, s, c, r) in enumerate([(-0.050, 0.030, 0.0050, RED, 0.5), (-0.092, 0.084, 0.0040, ROSE, -0.2)]):
    paper(f"gl2{i}", [heart(px, pz, s, 40, r)], nL * 0.0010, -dL, Z, P(c), thick=0.0004, jit=0.00006)
for i, (px, pz, s, c, r) in enumerate([(0.052, 0.028, 0.0050, RED, -0.4), (0.094, 0.090, 0.0040, ROSE, 0.2)]):
    paper(f"gr2{i}", [heart(px, pz, s, 40, r)], nR * 0.0010, dR, Z, P(c), thick=0.0004, jit=0.00006)

# ---------- render ----------
sc.render.engine = "CYCLES"
sc.render.resolution_x = 720; sc.render.resolution_y = 1280
sc.render.resolution_percentage = 50 if PREVIEW else 100
cy = sc.cycles
cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03 if PREVIEW else 0.01
cy.use_denoising = True
try: cy.denoiser = "OPENIMAGEDENOISE"
except Exception: pass
cy.max_bounces = 8; cy.diffuse_bounces = 4; cy.glossy_bounces = 4
cy.caustics_reflective = False; cy.caustics_refractive = False
cy.sample_clamp_indirect = 6.0
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for t in ("OPTIX", "CUDA", "HIP", "ONEAPI"):
        try:
            prefs.compute_device_type = t; prefs.get_devices()
            devs = [d for d in prefs.devices if d.type == t]
            if devs:
                for d in prefs.devices: d.use = d.type == t
                cy.device = "GPU"; break
        except Exception: pass
except Exception as ex:
    print("cpu", ex)
vs_ = sc.view_settings
vs_.view_transform = "Filmic"; vs_.look = "High Contrast"; vs_.exposure = 0.0; vs_.gamma = 1.0
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_depth = "8"
name = arg("--name", "frame")
sc.render.filepath = os.path.join(OUT, name + ".png")
t0 = time.time()
bpy.ops.render.render(write_still=True)

bpy.context.view_layer.update()
camob = sc.camera
def frac(p):
    c = world_to_camera_view(sc, camob, Vector(p))
    return [round(c.x, 5), round(1 - c.y, 5)]
def quad(n, d, x0, y0, x1, y1):       # top-left, top-right, bottom-right, bottom-left as seen from the front
    return [frac(n * 0.0006 + d * x + Z * y) for x, y in ((x0, y1), (x1, y1), (x1, y0), (x0, y0))]
info = {"open": math.degrees(a), "left": quad(nL, -dL, -W + 0.006, 0.006, -0.004, Hh - 0.006), "right": quad(nR, dR, 0.004, 0.006, W - 0.006, Hh - 0.006)}
with open(os.path.join(OUT, name + ".json"), "w") as fh:
    json.dump(info, fh)
print("Saved", name, round(time.time() - t0, 1), "s")
