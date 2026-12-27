# python photo.py outdir samples scene.json...   Path-traced product photographs (needs: pip install bpy numpy pillow)
import bpy,sys,json,base64,io,os,math,time
import numpy as np
from mathutils import Matrix,Vector
from PIL import Image,ImageDraw
out,spp,files=sys.argv[1],int(sys.argv[2]),sys.argv[3:]
os.makedirs(out,exist_ok=True)
F=lambda s,t=np.float32:np.frombuffer(base64.b64decode(s),t)
lin=lambda h:tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/3294 for i in(1,3,5))+(1,)
GEM=dict(ruby='#d8002a',emerald='#00b85c',sapphire='#1c55ff',turquoise='#19b8ae',polki='#fff6e6',blush='#ff9ac4',amethyst='#7a2bd0',onyx='#08070a')
METAL=dict(gold=('#eda63a','#4a2205'),silver=('#b9bec4','#101216'),rose=('#eba088','#4a1a10'))
def mat(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();return m,t,t.nodes,t.links
def new(t,kind,**k):
    n=t.nodes.new(kind)
    for a,b in k.items():
        if a[0]=='_':n.inputs[a[1:].replace('_',' ')].default_value=b
        else:setattr(n,a,b)
    return n
def metal(name,q):
    base=name.rstrip('2D');col,dark=METAL[base];m,t,N,L=mat(name)
    o=new(t,'ShaderNodeOutputMaterial');p=new(t,'ShaderNodeBsdfPrincipled',_Metallic=1.0)
    ao=new(t,'ShaderNodeAmbientOcclusion',samples=4,_Distance=q*.012);r=new(t,'ShaderNodeValToRGB')
    r.color_ramp.elements[0].position=.12;r.color_ramp.elements[1].position=.62;r.color_ramp.elements[0].color=lin(dark);r.color_ramp.elements[1].color=lin(col)
    L.new(ao.outputs['AO'],r.inputs[0]);L.new(r.outputs[0],p.inputs['Base Color'])
    g=new(t,'ShaderNodeNewGeometry');n=new(t,'ShaderNodeTexNoise',_Scale=70/q,_Detail=6.0);L.new(g.outputs['Position'],n.inputs['Vector'])
    lo={'gold':.13,'silver':.24,'rose':.13}[base]+(.12 if name.endswith('D') else 0)
    k=new(t,'ShaderNodeMapRange');k.inputs['From Min'].default_value=.3;k.inputs['From Max'].default_value=.7;k.inputs['To Min'].default_value=lo;k.inputs['To Max'].default_value=lo+.1
    L.new(n.outputs[0],k.inputs['Value']);L.new(k.outputs[0],p.inputs['Roughness'])
    # tiny hammer and polish marks, so no surface is computer-perfect
    f=new(t,'ShaderNodeTexNoise',_Scale=260/q,_Detail=3.0);L.new(g.outputs['Position'],f.inputs['Vector']);b=new(t,'ShaderNodeBump',_Strength=.055,_Distance=q*.0011);L.new(f.outputs[0],b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal'])
    L.new(p.outputs[0],o.inputs[0]);return m
def gem(name):
    m,t,N,L=mat(name);o=new(t,'ShaderNodeOutputMaterial');c=lin(GEM[name])
    if name=='turquoise' or name=='onyx':p=new(t,'ShaderNodeBsdfPrincipled',_Base_Color=c,_Roughness=.12,_Coat_Weight=1.0,_Coat_Roughness=.03);L.new(p.outputs[0],o.inputs[0]);return m
    g=new(t,'ShaderNodeBsdfRefraction',_IOR=1.55,_Roughness=0.0);g.inputs['Color'].default_value=c if name!='polki' else lin('#fffaf0')
    s=new(t,'ShaderNodeBsdfAnisotropic',_Roughness=.015);s.inputs['Color'].default_value=(1,1,1,1);f=new(t,'ShaderNodeFresnel',_IOR=1.75);x=new(t,'ShaderNodeMixShader');L.new(f.outputs[0],x.inputs[0]);L.new(g.outputs[0],x.inputs[1]);L.new(s.outputs[0],x.inputs[2])
    # let light through to the foil instead of casting a black shadow
    lp=new(t,'ShaderNodeLightPath');tr=new(t,'ShaderNodeBsdfTransparent');tr.inputs['Color'].default_value=c;y=new(t,'ShaderNodeMixShader');L.new(lp.outputs['Is Shadow Ray'],y.inputs[0]);L.new(x.outputs[0],y.inputs[1]);L.new(tr.outputs[0],y.inputs[2]);L.new(y.outputs[0],o.inputs[0]);return m
def foil(name):
    m,t,N,L=mat(name+'_foil');o=new(t,'ShaderNodeOutputMaterial');c=lin(GEM[name]);w=.35 if name!='polki' else .9
    p=new(t,'ShaderNodeBsdfPrincipled',_Metallic=1.0,_Roughness=.12);p.inputs['Base Color'].default_value=tuple(min(1,a*(1-w)+w*b) for a,b in zip(c[:3],(1,.93,.85)))+(1,)
    L.new(p.outputs[0],o.inputs[0]);return m
def pearl():
    m,t,N,L=mat('pearl');o=new(t,'ShaderNodeOutputMaterial');p=new(t,'ShaderNodeBsdfPrincipled',_Roughness=.2,_Metallic=.45,_Coat_Weight=1.0,_Coat_Roughness=.03,_Subsurface_Weight=.12,_Subsurface_Scale=1.5)
    p.inputs['Subsurface Radius'].default_value=(1,.6,.45)
    i=new(t,'ShaderNodeObjectInfo');r=new(t,'ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=lin('#f0dcc6');e[1].color=lin('#f7ece0');x=e.new(.5);x.color=lin('#f3dcd3');L.new(i.outputs['Random'],r.inputs[0]);L.new(r.outputs[0],p.inputs['Base Color'])
    L.new(p.outputs[0],o.inputs[0]);return m
def enamel(name,h):
    m,t,N,L=mat(name);o=new(t,'ShaderNodeOutputMaterial');p=new(t,'ShaderNodeBsdfPrincipled',_Roughness=.2,_Coat_Weight=1.0,_Coat_Roughness=.03);p.inputs['Base Color'].default_value=lin(h);L.new(p.outputs[0],o.inputs[0]);return m
def img(url,name,data=False):
    f=f'/tmp/{os.getpid()}_{name}.png';open(f,'wb').write(base64.b64decode(url.split(',')[1]));i=bpy.data.images.load(f);i.pack();os.remove(f)
    if data:i.colorspace_settings.name='Non-Color'
    return i
def velvet(j,q):
    m,t,N,L=mat('cloth');o=new(t,'ShaderNodeOutputMaterial');uv=new(t,'ShaderNodeUVMap');a=new(t,'ShaderNodeTexImage');a.image=img(j['cloth']['map'],'map');k=new(t,'ShaderNodeTexImage');k.image=img(j['cloth']['mask'],'mask',True)
    for x in(a,k):L.new(uv.outputs[0],x.inputs[0])
    s=new(t,'ShaderNodeSeparateColor');L.new(k.outputs[0],s.inputs[0]);bg=lin(j['bg'])
    g=new(t,'ShaderNodeNewGeometry');pile=new(t,'ShaderNodeTexNoise',_Scale=900/q,_Detail=2.0);brush=new(t,'ShaderNodeTexNoise',_Scale=9/q,_Detail=4.0,_Distortion=1.2)
    for x in(pile,brush):L.new(g.outputs['Position'],x.inputs['Vector'])
    mr=new(t,'ShaderNodeMapRange');mr.inputs['From Min'].default_value=.3;mr.inputs['From Max'].default_value=.7;mr.inputs['To Min'].default_value=.92;mr.inputs['To Max'].default_value=1.08;L.new(brush.outputs[0],mr.inputs['Value'])
    v=new(t,'ShaderNodeVectorMath',operation='SCALE');L.new(a.outputs[0],v.inputs[0]);L.new(mr.outputs[0],v.inputs['Scale'])
    p=new(t,'ShaderNodeBsdfPrincipled',_Roughness=.52,_Sheen_Weight=.22,_Sheen_Roughness=.4);p.inputs['Specular IOR Level'].default_value=.35;p.inputs['Sheen Tint'].default_value=tuple(min(1,c*5+.03) for c in bg[:3])+(1,);L.new(v.outputs[0],p.inputs['Base Color'])
    z=new(t,'ShaderNodeBsdfPrincipled',_Metallic=1.0,_Roughness=.36);z.inputs['Base Color'].default_value=lin('#c98f3c')
    b1=new(t,'ShaderNodeBump',_Strength=.22,_Distance=q*.0006);L.new(pile.outputs[0],b1.inputs['Height']);L.new(b1.outputs[0],p.inputs['Normal'])
    # zari thread: a fine twill across the gold
    w=new(t,'ShaderNodeTexWave',_Scale=95/q);w.bands_direction='DIAGONAL';L.new(g.outputs['Position'],w.inputs['Vector']);b2=new(t,'ShaderNodeBump',_Strength=.7,_Distance=q*.0014);L.new(w.outputs[0],b2.inputs['Height']);L.new(b2.outputs[0],z.inputs['Normal'])
    x=new(t,'ShaderNodeMixShader');mm=new(t,'ShaderNodeMath',operation='MULTIPLY');mm.inputs[1].default_value=.85;L.new(s.outputs[2],mm.inputs[0]);L.new(mm.outputs[0],x.inputs[0]);L.new(p.outputs[0],x.inputs[1]);L.new(z.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);return m
def mesh(g,flip=True,flat=False,base=False):
    p=F(g['p']).reshape(-1,3).copy();n=F(g['n']).reshape(-1,3).copy();i=F(g['i'],np.uint32).reshape(-1,3) if g['i'] else np.arange(len(p),dtype=np.uint32).reshape(-1,3)
    if flip:p[:,1]*=-1;n[:,1]*=-1;i=i[:,::-1]
    # drop collapsed faces
    a,b,c=p[i[:,0]],p[i[:,1]],p[i[:,2]];ar=np.linalg.norm(np.cross(b-a,c-a),axis=1);i=i[ar>1e-9]
    if flat:
        # weld, face outwards and close the underside
        u,inv=np.unique(np.round(p,4),axis=0,return_inverse=True);inv=inv.reshape(-1);i=inv[i];a,b,c=u[i[:,0]],u[i[:,1]],u[i[:,2]];d=np.cross(b-a,c-a)[:,2]<0;i[d]=i[d][:,::-1];p=u
        if base:
            e=np.where(np.abs(p[:,2])<1e-4)[0];ctr=p[e].mean(0);e=e[np.argsort(np.arctan2(p[e,1]-ctr[1],p[e,0]-ctr[0]))];k=len(p);p=np.vstack([p,ctr]);i=np.vstack([i,[[k,e[(x+1)%len(e)],e[x]] for x in range(len(e))]])
    m=bpy.data.meshes.new('g');m.vertices.add(len(p));m.vertices.foreach_set('co',p.astype(np.float32).ravel());m.loops.add(i.size);m.loops.foreach_set('vertex_index',i.astype(np.int32).ravel());m.polygons.add(len(i));m.polygons.foreach_set('loop_start',np.arange(0,i.size,3,dtype=np.int32))
    if g.get('uv'):
        l=m.uv_layers.new(name='UVMap');l.data.foreach_set('uv',F(g['uv']).reshape(-1,2)[i.ravel()].ravel())
    m.update(calc_edges=True);m.validate()
    if not flat:
        m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
        if len(m.vertices)==len(n):m.normals_split_custom_set_from_vertices(n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9))
    return m
def render(path):
    t0=time.time();j=json.load(open(path));bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;q=j['q'];cx,cy=j['c'];M={}
    link=S.collection.objects.link;FL=Matrix.Diagonal((1,-1,1,1))
    def material(k):
        if k not in M:M[k]=pearl() if k=='pearl' else enamel(k,'#a8071c') if k=='red' else enamel(k,'#f6ead6') if k=='ivory' else gem(k) if k in GEM else metal(k,q)
        return M[k]
    for a in j['parts']:
        isg=a['m'] in GEM and j['geo'][a['g']]['i'] is None;me=mesh(j['geo'][a['g']],flat=isg,base=isg);me.materials.append(material(a['m']));fm=None
        if isg and a['m'] not in('turquoise','onyx'):
            fm=me.copy();fm.materials.clear();k=a['m']+'_foil';M.setdefault(k,None);M[k]=M[k] or foil(a['m']);fm.materials.append(M[k])
        for r in F(a['x']).reshape(-1,16):
            W=FL@Matrix(r.reshape(4,4).T.tolist())@FL if False else Matrix(r.reshape(4,4).T.tolist())
            W=FL@W@FL
            o=bpy.data.objects.new('o',me);o.matrix_world=W;link(o)
            if fm:o=bpy.data.objects.new('f',fm);o.matrix_world=W@Matrix.Translation((0,0,.004))@Matrix.Rotation(.26,4,'Z')@Matrix.Diagonal((.86,.86,.4,1)) if len(fm.vertices)<90 and abs(sum(v.co.y for v in fm.vertices))<.5 else W@Matrix.Translation((0,0,.004))@Matrix.Diagonal((.9,.9,.4,1));link(o)
    if j['cloth'] and not j['plain']:
        me=mesh(j['geo'][j['cloth']['g']],flip=False);me.materials.append(velvet(j,q));o=bpy.data.objects.new('cloth',me);o.location=j['cloth']['at'];link(o)
    # softbox set: key top left, long strip right, warm bounce below, all large enough to show as studio reflections
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(.75,.62,.55,1);b.inputs[1].default_value=.13
    if not w.node_tree.nodes.get('World Output'):x=w.node_tree.nodes.new('ShaderNodeOutputWorld');w.node_tree.links.new(b.outputs[0],x.inputs[0])
    C=Vector((cx,cy,0))
    def area(x,y,z,sx,sy,e,c):
        l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.size=sx*q;l.size_y=sy*q;l.energy=e*q*q;l.color=c;o=bpy.data.objects.new('l',l);o.location=C+Vector((x,y,z))*q;o.rotation_euler=(C-o.location).to_track_quat('-Z','Y').to_euler();link(o)
    area(-1.0,1.25,1.5,.75,.55,23,(1,.93,.84));area(1.45,.15,.9,.22,1.3,7,(1,.9,.8));area(-.2,-1.5,.8,1.2,.25,5,(1,.78,.66));area(.35,.5,2.6,.35,.35,4,(.9,.95,1));area(-.25,.1,3.6,1.5,1.1,5,(1,.96,.92))
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);link(co);co.matrix_world=Matrix(np.array(j['cam']).reshape(4,4).T.tolist());S.camera=co;c.clip_end=1e6;c.clip_start=1
    W,H=j['w'],j['h'];c.sensor_fit='VERTICAL';c.sensor_height=24;c.lens=12/math.tan(math.radians(8));c.dof.use_dof=True;c.dof.focus_distance=j['d']-q*.03
    # lens units are millimetres while the scene is in board units, so the opening is set from its real width
    c.dof.aperture_fstop=(c.lens/1000)/(2*q*.045)
    S.render.engine='CYCLES';y=S.cycles;y.device='CPU';y.samples=spp;y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.use_denoising=True;y.denoiser='OPENIMAGEDENOISE';y.max_bounces=9;y.glossy_bounces=5;y.transmission_bounces=7;y.diffuse_bounces=2;y.transparent_max_bounces=8;y.sample_clamp_indirect=6;y.caustics_reflective=True;y.caustics_refractive=True;y.blur_glossy=.4
    S.render.resolution_x,S.render.resolution_y=W,H;S.render.film_transparent=j['plain'];S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=float(os.environ.get('EXPO','.75'))
    f=os.path.join(out,j['name']+'.raw.png');S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA' if j['plain'] else 'RGB';S.render.filepath=f;bpy.ops.render.render(write_still=True)
    i=Image.open(f)
    if j.get('type')=='image/png':i.save(os.path.join(out,j['name']+'.png'))
    else:i.save(os.path.join(out,j['name']+'.webp'),quality=88,method=6)
    os.remove(f);print('DONE',j['name'],round(time.time()-t0),flush=True)
for f in files:render(f)
