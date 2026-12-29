import * as THREE from 'three';
import {W,H,clamp,lerp,P,io,sm,lin,out,inn,back,h1,h2,kf,mk,F,icon,rr,ytIcon,pin,txt,atlas,thumbs,yt,G} from './common.js';
let R,cam;const V=new THREE.Vector3();
const ov=mk(W,H),o=ov.getContext('2d');
const Q='الرياض بالليل',RT4=(c,f)=>{c.save();c.translate(4096,0);c.scale(-1,1);f();c.restore()}; // scene A is shot mirrored (right to left), its artwork is pre-flipped
const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return t};
const basic=(map,x={})=>new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,...x});
const quad=(w,h,m,a=1,b=1)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h,a,b),m);
const pj=(x,y,z,m)=>{V.set(x,y,z);if(m)V.applyMatrix4(m);V.project(cam);return[(V.x*.5+.5)*W,(-V.y*.5+.5)*H,V.z<1]};
/* ---------- thumbnail wall: this ad's "map" ---------- */
function wall(nx,ny,cw,ch,gap){
  const g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(cw,ch,4,3));g.instanceCount=nx*ny;
  const off=[],id=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=i-(nx-1)/2,b=j-(ny-1)/2;off.push(a*cw,b*ch);id.push(a===0&&b===3?0:a===0&&b===-1?8:Math.floor(h2(i+3,j+11)*16))}
  g.setAttribute('off',new THREE.InstancedBufferAttribute(new Float32Array(off),2));g.setAttribute('tid',new THREE.InstancedBufferAttribute(new Float32Array(id),1));
  const u={map:{value:tex(atlas)},cell:{value:new THREE.Vector2(cw,ch)},gap:{value:gap},dim:{value:1},red:{value:1},line:{value:.6},fade:{value:1e4},rc:{value:new THREE.Vector2()},r1:{value:-9},r2:{value:-9},c1:{value:new THREE.Vector2()},c2:{value:new THREE.Vector2()},clip:{value:new THREE.Vector3(1e4,1e4,0)},sw:{value:-99},swg:{value:0},warp:{value:0},wt:{value:0},mir:{value:0}};
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:u,
   vertexShader:`attribute vec2 off;attribute float tid;uniform float warp,wt,mir;varying vec2 u,p,l;void main(){l=uv;vec2 c=vec2(mod(tid,4.),floor(tid/4.));u=vec2((c.x+mix(uv.x,1.-uv.x,mir))/4.,1.-(c.y+1.-uv.y)/4.);p=position.xy+off;
     vec3 q=vec3(p,0.);q.x+=warp*(sin(p.y*1.7+wt*9.)*.55+sin(p.y*3.9-wt*13.)*.28);q.y+=warp*sin(p.x*1.9+wt*11.)*.4;q.z+=warp*(sin(p.y*1.1+p.x*.8+wt*8.)*1.1);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
   fragmentShader:`uniform sampler2D map;uniform vec2 cell,rc,c1,c2;uniform vec3 clip;uniform float gap,dim,red,line,fade,r1,r2,sw,swg;varying vec2 u,p,l;
    float rb(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
    void main(){vec3 c=texture2D(map,u).rgb;float g=dot(c,vec3(.32,.5,.18));vec3 duo=mix(vec3(.09,.0,.018),vec3(1.,.16,.27),g)+vec3(1.,.55,.6)*pow(g,3.)*.35;c=mix(c,duo,red);
    float d=rb((l-.5)*cell,cell*.5-gap,.09*cell.y);float w=max(fwidth(d),.004);c=mix(c,vec3(1.,.36,.46)*line,smoothstep(-w,w,d));
    float s=exp(-pow((p.x*.9+p.y*.35-sw)/3.4,2.));c*=dim+swg*s;
    float a1=smoothstep(.75,0.,abs(length(p-c1)-r1))*step(0.,r1),a2=smoothstep(.95,0.,abs(length(p-c2)-r2))*step(0.,r2);
    c+=vec3(1.,.35,.6)*a1*.8*exp(-r1*.1)+vec3(1.,.12,.2)*a2*1.1*exp(-r2*.06);
    float q=rb(p,clip.xy,clip.z);float al=1.-smoothstep(-.02,.02,q);float f=length((p-rc)*vec2(1.,.92));al*=1.-smoothstep(fade*.55,fade,f);gl_FragColor=vec4(c,al);}`});
  const M=new THREE.Mesh(g,m);M.frustumCulled=false;return M}
/* ---------- scene A : search ---------- */
const A={};
function initA(){A.s=new THREE.Scene();A.s.background=new THREE.Color(0x040001);A.w=wall(19,15,5,2.82,.1);A.w.position.z=-2.6;A.w.renderOrder=-5;A.w.material.uniforms.mir.value=1;A.s.add(A.w);
  A.g=new THREE.Group();A.s.add(A.g);
  A.bc=mk(4096,560);A.bt=tex(A.bc);A.bar=quad(26,26*560/4096,basic(A.bt));A.bar.position.set(9,0,0);A.g.add(A.bar);
  A.rc=mk(4096,700);A.rt=tex(A.rc);A.res=quad(26,26*700/4096,basic(A.rt));A.g.add(A.res);
  A.r2=mk(4096,700);const c=A.r2.getContext('2d');c.fillStyle='#231f21';rr(c,20,20,4056,660,70);c.fill();RT4(c,()=>{txt(c,'موسم الرياض 2026',3086,250,190,500,'#fff','right');rr(c,3186,90,800,480,50);c.clip();c.drawImage(thumbs[7],3186,90,800,480)});
  A.res2=quad(26,26*700/4096,basic(tex(A.r2)));A.g.add(A.res2);A.res2.renderOrder=1;A.res.renderOrder=2;A.bar.renderOrder=3}
function resCard(tap){const c=A.rc.getContext('2d');c.clearRect(0,0,4096,700);c.save();rr(c,20,20,4056,660,70);c.clip();c.fillStyle='#252123';c.fillRect(0,0,4096,700);
  if(tap>0){c.fillStyle=`rgba(255,255,255,.17)`;c.beginPath();c.arc(1600,360,60+tap*3200,0,7);c.fill()}
  c.restore();RT4(c,()=>{txt(c,Q,3086,250,190,500,'#fff','right');txt(c,'بوليفارد سيتي  ·  2.1 مليون مشاهدة',3086,460,138,400,'#b9adb1','right');rr(c,3186,90,800,480,50);c.clip();c.drawImage(thumbs[0],3186,90,800,480)});A.rt.needsUpdate=true}
function bar(n){const c=A.bc.getContext('2d');c.clearRect(0,0,4096,560);
  c.shadowColor='#ff3b5f';c.shadowBlur=30;c.fillStyle='#1b1819';rr(c,40,40,4016,480,240);c.fill();c.lineWidth=13;c.strokeStyle='#ffb0be';c.stroke();c.shadowBlur=0;
  RT4(c,()=>ytIcon(c,3726,280,360));let x=660;const f=Math.floor(n);
  if(f<=0){RT4(c,()=>txt(c,'ابحث في YouTube',3384,286,226,400,'#aaa2a5','right'))}else{const s=Q.slice(0,f);RT4(c,()=>txt(c,s,4096-x,280,240,500,'#fff','right'));c.font=F(240,500);x+=c.measureText(s).width+26}
  c.fillStyle='#ff6f88';c.shadowColor='#ff2d55';c.shadowBlur=24;rr(c,x,128,19,304,9);c.fill();c.shadowBlur=0;
  icon(c,'mic',3060,280,230);A.bt.needsUpdate=true;return 9-13+(x/4096)*26}
const TY0=10.86,TY1=12.05;
function drawA(T){cam.fov=42;cam.updateProjectionMatrix();
  const n=T<TY0?0:Math.min(Q.length,1+(T-TY0)/(TY1-TY0)*(Q.length-1));const cx=bar(n);
  const f=P(T,10.95,12.1),d=io(P(T,12.18,12.68)),z=P(T,12.9,13.02);
  const cc=lerp(1.4,cx-2.1,sm(f));
  A.g.rotation.set(0,0,lerp(.125,.02,sm(P(T,10.4,12.2)))*(1-d)-.02*d);
  const px=lerp(cc,1.6,d),dist=lerp(12.4,8.9,sm(P(T,10.35,11.9)))+d*2.2-inn(z)*6;
  cam.up.set(0,1,0);cam.position.set(px-lerp(3.4,.6,f)*(1-d),lerp(-1.1,-2.3,d),dist);cam.lookAt(px+lerp(.8,.2,f)*(1-d),lerp(.15,-2.35,d),0);
  const ta=out(P(T,12.68,12.95));resCard(ta);
  A.res.material.opacity=1;A.res.position.set(9,lerp(-9,-4.15,out(P(T,12.14,12.62))),0);A.res2.position.set(9,lerp(-16,-8.75,out(P(T,12.5,13))),0);
  const u=A.w.material.uniforms;u.dim.value=.26;u.line.value=.62;u.red.value=1;u.warp.value=0;
  // light passes: opening sweep, one under the typing, one on the way down
  if(T<11){u.sw.value=lerp(-6,16,P(T,10.3,10.85));u.swg.value=1.5*(1-P(T,10.6,10.85))}else if(T<12.15){u.sw.value=lerp(12,-12,P(T,11.05,11.75));u.swg.value=1.35}else{u.sw.value=lerp(-6,9,P(T,12.2,12.75));u.swg.value=1.5*(1-P(T,12.5,12.75))}
  A.w.position.x=px*.3;R.render(A.s,cam);o.clearRect(0,0,W,H)}
/* ---------- scene B : phone, then through its screen onto the endless wall ---------- */
const B={};
function rshape(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,1.5*Math.PI);return s}
function bg(){const c=mk(960,540),g=c.getContext('2d'),r=g.createRadialGradient(500,330,10,480,280,560);r.addColorStop(0,'#a30825');r.addColorStop(.35,'#5e0415');r.addColorStop(.75,'#1b0106');r.addColorStop(1,'#030001');g.fillStyle=r;g.fillRect(0,0,960,540);return c}
let BG;const SW=760,SH=1640,DOT=[.35,-1.75],PIN=[-.35,4.45];
const RT=[[.35,-1.75],[.35,3.75],[-.35,3.75],[-.35,4.45]];
function initB(){BG=bg();B.s=new THREE.Scene();B.s.background=new THREE.Color(0);B.bgq=quad(1,1,basic(tex(BG),{depthTest:false}));B.bgq.renderOrder=-9;B.s.add(B.bgq);
  B.g=new THREE.Group();B.s.add(B.g);
  B.body=new THREE.Mesh(new THREE.ExtrudeGeometry(rshape(7.86,16.66,1.1),{depth:.5,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:4,curveSegments:16}),new THREE.MeshStandardMaterial({color:0x1a0a0e,metalness:.75,roughness:.3}));B.body.position.z=-.66;B.g.add(B.body);
  const l=new THREE.DirectionalLight(0xffb0bd,6);l.position.set(-8,8,6);const l2=new THREE.DirectionalLight(0xff2244,7);l2.position.set(9,-3,4);B.s.add(l,l2,new THREE.AmbientLight(0xff8899,.6));
  const rim=rshape(8.02,16.82,1.2);rim.holes.push(rshape(7.74,16.54,1.06));B.rim=new THREE.Mesh(new THREE.ShapeGeometry(rim,16),new THREE.MeshBasicMaterial({color:0xffa3b4,transparent:true,opacity:.85,depthTest:false,depthWrite:false}));B.rim.position.z=.005;B.g.add(B.rim);
  B.w=wall(41,49,2.5,1.46,.035);B.w.position.z=.01;B.g.add(B.w);
  B.c=mk(SW,SH);B.t=tex(B.c);B.scr=quad(7.6,16.4,basic(B.t));B.scr.position.z=.02;B.g.add(B.scr)}
function pill(c,x,y,w,h,col,ic,s,fg='#fff'){c.fillStyle=col;rr(c,x,y,w,h,h/2);c.fill();if(ic)icon(c,ic,x+w-h*.5,y+h/2,h*.52,fg);txt(c,s,x+w-(ic?h*.84:h*.4),y+h/2,h*.4,500,fg,'right')}
function phoneUI(T){const c=B.c.getContext('2d');c.save();c.clearRect(0,0,SW,SH);rr(c,0,0,SW,SH,100);c.clip();
  c.fillStyle='#120a0ce6';c.fillRect(0,0,SW,158);txt(c,'9:41',698,38,28,500,'#fff','right');c.fillStyle='#000';c.beginPath();c.arc(SW/2,38,14,0,7);c.fill();pill(c,24,74,712,68,'#2f272a',null,'');c.save();c.translate(696,108);c.scale(-1,1);icon(c,'arrow-back',0,0,38);c.restore();txt(c,Q,656,108,31,400,'#fff','right');icon(c,'mic',112,108,36);icon(c,'close',62,108,36);
  const up=out(P(T,13.32,13.85)),dn=io(P(T,14.5,14.78));let y=lerp(SH+20,1115,up);y=lerp(y,1428,dn);
  ytIcon(c,700,y-40,56);c.shadowColor='#000';c.shadowBlur=6;txt(c,'YouTube',662,y-38,30,700,'#fff','right');c.shadowBlur=0;
  c.fillStyle='#151011';rr(c,0,y,SW,760,46);c.fill();c.fillStyle='#8a7d81';rr(c,335,y+14,90,7,4);c.fill();
  c.globalAlpha=1-dn;txt(c,Q,724,y+80,48,500,'#fff','right');['bookmark','share','close'].forEach((k,i)=>{c.fillStyle='#2b2427';c.beginPath();c.arc(200-i*72,y+80,30,0,7);c.fill();icon(c,k,200-i*72,y+80,32)});
  txt(c,'فيديو سفر  ·  9 دقائق',724,y+142,30,400,'#b5a8ac','right');txt(c,'يُعرض الآن',724,y+188,30,500,'#ff6b85','right');
  const bx=556,by=y+232,pr=P(T,14.18,14.3),sh=io(P(T,14.36,14.46));
  if(T<14.46){const w=lerp(168,78,sh);c.fillStyle=pr>0?`rgb(255,${lerp(0,190,pr)|0},${lerp(51,204,pr)|0})`:'#ff0033';rr(c,bx+(168-w)/2,by,w,78,39);c.fill();c.globalAlpha=(1-dn)*(1-sh);icon(c,'play-arrow',bx+126,by+39,46);txt(c,'تشغيل',bx+100,by+39,31,500,'#fff','right');c.globalAlpha=1-dn}
  pill(c,328,by,212,78,'#3b2a2f','notifications','نبّهني');pill(c,132,by,180,78,'#3b2a2f','bookmark','حفظ');pill(c,-84,by,200,78,'#3b2a2f','share','مشاركة');
  c.globalAlpha=dn;txt(c,'9 دقائق',720,y+78,56,500,'#ff6b85','right');icon(c,'local-fire-department',690-c.measureText('9 دقائق').width,y+80,42,'#ff6b85');txt(c,'2.1 مليون يشاهدون  ·  11:59 م',720,y+146,31,400,'#d5c8cc','right');c.fillStyle='#ff0033';rr(c,34,y+56,160,92,46);c.fill();txt(c,'إيقاف',114,y+101,36,500,'#fff','center');c.globalAlpha=1;
  c.restore();B.t.needsUpdate=true;return y}
const loc=(px,py)=>[(px/SW-.5)*7.6,(.5-py/SH)*16.4];
function chip(c,x,y,s,label){c.save();c.translate(x,y);c.scale(s,s);c.shadowColor='#ff0033';c.shadowBlur=26;c.fillStyle='#e0002d';c.strokeStyle='#ffd3db';c.lineWidth=4;rr(c,14,-36,154,66,14);c.fill();c.shadowBlur=0;c.stroke();c.beginPath();c.moveTo(18,10);c.lineTo(-6,40);c.lineTo(46,28);c.fill();txt(c,label,91,-4,35,700,'#fff','center');c.restore()}
export function head(c,x,y,r,ang,a=1){c.save();c.translate(x,y);c.globalAlpha*=a;c.shadowColor='#ff1f45';c.shadowBlur=r*1.5;c.fillStyle='#ff0033';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.shadowBlur=0;c.lineWidth=r*.14;c.strokeStyle='#fff';c.stroke();c.rotate(ang);c.fillStyle='#fff';c.strokeStyle='#fff';c.lineJoin='round';c.lineWidth=r*.12;c.beginPath();c.moveTo(-r*.27,-r*.4);c.lineTo(r*.45,0);c.lineTo(-r*.27,r*.4);c.closePath();c.fill();c.stroke();c.restore()}
function drawB(T){cam.fov=42;cam.updateProjectionMatrix();const sheetY=phoneUI(T);
  const wp=T<13.42?Math.pow(1-P(T,13,13.42),1.6):0;
  // the slow drift sits between the fast moves: arrive, float, push into the sheet, square up, lean away
  const z=kf(T,[[13,5.2,lin],[13.13,8.5,lin],[13.3,17,sm],[13.55,21.8,out],[13.82,21.2,sm],[14.12,14.6],[14.42,13.6,lin],[14.78,18.2],[15.2,20.6,sm],[15.42,20.8,sm],[15.86,17.2,sm],[16.2,16.2,lin],[16.42,3.2,inn]]);
  const y=kf(T,[[13,3.5,lin],[13.3,2.4,sm],[13.55,.5,out],[13.82,.8,sm],[14.12,4.3],[14.42,4.6,lin],[14.78,1.9],[15.2,.2,sm],[15.42,.2,sm],[15.86,-1.8,sm],[16.42,-1.6,lin]]);
  const rot=kf(T,[[13,[-.75,.25,.02],lin],[13.3,[-.62,.40,.10],sm],[13.6,[-.44,.42,.13],out],[13.82,[-.40,.40,.12],sm],[14.12,[-.26,.27,.08]],[14.42,[-.20,.22,.06],lin],[14.78,[-.02,.03,.01]],[15.18,[0,0,0],sm],[15.4,[-.12,.06,.03],sm],[15.86,[-.78,.05,.16],sm],[16.2,[-.86,.0,.13],lin],[16.42,[-.6,0,.02],inn]]);
  B.g.rotation.set(...rot);B.g.position.set(Math.sin(T*1.3)*.1,y,0);
  cam.position.set(0,0,z);cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.updateMatrixWorld();
  // leaving the phone
  const ex=inn(P(T,15.4,15.92));const cw=3.8+ex*42,chh=8.2+ex*34;B.body.scale.set(1+ex*9,1+ex*4,1);B.body.visible=wp<.12&&ex<.95;B.rim.visible=B.body.visible;B.rim.scale.copy(B.body.scale);B.rim.material.opacity=.8*(1-P(wp,.02,.12));
  const uiA=1-P(T,15.28,15.5);B.scr.material.opacity=uiA*(1-P(wp,.02,.5)*.75);B.scr.visible=uiA>0;
  const w=B.w.material.uniforms;w.warp.value=wp*.62;w.wt.value=T;w.clip.value.set(cw,chh,1.0*(1-ex));w.fade.value=lerp(60,17.5,sm(P(T,15.45,15.95)));w.rc.value.set(.2,1.6);
  w.dim.value=lerp(.92,.74,P(T,15.4,15.9));w.red.value=lerp(.9,.62,P(T,15.3,15.9));w.line.value=.72;w.sw.value=lerp(-14,16,P(T,13,13.5));w.swg.value=.9*(1-P(T,13.3,13.6));
  w.c1.value.set(...DOT);w.r1.value=T>14.68&&T<15.7?(T-14.68)*8.2:-9;w.c2.value.set(...PIN);w.r2.value=T>15.52?(T-15.52)*10.5:-9;
  const bh=2*Math.tan(21*Math.PI/180)*(z+20);B.bgq.position.set(0,0,-20);B.bgq.scale.set(bh*W/H*1.08,bh*1.08,1);B.bgq.material.opacity=(1-P(T,15.5,15.9))*P(T,13,13.3);
  R.render(B.s,cam);o.clearRect(0,0,W,H);B.g.updateMatrixWorld();const M=B.g.matrixWorld,q=(a,b)=>pj(a,b,.05,M);
  const u=(()=>{const a=q(0,0),b=q(0,1);return Math.hypot(a[0]-b[0],a[1]-b[1])})();
  const [sx,sy]=q(...loc(0,sheetY)),hide=T<15.3; // markers stay under the sheet
  o.save();if(hide){const a=q(-9,loc(0,sheetY)[1]),b=q(9,loc(0,sheetY)[1]),c=q(-9,30),d=q(9,30);o.beginPath();o.moveTo(a[0],a[1]);o.lineTo(b[0],b[1]);o.lineTo(d[0],d[1]);o.lineTo(c[0],c[1]);o.clip()}
  const dA=P(T,13.25,13.45),d0=q(...DOT);
  // route
  const L=io(P(T,14.98,15.36));if(L>0){let len=0;const seg=RT.slice(1).map((p,i)=>{const l=Math.hypot(p[0]-RT[i][0],p[1]-RT[i][1]);len+=l;return l});let k=L*len;const dash=T>15.8;o.lineCap='round';o.lineJoin='round';
    const path=()=>{o.beginPath();o.moveTo(d0[0],d0[1]);let r=k;for(let i=0;i<seg.length&&r>0;i++){const v=Math.min(1,r/seg[i]),e=q(lerp(RT[i][0],RT[i+1][0],v),lerp(RT[i][1],RT[i+1][1],v));o.lineTo(e[0],e[1]);r-=seg[i]}};
    o.shadowColor='#ff0033';o.shadowBlur=18;o.strokeStyle='#ffd0d8';o.lineWidth=u*.30;path();o.stroke();o.shadowBlur=0;o.strokeStyle='#ff0033';o.lineWidth=u*.2;path();o.stroke();if(dash){o.setLineDash([2,u*.42]);o.strokeStyle='#fff';o.lineWidth=u*.12;path();o.stroke();o.setLineDash([])}}
  // current position: scrubber dot, becomes the play head
  if(dA>0){const m=io(P(T,15.6,15.85));o.globalAlpha=dA;const g=o.createRadialGradient(d0[0],d0[1],2,d0[0],d0[1],u*1.15);g.addColorStop(0,'rgba(255,60,95,.75)');g.addColorStop(1,'rgba(255,0,50,0)');o.fillStyle=g;o.beginPath();o.arc(d0[0],d0[1],u*1.15,0,7);o.fill();
    if(m<1){o.globalAlpha=dA*(1-m);o.fillStyle='#ff0033';o.strokeStyle='#fff';o.lineWidth=u*.1;o.beginPath();o.arc(d0[0],d0[1],u*.27,0,7);o.fill();o.stroke();o.globalAlpha=dA}
    if(m>0){const e=q(DOT[0],DOT[1]+1);head(o,d0[0],d0[1],u*.62*back(m),Math.atan2(e[1]-d0[1],e[0]-d0[0]))}}
  o.globalAlpha=1;
  // the ball that leaves the Play button
  if(T>=14.46&&T<14.74){const a=q(...loc(640,1115+271)),v=sm(P(T,14.46,14.72));o.save();o.beginPath();o.rect(0,0,W,H);o.fillStyle='#ff2d55';o.restore();B.ball=[lerp(a[0],d0[0],v)-Math.sin(v*3.14)*60,lerp(a[1],d0[1],v),u*lerp(.4,.3,v)]}else B.ball=null;
  const pA=P(T,13.36,13.72);if(pA>0){const a=q(...PIN);pin(o,a[0],a[1]-(1-back(pA))*420,u*.52)}
  const cA=P(T,15.12,15.34);if(cA>0){const a=q(.35,1.9);chip(o,a[0],a[1],back(cA)*u/62,'9 دقائق')}
  o.restore();
  if(B.ball){o.fillStyle='#ff2d55';o.shadowColor='#ff0033';o.shadowBlur=30;o.beginPath();o.arc(...B.ball,0,7);o.fill();o.shadowBlur=0}}
/* ---------- scene D : video city ---------- */
const D={};const AX=15,SZ=9,ZT=-108,DX=-15;
const U={wR:{value:-50},wC:{value:new THREE.Vector2(DX,ZT)},cp:{value:new THREE.Vector3()},time:{value:0},hd:{value:0},map:{value:null},lift:{value:0},flash:{value:0}};
const WAVE=`uniform float wR,lift,flash;uniform vec2 wC;uniform vec3 cp;
vec3 ramp(float x){vec3 a=vec3(1.,.70,.10),b=vec3(1.,.36,.12),c=vec3(1.,.10,.38),d=vec3(.80,.16,1.),e=vec3(.22,.38,1.);x=clamp(x,0.,1.)*4.;return x<1.?mix(a,b,x):x<2.?mix(b,c,x-1.):x<3.?mix(c,d,x-2.):mix(d,e,x-3.);}
vec3 fin(vec3 c,vec3 w){float f=smoothstep(26.,mix(70.,185.,lift),length(w-cp));c=mix(c,mix(vec3(.20,.03,.12),vec3(.07,.008,.04),lift),f);
 float d=wR-length(w.xz-wC);float a=smoothstep(0.,5.,d)*(1.-smoothstep(34.,62.,d));vec3 k=ramp(1.-d/46.);c=mix(c,k*(.42+1.15*dot(c,vec3(.6))),a*.9);c+=vec3(1.,.8,.86)*flash*exp(-length(w.xz-wC)*.09);return c;}`;
function initD(){const s=D.s=new THREE.Scene();s.background=new THREE.Color(0x1c0512);U.map.value=tex(atlas);
  const M=[],roofs=[],scr=[];let n=0;
  for(let a=-9;a<=7;a++)for(let b=-4;b<=22;b++){const x0=a*AX+2.0,x1=(a+1)*AX-2.0,z0=-b*SZ-1.25,z1=-(b+1)*SZ+1.25;const nx=h2(a,b)>.5?3:2,nz=h2(a+40,b)>.62?2:1;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){n++;const w=(x1-x0)/nx,d=(z0-z1)/nz,cx=x0+w*(i+.5),cz=z0-d*(j+.5),dd=Math.hypot(cx-DX,cz-ZT);
      const near=Math.abs(cx)<8;let h=3+Math.pow(h2(n,3),1.8)*15;if(near)h=5+h2(n,3)*7;if(dd<16)h=4+h2(n,3)*6;
      const bw=w-.3-h2(n,5)*.5,bd=d-.25-h2(n,6)*.4,k=h2(n,7);M.push([cx,h,cz,bw,bd,k]);
      if(h>9&&h2(n,10)>.45)M.push([cx,h+1.5,cz,bw*.55,bd*.55,k]);else if(h2(n,8)>.52||dd<20)roofs.push([cx,h+.07,cz,Math.min(bw*.86,bd*.86*1.78),Math.floor(h2(n,9)*16)]);
      if(dd<30&&dd>3){for(const [ux,uz,fw,hd,yaw] of [[1,0,bd,bw,Math.PI/2],[-1,0,bd,bw,-Math.PI/2],[0,1,bw,bd,0],[0,-1,bw,bd,Math.PI]]){const t=((DX-cx)*ux+(ZT-cz)*uz)/dd;if(t>.35&&h2(n,ux*3+uz*7+20)>.12){const sw=Math.min(fw*.9,(h-1.4)*1.6);scr.push([cx+ux*(hd/2+.06),Math.max(sw*.32+.8,h*.6),cz+uz*(hd/2+.06),sw,Math.floor(h2(n,ux+uz*2+31)*16),yaw])}}}}}
  const g=new THREE.BoxGeometry(1,1,1);g.translate(0,-.5,0);const ig=new THREE.InstancedBufferGeometry().copy(g);ig.instanceCount=M.length;
  ig.setAttribute('ip',new THREE.InstancedBufferAttribute(new Float32Array(M.flatMap(m=>[m[0],m[1],m[2]])),3));ig.setAttribute('is',new THREE.InstancedBufferAttribute(new Float32Array(M.flatMap(m=>[m[3],m[4],m[5]])),3));
  const bm=new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec3 ip,is;varying vec3 w,n;varying float k;varying vec2 ed;void main(){n=normal;k=is.z;ed=vec2((.5-abs(position.x))*is.x,(.5-abs(position.z))*is.y);w=vec3(position.x*is.x+ip.x,ip.y+position.y*ip.y,position.z*is.y+ip.z);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:WAVE+`varying vec3 w,n;varying float k;varying vec2 ed;float hh(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
   void main(){vec3 b=mix(vec3(.40,.075,.15),vec3(.66,.11,.19),k);b=mix(b,vec3(.30,.13,.36),step(.70,k));b=mix(b,vec3(.80,.24,.26),step(.90,k));float l=n.y>.5?1.12:(abs(n.x)>.5?(n.x>0.?.74:.34):.52);float ao=mix(.34,1.,smoothstep(0.,7.,w.y));vec3 c=b*l*ao;
   if(n.y<.5){float a=abs(n.x)>.5?w.z:w.x;vec2 q=vec2(a*2.6,w.y*1.8),i=floor(q),f=fract(q);float on=step(.86,hh(i+floor(k*91.)))*step(.25,f.x)*step(f.x,.75)*step(.3,f.y)*step(f.y,.7);c+=mix(vec3(1.,.62,.38),vec3(1.,.35,.5),hh(i+3.))*on*.34;c+=vec3(1.,.08,.2)*.6*exp(-w.y*.45)*smoothstep(3.4,2.,abs(w.x))*step(${ZT}.,w.z);}
   else{float e=min(ed.x,ed.y);c+=vec3(1.,.42,.50)*(smoothstep(.12,.05,e)*.40);c*=mix(.9,1.,smoothstep(.12,.3,e));}
   gl_FragColor=vec4(fin(c,w),1.);}`});
  const bl=new THREE.Mesh(ig,bm);bl.frustumCulled=false;s.add(bl);
  const rg=new THREE.PlaneGeometry(1,.5625);const tm=(arr,rf)=>{const q=new THREE.InstancedBufferGeometry().copy(rg);q.instanceCount=arr.length;q.setAttribute('ip',new THREE.InstancedBufferAttribute(new Float32Array(arr.flatMap(r=>[r[0],r[1],r[2]])),3));q.setAttribute('is',new THREE.InstancedBufferAttribute(new Float32Array(arr.flatMap(r=>[r[3],r[4],r[5]||0])),3));
    const m=new THREE.ShaderMaterial({uniforms:U,side:2,vertexShader:`attribute vec3 ip,is;varying vec2 u;varying vec3 w;void main(){vec2 c=vec2(mod(is.y,4.),floor(is.y/4.));u=vec2((c.x+uv.x)/4.,1.-(c.y+1.-uv.y)/4.);vec3 p=position*is.x;${rf?'p=vec3(p.x,0.,-p.y);':'p=vec3(p.x*cos(is.z),p.y,-p.x*sin(is.z));'}w=p+ip;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
     fragmentShader:`uniform sampler2D map;`+WAVE+`varying vec2 u;varying vec3 w;void main(){vec3 c=texture2D(map,u).rgb;${rf?'c=mix(c,vec3(1.,.28,.42)*dot(c,vec3(.42)),.42)*.86;':'c*=1.25;'}gl_FragColor=vec4(fin(c,w),1.);}`});const z=new THREE.Mesh(q,m);z.frustumCulled=false;s.add(z)};
  tm(roofs,true);tm(scr,false);
  const gm=new THREE.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:WAVE+`varying vec3 w;void main(){float dx=abs(mod(w.x+7.5,15.)-7.5),dz=abs(mod(w.z+4.5,9.)-4.5);bool av=dx<1.7,st=dz<1.05;vec3 c=vec3(.24,.07,.15);
   if(av||st){c=vec3(.15,.04,.09);if(av&&!st){c+=vec3(.5,.35,.4)*step(abs(dx-1.58),.05);c+=vec3(.6,.4,.45)*step(abs(dx-.85),.035)*step(.5,fract(w.z*.5));}if(st&&!av){c+=vec3(.45,.3,.35)*step(abs(dz-.96),.04);}if(st&&av)c+=vec3(.55,.4,.45)*step(.5,fract(w.x*2.2))*step(abs(dz-.9),.14);}
   gl_FragColor=vec4(fin(c,w),1.);}`});const gr=quad(460,460,gm);gr.rotation.x=-Math.PI/2;gr.position.set(0,0,-80);s.add(gr);
  D.cars=[];const NC=760;for(let i=0;i<NC;i++){const v=h1(i)>.42,k=v?(Math.floor(h1(i+1)*14)-8)*AX:0,z=v?0:-(Math.floor(h1(i+2)*24)-3)*SZ,dir=h1(i+5)>.5?1:-1;D.cars.push([v,k+(v?dir*(.55+.62*(h1(i+6)>.5)):0),z+(v?0:-dir*.5),dir,h1(i+7)*240,7+h1(i+8)*8])}
  D.im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial(),NC);D.im.frustumCulled=false;D.cars.forEach((c,i)=>D.im.setColorAt(i,new THREE.Color(...(c[3]>0?[1,.14,.22]:[1,.88,.80]))));s.add(D.im);
  const pts=[];const r=2.4;for(let z=30;z>ZT+r;z-=.5)pts.push([0,z]);for(let i=0;i<=16;i++){const a=i/16*Math.PI/2;pts.push([-r+Math.cos(a)*r,ZT+r-Math.sin(a)*r])}for(let x=-r-.5;x>DX+.4;x-=.5)pts.push([x,ZT]);
  D.pts=pts;D.len=[0];for(let i=1;i<pts.length;i++)D.len.push(D.len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));D.L=D.len.at(-1);
  const rib=(hw,y,mat)=>{const p=[],q=[],ix=[];pts.forEach((a,i)=>{const b=pts[Math.min(i+1,pts.length-1)],e=pts[Math.max(i-1,0)];const dx=b[0]-e[0],dz=b[1]-e[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;for(const k of [-1,1]){p.push(a[0]+nx*hw*k,y,a[1]+nz*hw*k);q.push(D.len[i],k)}if(i){const j=i*2;ix.push(j-2,j-1,j,j,j-1,j+1)}});const Ge=new THREE.BufferGeometry();Ge.setAttribute('position',new THREE.Float32BufferAttribute(p,3));Ge.setAttribute('uv',new THREE.Float32BufferAttribute(q,2));Ge.setIndex(ix);const m=new THREE.Mesh(Ge,mat);m.frustumCulled=false;s.add(m)};
  const vs=`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  rib(2.3,.08,new THREE.ShaderMaterial({uniforms:U,side:2,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:vs,fragmentShader:`uniform float hd;varying vec2 u;void main(){float a=pow(1.-abs(u.y),1.8);gl_FragColor=vec4(mix(vec3(1.,.18,.30),vec3(1.,.0,.16),step(u.x,hd))*a*.95,1.);}`}));
  rib(.66,.12,new THREE.ShaderMaterial({uniforms:U,side:2,vertexShader:vs,fragmentShader:`uniform float hd,time;varying vec2 u;void main(){float e=smoothstep(1.,.8,abs(u.y));float p=fract((u.x-time*30.)/18.);vec3 a=mix(vec3(1.,.80,.84),vec3(1.,.07,.24),e);a=mix(a,vec3(1.,.93,.95),max(smoothstep(.55,1.,p)*.75*e,smoothstep(.30,.16,abs(u.y))));vec3 b=mix(vec3(.95,.5,.58),vec3(.70,.0,.13),e);gl_FragColor=vec4(mix(a,b,step(u.x,hd)),1.);}`}));
  const sh=new THREE.Shape();sh.moveTo(-3.2,0);sh.quadraticCurveTo(-3.9,14,-2.7,27);sh.quadraticCurveTo(0,13,2.7,27);sh.quadraticCurveTo(3.9,14,3.2,0);
  const lm=new THREE.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 w,n;void main(){n=normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:WAVE+`varying vec3 w,n;void main(){vec3 c=mix(vec3(.45,.14,.38),vec3(1.,.62,.72),clamp(w.y/27.,0.,1.))*(n.z>.5?1.:.6);c+=.25*step(.86,fract(w.y*.9));gl_FragColor=vec4(fin(c,w),1.);}`});
  const tg=new THREE.Group();tg.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:2.2,bevelEnabled:false,curveSegments:24}),lm));const br=new THREE.Mesh(new THREE.BoxGeometry(5.6,.8,2.2),lm);br.position.set(0,26.6,1.1);tg.add(br);tg.position.set(-37.5,0,ZT-15);s.add(tg);
  D.dust=[...Array(220)].map((_,i)=>[(h1(i)-.5)*90,2+h1(i+300)*22,30-h1(i+600)*180])}
function at(s){s=clamp(s,0,D.L-.01);let i=1;while(D.len[i]<s)i++;const u=(s-D.len[i-1])/(D.len[i]-D.len[i-1]),a=D.pts[i-1],b=D.pts[i];return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]}
const S1=30-ZT-2.4;
const sAt=T=>T<19.7?lerp(S1-9-78,S1-9,P(T,16.3,19.7)):T<20.24?lerp(S1-9,S1-1.2,lin(P(T,19.7,20.24))):T<20.6?lerp(S1-1.2,S1+4,P(T,20.24,20.6)):lerp(S1+4,D.L-1,out(P(T,20.6,22.1)));
const POI=[['music-note',5.2,9,-14,'راديو هادي','#ff7a1a'],['restaurant',-5.5,10,-30,'مطبخ الكبسة','#f0357d'],['sports-soccer',5.5,10,-46,'يوم المباراة','#20b26b'],['stadia-controller',-6,10,-64,'قيمرز العرب','#8a4dff'],['movie',6,10,-86,'نادي الأفلام','#ff3355'],
 ['mic',-27,8,-100,'استوديو بودكاست','#ff3355'],['stadia-controller',-5,7,-98,'قيمرز العرب','#8a4dff'],['music-note',-24,7,-114,'راديو هادي','#ff7a1a'],['restaurant',-6,7,-113,'مطبخ الكبسة','#f0357d'],['movie',-14,7,-121,'نادي الأفلام','#ff3355'],['sports-soccer',-32,8,-108,'يوم المباراة','#20b26b'],['rocket-launch',3,8,-106,'يوميات الفضاء','#2a8cff']];
function word(c,s,x,y,t0,T,px,t1,dir){const u=P(T,t0,t0+.36);if(u<=0)return;const q=P(T,t1,t1+.24);if(q>=1)return;c.save();c.globalAlpha=sm(P(T,t0,t0+.2))*(1-q);const b=(1-out(u))*12+q*8;if(b>.6)c.filter=`blur(${b}px)`;c.shadowColor='#000a';c.shadowBlur=28;txt(c,s,x-(1-out(u))*70-inn(q)*dir,y+(1-back(u))*46,px,500);c.restore()}
function words(c,arr,y,T,px,t1,dir=0){c.font=F(px,500);const sp=px*.25,w=arr.map(a=>c.measureText(a[0]).width);let x=W/2+(w.reduce((a,b)=>a+b)+sp*(arr.length-1))/2;arr.forEach((a,i)=>{word(c,a[0],x-w[i],y,a[1],T,px,t1,dir);x-=w[i]+sp})}
function hud(c,T){const inU=back(P(T,16.88,17.2)),ou=inn(P(T,23.55,23.78));
  if(T>16.88&&ou<1){c.save();const st=T<20.9?0:T<22.55?1:2;const t0=st===1?20.9:22.55,fl=st?P(T,t0-.08,t0+.12):1;
  c.translate(W/2,158-(1-inU)*330-ou*380);const sc=st?1+.05*Math.sin(P(T,t0,t0+.3)*Math.PI):1;c.scale(sc,sc);c.shadowColor='#0009';c.shadowBlur=34;c.fillStyle=G(c,0,-80,0,80,'#f20030','#c20026');rr(c,-370,-84,740,168,30);c.fill();c.shadowBlur=0;
  c.globalAlpha=sm(fl);
  if(st===0){c.save();c.translate(300,-18);c.scale(-1,1);icon(c,'skip-next',0,0,88);c.restore();const d=T<17.5?'0:45':T<18.1?'0:30':T<18.7?'0:20':T<19.3?'0:12':T<19.9?'0:08':T<20.25?'0:03':'الآن';txt(c,d,300,48,33,500,'#fff','center');txt(c,'بوليفارد سيتي',222,-4,76,500,'#fff','right');
    c.fillStyle='#96001d';if(T<18.95){rr(c,144,92,226,66,18);c.fill();txt(c,'التالي',342,123,36,500,'#fff','right');icon(c,'notifications',184,125,40)}else{rr(c,-100,92,470,60,18);c.fill();const pr=P(T,18.95,20.3);for(let i=0;i<4;i++){c.fillStyle='#ffffff4d';rr(c,248-i*108,117,96,10,5);c.fill();const q=clamp(pr*4-i);if(q>0){c.fillStyle='#fff';rr(c,344-i*108-96*q,117,96*q,10,5);c.fill()}}}}
  if(st===1){icon(c,'play-arrow',286,0,122);txt(c,Q,212,-4,76,500,'#fff','right')}
  if(st===2){icon(c,'notifications-active',286,0,106);txt(c,'تم الاشتراك',212,-24,64,500,'#fff','right');txt(c,'كل التنبيهات مفعّلة',210,42,36,400,'#ffd3db','right')}
  c.restore()}
  const side=out(P(T,17.15,17.5))*(1-inn(P(T,22.3,22.55)));c.save();c.translate((1-side)*150,0);['thumb-up','share','notifications','more-vert'].forEach((k,i)=>{c.fillStyle='#150b0ed9';c.beginPath();c.arc(1842,400+i*116,46,0,7);c.fill();icon(c,k,1842,400+i*116,50,k==='notifications'?'#ffcf3f':k==='thumb-up'?'#ff4d6d':'#fff')});c.restore();
  const bl=out(P(T,16.95,17.3)),b2=io(P(T,18.02,18.35)),b3=inn(P(T,21.1,21.35));c.save();c.translate(0,(1-bl)*360+b2*150+b3*300);
  c.fillStyle='#fff';rr(c,44,716,116,112,20);c.fill();c.strokeStyle='#222';c.lineWidth=5;rr(c,53,725,98,94,13);c.stroke();txt(c,'أعلى',102,752,34,700,'#111','center');txt(c,'جودة',102,790,32,700,'#111','center');c.fillStyle='#160d10f0';rr(c,168,716,122,112,20);c.fill();txt(c,String(Math.round(kf(T,[[18.3,60,lin],[18.9,120,lin],[19.8,120,lin],[20.4,48,lin],[20.9,60,lin]]))),229,758,50,700,'#fff','center');txt(c,'إطار',229,800,28,500,'#fff','center');
  c.globalAlpha=1-b2;c.fillStyle='#170e11f5';rr(c,44,846,610,176,36);c.fill();const mn=T<17.4?'9 دقائق':T<17.8?'7 دقائق':'5 دقائق';txt(c,mn,614,900,60,500,'#ff6b85','right');icon(c,'local-fire-department',578-c.measureText(mn).width,901,52,'#ff6b85');txt(c,'2.1 مليون يشاهدون  ·  11:59 م',614,974,29,400,'#e2d6d9','right');c.fillStyle='#ff0033';rr(c,70,888,144,92,46);c.fill();txt(c,'إيقاف',142,932,36,500,'#fff','center');c.restore()}
function drawD(T){cam.fov=54;cam.updateProjectionMatrix();U.time.value=T;U.wR.value=T<22.5?-50:4+Math.pow(P(T,22.5,24.0),1.15)*175;U.hd.value=sAt(T);U.flash.value=T<22.44?0:1.25*Math.exp(-(T-22.5)*(T-22.5)/.008);
  const m=new THREE.Matrix4();D.cars.forEach((c,i)=>{const q=((c[4]+c[3]*c[5]*(T-16))%240+240)%240;m.makeScale(c[0]?.17:1.1,.15,c[0]?1.1:.17);c[0]?m.setPosition(c[1],.22,40-q):m.setPosition(-140+q,.22,c[2]);D.im.setMatrixAt(i,m)});D.im.instanceMatrix.needsUpdate=true;
  const s=sAt(T),p=at(s),pa=at(s+.8),pb=at(s-.8);const ang=Math.atan2(pa[1]-pb[1],pa[0]-pb[0]);
  const yaw=-Math.PI/2*io(P(T,20.2,20.86));const fw=[Math.sin(yaw),-Math.cos(yaw)];
  const arr=out(P(T,16.3,17.0)),up=io(P(T,20.92,22.05)),dv=io(P(T,23.45,24.3));U.lift.value=up;
  const ch=lerp(64,18.5,arr),bk=lerp(9,8.4,arr);
  const c1=[p[0]-fw[0]*bk,ch,p[1]-fw[1]*bk],l1=[p[0]+fw[0]*4.6,0,p[1]+fw[1]*5.6];
  const oa=lerp(-1.25,.10,io(P(T,20.9,22.2)))+lerp(0,.16,P(T,22,24.2)),rad=lerp(17,26,P(T,21.2,22.6))*(1-dv*.72);const hh=lerp(30,38,P(T,21.3,24))-dv*4;
  const c2=[DX+Math.sin(oa)*rad,hh,ZT+Math.cos(oa)*rad],l2=[DX,lerp(1.5,0,dv),ZT-lerp(1.5,.5,dv)];
  const cp=c1.map((v,i)=>lerp(v,c2[i],up)),lp=l1.map((v,i)=>lerp(v,l2[i],up));
  const ux=lerp(fw[0],-Math.sin(oa),up),uz=lerp(fw[1],-Math.cos(oa),up);cam.up.set(ux,.35,uz);cam.position.set(...cp);cam.lookAt(...lp);cam.updateMatrixWorld();U.cp.value.copy(cam.position);
  R.render(D.s,cam);o.clearRect(0,0,W,H);
  D.dust.forEach((d,i)=>{const dz=((d[2]-(T-16)*9*(.5+h1(i)))%180+180)%180-150;const a=pj(d[0]+Math.sin(T*2+i)*.6-up*10,d[1],dz);if(a[2]&&a[0]>0&&a[0]<W){o.fillStyle=`rgba(255,235,238,${.35+.4*h1(i+9)})`;o.fillRect(a[0],a[1],4,4)}});
  const lk=1-inn(P(T,23.5,23.75));
  for(let b=-2;b<12;b++){const z=-b*SZ,a=pj(b%2?1.9:-1.9,.2,z),dd=p[1]-z;const al=clamp((dd+4)/3)*clamp((26-dd)/5)*(1-P(T,20.9,21.1))*P(T,16.6,16.9);if(al>0&&a[2]){const x=b%2?a[0]+12:a[0]-206;o.globalAlpha=al;o.fillStyle='#2a0a14e6';o.strokeStyle='#ff9db0';o.lineWidth=3;rr(o,x,a[1]-25,194,50,9);o.fill();o.stroke();txt(o,`الفصل ${b+3}`,x+97,a[1]-2,31,500,'#fff','center')}}
  POI.forEach((k,i)=>{const sq=i>4;let al=sq?out(P(T,21.35+(i-5)*.09,21.7+(i-5)*.09))*lk:(1-P(T,20.9,21.1))*clamp((p[1]-k[3]+3)/3)*clamp((26-(p[1]-k[3]))/6)*P(T,16.7,17);if(al<=.01)return;const a=pj(k[1],k[2],k[3]);if(!a[2])return;o.save();o.globalAlpha=clamp(al);o.translate(a[0],a[1]);const z=(sq?.95:1.05)*(.6+.4*al);o.scale(z,z);o.fillStyle='#fff';o.beginPath();o.arc(0,-34,33,0,7);o.fill();o.beginPath();o.moveTo(-12,-6);o.lineTo(0,10);o.lineTo(12,-6);o.fill();o.fillStyle=k[5];o.beginPath();o.arc(0,-34,28,0,7);o.fill();icon(o,k[0],0,-34,36);o.shadowColor='#000';o.shadowBlur=9;txt(o,k[4],0,30,28,600,'#fff','center');o.restore()});
  const hA=P(T,16.45,16.75)*(1-P(T,22.3,22.5));if(hA>0){const a=pj(p[0],.2,p[1]),f=pj(p[0]+Math.cos(ang)*1.2,.2,p[1]+Math.sin(ang)*1.2);const r=lerp(60,30,up);o.globalAlpha=hA;head(o,a[0],a[1],r,Math.atan2(f[1]-a[1],f[0]-a[0]));if(up<.4){o.globalAlpha=hA*(1-up*2.5);o.fillStyle='#d10029';rr(o,a[0]-74,a[1]+76,148,52,14);o.fill();txt(o,'0:'+String(Math.floor((T-16.3)*7+9)).padStart(2,'0'),a[0],a[1]+103,36,700,'#fff','center')}}
  o.globalAlpha=1;
  const a=pj(DX,.3,ZT);
  if(T>21.05&&T<22.5){for(let k=0;k<2;k++){const u=((T-21)*1.0+k*.5)%1;o.strokeStyle=`rgba(255,90,120,${1-u})`;o.lineWidth=6;o.beginPath();o.ellipse(a[0],a[1],u*150,u*96,0,0,7);o.stroke()}}
  if(T>21.0){const u=back(P(T,21.05,21.4)),pop=1+.4*Math.sin(P(T,22.48,22.9)*Math.PI);const s=lerp(34,62,P(T,21.2,22.8))*u*pop*(1+dv*.5);o.save();o.shadowColor='#ff0033';o.shadowBlur=44;pin(o,a[0],a[1],s);o.restore();D.pin=[a[0],a[1],s]}
  hud(o,T);
  words(o,[['لا',18.28],['تفوّتك',18.62],['أي',18.98],['لحظة',19.05]],430,T,132,20.26,420);
  words(o,[['إلى',22.72],['العالم',22.9],['كله',23.02]],880,T,150,23.78,0)}
/* ---------- end card : the pin flips into the logo ---------- */
let LT;
function letters(){const c=mk(1536,348),g=c.getContext('2d',{willReadFrequently:true});g.scale(3,3);g.fill(yt.word[2]);const d=g.getImageData(0,0,1536,348).data,col=[];for(let x=0;x<1536;x++){let s=0;for(let y=0;y<348;y+=2)s+=d[(y*1536+x)*4+3];col.push(s>0)}
  const r=[];let a=-1;for(let x=0;x<=1536;x++){if(col[x]&&a<0)a=x;if(!col[x]&&a>=0){r.push([a/3-1,x/3+1]);a=-1}}return r}
export function endcard(c,T){c.fillStyle='#000';c.fillRect(0,0,W,H);
  const u=io(P(T,24.66,25.02)),push=1+.03*P(T,24.9,26);const full=1120*push,s=full/512,ih=116*s,iw=163*s;
  const ix=lerp(W/2,W/2-full/2+iw/2,u),iy=H/2;
  const rad=io(P(T,24.5,25.05))*1500;if(rad>0){c.save();const g=c.createRadialGradient(ix+rad*.18,iy,rad*.86,ix+rad*.18,iy,rad);c.beginPath();c.arc(ix+rad*.18,iy,rad,0,7);c.clip();c.drawImage(BG,0,0,W,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
  const f=P(T,24.18,24.58),ph=io(f)*Math.PI*1.0; // half turn
  const cs=Math.cos(ph);
  const gl=c.createRadialGradient(ix,iy,20,ix,iy,460);const ga=P(T,24.36,24.56)*(1-.65*u);gl.addColorStop(0,`rgba(255,0,60,${.6*ga})`);gl.addColorStop(1,'rgba(255,0,60,0)');c.fillStyle=gl;c.fillRect(0,0,W,H);
  LT??=letters();const wx=W/2-full/2;
  c.save();c.beginPath();c.rect(ix+iw*.1,0,W,H);c.clip();LT.forEach((r,i)=>{const v=out(P(T,24.74+i*.035,25.12+i*.03));if(v<=0)return;const off=-(1-v)*(r[0]*s-iw*.35);c.save();c.globalAlpha=clamp(v*1.4);c.translate(wx+off,iy-ih/2);c.scale(s,s);c.beginPath();c.rect(r[0],-20,r[1]-r[0],156);c.clip();c.fillStyle='#fff';c.fill(yt.word[2]);c.restore()});c.restore();
  if(cs>0)pin(c,ix,iy+lerp(190,190,f),lerp(96,96,f),Math.max(cs,.02));else ytIcon(c,ix,iy,iw*lerp(1.5,1,u),Math.max(-cs,.02))}
/* ---------- frame ---------- */
export async function setup(){R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.outputColorSpace=THREE.LinearSRGBColorSpace;THREE.ColorManagement.enabled=false;cam=new THREE.PerspectiveCamera(42,W/H,.1,700);initA();initB();initD()}
const sub=mk(W,H),sx=sub.getContext('2d'),tmp=mk(W,H),tx=tmp.getContext('2d');const small=mk(W/4,H/4),sm4=small.getContext('2d');
function radial(c,amt,n=9){if(amt<=.002)return;tx.globalAlpha=1;tx.drawImage(c.canvas,0,0);for(let i=1;i<n;i++){const s=1+amt*i/n;c.globalAlpha=1/(i+1);c.drawImage(tmp,W/2-W/2*s,H/2-H/2*s,W*s,H*s)}c.globalAlpha=1}
function draw(T,c){c.globalAlpha=1;c.filter='none';
  if(T>=24.18){endcard(c,T);return}
  if(T<13)drawA(T);else if(T<16.42)drawB(T);else drawD(T);
  c.fillStyle='#000';c.fillRect(0,0,W,H);if(T<13){c.save();c.translate(W,0);c.scale(-1,1);c.drawImage(R.domElement,0,0);c.restore()}else c.drawImage(R.domElement,0,0);c.drawImage(ov,0,0);
  const zb=Math.max(0,1-Math.abs(T-16.42)/.26);radial(c,zb*zb*.42);radial(c,Math.max(0,1-Math.abs(T-13.02)/.1)*.25);
  if(T>=15.3&&T<16.9)words(c,[['من',15.34],['فيديو',15.6],['واحد',15.72]],165,T,136,16.5);
  if(T>23.98){const u=io(P(T,23.98,24.16)),[x,y,s]=D.pin;c.fillStyle='#000';c.globalAlpha=u;c.fillRect(0,0,W,H);c.globalAlpha=1;const X=lerp(x,W/2,u),Y=lerp(y,H/2+190,u);
    if(u<.98){c.save();c.globalAlpha=1-u;c.beginPath();c.arc(X,Y-2*s,lerp(1300,220,u),0,7);c.clip();c.drawImage(R.domElement,0,0);c.restore()}
    pin(c,X,Y,lerp(s,96,u))}}
let cur=null;
export function adFrame(T,c,N=10){
  for(let k=0;k<N;k++){const t=T+(k/N)*(1/30)*.6;cam.setViewOffset(W,H,((k*.618)%1)-.5,((k*.382+.2)%1)-.5,W,H);draw(t,sx);c.globalAlpha=1/(k+1);c.drawImage(sub,0,0)}
  c.globalAlpha=1;sm4.globalCompositeOperation='copy';sm4.filter='brightness(.75) contrast(1.8) blur(9px)';sm4.drawImage(c.canvas,0,0,W/4,H/4);c.globalCompositeOperation='lighter';c.globalAlpha=T>16.5&&T<24?.30:.42;c.drawImage(small,0,0,W,H);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const v=c.createRadialGradient(W/2,H/2,560,W/2,H/2,1180);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=v;c.fillRect(0,0,W,H)}
export async function frame(T,f,c){adFrame(T,c)}
