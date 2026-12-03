"""Vulpea si cadoul cazut din sanie -- storyboard in 6 cadre, stil animatie 2D plat (cel look): culori plate,
gradienturi, lumini difuze, fara contur. Doar numpy + Pillow."""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, SS = 1280, 720, 2
OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'
os.makedirs(OUT, exist_ok=True)

def rgb(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(ch * 2 for ch in h)
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

class P:
    def __init__(s, top, bot, seed=0):
        t, b = np.array(rgb(top), float), np.array(rgb(bot), float)
        v = np.linspace(0, 1, H * SS)[:, None, None]
        arr = (t * (1 - v) + b * v) * np.ones((1, W * SS, 1))
        s.im = Image.fromarray(arr.astype(np.uint8), 'RGB')
        s.d = ImageDraw.Draw(s.im)
        s.rng = np.random.default_rng(seed)
    def _s(s, pts): return [(x * SS, y * SS) for x, y in pts]
    def _ov(s, fn, a):
        o = Image.new('RGBA', s.im.size, (0, 0, 0, 0)); fn(ImageDraw.Draw(o)); 
        if a < 255: o.putalpha(o.getchannel('A').point(lambda v: v * a // 255))
        s.im.paste(o, mask=o)
    def poly(s, pts, c, a=255):
        c = rgb(c) if isinstance(c, str) else c
        if a == 255: s.d.polygon(s._s(pts), fill=c)
        else: s._ov(lambda d: d.polygon(s._s(pts), fill=c + (255,)), a)
    def ell(s, cx, cy, rx, ry, c, a=255):
        c = rgb(c) if isinstance(c, str) else c
        box = [(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS]
        if a == 255: s.d.ellipse(box, fill=c)
        else: s._ov(lambda d: d.ellipse(box, fill=c + (255,)), a)
    def circ(s, x, y, r, c, a=255): s.ell(x, y, r, r, c, a)
    def rr(s, x0, y0, x1, y1, r, c, a=255):
        c = rgb(c) if isinstance(c, str) else c
        box = [x0 * SS, y0 * SS, x1 * SS, y1 * SS]
        if a == 255: s.d.rounded_rectangle(box, r * SS, fill=c)
        else: s._ov(lambda d: d.rounded_rectangle(box, r * SS, fill=c + (255,)), a)
    def line(s, pts, c, w, a=255):
        c = rgb(c) if isinstance(c, str) else c
        P_ = s._s(pts)
        def f(d):
            d.line(P_, fill=c + (255,), width=int(w * SS), joint='curve')
            for x, y in (P_[0], P_[-1]): d.ellipse([x - w * SS / 2, y - w * SS / 2, x + w * SS / 2, y + w * SS / 2], fill=c + (255,))
        s._ov(f, a)
    def glow(s, x, y, r, c, a=0.8, p=2.2):
        c = rgb(c) if isinstance(c, str) else c
        x0, y0, x1, y1 = int((x - r) * SS), int((y - r) * SS), int((x + r) * SS), int((y + r) * SS)
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        d = np.sqrt((xx - x * SS) ** 2 + (yy - y * SS) ** 2) / (r * SS)
        al = (np.clip(1 - d, 0, 1) ** p * a * 255).astype(np.uint8)
        m = Image.fromarray(al, 'L'); col = Image.new('RGB', m.size, c)
        s.im.paste(col, (x0, y0), m)
    def ridge(s, y0, comps, c, x0=-10, x1=W + 10):
        xs = np.linspace(x0, x1, 120)
        ys = y0 + sum(a * np.sin(xs / f + ph) for a, f, ph in comps)
        s.poly([(x, y) for x, y in zip(xs, ys)] + [(x1, H + 10), (x0, H + 10)], c)
        return lambda x: y0 + sum(a * math.sin(x / f + ph) for a, f, ph in comps)
    def stars(s, n, ymax, c='#fff6d6', rmax=2.4, avoid=()):
        for _ in range(n):
            x, y = s.rng.uniform(0, W), s.rng.uniform(0, ymax)
            if any((x - ax) ** 2 + (y - ay) ** 2 < ar ** 2 for ax, ay, ar in avoid): continue
            r = s.rng.uniform(0.8, rmax); s.circ(x, y, r, c, int(s.rng.uniform(120, 255)))
        for _ in range(max(2, n // 14)):
            x, y = s.rng.uniform(0, W), s.rng.uniform(0, ymax * 0.8)
            if any((x - ax) ** 2 + (y - ay) ** 2 < ar ** 2 for ax, ay, ar in avoid): continue
            s.sparkle(x, y, s.rng.uniform(7, 13), c)
    def sparkle(s, x, y, r, c='#fff6d6', a=230):
        s.poly([(x, y - r), (x + r * .18, y - r * .18), (x + r, y), (x + r * .18, y + r * .18), (x, y + r),
                (x - r * .18, y + r * .18), (x - r, y), (x - r * .18, y - r * .18)], c, a)
    def snow(s, n, ymax=H, c='#ffffff'):
        for _ in range(n):
            s.circ(s.rng.uniform(0, W), s.rng.uniform(0, ymax), s.rng.uniform(1.5, 4.2), c, int(s.rng.uniform(110, 230)))
    def pine(s, x, base, h, c='#1d4d44', hi='#2c6f5f', snowc='#e8eeff', snow=True):
        w = h * 0.42
        s.rr(x - h * .03, base - h * .12, x + h * .03, base, 2, '#4a3328')
        for i in range(4):
            top = base - h * (0.16 + i * 0.22 + 0.34); bot = base - h * (0.1 + i * 0.2); ww = w * (1 - i * 0.2)
            s.poly([(x, top), (x + ww, bot), (x - ww, bot)], c)
            s.poly([(x, top), (x - ww, bot), (x - ww * .25, bot)], hi, 255)
            if snow: s.poly([(x, top), (x + ww * .42, top + (bot - top) * .42), (x + ww * .12, top + (bot - top) * .36),
                             (x - ww * .1, top + (bot - top) * .46), (x - ww * .42, top + (bot - top) * .42)], snowc)
    def house(s, x, base, w=300, h=170, lit=True):
        s.rr(x - w / 2, base - h, x + w / 2, base, 4, '#7a4a3c')
        s.rr(x - w / 2, base - h, x - w / 2 + w * .16, base, 4, '#6a3f33')
        s.poly([(x - w / 2 - 22, base - h + 6), (x, base - h - 110), (x + w / 2 + 22, base - h + 6)], '#2e3a63')
        s.poly([(x - w / 2 - 22, base - h + 6), (x, base - h - 110), (x + w / 2 + 22, base - h + 6),
                (x + w / 2 + 22, base - h - 6), (x, base - h - 122), (x - w / 2 - 22, base - h - 6)], '#eef3ff')
        s.rr(x + w * .24, base - h - 105, x + w * .36, base - h - 30, 2, '#5a352c')
        s.rr(x + w * .22, base - h - 112, x + w * .38, base - h - 100, 3, '#eef3ff')
        for wx in (x - w * .27, x + w * .1):
            if lit: s.glow(wx + 34, base - h / 2 - 10, 120, '#ffb347', .45)
            s.rr(wx, base - h * .72, wx + 68, base - h * .3, 4, '#ffd36b' if lit else '#38476e')
            s.line([(wx + 34, base - h * .72), (wx + 34, base - h * .3)], '#9b6a3a', 4)
            s.line([(wx, base - h * .51), (wx + 68, base - h * .51)], '#9b6a3a', 4)
        s.rr(x - 20, base - h * .5, x + 20, base, 4, '#3b2a4a')
    def kid(s, x, y, k=1.0, arms=((-52, -52), (52, -52)), walk=0, look=0, scarf='#2f9b6a', back=False, mouth='smile'):
        """front-facing child, feet at (x, y). arms: ((lx,ly),(rx,ry)) hand offsets from shoulders (px*k)."""
        f = lambda dx, dy: (x + dx * k, y + dy * k)
        s.ell(x, y + 2 * k, 46 * k, 9 * k, (0, 0, 0), 60)
        for sg, wo in ((-1, walk), (1, -walk)):
            s.rr(*f(sg * 22 - 11, -52 + wo * .3), *f(sg * 22 + 11, -6 + wo), 5 * k, '#2c3a6b')
            s.ell(*f(sg * 22 + 2, -4 + wo), 17 * k, 9 * k, '#6b3f2a')
        s.rr(*f(-40, -126), *f(40, -42), 24 * k, '#d64545')
        s.rr(*f(-40, -70), *f(40, -62), 3 * k, '#a62d38')
        for i in range(3): s.circ(*f(0, -112 + i * 18), 3.2 * k, '#fff3d6')
        for sg, (hx, hy) in zip((-1, 1), arms):
            sh = f(sg * 36, -112); hd = f(sg * 36 + hx, -112 - hy * -1 if False else -112 + hy + 52)
            s.line([sh, (sh[0] + (hd[0] - sh[0]) * .5 + sg * 6 * k, (sh[1] + hd[1]) / 2), hd], '#d64545', 20 * k)
            s.circ(*hd, 10 * k, '#f6c9a0')
        s.rr(*f(-30, -136), *f(30, -114), 10 * k, scarf)
        s.rr(*f(14, -128), *f(32, -86), 7 * k, scarf); s.rr(*f(16, -100), *f(30, -92), 2, '#fff3d6', 140)
        hx, hy = x + look * 4 * k, y - 170 * k
        s.circ(hx, hy, 33 * k, '#f6c9a0')
        s.ell(hx, hy - 19 * k, 33 * k, 15 * k, '#7a4a2a')
        if not back:
            for sg in (-1, 1):
                s.ell(hx + sg * 12 * k + look * 2 * k, hy + 2 * k, 3.6 * k, 4.6 * k, '#2a2236')
                s.circ(hx + sg * 12 * k + look * 2 * k + 1, hy, 1.2 * k, '#fff')
                s.circ(hx + sg * 21 * k, hy + 13 * k, 6 * k, '#ff8fa0', 130)
            if mouth == 'smile': s.line([(hx - 8 * k, hy + 15 * k), (hx, hy + 20 * k), (hx + 8 * k, hy + 15 * k)], '#b0453f', 2.6 * k)
            elif mouth == 'o': s.ell(hx, hy + 18 * k, 4 * k, 5 * k, '#b0453f')
        s.poly([(hx - 36 * k, hy - 12 * k), (hx + 36 * k, hy - 12 * k), (hx + 24 * k, hy - 44 * k), (hx - 26 * k, hy - 46 * k)], '#d64545')
        s.ell(hx, hy - 44 * k, 28 * k, 14 * k, '#d64545')
        s.rr(hx - 38 * k, hy - 20 * k, hx + 38 * k, hy - 5 * k, 7 * k, '#fff3d6')
        s.circ(hx + 4 * k, hy - 58 * k, 10 * k, '#fff3d6')
    def fox(s, x, y, k=1.0, mode='sit', shiver=False, scarf=None, flip=1):
        O, D, Wt = '#e8772e', '#b9531f', '#fff1dc'
        X = lambda dx: x + dx * k * flip
        s.ell(x, y + 3 * k, 80 * k, 10 * k, (0, 0, 0), 55)
        if mode == 'sleep':
            s.ell(X(0), y - 34 * k, 78 * k, 38 * k, O)
            s.ell(X(-10), y - 20 * k, 62 * k, 20 * k, Wt, 255)
            s.ell(X(40), y - 14 * k, 54 * k, 26 * k, O)               # tail curling in front
            s.ell(X(78), y - 14 * k, 20 * k, 18 * k, Wt)
            s.circ(X(-52), y - 40 * k, 28 * k, O)
            s.poly([(X(-70), y - 62 * k), (X(-62), y - 94 * k), (X(-46), y - 62 * k)], D)
            s.poly([(X(-52), y - 62 * k), (X(-40), y - 92 * k), (X(-28), y - 58 * k)], D)
            s.ell(X(-72), y - 32 * k, 14 * k, 10 * k, Wt); s.circ(X(-84), y - 33 * k, 3.6 * k, '#2a2236')
            s.line([(X(-62), y - 44 * k), (X(-52), y - 40 * k)], '#2a2236', 2.6 * k)
            s.line([(X(-44), y - 44 * k), (X(-35), y - 41 * k)], '#2a2236', 2.6 * k)
        else:
            sh = (math.sin(y) * 2) if shiver else 0
            s.ell(X(46), y - 26 * k, 62 * k, 24 * k, O); s.ell(X(98), y - 36 * k, 22 * k, 17 * k, Wt)   # tail
            s.ell(X(4 + sh), y - 62 * k, 40 * k, 58 * k, O)                                             # body
            s.ell(X(-8 + sh), y - 50 * k, 24 * k, 40 * k, Wt)
            s.ell(X(-16), y - 8 * k, 20 * k, 10 * k, D); s.ell(X(24), y - 8 * k, 20 * k, 10 * k, D)
            hx, hy = X(-6 + sh), y - 138 * k
            s.poly([(hx - 38 * k * flip, hy - 6 * k), (hx - 32 * k * flip, hy - 62 * k), (hx - 6 * k * flip, hy - 28 * k)], O)
            s.poly([(hx + 38 * k * flip, hy - 6 * k), (hx + 32 * k * flip, hy - 62 * k), (hx + 6 * k * flip, hy - 28 * k)], O)
            s.poly([(hx - 30 * k * flip, hy - 14 * k), (hx - 28 * k * flip, hy - 48 * k), (hx - 12 * k * flip, hy - 26 * k)], D)
            s.poly([(hx + 30 * k * flip, hy - 14 * k), (hx + 28 * k * flip, hy - 48 * k), (hx + 12 * k * flip, hy - 26 * k)], D)
            s.ell(hx, hy, 42 * k, 34 * k, O)
            s.poly([(hx - 42 * k, hy + 6 * k), (hx, hy + 44 * k), (hx + 42 * k, hy + 6 * k), (hx, hy - 4 * k)], Wt)
            s.circ(hx, hy + 38 * k, 6 * k, '#2a2236')
            for sg in (-1, 1):
                s.ell(hx + sg * 17 * k, hy - 4 * k, 4.5 * k, 6 * k, '#2a2236'); s.circ(hx + sg * 17 * k + 1, hy - 6 * k, 1.5 * k, '#fff')
            if scarf:
                s.rr(hx - 44 * k, y - 112 * k, hx + 44 * k, y - 92 * k, 9 * k, scarf)
                s.rr(hx + 18 * k, y - 104 * k, hx + 40 * k, y - 60 * k, 8 * k, scarf)
    def sleigh(s, x, y, k=1.0):
        s.glow(x - 40 * k, y, 260 * k, '#ffd36b', .35)
        s.line([(x - 90 * k, y + 52 * k), (x + 100 * k, y + 54 * k), (x + 138 * k, y + 20 * k)], '#c9a24a', 7 * k)
        for dx in (-50, 40): s.line([(x + dx * k, y + 30 * k), (x + dx * k, y + 52 * k)], '#c9a24a', 5 * k)
        s.poly([(x - 100 * k, y - 20 * k), (x + 110 * k, y - 20 * k), (x + 140 * k, y - 50 * k), (x + 100 * k, y + 36 * k), (x - 70 * k, y + 36 * k)], '#c93a3a')
        s.poly([(x - 100 * k, y - 20 * k), (x + 110 * k, y - 20 * k), (x + 104 * k, y - 8 * k), (x - 96 * k, y - 8 * k)], '#e8b94a')
        s.ell(x - 40 * k, y - 44 * k, 32 * k, 34 * k, '#d64545'); s.circ(x - 40 * k, y - 86 * k, 17 * k, '#f6c9a0')
        s.poly([(x - 58 * k, y - 92 * k), (x - 22 * k, y - 92 * k), (x - 16 * k, y - 130 * k)], '#d64545')
        s.ell(x - 40 * k, y - 76 * k, 16 * k, 12 * k, '#fff'); s.circ(x - 16 * k, y - 132 * k, 7 * k, '#fff')
        s.rr(x - 58 * k, y - 96 * k, x - 22 * k, y - 88 * k, 3, '#fff')
        s.ell(x + 50 * k, y - 40 * k, 40 * k, 38 * k, '#8a5a3a'); s.line([(x + 30 * k, y - 66 * k), (x + 70 * k, y - 66 * k)], '#e8b94a', 5 * k)
    def deer(s, x, y, k=1.0, lead=False):
        B = '#8a5a3a'
        s.ell(x, y, 46 * k, 22 * k, B); s.ell(x - 16 * k, y + 6 * k, 30 * k, 12 * k, '#fff1dc', 200)
        s.line([(x - 30 * k, y + 12 * k), (x - 70 * k, y + 34 * k), (x - 96 * k, y + 28 * k)], B, 9 * k)
        s.line([(x + 30 * k, y + 12 * k), (x + 66 * k, y + 28 * k), (x + 96 * k, y + 14 * k)], B, 9 * k)
        s.line([(x - 46 * k, y - 8 * k), (x - 70 * k, y - 38 * k)], B, 13 * k)
        s.ell(x - 82 * k, y - 46 * k, 20 * k, 15 * k, B)
        s.circ(x - 100 * k, y - 44 * k, 6 * k, '#e63946' if lead else '#2a2236')
        s.line([(x - 76 * k, y - 60 * k), (x - 70 * k, y - 84 * k), (x - 56 * k, y - 94 * k)], '#c9a24a', 4 * k)
        s.line([(x - 70 * k, y - 84 * k), (x - 82 * k, y - 96 * k)], '#c9a24a', 3 * k)
        s.circ(x - 84 * k, y - 50 * k, 2.6 * k, '#fff')
    def gift(s, x, y, k=1.0, rot=0):
        c, r = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        T = lambda dx, dy: (x + (dx * c - dy * r) * k, y + (dx * r + dy * c) * k)
        s.poly([T(-26, -22), T(26, -22), T(26, 24), T(-26, 24)], '#3d7ee6')
        s.poly([T(-30, -34), T(30, -34), T(30, -20), T(-30, -20)], '#2f66c4')
        s.poly([T(-5, -34), T(5, -34), T(5, 24), T(-5, 24)], '#ffd36b')
        s.poly([T(-30, -30), T(30, -30), T(30, -24), T(-30, -24)], '#ffd36b')
        s.circ(*T(-9, -42), 9 * k, '#ffd36b'); s.circ(*T(9, -42), 9 * k, '#ffd36b'); s.circ(*T(0, -36), 5 * k, '#e8a92a')
    def save(s, name):
        im = s.im.resize((W, H), Image.LANCZOS); im.save(f'{OUT}/{name}.png'); return im

NIGHT = ('#0b1433', '#34508f')
SNOW, SNOWSH = '#eaf0ff', '#b4c3ea'
panels = []

# ============ 1. fereastra
p = P('#1a1630', '#2a2142', 1)
p.rr(300, 60, 980, 560, 26, '#0a1230')
sky = P(*NIGHT, 2); sky.stars(120, 330, avoid=[(760, 140, 90)]); sky.glow(760, 140, 260, '#a9b9ff', .3)
sky.circ(760, 140, 58, '#fff4cf'); sky.circ(742, 126, 13, '#f2e3b3'); sky.circ(780, 160, 9, '#f2e3b3')
sky.ridge(430, [(26, 90, 0), (14, 40, 2)], '#c3d0f5'); sky.ridge(470, [(20, 70, 1), (10, 33, 3)], SNOW)
for px, b, h in ((420, 470, 130), (880, 480, 150), (520, 490, 90)): sky.pine(px, b, h)
sky.house(640, 500, 140, 80, True); sky.snow(60, 540)
win = sky.im.resize((680 * SS, 500 * SS)).crop((0, 0, 680 * SS, 500 * SS))
src = sky.im.crop((300 * SS, 60 * SS, 980 * SS, 560 * SS)); mask = Image.new('L', src.size, 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, src.size[0], src.size[1]], 26 * SS, fill=255)
p.im.paste(src, (300 * SS, 60 * SS), mask)
for x0, y0, x1, y1 in ((300, 60, 980, 560),): p.line([(640, 60), (640, 560)], '#3a2a1a', 14); p.line([(300, 300), (980, 300)], '#3a2a1a', 14)
p.rr(280, 548, 1000, 584, 8, '#4a3a2e'); p.rr(280, 548, 1000, 556, 6, '#6b5645')
p.glow(160, 470, 360, '#ffb347', .22)
p.rr(120, 520, 210, 720, 10, '#2a2238'); p.poly([(110, 440), (220, 440), (240, 520), (90, 520)], '#ffcf70')   # lampa
p.rr(40, 650, 80, 720, 6, '#d64545')
p.ell(640, 760, 330, 150, '#1a1430'); p.rr(430, 560, 850, 730, 50, '#7c2a38')                              # fotoliu / umeri
p.rr(520, 680, 760, 730, 20, '#6a2230')
p.circ(640, 540, 72, '#7a4a2a'); p.ell(640, 482, 74, 50, '#d64545'); p.rr(566, 496, 714, 526, 14, '#fff3d6'); p.circ(640, 436, 22, '#fff3d6')
p.poly([(572, 500), (708, 500), (680, 440), (600, 440)], '#d64545')
panels.append(('1', p.save('1'), 'În noaptea de Ajun, Mia nu poate adormi\nși se uită pe fereastră la stele.'))

# ============ 2. sania
p = P(*NIGHT, 3); p.stars(170, 380, avoid=[(260, 120, 120)]); p.glow(260, 120, 300, '#a9b9ff', .28)
p.circ(260, 120, 64, '#fff4cf'); p.circ(240, 104, 14, '#f2e3b3'); p.circ(284, 140, 9, '#f2e3b3')
f1 = p.ridge(520, [(26, 110, 0), (14, 47, 1)], '#7e92c9'); f2 = p.ridge(580, [(22, 90, 2), (12, 31, 4)], '#c3d0f5')
f3 = p.ridge(640, [(14, 130, 0), (8, 45, 1)], SNOW)
for px, b, h in ((980, 580, 190), (1090, 600, 230), (1190, 590, 170), (900, 600, 120)): p.pine(px, b, h)
p.house(330, 645, 300, 170, True); p.snow(80)
for i in range(20): p.circ(820 + i * 22, 190 - i * 2.2 + 20 * math.sin(i / 2), 4 - i * .12, '#ffe6a0', 230 - i * 10)
p.deer(820, 200, 1.0, True); p.deer(990, 215, 1.05); p.line([(870, 210), (950, 215)], '#c9a24a', 3)
p.line([(1040, 215), (1100, 225)], '#c9a24a', 3); p.sleigh(1170, 230, 0.95)
p.gift(1030, 400, 0.9, 25)
for dx in (-22, 0, 22): p.line([(1030 + dx, 290 + abs(dx)), (1030 + dx, 340)], '#ffffff', 3, 120)
p.sparkle(990, 360, 12); p.sparkle(1085, 440, 9)
panels.append(('2', p.save('2'), 'Pe cer trece sania lui Moș Crăciun.\nPe nesimțite, un cadou alunecă din sac…'))

# ============ 3. cadoul cade
p = P(*NIGHT, 4); p.stars(110, 280); p.glow(960, 90, 260, '#a9b9ff', .25); p.circ(960, 90, 50, '#fff4cf')
p.ridge(430, [(30, 120, 1), (12, 40, 0)], '#7e92c9'); p.ridge(520, [(16, 100, 2)], '#c3d0f5')
for px, b, h in ((100, 560, 250), (210, 590, 170), (1150, 570, 260), (1240, 600, 190)): p.pine(px, b, h)
p.ridge(600, [(10, 160, 0), (6, 50, 2)], SNOW)
p.pine(560, 640, 470, '#1a463e', '#2a6a5a')
p.ell(700, 720, 420, 90, SNOWSH, 255); p.ell(700, 712, 420, 80, SNOW)
p.fox(520, 668, 1.0, 'sleep')
p.glow(860, 690, 170, '#ffffff', .6)
for dx, dy, r in ((-60, -30, 24), (50, -50, 30), (90, -14, 22), (-20, -70, 20), (10, -20, 34), (-90, 0, 16)): p.circ(860 + dx, 690 + dy, r, '#ffffff', 230)
p.gift(860, 672, 1.05, -12)
for dx in (-30, 0, 30): p.line([(860 + dx, 330 + abs(dx)), (860 + dx, 420)], '#ffffff', 3, 110)
p.sparkle(800, 610, 14, '#ffe6a0'); p.sparkle(930, 620, 10, '#ffe6a0'); p.sparkle(900, 560, 8, '#ffe6a0')
for i in range(3): p.line([(500 + i * 28, 570), (500 + i * 28 + 4, 560)], '#fff', 2, 0)
p.snow(60)
panels.append(('3', p.save('3'), 'Cadoul aterizează în zăpadă,\nlângă un pui de vulpe adormit sub brad.'))

# ============ 4. Mia iese
p = P(*NIGHT, 5); p.stars(120, 330, avoid=[(1020, 110, 100)]); p.glow(1020, 110, 280, '#a9b9ff', .28); p.circ(1020, 110, 58, '#fff4cf')
p.ridge(430, [(26, 100, 0), (14, 41, 2)], '#7e92c9'); p.ridge(500, [(18, 85, 1)], '#c3d0f5')
for px, b, h in ((120, 520, 230), (260, 540, 160), (760, 520, 190), (1180, 530, 250), (1260, 540, 180), (560, 520, 130)): p.pine(px, b, h)
p.ridge(580, [(12, 150, 1), (8, 52, 3)], SNOW)
p.ridge(650, [(12, 120, 0)], '#dbe5ff')
p.house(160, 560, 240, 140, True)
for i in range(7): p.ell(250 + i * 70, 650 + (i % 2) * 22, 16, 7, SNOWSH, 255)
p.glow(700, 560, 280, '#ffd36b', .5, 2.0)
p.kid(700, 660, 1.25, arms=((-30, 40), (46, 8)), walk=14, look=1)
p.line([(765, 560), (772, 520)], '#8a8a8a', 3)                                                             # felinar
p.rr(755, 530, 790, 580, 6, '#ffe6a0'); p.rr(752, 522, 793, 534, 4, '#4a4a4a'); p.rr(752, 578, 793, 588, 4, '#4a4a4a')
p.glow(772, 556, 120, '#fff0b0', .9); p.snow(70)
panels.append(('4', p.save('4'), 'Mia își pune căciula, ia felinarul\nși iese tiptil în zăpadă.'))

# ============ 5. fularul
p = P(*NIGHT, 6); p.stars(80, 260); p.ridge(450, [(24, 100, 0), (12, 40, 2)], '#7e92c9'); p.ridge(530, [(14, 110, 1)], '#c3d0f5')
for px, b, h in ((80, 600, 360), (1200, 600, 400), (1080, 610, 250)): p.pine(px, b, h)
p.ridge(600, [(10, 150, 0)], SNOW); p.ell(640, 760, 900, 190, SNOW)
p.glow(640, 560, 520, '#ffd36b', .5, 1.8)
p.fox(860, 640, 1.9, 'sit', shiver=True, scarf='#2f9b6a', flip=-1)
p.kid(470, 650, 2.0, arms=((-20, 10), (96, -16)), look=1, scarf='#d6d6d6', mouth='smile')
p.gift(150, 640, 1.5, -10)
for sg in (-1, 1):
    for i in range(2): p.line([(860 + sg * (100 + i * 14), 470 + i * 24), (860 + sg * (112 + i * 14), 480 + i * 24)], '#ffffff', 3, 0)
p.sparkle(870, 330, 16, '#ffe6a0'); p.sparkle(1020, 420, 10, '#ffe6a0'); p.snow(60)
panels.append(('5', p.save('5'), 'Vulpea tremură de frig.\nMia își dă fularul și o învelește.'))

# ============ 6. dimineata
p = P('#ff9b73', '#ffe2a8', 7)
p.glow(960, 330, 560, '#fff2c0', .9, 1.6); p.circ(960, 330, 78, '#fff6dc')
p.ridge(430, [(26, 110, 0), (14, 44, 2)], '#f1a99a'); p.ridge(500, [(18, 95, 1)], '#f7d0c0')
for px, b, h in ((100, 560, 260), (210, 580, 180), (1200, 560, 280), (1110, 590, 190)): p.pine(px, b, h, '#2c5a4b', '#3f7a64', '#fff1e6')
p.ridge(580, [(12, 150, 1), (8, 50, 3)], '#fff1e6'); p.ridge(660, [(10, 110, 0)], '#ffe4d0')
p.house(250, 600, 260, 150, False)
for i in range(4): p.ell(300 + i * 18, 280 - i * 40, 20 + i * 8, 14 + i * 5, '#ffffff', 150)
p.fox(790, 660, 1.5, 'sit', scarf='#2f9b6a', flip=-1)
p.kid(540, 664, 1.55, arms=((-26, 8), (60, -8)), look=1, scarf='#d6d6d6')
p.gift(1010, 650, 1.2, 0)
p.glow(1010, 560, 140, '#fff3a0', .8)
for i, (dx, dy, r) in enumerate(((0, -90, 16), (-34, -130, 11), (30, -150, 9), (-6, -190, 13))): p.sparkle(1010 + dx, 640 + dy, r, '#fff8c0', 255)
p.snow(50, 600, '#ffffff')
p.d.text((W * SS // 2, 84 * SS), 'Crăciun fericit!', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 84 * SS), fill=(255, 255, 255), anchor='mm', stroke_width=5 * SS, stroke_fill=(214, 69, 69))
panels.append(('6', p.save('6'), 'Dimineața, vulpea are un prieten, un fular nou…\nși cel mai frumos cadou: unul dăruit.'))

# ============ storyboard sheet
CW, CH, M, CAP = 640, 360, 28, 74
cols, rows = 2, 3
SW, SH = cols * CW + (cols + 1) * M, 120 + rows * (CH + CAP + M)
sheet = Image.new('RGB', (SW, SH), (252, 246, 235)); d = ImageDraw.Draw(sheet)
ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 46)
fc = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
fn = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
d.text((SW // 2, 62), 'Vulpea și cadoul căzut din sanie', font=ft, fill=(60, 40, 60), anchor='mm')
for i, (n, im, cap) in enumerate(panels):
    cx, cy = M + (i % cols) * (CW + M), 120 + (i // cols) * (CH + CAP + M)
    sheet.paste(im.resize((CW, CH), Image.LANCZOS), (cx, cy))
    d.rounded_rectangle([cx - 3, cy - 3, cx + CW + 3, cy + CH + 3], 4, outline=(60, 40, 60), width=3)
    d.ellipse([cx - 16, cy - 16, cx + 24, cy + 24], fill=(214, 69, 69)); d.text((cx + 4, cy + 4), n, font=fn, fill='white', anchor='mm')
    d.multiline_text((cx + 6, cy + CH + 14), cap, font=fc, fill=(70, 50, 70), spacing=6)
sheet.save(f'{OUT}/storyboard.png')

# ============ animatie (crossfade + zoom lent)
frames = []
for n, im, _ in panels:
    for t in range(14):
        z = 1 + 0.04 * t / 13; w, h = int(W / z), int(H / z)
        frames.append(im.crop(((W - w) // 2, (H - h) // 2, (W + w) // 2, (H + h) // 2)).resize((640, 360), Image.LANCZOS))
    nxt = panels[(int(n)) % 6][1].resize((640, 360), Image.LANCZOS)
    for t in range(1, 5): frames.append(Image.blend(frames[-1], nxt, t / 5))
frames[0].save(f'{OUT}/povestea.gif', save_all=True, append_images=frames[1:], duration=130, loop=0, optimize=True)
print('gata', SW, SH)
