"""Povestea: In noaptea de Craciun, Mos Craciun trece pe deasupra satului; un copil il asteapta langa omul de zapada.
Child's crayon drawing, made with claude-drawing's crayon library."""
import os, sys, time
sys.path.insert(0, os.path.expanduser('~/.claude/skills/claude-drawing/lib'))
import numpy as np
from crayon import Crayon
from core import spline

out = sys.argv[1] if len(sys.argv) > 1 else 'craciun.jpg'
c = Crayon(1920, 1080, seed=24)
C, rng = c.C, c.rng
c.paper()

def arc(cx, cy, rx, ry, a0, a1, n=40):
    t = np.radians(np.linspace(a0, a1, n))
    return np.stack([cx + rx * np.cos(t), cy - ry * np.sin(t)], 1)
def U(*ms): return np.maximum.reduce([np.asarray(m, np.float32) for m in ms])
def fill(shape, col, ang=30, w=16, d=0.8, mess=0.4, **kw):
    c.scribble(c.mask(shape), C[col], angle=ang, width=w, density=d, pressure=0.9, reach=None, mess=mess, **kw)

objs = []
def outline(shape, col='black', w=8):
    c.line(shape, C[col], width=w, closed=True); objs.append(c.mask(shape)); return shape

# ---------------- outlines
moon = outline(c.circle(880, 250, 62, lumpy=0.03), 'orange')
# house
house = outline(c.rect(150, 520, 470, 735, skew=4))
roof = outline(c.poly([(112, 532), (310, 392), (508, 532)]))
chim = outline(c.poly([(390, 440), (392, 372), (436, 374), (436, 470)]))
door = outline(c.rect(276, 625, 346, 735, skew=2))
win1 = outline(c.rect(180, 570, 252, 636, skew=2)); win2 = outline(c.rect(368, 570, 440, 636, skew=2))
# tree
TX = 760
tiers = [outline(c.poly([(TX, 400 + i * 100), (TX + 120 - i * 14, 540 + i * 100), (TX - 120 + i * 14, 540 + i * 100)]), 'darkgreen', 9) for i in range(3)]
trunk = outline(c.rect(TX - 24, 738, TX + 24, 800, skew=2), 'brown')
star = [(TX + (46 if k % 2 == 0 else 20) * np.sin(a), 380 - (46 if k % 2 == 0 else 20) * np.cos(a))
        for k, a in enumerate(np.linspace(0, 2 * np.pi, 10, endpoint=False))]
outline(c.poly(star, amp=0.5), 'orange', 6)
# snowman and kid
sb = outline(c.circle(1180, 790, 82, lumpy=0.03), 'blue', 8)
sm = outline(c.circle(1180, 660, 58, lumpy=0.03), 'blue', 8)
sh = outline(c.circle(1180, 562, 42, lumpy=0.03), 'blue', 8)
hat = outline(c.poly([(1150, 530), (1210, 530), (1204, 470), (1156, 470)]), 'black', 7)
c.line([(1135, 532), (1225, 532)], C['black'], width=9)
kid_head = outline(c.circle(1400, 700, 36, lumpy=0.04))
kid_body = outline(c.poly([(1370, 740), (1430, 740), (1450, 840), (1350, 840)]))
kid_hat = outline(c.poly([(1366, 690), (1434, 690), (1404, 628)]), 'red', 7)
for p in [[(1368, 755), (1330, 700), (1316, 650)], [(1432, 755), (1480, 720), (1500, 676)]]:
    c.line(spline(p, 8), C['black'], width=8)
for x in (1378, 1424): c.line([(x, 840), (x, 905)], C['black'], width=8)
# sleigh + Santa + reindeer (flying left towards the house)
sleigh = outline(c.poly([(1480, 262), (1750, 262), (1792, 226), (1720, 345), (1540, 345)]), 'red', 9)
c.line(spline([(1500, 372), (1700, 376), (1790, 366), (1820, 322)], 10), C['brown'], width=9)
for x in (1560, 1690): c.line([(x, 345), (x, 372)], C['brown'], width=7)
santa = outline(c.circle(1600, 228, 46, 54, lumpy=0.04), 'red', 8)
sh2 = outline(c.circle(1600, 150, 32, lumpy=0.04), 'black', 7)
cap = outline(c.poly([(1566, 138), (1634, 138), (1650, 70), (1618, 90)]), 'red', 7)
sack = outline(c.circle(1720, 210, 46, 52, lumpy=0.1), 'brown', 8)
deer = []
for (bx, by, s) in [(1360, 300, 1), (1170, 345, 1)]:
    body = outline(c.circle(bx, by, 52, 28, lumpy=0.03), 'brown', 8)
    head = outline(c.circle(bx - 62, by - 36, 21, lumpy=0.04), 'brown', 8)
    for lg in [[(bx - 30, by + 22), (bx - 60, by + 50), (bx - 90, by + 56)], [(bx + 30, by + 22), (bx + 60, by + 48), (bx + 90, by + 40)]]:
        c.line(spline(lg, 6), C['brown'], width=12)
    for a in (-1, 1):
        c.line(spline([(bx - 62 + a * 6, by - 54), (bx - 62 + a * 22, by - 92), (bx - 62 + a * 38, by - 100)], 6), C['brown'], width=7)
    deer.append((body, head, bx, by))
c.line(spline([(1412, 300), (1450, 292), (1490, 300)], 6), C['black'], width=4)
c.line(spline([(1222, 345), (1300, 330), (1360, 318)], 6), C['black'], width=4)
# hills
hill = spline([(-30, 735), (300, 720), (700, 740), (1100, 722), (1500, 745), (1960, 728)], 12)
hill2 = spline([(-30, 930), (500, 905), (1100, 925), (1960, 900)], 12)
OBJ = U(*objs)
c.line(hill, C['blue'], width=7, avoid=c.grow(OBJ, 10)); c.line(hill2, C['blue'], width=6, avoid=c.grow(OBJ, 10))

# ---------------- title
w0 = c.wax.copy()
c.write('Craciun fericit!', 960, 110, 120, [C['red'], C['yellow'], C['green'], C['orange'], C['pink']], width=11, tilt=7, jumble=0.1)
TITLE = c.grow((c.wax - w0) > 0.05, 16)

# ---------------- colour
sky = c.mask(c.rect(-40, -40, 1960, 745, 0))
c.scribble(sky, C['navy'], angle=8, width=24, density=0.8, pressure=0.9, reach=300, mess=0.5,
           avoid=U(OBJ, c.drawn(), TITLE), halo=12)
c.loops(c.mask(moon), C['lemon'], r=18, width=12, density=0.7)
fill(house, 'tan', 30, 18); fill(roof, 'carmine', -18, 18, 0.85); fill(chim, 'brown', 80, 14)
fill(door, 'red', 95, 14)
for w in (win1, win2): fill(w, 'yellow', 20, 14, 0.95, 0.2)
for (x0, y0, x1, y1) in [(216, 570, 216, 636), (180, 603, 252, 603), (404, 570, 404, 636), (368, 603, 440, 603)]:
    c.line([(x0, y0), (x1, y1)], C['black'], width=6)
for t in tiers: fill(t, 'green', 20, 16, 0.85, 0.5)
fill(trunk, 'brown', 90, 12)
fill(c.poly(star, amp=0.5), 'yellow', 0, 10, 0.95, 0.2)
for (x, y, col) in [(730, 470, 'red'), (800, 505, 'blue'), (710, 580, 'yellow'), (790, 610, 'magenta'),
                    (700, 690, 'orange'), (770, 715, 'red'), (835, 700, 'sky'), (650, 740, 'blue')]:
    c.dab(x, y, 13, C[col], pressure=1.0)
# lights string
c.line(spline([(668, 520), (720, 545), (770, 530), (830, 560)], 8), C['yellow'], width=5)
# presents under the tree
for (x, w_, h_, col, rib) in [(640, 70, 55, 'red', 'yellow'), (880, 80, 62, 'blue', 'orange')]:
    p = outline(c.rect(x, 880 - h_, x + w_, 880, skew=2), col, 7)
    fill(p, col, 40, 14, 0.85, 0.3)
    c.line([(x + w_ / 2, 880 - h_), (x + w_ / 2, 880)], C[rib], width=8)
    c.line([(x, 880 - h_ / 2), (x + w_, 880 - h_ / 2)], C[rib], width=8)
# snowman
for p in (sb, sm, sh): c.scribble(c.mask(p), C['sky'], angle=40, width=10, density=0.18, pressure=0.35, reach=None, mess=0.2)
fill(hat, 'black', 80, 12, 0.95, 0.2)
for dx in (-16, 16): c.dab(1180 + dx, 553, 5, C['black'])
carrot = c.poly([(1180, 565), (1226, 572), (1180, 578)], amp=0.4); fill(carrot, 'orange', 0, 8, 0.95, 0.1)
for k in range(4): c.dab(1180, 650 + k * 36, 7, C['black'])
c.line(spline([(1150, 590), (1180, 604), (1212, 590)], 6), C['red'], width=10)
c.line(spline([(1105, 650), (1060, 610), (1040, 590)], 6), C['brown'], width=7)
c.line(spline([(1255, 650), (1300, 612), (1320, 596)], 6), C['brown'], width=7)
# kid
for h in [kid_head]: fill(h, 'peach', 20, 14, 0.7, 0.2)
fill(kid_body, 'turquoise', 60, 14, 0.85); fill(kid_hat, 'red', 0, 12, 0.95, 0.2)
c.dab(1404, 626, 12, C['white'], pressure=0.9)
for dx in (-12, 12): c.dab(1400 + dx, 696, 4.5, C['black'])
c.line(arc(1400, 706, 14, 10, 200, 340, 12), C['red'], width=5)
for dx in (-22, 22): c.dab(1400 + dx, 712, 7, C['pink'], pressure=0.55)
# sleigh
fill(sleigh, 'red', 20, 16, 0.85); c.line([(1540, 300), (1740, 300)], C['yellow'], width=8)
fill(santa, 'red', 60, 14, 0.9); fill(sh2, 'peach', 20, 12, 0.7, 0.2)
beard = c.poly(list(arc(1600, 160, 34, 40, 200, 340, 14)) + [(1618, 205), (1600, 218), (1582, 205)], amp=0.8)
fill(beard, 'white', 90, 11, 0.9, 0.2); fill(cap, 'red', 20, 11, 0.95, 0.2)
c.dab(1620, 84, 14, C['white'], pressure=1.0)
for dx in (-11, 11): c.dab(1600 + dx, 148, 4, C['black'])
c.dab(1600, 160, 6, C['pink'], pressure=0.8)
c.line([(1564, 260), (1636, 260)], C['black'], width=9)
fill(sack, 'brown', 70, 14, 0.9)
c.line([(1700, 168), (1740, 168)], C['yellow'], width=7)
for body, head, bx, by in deer:
    fill(body, 'brown', 20, 14, 0.9); fill(head, 'brown', 70, 10, 0.95, 0.2)
    c.dab(bx - 80, by - 34, 10, C['red'], pressure=1.0); c.dab(bx - 56, by - 42, 3.5, C['black'])
# snow: white drifts + falling flakes + stars
for (x, y) in [(300, 780), (520, 830), (1000, 800), (1560, 800), (1700, 860), (200, 880), (1300, 960)]:
    c.line(arc(x, y, 70, 14, 20, 160, 14), C['sky'], width=5, pressure=0.6)
for k in range(70):
    x, y = rng.uniform(40, 1880), rng.uniform(30, 700)
    if c.mask(c.circle(x, y, 8))[int(y), int(x)] > 0 and OBJ[int(y), int(x)] > 0.1: continue
    c.dab(x, y, rng.uniform(4, 8), C['white'], pressure=1.0)
for (x, y) in [(300, 140), (520, 250), (1100, 190), (1300, 90), (150, 300), (640, 330), (1020, 340)]:
    c.line([(x - 18, y), (x + 18, y)], C['yellow'], width=6); c.line([(x, y - 18), (x, y + 18)], C['yellow'], width=6)
# gift trail from sleigh
for k in range(6):
    c.dab(1830 + k * 14, 430 + k * 38, 6, C['yellow'], pressure=1.0)

c.crumbs(1500, 960, 1700, 1050, [C['red'], C['green']], n=20, size=(2, 5))
c.stick(1760, 1010, 170, C['red'], length=360, radius=22, tip='worn')
c.stick(1640, 1030, 190, C['green'], length=300, radius=22, tip='broken', peel=0.5)
c.save(out)
print(out)
