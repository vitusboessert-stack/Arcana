"""Arcana's baked geography. Heights and water are independent of sprite artwork."""
from math import hypot
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# Ridge spines sit between authored travel corridors. Height and shoulder width
# are world pixels. Connected samples give the summits a continuous saddle.
RIDGES = (
    (96,86,[(180,680),(260,635),(320,620),(392,568),(486,557)]),
    (174,104,[(264,151),(329,175),(398,172),(478,224),(515,280)]),
    (124,70,[(703,181),(755,221),(773,263),(846,302)]),
    (131,75,[(1110,237),(1165,285),(1226,314),(1288,272),(1392,288)]),
    (112,82,[(1175,465),(1226,507),(1296,561),(1343,616)]),
    (164,104,[(1372,627),(1454,688),(1531,757),(1584,826),(1674,941)]),
    (87,91,[(891,965),(934,1045),(984,1149),(1088,1199)]),
    (103,96,[(2243,425),(2326,376),(2420,370),(2507,310)]),
    (145,128,[(2750,728),(2800,792),(2950,852),(2990,1025),(3106,1085)]),
    (143,116,[(2730,1490),(2795,1460),(2884,1530),(2982,1580),(3080,1630)]),
    (136,103,[(1717,1474),(1798,1520),(1867,1626),(1815,1772),(1869,1841)]),
    (113,107,[(2061,1526),(2113,1638),(2140,1734),(2105,1840)]),
    (155,122,[(463,1702),(559,1785),(661,1828),(770,1872),(890,1984),(1052,1980)]),
)

def curve(points):
    """Catmull-Rom positions keep the existing channel control points exact."""
    for i, (b,c) in enumerate(zip(points, points[1:])):
        a, d = points[max(0,i-1)], points[min(len(points)-1,i+2)]
        steps = max(2, round(hypot(c[0]-b[0],c[1]-b[1])/3))
        for j in range(steps):
            t = j/steps
            xy = [round(.5*(2*q+(-p+r)*t+(2*p-5*q+4*r-s)*t*t+(-p+3*q-3*r+s)*t*t*t))
                  for p,q,r,s in zip(a,b,c,d)]
            yield *xy, (i+t)/(len(points)-1)
    yield *points[-1], 1.


# Source on the ridge, then a short north-to-south drop into the existing basin.
FALLS = (([(1181,449),(1150,475),(1127,497),(1124,511),(1095,515)],497),)


def river_mask(world, size):
    mask = Image.new('L',size)
    draw = ImageDraw.Draw(mask)
    for i, river in enumerate(world['waterways']):
        for x,y,t in curve(river):
            radius = round((5 if i not in (1,5) else 4) + t*8 + 1.8*np.sin(t*21+i))
            draw.ellipse((x-radius,y-radius,x+radius,y+radius),fill=255)
    for course,_ in FALLS:
        for x,y,t in curve(course):
            radius = round(3+t*2)
            draw.ellipse((x-radius,y-radius,x+radius,y+radius),fill=255)
    return mask


def relief(world, land, rivers, settlements):
    w,h = land.size
    Y,X = np.ogrid[0:h:2,0:w:2]
    base = (19 + 5*np.sin(X/63 + np.sin(Y/110)) + 6*np.sin((Y-X*.36)/58)).astype('float32')
    spine = np.zeros_like(base)
    offset = 5*np.sin(X/21+Y/64)+4*np.cos(X/43-Y/19)
    for height,width,points in RIDGES:
        dist = np.full_like(base,1e8)
        for (x,y),(ex,ey) in zip(points,points[1:]):
            dx,dy = ex-x,ey-y
            frac = np.clip(((X-x)*dx+(Y-y)*dy)/(dx*dx+dy*dy),0,1)
            distance = (X-x-frac*dx)**2 + (Y-y-frac*dy)**2
            np.minimum(dist,distance,out=dist)
        peak = np.maximum(0,1-(np.sqrt(dist)+offset)/(width*1.65))
        envelope = .85+.15*np.sin(X/42+Y/83)
        np.maximum(spine,height*envelope*peak**1.5,out=spine)

    def smooth_mask(image, radius):
        return np.asarray(image.resize((w//2,h//2),Image.Resampling.NEAREST).filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32)/255

    roads = Image.new('L',(w,h))
    road_draw = ImageDraw.Draw(roads)
    for route in world['roads'] + [path for group in settlements for path in group['paths']]:
        road_draw.line([tuple(p) for p in route],fill=255,width=46,joint='curve')
    for x,y in world['anchors'].values():
        road_draw.ellipse((x-29,y-23,x+29,y+23),fill=255)
    valley = smooth_mask(rivers.filter(ImageFilter.MaxFilter(29)),11)
    terrace = smooth_mask(roads,9)
    shore = smooth_mask(land,13)
    floor = np.minimum(1,shore*1.55)
    elevation = (base + spine*(1-np.minimum(.92,terrace*.84+valley*1.28))) * floor
    for settlement in settlements:
        for site in settlement['sites']:
            x,y = site['x'],site['y']
            distance = np.hypot((X-x)/1.2,Y-y)
            footprint = np.clip((17-distance)/7,0,1)
            elevation += (elevation[y//2,x//2]-elevation)*footprint
    dry = np.asarray(land)[::2,::2]>0
    elevation = np.where(dry,np.maximum(2,elevation),0)
    return elevation, terrace
