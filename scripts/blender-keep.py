"""Import the standalone GLB in Blender 4.2 and prepare a lit, editable model file."""
from pathlib import Path
import math
import sys
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parent.parent
out = root / 'model'
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.render.fps = 48
scene.render.fps_base = 1
scene.frame_start = 0
scene.frame_end = 647
bpy.ops.import_scene.gltf(filepath=str(root / 'dist' / 'Wandering-Keep.glb'), import_pack_images=True)
parts = [o for o in scene.objects if o.type == 'MESH']
assert len(parts) > 180
assert len(bpy.data.images) >= 2
assert all(im.packed_file is not None for im in bpy.data.images if im.type == 'IMAGE')
print('GLB import:', len(parts), 'mesh objects,', len(bpy.data.actions), 'actions.')
feet = [o for o in parts if 'shoe' in o.name]
assert len(feet) == 4
def soles(i):
    scene.frame_set(i)
    return [o.matrix_world.translation.copy() for o in feet]
start = soles(0)
scale = bpy.data.objects['Architecture'].scale.x
assert abs(scale-2) < 1e-5
assert abs(bpy.data.objects['Aerial manor'].matrix_world.to_scale().x-1) < 1e-5
# Check the imported geometry in metres, with Blender's Z axis pointing up.
low, high = Vector((math.inf,)*3), Vector((-math.inf,)*3)
for part in parts:
    world = part.matrix_world
    for vertex in part.data.vertices:
        p = world @ vertex.co
        for j in range(3):
            low[j] = min(low[j], p[j])
            high[j] = max(high[j], p[j])
print('Keep dimensions (width, depth, height) in metres:', high-low)
assert (high-low-Vector((49.862,32.417,52.829))).length < .01
assert abs(low.z) < .001
moves = [soles(i) for i in range(0,108,9)]
assert all(max((pose[j]-start[j]).length for pose in moves) > 1.6 for j in range(4))
assert all((v-start[j]).length < .001 for j, v in enumerate(soles(108)))
print('Animation verified: all four shoes move and return to start.')
room = bpy.data.objects['Crystal chamber']
heart = bpy.data.objects['The sapphire heart']
house = bpy.data.objects['Aerial manor']
assert heart.parent == room and room.parent.parent == house
scene.frame_set(0)
start_heart = heart.matrix_world.copy()
shard = bpy.data.objects['Sapphire shard 1']
start_shard = shard.matrix_world.copy()
scene.frame_set(108)
assert (heart.matrix_world.translation-start_heart.translation).length > .07
assert (shard.matrix_world.translation-start_shard.translation).length > .3
scene.frame_set(648)
assert (heart.matrix_world.translation-start_heart.translation).length < .001
assert (shard.matrix_world.translation-start_shard.translation).length < .001
scene.frame_set(8)
# The deck, shaft, glazing and exterior are one hierarchy in one GLB.
shell = bpy.data.objects['Architecture']
for part_name in ('Drawing room and dining bay','Glasshouse','Astronomical lantern','West promenade','Sunset Porch','The forward lookout','The whistling roof','Lake clock',
                  'Pilot’s Deck','The weather office','The last apple tree','Mended canvas sweeps',
                  'Observatory • the travelling chart','Clock hall and upper arcade','Spiral stair','The overlook • hanging garden',
                  'Furnished rooms','Common reading table','Carved chimneypiece','Glasshouse • apothecary',
                  'Library stair','The high galleries','Hall lancets and balcony arch'):
    part = bpy.data.objects[part_name]
    assert part in shell.children_recursive, part_name
    assert not part.hide_render and not part.hide_viewport
print('Verified integrated decks, terraces, interior spiral and observatory.')
studio = bpy.data.collections.new('Studio • camera and lights')
scene.collection.children.link(studio)
def obj(name,data,loc,look_at=(0,0,11)):
    item = bpy.data.objects.new(name, data)
    studio.objects.link(item)
    item.location = Vector(loc)*scale
    item.rotation_euler = (Vector(look_at)*scale-item.location).to_track_quat('-Z','Y').to_euler()
    return item
camera = obj('Portrait', bpy.data.cameras.new('Portrait'), (27,-48,7.5), (-.55,0,11.96))
scene.camera = camera
camera.data.lens = 60.7
camera.data.clip_end = 500
angle = .365
interior = obj('Crystal chamber view',bpy.data.cameras.new('Crystal chamber view'),
               (2.418*math.sin(angle),-2.418*math.cos(angle),2.045), (0,0,2.48))
interior.data.lens = 15.7
interior.parent = house
hall = obj('Looking out to the clock balcony',bpy.data.cameras.new('Clock hall'),
           (.47,-.15,7.87),(3.4,.036,7.715))
hall.data.lens = 17.4
hall.parent = house
study = obj('The library doorway',bpy.data.cameras.new('Library'),
            (.604,2.425,10.87),(.604+math.sin(.396),2.425-math.cos(.396),10.87))
study.data.sensor_fit='VERTICAL'
study.data.lens=study.data.sensor_height/(2*math.tan(math.radians(55)/2))
study.parent=house
def west_view(name,height,slope):
    view = obj(name,bpy.data.cameras.new(name),(-1.17,.51,height),
               (-1.17-math.sin(2.66),.51+math.cos(2.66),height+slope))
    view.data.lens=18.6
    view.parent=house
    return view
kitchen=west_view('Kitchen',7.87,-.045)
quarters=west_view('Quarters',10.87,.045)
glasshouse = obj('Herbarium',bpy.data.cameras.new('Apothecary'),(6.10,0,7.87),(7.62,0,7.786))
glasshouse.data.lens=16.5
glasshouse.parent=house
lookout = obj('Observatory view',bpy.data.cameras.new('Telescope'),
              (-.104,1.624,21.035),(1.91,1.174,21.612))
lookout.data.lens = 13.57
lookout.parent = house
porch = obj('Sunset Porch entrance',bpy.data.cameras.new('Sunset Porch view'),
            (-5.49,.17,10.87),(-8.75,-.18,10.51))
porch.data.lens = 16.4
porch.parent = house
armchair = obj('Lakeside armchair',bpy.data.cameras.new('Lake view'),
               (-7.92,2.13,10.70),(-8.46,7.11,10.54))
armchair.data.lens = 16.1
armchair.parent = house
helm = obj('Pilot’s Deck entry',bpy.data.cameras.new('Helm'),
           (9.895,-.046,7.87),(11.952,0,7.542))
helm.data.lens=16.8
helm.parent=house
aft = obj('Aft elevation',bpy.data.cameras.new('Porch and steamworks'),(-47,-49,16.5),(0,0,12))
aft.data.lens = 72.5
orchard = obj('The lake side',bpy.data.cameras.new('The lake side'),(36,57,15),(0,0,12.86))
orchard.data.lens=74
rowan = obj('Old Rowan',bpy.data.cameras.new('The lookout and helm'),(23,-5,7.2),(8.6,0,6.27))
rowan.data.lens=41
mill = obj('West mill',bpy.data.cameras.new('Mill and sails'),(-12,-23,15),(-3.5,-5.52,13.41))
mill.data.lens=47
for name,loc,energy,size,color in [
    ('Morning sun',(19,-10,34),17200,7,(1,.83,.61)),
    ('Sky',(-18,-12,20),5200,15,(.56,.73,1)),
    ('Edge',(-11,13,25),18300,8,(1,.63,.3)),
    ('Long reflection',(15,8,13),6900,10,(.52,.75,1)),
    ('Footlights',(4,-16,4),880,8,(1,.79,.55))]:
    data = bpy.data.lights.new(name,'AREA')
    data.color,data.energy,data.shape,data.size = color,energy*scale**2,'DISK',size*scale
    obj(name,data,loc)
def glow(name, color, power, radius, loc):
    light = bpy.data.lights.new(name,'POINT')
    light.color = color
    light.energy = power*scale**2
    light.shadow_soft_size = radius*scale
    obj(name,light,loc).parent = house
for side in [-1,1]:
    glow('Heart glow',(.006,.14,1),49,.43,(side*.536,-side*.617,2.684))
for i in [1,3,6,8]:
    a = angle+(i+.5)*math.tau/10
    glow('Arcade lantern',(1,.43,.115),72,.21,(2.482*math.sin(a),-2.482*math.cos(a),2.384))
for y in (8.84,11.77):
    for x in (-2.38,1.98):
        if y>10 and x>0:
            continue
        glow('Chandelier', (1,.54,.29), 126, .36, (x,-.19 if x<0 else 0,y))
for y in (2.81,5.73,8.71):
    glow('Stair lantern', (1,.51,.21), 52, .31, (-2.735,1.78,y))
for level in (8.26,11.29):
    glow('Porch daylight',(.75,.89,1),30,.92,(-4.25,-2.23,level))
glow('Firelight',(1,.325,.067),33,.22,(1.41,-2.42,10.43))
glow('Cauldron light',(1,.36,.077),12,.13,(-2.64,-2.418,7.805))
glow('Solar dial',(1,.58,.19),23,.26,(-2.65,-2.135,8.659))
glow('Noon',(1,.498,.15),21,.24,(2.777,1.57,8.446))
glow('Moonbeam',(.55,.77,1),14,.268,(2.984,-1.66,8.476))
glow('Summoning',(1,.57,.28),4,.166,(1.924,-1.084,10.803))
glow('The book flight',(1,.69,.4),12,.322,(1.6,-.29,11.581))
glow('Magic mirror',(.37,.29,.62),3,.16,(-1.63,-2.669,11.178))
glow('Canopy',(1,.65,.28),11,.159,(-2.56,-2.08,11.188))
glow('Spirit of spring',(1,.67,.33),10,.24,(7.381,0,8.348))
for x,y,z in [(3.69,10.91,-1.67),(-3.505,10.729,-2.724),(-1.615,10.729,-2.724),(3.07,7.67,-1.53),(2.97,7.96,1.6)]:
    glow('Candlelight',(1,.52,.18),26,.13,(x,z,y))
glow('Lantern', (1,.73,.42), 79, .48, (1.67,1.92,22.06))
glow('Window reflection', (.94,.955,1), 30, .89, (3.74,-1.98,11.216))
glow('Reflected skylight',(.92,.914,1),36,1.13,(1.903,1.861,10.73))
glow('Vault bounce', (1,.85,.71), 22, 1.0, (1.64,-.16,11.59))
glow('Mantel reflection',(1,.73,.51), 23, .68, (1.56,-1.24,11.48))
# Broad studio daylight through the actual deep window reveals.
for j in (0,2.28):
    light=bpy.data.lights.new('Window daylight','AREA')
    light.color,light.energy,light.shape=(.87,.918,1),264*scale**2,'RECTANGLE'
    light.size,light.size_y=1.34*scale,1.74*scale
    obj('Window daylight',light,(5.04,-j,11.398),(1.09,.528-j,10.294)).parent=house
# The studio backdrop is bright behind the high windows in the study shot.
# It lives in the photo studio and does not obstruct the exterior orbit.
for ob in parts:
    if ob.active_material and ob.active_material.name.startswith('Pale blown glass'):
        ob.visible_shadow=False

glow('Palm house', (1,.75,.55), 76, .39, (7.08,0,8.54))
world = scene.world = bpy.data.worlds.new('Deep sky')
world.use_nodes = True
nodes,links = world.node_tree.nodes,world.node_tree.links
bg=nodes.get('Background')
bg.inputs[0].default_value = (.23,.29,.46,1)
bg.inputs[1].default_value = .68
# A seamless cove is kept in its own collection and can be hidden in one click.
mesh=bpy.data.meshes.new('Sweep')
profile=[(-80,-.01),(10,-.01)]
for i in range(1,25):
    a=math.pi*i/48
    profile.append((10+12*math.sin(a),12-12*math.cos(a)-.01))
profile.append((22,80))
verts=[(x,y,z) for y,z in profile for x in (-85,85)]
mesh.from_pydata(verts,[],[(i,i+1,i+3,i+2) for i in range(0,len(verts)-2,2)])
for f in mesh.polygons:
    f.use_smooth=True
sweep=bpy.data.objects.new('Studio backdrop',mesh)
studio.objects.link(sweep)
sweep.scale = (scale,)*3
sweep.rotation_euler.z = .395
mat=bpy.data.materials.new('Deep marine')
mat.use_nodes=True
sh=mat.node_tree.nodes.get('Principled BSDF')
sh.inputs['Base Color'].default_value=(.012,.022,.045,1)
sh.inputs['Roughness'].default_value=.94
sh.inputs['Specular IOR Level'].default_value=.12
mesh.materials.append(mat)
scene.render.engine='CYCLES'
# Worn edges, pores and uneven pigment at room scale for the interior cameras.
for mat in bpy.data.materials:
    if not mat.use_nodes or not mat.name.startswith(('Weathered pier','Brownstone','Midnight plaster','Carved walnut','Oiled mahogany','Smoke-stained','Smoked, carved','Fire-darkened','Waxed oak','Stained hide','Oxblood','Old bronze','Madder and','Fired earth','Hand-cut limestone','Oil-rubbed','Pale stone','Polished','Lime mortar','Hearthstone','Moss cushion','Wine silk','Pine damask','Royal velvet','Peacock','Armour','Engraved bronze','Bright gilding','Antique copper','Kingfisher','Beaten copper','Star lantern ·','Palm house ·','Polished basalt','Gunmetal','Burnished fittings','Malachite','Bone china','Wheat crust','Morocco','Flax linen','Bone','Red clay','Green tincture','Crocus infusion')):
        continue
    N,L=mat.node_tree.nodes,mat.node_tree.links
    sh=N.get('Principled BSDF')
    if not sh:
        continue
    wood=mat.name.startswith(('Carved walnut','Oiled mahogany','Waxed oak'))
    tex=N.new('ShaderNodeTexCoord')
    noise=N.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=16 if wood else 5.1
    noise.inputs['Roughness'].default_value=.731
    noise.inputs['Detail'].default_value=8
    L.new(tex.outputs['Object'],noise.inputs['Vector'])
    ramp=N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position=.27
    ramp.color_ramp.elements[0].color=(.41,.395,.386,1) if wood else (.189,.163,.15,1)
    ramp.color_ramp.elements[1].position=.686
    ramp.color_ramp.elements[1].color=(1.28,1.41,1.59,1)
    L.new(noise.outputs[0],ramp.inputs[0])
    pigment=N.new('ShaderNodeMixRGB')
    pigment.blend_type='MULTIPLY'
    pigment.inputs[0].default_value=.91
    base=sh.inputs['Base Color']
    if base.is_linked:
        L.new(base.links[0].from_socket,pigment.inputs[1])
    else:
        pigment.inputs[1].default_value=base.default_value
    L.new(ramp.outputs[0],pigment.inputs[2])
    L.new(pigment.outputs[0],base)
    bump=N.new('ShaderNodeBump')
    bump.inputs['Distance'].default_value=.013 if wood else .014
    bump.inputs['Strength'].default_value=.34 if wood else .32
    L.new(noise.outputs[0],bump.inputs['Height'])
    L.new(bump.outputs[0],sh.inputs['Normal'])
    for i,nd in enumerate([tex,noise,ramp,pigment,bump]):
        nd.location=(-1120+i*205,760 if i!=4 else 435)
scene.cycles.samples=54
scene.cycles.use_denoising=True
# Small haloes on the luminous inlays. The geometry also emits into Cycles.
scene.use_nodes=True
tree=scene.node_tree
bloom=tree.nodes.new('CompositorNodeGlare')
bloom.glare_type='FOG_GLOW'
bloom.quality='HIGH'
bloom.threshold=1.32
bloom.size=7
bloom.mix=-.51
tree.links.new(tree.nodes.get('Render Layers').outputs['Image'],bloom.inputs['Image'])
tree.links.new(bloom.outputs['Image'],tree.nodes.get('Composite').inputs['Image'])
# A distant ring of actual ridgelines around the studio, below the observatory.
# Keep the seamless sweep for the exterior product portrait.
def mountain_stage():
    from mathutils import noise
    verts, faces, shades=[],[],[]
    noise.seed_set(4724)
    count=512
    for layer in range(3):
        start=len(verts)
        for j in range(22):
            v=j/21
            for i in range(count):
                a=math.tau*i/count
                u,w=math.sin(a),math.cos(a)
                def ridge(n,k):
                    return noise.fractal(Vector((u*n,w*n,layer*13.32+k)),.72,2.18,5,noise_basis='PERLIN_NEW')
                r=63+layer*43+v*24+3*ridge(5,v)
                height=(13+layer*13+13*ridge(3,0)+7*ridge(11,v))*v-16*(1-v)
                verts.append((r*u,r*w,height))
                snow=max(0,min(1,(height-31+6*ridge(12,.4))*.33))
                light=max(.14, .59+.28*math.sin(a*37)+.49*ridge(18,v*4))
                rock=[(.012,.059,.061),(.062,.113,.22),(.18,.248,.412)][layer]
                shades.append(tuple((c*(1-snow)+snow*.97)*light for c in rock)+(1,))
                if j>0:
                    k=start+j*count
                    f=k+i
                    g=k+(i+1)%count
                    faces.append((f-count,g-count,g,f))
    mesh=bpy.data.meshes.new('Valley')
    mesh.from_pydata(verts,[],faces)
    colour=mesh.color_attributes.new(name='Moraine',type='FLOAT_COLOR',domain='POINT')
    for entry,c in zip(colour.data,shades):
        entry.color=c
    distant=bpy.data.objects.new('Alpine ridges',mesh)
    distant.scale=(scale,)*3
    studio.objects.link(distant)
    mat=bpy.data.materials.new('Blue distance')
    mat.use_nodes=True
    n,l=mat.node_tree.nodes,mat.node_tree.links
    attr=n.new('ShaderNodeVertexColor')
    attr.layer_name=colour.name
    emit=n.new('ShaderNodeEmission')
    l.new(attr.outputs['Color'],emit.inputs[0])
    l.new(emit.outputs[0],n.get('Material Output').inputs['Surface'])
    mesh.materials.append(mat)
    return distant
mountains=mountain_stage()
mountains.hide_render=True
scene.cycles.max_bounces=5
scene.cycles.transparent_max_bounces=10
scene.render.resolution_percentage=100
scene.render.resolution_x=1520
scene.render.resolution_y=1440
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//Wandering-Keep.png'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=.10
bpy.ops.object.select_all(action='DESELECT')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.clip_end=500
            view.region_3d.view_perspective='CAMERA'
            view.region_3d.view_camera_zoom=7
            view.overlay.show_overlays=False
            view.shading.color_type='MATERIAL'
            view.shading.type='MATERIAL'
for im in bpy.data.images:
    if im.type=='IMAGE' and im.packed_file is None:
        im.pack()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out / 'Wandering-Keep.blend'), compress=True, check_existing=False)
if '--render-keep' in sys.argv:
    prefs=bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX','CUDA','HIP','METAL'):
        try:
            prefs.compute_device_type=backend
            prefs.refresh_devices()
            if any(device.type==backend for device in prefs.devices):
                for device in prefs.devices:
                    device.use=device.type==backend
                scene.cycles.device='GPU'
                print('Rendering with', backend)
                break
        except (TypeError,RuntimeError):
            continue
    sweep.hide_render=True
    mountains.hide_render=False
    scene.camera = study
    scene.cycles.samples=94
    scene.view_settings.exposure=-.31
    bg.inputs[0].default_value=(1,.97,.941,1)
    bg.inputs[1].default_value=2.9
    scene.render.resolution_x=1104
    scene.render.resolution_y=1466
    scene.render.filepath=str(out / 'Library.png')
    if '--study-only' in sys.argv:
        scene.render.resolution_percentage=68
        scene.cycles.samples=12
        scene.render.filepath=str(root / '.qa' / 'Library.png')
    bpy.ops.render.render(write_still=True)
    if '--study-only' in sys.argv:
        sys.exit(0)
    sweep.hide_render=False
    mountains.hide_render=True
    scene.camera = camera
    scene.cycles.samples=54
    scene.view_settings.exposure=.10
    bg.inputs[0].default_value=(.23,.29,.46,1)
    bg.inputs[1].default_value=.68
    scene.render.resolution_x=1520
    scene.render.resolution_y=1440
    scene.render.filepath=str(out / 'Wandering-Keep.png')
    bpy.ops.render.render(write_still=True)
    scene.cycles.samples=32
    for view, name, heading, w, h, frame in [
        (orchard,'Orchard',2.58,1520,1520,16),
        (aft,'Sunset-Porch',-.765,1520,1520,8),
        (rowan,'Rowan',1.31,1408,960,96),
        (mill,'Windmill',-.39,1408,1176,8)
    ]:
        scene.frame_set(frame)
        sweep.rotation_euler.z=heading
        scene.camera=view
        scene.render.resolution_x=w
        scene.render.resolution_y=h
        scene.render.filepath=str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)
    scene.frame_set(8)
    sweep.hide_render=True
    mountains.hide_render=False
    scene.camera = interior
    scene.render.resolution_x=1600
    scene.render.resolution_y=1000
    for view, name in [(kitchen,'Kitchen'),(quarters,'Quarters'),(interior,'Crystal-Chamber'),(hall,'Clock-Hall'),(glasshouse,'Glasshouse'),(lookout,'Observatory'),(helm,'Helm')]:
        scene.camera = view
        scene.view_settings.exposure= -.68 if view==lookout else -.26
        bg.inputs[0].default_value=(.163,.34,.68,1)
        bg.inputs[1].default_value=.81
        scene.render.filepath=str(out / (name+'.png'))
        bpy.ops.render.render(write_still=True)
