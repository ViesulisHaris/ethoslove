"""
Paper Moon: the layered paper-cut shadow box, rendered one sheet at a time so the gift can move them.

  blender.exe --background --factory-startup --python scripts/art/valentine/paper_moon.py -- --out ABS_RAW_DIR [--lookset crimson|midnight|blush] [--only sky-on,him] [--preview]

Writes ABS_RAW_DIR/<lookset>/<layer>.png (transparent) and anchors.json. Pack with pack_paper_moon.mjs.

Every sheet behind the two figures is rendered twice. "off": the lamp behind the moon is out, the
figures stand apart and the hearts are still up out of sight, so neither throws a shadow. "on": the
moon is lit and the figures (side by side) and the hearts (lowered) throw their shadows on what is
behind them. The gift cross-fades from one to the other when the two meet.
"""
import os, sys, json, math, random, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paper_kit import *  # noqa: F401,F403  (resets the scene on import)
from bpy_extras.object_utils import world_to_camera_view

LOOKSET = arg("--lookset", "crimson")
ONLY = arg("--only")
RED_ = (0.40, 0.030, 0.040); BLUSH_ = (0.80, 0.47, 0.43); CREAM_ = (0.83, 0.74, 0.58)
LOOKS = {
    "crimson": dict(sky=RED_, far2=(0.55, 0.22, 0.22), far1=BLUSH_, hill=RED_, fg=(0.040, 0.018, 0.030), mat=CREAM_, star=CREAM_),
    "midnight": dict(sky=(0.016, 0.030, 0.115), far2=(0.085, 0.12, 0.27), far1=(0.30, 0.33, 0.52), hill=(0.42, 0.035, 0.05), fg=(0.010, 0.014, 0.040), mat=CREAM_, star=CREAM_),
    "blush": dict(sky=(0.74, 0.36, 0.37), far2=(0.60, 0.19, 0.23), far1=(0.86, 0.63, 0.57), hill=(0.45, 0.045, 0.07), fg=(0.095, 0.028, 0.055), mat=(0.86, 0.80, 0.68), star=(0.95, 0.90, 0.80)),
}
C = LOOKS[LOOKSET]
def pm(key): return paper_mat(LOOKSET + "-" + key, C[key])
def pc(name, rgb): return paper_mat(name, rgb)

G = {}
u, v = X, Z                                   # sheets face the camera (normal -Y)
def sheet(group, name, loops, y, m, **kw):
    ob = paper(name, loops, (0, y, 0), u, v, m, **kw)
    G.setdefault(group, []).append(ob)
    return ob

wbg.inputs["Color"].default_value = (0.05, 0.03, 0.025, 1); wbg.inputs["Strength"].default_value = 0.25

# the mat with an arched window
hw, bot, sh = 0.076, -0.132, 0.078
arch = [(-hw, bot), (hw, bot), (hw, sh)] + [(hw * math.cos(math.pi * i / 40), sh + hw * math.sin(math.pi * i / 40)) for i in range(1, 40)] + [(-hw, sh)]
sheet("mat", "mat", [rect(-0.2, -0.3, 0.2, 0.3), arch], 0.0, pm("mat"), thick=0.0012, jit=0.00010)

# foreground: dark hill with grass, a leaning tree whose leaves are small hearts
def f1(x):
    return -0.094 + 0.030 * math.exp(-((x + 0.075) / 0.05) ** 2) + 0.012 * math.exp(-((x - 0.08) / 0.03) ** 2)
top = []
n = 500
for i in range(n + 1):
    x = 0.1 + (-0.2) * i / n
    cell = math.floor(x * 1000 / 2.6); ph = (x * 1000 / 2.6) - cell
    hgt = max(0.0, noise.noise(Vector((cell * 0.37, 2.0, 0.0))) * 1.6 + 0.15) * (0.6 + 0.4 * math.sin(cell * 12.9898) ** 2)
    top.append((x, f1(x) + 0.0085 * hgt * max(0.0, 1 - abs(ph - 0.5) / 0.42)))
sheet("fg", "fg", [[(-0.1, -0.16), (0.1, -0.16)] + top], 0.008, pm("fg"), jit=0.00008)
trunk = [(-0.073, -0.075), (-0.061, -0.075), (-0.058, -0.03), (-0.052, 0.006), (-0.040, 0.030), (-0.030, 0.052), (-0.033, 0.054), (-0.045, 0.036),
         (-0.054, 0.024), (-0.056, 0.058), (-0.060, 0.084), (-0.063, 0.084), (-0.061, 0.050), (-0.062, 0.014), (-0.068, -0.008),
         (-0.080, 0.012), (-0.090, 0.028), (-0.093, 0.026), (-0.084, 0.006), (-0.071, -0.03)]
sheet("fg", "trunk", [trunk], 0.0085, pm("fg"))
random.seed(5)
for i, (cx, cy, s) in enumerate([(-0.060, 0.092, 0.0085), (-0.047, 0.078, 0.0070), (-0.072, 0.074, 0.0072), (-0.030, 0.062, 0.0078), (-0.040, 0.096, 0.0062),
                                 (-0.091, 0.036, 0.0074), (-0.082, 0.056, 0.0062), (-0.020, 0.080, 0.0056), (-0.056, 0.062, 0.0060), (-0.072, 0.100, 0.0052)]):
    sheet("fg", f"leaf{i}", [heart(cx, cy, s, 40, random.uniform(-0.7, 0.7))], 0.0080 - 0.0005 * (i % 3), pm("fg"), jit=0.00005, thick=0.0004)

# the hill they stand on, and the two figures (each its own group: the gift slides them together)
f2 = lambda x: -0.062 + 0.030 * math.exp(-((x - 0.012) / 0.055) ** 2) - 0.02 * abs(x) / 0.1
sheet("hill", "hill", [hill(f2, -0.1, 0.1, -0.16)], 0.019, pm("hill"))
H = 0.050; gx, gz = 0.012, f2(0.012) - 0.0012
HIM_X, HER_X = gx - 0.0165, gx + 0.0165
def fig(pts, ox): return [(gx + ox + px * H, gz + py * H) for px, py in pts]
him = [(-0.11, 0), (-0.025, 0), (0.0, 0.36), (0.025, 0), (0.11, 0), (0.115, 0.46), (0.135, 0.74), (0.33, 0.50), (0.37, 0.535), (0.16, 0.80),
       (0.07, 0.815), (-0.07, 0.815), (-0.15, 0.78), (-0.17, 0.46), (-0.125, 0.44)]
her = [(-0.07, 0.10), (-0.07, 0), (-0.025, 0), (-0.02, 0.10), (0.02, 0.10), (0.025, 0), (0.07, 0), (0.07, 0.10), (0.24, 0.12), (0.115, 0.70),
       (0.10, 0.76), (0.05, 0.79), (-0.05, 0.79), (-0.11, 0.76), (-0.33, 0.50), (-0.30, 0.46), (-0.12, 0.66), (-0.25, 0.12)]
dark = pm("fg")
sheet("him", "him", [fig(him, -0.0165)], 0.0180, dark, jit=0.00013)
sheet("him", "himhead", [circle(HIM_X, gz + 0.905 * H, 0.105 * H, 32)], 0.0177, dark, jit=0.00010)
scarf = [(-0.085, 0.815), (0.085, 0.815), (0.085, 0.745), (-0.02, 0.745), (-0.07, 0.56), (-0.14, 0.585), (-0.09, 0.745)]
sheet("him", "scarf", [fig(scarf, -0.0165)], 0.0176, pc("heart-red", RED_), jit=0.00003, thick=0.0003)
sheet("her", "her", [fig(her, 0.0165)], 0.0180, dark, jit=0.00013)
sheet("her", "herhead", [circle(HER_X, gz + 0.875 * H, 0.10 * H, 32)], 0.0177, dark, jit=0.00010)
sheet("her", "herbun", [circle(HER_X + 0.004, gz + 0.985 * H, 0.05 * H, 20)], 0.0175, dark, jit=0.00003)

# far hills
f3 = lambda x: -0.020 + 0.022 * math.exp(-((x + 0.05) / 0.04) ** 2) + 0.012 * math.exp(-((x - 0.07) / 0.035) ** 2)
sheet("far1", "far1", [hill(f3, -0.1, 0.1, -0.16)], 0.029, pm("far1"))
f4 = lambda x: 0.000 + 0.040 * math.exp(-((x - 0.045) / 0.035) ** 2) + 0.020 * math.exp(-((x + 0.07) / 0.03) ** 2)
sheet("far2", "far2", [hill(f4, -0.1, 0.1, -0.16)], 0.038, pm("far2"))

# clouds, moon, sky
sheet("clouds", "cloudL", [cloud(-0.050, 0.098, [(-0.022, 0.0, 0.010), (-0.006, 0.004, 0.014), (0.012, 0.002, 0.011), (0.026, 0.0, 0.007)])], 0.045, pc("cream", CREAM_))
sheet("clouds", "cloudR", [cloud(0.058, 0.050, [(-0.018, 0.0, 0.008), (-0.004, 0.003, 0.011), (0.012, 0.0, 0.009)])], 0.043, pc("cream", CREAM_))
mx, mz = 0.022, 0.098
mm = paper_mat("moonpaper", CREAM_); mb = bsdf(mm.node_tree.nodes)       # lit from behind, like thin paper over a lamp
setp(mb, Emission_Color=(1.0, 0.72, 0.42, 1), Emission_Strength=0.0)
moon_emit = mb.inputs["Emission Strength"]
G["moon"] = [paper("moon", [circle(mx, mz, 0.031, 80)], (0, 0.052, 0), u, v, mm, jit=0.00010)]
sheet("sky", "sky", [rect(-0.14, -0.2, 0.14, 0.24)], 0.075, pm("sky"), jit=0)
random.seed(11)
for i in range(34):                            # punched paper dots for stars
    sx, sz = random.uniform(-0.072, 0.072), random.uniform(0.02, 0.215)
    if (sx - mx) ** 2 + (sz - mz) ** 2 < 0.045 ** 2: continue
    sheet("sky", f"star{i}", [circle(sx, sz, random.uniform(0.0007, 0.0014), 10)], 0.0745, pm("star"), jit=0, thick=0.0003)

# paper hearts on threads, at different depths, each a little turned. The threads run well past the
# top of the frame, so the whole group can start a window's height up and be lowered.
thread = plain("thread", (0.75, 0.68, 0.55), 0.8)
HEARTS = [(-0.026, 0.112, 0.012, 0.0120, RED_, "heart-red"), (0.052, 0.086, 0.015, 0.0095, BLUSH_, "heart-blush"), (-0.006, 0.132, 0.024, 0.0080, CREAM_, "cream"),
          (0.054, 0.022, 0.033, 0.0075, RED_, "heart-red"), (-0.012, 0.060, 0.034, 0.0070, BLUSH_, "heart-blush"), (0.030, 0.118, 0.005, 0.0100, CREAM_, "cream")]
G["hearts"] = []
for i, (hx, hz, hy, s, c, cn) in enumerate(HEARTS):
    a = random.uniform(-0.6, 0.6)
    uu = Vector((math.cos(a), math.sin(a), 0))
    G["hearts"].append(paper(f"hh{i}", [heart(0, 0, s, 44, random.uniform(-0.12, 0.12))], (hx, hy, hz), uu, Z, pc(cn, c), thick=0.0004, jit=0.00005))
    ln = 0.62 - (hz + s * 1.0)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.00016, depth=ln, location=(hx, hy + 0.0003, hz + s * 0.98 + ln / 2))
    ob = bpy.context.active_object; ob.data.materials.append(thread); G["hearts"].append(ob)

# the pull tab: a strip of the mat's paper with a heart punched out, lying on the mat under the window
TAB = (0.0, -0.152)
tabpts = [(-0.024, -0.0075), (0.020, -0.0075)] + [(0.020 + 0.0075 * math.sin(math.pi * i / 16), -0.0075 * math.cos(math.pi * i / 16)) for i in range(1, 16)] + [(0.020, 0.0075), (-0.024, 0.0075)]
tab = paper("tab", [[(TAB[0] + px, TAB[1] + py) for px, py in tabpts], heart(TAB[0] + 0.019, TAB[1] - 0.0018, 0.0042, 28)], (0, -0.0016, 0), u, v, pc("tabpaper", (0.90, 0.84, 0.72)), thick=0.0006, jit=0.00006)
G["tab"] = [tab]

# light: one warm lamp from the upper left, a glow behind the moon
area("key", (-0.32, -0.55, 0.40), (0.0, 0.03, 0.0), 0.22, 14, (1.0, 0.80, 0.60))
area("fill", (0.5, -0.7, -0.1), (0, 0, 0), 0.6, 3, (0.65, 0.72, 1.0))
gl_ = bpy.data.lights.new("glow", "POINT"); gl_.color = (1.0, 0.58, 0.26); gl_.shadow_soft_size = 0.004
go = bpy.data.objects.new("glow", gl_); col.objects.link(go); go.location = (mx, 0.060, mz); go.visible_camera = False
cam = camera((0, -0.86, 0.012), (0, 0, 0.012), 85, 0.86 + 0.018, 4.0)

# ---------- render ----------
W, Hpx = 810, 1440
sc.render.engine = "CYCLES"
sc.render.resolution_x = W; sc.render.resolution_y = Hpx
sc.render.resolution_percentage = 50 if PREVIEW else 100
sc.render.film_transparent = True
cy = sc.cycles
cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03 if PREVIEW else 0.008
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
                cy.device = "GPU"; print("GPU:", t, [d.name for d in devs]); break
        except Exception: pass
except Exception as ex:
    print("cpu", ex)
vs_ = sc.view_settings
vs_.view_transform = "Filmic"; vs_.look = "High Contrast"; vs_.exposure = 0.0; vs_.gamma = 1.0
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"; sc.render.image_settings.color_depth = "8"

STATIC = ["sky", "moon", "clouds", "far2", "far1", "hill", "fg", "mat"]
MOVING = ["him", "her", "hearts"]
EVERY = STATIC + MOVING + ["tab"]

def setvis(visible, casters):
    for g, obs in G.items():
        for ob in obs:
            ob.hide_render = not (g in visible or g in casters)
            ob.visible_camera = g in visible

def render(name, visible, casters, on):
    moon_emit.default_value = 0.7 if on else 0.05
    gl_.energy = 0.22 if on else 0.0
    setvis(visible, casters)
    sc.render.filepath = os.path.join(OUT, LOOKSET, name + ".png")
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print("Saved", name, round(time.time() - t0, 1), "s")

jobs = []
for L in ["sky", "moon", "clouds", "far2", "far1", "hill", "fg"]:
    jobs.append((L + "-off", [L], STATIC, False))
    jobs.append((L + "-on", [L], STATIC + MOVING, True))
jobs += [
    ("mat", ["mat"], STATIC, False),
    ("him", ["him"], STATIC, False),
    ("her", ["her"], STATIC, False),
    ("hearts", ["hearts"], STATIC + MOVING, True),
    ("tab", ["tab"], ["tab"], False),
    ("full-off", STATIC + ["tab"], STATIC, False),
    ("full-on", EVERY, EVERY, True),
]
want = set(ONLY.split(",")) if ONLY else None
os.makedirs(os.path.join(OUT, LOOKSET), exist_ok=True)
for name, visible, casters, on in jobs:
    if want and name not in want: continue
    render(name, visible, casters, on)

# ---------- where things are, in fractions of the frame (x right, y down) ----------
bpy.context.view_layer.update()
def frac(p):
    c = world_to_camera_view(sc, cam, Vector(p))
    return [round(c.x, 5), round(1 - c.y, 5)]
path = [[round(x, 4)] + frac((x, 0.018, f2(x) - 0.0012)) for x in [i * 0.005 for i in range(-16, 17)]]
anchors = {
    "size": [W, Hpx],
    "path": path,                                  # the hilltop under the figures' feet: [metres, x, y]
    "himHome": HIM_X, "herHome": HER_X,
    "arch": {"left": frac((-hw, 0, bot))[0], "right": frac((hw, 0, bot))[0], "bottom": frac((0, 0, bot))[1], "spring": frac((0, 0, sh))[1], "top": frac((0, 0, sh + hw))[1]},
    "tab": frac((TAB[0], -0.0016, TAB[1])),
    "moon": frac((mx, 0.052, mz)),
    "metre": round(frac((0.1, 0, 0))[0] - frac((0.0, 0, 0))[0], 5) * 10,   # one metre at the mat, as a fraction of the frame's width
}
with open(os.path.join(OUT, LOOKSET, "anchors.json"), "w") as fh:
    json.dump(anchors, fh, indent=1)
print("anchors", json.dumps(anchors["arch"]), anchors["tab"])
