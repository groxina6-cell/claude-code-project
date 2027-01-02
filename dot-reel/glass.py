# Liquid-glass plates: a refraction map (R = x push, G = y push, 128 = none) and a light overlay per shape.
# python3 glass.py OUT_DIR
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
O=sys.argv[1]
def plate(name,w,h,r,band=64,tint=(20,17,24),ta=.0,pad=60):
    W,H=w+2*pad,h+2*pad;y,x=np.mgrid[0:H,0:W]+.5;x-=W/2;y-=H/2
    qx,qy=np.abs(x)-(w/2-r),np.abs(y)-(h/2-r);mx,my=np.maximum(qx,0),np.maximum(qy,0)
    sd=np.hypot(mx,my)+np.minimum(np.maximum(qx,qy),0)-r           # <0 inside
    ln=np.hypot(mx,my)+1e-6;nx=np.where(np.maximum(qx,qy)>0,mx/ln,(qx>qy))*np.sign(x);ny=np.where(np.maximum(qx,qy)>0,my/ln,(qy>=qx))*np.sign(y)
    dep=np.clip(-sd/band,0,1);ins=np.clip(.5-sd,0,1)
    k=(1-np.sqrt(np.clip(1-(1-dep)**2,0,1)))*ins                   # circular bevel: strongest at the rim
    m=np.stack([128-127*k*nx,128-127*k*ny,np.full_like(k,128)],-1);Image.fromarray(np.clip(np.round(m),0,255).astype('uint8')).save(f'{O}/{name}_map.png')
    # light: thin rim lit from top-left and bottom-right, soft inner bloom, tint, drop shadow
    a=nx*-.55+ny*-.83;lit=np.clip(np.abs(a)**2.2,0,1)
    rim=np.exp(-((sd+2.2)/1.7)**2)*(.28+.95*lit);bloom=np.exp(sd/16)*(sd<0)*(.10+.42*lit);top=np.clip(-y/(h/2),0,1)**1.5*.10*ins
    disp=np.exp(-((sd+9)/4)**2)*lit*.5
    la=np.clip(rim+bloom+top,0,1)*ins
    sh=gf(ins,24);sh=np.roll(sh,18,0)*.42*(1-ins)
    col=np.zeros((H,W,3));al=np.zeros((H,W))
    def over(c,aa):
        nonlocal col,al
        na=aa+al*(1-aa);col=(np.asarray(c)*aa[...,None]+col*(al*(1-aa))[...,None])/np.maximum(na,1e-6)[...,None];al=na
    over((8,6,16),sh);over(tint,ta*ins);over((120,210,255),np.clip(disp*(a>0),0,1)*ins);over((255,150,190),np.clip(disp*(a<0),0,1)*ins);over((255,255,255),la)
    Image.fromarray(np.concatenate([np.clip(col,0,255),255*al[...,None]],-1).round().astype('uint8')).save(f'{O}/{name}_light.png')
plate('pillA',880,270,135,ta=.50);plate('pillB',800,350,175,ta=.50)
plate('orb',620,620,310,band=170,ta=.06)
plate('card',900,560,150,band=100,ta=.30)
plate('credit',640,210,105,band=56,ta=.0)
plate('bar',330,330,165,band=130,ta=.0)
