# 영상 썸네일과 표지에 쓰는 입체 장면. 색은 모두 이 파일의 16진수 값으로 정한다.
# 준비: Python 3.13에서 pip install bpy==5.2.6 --extra-index-url https://download.blender.org/pypi/
# 사용: python scenes.py <장면 이름> <출력.png> <배율%> <샘플 수>   예) python scenes.py voice voice.png 100 28
import bpy, sys, math, random, os
from mathutils import Vector
name, out, pct, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
FONT = next((p for p in [os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\Windows\Fonts\Pretendard-Black.otf'), r'C:\Windows\Fonts\Pretendard-Black.otf', r'C:\Windows\Fonts\malgunbd.ttf'] if os.path.exists(p)), None)

def lin(h):
    c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c] + [1]
_m = {}
def mat(h, rough=.62, bump=.12, metal=0, scale=9):
    k = (h, rough, bump, metal)
    if k in _m: return _m[k]
    m = bpy.data.materials.new(h); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 5
        c = n.new('ShaderNodeTexCoord'); u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .05
        l.new(c.outputs['Object'], t.inputs['Vector']); l.new(t.outputs['Fac'], u.inputs['Height']); l.new(u.outputs['Normal'], b.inputs['Normal'])
    _m[k] = m; return m
def fin(o, m, parent=None, smooth=True):
    o.data.materials.append(m)
    if smooth and hasattr(o.data, 'polygons'):
        for p in o.data.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o
def box(x, y, z, w, d, h, m, r=.06, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=rot); o = bpy.context.object
    o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('b', 'BEVEL'); b.width = min(r, min(w, d, h)*.49); b.segments = 6
    return fin(o, m, parent)
def cyl(x, y, z, r, h, m, bev=.04, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=72, location=(x, y, z), rotation=rot); o = bpy.context.object
    b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, h*.49, r*.9); b.segments = 6; b.limit_method = 'ANGLE'
    return fin(o, m, parent)
def tor(x, y, z, R, r, m, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=72, minor_segments=14, location=(x, y, z), rotation=rot)
    return fin(bpy.context.object, m, parent)
def tube(pts, r, m, parent=None, cyclic=False, order=3):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True
    s = c.splines.new('NURBS'); s.points.add(len(pts)-1); s.order_u = order; s.use_endpoint_u = True; s.use_cyclic_u = cyclic
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new('t', c); sc.collection.objects.link(o); return fin(o, m, parent)
def text(s, x, y, z, size, m, rot, parent=None, ext=.012):
    c = bpy.data.curves.new('x', 'FONT'); c.body = s; c.size = size; c.extrude = ext; c.bevel_depth = .004; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    if FONT: c.font = bpy.data.fonts.load(FONT)
    o = bpy.data.objects.new('x', c); o.location = (x, y, z); o.rotation_euler = rot; sc.collection.objects.link(o); return fin(o, m, parent)
def empty(x=0, y=0, z=0, rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new('e', None); o.location = (x, y, z); o.rotation_euler = rot; sc.collection.objects.link(o)
    if parent: o.parent = parent
    return o
def surf(f, w, d, m, nx=48, ny=20, thick=.02, parent=None):
    # f(u,v) -> z, 종이처럼 휘어진 면
    vs = [(-w/2+w*i/nx, -d/2+d*j/ny, f(i/nx, j/ny)) for j in range(ny+1) for i in range(nx+1)]
    fs = [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    me = bpy.data.meshes.new('s'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('s', me); sc.collection.objects.link(o)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; s.offset = -1
    return fin(o, m, parent)
def stage(floor, w, h, target, dist, pitch, lens=60, dusk=False):
    bpy.ops.mesh.primitive_plane_add(size=300); fin(bpy.context.object, mat(floor, .9, 0))
    p = math.radians(pitch); t = Vector(target)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); cam.data.lens = lens
    cam.data.sensor_fit = 'HORIZONTAL' if w > h else 'VERTICAL'
    cam.location = t + Vector((0, -math.cos(p)*dist, math.sin(p)*dist)); cam.rotation_euler = (t-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam
    def area(loc, size, e, col):
        l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = e; l.color = col
        o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (t-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    area((-6.5, -2.5, 8), 4.2, 190 if dusk else 640, (.80, .87, 1) if dusk else (1, .965, .915)); area((7, -6, 6), 8, 40 if dusk else 150, (1, .9, .8) if dusk else (.95, .97, 1))
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes['Background']; bg.inputs[0].default_value = (.80, .85, .93, 1) if dusk else (.97, .98, 1, 1); bg.inputs[1].default_value = .8 if dusk else 1.0
    r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, pct
    sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '3'))
    sc.view_settings.view_transform = 'Khronos PBR Neutral'; r.filepath = out; r.image_settings.file_format = 'PNG'

INK, LINE = '46505c', 'b9bfc4'
R = math.radians
PI = math.pi
def glow(h, e):
    m = bpy.data.materials.new('g'+h); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(h); b.inputs['Emission Color'].default_value = lin(h); b.inputs['Emission Strength'].default_value = e; return m
def ball(x, y, z, r, m, parent=None, sc_=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=40, ring_count=22, location=(x, y, z)); o = bpy.context.object; o.scale = sc_; return fin(o, m, parent)
def quads(rects, y, m, parent=None):
    # 앞(-Y)을 보는 네모들을 한 덩어리로 만든다: (가운데 x, 가운데 z, 너비, 높이)
    vs, fs = [], []
    for x, z, w, h in rects:
        n = len(vs); vs += [(x-w/2, y, z-h/2), (x+w/2, y, z-h/2), (x+w/2, y, z+h/2), (x-w/2, y, z+h/2)]; fs.append((n, n+1, n+2, n+3))
    me = bpy.data.meshes.new('q'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('q', me); sc.collection.objects.link(o); return fin(o, m, parent, False)
def shape(loops, y, depth, m, parent=None, bev=.02):
    # XZ 평면의 도형을 두께 있는 판으로 만든다. 두 번째 고리부터는 구멍이 된다.
    c = bpy.data.curves.new('h', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = max(.001, depth/2-bev); c.bevel_depth = bev; c.bevel_resolution = 4
    for pts in loops:
        s_ = c.splines.new('POLY'); s_.points.add(len(pts)-1); s_.use_cyclic_u = True
        for p, q in zip(s_.points, pts): p.co = (q[0], q[1], 0, 1)
    o = bpy.data.objects.new('h', c); o.rotation_euler = (PI/2, 0, 0); o.location = (0, y, 0); sc.collection.objects.link(o); return fin(o, m, parent)
def rrect(x, z, w, h, r, n=8):
    return [(x+sx*(w/2-r)+r*math.cos(a+k*PI/2/n), z+sz*(h/2-r)+r*math.sin(a+k*PI/2/n)) for sx, sz, a in ((1, 1, 0), (-1, 1, PI/2), (-1, -1, PI), (1, -1, 1.5*PI)) for k in range(n+1)]
def heart(x, z, s_, n=60):
    return [(x+s_*16*math.sin(t)**3/17, z+s_*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/17) for t in (2*PI*i/n for i in range(n))]
def lines(x, z, ws, gap, y, parent, h=.05, col=None):
    for i, w in enumerate(ws): box(x+w/2, y, z-i*gap, w, .014, h, mat(col or LINE, .8, 0), .006, parent=parent)
def check(x, z, s_, y, col, parent, r=.035): return tube([(x-.5*s_, y, z), (x-.12*s_, y, z-.4*s_), (x+.6*s_, y, z+.5*s_)], r, mat(col, .55, .05), parent, order=2)
def qr(x, z, s_, y, parent, col='46505c'):
    # 읽히지 않는 예시 무늬. 실제 주소를 담지 않는다.
    n = 15; c = s_/n; rd = random.Random(11); cells = []
    def finder(a, b): return (a < 5 and b < 5) or (a > n-6 and b < 5) or (a < 5 and b > n-6)
    def on(a, b):
        for p, q in ((0, 0), (n-5, 0), (0, n-5)):
            if p <= a < p+5 and q <= b < q+5: a, b = a-p, b-q; return a in (0, 4) or b in (0, 4) or (a == 2 and b == 2)
        return rd.random() < .5
    for a in range(n):
        for b in range(n):
            if on(a, b): cells.append((x-s_/2+c*(a+.5), z+s_/2-c*(b+.5), c*1.02, c*1.02))
    quads(cells, y, mat(col, .8, 0), parent)
def phone(w, h, parent, body='6f7378', screen='fbf9f5'):
    box(0, 0, 0, w, .13, h, mat(body, .45, .03), .062, parent=parent)
    shape([rrect(0, 0, w-.13, h-.13, .1)], -.066, .012, mat(screen, .7, 0), parent, .004)
    box(0, -.076, h/2-.13, w*.2, .012, .045, mat(body, .5, 0), .005, parent=parent); return -.08
def picture(w, h, x0, x1, parent, y=-.07, cx=0, cz=0, sun=True):
    # 화면 속 언덕 풍경. x0~x1은 이어지는 풍경의 구간이라 두 화면에 나눠 담을 수 있다.
    quads([(cx, cz, w, h)], y, mat('e9eeec', .8, 0), parent)
    X = lambda i: cx-w/2+w*i/48; U = lambda i: x0+(x1-x0)*i/48
    for k, (base, amp, fr, ph, col) in enumerate([(.10, .15, 3.4, .4, 'c4d3cc'), (-.08, .12, 4.4, 2.0, '9fb9ae'), (-.27, .07, 3.0, .9, '7d9f93')]):
        pts = [(X(i), cz+h*(base+amp*math.sin(fr*U(i)+ph))) for i in range(49)]+[(cx+w/2, cz-h/2), (cx-w/2, cz-h/2)]
        shape([pts], y-.006-.008*k, .006, mat(col, .8, 0), parent, .001)
    if sun: cyl(cx+w*(sun if sun is not True else .22), y-.004, cz+h*.27, h*.1, .008, mat('e0b48f', .7, 0), .002, (PI/2, 0, 0), parent)
def laptop(w, h, parent, lean=14, frame='c9c6c0'):
    box(0, -h*.38, .05, w*1.04, h*.86, .09, mat(frame, .45, .02), .04, parent=parent); box(0, -h*.36, .1, w*.86, h*.42, .012, mat('a9a69f', .6, 0), .005, parent=parent)
    box(0, -h*.68, .1, w*.26, h*.16, .012, mat('b9b6af', .5, 0), .005, parent=parent)
    S_ = empty(0, .05+math.sin(R(lean))*h/2, .1+math.cos(R(lean))*h/2, (R(-lean), 0, 0), parent)
    box(0, 0, 0, w*1.04, .07, h*1.07, mat('8a8884', .5, .02), .033, parent=S_); quads([(0, 0, w*.97, h*.97)], -.037, mat('fbf9f5', .7, 0), S_); return S_
def bubble(x, y, z, w, h, col, parent=None, tail=-1, kind='dots', rot=0, ink='fbf8f2'):
    B_ = empty(x, y, z, (0, 0, R(rot)), parent); m = mat(col, .6, .1)
    t = tail*w*.22; pts = rrect(0, 0, w, h, min(w, h)*.38)
    shape([pts], 0, .2, m, B_, .08); shape([[(t-.12, -h/2+.06), (t+.16*tail, -h/2-.2), (t+.14, -h/2+.06)][::1]], 0, .16, m, B_, .05)
    if kind == 'dots':
        for i in (-1, 0, 1): ball(i*w*.2, -.1, 0, min(w, h)*.09, mat(ink, .7, 0), B_, (1, .5, 1))
    if kind == 'lines': lines(-w*.32, h*.14, (w*.64, w*.42), h*.28, -.105, B_, h*.1, ink)
    if kind == 'heart': shape([heart(0, .02, min(w, h)*.27)], -.11, .05, mat(ink, .7, 0), B_, .004)
    if kind == 'check': check(-.01, 0, min(w, h)*.42, -.11, ink, B_, min(w, h)*.055)
    return B_
def paper(x, y, z, w, d, rot, parent=None, col='fbf9f4', t=.03): return box(x, y, z, w, d, t, mat(col, .88, .05), .012, (0, 0, R(rot)), parent)
def tree(x, y, s_, parent=None, col='a3b996', dusk=False):
    T_ = empty(x, y, 0, parent=parent); T_.scale = (s_,)*3; g = mat('8a9c8e' if dusk else col, .75, .3)
    cyl(0, 0, .3, .09, .62, mat('9a7a60', .8, .3), .03, parent=T_)
    for a, b, c, r_ in ((0, 0, 1.05, .36), (-.27, -.05, .8, .29), (.28, -.03, .82, .3), (0, -.24, .78, .3), (.02, .22, .84, .3)): ball(a, b, c, r_, g, T_)
    return T_
def house(x, y, s_, roof, parent=None, rot=0, lit=False, z=0, wall='f1e6d3'):
    H_ = empty(x, y, z, (0, 0, R(rot)), parent); H_.scale = (s_,)*3; W = mat('b5afa8' if lit else wall, .8, .22); rf = mat(roof, .7, .2)
    box(0, 0, .5, 1.3, 1.1, 1.0, W, .11, parent=H_); shape([[(-.6, .9), (.6, .9), (0, 1.42)]], 0, 1.02, W, H_, .04)
    for sgn in (-1, 1):
        for i in range(4):       # 기와를 아래에서 위로 겹쳐 올린다
            for j in range(5):
                u = .84-.23*i; box(sgn*u*math.cos(R(40))+0, -.56+.28*j, 1.55-u*math.sin(R(40))+.02*(3-i)*0, .27, .27, .12, rf, .055, (0, sgn*R(40), 0), H_)
    for j in range(5): ball(0, -.56+.28*j, 1.56, .11, rf, H_, (1, 1.3, .8))
    box(.42, .12, 1.52, .22, .22, .46, W, .04, parent=H_); box(.42, .12, 1.77, .3, .3, .12, rf, .05, parent=H_)
    pane = glow('ffdca6', 2.6) if lit else mat('a9c3cc', .35, .02); fr_ = mat('d9cbb4' if not lit else '6f6a68', .8, .1)
    for wx in (-.36, .36):
        box(wx, -.55, .56, .3, .05, .32, fr_, .02, parent=H_)
        for a in (-1, 1):
            for b in (-1, 1): box(wx+a*.068, -.58, .56+b*.072, .115, .03, .122, pane, .014, parent=H_)
    shape([[(-.15, .02), (.15, .02), (.15, .4)]+[(.15*math.cos(t), .4+.15*math.sin(t)) for t in (PI*i/10 for i in range(1, 10))]+[(-.15, .4)]], -.565, .06, mat('a87f62' if not lit else '6b564a', .75, .3), H_, .015)
    ball(-.08, -.61, .27, .022, mat('d9b36c', .5, 0), H_); return H_
def tall(target, dist, pitch): stage('f2f0ec', 1080, 1920, target, dist, pitch, 62)

if name == 'voice':
    stage('f3f0ea', 1920, 1080, (0, 0, .95), 13.6, 27)
    # 펼친 업무일지
    B = empty(2.0, -.5, 0, (0, 0, math.radians(-7)))
    box(0, 0, .035, 3.36, 2.3, .07, mat('a98f78', .7, .2), .035, parent=B)
    def page(sign):
        def f(u, v):
            k = u if sign > 0 else 1-u
            return .07 + .17*(1-math.exp(-k*9))*(1-.45*k)
        o = surf(f, 1.6, 2.14, mat('fbf8f2', .85, .05), thick=.05, parent=B); o.location = (sign*.8, 0, .02); return f
    page(-1); f = page(1)
    zt = lambda k: .02+.07+.17*(1-math.exp(-k*9))*(1-.45*k)
    for r_ in range(5):       # 오른쪽 쪽: 받아 적힌 글줄
        y = .22-.27*r_; n = [1.18, 1.05, 1.2, .9, .62][r_]
        tube([(.2+n*i/8, y, zt((.2+n*i/8)/1.6)+.012) for i in range(9)], .024, mat(INK if r_ < 3 else '8d959c', .7, 0), B)
    box(.52, .66, zt(.3)+.012, .62, .13, .03, mat('7fa39b', .7, .05), .014, parent=B)
    for r_ in range(4):       # 왼쪽 쪽: 옅은 줄
        y = -.12-.26*r_; tube([(-.22-1.12*i/8, y, zt((.22+1.12*i/8)/1.6)+.006) for i in range(9)], .008, mat('d8d3ca', .8, 0), B)
    # 음성 파형이 글줄로 낮아진다
    hs = [.34, .62, .98, .7, 1.12, .84, .56, .72, .42, .3, .2, .13]
    for i, h in enumerate(hs):
        x = -1.42+i*.158; k = min(1, abs(x)/1.6); g = i/len(hs)
        box(x, .52-.02*i, zt(k)+h/2+.01, .092, .092, h, mat(['5f8f87', '6d9a92', '7fa39b', '93b0a9'][min(3, int(g*4))], .55, .06), .046, parent=B)
    # 마이크
    M = empty(.62, 1.15, 0, (0, 0, math.radians(12)))
    body, dark, met = mat('ece6db', .5, .08), mat('6b665f', .6, .1), mat('b8b0a4', .35, 0, .6)
    cyl(0, 0, .06, .55, .12, body, .05, parent=M); cyl(0, 0, .3, .06, .45, met, .01, parent=M)
    tube([(-.56, 0, 1.45), (-.57, 0, .95), (-.4, 0, .55), (0, 0, .48), (.4, 0, .55), (.57, 0, .95), (.56, 0, 1.45)], .05, met, M)
    cyl(0, 0, 1.18, .42, .72, body, .14, parent=M); cyl(0, 0, 1.92, .4, .95, dark, .36, parent=M)
    for i in range(13):
        z = 1.55+i*.062; R = .405 if z < 1.98 else .405*math.sqrt(max(.05, 1-((z-1.98)/.44)**2))
        tor(0, 0, z, R, .014, mat('8d877e', .5, 0), parent=M)
    tor(0, 0, 1.52, .42, .032, met, parent=M)
    for s_ in (-1, 1): cyl(s_*.52, 0, 1.42, .1, .14, met, .03, (0, math.pi/2, 0), M)
    cyl(0, -.42, 1.12, .075, .05, mat('c98470', .5, .05), .02, (math.pi/2, 0, 0), M)

if name == 'zip':
    stage('f4f1ec', 1920, 1080, (0, 0, 1.4), 13.6, 19)
    P = empty(1.72, 0, 0, (0, 0, math.radians(-9)))
    cv, cv2, met = mat('d9c3a0', .85, .35, scale=26), mat('c8ae86', .85, .35, scale=26), mat('b9b6b0', .32, 0, .85)
    box(0, .42, .86, 2.94, .4, 1.72, cv2, .19, (math.radians(-7), 0, 0), P)
    box(0, 0, .74, 3.0, .5, 1.48, cv, .24, (math.radians(7), 0, 0), P)
    for s_ in (-1, 1): box(s_*1.38, .22, .74, .22, .62, 1.42, cv2, .1, parent=P)
    # 안에서 솟아오르는 서류
    tint = ['fdfbf7', 'f3ede3', 'fdfbf7', 'e4ebe6', 'fdfbf7']
    for i, (a, x, z, y) in enumerate([(24, -1.0, 1.82, .3), (11, -.5, 2.12, .24), (-2, .04, 2.3, .18), (-15, .6, 2.08, .25), (-27, 1.08, 1.76, .31)]):
        S_ = empty(x, y, z, (math.radians(-6), math.radians(-a), 0), P)
        box(0, 0, 0, 1.08, .028, 1.46, mat(tint[i], .85, .05), .012, parent=S_)
        fr = -.022
        if i == 2:
            for j, h in enumerate([.2, .34, .5]): box(-.26+j*.26, fr, .02+h/2, .15, .02, h, mat(['c9d5cd', '9db8ac', '6f9688'][j], .7, 0), .008, parent=S_)
            for j in range(2): box(0, fr, -.14-j*.12, .74, .012, .035, mat(LINE, .8, 0), .005, parent=S_)
            box(-.17, fr, .62, .42, .012, .07, mat(INK, .8, 0), .005, parent=S_)
        else:
            box(-.17, fr, .52, .42, .012, .07, mat(['c98470', INK, '', '6f9688', INK][i], .8, 0), .005, parent=S_)
            for j in range(4): box(-.02 if j % 2 else 0, fr, .34-j*.13, .7 if j % 2 else .76, .012, .035, mat(LINE, .8, 0), .005, parent=S_)
    # 벌어진 지퍼
    for row, (y, z, n) in enumerate([(-.05, 1.5, 34), (.52, 1.73, 34)]):
        for i in range(n):
            x = -1.32+i*2.64/(n-1); box(x, y+(.09 if row == 0 else -.06), z, .046, .1, .06, met, .012, parent=P)
    sl = empty(1.3, -.12, 1.5, (math.radians(7), math.radians(0), 0), P)
    box(0, 0, 0, .24, .16, .2, met, .05, parent=sl); tor(0, -.17, -.13, .07, .022, met, (math.pi/2, 0, 0), sl); box(0, -.25, -.4, .15, .045, .46, mat('b0745f', .7, .15), .02, parent=sl)
    # 라벨
    L = empty(-.55, -.275, .7, (math.radians(7), 0, 0), P)
    box(0, 0, 0, 1.02, .05, .52, mat('f8f3ea', .8, .1), .024, parent=L); text('ZIP', 0, -.03, 0, .4, mat('6b5a45', .7, 0), (math.pi/2, 0, 0), L)

if name == 'survey':
    stage('f2f0ec', 1080, 1920, (-.1, 0, 1.95), 20.2, 31, 62)
    A = empty(-.05, -.5, 0, (0, 0, math.radians(-13)))
    box(.05, -.05, .03, 3.3, 3.7, .05, mat('d3dad6', .8, .1), .02, (0, 0, math.radians(5)), A)
    surf(lambda u, v: .1+.10*max(0, .16-v)/.16*(u < 2)*(1-u)**2, 3.15, 3.6, mat('fdfbf7', .88, .05), thick=.03, parent=A)
    box(-.8, 1.45, .115, 1.1, .16, .02, mat(INK, .8, 0), .008, parent=A)
    for i in range(3):
        y = .15-i*.62
        for a, b_, w, d in ((-1.22, y+.15, .34, .035), (-1.22, y-.15, .34, .035), (-1.375, y, .035, .33), (-1.065, y, .035, .33)): box(a, b_, .12, w, d, .03, mat('8d959c', .7, 0), .01, parent=A)
        for j, w in enumerate((1.0, .72)): box(-.86+w/2, y+.08-j*.18, .115, w, .055, .02, mat(LINE, .8, 0), .008, parent=A)
        if i != 1: tube([(-1.32, y+.03, .16), (-1.23, y-.09, .16), (-1.0, y+.23, .17)], .034, mat('b9806c', .55, .05), A, order=2)
    # 응답이 막대그래프로 올라온다
    for i, (h, c) in enumerate([(.75, 'ddd8cd'), (1.25, 'd8c5b4'), (1.85, 'cbab98'), (2.6, 'b9806c')]):
        box(-.75+i*.6, .72-.1*i, .1+h/2, .46, .46, h, mat(c, .68, .22), .07, parent=A)
    # 연필
    Q = empty(.72, -1.2, .2, (0, math.radians(90), math.radians(52)), A)
    cyl(0, 0, 0, .085, 1.5, mat('8fa79c', .5, .05), .01, parent=Q); cyl(0, 0, -.82, .087, .14, mat('c9c3b8', .4, 0, .5), .01, parent=Q); cyl(0, 0, -.94, .082, .14, mat('d9a596', .7, .1), .04, parent=Q)
    bpy.ops.mesh.primitive_cone_add(radius1=.085, radius2=.02, depth=.26, vertices=48, location=(0, 0, .88)); fin(bpy.context.object, mat('ecd9bd', .7, .05), Q)
    bpy.ops.mesh.primitive_cone_add(radius1=.024, radius2=.004, depth=.07, vertices=32, location=(0, 0, 1.04)); fin(bpy.context.object, mat('4a4a4a', .6, 0), Q)

if name == 'qr':
    stage('f3f0ea', 1920, 1080, (0, 0, 1.62), 13.4, 16)
    F = empty(2.0, 0, 1.24, (R(-7), 0, R(-10))); y = phone(1.24, 2.46, F)
    qr(0, .1, .9, y-.004, F); box(0, y, -.72, .66, .02, .17, mat('7fa39b', .7, .03), .008, parent=F); box(0, y, .84, .5, .014, .06, mat(LINE, .8, 0), .006, parent=F)
    for x, y_, z, w, h, c, t, k, a in [(.62, .5, 2.5, 1.02, .7, '8fb0a7', 1, 'lines', 6), (3.32, .45, 2.72, .96, .68, 'cf9b86', -1, 'heart', -12), (.72, .1, 1.35, .72, .54, 'd8c29b', 1, 'dots', 8), (3.36, .1, 1.62, .78, .56, '9fb0bf', -1, 'check', -14), (2.02, .9, 3.14, .92, .6, 'e6dccb', -1, 'dots', -4)]:
        bubble(x, y_, z, w, h, c, None, t, k, a, '7a7468' if c == 'e6dccb' else 'fbf8f2')

if name == 'screen':
    stage('f3f0ea', 1920, 1080, (0, 0, 1.28), 13.4, 18)
    A = empty(1.0, .35, 0, (0, 0, R(3))); S_ = laptop(2.1, 1.36, A, 9); picture(2.0, 1.27, 0, 2.05, S_, -.04, sun=-.24)
    T_ = empty(2.92, .3, .82, (R(-9), 0, R(-5))); box(0, 0, 0, 1.46, .08, 1.08, mat('8a8884', .5, .02), .038, parent=T_); picture(1.34, .96, 2.05, 3.42, T_, -.043, sun=False)
    box(2.95, .52, .22, .62, .5, .1, mat('c9c6c0', .5, .02), .04, parent=None)
    C = empty(2.04, -.12, .56, (0, R(4), R(-2))); red = mat('c98470', .45, .06)      # 두 화면을 건너는 장난감 자동차
    box(0, 0, .13, .98, .36, .2, red, .09, parent=C); box(-.05, 0, .3, .52, .32, .24, red, .1, parent=C)
    quads([(-.16, .31, .19, .13), (.08, .31, .19, .13)], -.163, mat('e6eef0', .3, 0), C); ball(.47, -.1, .15, .04, mat('f6e6c4', .5, 0), C)
    for wx in (-.29, .3):
        for wy in (-.17, .17): cyl(wx, wy, .03, .12, .09, mat('5d5f63', .7, .05), .03, (PI/2, 0, 0), C); cyl(wx, wy-.05, .03, .055, .02, mat('d5d2cb', .5, 0), .008, (PI/2, 0, 0), C)
    for i, r_ in enumerate((.16, .3, .44)): tube([(2.0+r_*math.cos(a), .3, 2.02+r_*math.sin(a)) for a in (PI/4+PI/2*k/10 for k in range(11))], .035, mat(['7fa39b', '93b0a9', 'a9c0ba'][i], .6, .05))
    ball(2.0, .3, 2.0, .055, mat('7fa39b', .6, .05))

if name == 'deadline':
    tall((.05, 0, 2.7), 21.5, 22); rd = random.Random(3)
    for i in range(9): paper(-.1+rd.uniform(-.09, .09), -.2+rd.uniform(-.07, .07), .03+i*.05, 3.5, 2.9, rd.uniform(-5, 5)-4, None, ['fbf9f4', 'f1ebe0', 'fbf9f4', 'e6ebe7'][i % 4], .04)
    K = empty(1.0, 1.35, .45, (R(-9), 0, R(-8))); box(0, .06, 1.3, 2.5, .1, 2.6, mat('dcd5c8', .8, .1), .04, parent=K); box(0, 0, 1.25, 2.36, .05, 2.36, mat('fbf9f4', .85, .04), .02, parent=K); box(0, -.02, 2.32, 2.36, .06, .34, mat('8fa9a1', .7, .06), .02, parent=K)
    for i in range(8): tor(-.95+i*.27, -.02, 2.56, .06, .014, mat('a8a59e', .4, 0, .6), (0, PI/2, 0), K)
    for r_ in range(4):
        for c in range(5): box(-.86+c*.43, -.032, 1.86-r_*.43, .3, .014, .26, mat('ece7dd' if (r_, c) != (1, 4) else 'e3b7a6', .8, 0), .006, parent=K)
    tor(.86, -.05, 1.43, .25, .03, mat('b9705a', .6, .05), (PI/2, 0, 0), K)
    C = empty(-.62, -.35, 1.78, (R(-4), 0, R(9))); rim = mat('c4806c', .42, .05); me_ = mat('b9b4aa', .35, 0, .7)
    cyl(0, 0, 0, 1.12, .6, rim, .14, (PI/2, 0, 0), C); cyl(0, -.28, 0, .96, .1, mat('fbf8f1', .7, .02), .03, (PI/2, 0, 0), C); tor(0, -.31, 0, .98, .045, me_, (PI/2, 0, 0), C)
    for i in range(12):
        a = i*PI/6; box(.8*math.sin(a), -.34, .8*math.cos(a), .05 if i % 3 else .075, .02, .12 if i % 3 else .19, mat('5b636c', .7, 0), .008, (0, a, 0), C)
    for a, l_, w in ((R(-58), .5, .085), (R(30), .72, .06)): box(math.sin(a)*l_/2, -.37, math.cos(a)*l_/2, w, .03, l_, mat('4d5660', .6, 0), .012, (0, a, 0), C)
    ball(0, -.38, 0, .075, mat('c4806c', .5, 0), C)
    for s_ in (-1, 1):
        ball(s_*.62, 0, 1.18, .4, me_, C, (1, .85, .72)); cyl(s_*.52, 0, .98, .05, .3, me_, .01, (0, s_*R(28), 0), C); cyl(s_*.62, 0, -1.13, .09, .36, me_, .04, (0, s_*R(-26), 0), C)
    cyl(0, 0, 1.28, .035, .42, me_, .01, parent=C); ball(0, 0, 1.52, .1, rim, C); tube([(-.3, 0, 1.42), (-.2, 0, 1.78), (.2, 0, 1.78), (.3, 0, 1.42)], .035, me_, C)

if name == 'outing':
    tall((.02, 0, 2.75), 24.5, 22); rd = random.Random(8)
    for i in range(30): paper(-1.3+rd.uniform(-.13, .13), .1+rd.uniform(-.1, .1), .03+i*.052, 1.75, 2.1, rd.uniform(-11, 11), None, ['fbf9f4', 'f3ecdf', 'f7f3ea', 'ebe3d5'][i % 4], .034)
    T_ = empty(-1.3, .1, 1.6, (R(-90), 0, 0)); box(0, 0, 0, 1.75, .034, 2.1, mat('fbf9f4', .88, .05), .012, parent=T_); box(-.2, -.03, .72, .9, .02, .13, mat(INK, .8, 0), .006, parent=T_); lines(-.62, .4, (1.2, 1.05, 1.22, .7), .24, -.028, T_, .045)
    tube([(-1.9, -.55, 1.66), (-1.9, -1.02, 1.66), (-1.9, -1.03, 1.5), (-1.78, -1.03, 1.5), (-1.78, -1.02, 1.69), (-1.78, -.4, 1.69)], .022, mat('a8a59e', .35, 0, .7))
    F = empty(1.35, .1, 1.75, (R(-8), 0, R(-11))); y = phone(1.72, 3.4, F); box(-.2, y, 1.12, .86, .02, .14, mat(INK, .8, 0), .006, parent=F)
    for i in range(3):
        z = .5-i*.68; box(0, y, z, 1.4, .03, .52, mat(['e3ebe7', 'efe8dc', 'e8ecef'][i], .8, .03), .012, parent=F)
        cyl(-.45, y-.03, z, .15, .05, mat(['7fa39b', 'c79a7e', '8fa3b4'][i], .6, .05), .018, (PI/2, 0, 0), F); check(-.46, z, .15, y-.065, 'fbf8f2', F, .02); lines(-.2, z+.07, (.66, .44), .15, y-.02, F, .05, 'b4bab9')
    a = [(-.62+1.02*t, 2.42+.62*math.sin(PI*t)) for t in (i/20 for i in range(21))]
    tube([(x, -.25, z) for x, z in a[:-2]], .085, mat('d0a08a', .6, .08)); E_ = empty(a[-1][0]-.02, -.25, a[-1][1]+.08, (0, R(56), 0)); shape([[(-.02, .24), (.34, 0), (-.02, -.24)]], 0, .17, mat('d0a08a', .6, .08), E_, .05)

if name == 'journal':
    tall((.18, 0, 2.3), 24.5, 28)
    K = empty(.55, 1.25, 0, (R(-12), 0, R(-7))); box(0, .06, 1.35, 3.3, .1, 2.7, mat('cdbfa9', .8, .15), .04, parent=K); box(0, 0, 1.32, 3.14, .05, 2.5, mat('fbf9f4', .85, .04), .02, parent=K)
    for c in range(5):
        x = -1.22+c*.61; box(x, -.03, 2.3, .5, .02, .22, mat(['8fb0a7', 'd8c29b', 'cf9b86', '9fb0bf', 'b9aebd'][c], .7, .04), .008, parent=K)
        for r_ in range([4, 5, 3, 0, 0][c]): box(x-(.03 if r_ % 2 else 0), -.03, 1.98-r_*.24, .42 if r_ % 2 else .48, .014, .06, mat(LINE, .8, 0), .006, parent=K)
    for c in range(1, 5): box(-1.525+c*.61, -.028, 1.2, .012, .01, 2.1, mat('e4ded2', .8, 0), .003, parent=K)
    F = empty(-1.05, -1.15, .1, (R(-90), 0, 0)); G = empty(0, 0, 0, (0, R(14), 0), F); y = phone(1.5, 2.95, G)
    cyl(0, y, -.78, .3, .03, mat('eee6da', .7, 0), .012, (PI/2, 0, 0), G); cyl(0, y-.03, -.78, .19, .07, mat('c4735e', .5, .05), .03, (PI/2, 0, 0), G); box(0, y, 1.0, .6, .014, .08, mat(INK, .8, 0), .006, parent=G)
    hs = [.3, .55, .85, .5, .95, .7, 1.05, .62, .8, .48, .6, .34, .4, .22]
    for i, h in enumerate(hs):
        t = i/(len(hs)-1); box(-1.2+1.98*t, -.75+1.62*t, .62+1.0*t+.25*math.sin(PI*t), .095, .095, h*.9, mat(['5f8f87', '6d9a92', '7fa39b', '93b0a9'][min(3, int(t*4))], .55, .05), .047)
    M = empty(1.72, -1.1, 0, (0, 0, R(-28))); cup = mat('e8dfd0', .5, .06); cyl(0, 0, .5, .5, 1.0, cup, .12, parent=M); cyl(0, 0, .985, .42, .04, mat('8a6248', .35, .02), .01, parent=M); tor(0, 0, .99, .46, .045, cup, parent=M); tor(.55, 0, .52, .26, .07, cup, (PI/2, 0, 0), M)

if name == 'office':
    tall((0, 0, 2.7), 23, 21)
    A = empty(0, .55, 0, (0, 0, R(-5))); S_ = laptop(4.1, 2.75, A, 11); quads([(0, 1.2, 3.96, .24)], -.042, mat('e4e0d8', .7, 0), S_)
    for i in range(3): cyl(-1.8+i*.15, -.045, 1.2, .042, .01, mat(['cf9b86', 'd8c29b', '8fb0a7'][i], .7, 0), .003, (PI/2, 0, 0), S_)
    for i, (x, z, a, c, c2, t_) in enumerate([(-1.12, 1.82, 13, '8fa9bd', 'a9bfcf', '문서'), (1.12, 1.82, -13, 'd2b684', 'e0cba3', '발표'), (0, 1.98, 0, '86a99f', 'a3c0b7', '표')]):
        D = empty(x, -.42-.26*(i == 2)-.05*i, z, (R(-7), R(-a), R(-4))); m = mat(c, .65, .12)
        shape([rrect(0, .06, 1.62, 1.36, .12)], .1, .07, m, D, .025); shape([rrect(-.46, .74, .62, .3, .08)], .1, .07, m, D, .025)
        for k in (0, 1): box(.02+.05*k, .045-.03*k, .2+.09*(1-k), 1.36, .02, 1.12, mat('fbf9f4', .88, .03), .008, (0, R(2-3*k), 0), D)
        shape([rrect(0, -.1, 1.68, 1.12, .13)], -.05, .09, mat(c2, .65, .12), D, .035); text(t_, [-.3, .3, 0][i], -.105, -.1, .4, mat('fbf8f2', .7, 0), (PI/2, 0, 0), D)

if name == 'link':
    tall((.1, 0, 2.35), 25.5, 28)
    K = empty(.05, 1.15, 0, (R(-10), 0, R(4))); box(0, .08, 1.45, 2.5, .16, 2.8, mat('d9cdb9', .8, .12), .05, parent=K)
    for i in range(3): box(.02*i, -.02-.03*i, 1.33, 2.3, .03, 2.42, mat('fbf9f4', .88, .04), .012, (0, R([1.5, -1, 0][i]), 0), K)
    box(0, -.06, 2.5, 2.42, .16, .42, mat('b98a78', .65, .08), .05, parent=K); text('7', 0, -.12, 1.22, 1.75, mat('4b5560', .7, 0), (PI/2, 0, 0), K)
    for s_ in (-1, 1): tor(s_*.72, -.05, 2.74, .12, .03, mat('a8a59e', .35, 0, .7), (0, PI/2, 0), K)
    for x, y, z, a, b in ((1.72, .6, 1.9, 24, 38), (2.05, .2, .95, -14, 62)): box(x, y, z, .95, .02, .95, mat('fbf9f4', .88, .05), .006, (R(-b), R(a), R(-12)))
    C = empty(-1.28, -1.1, .06, (0, 0, R(13))); box(0, 0, 0, 1.85, 2.4, .1, mat('b99b80', .75, .25), .05, parent=C); box(0, -.04, .07, 1.62, 2.1, .03, mat('fbf9f4', .88, .04), .01, parent=C); box(0, 1.08, .12, .66, .24, .12, mat('a8a59e', .35, 0, .7), .04, parent=C)
    for i in range(4): box(-.12*(i % 2), .52-i*.3, .092, 1.2-.24*(i % 2), .055, .014, mat(INK if i == 0 else LINE, .8, 0), .006, parent=C)
    N = empty(1.4, -1.25, .1, (0, 0, R(-9))); box(0, 0, 0, 2.05, 1.42, .1, mat('efe6d6', .8, .06), .03, parent=N)
    G = empty(0, 0, .062, (R(-90), 0, 0), N); shape([[(-.98, .67), (.98, .67), (0, -.1)]], 0, .03, mat('e2d5bf', .8, .06), G, .012); shape([heart(0, .02, .19)], -.03, .05, mat('b9705a', .6, .05), G, .004)
    P_ = [(-.58, -1.45), (-.32, -1.56), (-.06, -1.62), (.2, -1.62), (.46, -1.56)]; gold = mat('c9b083', .32, 0, .75)
    for i, (x, y) in enumerate(P_): o = tor(x, y, .3, .17, .046, gold, (R(90 if i % 2 else 14), 0, R(-6+i*4))); o.scale = (1.25, .85, 1)

if name == 'signage':
    tall((-.22, 0, 3.35), 26, 19)
    A = empty(-.5, .7, 0, (0, 0, R(9))); box(0, 0, .09, 2.3, 1.3, .18, mat('b7b3ab', .55, .04), .07, parent=A); box(0, .05, 2.45, 2.25, .26, 4.5, mat('8a8c8c', .5, .03), .1, parent=A); quads([(0, 2.5, 1.98, 4.1)], -.085, mat('fbf9f5', .7, 0), A)
    U = empty(0, -.05, 3.62, parent=A); picture(1.98, 1.86, .2, 1.8, U, -.045); lines(-.8, 2.42, (1.15, .8), .24, -.095, A, .1, '9aa3a6'); qr(0, 1.36, 1.24, -.092, A)
    F = empty(1.52, -1.0, 1.24, (R(-8), 0, R(-15))); y = phone(1.2, 2.4, F); qr(0, .12, .7, y-.004, F)
    for sx in (-1, 1):
        for sz in (-1, 1): tube([(sx*.46, y-.01, .12+sz*.28), (sx*.46, y-.01, .12+sz*.46), (sx*.28, y-.01, .12+sz*.46)], .022, mat('c79a7e', .6, 0), F, order=2)
    cyl(0, y, -.84, .13, .03, mat('d9d3c8', .6, 0), .012, (PI/2, 0, 0), F)
    Z = empty(-2.15, -.55, 0); cyl(0, 0, .34, .4, .68, mat('c9a18c', .75, .2), .08, parent=Z)
    for i in range(11):
        a = i*2.4; l_ = .75+.35*(i % 3)/2; o = ball(math.cos(a)*.24, math.sin(a)*.24, .85+l_*.42, .16, mat(['8fae98', 'a3bda6', '7c9d88'][i % 3], .65, .1), Z, (.75, .28, l_*2.5)); o.rotation_euler = (R(-24*math.sin(a)), R(28*math.cos(a)), a)

if name == 'privacy':
    tall((.42, 0, 3.05), 25, 19)
    F = empty(-.45, .4, 2.0, (R(-7), 0, R(10))); y = phone(2.1, 3.95, F); box(0, y, 1.55, .8, .014, .1, mat('c9cdcc', .8, 0), .006, parent=F)
    bubble(.2, y-.07, .82, 1.3, .66, '86a99f', F, 1, 'lines'); B_ = bubble(-.24, y-.07, -.22, 1.22, .66, 'dcd8d0', F, -1, 'none')
    tor(-.3, -.12, 0, .16, .032, mat('b9705a', .6, .03), (PI/2, 0, 0), B_); box(-.3, -.12, 0, .3, .03, .055, mat('b9705a', .6, .03), .012, (0, R(45), 0), B_); lines(0, .07, (.4, .28), .16, -.11, B_, .055, 'a19c92')
    box(-.12, y, -1.42, 1.34, .03, .34, mat('ece8e0', .8, 0), .013, parent=F); cyl(.78, y-.02, -1.42, .17, .05, mat('86a99f', .6, 0), .02, (PI/2, 0, 0), F)
    pts = [(.75+1.25*t, -.35, 2.98+.95*t+.42*math.sin(PI*t)) for t in (i/9 for i in range(8))]
    for i, p in enumerate(pts): ball(*p, .038+.004*i, mat('b7bfc0', .7, 0))
    vs = [(1, 0, 0), (-.75, .62, .1), (-.75, -.62, .1), (-.62, .1, .04), (-.62, -.1, .04), (-.62, 0, -.34)]; me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], [(0, 1, 3), (0, 4, 2), (0, 3, 5), (0, 5, 4)]); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o)
    s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .03; o.location = (2.02, -.35, 4.02); o.rotation_euler = (R(52), R(-24), R(10)); o.scale = (.8,)*3; fin(o, mat('fdfbf6', .8, .04), smooth=False)
    W = empty(1.5, -.95, .92, (R(-5), 0, R(-10))); c = [(0, .98), (-1.0, -.72), (1.0, -.72)]; rp = []
    for i, (x, z) in enumerate(c):                                   # 모서리가 둥근 경고 삼각형
        a0 = [R(30), R(150), R(270)][i]; rp += [(x*.8+.2*math.cos(a0+R(120)*k/8), z*.8+.2*math.sin(a0+R(120)*k/8)) for k in range(9)]
    shape([rp], 0, .34, mat('cc8f78', .55, .08), W, .1); box(0, -.2, .1, .15, .06, .6, mat('fbf8f2', .7, 0), .03, parent=W); ball(0, -.2, -.42, .1, mat('fbf8f2', .7, 0), W, (1, .5, 1))

if name == 'mirror':
    tall((.1, 0, 3.05), 26.5, 20)
    A = empty(.35, .7, 0, (0, 0, R(-5))); box(0, .1, .06, 1.6, 1.1, .12, mat('c9c6c0', .45, .02), .05, parent=A); box(0, .22, .75, .5, .12, 1.4, mat('c9c6c0', .45, .02), .05, parent=A)
    S_ = empty(0, 0, 2.55, (R(-4), 0, 0), A); box(0, .04, 0, 4.3, .16, 2.75, mat('8a8884', .5, .02), .07, parent=S_); picture(4.06, 2.5, 0, 2.6, S_, -.045)
    F = empty(-1.72, -.95, 1.22, (R(-7), 0, R(11))); phone(1.2, 2.4, F); picture(1.04, 2.0, .35, 1.75, F, -.078, cz=-.06)
    for i, r_ in enumerate((.28, .52, .76)): tube([(-1.72+r_*math.cos(a), -.95, 2.72+r_*math.sin(a)) for a in (PI*.14+PI*.4*k/12 for k in range(13))], .05, mat(['c08a74', 'cda08c', 'dbb9a9'][i], .6, .05))
    ball(-1.66, -.95, 2.76, .075, mat('c08a74', .6, .05))

if name == 'tree':
    tall((0, 0, 1.55), 27.5, 40)
    cyl(0, 0, .12, 2.75, .26, mat('b4c4a6', .8, .3), .11); cyl(0, 0, .02, 2.95, .06, mat('d9cfbd', .85, .1), .025); G = empty(0, 0, .25)
    N_ = [(0, -1.75), (-1.02, -.5), (1.02, -.5), (-1.92, .82), (-.66, 1.0), (.66, 1.0), (1.92, .82)]
    for a, b in ((0, 1), (0, 2), (1, 3), (1, 4), (2, 5), (2, 6)):
        (x0, y0), (x1, y1) = N_[a], N_[b]; o = tube([(x0+(x1-x0)*t, y0+(y1-y0)*(t*t*(3-2*t))-.38*(1-t)*0-.35, .0) for t in (i/12 for i in range(13))], .11, mat('f1e8d6', .85, .12), G); o.scale = (1, 1, .35)
    for i, (x, y) in enumerate(N_): house(x, y, [.62, .54, .54, .47, .47, .47, .47][i], ['c4806c', '8fa9bd', 'd2b684', '86a99f', 'c79a86', 'a8a3bd', '8fa9bd'][i], G, [0, 8, -8, 12, 4, -4, -12][i])
    for x, y, s_ in ((-1.35, -1.55, .46), (1.45, -1.5, .5), (0, .1, .42), (-1.25, 1.9, .5), (1.3, 1.9, .46), (0, 2.1, .52), (-2.25, -.3, .4), (2.28, -.35, .42)): tree(x, y, s_, G)

if name == 'cover':
    stage('f4f1ea', 1920, 1080, (0, 0, 1.45), 13.6, 19)
    V = empty(2.02, .1, 0, (0, 0, R(-4))); zf = lambda u: .12+.16*abs(((u*2) % 1)*2-1)*-1+.16
    surf(lambda u, v: zf(u), 3.75, 2.5, mat('b7c9ae', .82, .12), 64, 8, .06, V)
    for pts in ([(-1.8, -.72), (-1.1, -.55), (-.5, -.8), (.2, -.62), (.9, -.85), (1.8, -.6)], [(-.55, -.8), (-.72, -1.2)], [(.55, -.74), (.35, -1.2)], [(1.2, -.74), (1.35, .1), (1.8, .4)]):
        o = tube([(x, y, zf((x+1.875)/3.75)+.012) for x, y in pts], .075, mat('f4ebda', .85, .1), V); o.scale = (1, 1, 1)
    house(-.92, .35, .74, '8fa9bd', V, 8, z=.2); house(.98, .35, .74, '86a99f', V, -8, z=.2); house(.02, -.12, .9, 'c98a72', V, z=.2); tree(-1.62, -.12, .78, V); tree(1.66, -.1, .7, V)
    Z = empty(.02, -.05, 2.0, (0, 0, R(4)), V); a = [(.46*math.sin(t), .72+.46*math.cos(t)) for t in (R(-122)+R(244)*i/40 for i in range(41))]
    shape([a+[(0, -.14)]], 0, .2, mat('c4735e', .5, .07), Z, .06); shape([heart(0, .74, .27)], -.115, .05, mat('fbf5ea', .7, .04), Z, .006)

if name == 'cover-night':
    stage('8f98a1', 1920, 1080, (0, 0, 1.45), 13.6, 17, dusk=True)
    V = empty(2.02, .1, 0, (0, 0, R(-4))); cyl(0, .1, .05, 1.98, .12, mat('93a196', .85, .2), .05, parent=V)
    house(-.92, .35, .74, '8499ab', V, 8, True, .1); house(.98, .35, .74, '87a099', V, -8, True, .1); house(.02, -.12, .9, 'b58f7e', V, 0, True, .1); tree(-1.62, -.12, .78, V, dusk=True); tree(1.66, -.1, .7, V, dusk=True)
    pts = heart(.02, 2.62, .78, 34); wire = mat('5f6872', .7, 0); tube([(x, .55, z) for x, z in pts], .009, wire, V, True); bulb = glow('ffe2b8', 3.2)
    for x, z in pts: ball(x, .55, z, .036, bulb, V)

bpy.ops.render.render(write_still=True)
