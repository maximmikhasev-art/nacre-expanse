"""Modelling primitives in local units, Z up. Euler angles are degrees."""
import math

parts = []
def _add(shape, pos, mat, rot, *dims):
    parts.append((shape, tuple(pos), mat, tuple(rot), dims))

def box(pos, size, mat='steel', rot=(0,0,0), bevel=0.035):
    _add("box", pos, mat, rot, *size, bevel)

def cyl(pos, radius, depth, mat='steel', rot=(0,0,0), sides=40):
    cone(pos, radius, radius, depth, mat, rot, sides)

def cone(pos, bottom, top, depth, mat='steel', rot=(0,0,0), sides=32):
    _add("cone", pos, mat, rot, bottom, top, depth, sides)

def orb(pos, radius, mat='steel', rot=(0,0,0)):
    size = (radius,)*3 if isinstance(radius,(int,float)) else radius
    _add("orb", pos, mat, rot, *size)

def ring(pos, major, minor, mat='gold', rot=(0,0,0)):
    _add("ring", pos, mat, rot, major, minor)

def rod(a,b,radius,mat='steel',sides=16):
    x,y,z = (v-u for u,v in zip(a,b))
    length = math.sqrt(x*x+y*y+z*z)
    if length > 1e-7:
        center = tuple((v+u)/2 for u,v in zip(a,b))
        rot = (0, math.degrees(math.acos(z/length)), math.degrees(math.atan2(y,x)))
        cyl(center, radius, length, mat, rot, sides)

