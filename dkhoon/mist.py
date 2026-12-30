"""Writes out/dkhoon/mist.json: soft spray puffs, projected through the film's own camera. [x, y, size, opacity, angle] per puff, as fractions of the frame."""
import json,math,os,numpy as np
from motion import pose,SPRAY,CUT
rg=np.random.default_rng(8);S=rg.random((90,7));d=np.array([.70,-.70,.13]);d/=np.linalg.norm(d);out={}
for f in range(int(SPRAY*24),int(CUT[7]*24)):
    t=f/24;p=pose(t);e=np.array(p['pos']);F=np.array(p['look'])-e;F/=np.linalg.norm(F);R=np.cross(F,[0,0,1]);R/=np.linalg.norm(R);U=np.cross(R,F);k=1/math.tan(math.radians(p['fov'])/2);L=[]
    for s in S:
        g=t-(SPRAY+s[0]*1.0)
        if g<=0:continue
        r=(.7+3.4*s[3])*(1-math.exp(-g*1.35));v=np.array([.21,-.21,4.21])+d*r+(s[[1,2,4]]-.5)*.55*r+[0,0,.08*g];a=math.radians(p['rot']);v=np.array([v[0]*math.cos(a)-v[1]*math.sin(a),v[0]*math.sin(a)+v[1]*math.cos(a),v[2]])-e;z=v@F;size=.16+.40*r+.30*g
        L.append([round(float(.5+(v@R)/z*k*.5*16/9),4),round(float(.5-(v@U)/z*k*.5),4),round(size/z*k*.5,4),round(min(1,g/.25)*math.exp(-g*.6)*.42,3),round(s[5]*6+(s[6]-.5)*g,3)])
    out[f]=L
json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../out/dkhoon/mist.json'),'w'))
