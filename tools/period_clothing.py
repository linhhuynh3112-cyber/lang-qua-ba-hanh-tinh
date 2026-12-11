"""Voxel garments for the village timeline, sharing the original body pivots."""
def dress(block, period, accent, skin, role):
    if period == 0:
        # One-shoulder hide wrap, uneven hem and a cord of pale beads.
        block(-4,-3,5,8,7,6,'#aa7045')
        for i in range(5):
            block(-4+i,-2,10+i,3,6,2,'#bc8656')
            block(-4+i,4,10+i,1,1,1,'#f4dcab')
        for x in (-4,0,3): block(x,3,3,2,1,3,'#88573d')
        block(-5,-4,22,10,10,2,'#9b6546')
        for x in (-3,0,3): block(x,5,23,1,1,1,'#fff0c2')
        block(-6,-2,11,4,5,5,'#a07b55')
        block(-6,-1,10,2,3,2,'#dfc599')
    elif period == 1:
        # Linen smock and a woven seed pannier bound with two dark hoops.
        block(-4,-3,4,8,7,10,'#deb981')
        block(-4,4,6,8,1,2,'#789656')
        block(-4,-6,6,8,3,7,'#c38d47')
        for z in (7,10,13): block(-4,-7,z,8,1,1,'#866239')
        for z,r in [(24,7),(25,5),(26,3)]: block(-r,1-r,z,2*r,2*r,1,'#e5c178')
    elif period == 2:
        # Patterned wool skirt with stepped fringe and a copper shoulder clasp.
        block(-4,-3,4,8,7,7,'#b76e48')
        for x in range(-4,4,2): block(x,4,3,1,1,4,'#f0c889')
        block(-4,-3,10,8,7,4,'#497a81')
        block(-4,4,12,3,1,2,'#e0a456')
        block(-5,-4,23,10,9,2,'#41657c')
        block(-3,4,24,6,1,1,'#d3a153')
    elif period == 3:
        # Folded mantle and a broad coloured border visible on both views.
        block(-4,-3,3,9,7,11,'#f0dfb3')
        block(-4,-4,4,3,9,10,'#98526e')
        for i in range(5): block(-3+i,4,13-i,3,1,2,'#ae6684')
        block(2,4,12,2,1,2,'#dcaa56')
        for x in (-5,4):
            block(x,0,23,2,4,2,'#72935b')
            block(x,3,24,2,3,1,'#a6bf75')
        block(-4,-4,2,8,2,9,'#a35977')
    elif period == 4:
        block(-4,4,7,8,1,2,'#a94442')
        for i in range(5): block(-3+i,4,13-i,2,1,1,'#ffdf9d')
        block(3,4,4,2,1,3,'#b64948')
    elif period == 5:
        block(-3,4,6,7,1,7,'#6d5448')
        for x in (-3,2): block(x,5,11,1,1,4,'#dda95e')
        block(-5,-3,24,10,7,3,'#42596c')
        block(-4,3,24,8,3,1,'#6e8891')
    elif period == 6:
        block(-4,3,7,8,2,7,'#307e84')
        block(-1,5,8,1,1,6,'#eddbc3')
        block(2,5,10,2,1,3,'#e9ece2')
        block(-5,-3,24,10,7,2,'#2e747d')
        block(-4,3,24,8,4,1,'#55b1ad')
        block(-6,0,19,2,5,4,'#385b70')
        block(-6,3,18,1,3,1,'#80dada')
    else:
        for x in (-6,4): block(x,-2,18,2,5,6,'#e1e6d5')
        block(-5,-4,24,10,8,2,'#e1e6d5')
        block(-4,5,21,8,1,1,'#78f4f3')
        block(-4,-6,7,8,3,7,'#506e85')
        for x in (-4,2): block(x,-7,8,2,1,5,'#9ce3d8')
    # Role-specific trim never hides ears, horns or wings.
    trim={'farmer':'#849746','pupil':'#5189a1','trader':accent}[role]
    block(2,4,7,2,1,2,trim)
