"""4K 60 fps plates from the 24 fps ones: in-between frames, then a 4x upscale, both on the CPU through OpenVINO.
python hi.py <plates dir> <out dir> [frames of the 60 fps film, e.g. 0-1750]
UP = folder with rife-v4.6/ (from nihui/rife-ncnn-vulkan 20221029) and realesr-general-x4v3.pth + realesr-general-wdn-x4v3.pth (Real-ESRGAN v0.2.5.0)."""
import sys,os,time,zipfile,pickle,io,threading,queue,cv2,numpy as np,openvino as ov
from collections import OrderedDict
from openvino import opset13 as op
from motion import shot,CUT
UP=os.environ.get('UP','up').rstrip('/')+'/';LAST=700
# ---------- in-between frames: RIFE v4.6, rebuilt from its ncnn files ----------
D=UP+'rife-v4.6/flownet.'
def rife(H,W):
    f=open(D+'bin','rb')
    def wt(n):
        fl=f.read(4)
        if fl==b'\x47\x6b\x30\x01':
            d=np.frombuffer(f.read((n*2+3)//4*4),np.float16)[:n]
        else:
            assert fl==b'\0\0\0\0',fl;d=np.frombuffer(f.read(n*4),np.float32)
        return d.astype(np.float32)
    pad=[0,0,(-H)%32,(-W)%32];h,w=H+pad[2],W+pad[3];T={}
    a=op.parameter([1,H,W,3],np.uint8);b=op.parameter([1,H,W,3],np.uint8);t=op.parameter([1,1,1,1],np.float32)
    def pre(x):return op.pad(op.divide(op.convert(op.gather(op.transpose(x,np.array([0,3,1,2])),np.array([2,1,0]),1),'f32'),np.float32(255)),np.zeros(4,int),np.array(pad),'edge')
    T['in0'],T['in1'],T['in2']=pre(a),pre(b),op.broadcast(t,np.array([1,1,h,w]))
    gx=np.broadcast_to(np.arange(w,dtype=np.float32)[None,None,:],(1,h,w)).copy()[...,None];gy=np.broadcast_to(np.arange(h,dtype=np.float32)[None,:,None],(1,h,w)).copy()[...,None];grid=np.concatenate([gx,gy],-1);sc=np.array([2/(w-1),2/(h-1)],np.float32)
    def act(y,p):return op.prelu(y,np.array([p],np.float32))
    for L in open(D+'param').read().split('\n')[2:]:
        s=L.split()
        if not s:continue
        k,ni,no=s[0],int(s[2]),int(s[3]);I=[T[x] for x in s[4:4+ni]];O=s[4+ni:4+ni+no];P={int(q.split('=')[0]):q.split('=')[1] for q in s[4+ni+no:]};g=lambda i,d=0:float(P.get(i,d))
        if k=='Input':continue
        if k=='Split':
            for o in O:T[o]=I[0]
            continue
        if k in('Convolution','Deconvolution'):
            co=int(g(0));K=int(g(1));st=int(g(3,1));n=int(g(6));ci=n//co//K//K;c=wt(n).reshape(co,ci,K,K);bi=np.frombuffer(f.read(co*4),np.float32).reshape(1,-1,1,1)
            y=op.convolution(I[0],c,[st,st],[1,1],[1,1],[1,1]) if k[0]=='C' else op.convolution_backprop_data(I[0],c.transpose(1,0,2,3).copy(),[st,st],None,[1,1],[1,1])
            y=op.add(y,bi)
            if int(g(9))==2:y=act(y,float(P[-23310].split(',')[1]))
        elif k=='ReLU':y=act(I[0],g(0))
        elif k=='BinaryOp':
            B=I[1] if ni==2 else np.float32(g(2));o=int(g(0));y={0:op.add,2:op.multiply,3:op.divide}[o](I[0],B) if o!=7 else op.subtract(B,I[0])
        elif k=='Eltwise':
            c=[float(x) for x in P[-23301].split(',')[1:]];y=op.add(op.multiply(I[0],np.float32(c[0])),op.multiply(I[1],np.float32(c[1])))
        elif k=='Interp':y=op.interpolate(I[0],np.array([g(1),g(2)],np.float32),mode='linear_onnx',shape_calculation_mode='scales',axes=np.array([2,3]),coordinate_transformation_mode='half_pixel')
        elif k=='Concat':y=op.concat(I,1)
        elif k=='Crop':
            p=lambda i:int(P[i].split(',')[1]);assert p(-23311)==0;y=op.slice(I[0],np.array([p(-23309)]),np.array([p(-23310)]),np.array([1]),np.array([1]))
        elif k=='PixelShuffle':y=op.depth_to_space(I[0],'depth_first',2)
        elif k=='Sigmoid':y=op.sigmoid(I[0])
        elif k=='rife.Warp':
            q=op.subtract(op.multiply(op.add(op.transpose(I[1],np.array([0,2,3,1])),grid),sc),np.float32(1));y=op.grid_sample(I[0],q,{'align_corners':True,'mode':'bilinear','padding_mode':'border'})
        else:raise ValueError(k)
        T[O[0]]=y
    assert f.read()==b''
    y=op.slice(T['out0'],np.array([0,0]),np.array([H,W]),np.array([1,1]),np.array([2,3]))
    y=op.convert(op.round(op.multiply(op.clamp(op.gather(op.transpose(y,np.array([0,2,3,1])),np.array([2,1,0]),3),0.,1.),np.float32(255)),'half_to_even'),'u8');return ov.Model([y],[a,b,t])
# ---------- 4x upscale: Real-ESRGAN general x4v3; mix below 1 keeps more of the fine texture ----------
def load(p):
    z=zipfile.ZipFile(p);n=[x for x in z.namelist() if x.endswith('data.pkl')][0];r=n[:-8]
    class U(pickle.Unpickler):
        def persistent_load(s,i):return np.frombuffer(z.read(r+'data/'+i[2]),{'FloatStorage':np.float32,'HalfStorage':np.float16}[i[1]])
        def find_class(s,m,k):
            if k=='_rebuild_tensor_v2':return lambda st,o,sz,sd,*a:st[o:o+int(np.prod(sz))].reshape(sz)
            if k=='OrderedDict':
                return OrderedDict
            if k.endswith('Storage'):return k
            raise ValueError((m,k))
    d=U(io.BytesIO(z.read(n))).load();return d.get('params_ema') or d['params']
def sr(a,b,mix,h,w):
    A,B=load(a),load(b);W={k:A[k]*mix+B[k]*(1-mix) for k in A}
    x=op.parameter([1,h,w,3],np.uint8);f=op.divide(op.convert(op.transpose(x,np.array([0,3,1,2])),'f32'),np.float32(255));y=f
    i=0
    while f'body.{i}.weight' in W:
        k=W[f'body.{i}.weight'].astype(np.float32)
        if k.ndim==4:y=op.add(op.convolution(y,k,[1,1],[1,1],[1,1],[1,1]),W[f'body.{i}.bias'].astype(np.float32).reshape(1,-1,1,1))
        else:y=op.prelu(y,k)
        i+=1
    y=op.depth_to_space(y,'depth_first',4);u=op.interpolate(f,np.array([h*4,w*4]),mode='nearest',shape_calculation_mode='sizes',axes=np.array([2,3]),nearest_mode='floor',coordinate_transformation_mode='asymmetric')
    y=op.multiply(op.clamp(op.add(y,u),0.,1.),np.float32(255));y=op.convert(op.round(op.transpose(y,np.array([0,2,3,1])),'half_to_even'),'u8');return ov.Model([y],[x])
def source(F):
    """which plates make frame F: (a, b, how far between). Never across a cut."""
    x=F*.4;a=int(x+1e-6);f=x-a;b=min(a+1,LAST);s=shot(F/60)
    if f<1e-3 or a==b:return a,a,0.
    if shot(a/24)!=s:return b,b,0.
    if shot(b/24)!=s:return a,a,0.
    return a,b,f
def between(R,a,b,f):
    """an in-between frame as crisp as its neighbours: averaging softens the sand, and a sharpness that comes and goes would shimmer"""
    y=R([a[None],b[None],np.full((1,1,1,1),f,np.float32)])[0][0].astype(np.float32);hp=lambda x:x-cv2.GaussianBlur(x,(0,0),1.2);en=lambda h:cv2.GaussianBlur((h*h).mean(2),(0,0),9)+.3
    d=hp(y);g=np.sqrt(((1-f)*en(hp(a.astype(np.float32)))+f*en(hp(b.astype(np.float32))))/en(d));return np.clip(y+d*(np.clip(g,1,1.7)-1)[...,None],0,255).round().astype(np.uint8)
if __name__=='__main__':
    P,O=sys.argv[1:3];A,B=map(int,(sys.argv[3] if len(sys.argv)>3 else '0-1750').split('-'));os.makedirs(O,exist_ok=True)
    rd=lambda n:cv2.imread(f'{P}/{n:04d}.jpg');H,W=rd(0).shape[:2];c=ov.Core();cf=lambda p:{'INFERENCE_PRECISION_HINT':p}
    R=c.compile_model(rife(H,W),'CPU',cf('f32'));S=c.compile_model(sr(UP+'realesr-general-x4v3.pth',UP+'realesr-general-wdn-x4v3.pth',float(os.environ.get('MIX','.5')),H,W),'CPU',cf('bf16'));q=queue.Queue(4)
    def save():
        while (x:=q.get()) is not None:
            F,x,y=x;y=cv2.resize(y,(2160,3840),interpolation=cv2.INTER_AREA)
            # the network smooths sand away: whatever the small frame has and the big one lost is put back
            d=cv2.resize(x.astype(np.int16)-cv2.resize(y,(W,H),interpolation=cv2.INTER_AREA),(2160,3840),interpolation=cv2.INTER_CUBIC);y=np.clip(y+d,0,255).astype(np.uint8)
            cv2.imwrite(f'{O}/.{F:04d}.jpg',y,[1,95]);os.replace(f'{O}/.{F:04d}.jpg',f'{O}/{F:04d}.jpg')
    th=[threading.Thread(target=save) for _ in range(2)];[x.start() for x in th];t0=time.time();n=0
    for F in range(A,B+1):
        if os.path.exists(f'{O}/{F:04d}.jpg'):continue
        a,b,f=source(F);x=rd(a) if a==b else between(R,rd(a),rd(b),f)
        q.put((F,x,S(x[None])[0][0].copy()));n+=1
        if n%50==0:print(F,round((time.time()-t0)/n,2),'s/frame',flush=True)
    [q.put(None) for _ in th];[x.join() for x in th]
