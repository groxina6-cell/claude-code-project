"""Dkhoon Leather film: path-traced plates (Blender Cycles as a Python module).
python film.py <outdir> <frames e.g. 0-99,120> [scale%] [samples]    1 unit = 3 cm, z up, the bottle stands on z=0 facing -y."""
import bpy, numpy as np, sys, math, os
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'../out/dkhoon/')
FPS=24;rng=np.random.default_rng(3)
clip=lambda x,a=0.,b=1.:np.minimum(b,np.maximum(a,x))
def ss(a,b,x):t=clip((x-a)/(b-a));return t*t*(3-2*t)
def noise(x,y,s=0):   # smooth value noise
    x=np.asarray(x,float)+s*17.3;y=np.asarray(y,float)+s*9.1;i=np.floor(x).astype(np.int64);j=np.floor(y).astype(np.int64);u=x-i;v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10)
    def h(a,b):
        n=(a*374761393+b*668265263+s*982451653)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return((n^(n>>16))&0xffff)/65535.
    return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v
def fbm(x,y,s=0,o=4):return sum(.5**(k+1)*noise(x*2**k,y*2**k,s+k) for k in range(o))
# ---------- sand ----------
def ground(x,y):
    r=np.hypot(x,y);wx=x+1.1*fbm(x*.16,y*.16,5)*3;wy=y+1.1*fbm(x*.16,y*.16,8)*3
    p=(wx*.42+wy*1.0)*2.55+2.2*fbm(x*.33,y*.33,2);f=p-np.floor(p);rip=np.where(f<.68,.5-.5*np.cos(np.pi*f/.68),.5+.5*np.cos(np.pi*(f-.68)/.32))   # wind ripples: long back, steep face
    amp=.17*(.45+.9*fbm(x*.21,y*.21,11))*ss(1.1,2.6,r);h=amp*(rip-.5)
    h+=.10*(fbm(x*.5,y*.5,21)-.47)*ss(.8,2.5,r)
    far=ss(9,55,r);a=noise(x*.021+3.3,y*.026+1.7,31);ridge=1-np.abs(2*a-1);h+=far*(7.0*ss(.25,1.,ridge)*(.35+noise(x*.011,y*.011,33))-1.6)
    h+=.13*np.exp(-((r-1.12)/.22)**2)*(.35+1.3*noise(x*1.4+5,y*1.4,41))+.035*ss(1.9,1.0,r)   # sand pushed up around the base
    return h
def mesh(name,v,f,mat=None,smooth=True,attrs=None,uv=None):
    m=bpy.data.meshes.new(name);v=np.asarray(v,np.float32);f=np.asarray(f,np.int32);k=f.shape[1]
    m.vertices.add(len(v));m.vertices.foreach_set('co',v.ravel());m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.ravel());m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype=np.int32))
    m.polygons.foreach_set('use_smooth',np.full(len(f),smooth))
    for n,a in (attrs or {}).items():m.attributes.new(n,'FLOAT','POINT').data.foreach_set('value',np.asarray(a,np.float32))
    if uv is not None:m.uv_layers.new(name='UVMap').data.foreach_set('uv',np.asarray(uv,np.float32)[f.ravel()].ravel())
    m.update();m.validate();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    if mat:m.materials.append(mat)
    return o
def grid(nx,ny,close=False):
    i,j=np.meshgrid(np.arange(nx-1+(1 if close else 0)),np.arange(ny-1),indexing='ij');a=i*ny+j;b=((i+1)%nx)*ny+j;return np.stack([a,b,b+1,a+1],-1).reshape(-1,4)
def lathe(name,prof,mat,n=256,hf=None,close=False,attr=None,twist=0):
    """turn a profile [(r,z)...] around z; hf(theta,s)->(height along the normal) for reliefs"""
    p=np.asarray(prof,float);d=np.gradient(p,axis=0);nr=np.stack([d[:,1],-d[:,0]],1);nr/=np.linalg.norm(nr,axis=1)[:,None]+1e-9
    th=np.arange(n)*2*np.pi/n;TH,I=np.meshgrid(th,np.arange(len(p)),indexing='ij');s=I/(len(p)-1);h=hf(TH,s) if hf else 0*s
    r=p[I,0]+nr[I,0]*h;z=p[I,1]+nr[I,1]*h;v=np.stack([r*np.sin(TH),-r*np.cos(TH),z],-1).reshape(-1,3);f=grid(n,len(p),True)
    return mesh(name,v,f,mat,True,{'rel':(attr(TH,s) if attr else 0*s).ravel()})
def curve(pts,n):   # smooth profile through points (Catmull-Rom, even spacing)
    p=np.asarray(pts,float);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(q)-2):
        t=np.linspace(0,1,40,endpoint=False)[:,None];a,b,c,d=q[i-1:i+3];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o=np.vstack(o+[p[-1:]]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))];u=np.linspace(0,L[-1],n);return np.stack([np.interp(u,L,o[:,0]),np.interp(u,L,o[:,1])],1)
# ---------- materials ----------
class N:
    def __init__(s,name,world=None):
        if world:s.t=world.node_tree
        else:s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree
        s.t.nodes.clear()
    def __call__(s,typ,ins=None,**kw):
        n=s.t.nodes.new(typ)
        for k,v in kw.items():setattr(n,k,v)
        for k,v in (ins or {}).items():
            i=n.inputs[k]
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
            else:i.default_value=v
        return n
    def ramp(s,fac,stops,ip='LINEAR'):
        n=s('ShaderNodeValToRGB',{'Fac':fac});e=n.color_ramp.elements;n.color_ramp.interpolation=ip
        while len(e)<len(stops):e.new(.5)
        for q,(p,c) in zip(e,stops):q.position=p;q.color=(*c,1) if len(c)==3 else c
        return n.outputs[0]
    def math(s,op,a,b=0,c=0,clamp=False):
        n=s('ShaderNodeMath',operation=op,use_clamp=clamp)
        for i,v in enumerate((a,b,c)):
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,n.inputs[i])
            else:n.inputs[i].default_value=v
        return n.outputs[0]
    def mix(s,f,a,b,blend='MIX'):
        n=s('ShaderNodeMix',data_type='RGBA',blend_type=blend);
        for i,v in((0,f),(6,a),(7,b)):
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,n.inputs[i])
            else:n.inputs[i].default_value=v if i==0 else (*v,1)
        return n.outputs[2]
def lin(h):h=h.lstrip('#');return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(0,2,4))
def gold(name,rough=.16,relief=False,engrave=False):
    n=N(name);tc=n('ShaderNodeTexCoord');col=lin('#dfb257');fine=n('ShaderNodeTexNoise',{'Vector':tc.outputs['Object'],'Scale':240.,'Detail':0.});smu=n('ShaderNodeTexNoise',{'Vector':tc.outputs['Object'],'Scale':3.,'Detail':2.})
    rg=n.math('ADD',rough-.05,n.math('MULTIPLY',smu.outputs[0],.11));bump=n('ShaderNodeBump',{'Height':fine.outputs[0],'Strength':.02,'Distance':.01})
    c=col
    if relief:
        a=n('ShaderNodeAttribute',attribute_name='rel').outputs['Fac'];c=n.mix(a,lin('#8a5a24'),col);rg=n.math('ADD',rg,n.math('MULTIPLY',n.math('SUBTRACT',1,a),.32))
        g=n('ShaderNodeTexVoronoi',{'Vector':tc.outputs['Object'],'Scale':46.});b2=n('ShaderNodeBump',{'Height':g.outputs['Distance'],'Strength':n.math('MULTIPLY',n.math('SUBTRACT',1,a),.55),'Distance':.02,'Normal':bump.outputs[0]});bump=b2
    if engrave:
        im=n('ShaderNodeTexImage',{'Vector':n('ShaderNodeUVMap',uv_map='UVMap').outputs[0]},image=bpy.data.images.load(OUT+'lab/0001.jpg'),interpolation='Cubic');im.image.colorspace_settings.name='Non-Color'
        c=n.mix(im.outputs[0],col,lin('#3a200c'));bump=n('ShaderNodeBump',{'Height':im.outputs[0],'Strength':.9,'Distance':.022,'Normal':bump.outputs[0]},invert=True);rg=n.math('ADD',rg,n.math('MULTIPLY',im.outputs[0],.4))
    b=n('ShaderNodeBsdfPrincipled',{'Base Color':c if isinstance(c,bpy.types.NodeSocket) else (*c,1),'Metallic':1.,'Roughness':rg,'Normal':bump.outputs[0]});n('ShaderNodeOutputMaterial',{'Surface':b.outputs[0]});return n.m
def glass():
    """polished clear glass carrying the gold print; faint wipe marks break up the reflections"""
    n=N('glass');g=n('ShaderNodeNewGeometry');tc=n('ShaderNodeTexCoord').outputs['Object']
    st=n('ShaderNodeMapping',{'Vector':tc,'Scale':(5.,5.,1.3)});sm=n('ShaderNodeTexNoise',{'Vector':st.outputs[0],'Scale':1.7,'Detail':5.,'Roughness':.62});wv=n('ShaderNodeTexNoise',{'Vector':tc,'Scale':1.6,'Detail':1.})
    rg=n.ramp(sm.outputs[0],[(.42,(.012,)*3),(.62,(.05,)*3),(.8,(.11,)*3)]);bp=n('ShaderNodeBump',{'Height':wv.outputs[0],'Strength':.10,'Distance':.05})
    im=n('ShaderNodeTexImage',{'Vector':n('ShaderNodeUVMap',uv_map='UVMap').outputs[0]},image=bpy.data.images.load(OUT+'lab/0000.jpg'),interpolation='Cubic',extension='CLIP');im.image.colorspace_settings.name='Non-Color'
    m=n.math('MULTIPLY',im.outputs[0],n.math('SUBTRACT',1,g.outputs['Backfacing']))
    gl=n('ShaderNodeBsdfGlass',{'Color':(1.,.985,.96,1),'Roughness':rg,'IOR':1.5,'Normal':bp.outputs[0]});tr=n('ShaderNodeBsdfTransparent',{'Color':(.97,.95,.92,1)});lp=n('ShaderNodeLightPath');sh=n('ShaderNodeMixShader',{0:lp.outputs['Is Shadow Ray'],1:gl.outputs[0],2:tr.outputs[0]})
    pb=n('ShaderNodeBump',{'Height':im.outputs[0],'Strength':.35,'Distance':.012});fo=n('ShaderNodeTexNoise',{'Vector':tc,'Scale':60.,'Detail':1.})
    au=n('ShaderNodeBsdfPrincipled',{'Base Color':(*lin('#f6dca0'),1),'Metallic':1.,'Roughness':n.math('ADD',.26,n.math('MULTIPLY',fo.outputs[0],.16)),'Normal':pb.outputs[0],'Emission Color':(*lin('#ffe2a6'),1),'Emission Strength':.75})
    o=n('ShaderNodeMixShader',{0:m,1:sh.outputs[0],2:au.outputs[0]});n('ShaderNodeOutputMaterial',{'Surface':o.outputs[0]});return n.m
def core():
    """the perfume behind the wall: amber in the middle, almost black at the foot"""
    n=N('core');z=n('ShaderNodeSeparateXYZ',{'Vector':n('ShaderNodeNewGeometry').outputs['Position']}).outputs[2];h=n.math('DIVIDE',n.math('SUBTRACT',z,.5),3.1)
    t=n.ramp(h,[(0,(.05,.016,.005)),(.14,(.13,.042,.012)),(.36,(.44,.17,.044)),(.62,(.74,.37,.115)),(.86,(.48,.20,.055)),(1,(.24,.085,.024))],'EASE')
    gl=n('ShaderNodeBsdfGlass',{'Color':t,'Roughness':.34,'IOR':1.16});tl=n('ShaderNodeBsdfTranslucent',{'Color':t});gl=n('ShaderNodeMixShader',{0:.42,1:gl.outputs[0],2:tl.outputs[0]});tr=n('ShaderNodeBsdfTransparent',{'Color':t});lp=n('ShaderNodeLightPath');o=n('ShaderNodeMixShader',{0:lp.outputs['Is Shadow Ray'],1:gl.outputs[0],2:tr.outputs[0]});n('ShaderNodeOutputMaterial',{'Surface':o.outputs[0]});return n.m
def sand(name,grain=False):
    n=N(name);g=n('ShaderNodeNewGeometry')
    if grain=='air':   # thin quartz grains glow when the sun is behind them
        c=n.ramp(n('ShaderNodeAttribute',attribute_name='rnd').outputs['Fac'],[(0,lin('#b57c43')),(.3,lin('#d9a566')),(.7,lin('#e8c08a')),(1,lin('#f5e2c0'))]);d=n('ShaderNodeBsdfDiffuse',{'Color':c});e=n('ShaderNodeBsdfTranslucent',{'Color':c});b=n('ShaderNodeMixShader',{0:.6,1:d.outputs[0],2:e.outputs[0]})
    elif grain:
        r=n('ShaderNodeAttribute',attribute_name='rnd').outputs['Fac'];c=n.ramp(r,[(0,lin('#6e4320')),(.12,lin('#a8703a')),(.42,lin('#cf9a5c')),(.72,lin('#e0b57c')),(.9,lin('#f0dcb8')),(1,lin('#c4582a'))])
        b=n('ShaderNodeBsdfPrincipled',{'Base Color':c,'Roughness':.34,'IOR':1.5,'Subsurface Weight':0.})
    else:
        P=g.outputs['Position'];w=n('ShaderNodeTexWhiteNoise',{'Vector':n('ShaderNodeVectorMath',{0:P,1:(150.,150.,150.)},operation='MULTIPLY').outputs[0]});v=n('ShaderNodeTexVoronoi',{'Vector':P,'Scale':112.});big=n('ShaderNodeTexNoise',{'Vector':P,'Scale':1.3,'Detail':5.})
        rr=n('ShaderNodeSeparateColor',{0:v.outputs['Color']}).outputs[0];c=n.ramp(rr,[(0,lin('#845227')),(.15,lin('#b57c43')),(.5,lin('#cf9a5c')),(.85,lin('#deb27a')),(1,lin('#efd8b0'))]);c=n.mix(n.math('MULTIPLY',big.outputs[0],.45),c,lin('#b87a42'),'MULTIPLY')
        dist=n('ShaderNodeCameraData').outputs['View Distance'];fd=n.math('SUBTRACT',1,n.math('DIVIDE',dist,26),clamp=True)
        bm=n('ShaderNodeBump',{'Height':v.outputs['Distance'],'Strength':n.math('MULTIPLY',fd,.75),'Distance':.02},invert=True);b=n('ShaderNodeBsdfPrincipled',{'Base Color':c,'Roughness':.9,'Specular IOR Level':.08,'Normal':bm.outputs[0]})
        hz=n('ShaderNodeEmission',{'Color':(.50,.215,.09,1),'Strength':.62});b=n('ShaderNodeMixShader',{0:n.math('MULTIPLY',n.math('SUBTRACT',1,n.math('EXPONENT',n.math('DIVIDE',dist,-70))),.88),1:b.outputs[0],2:hz.outputs[0]})   # dusty air between here and the horizon
    n('ShaderNodeOutputMaterial',{'Surface':b.outputs[0]});return n.m
# ---------- scene ----------
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;O={}
    # bottle, proportions measured on the reference sheet
    ring=curve([(.0,.0),(.96,.0),(1.0,.03),(1.0,.25),(1.0,.47),(.975,.505),(.93,.51)],7) if 0 else None
    G=gold('gold');GR=gold('filigree',.15,True);GE=gold('engraved',.2,False,True)
    n=512;zz=np.r_[0,.018,.04,np.linspace(.07,.44,24),.475,.495,.51];rr=np.r_[.965,.99,1.005,np.full(24,1.012),1.005,.99,.965];th=np.arange(n+1)*2*np.pi/n
    TH,I=np.meshgrid(th,np.arange(len(zz)),indexing='ij');O['ring']=mesh('ring',np.stack([rr[I]*np.sin(TH),-rr[I]*np.cos(TH),zz[I]],-1).reshape(-1,3),grid(n+1,len(zz)),GE,uv=np.stack([(TH/np.pi+.5)%2,zz[I]/.51],-1).reshape(-1,2))
    # uv jumps are avoided by letting u run on (the image repeats twice)
    uv=np.stack([TH/np.pi+.5,zz[I]/.51],-1).reshape(-1,2);O['ring'].data.uv_layers[0].data.foreach_set('uv',uv.astype(np.float32)[grid(n+1,len(zz)).ravel()].ravel())
    lathe('foot',[(0,.0),(.96,.0)],G);lathe('lid',[(.97,.505),(0,.505)],G)
    # glass: outer and inner wall, print window 120 deg wide on the front
    prof=np.vstack([[(1.0,.51)],np.stack([np.full(12,1.0),np.linspace(.54,2.55,12)],1),curve([(1.0,2.56),(.995,2.78),(.965,3.02),(.905,3.25),(.835,3.44),(.77,3.6)],36)]);n=384;th=np.arange(n+1)*2*np.pi/n-np.pi
    TH,I=np.meshgrid(th,np.arange(len(prof)),indexing='ij');M=glass();uv=np.stack([TH/(2*np.pi/3)+.5,(prof[I,1]-.5)/3.1],-1).reshape(-1,2)
    mk=lambda k,f:np.stack([(prof[I,0]-k)*np.sin(TH),-(prof[I,0]-k)*np.cos(TH),prof[I,1]],-1).reshape(-1,3)
    F=grid(n+1,len(prof));mesh('glass',mk(0,0),F,M,uv=uv)
    clear=N('clear');cg=clear('ShaderNodeBsdfGlass',{'Color':(1.,.86,.66,1),'Roughness':.05,'IOR':1.45});ct=clear('ShaderNodeBsdfTransparent');cl=clear('ShaderNodeLightPath');clear('ShaderNodeOutputMaterial',{'Surface':clear('ShaderNodeMixShader',{0:cl.outputs['Is Shadow Ray'],1:cg.outputs[0],2:ct.outputs[0]}).outputs[0]})
    # core: a rounded floor leaves a thick slug of clear glass at the foot; shoulders follow the wall
    cp=np.vstack([curve([(.0,.70),(.45,.70),(.74,.715),(.86,.77),(.905,.88),(.91,1.02)],40),np.stack([np.full(10,.91),np.linspace(1.1,2.5,10)],1),curve([(.91,2.56),(.905,2.76),(.875,2.98),(.815,3.2),(.745,3.38),(.68,3.54)],30),[(.0,3.55)]]);lathe('core',cp,core(),320)
    tb=lathe('tube',[(.035,.76),(.035,3.5)],clear.m,24);
    # collar with a woven relief, under it the atomiser
    def lattice(k,A,m,w):   # crossing families of arcs -> petals and diamonds
        def d(th,s):
            u=th*k/(2*np.pi);g=A*np.sin(np.pi*m*s);q=lambda x:np.abs((x-np.floor(x))-.5);a=np.minimum(.5-q(u+g),.5-q(u-g));return a
        return lambda th,s:1-ss(w*.55,w*1.25,d(th,s))
    L=lattice(34,1.0,1.5,.10);e=lambda s:np.maximum(ss(.10,.04,s),ss(.90,.96,s));cw=lambda t,s:np.maximum(L(t,s),e(s))
    lathe('collar',curve([(.80,3.575),(.785,3.64),(.72,3.76),(.62,3.87),(.555,3.92)],90),GR,2400,lambda t,s:.022*cw(t,s),attr=cw)
    lathe('collar_top',[(.57,3.92),(.54,3.945),(.0,3.945)],G);lathe('collar_low',curve([(.77,3.53),(.815,3.545),(.82,3.575),(.80,3.59)],12),G)
    lathe('stem',[(.30,3.94),(.30,4.02),(.27,4.03),(.27,4.12)],G)
    O['pump']=lathe('pump',[(.0,4.10),(.225,4.10),(.23,4.12),(.23,4.44),(.215,4.475),(.17,4.485),(0,4.485)],G)
    nz=lathe('noz',[(0,0),(.034,0),(.04,.012),(.04,.03)],G,48);nz.location=(.168,-.168,4.31);nz.rotation_euler=(math.radians(90),0,math.radians(45));nz.parent=O['pump']
    dk=N('dark');dk('ShaderNodeOutputMaterial',{'Surface':dk('ShaderNodeBsdfPrincipled',{'Base Color':(.01,.006,.003,1),'Roughness':.5}).outputs[0]});nd=lathe('hole',[(0,.0),(.013,.0)],dk.m,24);nd.location=(.193,-.193,4.31);nd.rotation_euler=nz.rotation_euler;nd.parent=O['pump']
    # cap: neck, flare and the pierced dome
    cap=bpy.data.objects.new('cap',None);bpy.context.collection.objects.link(cap);O['cap']=cap
    lathe('neck',curve([(.485,3.95),(.505,3.965),(.505,4.02),(.485,4.05),(.475,4.09),(.48,4.15),(.53,4.18),(.545,4.205),(.53,4.235),(.52,4.26),(.56,4.32),(.66,4.39),(.755,4.47),(.80,4.56)],120),G,320).parent=cap
    D=lattice(22,.98,1.62,.082);dw=lambda t,s:np.maximum(np.maximum(D(t,clip((s-.13)/.80)),ss(.16,.11,s)),ss(.86,.93,s))
    lathe('dome',curve([(.80,4.56),(.805,4.63),(.775,4.73),(.70,4.83),(.57,4.92),(.40,4.985),(.20,5.02),(.001,5.03)],200),GR,2200,lambda t,s:.030*dw(t,s),attr=dw).parent=cap
    lathe('under',[(.44,3.96),(.44,4.55),(0,4.55)],dk.m,96).parent=cap
    # sand: near field dense, far field stretched to the horizon
    q=np.linspace(-1,1,1100);k=np.sign(q)*(np.abs(q)*4.2+np.abs(q)**5*150);X,Y=np.meshgrid(k,k,indexing='ij');Z=ground(X,Y);O['sand']=mesh('sand',np.stack([X,Y,Z],-1).reshape(-1,3),grid(1100,1100),sand('sand'))
    # loose grains: small broken stones resting on the surface near the bottle
    M=sand('grains',True);ico=bpy.data.meshes.new('i');import bmesh;b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=1,radius=1);b.to_mesh(ico);iv=np.array([v.co for v in ico.vertices]);it=np.array([p.vertices for p in ico.polygons]);
    def stones(P,R,rr):
        m=len(P);q=rng.normal(size=(m,4));q/=np.linalg.norm(q,axis=1)[:,None];w,x,y,z=q.T;Q=np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1).reshape(m,3,3)
        sh=rng.uniform(.65,1.25,(m,1,3))*(1+rng.uniform(-.2,.2,(m,len(iv),1)));V=np.einsum('mij,mvj->mvi',Q,iv[None]*sh)*R[:,None,None]+P[:,None];Fc=(it[None]+np.arange(m)[:,None,None]*len(iv)).reshape(-1,3);return V.reshape(-1,3),Fc,np.repeat(rr,len(iv))
    m=560000;a=rng.uniform(0,2*np.pi,m);r=.98+3.6*rng.random(m)**1.45;x=r*np.sin(a);y=-r*np.cos(a);R=.0062*np.exp(rng.normal(0,.32,m));P=np.stack([x,y,ground(x,y)+R*.45],1);v,f,rr=stones(P,R,rng.random(m));O['grains']=mesh('grains',v,f,M,False,{'rnd':rr})
    # grains in the air, moved every frame
    pc=bpy.data.pointclouds.new('air');pc.materials.append(sand('airborne','air'));O['air']=bpy.data.objects.new('air',pc);bpy.context.collection.objects.link(O['air'])
    # grains clinging to the glass and the gold, thicker toward the sand
    m=2600;h=.02+rng.random(m)**2.6*3.3;a=rng.uniform(0,2*np.pi,m);k=noise(a*2.2,h*2.4,61)>.36;h=h[k];a=a[k];m=len(a);R=.0050*np.exp(rng.normal(0,.45,m));rd=np.where(h<.5,1.012,np.interp(h,prof[:,1],prof[:,0]))+R*.5;v,f,rr=stones(np.stack([rd*np.sin(a),-rd*np.cos(a),h],1),R,rng.random(m));mesh('stuck',v,f,M,False,{'rnd':rr})
    # spray droplets
    m=9000;b2=bpy.data.meshes.new('o');b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=1,radius=1);b.to_mesh(b2);wt=N('drop');wt('ShaderNodeOutputMaterial',{'Surface':wt('ShaderNodeBsdfPrincipled',{'Base Color':(1,.93,.8,1),'Roughness':.15,'Emission Color':(1,.78,.5,1),'Emission Strength':.55}).outputs[0]})
    O['dropv']=np.repeat(iv[None],m,0);O['drops']=rng.random((m,6));O['drop']=mesh('drop',(O['dropv']*1e-4).reshape(-1,3),(it[None]+np.arange(m)[:,None,None]*len(iv)).reshape(-1,3),wt.m)
    # everything that belongs to the bottle turns with it
    bot=bpy.data.objects.new('bottle',None);bpy.context.collection.objects.link(bot);O['bot']=bot
    for o in list(bpy.data.objects):
        if o.parent is None and o is not bot and o.name not in('sand','grains','air'):o.parent=bot
    # light: low sun, warm sky, and studio strips that only the bottle sees
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.cycles.sampling_method='MANUAL';w.cycles.sample_map_resolution=512;n=N('w',w);O['world']=n;tc=n('ShaderNodeTexCoord').outputs['Generated'];sep=n('ShaderNodeSeparateXYZ',{0:tc});z=sep.outputs[2]
    base=n.ramp(n.math('ADD',n.math('MULTIPLY',z,1.),.02),[(0,(.62,.25,.075)),(.07,(.40,.155,.06)),(.16,(.17,.078,.055)),(.30,(.075,.05,.06)),(.6,(.05,.06,.10)),(1,(.03,.05,.10))],'EASE')
    O['sundir']=n('ShaderNodeVectorMath',{0:tc,1:(0,1,.2)},operation='DOT_PRODUCT');d=n.math('MAXIMUM',O['sundir'].outputs['Value'],0)
    st=n('ShaderNodeMapping',{'Vector':tc,'Scale':(1.6,1.6,11.)});cl=n('ShaderNodeTexNoise',{'Vector':st.outputs[0],'Scale':1.9,'Detail':4.,'Roughness':.58});cm=n.ramp(cl.outputs[0],[(.48,(0,0,0)),(.72,(1,1,1))],'EASE');cm=n.math('MULTIPLY',cm,n.ramp(z,[(.02,(0,0,0)),(.12,(1,1,1)),(.6,(.2,.2,.2))]))
    c=n.mix(n.math('MULTIPLY',cm,.55),base,(1.2,.42,.20));c=n.mix(n.math('MULTIPLY',n.math('POWER',d,34),.35),c,(1.3,.52,.16));c=n.mix(n.math('MULTIPLY',n.math('POWER',d,260),.9),c,(3.4,1.8,.72))
    O['bg']=n('ShaderNodeBackground',{'Color':c,'Strength':.8});n('ShaderNodeOutputWorld',{'Surface':O['bg'].outputs[0]})
    sl=bpy.data.lights.new('sun','SUN');sl.angle=math.radians(1.6);sl.color=(1,.66,.36);O['sun']=bpy.data.objects.new('sun',sl);bpy.context.collection.objects.link(O['sun'])
    def strip(name,sx,sy,col,soft):   # a softbox: bright core, edges that fall off, seen only in reflections
        l=bpy.data.lights.new(name,'AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.color=col;l.use_nodes=True;t=l.node_tree;t.nodes.clear();q=N.__new__(N);q.t=t;uv=q('ShaderNodeSeparateXYZ',{0:q('ShaderNodeNewGeometry').outputs['Parametric']})
        e=lambda c,w:q.math('MULTIPLY',q('ShaderNodeMapRange',{0:c,1:0.,2:w},interpolation_type='SMOOTHSTEP').outputs[0],q('ShaderNodeMapRange',{0:c,1:1.,2:1-w},interpolation_type='SMOOTHSTEP').outputs[0])
        em=q('ShaderNodeEmission',{'Color':(1,1,1,1),'Strength':q.math('MULTIPLY',e(uv.outputs[0],soft),e(uv.outputs[1],.22))});q('ShaderNodeOutputLight',{'Surface':em.outputs[0]})
        o=bpy.data.objects.new(name,l);bpy.context.collection.objects.link(o);o.visible_camera=False;O[name]=o
    strip('key',2.6,7,(1,.90,.76),.42);strip('rim',1.1,7,(1,.80,.56),.25);strip('top',5,5,(1,.92,.80),.45)
    c=bpy.data.cameras.new('c');c.sensor_fit='VERTICAL';c.sensor_height=24;O['cam']=bpy.data.objects.new('cam',c);bpy.context.collection.objects.link(O['cam']);S.camera=O['cam'];c.dof.use_dof=True;c.dof.aperture_blades=0;c.clip_end=600
    r=S.render;r.engine='CYCLES';r.resolution_x=1080;r.resolution_y=1920;r.use_persistent_data=True;r.image_settings.file_format='JPEG';r.image_settings.quality=96;r.film_transparent=False;r.use_motion_blur=True;r.motion_blur_shutter=.5
    y=S.cycles;y.device='CPU';y.use_denoising=True;y.denoiser='OPENIMAGEDENOISE';y.denoising_prefilter='FAST';y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.max_bounces=9;y.transmission_bounces=9;y.glossy_bounces=3;y.diffuse_bounces=1;y.transparent_max_bounces=8;y.caustics_reflective=y.caustics_refractive=False;y.sample_clamp_indirect=5;y.sample_clamp_direct=12;y.use_animated_seed=True;y.use_light_tree=True
    y.time_limit=0;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';return S,O
from motion import pose,drops,shot,WAVE,CROWN   # camera, lights and particles as functions of time
import sandsim
def aim(o,p,t,roll=0,low=-99):
    from mathutils import Vector,Quaternion
    p=(p[0],p[1],max(p[2],low));q=(Vector(t)-Vector(p)).to_track_quat('-Z','Y')@Quaternion((0,0,1),math.radians(roll));o.location=p
    if o.rotation_mode=='QUATERNION':o.rotation_quaternion=q
    else:o.rotation_euler=q.to_euler()
def setf(S,O,f):
    t=f/FPS;s=pose(t);c=O['cam'];i=shot(t);c.animation_data_clear();c.rotation_mode='QUATERNION';last=None
    from mathutils import Quaternion
    for j in(-1,0,1):   # keys on both sides give the camera its motion blur
        o=pose(t+j/FPS,i);aim(c,o['pos'],o['look'],o['roll'],float(ground(*o['pos'][:2]))+.32);q=c.rotation_quaternion.copy()
        if last and q.dot(last)<0:q=-q
        last=q;c.rotation_quaternion=q;c.keyframe_insert('location',frame=f+j);c.keyframe_insert('rotation_quaternion',frame=f+j)
    S.frame_set(f);c.data.lens=12/math.tan(math.radians(s['fov'])/2);c.data.dof.focus_distance=s['focus'];c.data.dof.aperture_fstop=s['fstop']
    a,e=math.radians(s['sun'][0]-s['base']),math.radians(s['sun'][1]);d=np.array([math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e)]);aim(O['sun'],tuple(d*20),(0,0,0));O['sun'].data.energy=s['sunE'];O['sundir'].inputs[1].default_value=tuple(d);O['bg'].inputs[1].default_value=s['sky']
    q=s['side'];L=lambda d,R,z:(math.sin(math.radians(d+s['base']))*R,-math.cos(math.radians(d+s['base']))*R,z)
    for k,p in(('key',L(s['sweep'] or 58*q,6.5,3.2)),('rim',L(-112*q,6.0,3.2)),('top',L(18*q,3,8.8))):aim(O[k],p,(0,0,2.4));O[k].data.energy=s[k]
    O['cap'].location=s['cap'][:3];O['pump'].location=(0,0,-.10*s['press']);S.view_settings.exposure=s['exp']
    # grains right in front of the lens are dropped
    sandsim.run(i,ground,noise,fbm);d=np.load(sandsim.DIR+f'{i}/{f:04d}.npz');d={k:d[k] for k in d.files};k=np.linalg.norm(d['p']-np.array(s['pos']),axis=1)>.62*s['focus'];d={q:v[k] for q,v in d.items()};pc=O['air'].data;n=len(d['p']);pc.resize(max(n,1));A=pc.attributes
    for nm,ty in(('position','FLOAT_VECTOR'),('radius','FLOAT'),('rnd','FLOAT'),('velocity','FLOAT_VECTOR')):
        if nm not in A:A.new(nm,ty,'POINT')
    if n:A['position'].data.foreach_set('vector',d['p'].ravel());A['radius'].data.foreach_set('value',d['r']);A['rnd'].data.foreach_set('value',((d['i']*.6180339)%1).astype(np.float32));A['velocity'].data.foreach_set('vector',d['v'].ravel())
    pc.update_tag()
    P,k=drops(t,O['drops']);m=O['drop'].data;m.vertices.foreach_set('co',(O['dropv']*k[:,None,None]+P[:,None]).astype(np.float32).ravel());m.update()
if __name__=='__main__':
    import time
    out=os.path.abspath(sys.argv[1]);os.makedirs(out,exist_ok=True);fr=[]
    for q in sys.argv[2].split(','):a=[int(x) for x in q.split('-')];fr+=range(a[0],a[-1]+1)
    t0=time.time();S,O=build();S.render.resolution_percentage=int(sys.argv[3]) if len(sys.argv)>3 else 67;S.cycles.samples=int(sys.argv[4]) if len(sys.argv)>4 else 32;print('built',round(time.time()-t0,1),flush=True)
    for f in fr:
        p=f'{out}/{f:04d}.jpg'
        if os.path.exists(p):continue
        t0=time.time();S.frame_set(f);setf(S,O,f);S.render.filepath=out+'/.part.jpg';bpy.ops.render.render(write_still=True);os.replace(out+'/.part.jpg',p);print(f,round(time.time()-t0,1),flush=True)
