"""Bake one eight-period walking atlas per race (six frames, six rows per period)."""
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from render_villagers import ASSETS, RACES, figure, view

def render(race):
    size=72
    atlas=Image.new('RGBA',(6*size,48*size))
    for period in range(8):
        for row,role in enumerate(('farmer','pupil','trader')):
            body=figure(race,role,max(0,period-4),period)
            for variant in range(2):
                dressed=body.copy()
                if variant:
                    for x in range(-6,-3):
                        for y in range(0,4):
                            for z in range(6,10):
                                dressed[x,y,z]='#d6a755' if z==9 else '#785437'
                for frame,stride in enumerate((0,1,-1)):
                    moving={}
                    for (x,y,z),ink in dressed.items():
                        side=1 if x>=0 else -1
                        swing=side*stride if z<=5 else -side*stride if abs(x)>=4 and 7<=z<=12 else 0
                        moving[x,y+swing*(2 if z<=2 or 7<=z<=9 else 1),z+int(z<2 and swing>0)]=ink
                    for back in (False,True):
                        sprite=view(moving,size,size,back)
                        atlas.paste(sprite,((frame*2+int(back))*size,(period*6+variant*3+row)*size))
    atlas.save(ASSETS/'history'/('folk-'+race+'.webp'),quality=88,method=3)

if __name__=='__main__':
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(render,RACES))
