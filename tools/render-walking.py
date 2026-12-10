"""Build map-sized stride atlases from each era's original voxel characters."""
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from render_villagers import ASSETS, RACES, figure, view

def render(job):
    race, era = job
    tile = 80
    atlas = Image.new('RGBA', (tile*6, tile*6))
    for role_index, role in enumerate(('farmer','pupil','trader')):
        model = figure(race, role, era)
        for outfit in range(2):
            for col, stride in enumerate((0, 1, -1)):
                moved = {}
                for (x,y,z), colour in model.items():
                    side = 1 if x>=0 else -1
                    if outfit and 6<=z<=14 and colour in ('#427e91','#fff0c7','#ef9950',RACES[race][3]):
                        colour = ('#925880','#6baeb1','#a35242')[role_index]
                    offset = side*stride if z<=5 else -side*stride if abs(x)>=4 and 7<=z<=12 else 0
                    distance = (2 if z<=2 or 7<=z<=9 else 1)*offset
                    moved[x,y+distance,z+int(z<2 and offset>0)] = colour
                if outfit:
                    # Small contrasting shoulder satchel follows the wearer in both views.
                    for x in range(3,6):
                        for y in range(1,5):
                            for z in range(6,10):
                                moved[x,y,z] = '#dfb66c' if z==9 else '#774832'
                for back in (False,True):
                    atlas.paste(view(moved,tile,tile,back),((col*2+int(back))*tile,(role_index+3*outfit)*tile))
    directory=ASSETS if era==0 else ASSETS/'eras'/str(era)
    atlas.save(directory/f'stride-{race}.webp',quality=88,method=4)
    adviser(race,era,directory)

def adviser(race,era,directory):
    model=figure(race,'courier',era)
    def box(x,y,z,w,d,h,colour):
        for a in range(x,x+w):
            for b in range(y,y+d):
                for c in range(z,z+h):
                    model[a,b,c]=colour
    # Blue shoulder sash and a brass-capped map case distinguish Mây from the courier.
    for i in range(6):
        box(3-i,4,13-i,2,1,2,'#296798')
    box(-6,3,6,3,3,8,'#a0683b')
    box(-6,3,13,3,3,1,'#efc879')
    box(-6,3,6,3,3,1,'#efc879')
    box(-4,2,23,2,2,4,'#5393c8')
    box(-5,2,26,2,2,2,'#8bdace')
    view(model,140,150,False).save(directory/f'adviser-{race}.webp',quality=91)


if __name__=='__main__':
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(render,[(race,era) for era in range(4) for race in RACES]))
