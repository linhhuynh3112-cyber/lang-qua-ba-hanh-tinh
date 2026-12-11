"""Render the map character sheets on their existing animation grids (requires Pillow)."""
from functools import lru_cache
from pathlib import Path
from PIL import Image, ImageDraw, ImageColor

ASSETS = Path(__file__).resolve().parents[1] / 'dist' / 'assets'
RACES = {
    'human': ('#ffc18a','#382d41','#e45747','#2b8d9b'),
    'fairy': ('#ffc995','#9b435b','#ec619a','#a74178'),
    'demon': ('#f59e83','#472944','#e35c3f','#75476a'),
    'woodland': ('#eba370','#37514d','#7ca845','#387564'),
    'beast': ('#f1a053','#a5543c','#f1ac4d','#9a5442'),
    'tiny': ('#f4ae86','#543c56','#43adbc','#376c83'),
}
GOLD, CREAM, INK = '#ffcc58','#fff0c7','#322b42'
TAN, WOOD, JADE = '#cc8546','#86462f','#329f89'

def figure(race, role, era, period=None):
    skin,hair,accent,secondary=RACES[race]
    voxels={}
    def block(x,y,z,w,d,h,color):
        for a in range(x,x+w):
            for b in range(y,y+d):
                for c in range(z,z+h):
                    voxels[a,b,c]=color
    mayor=role in ('female','male')
    female=role in ('female','courier','trader') or (role=='cook' and race in ('woodland','fairy'))
    shirt={'pupil':CREAM,'farmer':'#427e91','trader':'#ef9950','cook':'#eddfac',
           'courier':'#59aab8','musician':'#8864a7'}.get(role,secondary)
    if period is not None and period<4:
        shirt=('#bb946c','#d9bd88','#5c7d80','#e8d9b7')[period]
    if role=='musician': hair='#9da4a1'
    # Foot separation matches the pivot in the live two-part walk animation.
    for x in (-4,1):
        block(x,-2,1,3,4,5,'#394457')
        block(x,-2,0,3,6,2,WOOD if role!='pupil' else '#d6e3cc')
        block(x,-3,14,3,4,2,shirt)
    block(-4,-2,5,8,5,10,shirt)
    block(-4,-2,6,8,5,2,accent if mayor else secondary)
    for x in (-6,4):
        block(x,-2,10,2,4,4,shirt)
        block(x,-1,7,2,3,3,skin)
    # Front placket, folded collar and diagonal sash.
    block(-1,3,8,1,1,6,'#f4c974' if mayor else '#dfb582')
    block(-3,3,13,3,1,2,CREAM)
    block(1,3,13,2,1,2,CREAM)
    if role=='pupil' and (period is None or period>=4):
        block(-3,-5,7,6,3,6,'#369fac')
        block(-3,3,13,6,1,1,'#ce433c')
        block(-1,3,10,2,1,3,'#f44a38')
    if role in ('cook','trader'):
        block(-3,3,6,6,1,6,CREAM if role=='cook' else secondary)
        block(0,4,8,2,1,2,accent)
    if mayor:
        for i in range(5):block(3-i,3,13-i,2,1,2,GOLD)
        block(-4,-3,5,8,1,8,accent)
        block(-4,-3,5,8,1,1,GOLD)
    # Head, cheeks, eyes and hair. A narrow block under each ear reads at map zoom.
    block(-2,-1,14,4,4,3,skin)
    block(-5,-3,16,10,8,8,skin)
    block(-6,-1,18,1,3,3,skin)
    block(5,-1,18,1,3,3,skin)
    block(-5,-4,17,10,2,8,hair)
    block(-5,-3,23,10,8,2,hair)
    block(-5,1,21,2,4,3,hair)
    block(-3,4,22,3,1,2,hair)
    block(2,5,19,2,1,2,INK)
    block(-3,5,19,2,1,2,INK)
    block(-2,6,20,1,1,1,'#fff5d9')
    block(3,6,20,1,1,1,'#fff5d9')
    block(0,5,17,2,1,1,'#9d5751')
    block(2,5,18,1,1,1,'#b76e61')
    block(-4,5,18,1,1,1,'#ef987c')
    if female:
        block(-2,-6,15,4,3,7,hair)
        block(-2,-7,14,3,2,3,hair)
        block(3,-4,14,3,4,8,hair)
        block(3,-4,15,3,4,1,accent)
        block(-5,1,19,2,3,4,hair)
    if role=='musician':
        block(-3,5,17,3,1,1,CREAM)
        block(1,5,17,2,1,1,CREAM)

    if race=='woodland':
        for side in (-1,1):
            block(5 if side==1 else -7,-1,20,2,3,2,skin)
            block(7 if side==1 else -8,-2,21,1,3,2,skin)
        block(3,-1,23,4,4,2,'#72ab48')
        block(5,-2,25,3,3,1,'#a8cb54')
    if race=='beast':
        for x in (-5,2):
            block(x,-1,23,3,4,4,skin)
            block(x+1,-1,27,1,3,2,WOOD)
            block(x+1,2,24,1,1,2,'#e77567')
        block(-2,4,16,5,2,3,CREAM)
        block(0,6,18,2,1,1,INK)
        block(3,-6,4,2,5,2,skin)
        block(4,-7,5,2,2,4,WOOD)
        for x in (-4,4):block(x,4,20,1,2,1,WOOD)
    if race=='demon':
        for x in (-6,4):
            block(x,-1,23,2,3,3,'#e3a458')
            block(x,-2,26,2,2,2,CREAM)
    if race=='fairy':
        for i in (-1,1):
            for j in range(3):
                block((4+j*2 if i==1 else -6-j*2),-4,13+j*2,3,1,4,'#a4e2da')
                block((5+j*2 if i==1 else -7-j*2),-3,15+j*2,2,1,2,'#eaabbf')
            block(4 if i==1 else -7,-4,11,3,2,3,'#9bbfd5')
        block(3,3,22,3,3,3,'#f98fb7')
        block(4,5,23,1,2,1,GOLD)
    if race=='tiny':
        block(-5,-3,21,10,8,1,WOOD)
        for x in (-4,1):
            block(x,4,19,4,2,4,'#be7839')
            block(x+1,6,20,2,1,2,'#93d8da')
        block(-1,5,21,3,1,1,GOLD)
    if period is not None and period<4:
        from period_clothing import dress
        dress(block,period,accent,skin,role)
        return voxels
    if role=='farmer' and period in (None,4,7):
        # A stepped straw nón with a wide brim.
        for z,r,col in [(24,7,'#d99c53'),(25,5,'#f4c572'),(26,3,'#f6d38d'),(27,1,'#ecc27f')]:
            block(-r,-r+1,z,2*r,2*r,1,col)
        block(4,1,6,2,1,5,WOOD)
        block(4,0,5,2,4,2,'#6b8b90')
    if role=='cook':
        block(-5,-2,24,10,5,2,CREAM)
        block(-4,-2,26,8,5,2,'#fff5d9')
        block(-6,1,7,4,5,2,'#be7b42')
        block(-7,3,8,6,3,1,GOLD)
    if role=='courier':
        block(-5,-3,24,10,6,2,secondary)
        block(-4,3,23,8,3,1,accent)
        for j in range(5):block(3-j,3,13-j,1,1,2,TAN)
        block(-6,1,7,4,4,4,WOOD)
        block(3,3,9,4,1,3,CREAM)
        block(4,4,10,2,1,1,'#bc5a50')
    if role=='musician':
        block(2,3,7,5,3,4,'#cd8546')
        block(3,3,6,3,3,6,'#e9b263')
        for j in range(4):block(4+j,3,11+j,2,2,2,WOOD)
        block(4,6,9,1,1,3,'#735643')
    if role=='trader':
        block(-7,0,7,4,5,3,TAN)
        block(-7,1,10,2,2,1,'#f27542')
        block(-5,1,10,2,2,2,'#8eb94c')
    if role=='male':
        block(-4,-3,24,8,6,2,secondary)
        block(-4,-3,25,8,6,1,accent)
    if role=='female':
        block(-4,-4,24,6,5,3,hair)
        if race=='human':block(-6,-3,23,4,2,1,GOLD)
        block(2,-4,24,4,4,2,hair)
        block(4,-3,24,3,3,1,GOLD)
    # Costumes change at the same body pivots, beneath purchased hat/coat layers.
    if era==0:
        # Cross-collared tunics, indigo cloth shoes and a split woven sash.
        cloth=secondary if mayor else {'farmer':'#976d43','trader':'#984b46','pupil':'#4b7595','courier':'#577762','cook':'#b48b63','musician':'#785b94'}[role]
        block(-4,-2,4,8,5,10,cloth)
        for a in (-5,3):
            block(a,-1,5,2,4,8,cloth)
        for j in range(5):block(-3+j,3,13-j,2,1,1,CREAM)
        block(-4,3,7,8,1,2,accent)
        block(2,3,4,2,1,3,accent)
        if role=='pupil':
            # Wrapped books carried on a broad bamboo book board.
            block(-4,-6,5,8,3,9,'#ae793f')
            block(-3,-7,6,6,1,7,'#e4b974')
            block(-3,-8,9,6,1,1,WOOD)
            block(-4,1,24,8,3,2,'#283d56')
        if role=='cook':
            block(-5,-3,24,10,8,3,'#8d5849')
            block(-4,-2,27,8,5,1,'#aa7357')
        if mayor:
            block(-5,-3,24,10,7,2,'#423849')
            block(-4,-2,26,8,5,1,secondary)
            block(0,5,24,2,1,2,GOLD)
    elif era==1:
        # Brass rivets, work aprons, laced boots, canvas caps and a tool satchel.
        denim=secondary if mayor else '#487588'
        block(-3,3,6,6,1,7,denim)
        for a in (-3,2):
            block(a,3,12,1,1,3,'#a36c3b')
            block(a,4,12,1,1,1,GOLD)
            block(a,-3,10,1,1,5,'#bd8545')
        block(-4,-3,6,8,7,1,'#704434')
        block(2,4,5,3,2,4,'#af6e37')
        for a in (-4,1):block(a,1,1,3,2,3,'#935b34')
        if role in ('pupil','trader','musician','female','male'):
            block(-5,-3,24,10,7,2,denim)
            block(-4,3,24,8,3,1,WOOD)
            block(-2,4,25,4,2,1,GOLD)
        if role=='farmer':
            block(4,3,6,2,2,7,'#787c7e')
            block(3,3,12,4,2,2,'#b4b9aa')
        if role=='courier':
            block(-5,-5,6,8,3,6,'#af6836')
            block(-4,-6,8,6,1,1,GOLD)
    elif era==2:
        # Modern school uniform, field vest and zipped work jackets.
        jacket='#2c7093' if mayor else {'farmer':'#439d74','trader':'#f39947','pupil':'#eaf0dd','courier':'#3f9fc0','cook':'#e1e9da','musician':'#866db4'}[role]
        block(-4,-2,7,8,6,7,jacket)
        block(-1,4,8,1,1,5,'#64667a')
        for a in (-4,2):
            block(a,4,9,2,1,2,secondary)
            block(a,-2,0,3,6,1,'#e1e6d4')
        block(2,4,12,2,1,1,CREAM)
        if role=='pupil':
            block(-2,4,12,4,1,2,'#eb493e')
            block(-1,4,10,2,1,2,'#d83b36')
        if mayor or role in ('courier','trader'):
            block(-5,-3,24,10,7,2,jacket)
            block(-4,3,24,8,4,1,secondary)
            block(2,3,10,4,2,4,INK)
            block(3,5,11,2,1,2,'#72ded6')
    else:
        # Segmented pressure suits, oxygen packs, gauntlets and an open visor
        # keep every face, horn, wing, ear and tail visible.
        ceramic='#c2e7e2'; shell='#324c71'; glow='#55f3e1'
        block(-4,-3,6,8,7,8,shell)
        block(-3,3,8,6,2,6,ceramic)
        block(-2,5,11,4,1,1,glow)
        block(-4,3,6,8,2,1,accent)
        for a in (-6,3):
            block(a,-2,12,3,5,3,ceramic)
            block(a,0,8,3,3,2,accent)
        for a in (-4,1):
            block(a,-2,0,3,6,3,shell)
            block(a,3,1,3,1,1,glow)
            block(a,-5,8,3,3,7,ceramic)
            block(a,-6,9,3,1,3,accent)
        for a in (-6,4):
            block(a,0,18,2,4,4,shell)
            block(a,3,20,2,2,2,glow)
        block(-5,5,21,10,1,1,'#499bb3')
        block(-3,6,21,6,1,1,glow)
        if role=='farmer':
            block(-7,-6,24,14,14,1,'#b6dce0')
            block(-5,-4,25,10,10,1,'#609aae')
            block(-3,-2,26,6,6,1,glow)
        if mayor: block(0,4,24,3,1,2,glow)
        if role in ('pupil','courier','trader'):
            block(4,3,8,4,2,4,shell)
            block(4,5,9,3,1,2,glow)
    if period is not None:
        from period_clothing import dress
        dress(block,period,accent,skin,role)
    return voxels

@lru_cache(None)
def shade(color,factor):
    r,g,b=ImageColor.getrgb(color)
    return tuple(min(255,int(v*factor)) for v in (r,g,b))

def view(model, w, h, back):
    vox={(-x-1 if back else x,-y-1 if back else y,z):v for (x,y,z),v in model.items()}
    # Three visible orthographic faces, with a warm top light and cool side shadows.
    faces=[
        ((-1,0,0),[(0,0,0),(0,1,0),(0,1,1),(0,0,1)],.79),
        ((0,1,0),[(0,1,0),(1,1,0),(1,1,1),(0,1,1)],.95),
        ((0,0,1),[(0,0,1),(1,0,1),(1,1,1),(0,1,1)],1.12),
    ]
    scale=h*3/32
    def project(x,y,z):
        return (round(w*1.5+scale*(.92*x+.39*y)),
                round(h*2.80+scale*(-.14*x+.31*y-.94*z)))
    img=Image.new('RGBA',(w*3,h*3));d=ImageDraw.Draw(img)
    for (x,y,z),col in sorted(vox.items(),key=lambda p:-.39*p[0][0]+.92*p[0][1]+.36*p[0][2]):
        for (dx,dy,dz),quad,light in faces:
            if (x+dx,y+dy,z+dz) in vox:continue
            if not dz and (x+dx,y+dy,z+2) in vox:light*=.84
            d.polygon([project(x+a,y+b,z+c) for a,b,c in quad],fill=shade(col,light))
    return img.resize((w,h),Image.Resampling.LANCZOS)

def sheet(race, roles, w, h, prefix, era, directory):
    atlas=Image.new('RGBA',(w*2,h*len(roles)))
    for row,role in enumerate(roles):
        model=figure(race,role,era)
        for col in range(2):atlas.paste(view(model,w,h,col==1),(col*w,row*h))
    atlas.save(directory/f'{prefix}-{race}.webp',quality=88,method=5)

def portraits(era, directory):
    # App CSS selects one of six equal columns and female/male rows at 0%/100%.
    atlas=Image.new('RGB',(960,320))
    backgrounds=['#ffd487','#f9beda','#ffc09d','#ccdf91','#ffe09f','#a6dddd']
    for col,(race,bg) in enumerate(zip(RACES,backgrounds)):
        for row,gender in enumerate(('female','male')):
            tile=Image.new('RGB',(160,160),bg)
            draw=ImageDraw.Draw(tile)
            draw.polygon([(0,160),(0,117),(111,62),(160,84),(160,160)],fill=shade(bg,.94))
            draw.polygon([(0,160),(0,142),(49,118),(77,132),(148,96),(160,102),(160,160)],fill=shade(bg,.88))
            bust=view(figure(race,gender,era),400,400,False).crop((91,12,315,236))
            bust=bust.resize(tile.size,Image.Resampling.LANCZOS)
            tile.paste(bust,(0,0),bust)
            atlas.paste(tile,(160*col,160*row))
    atlas.save(directory/'mayors.webp',quality=90,method=5)


if __name__=='__main__':
    for era in range(4):
        directory=ASSETS if era==0 else ASSETS/'eras'/str(era)
        directory.mkdir(parents=True,exist_ok=True)
        for race in RACES:
            sheet(race,['farmer','pupil','trader'],296,256,'residents',era,directory)
            sheet(race,['female','male'],200,200,'mayor',era,directory)
            for i,role in enumerate(['cook','courier','musician']):
                view(figure(race,role,era),248,252,False).save(directory/f'guide-{race}-{i}.webp',quality=88,method=5)
        portraits(era,directory)
