// Spray, drifting haze, the scent ribbon and studio dust. Every particle's place is a function of time.
import * as T from 'three';
const tex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),d=x.createImageData(128,128);let s=5;const r=()=>(s=s*16807%2147483647)/2147483647,g=[...Array(33*33)].map(r),v=(a,b)=>{const i=a|0,j=b|0,u=a-i,w=b-j,f=k=>k*k*(3-2*k),q=(m,n)=>g[(n&31)*33+(m&31)];return(q(i,j)*(1-f(u))+q(i+1,j)*f(u))*(1-f(w))+(q(i,j+1)*(1-f(u))+q(i+1,j+1)*f(u))*f(w)};
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){const R=Math.hypot(i-64,j-64)/64,n=.5*v(i/16,j/16)+.3*v(i/8+9,j/8)+.2*v(i/4,j/4+5),a=Math.max(0,1-R)**1.5*Math.max(0,n*1.9-.42+.35*(1-R));const k=(j*128+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=Math.min(255,a*255)}x.putImageData(d,0,0);return new T.CanvasTexture(c)})();
const pts=(n,vs,fs,add,u)=>{const g=new T.BufferGeometry(),a=new Float32Array(n*4);let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n*4;i++)a[i]=r();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('s',new T.BufferAttribute(a,4));
 const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:u,vertexShader:`attribute vec4 s;uniform float t,h,dz;uniform vec3 noz,dir;varying float a;varying vec4 q;
 void fin(vec3 p,float z){vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(z*h*projectionMatrix[1][1]*.5/max(-v.z,.2),1000.);}`+vs,fragmentShader:`uniform sampler2D tx;uniform float dz;varying float a;varying vec4 q;`+fs}));m.frustumCulled=false;m.renderOrder=5;return m};
export function mist(scene){
 const u={t:{value:0},h:{value:1920},dz:{value:0},tx:{value:tex},noz:{value:new T.Vector3(.15,2.40,.14)},dir:{value:new T.Vector3(.73,.10,.68).normalize()}};
 const basis=`vec3 sd=normalize(cross(dir,vec3(0.,1.,0.))),up=cross(sd,dir);`;
 // fine droplets
 const drop=pts(11000,`void main(){float b=16.06+s.x*1.25,g=t-b;q=s;a=0.;if(g<0.||t>19.6){gl_Position=vec4(9.);gl_PointSize=0.;return;}`+basis+`float an=s.y*6.283,sp=.17*sqrt(-log(1.-.97*s.z));float L=(1.6+3.6*s.w)*(1.-exp(-g*(2.6-1.4*s.w)));
  vec3 p=noz+dir*L+(sd*cos(an)+up*sin(an))*sp*L*(1.+.25*g)+vec3(sin(g*1.7+s.y*20.),sin(g*1.3+s.z*30.)-.35*g,cos(g*1.5+s.w*20.))*.07*g;a=smoothstep(0.,.05,g)*exp(-g*.8)*(.12+.45*s.w);fin(p,.008+.016*pow(fract(s.z*37.),4.));}`,
  `void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.80,.52)*1.3,(1.-smoothstep(.2,1.,r))*a);}`,1,u);
 // billows
 const puff=pts(170,`void main(){float b=16.08+s.x*1.35,g=t-b;q=s;a=0.;if(g<0.||t>19.6){gl_Position=vec4(9.);gl_PointSize=0.;return;}`+basis+`float an=s.y*6.283;float L=(1.2+4.2*s.w)*(1.-exp(-g*1.25));
  vec3 p=noz+dir*L+(sd*cos(an)+up*sin(an))*.20*sqrt(-log(1.-.95*s.z))*L+vec3(0.,.10*g,0.);a=smoothstep(0.,.25,g)*exp(-g*.42)*.13;fin(p,.18+L*.42+g*.34);}`,
  `void main(){float w=(q.y-.5)*7.;vec2 c=gl_PointCoord-.5;c=mat2(cos(w),sin(w),-sin(w),cos(w))*c+.5;float k=texture2D(tx,c).a;gl_FragColor=vec4(mix(vec3(.95,.62,.34),vec3(1.,.84,.64),q.z)*.9,k*a);}`,0,u);
 // scent ribbon circling the bottle in the dunes
 const rib=pts(13000,`void main(){float g=(t-19.4)*.135+s.x;float cy=fract(g);q=s;float st=floor(s.y*3.);float an=cy*9.4+st*2.094+t*.55;float R=(.98+.55*sin(cy*3.14)+.10*sin(cy*17.+st+t*1.3));vec2 j=vec2(cos(s.z*6.283),sin(s.z*6.283))*pow(s.w,1.8)*(.05+.20*cy);
  vec3 p=vec3(sin(an)*(R+j.x),.12+cy*3.75+j.y+.10*sin(an*1.5+t),cos(an)*(R+j.x));float in_=smoothstep(19.6,21.4,t);a=dz*in_*smoothstep(0.,.10,cy)*(1.-smoothstep(.62,1.,cy))*(.25+.75*pow(1.-s.w,3.));fin(p,.014+.034*pow(s.z,6.));}`,
  `void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(1.,.56,.20),vec3(1.,.82,.52),q.w)*1.25,(1.-smoothstep(.15,1.,r))*a);}`,1,u);
 const veil=pts(150,`void main(){float cy=fract((t-19.4)*.135+s.x);q=s;float st=floor(s.y*3.);float an=cy*9.4+st*2.094+t*.55;float R=(.98+.55*sin(cy*3.14)+.10*sin(cy*17.+st+t*1.3));vec3 p=vec3(sin(an)*R,.12+cy*3.75+.10*sin(an*1.5+t),cos(an)*R);a=dz*smoothstep(19.6,21.4,t)*smoothstep(0.,.14,cy)*(1.-smoothstep(.5,1.,cy))*.15;fin(p,.40+.55*cy);}`,
  `void main(){float w=(q.y-.5)*9.;vec2 c=gl_PointCoord-.5;c=mat2(cos(w),sin(w),-sin(w),cos(w))*c+.5;gl_FragColor=vec4(1.,.76,.47,texture2D(tx,c).a*a);}`,0,u);
 // floating dust, and blowing sand
 const dust=pts(420,`void main(){q=s;vec3 p=vec3((s.x-.5)*9.,s.y*5.-.3,(s.z-.5)*9.);p+=vec3(sin(t*.3+s.w*20.),sin(t*.23+s.x*30.),cos(t*.27+s.y*20.))*.25;if(dz>.5){p.x=fract(s.x+t*.10*(.5+s.w))*14.-7.;p.y=pow(s.y,2.)*4.-.3;p.z=(s.z-.5)*14.;}a=(.12+.4*s.w*s.w)*(.5+.5*sin(t*1.3+s.x*40.))*smoothstep(.6,2.5,t);fin(p,.012+.02*s.w*s.w);}`,
  `void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.78,.5,(1.-smoothstep(.1,1.,r))*a);}`,1,u);
 const all=[puff,drop,veil,rib,dust];scene.add(...all);
 return{show(v){for(const o of all)o.visible=v},set(S,t){u.t.value=t;u.dz.value=S.desert;const p=-.09*S.press;u.noz.value.y=2.49+p}}}
