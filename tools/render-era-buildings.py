"""Build era models using the same voxel projection and scale as the base village."""
from pathlib import Path
from runpy import run_path

base = Path(__file__).resolve().parent
model = run_path(str(base / 'render-block-buildings.py'))
box, ground, gable, raster = (model[k] for k in ('box','ground','gable','raster'))
blocks = model['blocks']
cream, navy, brass = '#ffe6a6','#254454','#ffc25b'
iron, copper, brick = '#4b686c','#d28b4d','#b85b44'
white, aqua, cobalt = '#eff5e5','#63ede0','#3263a0'
iris, blue, glow = '#9779ed','#16416f','#80fdff'
wood, leaf = '#ac7643','#54bc76'
types = ('house','wood-house','school','centre','hall','library','market','dock','station',
         'greenhouse','workshop','garden','garden-beds','pond','plaza','path','bridge')

def wheel(x,y,z,r):
    """Iron-rimmed wheel with wooden blades, facing the front wall."""
    for i in range(-r,r+1):
        for j in range(-r,r+1):
            n=i*i+j*j
            if (r-1)**2 < n <= r*r+1 or (n<=r*r and (i==0 or j==0 or abs(i)==abs(j))):
                box(x+i,y,z+j,1,2,1,copper if n>(r-1)**2 else brass)
    box(x-1,y+1,z-1,3,2,3,iron)

def collector(x,y,z):
    box(x+2,y+1,z,2,3,3,iron)
    for i in range(7):
        for j in range(6):
            box(x+i,y+j,z+3+j//3,1,1,1,'#559cbd' if i%3==0 or j%3==0 else cobalt)

def antenna(x,y,z):
    box(x,y,z,1,1,6,white)
    for n in range(5):
        box(x+n-2,y-1,z+5+abs(n-2)//2,1,3,1,aqua)
    box(x+2,y,z+7,1,1,2,brass)

def lantern(x,y,z,col):
    box(x,y,z,1,1,5,navy)
    box(x-1,y-1,z+5,3,3,2,col)
    box(x-1,y-1,z+7,3,3,1,navy)

def pile(x,y,z,col):
    box(x,y,z,4,4,3,col)
    box(x+1,y,z,1,4,3,cream)

def windows(w,d,h,stage):
    for x in range(1,w-3,5):
        box(x,d,h-4,4,1,3,'#6396a0' if stage==1 else '#4090ac')
        box(x,d,h-2,4,1,1,cream if stage==1 else aqua)
    for y in range(1,d-2,4):
        box(w,y,h-4,1,3,3,navy if stage==1 else cobalt)
        box(w,y,h-2,1,3,1,aqua)

def house(kind,stage):
    w=21 if kind in ('school','hall','centre','library') else 18
    d=12 if kind!='workshop' else 14
    organic=kind=='wood-house'
    tall=kind in ('library','centre','hall')
    h=10+3*tall
    ground(-2,-2,w+5,d+7)
    if stage==1:
        box(0,0,2,w,d,h-2,wood if organic else brick)
        for x in range(0,w+1,5):
            box(x,d,2,1,1,h-1,iron)
        for z in (3,h-1):
            box(0,d,z,w,1,1,copper)
        # Twin corrugated factory ridges; workshops carry a furnace and chimney.
        for y in range(-1,d+1):
            for x in range(-1,w+1):
                box(x,y,h+(y+1)%6//2,1,1,2,('#39928d' if organic else '#507782') if x%3 else iron)
        box(w-5,1,h,3,3,8 if kind=='workshop' else 5,brick)
        box(w-6,0,h+(8 if kind=='workshop' else 5),5,5,1,iron)
    elif stage==2:
        box(0,0,2,w,d,h-2,wood if organic else '#e8d7aa')
        box(-1,-1,h,w+2,d+2,2, '#388867' if organic else '#ef9e60')
        box(-1,d-1,h-3,w+1,4,1,white)
        collector(1,1,h+2)
        box(w-6,2,h+2,4,5,3,white)
        box(w-6,3,h+5,4,3,1,'#87a6a3')
    else:
        # Recessed luminous skin, large overhang, raised photovoltaic fin.
        box(1,1,2,w-2,d-2,2,blue)
        box(0,0,4,w,d,h-4,'#387c67' if organic else '#6978a2')
        box(-1,-1,h,w+2,d+2,1,glow)
        box(-1,-1,h+1,w+2,d+2,2,white)
        box(1,0,h+3,w-4,d-3,2,iris if not organic else '#64c894')
        box(2,1,h+5,w-6,d-5,1,'#c7d6ee')
        antenna(w-3,2,h+3)
        for x in (0,w-2):
            box(x,d,2,2,1,h-2,white)
    windows(w,d,h,stage)
    box(w//2-2,d,2,4,1,6,navy)
    box(w//2,d+1,4,1,1,1,brass)
    if organic:
        for x in (1,w-4):
            model['foliage'](x,d+2,3,5,(leaf,'#89d47e','#abdf6b'))
    if kind in ('school','centre'):
        # A covered play yard spans one half of the street-facing elevation.
        for x in (8, w-2):
            box(x,d+3,2,1,1,6,iron if stage==1 else white)
        box(7,d,8,w-7,5,1,copper if stage==1 else teal if stage==2 else iris)
        for x in range(8,w-2,4):
            box(x,d+1,3,2,2,1,brass)
        # Brick clock/bell, modern assembly canopy, orbital beacon.
        box(1,d+1,3,3,2,8,white if stage>1 else wood)
        box(0,d+1,10,5,2,4,blue)
        if stage==1:
            box(1,d+3,11,3,1,2,brass)
        elif stage==2:
            model['flag'](0,d+3,4)
        else:
            antenna(2,d+1,13)
        if kind=='centre':
            box(1,1,h+3,6,6,6,teal)
            box(0,0,h+9,8,8,2,cream if stage==1 else glow)
    elif kind=='workshop':
        if stage==1:
            wheel(7,d+2,6,4)
        elif stage==2:
            box(w-2,d-2,2,6,5,4,iron)
            wheel(w+1,d+3,6,3)
        else:
            box(w-3,d,2,2,2,6,iris)
            box(w-3,d,8,7,2,2,white)
            box(w+2,d,6,2,2,2,glow)
        pile(1,d+1,2,copper)
    elif kind=='library':
        for z in (2,5):
            box(0,d+1,z,9,2,1,wood)
            for i in range(8):
                box(i,d+2,z+1,1,1,2,(brick,brass,aqua,iris)[i%4])
    elif kind=='hall':
        for x in (2,w-2):
            lantern(x,d+2,2,brass if stage<3 else glow)

teal='#208b92'

def courtyard(kind,stage):
    """Retain plot positions in the mission garden, including its open centre."""
    if kind in ('garden','garden-beds','greenhouse'):
        if kind=='garden-beds':
            ground(0,0,21,20)
            for x in (2,12):
                box(x,1,2,7,17,1,'#8a5946')
                for y in (3,7,11,15):
                    box(x+1,y,3,5,1,1,'#a97850')
        else:
            model['garden']()
        if stage==1:
            box(-1,0,2,3,6,4,brick)
            wheel(0,3,6,4)
            box(2,0,4,18,1,1,copper)
        elif stage==2:
            box(-1,0,2,4,5,6,'#388d97')
            collector(0,0,8)
            box(4,1,3,15,1,1,'#6192aa')
        else:
            for x in (0,18):
                box(x,1,2,2,2,9,white)
                box(x-1,0,10,4,4,1,iris)
            box(0,1,11,20,1,1,glow)
        if kind=='greenhouse':
            for y in (0,8,16):
                for x in range(21):
                    box(x,y,5+min(x,20-x,6),1,1,1,white if stage!=1 else copper)
                for x in (0,20):
                    box(x,y,2,1,1,3,iron)
            for x in range(2,20):
                for y in range(1,16):
                    if x<8 and y<8:
                        box(x,y,5+min(x,20-x,6),1,1,1,'#a3e4cf')
    elif kind=='pond':
        model['pond']()
        if stage==1:
            wheel(5,3,6,4)
        elif stage==2:
            box(2,1,3,4,5,3,iron)
            collector(1,0,6)
        else:
            for x in (3,14):
                box(x,1,3,4,3,3,iris)
                box(x+1,1,6,2,2,3,glow)
    elif kind=='plaza':
        model['plaza']()
        if stage==1:
            box(7,7,3,6,6,12,brick)
            box(8,13,12,4,1,4,cream)
            box(9,14,13,2,1,1,navy)
            box(7,7,15,6,6,2,copper)
        elif stage==2:
            for dx,dy,h in [(6,5,3),(10,7,4),(14,10,3)]:
                box(dx,dy,3,3,3,h,sea)
        else:
            box(6,6,3,9,9,5,white)
            box(7,7,8,7,7,2,blue)
            for k in range(7):
                box(8+abs(k-3)//2,8+abs(k-3)//2,13+k,5-abs(k-3),5-abs(k-3),1,glow)

sea='#42ccd0'

def transport(kind,stage):
    if kind=='path':
        ground(0,0,22,20)
        for x in range(22):
            for y in range(20):
                if stage==1:
                    color=('#a46e51','#c48d66')[(x//3+(y//4))%2]
                else:
                    color=navy if stage==3 else '#777f83'
                box(x,y,2,1,1,1,color)
        for x in (2,17):
            box(x,0,3,1,20,1,iron if stage==1 else (glow if stage==3 else cream))
        if stage>1:
            for y in (2,9,15):box(10,y,3,1,3,1,cream if stage==2 else iris)
    elif kind=='bridge':
        frame=(copper,white,iris)[stage-1]
        for i in range(25):
            h=3+(12-abs(i-12))//6
            box(i,0,h,1,10,1,wood if stage==1 else '#607384')
            for y in (0,9):
                box(i,y,h+3,1,1,1,frame)
                if i%6==0:box(i,y,h,1,1,5,frame)
                if stage==1:box(i,y,h+abs(i%6-3),1,1,1,iron)
                if stage==3:box(i,y,h+4,1,1,1,glow)
    elif kind=='station':
        model['station']()
        if stage==1:
            box(-1,0,2,3,4,17,brick)
            wheel(9,15,8,4)
        elif stage==2:collector(13,4,4)
        else:
            for x in (1,16):
                box(x,4,3,2,2,19,white)
                box(x,4,19,2,2,5,iris)
            box(1,4,23,17,2,1,aqua)
            antenna(15,16,5)
    elif kind=='dock':
        model['dock']()
        if stage==1:
            box(2,2,3,3,3,14,iron)
            box(2,2,16,14,2,2,copper)
            box(14,2,10,1,1,6,iron)
        elif stage==2:
            collector(2,1,16)
            box(17,16,3,4,3,4,navy)
        else:
            box(17,4,4,5,10,2,white)
            box(18,6,6,3,6,2,aqua)
            antenna(3,1,15)
    elif kind=='market':
        model['market']()
        if stage==1:
            wheel(21,14,6,4)
        else:
            for i in range(21):
                box(i-1,-2,14,1,17,1,white if i%5<2 else (teal if stage==2 else iris))
            if stage==2:collector(0,1,15)
            else:
                antenna(17,1,15)
                box(1,14,9,16,1,2,glow)

def feudal(kind):
    if kind in ('school','centre'):
        model['house']('hall' if kind=='centre' else 'house')
        if kind=='school':
            # A separate bell tower opens onto the village teacher's courtyard.
            for x in (-3,2):
                for y in (12,16):
                    box(x,y,2,1,1,12,wood)
            box(-4,12,12,8,6,1,wood)
            gable(-5,10,14,10,10,(brick,'#e3734a',copper),True)
        # Village drum under the veranda; a writing bench sits outside.
        box(0,16,2,5,3,2,wood)
        box(0,16,4,5,3,3,brick)
        box(1,19,4,3,1,3,cream)
        box(10,14,3,6,3,1,wood)
        box(12,15,4,2,2,1,cream)
    elif kind=='greenhouse':
        model['garden']()
        for x in (0,18):box(x,2,2,1,2,5,wood)
        gable(0,0,8,19,9,(leaf,wood,brass))
    else:
        model['house']('hall')
        box(5,3,21,6,5,4,wood)
        gable(4,1,26,9,9,(brick,copper))

def build(kind,stage):
    if stage==0:feudal(kind)
    elif kind in ('house','wood-house','school','centre','hall','library','workshop'):house(kind,stage)
    elif kind in ('pond','plaza','garden','garden-beds','greenhouse'):courtyard(kind,stage)
    else:transport(kind,stage)

if __name__=='__main__':
    for stage in range(4):
        dest=base.parent/'dist/assets/eras'/str(stage)
        dest.mkdir(parents=True,exist_ok=True)
        raster.__globals__['DEST']=dest
        for kind in types:
            if stage or kind in ('school','centre','station','greenhouse'):
                blocks.clear()
                build(kind,stage)
                raster(kind)
