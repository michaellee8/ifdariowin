import os,sys,time,math,random,struct,json
from pathlib import Path
import bpy,bmesh,numpy as np
from mathutils import Vector,Matrix
from math import sin,cos,pi,radians
from random import uniform,choice,randint

BASE=Path(__file__).resolve().parent
OUT=Path(os.environ.get('ROOM_OUT',BASE.parents[1]/'src'/'room'))
OUT.mkdir(parents=True,exist_ok=True)
random.seed(328)
timer=time.time()
def log(*msg):print(round(time.time()-timer,3),*msg,flush=True)
params=set(sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else set()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.render.threads_mode='FIXED'
scene.render.threads=5
scene.cycles.samples=14
scene.cycles.max_bounces=4
scene.cycles.diffuse_bounces=3
scene.cycles.use_denoising=True
scene.world=bpy.data.worlds.new("Rain")
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value=(.03,.055,.078,1)
bg.inputs['Strength'].default_value=.64
verts=[];faces=[];materials=[];indices=[];geometry=Matrix.Identity(4)
def point(x,y,z):return Vector((x,-z,y))
def rot(yaw=0,pitch=0,roll=0):
 return Matrix.Rotation(radians(yaw),4,'Z')@Matrix.Rotation(radians(pitch),4,'X')@Matrix.Rotation(-radians(roll),4,'Y')
def mat(name,rgb,rough=.7,emit=0):
 color=tuple((int(rgb[i:i+2],16)/255)**2.2 for i in [0,2,4])
 mt=bpy.data.materials.new(name)
 mt.use_nodes=True
 bs=mt.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=(*color,1)
 bs.inputs['Roughness'].default_value=rough
 if emit:
  bs.inputs['Emission Color'].default_value=(*color,1);bs.inputs['Emission Strength'].default_value=emit
 mt['albedo']=color; mt['roughness']=rough;mt['emit']=emit
 materials.append(mt);return len(materials)-1
def panel(v,f,m,offset=0,rotate=None):
 base=len(verts)
 if rotate is not None:v=[rotate@p for p in v]
 if offset:v=[p+offset for p in v]
 verts.extend([geometry@p for p in v]);faces.extend([tuple(base+k for k in s) for s in f]);indices.extend([m]*len(f))
def block(x,y,z,w,h,d,m,b=.0,yaw=0,pitch=0,roll=0,seg=1,turn=None):
 center=point(x,y,z);r=turn or rot(yaw,pitch,roll)
 v=[point(u*w/2,v*h/2,t*d/2) for t in [-1,1] for v in [-1,1] for u in [-1,1]]
 f=[(0,2,3,1),(4,5,7,6),(0,4,6,2),(1,3,7,5),(2,6,7,3),(0,1,5,4)]
 if b:
  bm=bmesh.new();vs=[bm.verts.new(p) for p in v]
  for s in f:bm.faces.new([vs[k] for k in s])
  bm.normal_update()
  bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(b,min(w,h,d)*.49),segments=seg,affect='EDGES',profile=.5)
  bm.verts.index_update();v=[p.co.copy() for p in bm.verts];f=[tuple(p.index for p in s.verts) for s in bm.faces]
  bm.free()
 panel(v,f,m,center,r)
def pipe(start,end,r,m,n=10,r2=None,caps=True):
 a=point(*start);b=point(*end);direction=(b-a).normalized()
 ax=direction.orthogonal().normalized();ay=direction.cross(ax)
 ring=[ax*cos(2*pi*i/n)+ay*sin(2*pi*i/n) for i in range(n)]
 verts=[a+p*r for p in ring]+[b+p*(r2 if r2 is not None else r) for p in ring]
 faces=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 if caps:faces += [tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]
 panel(verts,faces,m)
def pole(x,y,z,r,h,m,n=12,r2=None):
 pipe((x,y-h*.5,z),(x,y+h*.5,z),r,m,n,r2)
def disk(x,y,z,r,d,m,n=12,r2=None):
 pipe((x,y,z-d*.5),(x,y,z+d*.5),r,m,n,r2)
def cable(path,r,m,steps=3,n=5):
 path=[point(*p) for p in path]
 poly=[path[0]]
 for i in range(len(path)-1):
  a,b,c,d=path[max(i-1,0)],path[i],path[i+1],path[min(i+2,len(path)-1)]
  for j in range(1,steps+1):
   t=j/steps;poly.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t))
 verts=[];faces=[]
 for i,p in enumerate(poly):
  direction=(poly[min(i+1,len(poly)-1)]-poly[max(i-1,0)]).normalized()
  if i==0:ax=direction.orthogonal().normalized()
  ay=direction.cross(ax).normalized();ax=ay.cross(direction)
  for j in range(n):
   verts.append(p+r*(ax*cos(j*2*pi/n)+ay*sin(j*2*pi/n)))
   a=i*n+j;b=i*n+(j+1)%n
   if i>0:faces.append((a-n,b-n,b,a))
 panel(verts,faces,m)
def fixture(name,position,target,energy,size,color,kind='AREA',height=None,beam=58):
 l=bpy.data.lights.new(name,kind);l.energy=energy;l.color=color
 o=bpy.data.objects.new(name,l);scene.collection.objects.link(o);o.location=point(*position)
 if target:o.rotation_euler=(point(*target)-o.location).to_track_quat('-Z','Y').to_euler()
 if kind=='AREA':
  l.shape='RECTANGLE' if height else 'DISK';l.size=size
  if height:l.size_y=height
 elif kind=='SPOT':
  l.spot_size=radians(beam);l.spot_blend=.45;l.shadow_soft_size=size
 elif kind=='POINT':l.shadow_soft_size=size
 elif kind=='SUN':l.angle=radians(size)
 return o
class place:
 def __init__(self,x,y,z,yaw=0,pitch=0,roll=0):
  self.transform=Matrix.Translation(point(x,y,z))@rot(yaw,pitch,roll)
 def __enter__(self):
  global geometry
  self.parent=geometry;geometry=self.parent@self.transform
 def __exit__(self,*a):
  global geometry
  geometry=self.parent
concrete=mat('Concrete','777a75',.97)
old=mat('Spalled plaster','a7a396',.97)
blue=mat('Storm blue','354556',.90)
floor=mat('Slate','464452',.42)
rust=mat('Oxide','74432d',.66)
teal=mat('Patina','31616a',.54)
oak=mat('Battered hardwood','916750',.57)
edge=mat('Worn edge','bf9470')
walnut=mat('Smoked ash','4a3830',.58)
plum=mat('Burgundy','813928',.51)
cobalt=mat('Midnight','192535',.38)
alum=mat('Aluminium','8b9292',.25)
chrome=mat('Chrome','959797',.14)
steel=mat('Steel','37424b',.42)
iron=mat('Foundry','232936',.62)
cord=mat('Rubber','181722',.77)
vinyl=mat('Vinyl','121a21',.46)
ivory=mat('ABS','b8af9e',.51)
teapot=mat('Enamel','c6b79f',.28)
brass=mat('Contact brass','a87749',.28)
beige=mat('Aged paper','d7b78b')
cream=mat('Paper','e2dcca')
white=mat('White','edf3ee',.29)
orange=mat('Lacquer','d75532',.41)
yellow=mat('Caution','e7a448')
navy=mat('Marine','2d455e')
red=mat('Vermilion','a83822')
mint=mat('Mint','91a090')
sage=mat('Glaze','587773',.32)
amber=mat('Amber LED','ff6434',.30,4)
ice=mat('Service light','9de7ff',.33,3)
lamp=mat('Tungsten','ffe4ac',.15,6)
power=mat('Signal green','a6ffac',.35,3)
books=[ivory,oak,blue,rust,mint,plum,beige]
for name in ['shell','workstation','wings']:exec(compile((BASE/f'{name}.py').read_text(),f'{name}.py','exec'))
mesh=bpy.data.meshes.new("Zone 4")
mesh.from_pydata(verts,[],faces);mesh.update()
for m in materials:mesh.materials.append(m)
for p,i in zip(mesh.polygons,indices):p.material_index=i
ob=bpy.data.objects.new("Apartment",mesh);scene.collection.objects.link(ob)
bpy.context.view_layer.objects.active=ob;ob.select_set(True)
log(len(verts),len(mesh.polygons),len(mesh.loop_triangles))
# Glazing, CRT wash, task lamp, hallway and refrigerator.
fixture("Winter sun",(2.81,4.495,-2.8),(-.34,.511,.81),4.9,2.5,(1,.305,.114),'SUN')
fixture("Rain",(.16,1.67,-.32),(-.23,1.0,1.34),96,2.32,(1,.466,.208),height=1.38)
fixture("Phosphor",(-.294,1.094,.463),(-.294,.771,.925),3.3,.508,(.994,.824,.62),height=.331)
fixture("Task",(.128,1.125,.225),(.056,.695,.364),8.4,.18,(1,.571,.211))
fixture("Safety",(1.804,2.315,.257),(1.804,1.46,.154),7.3,.314,(1,.143,.04),height=.102)
fixture("Sink",(-1.367,1.884,.126),(-1.367,.833,.204),5.6,.391,(.247,.756,1),height=.135)
fixture("City",(-2.08,2.35,1.689),(-1.425,1.285,.02),35.2,.89,(.12,.582,.966))
fixture("Floor",(.76,.289,1.269),(-.768,.227,.028),6.4,.87,(.059,.429,.713))
fixture("Chamber",(1.895,2.227,1.669),(1.22,1.347,.02),12.4,.681,(.11,.288,.584))
fixture("Linen",(0,2.476,2.802),(0,1.28,.638),12.5,2.579,(.243,.417,.657))
if 'preview' in params:
 scene.render.resolution_x=1440;scene.render.resolution_y=900;scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=93
 scene.cycles.samples=10;scene.view_settings.view_transform='Standard'
 for view,eye,aim,fov in [('room',(.004,1.38,3.04),(0,1.179,.136),60),('desk',(.37,1.28,1.434),(-.29,.992,.426),49),('food',(-1.686,1.494,1.836),(-1.662,1.201,.524),47),('door',(1.761,1.45,1.924),(1.766,1.245,.139),53),('floor',(-.431,.448,1.255),(-.64,.313,.488),45)]:
  if 'roomOnly' in params and view!='room':continue
  d=bpy.data.cameras.new(view);cam=bpy.data.objects.new(view,d);scene.collection.objects.link(cam);scene.camera=cam
  d.sensor_fit='VERTICAL';d.angle=radians(fov);cam.location=point(*eye);cam.rotation_euler=(point(*aim)-cam.location).to_track_quat('-Z','Y').to_euler()
  scene.render.filepath=str(BASE/(view+'.jpg'));bpy.ops.render.render(write_still=True);log('saved',view)
if 'bake' in params:exec(compile((BASE/'bake.py').read_text(),'bake.py','exec'))
sys.stdout.flush();sys.stderr.flush();os._exit(0)
