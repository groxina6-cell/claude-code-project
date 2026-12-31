"""Sand in the air, simulated in real units and played back slowly. 1 unit = 3 cm, so g = 327 units/s2.
Every grain falls, drags on the air by its own size, bounces off the bottle and comes to rest on the ground."""
import numpy as np, os
from motion import CUT,LAST,WAVE,CROWN,END
G=327.;FPS=24;HERE=os.path.dirname(os.path.abspath(__file__));DIR=os.path.join(HERE,'../out/dkhoon/sim/')
def curl(P,s,sc):   # cheap divergence-free turbulence
    x,y,z=(P*sc).T;a=s*1.7
    return np.stack([np.sin(1.3*y+a)+np.cos(1.7*z-a*.7)+.5*np.sin(3.1*z+2.3*y+a),np.sin(1.1*z+a*1.3)+np.cos(1.5*x+a)+.5*np.sin(2.9*x-2.1*z),np.sin(1.6*x-a)+np.cos(1.2*y+a*.6)+.5*np.sin(2.7*y+3.3*x-a)],1)
def crown(r,n,pw,noise,fbm):
    u=r.random;w=u(n);b=w*.17+u(n)*.03;an=-2.6+w*7.4+r.normal(0,.09,n);f=fbm(an*2.2+3,b*13,4,4)**2*3.4;R=1.22+.6*u(n)**.8;e=np.minimum(1,w*5)*np.minimum(1,(1-w)*3+.25)
    P=np.stack([R*np.sin(an),-R*np.cos(an),.03+.25*u(n)],1);t=np.stack([np.cos(an),np.sin(an),0*an],1);o=np.stack([np.sin(an),-np.cos(an),0*an],1);V=t*(20+18*f)[:,None]+o*(3+8*f*u(n))[:,None];V[:,2]=(14+58*f)*(.18+.82*u(n)**.7)*e;return P,V*pw,b
def make(i,noise,fbm):
    """start position, velocity, birth time (real s), radius and slow-motion factor for the grains of a shot"""
    r=np.random.default_rng(50+i);u=r.random
    if i==WAVE:   # a wave rolls in from the left and breaks on the base
        n=300000;slow=.085;b=u(n)**1.3*.16;a=u(n);y=-1.7+4.9*a;f=fbm(y*1.5+7,b*16,3,4)**2*3.1;h=u(n)**2
        P=np.stack([-4.6+r.normal(0,.35,n)+1.2*noise(y*.9,b*6,9),y,.02+.5*h],1);V=np.stack([46+26*f-90*b*u(n),(u(n)-.5)*13-y*3.2,(15+58*f)*(.25+.75*u(n)**.7)],1)
    elif i==CROWN:P,V,b=crown(r,430000,1.,noise,fbm);slow=.072;n=len(b)   # a crown runs round the bottle, climbs beside it and falls
    else:      # wind skims the ripples; the last shot also gets a low, late swirl at the foot
        n=170000;slow=.10;b=-.15+u(n)*(.95 if i==LAST else .65);x=-11+15*u(n);y=-6+12*u(n)**.8;P=np.stack([x,y,.03+.10*u(n)],1);gust=fbm(x*.5+4,y*.5,6,3)**2*2.6;V=np.stack([24+36*gust*u(n),4*(u(n)-.5),2+26*gust*u(n)**2],1)
        if i==LAST:P2,V2,b2=crown(r,130000,.62,noise,fbm);P=np.vstack([P,P2]);V=np.vstack([V,V2]);b=np.r_[b,b2*1.5+.02];n=len(b);slow=.085
    rad=np.where(u(n)<.40,.0016,.0040)*np.exp(r.normal(0,.40,n));   # dust and grains
    return P,V,b,rad,slow
def run(i,ground,noise,fbm):
    d=DIR+f'{i}/';f0,f1=(int(np.ceil(c*FPS-1e-6)) for c in(CUT[i],CUT[i+1] if i<LAST else END))
    if os.path.exists(d+'done'):return
    os.makedirs(d,exist_ok=True);P,V,b,rad,slow=make(i,noise,fbm);k=G/(95*(rad/.0045)**1.1);alive=np.zeros(len(P),bool);rest=np.zeros(len(P),bool);dt=slow/FPS/3;t=0.;wind=np.array([[26.,0,0]]) if i not in(WAVE,CROWN) else np.array([[5.,0,0]])
    pre=0 if i in(WAVE,CROWN) else 40   # let the wind fill the frame before the cut
    for f in range(f0-pre,f1):
        for _ in range(3):
            t+=dt;born=t>=b+(.15 if pre else 0);on=born&~rest
            if on.any():
                p,v,q=P[on],V[on],k[on][:,None];air=wind*np.clip(p[:,2:]*.8+.25,0,1)+curl(p,t*9,.9)*(5.5 if i in(WAVE,CROWN) else 3.);v=v+dt*(-q*(v-air));v[:,2]-=G*dt;p=p+v*dt
                rr=np.hypot(p[:,0],p[:,1]);hit=(rr<1.03)&(p[:,2]<3.6)
                if hit.any():
                    nn=p[hit]/rr[hit][:,None];nn[:,2]=0;vn=(v[hit]*nn).sum(1,keepdims=True);p[hit]+=nn*(1.03-rr[hit])[:,None];v[hit]=(v[hit]-1.25*np.minimum(vn,0)*nn)*.86
                g=ground(p[:,0],p[:,1]);dn=p[:,2]<g;p[dn,2]=g[dn]
                bounce=dn&(np.abs(v[:,2])>16);v[bounce,2]*=-.22;v[bounce,:2]*=.55;st=dn&~bounce
                P[on]=p;V[on]=v;ix=np.flatnonzero(on)[st];rest[ix]=True;V[ix]=0
            alive=born
        if f>=f0:np.savez(d+f'{f:04d}',p=P[alive].astype(np.float32),v=(V[alive]*slow).astype(np.float32),r=rad[alive].astype(np.float32),i=np.flatnonzero(alive).astype(np.int32))
    open(d+'done','w').close()
