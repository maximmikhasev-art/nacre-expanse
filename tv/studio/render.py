"""Render the research miniatures offline with Blender 4.3 and Cycles."""
import bpy
import bmesh
import importlib
import math
import sys
import json
import os
from pathlib import Path
from mathutils import Vector, Euler, Matrix

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
import model

args = sys.argv[sys.argv.index('--')+1:]
out = Path(args[0]).resolve()
out.mkdir(exist_ok=True, parents=True)
catalog = json.loads((ROOT/'catalog.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.resolution_x = scene.render.resolution_y = int(os.getenv("PLATE_SIZE", "512"))
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.compression = 15
scene.cycles.samples = int(os.getenv("PLATE_SAMPLES", "10"))
scene.cycles.max_bounces = 3
scene.cycles.transparent_max_bounces = 3
scene.cycles.use_denoising = False
scene.cycles.sample_clamp_indirect = 2.5
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Observatory')
scene.world.color = (.18, .23, .36)

palette = {
 'steel':(0.19,0.27,0.36), 'silver':(.6,.74,.81), 'ivory':(.92,.85,.71),
 'dark':(.045,.075,.115), 'black':(.01,.015,.026), 'gold':(.9,.45,.09),
 'brass':(.58,.28,.095), 'copper':(.73,.2,.06), 'red':(.55,.028,.01),
 'orange':(.94,.22,.018), 'green':(.045,.37,.19), 'blue':(.034,.14,.38),
 'violet':(.23,.055,.44), 'glass':(.047,.37,.55),
 'cyan':(.015,.71,1), 'hot':(1,.24,.018), 'mint':(.02,1,.56), 'pink':(1,.04,.24),
 'ice':(.66,.88,1), 'lime':(.38,1,.05), 'lilac':(.44,.11,1)
}
lights = {'cyan','hot','mint','pink','ice','lime','lilac'}
materials = {}
for name, color in palette.items():
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    node = m.node_tree.nodes.get("Principled BSDF")
    node.inputs['Base Color'].default_value = (*color, 1)
    node.inputs['Metallic'].default_value = .68 if name in ('steel','silver','dark','black','brass','gold','copper') else .29
    node.inputs['Roughness'].default_value = .29
    if name == 'glass':
        node.inputs['Metallic'].default_value = .22
        node.inputs['Transmission Weight'].default_value = .62
        node.inputs['Roughness'].default_value = .1
    if name in lights:
        node.inputs['Emission Color'].default_value = (*color,1)
        node.inputs['Emission Strength'].default_value = 4
    materials[name] = m

def attach(data, loc):
    ob = bpy.data.objects.new(data.name, data)
    scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = (-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return ob

camera = attach(bpy.data.cameras.new("Studio"), (4,-7,4.4))
scene.camera = camera
camera.data.type = "ORTHO"
camera.data.ortho_scale = 4
for loc, color, energy, width, height in [
        ((-3,-4,6),(1,.89,.74),710,5,2), ((4,2,3),(.26,.67,1),1050,1,5),
        ((-3,3,1),(1,.57,.29),540,3,1), ((0,-4,-2),(.48,.68,1),230,2,3)]:
    lamp = bpy.data.lights.new("Strip",'AREA')
    lamp.energy, lamp.color, lamp.shape = energy, color, 'RECTANGLE'
    lamp.size, lamp.size_y = width, height
    attach(lamp, loc)

def mesh(shape, size, mat):
    mesh = bpy.data.meshes.new(shape)
    bm = bmesh.new()
    if shape == "box":
        x,y,z,b = size
        bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=Vector((x,y,z)), verts=list(bm.verts))
        if b:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(b,min(x,y,z)*.24), segments=2,affect="EDGES")
    elif shape == "cone":
        a,b,h,n = size
        bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=a,radius2=b,depth=h)
        if n>=16:
            for f in bm.faces:
                f.smooth = len(f.verts)<=4
    elif shape == "orb":
        bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=1)
        bmesh.ops.scale(bm,vec=Vector(size),verts=list(bm.verts))
        for f in bm.faces: f.smooth = True
    elif shape == 'ring':
        major, minor = size
        verts = []
        for i in range(64):
            angle = math.tau*i/64
            for j in range(12):
                phi = math.tau*j/12
                r = major+minor*math.cos(phi)
                verts.append(bm.verts.new((r*math.cos(angle),r*math.sin(angle),minor*math.sin(phi))))
        for i in range(64):
            for j in range(12):
                face = bm.faces.new([verts[(a%64)*12+b%12] for a,b in ((i,j),(i+1,j),(i+1,j+1),(i,j+1))])
                face.smooth=True
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(materials[mat])
    return mesh

def render(key):
    model.parts.clear()
    importlib.import_module(catalog[key]['module']).build(key)
    assert model.parts, key
    cache, objects, bounds = {}, [], []
    inv = camera.rotation_euler.to_matrix().transposed()
    for shape, pos, material, rot, dims in model.parts:
        ident = (shape, dims, material)
        if ident not in cache:
            cache[ident] = mesh(shape,dims,material)
        item = bpy.data.objects.new(shape, cache[ident])
        scene.collection.objects.link(item)
        item.rotation_euler = Euler(tuple(math.radians(n) for n in rot))
        item.location = pos
        objects.append(item)
    bpy.context.view_layer.update()
    for item in objects:
        mat = inv @ item.matrix_world.to_3x3()
        center = inv @ item.location
        # Accurate projected bounds of each mesh, including tilted circular parts.
        for row in (0,1):
            axis = mat[row]
            extents = [axis.dot(v.co)+center[row] for v in item.data.vertices]
            bounds.append((row,min(extents),max(extents)))
    limits = [(min(l for r,l,h in bounds if r==row),max(h for r,l,h in bounds if r==row)) for row in (0,1)]
    offset = inv.transposed() @ Vector([sum(b)/2 for b in limits]+[0])
    scale = 3.45/max(b-a for a,b in limits)
    for obj in objects:
        obj.location = (obj.location-offset)*scale
        obj.scale = (scale,)*3
    scene.render.filepath = str(out/(key+'.png'))
    bpy.ops.render.render(write_still=True)
    for obj in objects: bpy.data.objects.remove(obj,do_unlink=True)
    for data in cache.values(): bpy.data.meshes.remove(data)
    print('RENDERED', key, flush=True)

for name in args[1:] or catalog:
    if not (out/(name+'.png')).is_file():
        render(name)

