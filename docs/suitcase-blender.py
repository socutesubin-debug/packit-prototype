import bpy, math, bmesh
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene

def mat(name,color,metal=0.0,rough=0.5):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    return m
SHELL=mat('Shell',(0.9,0.9,0.92),0.1,0.3)
DARK=mat('Dark',(0.04,0.04,0.045),0.0,0.55)
METAL=mat('Metal',(0.75,0.76,0.78),1.0,0.25)

def box(name,size,loc,m,bevel=0.0,seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object; o.name=name; o.scale=size
    bpy.ops.object.transform_apply(scale=True)
    if bevel>0:
        bv=o.modifiers.new('bv','BEVEL'); bv.width=bevel; bv.segments=seg; bv.limit_method='ANGLE'
    o.data.materials.append(m); return o
def cyl(name,r,depth,loc,rot,m,verts=32,bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=depth,location=loc,rotation=rot,vertices=verts)
    o=bpy.context.object; o.name=name
    if bevel>0:
        bv=o.modifiers.new('bv','BEVEL'); bv.width=bevel; bv.segments=3; bv.limit_method='ANGLE'
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def apply_all(o):
    bpy.context.view_layer.objects.active=o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)

W,D,H=1.0,0.54,1.5   # x width, y depth, z height
# shell: two halves with a seam gap
halves=[]
for sgn in (1,-1):
    o=box('ShellHalf',(W,D/2-0.012,H),(0,sgn*(D/4+0.006),0),SHELL,bevel=0.085,seg=10)
    apply_all(o)
    # vertical grooves on outer face
    for i in range(8):
        x=-W/2+0.15+i*((W-0.30)/7)
        g=box('g',(0.028,0.03,H*0.84),(x,sgn*(D/2),0),SHELL,bevel=0.01,seg=2); apply_all(g)
        bo=o.modifiers.new('b','BOOLEAN'); bo.operation='DIFFERENCE'; bo.object=g; bo.solver='EXACT'
        apply_all(o); bpy.data.objects.remove(g)
    bpy.context.view_layer.objects.active=o; bpy.ops.object.shade_smooth()
    o.data.shade_smooth() if hasattr(o.data,'shade_smooth') else None
    halves.append(o)
# seam frame (dark) inside the gap
seam=box('Seam',(W-0.02,0.03,H-0.02),(0,0,0),DARK,bevel=0.075,seg=8); apply_all(seam); bpy.ops.object.shade_smooth()
# corner guards (dark) top & bottom on 4 vertical edges
for sx in (-1,1):
    for sy in (-1,1):
        for sz in (-1,1):
            g=box('Guard',(0.11,0.09,0.08),(sx*(W/2-0.035),sy*(D/2-0.035),sz*(H/2-0.028)),DARK,bevel=0.035,seg=6)
            apply_all(g); bpy.ops.object.shade_smooth()
# telescopic handle: housing on top back + tubes + grip
box('HandleHousing',(0.5,0.1,0.04),(0,-D/2+0.13,H/2+0.01),DARK,bevel=0.018,seg=4)
for sx in (-0.2,0.2):
    cyl('Tube',0.018,0.34,(sx,-D/2+0.13,H/2+0.18),(0,0,0),METAL,verts=24)
box('Grip',(0.5,0.07,0.06),(0,-D/2+0.13,H/2+0.36),DARK,bevel=0.025,seg=6)
# top carry handle (arch)
bpy.ops.curve.primitive_bezier_curve_add()
cv=bpy.context.object; cv.name='CarryCurve'
sp=cv.data.splines[0]; p=sp.bezier_points
p[0].co=Vector((-0.17,0.07,H/2+0.01)); p[0].handle_left=p[0].co; p[0].handle_right=Vector((-0.17,0.07,H/2+0.13))
p[1].co=Vector((0.17,0.07,H/2+0.01)); p[1].handle_right=p[1].co; p[1].handle_left=Vector((0.17,0.07,H/2+0.13))
cv.data.bevel_depth=0.024; cv.data.bevel_resolution=4; cv.data.resolution_u=24
cv.data.materials.append(DARK)
bpy.ops.object.convert(target='MESH'); bpy.ops.object.shade_smooth()
for sx in (-0.17,0.17):
    box('CarryMount',(0.07,0.07,0.03),(sx,0.07,H/2+0.0),DARK,bevel=0.012,seg=3)
# side handle on right side
box('SideHandle',(0.04,0.06,0.3),(W/2+0.035,0,0.15),DARK,bevel=0.02,seg=4)
# TSA lock
box('Lock',(0.12,0.012,0.07),(0.3,D/2+0.004,H/2-0.16),METAL,bevel=0.008,seg=2)
# wheels: housing + double wheels
for sx in (-1,1):
    for sy in (-1,1):
        x=sx*(W/2-0.1); y=sy*(D/2-0.1)
        h=box('WheelHousing',(0.11,0.11,0.07),(x,y,-H/2-0.03),DARK,bevel=0.03,seg=5); apply_all(h); bpy.ops.object.shade_smooth()
        cyl('Fork',0.03,0.05,(x,y,-H/2-0.08),(0,0,0),DARK,verts=20)
        for dx in (-0.032,0.032):
            cyl('Wheel',0.055,0.034,(x+dx,y,-H/2-0.135),(0,math.pi/2,0),DARK,verts=32,bevel=0.01)
            cyl('Hub',0.022,0.036,(x+dx,y,-H/2-0.135),(0,math.pi/2,0),METAL,verts=20)
# apply remaining modifiers & smooth
for o in bpy.data.objects:
    if o.type=='MESH':
        bpy.context.view_layer.objects.active=o; o.select_set(True)
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
        for poly in o.data.polygons: poly.use_smooth=True
        o.select_set(False)
# auto smooth by angle for crisp grooves
for o in bpy.data.objects:
    if o.type=='MESH':
        bpy.context.view_layer.objects.active=o; o.select_set(True)
        try: bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
        except Exception as e: pass
        o.select_set(False)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath='/tmp/blend/suitcase.glb',export_format='GLB',use_selection=False,export_apply=True,export_yup=True)
print('OK', sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'))
