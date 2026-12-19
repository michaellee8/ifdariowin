diag='final' in params
size=2048 if diag else 1536
count=36 if diag else 10
# Light map layout. Surfaces hidden behind walls consume little of the atlas.
layer=mesh.uv_layers.new(name='Irradiance')
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=radians(70),island_margin=.0008,area_weight=.76,correct_aspect=True)
bpy.ops.object.mode_set(mode='OBJECT')
log('packed',len(mesh.uv_layers[0].data))
# Bake diffuse light at full linear precision, save as WebP using sRGB transfer.
img=bpy.data.images.new('Irradiance',size,size,alpha=False,float_buffer=True)
for m in materials:
 nd=m.node_tree.nodes;target=nd.new('ShaderNodeTexImage');target.image=img;target.select=True;nd.active=target
scene.cycles.samples=count;scene.cycles.use_denoising=True
scene.render.bake.margin=5 if diag else 3
# One mesh with packed color, roughness and material masks. Avoid thousands of draws.
glb={'asset':{'version':'2.0','generator':'Blender'},'extensionsUsed':['KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':'Zone 4'}],'meshes':[],'accessors':[],'bufferViews':[],'buffers':[]}
blob=bytearray()
def attrib(values,count,ty,dtype,target=34962,normalize=False,pos=False):
 n=len(glb['bufferViews'])
 data=np.asarray(values,dtype=dtype).tobytes()
 view={'buffer':0,'byteOffset':len(blob),'byteLength':len(data),'target':target}
 glb['bufferViews'].append(view)
 accessor={'bufferView':n,'componentType':ty,'count':len(values),'type':count}
 if normalize:accessor['normalized']=True
 if pos:
  accessor['min']=np.asarray(values,dtype=dtype).min(axis=0).tolist()
  accessor['max']=np.asarray(values,dtype=dtype).max(axis=0).tolist()
 glb['accessors'].append(accessor)
 blob.extend(data);blob.extend(b'\0'*(-len(blob)%4));return n
def clamp(val,scale=65535):return max(0,min(scale,round(val*scale)))
cache={};pos=[];normal=[];albedo=[];matparams=[];uv=[];idx=[]
layer=mesh.uv_layers[0]
for tri in mesh.loop_triangles:
 n=tri.normal
 ns=(round(127*n.x),round(127*n.z),round(-127*n.y),0)
 m=materials[tri.material_index]
 material=tri.material_index
 cls=1 if material in [concrete,old,floor] else (2 if material in [oak,walnut] else 0)
 color=tuple(clamp(c**(1/2.2),255) for c in m['albedo'])+(clamp(m['roughness'],255),)
 for v,l in zip(tri.vertices,tri.loops):
  c=layer.data[l].uv;c=(clamp(c.x),clamp(1-c.y))
  key=v,ns,c,material
  if key not in cache:
   cache[key]=len(pos);co=mesh.vertices[v].co
   pos.append((co.x,co.z,-co.y));normal.append(ns);albedo.append(color);matparams.append((int(m['emit']),cls,0,0));uv.append(c)
  idx.append(cache[key])
p={'mode':4,'attributes':{
 'POSITION':attrib(pos,'VEC3',5126,'<f4',pos=True),
 'NORMAL':attrib(normal,'VEC3',5120,'i1',normalize=True),
 'TEXCOORD_0':attrib(uv,'VEC2',5123,'<u2',normalize=True),
 'TEXCOORD_1':attrib(matparams,'VEC2',5121,'u1',normalize=True),
 'COLOR_0':attrib(albedo,'VEC4',5121,'u1',normalize=True)},
 'indices':attrib(idx,'SCALAR',5123 if len(pos)<65536 else 5125,'<u2' if len(pos)<65536 else '<u4',34963)}
glb['bufferViews'][1]['byteStride']=4
glb['bufferViews'][3]['byteStride']=4
glb['meshes'].append({'primitives':[p]})
glb['buffers'].append({'byteLength':len(blob)})
data=json.dumps(glb,separators=(',',':')).encode()
data+=b' '*(-len(data)%4)
with open(OUT/'apartment.glb','wb') as f:
 f.write(struct.pack('<4sIII4s',b'glTF',2,len(data)+len(blob)+28,len(data),b'JSON'))
 f.write(data);f.write(struct.pack('<I4s',len(blob),b'BIN\0'));f.write(blob)
log('wrote geometry',len(pos),len(blob))
if 'geoOnly' not in params:
 bpy.ops.object.bake(type='DIFFUSE',uv_layer='Irradiance',pass_filter={'DIRECT','INDIRECT'})
 log('baked')
 pix=np.empty(4*size*size,dtype='f4')
 img.pixels.foreach_get(pix)
 pix=pix.reshape(size,size,4)
 pix[:,:,:3]=np.maximum(pix[:,:,:3],0)
 log('range',np.percentile(pix[:,:,:3],[0,25,50,75,95,99,99.9,100]))
 np.save(BASE/'atlas.npy',pix[:,:,:3]);pix[:,:,:3]=(pix[:,:,:3]/(pix[:,:,:3]+.5))
 pix[:,:,3]=1
 scene.view_settings.view_transform='Standard'
 out=bpy.data.images.new('Light',size,size,alpha=False,float_buffer=True)
 out.pixels.foreach_set(pix.ravel())
 scene.render.image_settings.file_format='WEBP';scene.render.image_settings.color_mode='RGB';scene.render.image_settings.quality=97
 out.save_render(str(OUT/'light.webp'),scene=scene)
 log('saved')
