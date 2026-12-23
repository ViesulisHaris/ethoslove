"""
The Fine Print: a tear-off pad of joke coupons, cut and layered from paper, lying on a desk under one warm lamp.

  blender.exe --background --factory-startup --python scripts/art/funny/coupons.py -- --out DIR --name NAME [--mode pad|coupon|last] [--blank] [--used] [--preview]

--mode pad     the pad with its top coupon (default)
--mode coupon  the top coupon alone, torn off along the perforation, on a see-through frame (a cut-out the page moves)
--mode last    every coupon gone: the stubs under the cover and the grey board behind them
--blank leaves every word off (the page lays them on, in the buyer's language); --used adds the look test's
redeemed coupon lying by the pad. Writes NAME.png and NAME.json (where the words go, in fractions of the frame).
"""
import os, sys, json, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "valentine"))
from paper_kit import *  # noqa: F401,F403  (resets the scene on import)
from bpy_extras.object_utils import world_to_camera_view

BLANK = "--blank" in argv
MODE = arg("--mode", "pad")
USED = "--used" in argv
NAME = arg("--name", "coupons")
random.seed(5)

# ---------- sizes (metres) ----------
W_, H_ = 0.104, 0.172          # one coupon, below the perforation
STUB = 0.030                   # the bound strip above it
R = 0.0065                     # the ticket's bitten corners
T = 0.0007                     # a sheet's thickness
SHEETS = 6
x0, x1 = -W_ / 2, W_ / 2
yp = H_ / 2                    # the perforation
y0, y1 = -H_ / 2, yp + STUB

FONTS = "C:/Windows/Fonts/"
def font(f):
    try: return bpy.data.fonts.load(FONTS + f)
    except Exception: return None
# Playfair's files here have overlapping outlines, which Blender fills as holes (B, R, H, b, p vanish): Libre Baskerville is clean
F_BOLD = font("LibreBaskerville-Bold.ttf"); F_ITAL = font("LibreBaskerville-Italic.ttf"); F_REG = font("LibreBaskerville-Regular.ttf"); F_BLACK = F_BOLD

INK = plain("ink", (0.030, 0.014, 0.016), 0.75)
INK_RED = plain("ink-red", (0.36, 0.030, 0.040), 0.75)
INK_CREAM = plain("ink-cream", (0.86, 0.78, 0.62), 0.8)
BRASS = plain("brass", (0.80, 0.58, 0.24), 0.32, 1.0)

def frame_of(cx, cy, ang):
    u = Vector((math.cos(ang), math.sin(ang), 0)); v = Vector((-math.sin(ang), math.cos(ang), 0))
    return Vector((cx, cy, 0)), u, v

def text(body, size, O, u, v, z, lx, ly, f, m, spacing=1.0, align="CENTER"):
    cu = bpy.data.curves.new("t", "FONT"); cu.body = body; cu.size = size; cu.align_x = align; cu.align_y = "CENTER"
    if f: cu.font = f
    cu.space_character = spacing
    ob = bpy.data.objects.new("t", cu); col.objects.link(ob)
    p = O + u * lx + v * ly; ob.location = (p.x, p.y, z + 0.00006)
    ob.rotation_euler = (0, 0, math.atan2(u.y, u.x)); cu.materials.append(m)
    return ob

def arc(cx, cy, r, a0, a1, n=8):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def ticket(xa, ya, xb, yb, r, bite_y=None, bite=0.0028):
    """A rectangle with bitten corners and, at bite_y, a half-round bite in each side (where it tears)."""
    pts = arc(xb, ya, r, 180, 90)
    if bite_y is not None: pts += arc(xb, bite_y, bite, 270, 90, 10)
    pts += arc(xb, yb, r, 270, 180) + arc(xa, yb, r, 360, 270)
    if bite_y is not None: pts += arc(xa, bite_y, bite, 90, -90, 10)
    pts += arc(xa, ya, r, 90, 0)
    return pts

def torn_edge(xa, xb, y, pitch=0.0030, seed=0):
    """Left to right along a torn perforation: little half holes and ragged bridges."""
    rnd = random.Random(seed); pts = []
    n = int((xb - xa) / pitch)
    for i in range(n + 1):
        x = xa + (xb - xa) * i / n
        pts.append((x - pitch * 0.22, y + rnd.uniform(0.0001, 0.0006)))
        pts.append((x, y - 0.0006 + rnd.uniform(-0.0001, 0.0001)))
        pts.append((x + pitch * 0.22, y + rnd.uniform(0.0001, 0.0006)))
    return pts

def perforation(y, r=0.00055, pitch=0.0030):
    n = int((W_ - 0.012) / pitch)
    return [circle(x0 + 0.006 + (W_ - 0.012) * i / n, y, r, 8) for i in range(n + 1)]

SHEET_COLOURS = [(0.83, 0.74, 0.58), (0.80, 0.70, 0.55), (0.84, 0.76, 0.61), (0.79, 0.69, 0.53), (0.83, 0.74, 0.58), (0.81, 0.72, 0.57)]

FACE = []
def coupon_face(O, u, v, z, n, lines, seal=True, with_words=True):
    """What is printed and stuck on one coupon: frame, seal, banner, words. z is the sheet's top."""
    before = set(bpy.data.objects)
    red = paper_mat("red", RED); blush = paper_mat("blush", BLUSH); cream = paper_mat("cream2", (0.88, 0.80, 0.64))
    # a red frame, a sheet of its own stuck on top
    inset = 0.0065
    outer = ticket(x0 + inset, y0 + inset, x1 - inset, yp - inset, 0.0050)
    inner = ticket(x0 + inset + 0.0030, y0 + inset + 0.0030, x1 - inset - 0.0030, yp - inset - 0.0030, 0.0042)
    paper("frame", [outer, inner], O + Z * (z + 0.0011), u, v, red, thick=0.0005, jit=0.00005)
    # the seal: a scalloped rosette, a cream disc, a red heart
    sy = yp - 0.034
    if seal:
      paper("seal", [scallop(0, sy, 0.0165, 9, 140)], O + Z * (z + 0.0022), u, v, red, thick=0.0005, jit=0.00004)
      paper("seal2", [circle(0, sy, 0.0112, 56)], O + Z * (z + 0.0032), u, v, cream, thick=0.0005, jit=0.00004)
      paper("seal3", [heart(0, sy - 0.0048, 0.0062, 56)], O + Z * (z + 0.0042), u, v, red, thick=0.0005, jit=0.00003)
    # two ribbon tails under the seal
    for sx in ((-1, 1) if seal else ()):
        tail = [(sx * 0.0015, sy - 0.010), (sx * 0.0105, sy - 0.012), (sx * 0.0135, sy - 0.034), (sx * 0.0085, sy - 0.0295), (sx * 0.0040, sy - 0.035)]
        if sx > 0: tail = tail[::-1]
        paper("tail", [tail], O + Z * (z + 0.0014), u, v, blush, thick=0.0005, jit=0.00004)
    # the banner the headline sits on
    by = -0.004
    bw, bh = 0.040, 0.0085
    ban = [(-bw - 0.007, by - bh), (bw + 0.007, by - bh), (bw + 0.0025, by), (bw + 0.007, by + bh), (-bw - 0.007, by + bh), (-bw - 0.0025, by)]
    paper("banner", [ban], O + Z * (z + 0.0018), u, v, blush, thick=0.0005, jit=0.00005)
    # a thin rule above the small print
    paper("rule", [rect(-0.030, -0.0502, 0.030, -0.0496)], O + Z * (z + 0.0009), u, v, red, thick=0.0003, jit=0)
    # little hearts in the corners of the frame
    for hx, hy, s, a in [(-0.034, 0.066, 0.0030, 0.3), (0.035, 0.064, 0.0026, -0.25), (-0.035, -0.070, 0.0026, -0.2), (0.034, -0.071, 0.0030, 0.25)]:
        paper("h", [heart(hx, hy, s, 36, a)], O + Z * (z + 0.0016), u, v, red, thick=0.0004, jit=0.00003)
    zb = z + 0.0018
    if with_words:
        text("THIS COUPON IS GOOD FOR", 0.0040, O, u, v, zb, 0, by, F_BOLD, INK, 1.12)
        text(lines[0], 0.0118, O, u, v, z, 0, -0.0225, F_BLACK, INK, 0.98)
        text(lines[1], 0.0050, O, u, v, z, 0, -0.0385, F_ITAL, INK_RED, 1.0)
        for i, t in enumerate(lines[2:5]):
            text(t, 0.0031, O, u, v, z, 0, -0.0565 - i * 0.0050, F_ITAL, INK, 1.0)
    if with_words:
        text("No. %d of 5" % n, 0.0030, O, u, v, z, 0, y0 + 0.0125, F_REG, INK_RED, 1.15)
        text("tear here to redeem", 0.0024, O, u, v, z, 0, yp - 0.0042, F_ITAL, INK_RED, 1.25)
    made = [o for o in bpy.data.objects if o not in before]; FACE.extend(made)
    return made

# ---------- the desk ----------
bpy.ops.mesh.primitive_plane_add(size=3, location=(0, 0, 0))
desk = bpy.context.active_object; wm = wood_mat(); desk.data.materials.append(wm)
for nd in wm.node_tree.nodes:   # a darker desk: walnut, so the paper is the brightest thing in the frame
    if nd.type == "VALTORGB":
        for e in nd.color_ramp.elements: e.color = (e.color[0] * 0.42, e.color[1] * 0.40, e.color[2] * 0.40, 1)

# ---------- the pad ----------
PAD = frame_of(0.002, 0.010, math.radians(-2.2))
O, u, v = PAD
def stub_outline(seed):
    return [(x0, yp)] + torn_edge(x0, x1, yp, seed=seed) + [(x1, yp)] + arc(x1, y1, R, 270, 180) + arc(x0, y1, R, 360, 270)
def body_outline(seed):
    return arc(x1, y0, R, 180, 90) + [(x1, yp)] + torn_edge(x0, x1, yp, seed=seed)[::-1] + [(x0, yp)] + arc(x0, y0, R, 90, 0)
top_z = 0
TOP = []          # the top coupon's own sheet (below the perforation), for --mode coupon
if MODE == "last":
    # a grey board the size of a sheet, and what the torn coupons left under the cover
    board = paper("board", [ticket(x0, y0, x1, y1, R)], O + Z * 0.0014, u, v, paper_mat("board", (0.17, 0.145, 0.12), 1.6), thick=0.0014, jit=0.00004, rim=False)
    top_z = 0.0014
    for i in range(SHEETS):
        zz = 0.0014 + T * (i + 1) + 0.00012 * i
        paper("stub%d" % i, [stub_outline(20 + i)], O + u * random.uniform(-0.0006, 0.0006) + Z * zz, u, v, paper_mat("sheet%d" % i, SHEET_COLOURS[i % len(SHEET_COLOURS)]), thick=T, jit=0.00003)
    cover_z = 0.0014 + T * SHEETS + 0.0012
else:
    for i in range(SHEETS):
        top_z = T * (i + 1) + 0.00012 * i
        j = SHEETS - 1 - i
        dx, dy, da = (random.uniform(-0.0009, 0.0009) * (j > 0), random.uniform(-0.0012, 0.0004) * (j > 0), random.uniform(-0.006, 0.006) * (j > 0))
        Oi = O + u * dx + v * dy
        ui = Vector((math.cos(da), math.sin(da), 0)); ui = u * ui.x + v * ui.y; vi = Vector((-ui.y, ui.x, 0))
        m = paper_mat("sheet%d" % i, SHEET_COLOURS[i % len(SHEET_COLOURS)])
        if i == SHEETS - 1 and MODE == "coupon":
            paper("stubtop", [stub_outline(3)], Oi + Z * top_z, ui, vi, m, thick=T, jit=0.00003)
            TOP.append(paper("body", [body_outline(3)], Oi + Z * top_z, ui, vi, m, thick=T, jit=0.00003))
        else:
            paper("sheet%d" % i, [ticket(x0, y0, x1, y1, R, yp)] + perforation(yp), Oi + Z * top_z, ui, vi, m, thick=T, jit=0.00005)
    cover_z = top_z + 0.0009

# the cover strip folded over the top, stapled
cov = paper("cover", [ticket(x0 - 0.0012, yp + 0.0045, x1 + 0.0012, y1 + 0.0012, R)], O + Z * cover_z, u, v, paper_mat("red", RED), thick=0.0009, jit=0.00005)
if not BLANK:
    text("COUPON BOOK", 0.0086, O, u, v, cover_z, 0, yp + STUB * 0.54, F_BLACK, INK_CREAM, 1.16)
    text("property of Emma", 0.0037, O, u, v, cover_z, 0, yp + STUB * 0.27, F_ITAL, INK_CREAM, 1.1)
for sx in (-0.030, 0.030):
    p = O + u * sx + v * (yp + STUB * 0.885)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.00038, depth=0.0090, location=(p.x, p.y, cover_z + 0.0003), rotation=(math.pi / 2, 0, math.atan2(u.y, u.x) + math.pi / 2))
    st = bpy.context.active_object; st.data.materials.append(BRASS); bpy.ops.object.shade_smooth()

WORDS = arg("--words", "One back rub|no questions asked*|*Valid for ninety seconds. Sighing voids|this coupon. Cannot be combined with|being right. Jake's decision is final.").split("|")
if MODE != "last":
    TOP += coupon_face(O, u, v, top_z, 1, WORDS, with_words=not BLANK)

if USED:
    # ---------- a coupon already used, lying by the pad ----------
    USEDF = frame_of(0.066, -0.150, math.radians(-24))
    Ou, uu, vu = USEDF
    um = paper_mat("used", (0.82, 0.73, 0.57))
    used_outline = arc(x1, y0, R, 180, 90) + [(x1, yp)] + torn_edge(x0, x1, yp, seed=9)[::-1] + [(x0, yp)] + arc(x0, y0, R, 90, 0)
    paper("used", [used_outline], Ou + Z * T, uu, vu, um, thick=T, jit=0.00004)
    coupon_face(Ou, uu, vu, T, 0, ["Control of the remote", "for one whole evening*", "*Excludes finals, premieres and anything", "Jake was already watching. Remote must", "be returned. No, you can't keep it."], seal=False, with_words=True)
    # stamped: REDEEMED
    st = text("REDEEMED", 0.0105, Ou, uu, vu, T, 0.0, yp - 0.036, F_BOLD, INK_RED, 1.12)
    st.rotation_euler[2] += math.radians(9)
    # the stamp's box, two thin inked lines
    for k, (hw, hh) in enumerate([(0.0400, 0.0098), (0.0385, 0.0083)]):
        a = math.radians(9); c0 = Ou + vu * (yp - 0.036); ub = uu * math.cos(a) + vu * math.sin(a); vb = Vector((-ub.y, ub.x, 0))
        for (ax, ay, bx, by_) in [(-hw, -hh, hw, -hh + 0.0005), (-hw, hh - 0.0005, hw, hh), (-hw, -hh, -hw + 0.0005, hh), (hw - 0.0005, -hh, hw, hh)]:
            bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0)); q = bpy.context.active_object
            p = c0 + ub * ((ax + bx) / 2) + vb * ((ay + by_) / 2); q.location = (p.x, p.y, T + 0.00005); q.scale = (bx - ax, by_ - ay, 1); q.rotation_euler = (0, 0, math.atan2(ub.y, ub.x)); q.data.materials.append(INK_RED)


# a few paper hearts left over from the cutting
for hx, hy, s, a, c in [(-0.068, -0.108, 0.0075, 0.5, RED), (-0.052, -0.128, 0.0048, -0.4, BLUSH), (0.070, 0.118, 0.0058, 0.9, BLUSH), (-0.072, 0.070, 0.0040, -0.2, RED)]:
    paper("loose", [heart(hx, hy, s, 44, a)], (0, 0, 0.0005), X, Y, paper_mat("red", RED) if c == RED else paper_mat("blush", BLUSH), thick=0.0005, jit=0.00004)

if "--wide" in argv:
    # the rest of the desk, for a wide screen: more hearts, the strips they were cut from, and the pencil
    for hx, hy, s, a, c in [(-0.150, 0.060, 0.0085, 0.3, RED), (-0.178, 0.022, 0.0050, -0.6, BLUSH), (-0.128, -0.052, 0.0056, 0.9, RED), (-0.196, -0.086, 0.0078, -0.2, BLUSH), (0.120, -0.060, 0.0066, 0.4, RED), (0.206, 0.040, 0.0060, -0.5, RED), (0.150, 0.104, 0.0044, 0.2, BLUSH), (0.214, -0.102, 0.0050, 0.8, BLUSH)]:
        paper("loose", [heart(hx, hy, s, 44, a)], (0, 0, 0.0005), X, Y, paper_mat("red", RED) if c == RED else paper_mat("blush", BLUSH), thick=0.0005, jit=0.00004)
    PO = Vector((0.158, 0.004, 0.0040)); pa = math.radians(68); pd = Vector((math.cos(pa), math.sin(pa), 0))
    def barrel(name, r0, r1, a, b, m, n=6, smooth=False):
        bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r0, radius2=r1, depth=b - a, location=PO + pd * ((a + b) / 2), rotation=(math.pi / 2, 0, pa + math.pi / 2))
        ob = bpy.context.active_object; ob.name = name; ob.data.materials.append(m)
        if smooth: bpy.ops.object.shade_smooth()
        bv = ob.modifiers.new("bv", "BEVEL"); bv.width = 0.0003; bv.segments = 2
        return ob
    # radius1 is the end nearest the rubber
    barrel("pencil", 0.0038, 0.0038, -0.075, 0.062, plain("pencil", (0.30, 0.018, 0.026), 0.32))
    barrel("wood", 0.0037, 0.0008, 0.062, 0.078, plain("bare", (0.62, 0.40, 0.22), 0.7), 24, True)
    barrel("lead", 0.0009, 0.0002, 0.0775, 0.0815, plain("lead", (0.05, 0.03, 0.03), 0.4), 16, True)
    barrel("ferrule", 0.0039, 0.0039, -0.086, -0.075, BRASS, 32, True)
    barrel("rubber", 0.0036, 0.0036, -0.096, -0.086, plain("rubber", (0.70, 0.30, 0.28), 0.85), 32, True)

# ---------- light and camera ----------
wbg.inputs[0].default_value = (0.010, 0.012, 0.020, 1); wbg.inputs[1].default_value = 0.35
area("key", (-0.30, 0.30, 0.21), (0.0, 0.01, 0.0), 0.07, float(arg("--key", "7")), (1.0, 0.80, 0.58))
area("fill", (0.40, -0.45, 0.35), (0, 0, 0), 0.7, float(arg("--fill", "0.9")), (0.60, 0.70, 1.0))
cam = camera((0.012, -0.150, 0.560), (0.004, -0.002, 0.0), float(arg("--lens", "72")), 0.580, float(arg("--fstop", "8")))

# ---------- render ----------
sc.render.engine = "CYCLES"
sc.render.resolution_x = int(arg("--w", "723")); sc.render.resolution_y = int(arg("--h", "1286"))
sc.render.resolution_percentage = 50 if PREVIEW else 100
cy = sc.cycles
cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03 if PREVIEW else 0.008
cy.use_denoising = True
try: cy.denoiser = arg("--denoiser", "OPENIMAGEDENOISE")
except Exception: pass
cy.max_bounces = 8; cy.diffuse_bounces = 4; cy.glossy_bounces = 4
cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 6.0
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
vw.view_transform = "Filmic"; vw.look = "High Contrast"; vw.exposure = float(arg("--exposure", "0.0")); vw.gamma = 1.0
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGB"; sc.render.image_settings.color_depth = "8"

sc.use_nodes = True
NT = sc.node_tree; NT.nodes.clear()
rl = NT.nodes.new("CompositorNodeRLayers")
el = NT.nodes.new("CompositorNodeEllipseMask"); el.width = 1.15; el.height = 1.05
bl = NT.nodes.new("CompositorNodeBlur"); bl.filter_type = "FAST_GAUSS"; bl.use_relative = True; bl.factor_x = 30; bl.factor_y = 30
vr = NT.nodes.new("CompositorNodeMapRange"); vr.inputs["To Min"].default_value = 0.30; vr.inputs["To Max"].default_value = 1.0
mx = NT.nodes.new("CompositorNodeMixRGB"); mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0
co = NT.nodes.new("CompositorNodeComposite")
NT.links.new(el.outputs["Mask"], bl.inputs["Image"]); NT.links.new(bl.outputs["Image"], vr.inputs["Value"])
NT.links.new(rl.outputs["Image"], mx.inputs[1]); NT.links.new(vr.outputs["Value"], mx.inputs[2]); NT.links.new(mx.outputs["Image"], co.inputs["Image"])

if MODE == "coupon":
    # only the torn coupon is seen; everything else still lights and shades it
    sc.render.film_transparent = True; sc.render.image_settings.color_mode = "RGBA"
    keep = set(TOP)
    for ob in bpy.data.objects:
        if ob.type in ("MESH", "FONT") and ob not in keep: ob.visible_camera = False
    NT.links.new(rl.outputs["Alpha"], NT.nodes.new("CompositorNodeSetAlpha").inputs["Alpha"])
    sa = next(n for n in NT.nodes if n.type == "SETALPHA"); sa.mode = "REPLACE_ALPHA"
    NT.links.new(mx.outputs["Image"], sa.inputs["Image"]); NT.links.new(sa.outputs["Image"], co.inputs["Image"])
os.makedirs(OUT, exist_ok=True)
sc.render.filepath = os.path.join(OUT, NAME + ".png")
t0 = time.time()
bpy.ops.render.render(write_still=True)
print("Saved", sc.render.filepath, "seconds", round(time.time() - t0, 1))

bpy.context.view_layer.update()
def frac(lx, ly, z=top_z):
    p = O + u * lx + v * ly
    c = world_to_camera_view(sc, cam, Vector((p.x, p.y, z)))
    return [round(c.x, 5), round(1 - c.y, 5)]
# The page lays every word on by these: a quad's corners run clockwise from the top left; "rows" are where each
# line's middle sits down the quad, 0 at its top edge and 1 at its bottom edge.
ctop = y1 + 0.0012; cbot = yp + 0.0045
anch = {
    "coupon": [frac(x0, yp), frac(x1, yp), frac(x1, y0), frac(x0, y0)],
    "couponRows": {"tear": round((yp - (yp - 0.0042)) / H_, 4), "banner": round((yp + 0.004) / H_, 4), "headline": round((yp + 0.0225) / H_, 4), "sub": round((yp + 0.0385) / H_, 4),
                   "small": [round((yp + 0.0565 + i * 0.0050) / H_, 4) for i in range(3)], "number": round((yp - (y0 + 0.0125)) / H_, 4), "stamp": round((yp + 0.030) / H_, 4),
                   "textWidth": 0.74, "bannerWidth": 0.70},
    "cover": [frac(x0 - 0.0012, ctop, cover_z), frac(x1 + 0.0012, ctop, cover_z), frac(x1 + 0.0012, cbot, cover_z), frac(x0 - 0.0012, cbot, cover_z)],
    "coverRows": {"title": round((ctop - (yp + STUB * 0.54)) / (ctop - cbot), 4), "owner": round((ctop - (yp + STUB * 0.27)) / (ctop - cbot), 4)},
    "tear": [frac(x0, yp), frac(x1, yp)],
}
with open(os.path.join(OUT, NAME + ".json"), "w") as fh: json.dump(anch, fh)
