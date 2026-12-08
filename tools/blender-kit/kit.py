# Ash Bridge prop kit: one GLB with a root empty per model. Blender: X = width, Y = depth (front is -Y), Z = up; origin = floor centre.
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix
random.seed(11)
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, 'tex') + '/'
OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.join(HERE, 'kit.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)

MATS = {}
def mat(name, color=(0.8, 0.8, 0.8), rough=0.6, metal=0.0, tex=None, emit=None, es=1.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(TEX + tex + '.png'); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    MATS[name] = m; return m
# shared materials (names ending _tint take the prop's colour in the game)
M = dict(
  wood=dict(tex='wood_dark', rough=0.45), woodl=dict(tex='wood_light', rough=0.7), leather_tint=dict(tex='leather', rough=0.42), fabric_tint=dict(tex='fabric', rough=0.85),
  felt=dict(tex='felt', rough=0.95), metal_paint_tint=dict(tex='metal_paint', rough=0.55, metal=0.3), rust_tint=dict(tex='rust', rough=0.6, metal=0.4), marble=dict(tex='marble', rough=0.18),
  dark=dict(color=(0.03, 0.03, 0.035), rough=0.45), metal=dict(color=(0.62, 0.63, 0.66), rough=0.28, metal=1.0), brass=dict(color=(0.78, 0.56, 0.24), rough=0.3, metal=1.0),
  screen=dict(color=(0.01, 0.02, 0.03), rough=0.1, emit=(0.07, 0.16, 0.24), es=2.0), paper=dict(color=(0.9, 0.88, 0.82), rough=0.9), ceramic=dict(color=(0.92, 0.9, 0.86), rough=0.2),
  glass=dict(color=(0.02, 0.03, 0.04), rough=0.04, metal=0.4), rubber=dict(color=(0.02, 0.02, 0.02), rough=0.9), headlight=dict(color=(1, 0.95, 0.8), emit=(1, 0.92, 0.75), es=4.0),
  taillight=dict(color=(0.6, 0.02, 0.02), emit=(1, 0.05, 0.03), es=3.0), paint_tint=dict(color=(0.7, 0.7, 0.72), rough=0.28, metal=0.55), cabinet_tint=dict(color=(0.86, 0.84, 0.79), rough=0.5),
  enamel=dict(color=(0.9, 0.9, 0.88), rough=0.22, metal=0.1), sheet=dict(color=(0.88, 0.86, 0.82), rough=0.9), blanket_tint=dict(tex='fabric', rough=0.9), leaf=dict(color=(0.1, 0.28, 0.09), rough=0.6),
  terracotta=dict(color=(0.42, 0.2, 0.12), rough=0.8), cash=dict(color=(0.42, 0.52, 0.38), rough=0.9), soil=dict(color=(0.06, 0.04, 0.03), rough=1.0),
  painting_a=dict(tex='painting_a', rough=0.7), painting_b=dict(tex='painting_b', rough=0.7), sconce_glow=dict(color=(1, 0.85, 0.6), emit=(1, 0.78, 0.5), es=3.0), ceiling_glow=dict(color=(1, 0.95, 0.85), emit=(1, 0.93, 0.8), es=2.5),
  chip_r=dict(color=(0.6, 0.05, 0.05), rough=0.4), chip_b=dict(color=(0.05, 0.1, 0.5), rough=0.4), chip_w=dict(color=(0.9, 0.9, 0.88), rough=0.4), lampshade=dict(color=(0.04, 0.3, 0.12), rough=0.15, emit=(0.05, 0.35, 0.12), es=1.5),
  **{f'book{i}': dict(color=c, rough=0.7) for i, c in enumerate([(0.42, 0.08, 0.08), (0.08, 0.2, 0.36), (0.2, 0.28, 0.08), (0.5, 0.42, 0.2), (0.2, 0.14, 0.28), (0.66, 0.58, 0.44), (0.08, 0.08, 0.09), (0.36, 0.22, 0.1)])})
BEV = dict(wood=0.006, woodl=0.004, leather_tint=0.035, fabric_tint=0.03, metal_paint_tint=0.01, rust_tint=0.006, marble=0.01, paint_tint=0.03, cabinet_tint=0.004, enamel=0.03, sheet=0.04, blanket_tint=0.02, dark=0.004)
DENS = dict(painting_a=1.0, painting_b=1.0, fabric_tint=2.5, leather_tint=1.5, felt=1.2, blanket_tint=2.0, books=1.0)

class Model:
    def __init__(s, name): s.name = name; s.parts = {}
    def bm(s, m): return s.parts.setdefault(m, bmesh.new())
    def finish(s):
        root = bpy.data.objects.new(s.name, None); bpy.context.scene.collection.objects.link(root)
        for m, bm in s.parts.items():
            uv = bm.loops.layers.uv.new(); d = DENS.get(m, 1.0)
            for f in bm.faces:   # box-mapped UVs at a steady density, so textures tile evenly at any size
                n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
                for l in f.loops:
                    co = l.vert.co; u, v = [(co.y, co.z), (co.x, co.z), (co.x, co.y)][ax]; l[uv].uv = (u * d, v * d)
            me = bpy.data.meshes.new(s.name + '_' + m); bm.to_mesh(me); bm.free()
            me.materials.append(mat(m, **M[m])); ob = bpy.data.objects.new(s.name + '_' + m, me); bpy.context.scene.collection.objects.link(ob); ob.parent = root
            for p in me.polygons: p.use_smooth = True
            bw = BEV.get(m, 0.003)
            if bw: b = ob.modifiers.new('bevel', 'BEVEL'); b.width = bw; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40); b.harden_normals = True
        return root
def T(c, r=(0, 0, 0), sc=(1, 1, 1)):
    return Matrix.Translation(Vector(c)) @ Matrix.Rotation(r[2], 4, 'Z') @ Matrix.Rotation(r[1], 4, 'Y') @ Matrix.Rotation(r[0], 4, 'X') @ Matrix.Diagonal((*sc, 1))
def B(md, m, size, c, r=(0, 0, 0)): bmesh.ops.create_cube(md.bm(m), size=1.0, matrix=T(c, r, size))
def CY(md, m, rad, h, c, r=(0, 0, 0), seg=20, rad2=None, sc=(1, 1)):
    bmesh.ops.create_cone(md.bm(m), cap_ends=True, cap_tris=False, segments=seg, radius1=rad, radius2=rad if rad2 is None else rad2, depth=h, matrix=T(c, r, (sc[0], sc[1], 1)))
def SP(md, m, rad, c, sc=(1, 1, 1), r=(0, 0, 0), seg=14): bmesh.ops.create_uvsphere(md.bm(m), u_segments=seg, v_segments=max(6, seg // 2), radius=rad, matrix=T(c, r, sc))
def PROFILE(md, m, pts, width, y0=0.0):   # a side silhouette (x, z) pushed out across y
    bm = md.bm(m); vs = [bm.verts.new((x, y0 - width / 2, z)) for x, z in pts]; f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f]); nv = [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=nv, vec=(0, width, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
X = math.pi / 2

# ---------------- office
md = Model('desk')
B(md, 'wood', (1.6, 0.8, 0.04), (0, 0, 0.73)); B(md, 'wood', (0.42, 0.74, 0.69), (0.57, 0, 0.345)); B(md, 'wood', (0.04, 0.74, 0.69), (-0.76, 0, 0.345)); B(md, 'wood', (1.48, 0.02, 0.42), (0, -0.34, 0.46))
for i, z in enumerate((0.58, 0.37, 0.15)): B(md, 'wood', (0.38, 0.02, 0.19), (0.57, 0.375, z)); B(md, 'brass', (0.12, 0.02, 0.015), (0.57, 0.392, z + 0.04))
B(md, 'dark', (0.22, 0.16, 0.012), (-0.1, -0.16, 0.756)); B(md, 'dark', (0.04, 0.03, 0.26), (-0.1, -0.18, 0.88)); B(md, 'dark', (0.58, 0.035, 0.35), (-0.1, -0.16, 1.03), (-0.05, 0, 0))
B(md, 'screen', (0.54, 0.004, 0.31), (-0.1, -0.141, 1.03), (-0.05, 0, 0)); B(md, 'dark', (0.44, 0.15, 0.022), (-0.1, 0.12, 0.761))
CY(md, 'brass', 0.07, 0.025, (0.58, -0.2, 0.762)); CY(md, 'brass', 0.01, 0.28, (0.58, -0.2, 0.9)); CY(md, 'lampshade', 0.075, 0.32, (0.58, -0.16, 1.05), (0, X, 0), seg=16)
B(md, 'paper', (0.22, 0.3, 0.025), (0.22, -0.02, 0.763), (0, 0, 0.12)); B(md, 'paper', (0.21, 0.29, 0.012), (0.25, 0.0, 0.782), (0, 0, -0.08))
CY(md, 'ceramic', 0.04, 0.095, (0.36, 0.2, 0.797)); md.finish()

md = Model('office_chair')
for k in range(5):
    a = k * 2 * math.pi / 5; B(md, 'dark', (0.3, 0.05, 0.035), (math.cos(a) * 0.15, math.sin(a) * 0.15, 0.085), (0, 0, a)); SP(md, 'rubber', 0.032, (math.cos(a) * 0.29, math.sin(a) * 0.29, 0.035))
CY(md, 'metal', 0.028, 0.32, (0, 0, 0.26)); B(md, 'fabric_tint', (0.5, 0.48, 0.09), (0, 0, 0.46)); B(md, 'dark', (0.36, 0.3, 0.04), (0, 0, 0.405))
B(md, 'fabric_tint', (0.46, 0.08, 0.56), (0, 0.25, 0.83), (-0.12, 0, 0)); B(md, 'dark', (0.04, 0.05, 0.36), (0, 0.27, 0.55), (-0.1, 0, 0))
for sx in (-1, 1): B(md, 'dark', (0.05, 0.28, 0.03), (sx * 0.27, 0.02, 0.66)); B(md, 'dark', (0.03, 0.03, 0.2), (sx * 0.27, 0.08, 0.56))
md.finish()

md = Model('filing_cabinet')
B(md, 'metal_paint_tint', (0.5, 0.64, 1.35), (0, 0, 0.675))
for i in range(4):
    z = 0.19 + i * 0.32; B(md, 'metal_paint_tint', (0.46, 0.02, 0.29), (0, -0.33, z)); B(md, 'metal', (0.14, 0.03, 0.022), (0, -0.35, z + 0.06)); B(md, 'brass', (0.08, 0.006, 0.035), (0, -0.342, z + 0.11))
md.finish()

md = Model('bookshelf')   # one 1.2 m bay; the game repeats it along long shelves
for sx in (-1, 1): B(md, 'wood', (0.03, 0.4, 2.0), (sx * 0.585, 0, 1.0))
B(md, 'wood', (1.2, 0.4, 0.04), (0, 0, 1.98)); B(md, 'wood', (1.14, 0.01, 1.96), (0, 0.195, 1.0)); B(md, 'wood', (1.14, 0.38, 0.07), (0, 0, 0.035))
for row in range(5):
    z0 = 0.07 + row * 0.385; B(md, 'wood', (1.14, 0.38, 0.025), (0, 0, z0 + 0.0125)) if row else None
    x = -0.55
    while x < 0.53:
        w = random.uniform(0.025, 0.055); h = random.uniform(0.2, 0.3); dpt = random.uniform(0.2, 0.27)
        if random.random() < 0.08: x += random.uniform(0.04, 0.12); continue
        lean = random.uniform(0.15, 0.3) if random.random() < 0.05 else 0
        B(md, f'book{random.randrange(8)}', (w, dpt, h), (x + w / 2, 0.06 - dpt / 2 + 0.12, z0 + 0.025 + h / 2), (0, lean, 0)); x += w + 0.003
md.finish()

# ---------------- living rooms
def sofa(name, seats):
    md = Model(name); W = 0.66 * seats + 0.32
    B(md, 'leather_tint', (W, 0.88, 0.28), (0, 0, 0.21))
    for sx in (-1, 1):
        for sy in (-1, 1): CY(md, 'wood', 0.028, 0.1, (sx * (W / 2 - 0.08), sy * 0.36, 0.05), seg=10)
        B(md, 'leather_tint', (0.16, 0.88, 0.3), (sx * (W / 2 - 0.08), 0, 0.5)); CY(md, 'leather_tint', 0.09, 0.88, (sx * (W / 2 - 0.08), 0, 0.66), (X, 0, 0), seg=18)
    for i in range(seats):
        x = (i - (seats - 1) / 2) * 0.66; B(md, 'leather_tint', (0.64, 0.66, 0.16), (x, -0.08, 0.43)); B(md, 'leather_tint', (0.62, 0.17, 0.36), (x, 0.17, 0.66), (-0.15, 0, 0))
    B(md, 'leather_tint', (W - 0.3, 0.2, 0.46), (0, 0.33, 0.58)); md.finish()
sofa('sofa', 3); sofa('armchair', 1)
md = Model('coffee_table')
B(md, 'wood', (1.2, 0.6, 0.045), (0, 0, 0.43)); B(md, 'wood', (1.08, 0.5, 0.025), (0, 0, 0.12))
for sx in (-1, 1):
    for sy in (-1, 1): CY(md, 'wood', 0.025, 0.41, (sx * 0.54, sy * 0.24, 0.205), seg=10, rad2=0.018)
md.finish()
md = Model('bed')   # length along Y, head at +Y
B(md, 'wood', (1.0, 2.0, 0.22), (0, 0, 0.2)); B(md, 'wood', (1.04, 0.06, 0.75), (0, 1.0, 0.375)); B(md, 'wood', (1.04, 0.05, 0.42), (0, -1.0, 0.21))
B(md, 'sheet', (0.94, 1.9, 0.18), (0, 0, 0.4)); B(md, 'blanket_tint', (0.98, 1.3, 0.06), (0, -0.28, 0.5)); B(md, 'sheet', (0.6, 0.32, 0.13), (0, 0.72, 0.54))
md.finish()

# ---------------- casino
def gaming_table(name, cash):
    md = Model(name)
    CY(md, 'wood', 1.0, 0.09, (0, 0, 0.74), sc=(1.1, 0.7), seg=40); CY(md, 'felt', 1.0, 0.03, (0, 0, 0.79), sc=(0.98, 0.6), seg=40)
    CY(md, 'dark', 0.12, 0.62, (0, 0, 0.38), seg=16); B(md, 'dark', (0.9, 0.55, 0.06), (0, 0, 0.03))
    if cash:
        for i in range(9): B(md, 'cash', (0.16, 0.07, random.choice((0.03, 0.05, 0.07))), (random.uniform(-0.6, 0.6), random.uniform(-0.3, 0.3), 0.83), (0, 0, random.uniform(-0.4, 0.4)))
    else:
        for i in range(8):
            h = random.choice((0.02, 0.035, 0.05)); CY(md, random.choice(('chip_r', 'chip_b', 'chip_w')), 0.022, h, (random.uniform(-0.7, 0.7), random.uniform(-0.35, 0.35), 0.805 + h / 2), seg=14)
        for i in range(6): B(md, 'paper', (0.06, 0.09, 0.004), (random.uniform(-0.5, 0.5), random.uniform(-0.3, 0.3), 0.808), (0, 0, random.uniform(-1, 1)))
    md.finish()
gaming_table('card_table', False); gaming_table('money_table', True)
md = Model('bar_stool')
CY(md, 'metal', 0.2, 0.025, (0, 0, 0.012)); CY(md, 'metal', 0.025, 0.66, (0, 0, 0.35)); CY(md, 'metal', 0.15, 0.015, (0, 0, 0.3)); CY(md, 'leather_tint', 0.19, 0.07, (0, 0, 0.71))
md.finish()

# ---------------- kitchens
md = Model('counter')   # one 0.6 m unit; repeated along runs
B(md, 'dark', (0.6, 0.05, 0.08), (0, -0.26, 0.04)); B(md, 'cabinet_tint', (0.6, 0.6, 0.85), (0, 0.02, 0.5)); B(md, 'cabinet_tint', (0.56, 0.02, 0.6), (0, -0.29, 0.42)); B(md, 'cabinet_tint', (0.56, 0.02, 0.15), (0, -0.29, 0.83))
B(md, 'metal', (0.12, 0.02, 0.014), (0, -0.305, 0.83)); B(md, 'metal', (0.014, 0.02, 0.12), (0.22, -0.305, 0.6)); B(md, 'marble', (0.6, 0.66, 0.04), (0, -0.01, 0.945))
md.finish()
md = Model('fridge')
B(md, 'enamel', (0.8, 0.68, 1.9), (0, 0.02, 0.95)); B(md, 'enamel', (0.78, 0.03, 0.58), (0, -0.33, 1.57)); B(md, 'enamel', (0.78, 0.03, 1.2), (0, -0.33, 0.66))
CY(md, 'metal', 0.014, 0.4, (0.32, -0.37, 1.5)); CY(md, 'metal', 0.014, 0.5, (0.32, -0.37, 0.95)); md.finish()
md = Model('stove')
B(md, 'enamel', (0.75, 0.64, 0.9), (0, 0, 0.45)); B(md, 'dark', (0.75, 0.64, 0.03), (0, 0, 0.915)); B(md, 'glass', (0.6, 0.02, 0.38), (0, -0.325, 0.45)); B(md, 'metal', (0.55, 0.03, 0.025), (0, -0.345, 0.69))
for sx in (-1, 1):
    for sy in (-1, 1): CY(md, 'dark', 0.09, 0.025, (sx * 0.17, sy * 0.15, 0.94)); CY(md, 'metal', 0.05, 0.03, (sx * 0.17, sy * 0.15, 0.945), seg=12)
for i in range(4): CY(md, 'dark', 0.022, 0.03, (-0.24 + i * 0.16, -0.33, 0.82), (X, 0, 0), seg=12)
md.finish()

# ---------------- yards and streets
md = Model('crate')   # 1 m slatted crate
for sx in (-1, 1):
    for sy in (-1, 1): B(md, 'woodl', (0.08, 0.08, 1.0), (sx * 0.46, sy * 0.46, 0.5))
for z in (0.04, 0.96):
    for sx in (-1, 1): B(md, 'woodl', (0.08, 0.84, 0.08), (sx * 0.46, 0, z)); B(md, 'woodl', (0.84, 0.08, 0.08), (0, sx * 0.46, z))
for k in range(4):
    z = 0.17 + k * 0.22
    for sx in (-1, 1): B(md, 'woodl', (0.84, 0.03, 0.18), (0, sx * 0.475, z)); B(md, 'woodl', (0.03, 0.84, 0.18), (sx * 0.475, 0, z))
for k in range(5): B(md, 'woodl', (0.17, 0.84, 0.03), (-0.36 + k * 0.18, 0, 0.985))
B(md, 'woodl', (1.15, 0.06, 0.04), (0, 0.49, 0.5), (0, 0.85, 0)); B(md, 'woodl', (0.06, 1.15, 0.04), (0.49, 0, 0.5), (0.85, 0, 0)); md.finish()
md = Model('drum')
CY(md, 'rust_tint', 0.29, 0.88, (0, 0, 0.44), seg=28)
for z in (0.3, 0.6, 0.015, 0.875): CY(md, 'rust_tint', 0.3, 0.025, (0, 0, z), seg=28)
CY(md, 'metal', 0.035, 0.012, (0.15, 0.08, 0.886), seg=10); md.finish()
md = Model('dumpster')   # length along X
B(md, 'metal_paint_tint', (2.0, 1.4, 1.1), (0, 0, 0.66)); B(md, 'metal_paint_tint', (2.1, 1.5, 0.08), (0, 0, 1.22)); B(md, 'metal_paint_tint', (0.04, 1.3, 0.9), (1.02, 0, 0.66))
for sx in (-1, 1): B(md, 'dark', (1.0, 1.45, 0.05), (sx * 0.52, 0.02, 1.29), (0.06 * sx, 0, 0)); B(md, 'metal_paint_tint', (0.06, 0.3, 0.5), (sx * 1.05, 0, 0.9))
for sx in (-1, 1):
    for sy in (-1, 1): CY(md, 'rubber', 0.075, 0.06, (sx * 0.85, sy * 0.6, 0.075), (X, 0, 0), seg=14)
md.finish()
def car(name, pts, glass, W, wheels, L):
    md = Model(name); PROFILE(md, 'paint_tint', pts, W); PROFILE(md, 'glass', glass, W + 0.02)
    for x in wheels:
        for sy in (-1, 1): CY(md, 'rubber', 0.34, 0.26, (x, sy * (W / 2 - 0.08), 0.34), (X, 0, 0), seg=24); CY(md, 'metal', 0.2, 0.27, (x, sy * (W / 2 - 0.08), 0.34), (X, 0, 0), seg=16)
    for sy in (-1, 1): B(md, 'headlight', (0.04, 0.28, 0.1), (L / 2 + 0.005, sy * (W / 2 - 0.25), 0.66)); B(md, 'taillight', (0.04, 0.26, 0.09), (-L / 2 - 0.005, sy * (W / 2 - 0.25), 0.72))
    B(md, 'dark', (0.14, W + 0.04, 0.14), (L / 2, 0, 0.38)); B(md, 'dark', (0.14, W + 0.04, 0.14), (-L / 2, 0, 0.38)); B(md, 'dark', (0.03, W * 0.45, 0.16), (L / 2 + 0.02, 0, 0.56))
    md.finish()
car('sedan', [(-2.2, 0.28), (2.2, 0.28), (2.2, 0.64), (2.08, 0.8), (1.0, 0.88), (0.5, 1.32), (-0.85, 1.36), (-1.55, 0.92), (-2.15, 0.86), (-2.2, 0.62)],
    [(0.96, 0.9), (0.52, 1.28), (-0.82, 1.32), (-1.48, 0.93)], 1.76, (1.35, -1.35), 4.4)
car('van', [(-2.5, 0.3), (2.5, 0.3), (2.5, 1.0), (2.25, 1.25), (1.65, 2.05), (-2.45, 2.12), (-2.5, 1.9)], [(2.2, 1.28), (1.66, 1.98), (1.0, 1.98), (1.0, 1.3)], 2.0, (1.6, -1.7), 5.0)
md = Model('pillar')
B(md, 'marble', (0.8, 0.8, 0.14), (0, 0, 0.07)); CY(md, 'marble', 0.36, 0.1, (0, 0, 0.19), seg=28); CY(md, 'marble', 0.3, 2.42, (0, 0, 1.45), seg=28, rad2=0.27)
CY(md, 'marble', 0.34, 0.1, (0, 0, 2.7), seg=28); B(md, 'marble', (0.78, 0.78, 0.14), (0, 0, 2.82)); md.finish()
md = Model('plant')
CY(md, 'terracotta', 0.14, 0.36, (0, 0, 0.18), rad2=0.19, seg=18); CY(md, 'soil', 0.17, 0.02, (0, 0, 0.35), seg=18)
for k in range(11):
    a = k * 2.4; tilt = random.uniform(0.35, 0.9); L = random.uniform(0.28, 0.45)
    SP(md, 'leaf', 1.0, (math.cos(a) * 0.08, math.sin(a) * 0.08, 0.38 + L * 0.5 * math.cos(tilt)), sc=(0.05, L * 0.5, 0.012), r=(tilt, 0, a - X), seg=10)
md.finish()
md = Model('bin')
CY(md, 'dark', 0.14, 0.38, (0, 0, 0.19), rad2=0.17, seg=18); CY(md, 'paper', 0.12, 0.05, (0, 0, 0.36), seg=10); md.finish()

# ---------------- rooms: door frames, paintings, wall lamps, ceiling lights (shown in the eye-level views)
md = Model('door_frame')   # for a 1 m opening, 2.2 m tall; built in the wall plane (x along the wall, y through it)
for sx in (-1, 1): B(md, 'wood', (0.09, 0.4, 2.2), (sx * 0.545, 0, 1.1)); B(md, 'wood', (0.13, 0.42, 0.06), (sx * 0.545, 0, 0.03))
B(md, 'wood', (1.18, 0.4, 0.12), (0, 0, 2.26)); B(md, 'wood', (1.26, 0.44, 0.05), (0, 0, 2.345)); md.finish()
for nm in ('painting_a', 'painting_b'):
    md = Model('picture_' + nm[-1])   # on the wall: its back at y = 0, facing -y
    B(md, 'wood', (0.74, 0.04, 0.9), (0, -0.02, 0)); B(md, 'brass', (0.68, 0.045, 0.84), (0, -0.022, 0)); B(md, nm, (0.62, 0.05, 0.78), (0, -0.025, 0)); md.finish()
md = Model('sconce')
B(md, 'brass', (0.12, 0.03, 0.2), (0, -0.015, 0)); CY(md, 'brass', 0.012, 0.14, (0, -0.08, 0.02), (X, 0, 0), seg=8); CY(md, 'sconce_glow', 0.07, 0.13, (0, -0.16, 0.08), seg=16, rad2=0.045); md.finish()
md = Model('ceiling_lamp')
CY(md, 'metal', 0.26, 0.03, (0, 0, -0.015), seg=24); CY(md, 'ceiling_glow', 0.22, 0.04, (0, 0, -0.04), seg=24); md.finish()

bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_image_format='JPEG', export_yup=True, export_materials='EXPORT')
print('exported', OUT, len([o for o in bpy.data.objects if o.parent is None]), 'models')
