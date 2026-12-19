# A single procedural tile packs value noise, scoring and wood relief.
import bpy,numpy as np,os
from pathlib import Path
W=768
rng=np.random.default_rng(12524)
y,x=np.mgrid[0:1:complex(0,W+1),0:1:complex(0,W+1)];y=y[:-1,:-1];x=x[:-1,:-1]
def noise(sx,sy=None,u=x,v=y):
 if sy==None:sy=sx
 n=rng.normal(size=(sy,sx))
 a=u*sx;b=v*sy
 ax=np.floor(a).astype(int);by=np.floor(b).astype(int)
 a-=ax;b-=by
 a=a*a*(3-2*a);b=b*b*(3-2*b)
 return (1-b)*((1-a)*n[by%sy,ax%sx]+a*n[by%sy,(ax+1)%sx])+b*((1-a)*n[(by+1)%sy,ax%sx]+a*n[(by+1)%sy,(ax+1)%sx])
dirt=0
for i in range(3,10):
 dirt+=noise(2**i)*.88**(i-3)
dirt=dirt/np.std(dirt)
scratch=0.51+0.13*rng.normal(size=(W,W))
for j in range(625):
 x0,y0=rng.uniform(0,W,2);dx,dy=rng.normal(size=2)*rng.exponential(21)
 t=np.linspace(0,1,int(3*np.hypot(dx,dy)))
 strength=rng.choice([-1.,1.])*rng.uniform(.19,.55)
 scratch[np.uint32(y0+t*dy)%W,np.uint32(x0+t*dx)%W]+=(1-(2*t-1)**2)*strength
warp=y+.009*noise(8,23)+.0045*noise(12,37)+.025*noise(3,6)+.001*noise(55,118)
wood=0.53+.083*noise(8,241,v=warp)+.09*noise(6,84,v=warp)+.047*noise(9,363,v=warp)+.06*np.sin(warp*2*np.pi*93+.44*noise(27))
p=np.stack((.5+.168*dirt,scratch,wood,x*0+1),axis=-1)
p[:,:,:3]=np.clip(p[:,:,:3],0,1)**2.2
img=bpy.data.images.new('Wear',W,W,alpha=False,float_buffer=True);img.pixels.foreach_set(p.astype('f4').ravel());sc=bpy.context.scene
sc.view_settings.view_transform='Standard'
sc.render.image_settings.file_format='WEBP';sc.render.image_settings.color_mode='RGB';sc.render.image_settings.quality=92
out_dir=Path(os.environ.get('ROOM_OUT',Path(__file__).resolve().parents[2]/'src'/'room'))
out_dir.mkdir(parents=True,exist_ok=True)
img.save_render(str(out_dir/'wear.webp'),scene=sc)
os._exit(0)
