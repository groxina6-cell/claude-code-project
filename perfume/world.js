// Two places: a black studio with softboxes, and dunes at dusk. Layer 1 is what the glass reflects.
import * as T from 'three';
const N=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}`;
const TM=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
export const SUN=new T.Vector3(-.42,.115,-1).normalize();
const SKY=`vec3 sky(vec3 d,vec3 s){float y=max(d.y,-.02);vec3 c=mix(vec3(1.05,.36,.085),vec3(.52,.135,.10),smoothstep(0.,.20,y));c=mix(c,vec3(.075,.04,.10),smoothstep(.12,.62,y));
 float k=max(dot(d,s),0.);c+=vec3(1.1,.30,.07)*pow(k,14.)*.55+vec3(1.8,.70,.24)*pow(k,160.)*.8;return c;}`;
export function world(scene,mirror){
 const u={dz:{value:0},sun:{value:SUN},t:{value:0},kB:{value:0},vd:{value:new T.Vector3(0,0,-1)}};
 const dome=new T.Mesh(new T.SphereGeometry(90,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:u,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:N+SKY+`uniform float dz,t,kB;uniform vec3 sun,vd;varying vec3 d;void main(){vec3 v=normalize(d);vec3 c;
   if(dz>.5){c=sky(v,sun);float k=dot(v,sun);c+=vec3(26.,15.,6.)*smoothstep(.99915,.99945,k);float cl=fb(vec2(v.x*2.6+v.z*1.7+t*.004,v.y*22.))*smoothstep(.03,.12,v.y)*(1.-smoothstep(.18,.5,v.y));c+=vec3(1.1,.42,.2)*smoothstep(.5,.8,cl)*.55*(.4+max(k,0.));}
   else{float g=exp(-pow(length(vec2(acos(clamp(dot(normalize(v.xz+1e-4),vd.xz),-1.,1.)),(v.y-.03)*1.15))*4.6,2.));c=vec3(.006,.0035,.0025)+vec3(.34,.125,.034)*g*kB;}
   gl_FragColor=vec4(c,1.);`+TM+`}`}));dome.layers.enable(1);dome.renderOrder=-10;scene.add(dome);
 const vw={value:0};
 // softboxes: soft-edged glowing panels
 const box=(w,h,x,y,z,col)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{k:{value:0},vw,col:{value:new T.Color(col)},s:{value:new T.Vector2(w,h)}},vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float k,vw;uniform vec3 col;uniform vec2 s;varying vec2 q;void main(){vec2 e=min(q,1.-q)*s;float a=smoothstep(0.,mix(.35,.9,vw),min(e.x,e.y));vec2 c=(q-.5)*2.;gl_FragColor=vec4(col*mix(vec3(1.),vec3(.34,.24,.15)*exp(-dot(c,c)*1.1),vw)*k*(1.15-.4*dot(c,c)*.5),a*min(1.,k*4.));`+TM+`}`}));m.position.set(x,y,z);m.lookAt(0,1.4,0);m.layers.enable(1);m.renderOrder=-5;scene.add(m);return m};
 const L=box(1.7,9,-12,3.2,4,'#ffe9cf'),Rr=box(1.7,9,12,3.2,3,'#ffdcb0'),Tp=box(9,5,0,14,1,'#fff1de'),Bk=box(6.5,8.5,0,2.8,-17,'#ffb765'),L2=box(.5,9,-9,3.2,-11,'#ffd19a'),R2=box(.5,9,10,3.2,-10,'#ffd19a');
 const pt=[new T.PointLight('#ffe2bd',0,0,1.2),new T.PointLight('#ffd0a0',0,0,1.2),new T.DirectionalLight('#ff9d4a',0)];pt[0].position.set(-6,5,4);pt[1].position.set(6,5,3);pt[2].position.copy(SUN).multiplyScalar(20);scene.add(...pt);
 // pedestal: dark stone with a polished top that mirrors the bottle
 const ped=new T.Group();scene.add(ped);const side=new T.Mesh(new T.CylinderGeometry(1.72,1.76,.42,128,1,true),new T.MeshStandardMaterial({color:'#2a1a10',roughness:.42,metalness:.25}));side.position.y=-.212;ped.add(side);
 const rim=new T.Mesh(new T.TorusGeometry(1.72,.018,16,160),new T.MeshStandardMaterial({color:'#e2ae5c',metalness:1,roughness:.2}));rim.rotation.x=Math.PI/2;rim.position.y=-.006;ped.add(rim);
 const mu={mir:{value:mirror},res:{value:new T.Vector2(1080,1920)},lit:{value:0},dz:u.dz,sun:u.sun};
 const top=new T.Mesh(new T.CircleGeometry(1.72,128),new T.ShaderMaterial({uniforms:mu,vertexShader:`varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:N+`uniform sampler2D mir;uniform vec2 res;uniform float lit,dz;uniform vec3 sun;varying vec3 p;void main(){vec2 q=gl_FragCoord.xy/res;q.y=1.-q.y;vec3 I=normalize(cameraPosition-p);float f=.10+.75*pow(1.-max(I.y,0.),4.);
   vec3 r=vec3(0.);for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*vec2(.0030,.0034);r+=min(textureLod(mir,q+o,1.2).rgb,vec3(8.));}r/=9.;
   vec2 b=abs(p.xz)-vec2(.70,.26);float ds=length(max(b,0.));float ao=smoothstep(0.,.42,ds);
   vec3 c=vec3(.050,.027,.014)*(.35+.65*fb(p.xz*9.))*lit*mix(.25,1.,ao)+r*f*mix(.75,1.,ao);
   vec2 a=normalize(-sun.xz);vec2 v=p.xz;float al=dot(v,a),ac=dot(v,vec2(-a.y,a.x));float ca=smoothstep(.1,.5,al)*(1.-smoothstep(.4,1.9,al))*(1.-smoothstep(.0,.75,abs(ac)))*(.45+.9*fb(vec2(ac*7.,al*3.)));c+=vec3(1.25,.45,.08)*ca*dz*.65;
   gl_FragColor=vec4(c,1.);`+TM+`}`}));top.rotation.x=-Math.PI/2;ped.add(top);
 // studio floor
 const flo=new T.Mesh(new T.CircleGeometry(60,64),new T.ShaderMaterial({uniforms:{kB:u.kB,vd:u.vd,kL:{value:0},kR:{value:0}},vertexShader:`varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:N+`uniform float kB,kL,kR;uniform vec3 vd;varying vec3 p;float sp(vec3 l,vec3 I,float w){vec3 r=reflect(-I,vec3(0.,1.,0.));vec3 t=normalize(l-p);vec2 d=vec2(dot(normalize(r.xz),normalize(t.xz)),0.);return smoothstep(1.-w,1.,d.x)*pow(1.-max(I.y,0.),3.);}
  void main(){vec3 I=normalize(cameraPosition-p);float r=length(p.xz);vec3 c=vec3(.030,.016,.008)*(kB+.4*(kL+kR))*exp(-r*r/70.)*2.2;c+=vec3(1.,.62,.28)*kB*sp(vec3(0.,0.,-17.),I,.055)*.55*exp(-r*.05);c+=vec3(1.,.85,.66)*(kL*sp(vec3(-12.,0.,4.),I,.006)+kR*sp(vec3(12.,0.,3.),I,.006))*.4;c*=.75+.5*fb(p.xz*3.);c*=mix(.25,1.,smoothstep(1.7,2.7,r));vec3 q=normalize(p-cameraPosition);float g=exp(-pow(length(vec2(acos(clamp(dot(normalize(q.xz),vd.xz),-1.,1.)),(q.y-.03)*1.15))*4.6,2.));c=mix(c,vec3(.006,.0035,.0025)+vec3(.34,.125,.034)*g*kB,smoothstep(4.,34.,r));gl_FragColor=vec4(c,1.);`+TM+`}`}));flo.rotation.x=-Math.PI/2;flo.position.y=-.42;scene.add(flo);
 // dunes
 const hf=`float dn(vec2 p){float r=length(p);vec2 q=p*.055+vec2(3.1,7.7);q.x+=fb(q*.7)*1.6;float a=ns(q*1.05);float rd=1.-abs(2.*a-1.);rd=pow(rd,1.7);float h=rd*4.6+fb(p*.02)*4.4-2.1;float e=smoothstep(17.,36.,r);return -.40+e*h+(1.-e)*(fb(p*.35)*.16-.07);}`;
 const dg=new T.PlaneGeometry(170,170,420,420);dg.rotateX(-Math.PI/2);
 const dune=new T.Mesh(dg,new T.ShaderMaterial({uniforms:{sun:u.sun},vertexShader:N+hf+`varying vec3 p,n;void main(){vec3 q=position;q.xz=sign(q.xz)*pow(abs(q.xz)/85.,vec2(1.7))*85.;q.y=dn(q.xz);float e=.12;n=normalize(vec3(dn(q.xz-vec2(e,0.))-dn(q.xz+vec2(e,0.)),2.*e,dn(q.xz-vec2(0.,e))-dn(q.xz+vec2(0.,e))));p=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
  fragmentShader:N+SKY+`uniform vec3 sun;varying vec3 p,n;void main(){vec3 v=p-cameraPosition;float D=length(v);v/=D;vec3 m=normalize(n);
   float fa=exp(-D*.045);float w=p.x*5.2+p.z*8.+fb(p.xz*.55)*9.;float rp=cos(w)*.17*fa;m=normalize(m+vec3(.55,0.,.85)*rp+vec3(ns(p.xz*46.)-.5,0.,ns(p.zx*46.)-.5)*.22*fa);
   float l=max(dot(m,normalize(sun+vec3(0.,.16,0.))),0.);vec3 al=vec3(.70,.32,.14);vec3 c=al*(vec3(2.3,1.0,.36)*l+vec3(.20,.105,.13)+vec3(.24,.10,.05)*max(m.y,0.));
   float gl=pow(max(dot(reflect(v,m),sun),0.),18.);c+=vec3(1.5,.75,.3)*gl*.30;c+=vec3(3.,1.9,.9)*step(.9965,h2(floor(p.xz*90.)))*fa*l*1.4;
   vec2 a=normalize(-sun.xz);float al2=dot(p.xz,a),ac=abs(dot(p.xz,vec2(-a.y,a.x)));float sh=(1.-smoothstep(1.5,1.95,ac))*smoothstep(.0,1.2,al2)*(1.-smoothstep(2.,9.,al2));c*=1.-.62*sh;
   vec3 hz=sky(normalize(vec3(v.x,.015,v.z)),sun);c=mix(hz*.92,c,exp(-max(D-9.,0.)*.021));gl_FragColor=vec4(c,1.);`+TM+`}`}));dune.layers.enable(1);dune.frustumCulled=false;scene.add(dune);
 let dz=0;
 return{view(c,on){vw.value=on?1:0;const e=c.matrixWorld.elements;u.vd.value.set(-e[8],0,-e[10]).normalize()},ground(v){ped.visible=v;flo.visible=v&&!dz;dune.visible=v&&!!dz},
  set(S,t){dz=S.desert;u.dz.value=dz;u.t.value=t;u.kB.value=S.kB;const a=S.sweep*Math.PI/180;
   const p=(m,k,on=1)=>{m.material.uniforms.k.value=k;m.visible=k>.004};const intro=t<4;
   L.position.set(intro?Math.sin(a)*11:-12,3.2,intro?Math.cos(a)*11:4);L.lookAt(0,1.4,0);
   p(L,S.kL*3);p(Rr,S.kR*3);p(Tp,S.kT*3);p(Bk,S.kB*1.9);p(L2,S.kL*(intro?0:3.4));p(R2,S.kR*3.4);
   // in the dunes the panels only light the glass, the camera never sees them
   for(const m of[L,Rr,Tp,Bk,L2,R2])m.layers.set(1),(!dz&&!intro)?m.layers.enable(0):0;for(const m of[L,Rr,Tp,Bk,L2,R2])if(dz||intro)m.layers.set(2);
   cubeOnly(dz||intro);pt[0].intensity=S.kL*9;pt[1].intensity=S.kR*9;pt[2].intensity=dz?4.5:0;mu.lit.value=(S.kB+S.kT+.4*(S.kL+S.kR))*1.3+dz*3;flo.material.uniforms.kL.value=intro?0:S.kL;flo.material.uniforms.kR.value=S.kR;flo.visible=!dz;dune.visible=!!dz}};
 function cubeOnly(v){scene.traverse(o=>{if(o.isCubeCamera){o.layers.set(1);if(v)o.layers.enable(2)}})}}
