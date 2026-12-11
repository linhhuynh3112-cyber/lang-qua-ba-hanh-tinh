"""Bake the rice paddies, orchard trees and riverside props using the building palette."""
import math
import random
import runpy
from pathlib import Path

model=runpy.run_path(str(Path(__file__).with_name('render-block-buildings.py')))
box,blocks,raster=(model[k] for k in ('box','blocks','raster'))


def twig(a,b,width,col):
    n=max(abs(x-y) for x,y in zip(a,b))
    for i in range(n+1):
        t=i/max(1,n)
        x,y,z=(round(v+(w-v)*t) for v,w in zip(a,b))
        box(x-width//2,y-width//2,z,width,width,width,col)


def clump(x,y,z,rx,ry,rz,col):
    for i in range(-rx,rx+1):
        for j in range(-ry,ry+1):
            h=1-(i/(rx+.35))**2-(j/(ry+.35))**2
            if h>0:
                dz=int(rz*math.sqrt(h))
                box(x+i,y+j,z-dz,1,1,dz*2+1,col)


def tree(kind,variant):
    rng=random.Random(123+variant*71+(800 if kind=='flame-tree' else 0))
    fruitsets=[
        ('#216f49','#409647','#68b847','#90d353','#ffa444'),
        ('#327845','#499a3d','#86ba43','#bed959','#f5b345'),
        ('#216c50','#278f59','#52ad63','#85cf66','#f99547'),
        ('#307f56','#4fa253','#79bd55','#aad961','#ee8143')]
    fire=kind=='flame-tree'
    deep,mid,leaf,bright,accent=fruitsets[variant]
    high=range(20,31) if fire else range(22,34)
    twigs=[]
    # Branches fan out from a trunk which forks below the canopy.
    base=(0,0,0)
    for tip in [(-3,1,0),(3,1,0),(0,-3,0),(1,2,0)]:
        twig(tip,(0,0,3),2,'#9c6137')
    twig(base,(0,-1,12),3,'#9e653a')
    twig((0,0,1),(-1,-1,14),2,'#765238')
    branch_count=8+variant%3
    for i in range(branch_count):
        theta=math.tau*i/branch_count+variant*.48
        length=rng.randint(7,12) if fire else rng.randint(5,9)
        x=round(length*math.cos(theta));y=round(length*math.sin(theta))
        z=rng.randint(19,25) if fire else rng.randint(18,28)
        elbow=(x//2,y//2,12+rng.randrange(4))
        twig((-1,-1,10),elbow,2,'#905632')
        twig(elbow,(x,y,z),2,'#b37940')
        twigs.append((x,y,z))
    twigs.append((rng.randrange(-3,3),rng.randrange(-3,3),rng.choice(high)))
    for i,(x,y,z) in enumerate(twigs):
        rx=rng.randint(5,8);ry=rng.randint(5,8);rz=rng.randint(3,5)
        clump(x,y,z,rx,ry,rz,mid if i%3 else deep)
        clump(x-1,y,z+2,rx-1,ry-1,rz-1,leaf)
        for j in range(6):
            dx,dy=rng.randrange(-rx+2,rx-1),rng.randrange(-ry+2,ry-1)
            top=z+rz+1-rng.randrange(2)
            if fire:
                col=rng.choice(('#e84e34','#ff7142','#ff9651','#eb5634'))
                clump(x+dx,y+dy,top,rng.randrange(2,4),rng.randrange(2,4),1,col)
                box(x+dx+1,y+dy,top+1,1,1,1,'#ffb150')
            else:
                box(x+dx,y+dy,top,2,3,1,bright)
        if not fire:
            for dx,dy in [(rx-1,1),(0,ry-1)]:
                clump(x+dx,y+dy,z-2,1,1,1,accent)
                if i%2:box(x+dx+1,y+dy,z-3,1,1,1,accent)
    for x,y in ((1,-3),(-2,2),(3,0)):
        twig((x,y,0),(x+1,y,3),1,leaf)


def bamboo(variant):
    rng=random.Random(371+variant*87)
    shoots=[(-5,0),(2,-5),(-2,-4),(1,3),(5,1),(0,0)]
    for i,(x,y) in enumerate(shoots):
        h=rng.randint(23,38)
        direction=rng.choice([-1,1])
        sections=h//6
        for j in range(sections):
            xx=x+(direction*max(0,j-2))
            color=('#84ad48','#93bf4b','#749e47')[i%3]
            box(xx,y,j*6,2,2,6,color)
            box(xx,y,j*6+4,2,2,1,'#b3cb60')
            if j<2: continue
            for a in (-1,1):
                side=a*(5+j%3)
                tip=(xx+side,y+direction,j*6+6)
                twig((xx,y,j*6),tip,1,'#73a742')
                for k in range(1,4):
                    bx=xx+a*(k+1);by=y+direction
                    bend=(bx+a*2,by+k%2,j*6+k)
                    twig((bx,by,j*6+k+1),bend,1,'#a7d853')
                    twig(bend,(bx+a*(3+k%2),by+k%2+1,j*6+k-2),1,'#4ca75a')
                twig(tip,(tip[0]+a*4,tip[1]+1,tip[2]-2),1,'#7ecb5b')
        twig((xx,y,sections*6-1),(xx+direction*4,y+1,h+2),1,'#b4d669')


def rice():
    rng=random.Random(85)
    box(0,0,0,29,27,2,'#b5934f')
    box(1,1,2,27,25,1,'#61b49a')
    color=['#f3bd4d','#ffcc5e','#f6d36c']
    for i in range(4):
        y=3+i*6
        box(2,y,3,25,2,1,'#82924c')
        for j in range(6):
            x=3+j*4
            h=rng.randint(6,9)
            for a in (-1,1):
                twig((x,y,3),(x+a*2,y+1,7),1,'#6aaa40')
                twig((x,y,4),(x+a,y,h+4),1,'#b6b844')
                twig((x+a,y,h+4),(x+a*2,y+1,h+3),1,color[i%3])
                box(x+a*2,y+1,h+1,1,1,2,color[(j+1)%3])
            box(x,y,4,1,1,h-1,'#90ae41')
    for i in range(3):
        box(5+i*6,23,3,3,1,1,'#a1d6a5')


def buffalo():
    hide='#545769';grey='#656575';pale='#88858b';dark='#454257'
    for x in (-5,5):
        for y in (-3,3):
            offset=1 if x*y>0 else -1
            twig((x,y,8),(x+offset,y,3),2,hide)
            box(x+offset-1,y-1,0,3,2,3,dark)
    clump(0,0,10,8,5,5,hide)
    clump(2,0,12,7,4,4,grey)
    clump(7,0,13,4,4,4,grey)
    clump(10,0,12,4,3,3,pale)
    clump(13,0,10,3,3,2,'#87808a')
    for a in (-1,1):
        box(14,a*2,10,1,1,1,dark)
        box(11,a*3,13,2,1,2,dark)
        box(12,a*3,14,1,1,1,'#ffe5be')
        twig((9,a*2,14),(8,a*5,14),2,pale)
        twig((8,a*3,16),(6,a*7,17),2,'#b6ae9e')
        twig((6,a*7,17),(4,a*9,20),1,'#d6c7a6')
        twig((4,a*9,20),(3,a*8,22),1,'#f4ddb0')
    twig((-6,0,13),(-10,1,8),1,grey)
    twig((-10,1,8),(-10,2,4),1,grey)
    box(-11,2,3,2,2,2,dark)


def spokes(cx,y,z,r):
    for i in range(120):
        a=math.tau*i/120
        x=cx+round(r*math.cos(a))
        h=z+round(r*math.sin(a))
        box(x,y,h,1,2,1,'#79543d')
    for i in range(8):
        a=math.tau*i/8
        twig((cx,y,z),(cx+round((r-1)*math.cos(a)),y,z+round((r-1)*math.sin(a))),1,'#c48a4f')
    box(cx-1,y,z-1,3,3,3,'#b96843')


def cart():
    spokes(2,-5,5,5)
    spokes(2,6,5,5)
    box(-7,-4,7,18,10,2,'#b37444')
    for y in (-5,5):
        box(-8,y,9,20,1,2,'#e5ac67')
    for y in (-3,3):
        twig((8,y,8),(17,y,4),1,'#8e5a39')
    colors=('#f16f87','#fbca52','#9c74e1','#ff7654','#6bb6d2')
    rng=random.Random(28)
    for i in range(4):
        for j in range(2):
            x=-6+4*i;y=-3+4*j
            box(x,y,9,3,3,2,'#c86847')
            for s in range(3):
                h=rng.randrange(4,10)
                dx=x+rng.randrange(-1,3);dy=y+rng.randrange(-1,3)
                twig((x+1,y+1,10),(dx,dy,h+10),1,'#5b984a')
                box(dx,dy+1,h+7,1,2,1,'#6abd5a')
                clump(dx,dy,h+10,2,2,1,colors[(i+2*j)%5])
                box(dx,dy,h+12,1,1,1,'#ffe789')


def sampan():
    wood='#9b613d';rim='#daa369'
    for x in range(-16,17):
        w=min(5,1+(16-abs(x))//2)
        rise=max(0,(abs(x)-9)//2)
        box(x,-w,rise,1,w*2+1,1,wood)
        for a in (-1,1):
            box(x,a*w,rise+1,1,1,2,'#ae6e48')
            box(x,a*w,rise+3,1,1,1,rim)
    for x in (-8,-2,6):
        box(x,-4,2,2,9,1,'#ddb077')
    # Flat oar, resting diagonally across the gunwale.
    twig((-5,-6,4),(9,6,5),1,'#754e3d')
    twig((9,6,5),(12,9,5),2,rim)
    for x in (-12,12):
        box(x,-1,3,3,3,1,'#ed8b53')


def lotus():
    for x,y,r in [(-5,3,5),(5,-2,5),(5,5,3),(-2,-4,3)]:
        for i in range(-r,r+1):
            for j in range(-r,r+1):
                if i*i+j*j<=r*r+1 and not(i>1 and 0<=j<=i//2):
                    box(x+i,y+j,0,1,1,1,'#66ba68' if (i+j)%6<4 else '#86cf78')
    for x,y in ((3,-3),(-5,2)):
        box(x,y,1,1,1,4,'#5b9a56')
        clump(x,y,5,3,3,1,'#ff939f')
        for dx,dy in ((2,0),(-2,0),(0,2),(0,-2)):
            box(x+dx,y+dy,5,2,2,2,'#ffb2bc')
        box(x,y,6,2,2,1,'#ffe16c')


def fence():
    for x in (-12,0,12):
        box(x-1,0,0,2,3,10,'#b77e42')
        box(x,1,10,1,1,1,'#e5be72')
    for z in (3,7):
        box(-13,3,z,27,1,2,'#d4a961')
        for x in (-12,0,12):
            box(x,4,z,1,1,2,'#9b7245')


def geological(kind):
    ismoon=kind.startswith('lunar')
    mars=kind.startswith('mars')
    palette=(['#8d86aa','#aaa3c5','#c6bcde','#746e93'] if ismoon else
             ['#bf6b51','#e4875c','#f6ab70','#ac5d4d'] if mars else
             ['#748b82','#95a89c','#b1bfa5','#738b75'])
    rng=random.Random(sum(map(ord,kind)))
    if 'crater' in kind:
        for i in range(23):
            t=math.tau*i/23;x=round(10*math.cos(t));y=round(8*math.sin(t))
            clump(x,y,2,3,2,2+rng.randrange(2),palette[i%3])
    elif kind=='mars-shale':
        for x,y,s in ((-6,-3,6),(1,2,5),(7,-4,3),(-7,5,2)):
            for i in range(3):
                clump(x+i-1,y,i*2+1,max(2,s-i+2),max(1,s-i),1,palette[(i+1)%3])
    elif 'fins' in kind or 'split' in kind:
        for x,y,z in [(-7,-3,10),(0,0,7),(7,3,4)]:
            for i in range(z):
                clump(x+i//3,y,i+1,max(1,5-i//3),max(1,3-i//4),1,palette[(i//3)%3])
    else:
        for x,y,r,z in [(-3,-4,7,6),(4,0,5,4),(-6,5,4,4),(7,6,2,2)]:
            for i in range(z):
                clump(x,y,i+1,max(1,r-i//2),max(1,r-i//3),1,palette[0 if i<z*.45 else 1 if i<z-1 else 2])
    if kind=='rocks':
        clump(-5,0,4,3,2,1,'#78a15c')


def banyan():
    bark='#916149'
    for x,y in [(-9,2),(7,4),(1,-7),(-1,8)]:
        twig((x,y,0),(0,0,10),3,bark)
    twig((0,0,1),(-2,0,19),5,'#956446')
    for x,y,z in [(-11,-2,19),(8,-6,22),(0,5,26),(12,3,17),(-5,8,18)]:
        twig((-1,0,13),(x,y,z),3,bark)
        twig((x,y,z),(x-1,y,z//3),1,'#af8251')
        clump(x,y,z,8,6,4,'#266c57')
        clump(x-1,y,z+3,7,5,3,'#479765')
        clump(x-3,y,z+5,4,4,2,'#90be70')
        for dx,dy in [(4,2),(-2,4)]:
            box(x+dx,y+dy,z+2,2,1,2,'#eab983')


def moon_geode():
    clump(0,0,2,12,7,2,'#625978')
    for x,y,r,h in [(-7,-2,4,12),(-1,-3,5,19),(6,1,4,11),(-1,5,3,7)]:
        for z in range(h):
            width=min(r,h-z)
            for dx in range(-width,width+1):
                depth=width-abs(dx)
                box(x+dx,y-depth,z+3,1,2*depth+1,1,
                    '#b2dffa' if dx<0 else '#8886ce' if dx>0 else '#dbf8ef')


def sandstone_arch():
    bands=['#98523e','#bc6441','#d5804e','#b76246','#ebaa6b']
    for x in range(-12,13):
        for z in range(18):
            # Preserve daylight under the thin central span.
            opening=(x/8.2)**2+(z/12.0)**2<1
            crest=16+round(2*math.cos(x*.26))
            if opening or z>crest:continue
            depth=max(2,5-z//5)
            box(x,-depth+(x//7),z,1,depth*2+1,1,bands[min(4,z//4)])
    clump(-11,1,1,5,6,2,bands[0])
    clump(11,1,1,4,6,2,bands[1])


def bridge():
    for i in range(-14,15):
        h=5-(abs(i)//4)
        box(i,-5,h,1,10,1,('#a26d44','#bf8854')[(i//3)%2])
        for y in (-6,5):
            box(i,y,h+6,1,1,1,'#bd8353')
            box(i,y,h+3,1,1,1,'#9c6b46')
            if i in (-14,-7,0,7,14):
                box(i,y,h-1,1,1,9,'#86583e')
                box(i,y,h+8,1,1,1,'#ecb774')


def path():
    box(0,0,0,22,21,1,'#a38a68')
    for y in range(5):
        for x in range(-1,5):
            x0=x*6+3*(y%2);a=max(0,x0);b=min(22,x0+5)
            if b>a:box(a,y*4+1,1,b-a,3,1,('#d39c71','#d9b58a','#e5bd93')[(x+2*y)%3])


def garden_beds():
    model['ground'](0,0,21,20)
    # Two prepared beds leave a visible irrigation trench down the centre.
    for x in (2,12):
        box(x,1,2,7,17,1,'#916448')
        for y in (3,7,11,15):
            box(x+1,y,3,5,1,1,'#a97850')
    for x in (0,18):
        model['post'](x,0,2,4)
    box(0,0,5,20,1,1,model['oak'])


for kind in ('fruit','flame-tree','bamboo'):
    for variant in range(4):
        blocks.clear()
        if kind=='bamboo':bamboo(variant)
        else:tree(kind,variant)
        raster(f'{kind}-{variant}')
for name,make in [('banyan',banyan),('moon-geode',moon_geode),('sandstone-arch',sandstone_arch),
                  ('paddy',rice),('buffalo',buffalo),('flower-cart',cart),('sampan',sampan),
                  ('lotus',lotus),('fence',fence),('bridge',bridge),('path',path),('garden-beds',garden_beds)]:
    blocks.clear()
    make()
    raster(name)
for kind in ('rocks','lunar-basalt','lunar-crater','lunar-split','mars-mesa','mars-fins','mars-shale'):
    blocks.clear()
    geological(kind)
    raster(kind)
