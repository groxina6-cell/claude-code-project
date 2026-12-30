"""Everything that moves, as a function of time (seconds). The bottle never moves: the camera does, the way a new car is filmed.
Angles go round the bottle: 0 looks at the print, + is to its right. Each shot has a base angle (`base`) that its sun and lights are set from."""
import numpy as np, math
cl=lambda x,a=0.,b=1.:min(b,max(a,x))
CUT=[0,3.6,7.0,10.0,11.7,13.0,16.2,20.4,23.4,40];LAST=len(CUT)-2;WAVE,CROWN,JET=5,6,7;END=29.2   # END: the plate is held from here on, under the glass card
SPRAY=21.75
m=lambda a,b,k:a+(b-a)*k
def ramp(k,i=.6,o=0.):   # speed ramp: rush in (i), glide, rush out (o)
    return i*(1-(1-k)**5)+o*k**7+(1-i-o)*k
def shot(t):return max(i for i,c in enumerate(CUT[:-1]) if t>=c-1e-6)
def pose(t,i=None):
    i=shot(t) if i is None else i;k=(t-CUT[i])/((CUT[i+1] if i<LAST else END)-CUT[i]);k=min(k,1.) if i==LAST else k
    s=dict(cap=(0,0,0),press=0,fov=30,fstop=.5,exp=.22,sun=(14,9),sunE=4.6,sky=.55,key=300,rim=620,top=200,side=-1,base=0,sweep=0,roll=0);x=0.
    if i==0:   # racing low over the ripples, straight at it
        e=ramp(k,.80);az,r,z,lz=m(-34,-8,e),m(15.5,7.2,e),m(.62,.85,e),m(1.5,1.9,e);s.update(fov=40,fstop=.35,sun=(-36,7),base=-14,roll=m(5,0,e),key=190)
    elif i==1: # climbing along the edge while a light runs down the glass
        e=ramp(k,.35,.25);az,r,z,lz=m(-62,-26,e),m(6.4,6.0,e),m(.75,3.7,e),m(.75,3.1,e);x=-.62;s.update(fov=34,fstop=.22,sun=(20,10),base=-40,sweep=m(-150,70,k),roll=m(-6,3,e))
    elif i==2: # whips round and lands on the name
        e=ramp(k,.86);az,r,z,lz=m(118,3,e),m(8.6,7.3,e),m(2.7,2.35,e),m(2.7,2.45,e);s.update(fov=36,fstop=.3,sun=(-22,9),side=1,base=10,roll=m(-9,0,e))
    elif i==3: # drops past the woven cap
        e=ramp(k,.45,.2);az,r,z,lz=m(-70,-12,e),m(2.6,4.6,e),m(9.2,7.0,e),m(4.5,4.1,e);s.update(fov=34,fstop=.25,sun=(28,14),base=-30,roll=m(14,-2,e))
    elif i==4: # skims the amber sideways
        e=ramp(k,.3,.2);az,r,z,lz=m(46,-16,e),m(5.9,5.5,e),m(1.7,2.1,e),m(1.9,2.0,e);x=m(.35,-.1,e);s.update(fov=30,fstop=.2,sun=(12,9),base=8,sweep=m(80,-50,k),roll=m(4,-2,e))
    elif i==5: # the sand hits, the camera leans into it
        e=ramp(k,.45);az,r,z,lz=m(44,-10,e),m(9.4,7.6,e),m(.8,1.5,e),m(2.3,2.45,e);s.update(fov=38,fstop=.35,sun=(12,8),base=6,roll=m(6,-1,e))
    elif i==6: # full sweep round it inside the sand
        e=ramp(k,.35,.12);az,r,z,lz=m(-128,16,e),m(11.2,9.2,e),m(1.0,2.6,e),m(2.7,2.6,e);s.update(fov=38,fstop=.45,sun=(7,9),base=-22,roll=m(-5,2,e))
    elif i==7:
        e=ramp(k,.55);az,r,z,lz=m(-58,-8,e),m(9.6,7.8,e),m(2.0,2.8,e),m(2.85,2.75,e);x=.55;s.update(cap=(0,0,60),press=cl((t-SPRAY+.04)/.1)-cl((t-SPRAY-1.05)/.35),fov=40,fstop=.4,sun=(26,10),base=-14)
    else:      # the reveal: from the sand behind it, all the way round, up and back to the whole bottle
        e=1-(1-k)**3;az,r,z,lz=m(-205,0,e),m(5.6,11.4,e),m(.7,2.0,e),m(1.7,2.65,e);s.update(fov=36,fstop=.45,sun=(9,m(8,5.5,k)),base=-6)
    a=math.radians(az);R=np.array([math.cos(a),math.sin(a),0]);p=np.array([math.sin(a)*r,-math.cos(a)*r,z])+R*x;l=R*x+np.array([0,0,lz])
    s.update(rot=0,pos=tuple(p),look=tuple(l),focus=math.hypot(r-1.0,z-lz) if i!=3 else math.dist(p,(0,0,4.8))-.5);return s
def drops(t,s):
    g=t-(SPRAY+s[:,0]*1.0);on=(g>0)&(t<CUT[JET+1]);g=np.maximum(g,0);d=np.array([.70,-.70,.13]);d/=np.linalg.norm(d);x=np.cross(d,[0,0,1]);x/=np.linalg.norm(x);y=np.cross(x,d);an=s[:,1]*6.283;sp=.16*np.sqrt(-np.log(1-.97*s[:,2]))
    L=(1.4+3.6*s[:,3])*(1-np.exp(-g*(2.7-1.4*s[:,3])));P=np.array([.21,-.21,4.21])+d*L[:,None]+(x*np.cos(an)[:,None]+y*np.sin(an)[:,None])*(sp*L*(1+.25*g))[:,None];P[:,2]-=.10*g*g
    return P,np.where(on,(.0022+.0055*s[:,4]**4)*np.exp(-g*.55),0)
