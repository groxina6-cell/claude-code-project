"""Everything that moves, as a function of time (seconds)."""
import numpy as np, math
cl=lambda x,a=0.,b=1.:min(b,max(a,x))
def io(a,d,t):x=cl((t-a)/d);return .5-.5*math.cos(math.pi*x)
def out(a,d,t):return 1-(1-cl((t-a)/d))**3
CUT=[0,4.4,10.4,14.8,19.6,40]
def pose(t):
    s=dict(cap=(0,0,0,0,0),press=0,fov=28,fstop=2.8,exp=.3,sun=(35,9),sunE=5.2,sky=.62)
    m=lambda a,b,k:a+(b-a)*k
    if t<CUT[1]:k=io(0,4.4,t);th,r,z,lz=m(-34,-6,k),m(4.6,5.4,k),m(.42,.62,k),m(.45,1.0,k);s.update(fov=26,fstop=.9,sun=(150,10))
    elif t<CUT[2]:k=io(4.4,6.0,t);th,r,z,lz=m(-25,335,k),m(15.5,13,k),m(1.5,2.5,k),m(2.1,2.15,k);s.update(fstop=1.6)
    elif t<CUT[3]:k=io(10.4,4.4,t);th,r,z,lz=m(-62,48,k),m(8.2,8.6,k),m(.9,4.6,k),m(1.15,3.35,k);s.update(fstop=1.2)
    elif t<CUT[4]:
        k=io(14.8,4.8,t);th,r,z,lz=m(-22,-8,k),m(13.2,12,k),2.9,2.6;u=io(14.9,.85,t);s.update(cap=(-u*u*2.8,0,1.5*math.sin(min(1,u*1.2)*math.pi/2)+(6 if u>.99 else 0),-u*u*.7,u*1.6),press=cl((t-16.2)/.1)-cl((t-17.4)/.35),fstop=1.6)
    else:k=io(19.6,6.4,t);th,r,z,lz=m(-366,-3,k),m(16.5,12.6,k),m(1.0,1.9,k),m(2.2,2.2,k);u=1-io(24.6,.8,t);s.update(cap=(0,0,u*4.2,0,u*2),fstop=1.8,sun=(20,6.5));k2=io(25.6,3.4,t);th+=4*k2;r-=.6*k2
    a=math.radians(th);pan=.55 if CUT[3]<=t<CUT[4] else 0;px,py=math.cos(a)*pan,math.sin(a)*pan
    s['pos']=(math.sin(a)*r+px,-math.cos(a)*r+py,z);s['look']=(px,py,lz);s['focus']=math.hypot(r-.95,z-lz);s['th']=th;s['r']=r
    L=lambda d,R,z:(math.sin(a+math.radians(d))*R,-math.cos(a+math.radians(d))*R,z)   # studio strips travel with the camera
    s['key']=(L(-62,7,3.4),150);s['rim']=(L(128,7,3.4),420);s['top']=(L(20,3,8.5),160);return s
def air(t,s,ground):
    n=len(s);P=np.zeros((n,3));k=np.ones(n)
    if t<CUT[1]:   # a fine stream of sand pours down beside the engraving and splashes; wind carries the rest
        m=n//2;age=(s[:m,0]*1.15+t*.17)%1.15;z=3.2-4.2*age**2*.9-.4*age;P[:m]=np.stack([.86+(s[:m,1]+s[:m,2]-1)*.10*(1+age),-1.02+(s[:m,3]+s[:m,4]-1)*.10*(1+age),z],1);g=ground(P[:m,0],P[:m,1]);k[:m]=np.where(z<g,0,1)
        q=slice(m,n);w=s[q];x=((w[:,0]+t*(.022+.03*w[:,3]))%1)*7-3.5;y=-4+w[:,1]*5;h=.02+w[:,2]**4*1.1;P[q]=np.stack([x,y,0*x],1);P[q,2]=ground(P[q,0],P[q,1])+h+.03*np.sin(x*4+w[:,4]*20);k[q]=.8
    elif t<CUT[4]:   # low drifting sand skimming the ripples
        x=((s[:,0]+t*(.05+.06*s[:,3]))%1)*16-8;y=-8+s[:,1]*16;r=np.hypot(x,y);P=np.stack([x,y,ground(x,y)+.015+s[:,2]**12*1.5+.03*np.sin(x*3+s[:,4]*20)],1);k=np.where((r<1.25)|(s[:,5]>.35),0,1.)
    else:   # the scent as sand: three ribbons climb around the bottle
        g=(t-19.4)*.13+s[:,0];c=g%1;st=np.floor(s[:,1]*3);an=c*9.4+st*2.094+t*.8;R=1.42+.62*np.sin(c*np.pi)+.08*np.sin(c*17+st+t*1.3);j=s[:,3]**1.7*(.06+.30*c);a=s[:,2]*6.283
        P=np.stack([np.sin(an)*(R+j*np.cos(a)),-np.cos(an)*(R+j*np.cos(a)),.05+c*5.3+j*np.sin(a)+.1*np.sin(an*1.5+t)],1);f=cl((t-19.8)/1.6);k=np.clip(c*12,0,1)*np.clip((1-c)*3.2,0,1)*f*1.35
    return P,k
def drops(t,s):
    g=t-(16.24+s[:,0]*1.2);on=(g>0)&(t<CUT[4]);g=np.maximum(g,0);d=np.array([.66,-.72,.13]);d/=np.linalg.norm(d);x=np.cross(d,[0,0,1]);x/=np.linalg.norm(x);y=np.cross(x,d);an=s[:,1]*6.283;sp=.16*np.sqrt(-np.log(1-.97*s[:,2]))
    L=(1.4+3.4*s[:,3])*(1-np.exp(-g*(2.7-1.4*s[:,3])));P=np.array([.21,-.21,4.21])+d*L[:,None]+(x*np.cos(an)[:,None]+y*np.sin(an)[:,None])*(sp*L*(1+.25*g))[:,None];P[:,2]-=.10*g*g
    return P,np.where(on,(.004+.009*s[:,4]**4)*np.exp(-g*.55),0)
