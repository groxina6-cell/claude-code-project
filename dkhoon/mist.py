"""Writes out/dkhoon/mist.json: a thin haze of soft puffs (m) and thousands of fine droplets (d), projected through the film's own camera.
m: [x, y, size, opacity, angle], d: [x, y, previous x, previous y, width, opacity], as fractions of the frame."""
import json,math,os,sys,numpy as np
from motion import pose,SPRAY,CUT,JET
rg=np.random.default_rng(8);S=rg.random((90,7));N=11000;D=rg.random((N,3));C=rg.normal(0,1,(N,3));d=np.array([.70,-.70,.13]);d/=np.linalg.norm(d);out={}
FPS=int(sys.argv[1]) if len(sys.argv)>1 else 24   # 60 writes mist60.json
for f in range(int(SPRAY*FPS),int(CUT[JET+1]*FPS)):
    t=f/FPS;p=pose(t);e=np.array(p['pos']);F=np.array(p['look'])-e;F/=np.linalg.norm(F);R=np.cross(F,[0,0,1]);R/=np.linalg.norm(R);U=np.cross(R,F);k=1/math.tan(math.radians(p['fov'])/2);L=[]
    for s in S:
        g=t-(SPRAY+s[0]*1.0)
        if g<=0:continue
        r=(.7+3.4*s[3])*(1-math.exp(-g*1.35));v=np.array([.21,-.21,4.21])+d*r+(s[[1,2,4]]-.5)*.55*r+[0,0,.08*g];a=math.radians(p['rot']);v=np.array([v[0]*math.cos(a)-v[1]*math.sin(a),v[0]*math.sin(a)+v[1]*math.cos(a),v[2]])-e;z=v@F;size=.07+.42*r+.25*g
        L.append([round(float(.5+(v@R)/z*k*.5*16/9),4),round(float(.5-(v@U)/z*k*.5),4),round(size/z*k*.5,4),round(min(1,g/.25)*math.exp(-g*.6)*.15,3),round(s[5]*6+(s[6]-.5)*g,3)])
    def at(g):  # droplets leave fast, are braked by the air, then drift and sink
        r=(.5+4.2*D[:,1]**.8)*(1-np.exp(-np.maximum(g,0)*2.1));v=np.array([.21,-.21,4.21])+d*r[:,None]+C*(.13*r)[:,None]+np.array([0,0,-.10])*(np.maximum(g,0)**2)[:,None]
        a=math.radians(p['rot']);c,q=math.cos(a),math.sin(a);v=np.stack([v[:,0]*c-v[:,1]*q,v[:,0]*q+v[:,1]*c,v[:,2]],1)-e;z=v@F;return .5+(v@R)/z*k*.5*16/9,.5-(v@U)/z*k*.5,z
    g=t-(SPRAY+D[:,0]*.75);x,y,z=at(g);x0,y0,_=at(g-1/140);o=np.clip(g/.05,0,1)*np.exp(-g*(.9+1.6*D[:,2]))*(.10+.42*D[:,2]**2);w=(.0025+.0065*D[:,2]**3)/z*k*.5
    I=np.flatnonzero((g>0)&(o>.03)&(x>-.05)&(x<1.05))
    out[f]={'m':L,'d':[[round(float(j),5) for j in (x[i],y[i],x0[i],y0[i],w[i],o[i])] for i in I]}
json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../out/dkhoon/mist%s.json'%('' if FPS==24 else FPS)),'w'))
