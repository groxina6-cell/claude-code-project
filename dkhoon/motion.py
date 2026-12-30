"""Everything that moves, as a function of time (seconds). The bottle turns, the camera only drifts."""
import numpy as np, math
cl=lambda x,a=0.,b=1.:min(b,max(a,x))
def io(a,d,t):x=cl((t-a)/d);return .5-.5*math.cos(math.pi*x)
CUT=[0,3.6,7.0,10.0,13.0,16.2,20.4,23.4,40]
SPRAY=21.75
m=lambda a,b,k:a+(b-a)*k
def shot(t):return max(i for i,c in enumerate(CUT[:-1]) if t>=c-1e-6)
def pose(t):
    i=shot(t);k=(t-CUT[i])/((CUT[i+1] if i<7 else 30.6)-CUT[i]);k=min(k,1)
    s=dict(cap=(0,0,0,0,0),press=0,fov=20,fstop=.5,exp=.22,sun=(14,9),sunE=4.6,sky=.55,key=300,rim=620,top=200,side=-1)
    x=0.
    if i==0:rot,r,z,lz=m(52,8,k),m(13.6,12.9,k),.8,m(1.6,1.75,k);s.update(fstop=.28,sun=(-16,7))              # low, close to the sand
    elif i==1:rot,r,z,lz,x=m(78,14,k),m(13.0,12.4,k),m(2.0,2.35,k),m(2.0,2.2,k),-.5;s.update(fstop=.3,sun=(24,10))  # the edge of the glass, the print turns in
    elif i==2:rot,r,z,lz=m(-62,-12,k),m(13.2,12.7,k),m(3.0,3.8,k),m(3.4,3.5,k);s.update(fstop=.3,sun=(-22,9),side=1)
    elif i==3:rot,r,z,lz=m(8,62,k),m(12.4,13.0,k),m(9.8,9.3,k),m(3.95,3.85,k);s.update(fstop=.32,sun=(28,14))       # looking down on the woven cap
    elif i==4:rot,r,z,lz=m(38,-10,k),m(17.0,16.2,k),1.3,m(2.3,2.35,k);s.update(fstop=.35,sun=(12,8))             # the sand arrives
    elif i==5:rot,r,z,lz=m(-52,22,k),m(20.5,19.3,k),m(1.5,1.9,k),2.65;s.update(fstop=.45,sun=(7,9))                # wide: it wraps the bottle
    elif i==6:rot,r,z,lz,x=m(-20,4,k),m(19.4,18.8,k),2.7,2.9,.5;s.update(cap=(0,0,60,0,0),press=cl((t-SPRAY+.04)/.1)-cl((t-SPRAY-1.05)/.35),fstop=.4,sun=(26,10))
    else:
        k=1-(1-k)**1.6;rot,r,z,lz=m(-88,0,k),m(20.0,18.4,k),m(1.6,2.0,k),m(2.75,2.6,k);s.update(fstop=.45,sun=(9,m(7.5,5.5,k)))
    s.update(rot=rot,pos=(x,-r,z),look=(x,0,lz),focus=math.hypot(r-1.0,z-lz));return s
def drops(t,s):
    g=t-(SPRAY+s[:,0]*1.0);on=(g>0)&(t<CUT[7]);g=np.maximum(g,0);d=np.array([.70,-.70,.13]);d/=np.linalg.norm(d);x=np.cross(d,[0,0,1]);x/=np.linalg.norm(x);y=np.cross(x,d);an=s[:,1]*6.283;sp=.16*np.sqrt(-np.log(1-.97*s[:,2]))
    L=(1.4+3.6*s[:,3])*(1-np.exp(-g*(2.7-1.4*s[:,3])));P=np.array([.21,-.21,4.21])+d*L[:,None]+(x*np.cos(an)[:,None]+y*np.sin(an)[:,None])*(sp*L*(1+.25*g))[:,None];P[:,2]-=.10*g*g
    return P,np.where(on,(.0022+.0055*s[:,4]**4)*np.exp(-g*.55),0)
