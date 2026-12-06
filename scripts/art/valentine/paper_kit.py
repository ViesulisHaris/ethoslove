"""Paper-cut kit for the Valentine gifts: matte paper material, cut sheets with a pale core, shapes, lights, camera. Units are metres."""
import bpy, bmesh, math, random, sys, os, time
from mathutils import Vector, noise

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
OUT = os.path.abspath(arg("--out", os.path.dirname(os.path.abspath(__file__))))

PREVIEW = "--preview" in argv
SAMPLES = int(arg("--samples", "64" if PREVIEW else "320"))
random.seed(11)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = sc.collection
X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))

# ---------- materials ----------
def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links
def bsdf(nodes):
    return next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
def setp(node, **kw):
    for k, v in kw.items():
        key = k.replace("_", " ")
        if key in node.inputs: node.inputs[key].default_value = v

_papers = {}
def paper_mat(name, rgb, grain=1.0):
    """Matte paper: fibre bump, faint mottling, a little sheen. No gloss."""
    if name in _papers: return _papers[name]
    m, N, L = mat(name)
    b = bsdf(N)
    setp(b, Roughness=0.88, Sheen_Weight=0.04, Sheen_Roughness=0.6, Specular_IOR_Level=0.25)
    tc = N.new("ShaderNodeTexCoord")
    mot = N.new("ShaderNodeTexNoise"); mot.inputs["Scale"].default_value = 55; mot.inputs["Detail"].default_value = 3
    fib = N.new("ShaderNodeTexNoise"); fib.inputs["Scale"].default_value = 1000; fib.inputs["Detail"].default_value = 5; fib.inputs["Roughness"].default_value = 0.7
    mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.0, 0.22, 0.22)  # fibres run one way
    L.new(tc.outputs["Object"], mp.inputs["Vector"]); L.new(mp.outputs["Vector"], fib.inputs["Vector"]); L.new(tc.outputs["Object"], mot.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    lo = [c * 0.86 for c in rgb]; hi = [min(1, c * 1.08) for c in rgb]
    ramp.color_ramp.elements[0].position = 0.3; ramp.color_ramp.elements[0].color = (*lo, 1)
    ramp.color_ramp.elements[1].position = 0.7; ramp.color_ramp.elements[1].color = (*hi, 1)
    L.new(mot.outputs["Fac"], ramp.inputs["Fac"])
    mix = N.new("ShaderNodeMixRGB"); mix.blend_type = "MULTIPLY"; mix.inputs[0].default_value = 0.42 * grain
    L.new(ramp.outputs["Color"], mix.inputs[1]); L.new(fib.outputs["Fac"], mix.inputs[2])
    L.new(mix.outputs["Color"], b.inputs["Base Color"])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.75 * grain; bump.inputs["Distance"].default_value = 0.0004
    add = N.new("ShaderNodeMath"); add.operation = "ADD"
    mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 2.5
    L.new(mot.outputs["Fac"], mul.inputs[0]); L.new(mul.outputs[0], add.inputs[0]); L.new(fib.outputs["Fac"], add.inputs[1])
    L.new(add.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    _papers[name] = m
    return m

CREAM = (0.83, 0.74, 0.58)
BLUSH = (0.80, 0.47, 0.43)
ROSE = (0.55, 0.22, 0.22)
RED = (0.40, 0.030, 0.040)
DARK = (0.040, 0.018, 0.030)
CORE = (0.88, 0.84, 0.76)   # the pale core you see on a cut edge
def P(c): return paper_mat({CREAM: "cream", BLUSH: "blush", ROSE: "rose", RED: "red", DARK: "dark", CORE: "core"}[c], c)

def plain(name, rgb, rough=0.6, metal=0.0):
    m, N, L = mat(name); b = bsdf(N)
    setp(b, Base_Color=(*rgb, 1), Roughness=rough, Metallic=metal)
    return m

def wood_mat():
    m, N, L = mat("wood"); b = bsdf(N)
    tc = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.2, 16.0, 1.0); mp.inputs["Rotation"].default_value = (0, 0, 0.12)
    n1 = N.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 9; n1.inputs["Detail"].default_value = 8; n1.inputs["Roughness"].default_value = 0.62; n1.inputs["Distortion"].default_value = 1.4
    n2 = N.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 420; n2.inputs["Detail"].default_value = 3
    L.new(tc.outputs["Object"], mp.inputs["Vector"]); L.new(mp.outputs["Vector"], n1.inputs["Vector"]); L.new(mp.outputs["Vector"], n2.inputs["Vector"])
    r = N.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = 0.32; r.color_ramp.elements[0].color = (0.085, 0.040, 0.018, 1)
    r.color_ramp.elements[1].position = 0.72; r.color_ramp.elements[1].color = (0.26, 0.14, 0.065, 1)
    L.new(n1.outputs["Fac"], r.inputs["Fac"]); L.new(r.outputs["Color"], b.inputs["Base Color"])
    rr = N.new("ShaderNodeMapRange"); rr.inputs["To Min"].default_value = 0.42; rr.inputs["To Max"].default_value = 0.68
    L.new(n1.outputs["Fac"], rr.inputs["Value"]); L.new(rr.outputs["Result"], b.inputs["Roughness"])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.18; bump.inputs["Distance"].default_value = 0.0006
    add = N.new("ShaderNodeMath"); add.operation = "ADD"
    L.new(n1.outputs["Fac"], add.inputs[0]); L.new(n2.outputs["Fac"], add.inputs[1]); L.new(add.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m

# ---------- paper geometry ----------
def wobble(loop, amp, step=0.0012, seed=0.0):
    """Resample an outline and push it about a little, the way scissors wander."""
    out = []
    n = len(loop)
    for i in range(n):
        a = Vector(loop[i]); b = Vector(loop[(i + 1) % n])
        d = b - a; ln = d.length
        if ln < 1e-9: continue
        k = max(1, int(ln / step))
        nrm = Vector((-d.y, d.x)) / ln
        for j in range(k):
            p = a + d * (j / k)
            w = noise.noise(Vector((p.x * 260 + seed, p.y * 260, seed * 1.7))) * amp
            w += noise.noise(Vector((p.x * 60, p.y * 60 + seed, 3.1))) * amp * 2.2
            out.append(p + nrm * w)
    return out

_n = [0]
def paper(name, loops, O, u, v, m, thick=0.0007, jit=0.00022, rim=True):
    """A cut sheet: outline(s) in the (u, v) plane at O, filled, given thickness and a pale cut edge."""
    _n[0] += 1
    O, u, v = Vector(O), Vector(u).normalized(), Vector(v).normalized()
    bm = bmesh.new()
    for li, loop in enumerate(loops):
        pts = wobble(loop, jit, seed=_n[0] * 3.3 + li) if jit else [Vector(p) for p in loop]
        vs = [bm.verts.new(O + u * p[0] + v * p[1]) for p in pts]
        for i in range(len(vs)): bm.edges.new((vs[i], vs[(i + 1) % len(vs)]))
    bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=bm.edges[:])
    bm.faces.ensure_lookup_table()
    want = u.cross(v)
    bm.normal_update()
    for f in bm.faces:
        if f.normal.dot(want) < 0: f.normal_flip()
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); col.objects.link(ob)
    me.materials.append(m); me.materials.append(P(CORE) if rim else m)
    s = ob.modifiers.new("thick", "SOLIDIFY"); s.thickness = thick; s.offset = -1; s.material_offset_rim = 1
    return ob

def circle(cx, cy, r, n=48):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
def heart(cx, cy, s, n=64, rot=0.0):
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        x = s * math.sin(t) ** 3
        y = s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16 + s * 0.35
        pts.append((cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot)))
    return pts
def half_heart(s, n=40):
    pts = []
    for i in range(n + 1):
        t = math.pi * i / n
        pts.append((s * math.sin(t) ** 3, s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16 + s * 0.35))
    return pts
def scallop(cx, cy, r, k=8, n=120):
    return [(cx + r * (0.9 + 0.13 * abs(math.sin(k * math.pi * i / n))) * math.cos(2 * math.pi * i / n),
             cy + r * (0.9 + 0.13 * abs(math.sin(k * math.pi * i / n))) * math.sin(2 * math.pi * i / n)) for i in range(n)]
def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def hill(f, x0, x1, bottom, n=90):
    top = [(x1 + (x0 - x1) * i / n, f(x1 + (x0 - x1) * i / n)) for i in range(n + 1)]
    return [(x0, bottom), (x1, bottom)] + top
def cloud(cx, cy, blobs, n=70):
    """Upper edge of a row of circles over a flat base."""
    x0 = min(bx - r for bx, by, r in blobs); x1 = max(bx + r for bx, by, r in blobs)
    top = []
    for i in range(n + 1):
        x = x1 + (x0 - x1) * i / n
        y = 0.0
        for bx, by, r in blobs:
            if abs(x - bx) < r: y = max(y, by + math.sqrt(r * r - (x - bx) ** 2))
        top.append((cx + x, cy + y))
    return [(cx + x0, cy), (cx + x1, cy)] + top

def area(name, loc, target, size, power, color, size_y=None, hide=True):
    L = bpy.data.lights.new(name, "AREA"); L.energy = power; L.color = color; L.size = size
    if size_y: L.shape = "RECTANGLE"; L.size_y = size_y
    ob = bpy.data.objects.new(name, L); col.objects.link(ob); ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if hide: ob.visible_camera = False
    return ob

def camera(loc, target, lens, focus, fstop):
    cd = bpy.data.cameras.new("cam"); cd.lens = lens; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 36
    cd.dof.use_dof = True; cd.dof.focus_distance = focus; cd.dof.aperture_fstop = fstop; cd.dof.aperture_blades = 9
    cd.clip_start = 0.01; cd.clip_end = 50
    ob = bpy.data.objects.new("cam", cd); col.objects.link(ob); ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    sc.camera = ob
    return ob

world = bpy.data.worlds.new("w"); world.use_nodes = True; sc.world = world
wbg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
