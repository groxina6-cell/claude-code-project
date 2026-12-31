// The bottle: thick faceted glass, amber liquid, gold atomiser and a cap ribbed like dune ripples.
import * as T from 'three';
const GOLD=new T.MeshPhysicalMaterial({color:'#e2ae5c',metalness:1,roughness:.17});
const chamfer=(w,d,c)=>{const s=new T.Shape();s.moveTo(-w+c,-d);s.lineTo(w-c,-d);s.lineTo(w,-d+c);s.lineTo(w,d-c);s.lineTo(w-c,d);s.lineTo(-w+c,d);s.lineTo(-w,d-c);s.lineTo(-w,-d+c);s.closePath();return s};
const prism=(w,d,c,h,b)=>{const g=new T.ExtrudeGeometry(chamfer(w-b,d-b,c),{depth:h-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3});g.rotateX(-Math.PI/2);g.translate(0,b,0);return g};
export function bottle(scene,env){
 const G=new T.Group();scene.add(G);const W=.86,D=.42,C=.24,H=2.02;
 const glass=new T.Mesh(prism(W,D,C,H,.035),new T.MeshPhysicalMaterial({color:'#fffaf2',transmission:1,thickness:.35,ior:1.46,roughness:.0,metalness:0,attenuationColor:new T.Color('#ffd9a0'),attenuationDistance:4,specularIntensity:.22}));G.add(glass);
 // liquid: each view ray is bent, followed to the far wall, and coloured by how much amber it crossed
 const w=.735,d=.295,c=.19,y0=.3,y1=1.76,q=Math.SQRT1_2,cd=(w+d-c)*q;
 const planes=[[1,0,0,w],[-1,0,0,w],[0,0,1,d],[0,0,-1,d],[q,0,q,cd],[-q,0,q,cd],[q,0,-q,cd],[-q,0,-q,cd],[0,1,0,y1],[0,-1,0,-y0]].map(a=>new T.Vector4(...a));
 const liq=new T.Mesh(prism(w,d,c,y1-y0,.012),new T.ShaderMaterial({uniforms:{env:{value:env},P:{value:planes},lit:{value:0},dsk:{value:0}},
  vertexShader:`varying vec3 p,n;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform samplerCube env;uniform vec4 P[10];uniform float lit,dsk;varying vec3 p,n;
  vec3 E(vec3 d,float l){return min(textureLod(env,vec3(-d.x,d.yz),l).rgb,vec3(.8));}
  void main(){vec3 N=normalize(n),I=normalize(p-cameraPosition),r=refract(I,N,1./1.36);
   vec3 o=p;float len=0.;vec3 tint=vec3(1.);vec3 dir=r;float tube=0.;
   for(int b=0;b<3;b++){float t=1e3;vec3 m=vec3(0.);for(int i=0;i<10;i++){float dn=dot(dir,P[i].xyz);if(dn>1e-4){float s=(P[i].w-dot(o,P[i].xyz))/dn;if(s<t){t=s;m=P[i].xyz;}}}
    t=max(t,0.);vec2 od=o.xz,dd=dir.xz;float a=dot(dd,dd),s=clamp(-dot(od,dd)/max(a,1e-5),0.,t);vec2 cl=od+dd*s;float q=length(cl);tube=max(tube,(1.-smoothstep(.030,.036,q))*(.35+.65*smoothstep(.012,.032,q)));
    len+=t;o+=dir*t;vec3 k=refract(dir,-m,1.36);if(dot(k,k)>.01){dir=k;break;}dir=reflect(dir,-m);o+=dir*1e-3;}
   vec3 ab=vec3(.30,1.55,3.9);vec3 c=E(dir,1.5)*exp(-ab*len*1.05);
   vec3 g=E(dir,5.)+E(vec3(0.,1.,0.),6.)*.4+E(-I,6.)*.25;c+=g*vec3(1.,.30,.045)*(1.-exp(-len*.9))*.26;
   c+=vec3(1.,.27,.03)*lit*(.03+.10*(1.-smoothstep(.3,1.7,p.y)));
   c*=mix(.62,1.18,smoothstep(.3,1.75,p.y));c=mix(c,c*vec3(.55,.5,.45)+g*.10,tube);
   float f=pow(1.-max(dot(-I,N),0.),4.);c+=E(reflect(I,N),2.)*(.03+.35*f);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));liq.position.y=y0;liq.geometry.translate(0,0,0);G.add(liq);
 // bright edges: the bevels and grazing faces catch the light, so the clear glass keeps its outline
 const rim=new T.Mesh(glass.geometry,new T.ShaderMaterial({transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-8,depthWrite:false,blending:T.AdditiveBlending,uniforms:{env:{value:env},P:{value:planes}},
  vertexShader:`varying vec3 p,n;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform samplerCube env;uniform vec4 P[10];varying vec3 p,n;vec3 E(vec3 d,float l){return min(textureLod(env,vec3(-d.x,d.yz),l).rgb,vec3(2.2));}
  void main(){vec3 N=normalize(n),I=normalize(p-cameraPosition);float m=0.;for(int i=0;i<10;i++)m=max(m,dot(N,P[i].xyz));float ed=(1.-smoothstep(.97,.9995,m)),f=pow(1.-abs(dot(I,N)),4.);
   vec3 c=E(reflect(I,N),1.5)*(.07+.4*f+.28*ed)+(E(N,5.)+E(vec3(0.,1.,0.),6.))*ed*.16;gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));rim.renderOrder=2;G.add(rim);
 // engraved name plate
 const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.fillStyle=x.strokeStyle='#fff';x.direction='rtl';x.textAlign='center';x.font='700 400px Ruqaa';x.fillText('غسق',512,560);
 x.lineWidth=7;x.beginPath();x.moveTo(300,760);x.lineTo(724,760);x.stroke();x.font='500 62px Alex';x.fillText('عطر العنبر والعود',512,862);
 const a=new T.CanvasTexture(cv);a.anisotropy=8;const lab=new T.Mesh(new T.PlaneGeometry(1.12,1.12),new T.MeshPhysicalMaterial({color:'#ffd58c',metalness:1,roughness:.28,alphaMap:a,transparent:true,emissive:'#ffdca2',emissiveIntensity:.95}));lab.position.set(0,1.0,D+.004);lab.renderOrder=3;G.add(lab);
 const lb=lab.clone();lb.rotation.y=Math.PI;lb.position.z=-D-.004;G.add(lb);
 // metalwork
 const cyl=(r1,r2,h,y,m=GOLD,n=96)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m);o.position.y=y;G.add(o);return o};
 cyl(.335,.335,.05,H+.025);cyl(.27,.27,.1,H+.09);
 const pump=new T.Group();G.add(pump);const lathe=(pts)=>new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),96),GOLD);
 pump.add(lathe([[.0,.62],[.17,.62],[.195,.60],[.2,.57],[.2,.32],[.185,.30],[.14,.29],[.14,.12]]));pump.position.y=H;
 const noz=new T.Mesh(new T.CylinderGeometry(.05,.05,.03,32),new T.MeshStandardMaterial({color:'#1a1008',roughness:.5}));noz.rotation.x=Math.PI/2;noz.position.set(0,.47,.198);const nz=new T.Group();nz.add(noz);nz.rotation.y=.82;pump.add(nz);
 // cap
 const cg=new T.CylinderGeometry(.43,.43,1,256,150,true),ps=cg.attributes.position,ch=.98;
 for(let i=0;i<ps.count;i++){const y=ps.getY(i)+.5,an=Math.atan2(ps.getZ(i),ps.getX(i));const e=Math.min(1,y*14,(1-y)*14),s=Math.sin(an*18+y*3.6+Math.sin(y*5+an*2)*.55),rr=.415+.02*(1-Math.pow(Math.abs(Math.sin((an*18+y*3.6+Math.sin(y*5+an*2)*.55)/2)),.7)*1.6)*Math.max(0,e)+(e<1?-.012*(1-e):0);ps.setXYZ(i,Math.cos(an)*rr,y*ch,Math.sin(an)*rr)}cg.computeVertexNormals();
 const cap=new T.Group();const CG=GOLD.clone();CG.roughness=.21;cap.add(new T.Mesh(cg,CG));const top=lathe([[0,ch+.012],[.33,ch+.012],[.385,ch+.004],[.408,ch-.02]]);cap.add(top);const bot=lathe([[.405,.0],[.36,-.004],[.34,.03]]);cap.add(bot);G.add(cap);
 return{set(S){liq.material.uniforms.lit.value=S.kB*.8+S.kL*.3+S.kR*.3+S.desert*1.1;pump.position.y=H-.09*S.press;
  const u=S.cap;cap.visible=u<.995;cap.position.set(-u*u*2.6,H+.045+Math.sin(Math.min(1,u*1.25)*Math.PI/2)*1.35+S.capS*3.4,0);cap.rotation.set(0,u*2.2+S.capS*2,u*u*.7)}}}
