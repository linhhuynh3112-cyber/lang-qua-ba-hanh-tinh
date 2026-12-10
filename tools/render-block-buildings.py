"""Bake the hand-built village models. Run from any directory with Python and Pillow."""
import math
from pathlib import Path
from PIL import Image, ImageDraw

DEST = Path(__file__).resolve().parents[1] / 'dist/assets/blocks'
DEST.mkdir(parents=True, exist_ok=True)
wood, oak, mahogany = '#9d6039', '#d49350', '#713f32'
cream, plaster, stone = '#ffdc8d', '#ffefa4', '#a19387'
red, ember, tile = '#d54730', '#ff7350', '#b83b31'
green, leaf, lime = '#188d5c', '#63c342', '#ace653'
teal, sea, sky = '#198da0', '#42ccd0', '#9cede3'
gold, amber, night = '#ffd65c', '#f9a441', '#32365b'
blocks = {}


def box(x,y,z,w,d,h,color):
    for i in range(x,x+w):
        for j in range(y,y+d):
            for k in range(z,z+h):
                blocks[i,j,k] = color


def post(x,y,z,h=7):
    box(x,y,z,2,2,h,wood)
    box(x,y,z+h-2,2,2,1,oak)


def lantern(x,y,z):
    box(x,y,z+3,1,1,2,mahogany)
    box(x-1,y-1,z+2,3,3,1,gold)
    box(x-1,y-1,z,3,3,2,red)
    box(x,y,z-1,1,1,1,amber)


def flag(x,y,z,color=red):
    box(x,y,z,1,1,8,oak)
    box(x+1,y,z+4,5,1,4,color)
    box(x+3,y,z+5,1,1,2,gold)


def gable(x,y,z,w,d,colors,upturn=False):
    """Parallel stepped rows of baked clay tiles and a contrasting ridge."""
    for step in range((d+1)//2):
        for bx in range(w):
            for by in set((step,d-1-step)):
                end = (bx in (0,w-1)) and upturn and step in (0,1)
                level = z + step + int(end)
                color = colors[(bx//2 + 3*(step//2)) % len(colors)]
                box(x+bx,y+by,level-1,1,1,2,color)
    ridge = z + (d-1)//2 + 1
    box(x-1,y+(d-1)//2,ridge,w+2,2,1,colors[0])
    if upturn:
        for side in (x-2,x+w+1):
            box(side,y+(d-1)//2,ridge+1,2,2,1,gold)


def ground(x,y,w,d):
    box(x,y,0,w,d,1,'#8d735e')
    box(x,y,1,w,d,1,'#d6ac80')


def doorway(x,y,z=2,height=7):
    box(x,y,z,4,1,height,mahogany)
    box(x+1,y+1,z+2,1,1,1,gold)
    box(x-1,y,z+height,6,1,1,oak)


def window(x,y,z,side=False):
    if side:
        box(x,y,z,1,4,4,night)
        box(x,y+1,z,1,1,4,sea)
        box(x,y,z+4,1,4,1,gold)
    else:
        box(x,y,z,4,1,4,teal)
        box(x+1,y,z,1,1,4,sky)
        box(x,y,z+4,4,1,1,gold)


def foliage(x,y,z,size,colors):
    a,b,c=colors
    half=size//2
    box(x-half,y-half+1,z,size,size-2,3,a)
    box(x-half+1,y-half,z+1,size-2,size,3,b)
    box(x-half+2,y-half+2,z+4,max(2,size-4),max(2,size-4),2,c)


def flower(x,y,z,color):
    box(x,y,z,1,1,3,green)
    box(x+1,y,z+1,1,1,1,leaf)
    box(x-1,y,z+3,3,1,1,color)
    box(x,y-1,z+3,1,3,1,color)
    box(x,y,z+4,1,1,1,gold)


def house(theme='house'):
    shrine=theme=='hall'
    high=theme=='wood-house'
    width=22 if shrine else 18
    floor=5 if high else 2
    ground(-2,-2,width+5,19)
    if high:
        for x in (1,width-2):
            for y in (1,10):
                post(x,y,2,4)
    box(0,0,floor,width,12,8,oak if high else plaster)
    for x in (0,width-2):
        post(x,11,floor,8)
    post(width-2,0,floor,8)
    box(0,11,floor,width,1,1,mahogany)
    doorway(width//2-2,12,floor)
    window(2,12,floor+3)
    window(width,3,floor+3,True)
    box(0,12,floor-1,width,4,1,oak)
    for x in (0,width-1):
        post(x,14,floor,7)
    roof=(green,'#3aaa65','#82c955') if high else (red,ember,tile,'#ed6440')
    gable(-2,-2,floor+9,width+4,18,roof,True)
    lantern(width-3,15,floor+5)
    if high:
        for i in range(4):
            box(width//2-2,15+i,4-i,5,1,1,oak)
        foliage(1,2,16,8,(green,leaf,lime))
    if shrine:
        box(5,2,floor+15,12,7,4,plaster)
        gable(3,0,floor+19,16,11,(tile,red,ember),True)
        lantern(3,15,floor+5)
        for x in (-2,width+1):
            box(x,16,2,3,3,3,'#b94d43')
            foliage(x+1,17,5,5,(green,leaf,lime))


def school():
    ground(-2,-1,27,19)
    box(0,0,2,23,11,8,'#f3c34e')
    for x in (0,7,14,21):
        post(x,12,2,8)
    doorway(9,11)
    for x in (2,17):
        window(x,11,5)
    window(23,3,5,True)
    gable(-2,-2,11,27,17,(ember,red,'#ed5938'),True)
    # A clock in a raised front gable overlooks the school yard.
    box(8,8,11,7,5,6,cream)
    box(9,13,12,5,1,5,'#255373')
    box(11,14,14,1,1,2,gold)
    box(12,14,14,1,1,1,gold)
    gable(7,7,17,9,8,(teal,'#44bac3'))
    flag(-1,16,2)


def workshop():
    house()
    box(11,1,11,5,5,12,'#994939')
    for z in (14,18,22):
        box(11,1,z,5,5,1,'#cd7050')
    box(10,0,23,7,7,2,mahogany)
    box(12,2,25,3,3,1,night)
    box(17,8,2,6,6,5,'#ac5a3d')
    box(18,14,2,4,1,4,'#582f38')
    box(19,15,2,2,1,2,amber)
    for x in (3,7):
        box(x,16,2,3,3,3,'#b35034')
        box(x,16,5,3,3,1,'#dc7548')
        box(x+1,17,6,1,1,1,night)


def library():
    house('wood-house')
    # A shaded outdoor bookcase.
    box(0,16,4,12,2,6,mahogany)
    colors=(red,teal,gold,'#7170d7',leaf)
    for z in (4,7):
        box(0,17,z,12,2,1,oak)
        for x in range(1,11):
            box(x,18,z+1,1,1,2,colors[(x*z)%5])


def market():
    ground(-2,-2,25,21)
    for x in (0,16):
        for y in (0,11):
            post(x,y,2,10)
    for i in range(21):
        color=(teal,plaster,'#f0793f',cream)[(i//3)%4]
        for y in range(16):
            box(i-1,y-2,13-min(3,abs(6-y)//3),1,1,2,color)
        box(i-1,13,9,1,1,2,color)
    for i,col in enumerate((green,ember,amber)):
        box(i*6,13,2,5,4,3,wood)
        for j in range(3):
            box(i*6+j,14+(j%2),5,2,2,1,col)
    lantern(17,13,7)
    box(19,7,2,4,4,3,oak)
    box(19,13,2,4,4,5,wood)


def garden(paddy=False):
    ground(0,0,21,20)
    for x in (2,8,14):
        box(x,1,2,5,17,1,'#795140')
        for k,y in enumerate((3,8,13)):
            if paddy:
                for i in range(4):
                    box(x+i,y+i%2,3,1,1,3+i%2,leaf)
                    box(x+i,y+i%2,6+i%2,1,1,1,gold)
            else:
                flower(x+2,y+1,3,('#ff7569','#a37be6','#ffc756')[(x//6+k)%3])
    for x in (0,18):
        post(x,0,2,4)
    box(0,0,5,20,1,1,oak)


def pond():
    ground(1,1,19,19)
    box(2,2,2,17,17,1,sea)
    for x,y in ((3,6),(14,14),(8,4),(4,13)):
        box(x,y,3,4,1,1,sky)
    for x,y in ((3,8),(6,15),(15,5)):
        box(x,y,3,3,3,1,leaf)
    flower(15,5,3,'#ff7db2')
    for x in range(3):
        box(16+x,16+(x%2),2,1,1,5+x,leaf)


def plaza():
    ground(0,0,22,21)
    for i in range(1,21,4):
        for j in range(1,20,4):
            box(i,j,2,3,3,1,'#edc993' if (i+j)%8==2 else '#dba977')
    for x in (2,16):
        for y in (2,5):
            box(x,y,2,2,2,2,mahogany)
        box(x-1,2,4,4,6,1,oak)
        post(x,1,3,8)
        box(x-2,0,11,5,4,1,teal)
        box(x,2,8,2,2,3,amber)
    box(7,7,3,6,6,1,stone)
    box(8,8,4,4,4,4,'#c85b40')
    foliage(10,10,8,7,(green,leaf,lime))
    for x,y in ((8,11),(11,9),(11,12)):
        box(x,y,11,2,2,2,ember)


def dock():
    for x in range(16):
        box(x,0,2,1,21,1,[wood,oak,'#bc834c'][x%3])
    for x in (0,13):
        for y in (0,17):
            post(x,y,0,5)
    for x in (1,11):
        for y in (0,7):
            post(x,y,3,6)
    gable(-1,-2,10,15,13,(teal,sea,'#277f92'))
    # A slim painted river boat alongside the jetty.
    box(18,1,1,3,20,1,mahogany)
    box(17,3,2,1,16,2,red)
    box(21,3,2,1,16,2,ember)
    for y in (0,20):
        box(18,y,2,3,2,2,red)
    for y in (5,12):
        box(17,y,3,5,2,1,oak)
    box(4,14,3,4,4,4,amber)


def greenhouse():
    ground(0,0,21,16)
    box(1,1,2,18,13,7,sea)
    for x in range(2,18,5):
        box(x,14,2,1,1,8,plaster)
        box(x+1,14,4,2,1,3,sky)
    for y in range(1,14,4):
        box(19,y,2,1,1,8,plaster)
    gable(0,0,10,21,16,(teal,sea,'#86ede1'))
    doorway(6,15,2)
    for x in (14,17):
        flower(x,15,2,ember)


def centre():
    school()
    box(0,2,10,7,7,10,'#4799ab')
    box(-1,1,20,9,9,1,plaster)
    gable(-1,1,22,9,9,(teal,sea))
    flag(3,5,25,'#8b62d8')


def station():
    ground(-1,-1,20,20)
    for x,y,w,d,z,h,col in [(1,1,16,16,2,3,teal),(4,4,10,10,5,3,cream),
                             (5,5,8,8,8,10,'#e4edf0'),(6,6,6,6,18,3,ember),
                             (7,7,4,4,21,3,red),(8,8,2,2,24,2,amber)]:
        box(x,y,z,w,d,h,col)
    box(7,13,13,4,1,3,teal)
    for i in range(4):
        box(3+i,7,7,1,3,3+i,red)
        box(11+i,7,7,1,3,6-i,red)
    flag(16,17,3,teal)


def srgb(color,factor):
    n=int(color[1:],16)
    values=[n>>16,(n>>8)&255,n&255]
    return tuple(max(0,min(255,round(v*factor+(1-factor)*s))) for v,s in zip(values,(32,30,62)))


def raster(name):
    # Render only exposed faces. Actual occupancy controls cast shadows and corner occlusion.
    positions=sorted(blocks,key=lambda p: (sum(p),p[2],p[1]))
    def proj(x,y,z):
        return ((x-y)*7.5,(x+y)*3.65-z*7.6)
    faces=[]
    for x,y,z in positions:
        c=blocks[x,y,z]
        # Light comes from the left of camera, with a small violet fill in shadow.
        shadow=any((x-i//3,y+i//2,z+i) in blocks for i in range(2,16))
        for normal,corners,light in [
            ((1,0,0),[(1,0,0),(1,1,0),(1,1,1),(1,0,1)],.73),
            ((0,1,0),[(0,1,0),(1,1,0),(1,1,1),(0,1,1)],.95),
            ((0,0,1),[(0,0,1),(1,0,1),(1,1,1),(0,1,1)],1.08)]:
            a,b,d=normal
            if (x+a,y+b,z+d) in blocks:
                continue
            color=srgb(c,light*(.86 if shadow else 1))
            faces.append(([proj(x+i,y+j,z+k) for i,j,k in corners],color))
    coords=[p for pts,_ in faces for p in pts]
    l,t=map(math.floor,map(min,zip(*coords)))
    r,b=map(math.ceil,map(max,zip(*coords)))
    im=Image.new('RGBA',(r-l+9,b-t+9))
    paint=ImageDraw.Draw(im)
    for pts,col in faces:
        paint.polygon([(round(x-l+4),round(y-t+4)) for x,y in pts],fill=col)
    im.save(DEST/(name+'.webp'),lossless=True,method=6)


if __name__=='__main__':
    for name,make in {'house':house,'wood-house':lambda:house('wood-house'),
            'hall':lambda:house('hall'),'school':school,'workshop':workshop,'library':library,
            'market':market,'garden':garden,'pond':pond,'plaza':plaza,'dock':dock,
            'greenhouse':greenhouse,'centre':centre,'station':station}.items():
        blocks.clear()
        make()
        raster(name)
