"""Bake the four pre-medieval settlement sets with the village's voxel renderer."""
from pathlib import Path
import runpy

root = Path(__file__).resolve().parents[1]
model = runpy.run_path(str(root / 'tools/render-block-buildings.py'))
box, ground, gable, raster = (model[k] for k in ('box', 'ground', 'gable', 'raster'))
wood, straw, earth, chalk = '#805939', '#e6bc71', '#bd845b', '#eed9ac'


def shelter(stage, school):
    width = 20 if school else 15
    if stage == 0:
        for y in range(12):
            height = min(y + 1, 12 - y) * 2
            box(0, y, height, width, 1, 2, ['#c99964', '#debc81', '#ae825e'][y % 3])
        for x in (0, width - 1):
            box(x, 5, 1, 1, 2, 14, wood)
    elif stage == 1:
        for x in range(-2, width + 2):
            for y in range(-2, 15):
                radius = ((x-width/2)/(width/2+2))**2 + ((y-6)/8)**2
                if radius < .72: box(x, y, 1, 1, 1, 6, earth)
                if radius <= 1: box(x, y, 8+int(7*(1-radius)), 1, 1, 2, straw)
        box(width//2-2, 12, 1, 4, 1, 5, wood)
    elif stage == 2:
        for x,y,w,d,h in [(0,0,width,12,8),(1,0,width//2,8,13)]:
            box(x,y,1,w,d,h,earth)
            box(x-1,y-1,h,w+2,d+2,1,chalk)
        box(4,12,1,3,1,6,wood)
        for n in range(6): box(width-n-2,12,1,1,3,n+1,straw)
    else:
        ground(-1,-1,width+3,16)
        box(1,1,2,width-2,8,7,chalk)
        for x in range(0,width,4):
            box(x,11,2,2,2,7,'#dbc6a2')
            box(x-1,10,9,4,4,1,chalk)
        gable(-2,-2,11,width+4,17,('#b66751','#d68a66'))
    if school:
        # Small outdoor teaching place: pictograph, grain table, clay tablet, scroll desk.
        box(2,15,0,8,2,4,[earth,wood,earth,chalk][stage])
        for x in (3,6): box(x,17,2,2,1,2,[chalk,straw,'#f1ae73',wood][stage])


def meeting_place(stage):
    colors = ['#90745e', '#ac855b', '#b4754a', '#dcc39b']
    if stage == 0:
        for x,y in [(2,5),(4,2),(7,2),(9,5),(7,8),(4,8)]: box(x,y,0,2,2,2,colors[0])
        box(4,4,0,4,3,3,'#df7542');box(5,4,3,2,2,3,'#ffc65a')
    elif stage == 1:
        for x in (1,11):
            for y in (2,9): box(x,y,0,2,2,4,wood)
        box(0,1,4,15,12,5,earth)
        gable(-1,0,10,17,14,(straw,'#cb9c58'))
    elif stage == 2:
        for i in range(4): box(i*2,i*2,3*i,20-4*i,20-4*i,3,colors[2] if i%2 else straw)
    else:
        for i in range(5):
            for x in range(18):
                if x<3+i or x>14-i: box(x,i*2,0,1,2,6-i,colors[3])
        box(4,10,0,10,5,2,'#be8f6c')


def food_plot(stage):
    if stage == 0:
        for x,y in [(2,4),(7,8),(10,2)]:
            model['foliage'](x,y,2,6,('#447951','#6d9b58','#93b860'))
            box(x,y+2,5,2,2,2,'#ca7256')
        return
    ground(0,0,20,16)
    for y in (2,7,12):
        box(1,y,2,17,3,1,earth)
        for x in range(2,17,3):
            box(x,y+1,3,1,1,stage+2,'#678c48')
            box(x,y+1,stage+4,2,1,2,straw)
    if stage>=2: box(0,5,2,19,1,1,'#5aada5')
    if stage==3: box(0,10,3,18,1,2,chalk)


for stage in range(4):
    dest=root/'dist/assets/history'/str(stage)
    dest.mkdir(parents=True,exist_ok=True)
    raster.__globals__['DEST']=dest
    for kind in ('house','school','garden','plaza'):
        model['blocks'].clear()
        if kind=='plaza': meeting_place(stage)
        elif kind=='garden': food_plot(stage)
        else: shelter(stage,kind=='school')
        raster(kind)
