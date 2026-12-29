import * as THREE from 'three';
import {clamp,lerp,P,io,sm,out,back,h1,h2,mk,F,txt,rr,yt,G,loadImg} from './common.js';
const RW=1080,RH=1920,U={value:null};let R,S,cam,vt,vc,vx,tiny,tx,room,lights=[],lay,text1,text2,Um;
const TILT=.42,CEN=[0,1.05,-.48],onAxis=(D,up=0,x=0)=>{const d=6.1-D,c=Math.cos(TILT),n=Math.sin(TILT);return new THREE.Vector3(x,CEN[1]+n*d+c*up,CEN[2]+c*d-n*up)};
const pic=f=>loadImg(f<315?`/out/ed/${String(f).padStart(4,'0')}.jpg`:`/out/ad/${String(Math.min(f,772)).padStart(4,'0')}.jpg`);
const raw=(t,o={})=>new THREE.ShaderMaterial({uniforms:{t:{value:t},a:{value:o.a??1}},transparent:!!o.tr,depthWrite:!o.tr,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float a;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(c.rgb,c.a*a);}'});
const ct=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;return t};
/* the room: warm wall, dark ceiling and a lit tree, out of focus */
function paintRoom(){const w=1700,h=1500,c0=mk(w,h),c=c0.getContext('2d');
  c.fillStyle=G(c,0,0,0,h,'#3b2a0c','#2d1f07');c.fillRect(0,0,w,h);
  c.fillStyle=G(c,0,0,900,300,'#33240c','#4a340f');c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,90);c.lineTo(620,250);c.lineTo(0,120);c.fill();
  c.fillStyle='#1d1405';c.beginPath();c.moveTo(620,250);c.lineTo(1210,150);c.lineTo(1210,h);c.lineTo(620,h);c.fill();
  c.fillStyle=G(c,1180,0,1420,0,'#b37405','#7d4f02');c.fillRect(1190,0,250,h);c.fillStyle=G(c,1430,0,w,0,'#4a2f05','#1b1103');c.fillRect(1430,0,w-1430,h);
  c.fillStyle='#120c04';c.fillRect(170,330,230,330);c.fillStyle='#251a08';c.fillRect(186,346,198,298);
  const cx=800,top=-190,bot=1180,half=y=>40+(y-top)*.285;
  let g=c.createRadialGradient(cx,560,40,cx,560,760);g.addColorStop(0,'rgba(214,150,36,.42)');g.addColorStop(1,'rgba(214,150,36,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<5200;i++){const y=top+Math.pow(h1(i),.75)*(bot-top),s=h1(i+.5)*2-1,hw=half(y)*(.86+.14*Math.sin(y*.075)),x=cx+s*hw,l=26+h1(i+3)*54,a=(s>0?.45:Math.PI-.45)+(h1(i+9)-.5)*1.2;const k=h1(i+17);c.strokeStyle=k>.86?`rgba(96,88,26,.8)`:k>.5?'rgba(38,44,16,.85)':'rgba(12,17,7,.92)';c.lineWidth=2+h1(i+4)*5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l*.7);c.stroke()}
  const b=mk(w,h),q=b.getContext('2d');q.filter='blur(5px)';q.drawImage(c0,0,0);q.filter='none';
  for(let i=0;i<26;i++){const y=top+(.2+.8*h1(i+700))*(bot-top),x=cx+(h1(i+710)*2-1)*half(y)*.85;q.fillStyle='rgba(120,18,10,.75)';q.filter='blur(3px)';q.beginPath();q.arc(x,y,9+h1(i)*7,0,7);q.fill()}q.filter='none';
  for(let L=0;L<3;L++){const m=mk(w,h),z=m.getContext('2d');for(let i=L;i<520;i+=3){const y=top+Math.pow(h1(i+40),.7)*(bot-top),x=cx+(h1(i+90)*2-1)*half(y)*.97,r=2.6+Math.pow(h1(i+60),3)*6.5,br=.5+.5*h1(i+70);const gg=z.createRadialGradient(x,y,0,x,y,r*6);gg.addColorStop(0,`rgba(255,205,88,${.55*br})`);gg.addColorStop(.25,`rgba(255,170,40,${.24*br})`);gg.addColorStop(1,'rgba(255,140,10,0)');z.fillStyle=gg;z.fillRect(x-r*6,y-r*6,r*12,r*12);z.fillStyle=`rgba(255,${226+br*24|0},${130+br*70|0},${.7+.3*br})`;z.beginPath();z.arc(x,y,r,0,7);z.fill()}lights.push(m)}
  return b}
const ROWS=[['esc',...Array(12).fill(0).map((_,i)=>'F'+(i+1)),'⏻'],['`','1','2','3','4','5','6','7','8','9','0','-','=','delete'],['tab','Q','W','E','R','T','Y','U','I','O','P','[',']','\\'],['caps','A','S','D','F','G','H','J','K','L',';','\'','return'],['shift','Z','X','C','V','B','N','M',',','.','/','shift'],['fn','control','option','command','','command','option','‹','⌃','›']];
const WID={delete:1.5,tab:1.5,caps:1.8,return:1.8,shift:2.35,command:1.25,'':5.2};
let keyC,glowC;
function paintKeys(){keyC=mk(2048,1180);glowC=mk(2048,1180);const c=keyC.getContext('2d'),g=glowC.getContext('2d');c.fillStyle='#0b0907';c.fillRect(0,0,2048,1180);c.fillStyle='#050403';rr(c,150,40,1748,640,22);c.fill();
  ROWS.forEach((r,j)=>{const tot=r.reduce((s,k)=>s+(WID[k]||1),0),u=(1716-(r.length-1)*10)/tot;let x=166;const y=56+(j?64+(j-1)*110:0),h=j?98:52;r.forEach(k=>{const w=u*(WID[k]||1);c.fillStyle=G(c,0,y,0,y+h,'#15110d','#0c0a08');rr(c,x,y,w,h,13);c.fill();c.strokeStyle='#201a13';c.lineWidth=2;c.stroke();const small=k.length>1;txt(g,k,small&&w>130?x+16:x+w/2,y+h*(small&&j?.72:.52),small?(j?23:17):39,500,'#fff',small&&w>130?'left':'center');x+=w+10})});
  c.fillStyle='#0f0c09';rr(c,640,730,770,430,22);c.fill();c.strokeStyle='#1c1711';c.lineWidth=3;c.stroke()}
function words(){const a=mk(RW,560),c=a.getContext('2d');c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=26;c.shadowOffsetY=3;c.fillStyle='#dedad1';c.textAlign='left';c.textBaseline='alphabetic';c.letterSpacing='-3.5px';
  c.font=F(107,500);let w=c.measureText('Claude made this').width;c.fillText('Claude made this',(RW-w)/2,130);c.font=F(107,700);w=c.measureText('with just code').width;const x=(RW-w-104)/2;c.fillText('with just code',x,232);c.drawImage(yt.mind,x+w+10,146,98,98);
  const b=mk(RW,560),d=b.getContext('2d');d.shadowColor='rgba(0,0,0,.6)';d.shadowBlur=18;d.textBaseline='alphabetic';d.fillStyle='#dedad1';d.letterSpacing='-.8px';d.font=F(45,500);const w1=d.measureText('Comment').width,w3=d.measureText('for the full setup').width;d.font=F(44,700);const w2=d.measureText('YOUTUBE').width+44,tw=w1+w2+w3+32;let q=(RW-tw)/2;d.font=F(45,500);d.fillText('Comment',q,342);q+=w1+16;d.save();d.shadowBlur=10;d.fillStyle='rgba(70,58,36,.72)';rr(d,q,298,w2,60,30);d.fill();d.strokeStyle='rgba(255,255,255,.26)';d.lineWidth=2;d.stroke();d.restore();d.font=F(44,700);d.fillText('YOUTUBE',q+22,343);q+=w2+16;d.font=F(45,500);d.fillText('for the full setup',q,342);return[a,b]}
export async function setup(cv){cv.width=RW;cv.height=RH;R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(RW,RH);R.setClearColor(0x050302);S=new THREE.Scene();cam=new THREE.PerspectiveCamera(50,RW/RH,.1,100);
  const rt=paintRoom(),bg=new THREE.PlaneGeometry(9.5,9.5*1500/1700);const B=new THREE.Mesh(bg,raw(ct(rt)));B.rotation.x=-TILT;B.position.copy(onAxis(12,2.05,.28));S.add(B);lay=lights.map((m,i)=>{const o=new THREE.Mesh(bg,raw(ct(m),{tr:1,add:1}));o.rotation.x=-TILT;o.position.copy(onAxis(12-.02*(i+1),2.05,.28));o.renderOrder=i+1;S.add(o);return o});
  // lid: 16:10 body, 16:9 picture
  const lid=new THREE.Group(),sh=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=0;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return new THREE.ShapeGeometry(s,20)};
  const flat=c=>new THREE.MeshBasicMaterial({color:new THREE.Color().setStyle(c,THREE.LinearSRGBColorSpace)});R.outputColorSpace=THREE.LinearSRGBColorSpace;
  const edge=new THREE.Mesh(sh(3.36,2.2,.1),flat('#2a1e0c'));edge.position.z=-.012;const body=new THREE.Mesh(sh(3.335,2.185,.09),flat('#040303'));body.position.y=.004;lid.add(edge,body);
  vc=mk(1920,1080);vx=vc.getContext('2d');vt=ct(vc);const v=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.8),raw(vt));v.position.set(0,1.13,.006);lid.add(v);lid.rotation.x=-TILT;lid.position.set(0,.02,-.02);S.add(lid);
  // deck with keys, lit by whatever is on screen
  paintKeys();tiny=mk(32,18);tx=tiny.getContext('2d');const tt=new THREE.CanvasTexture(tiny);tt.colorSpace=THREE.NoColorSpace;tt.generateMipmaps=false;tt.minFilter=THREE.LinearFilter;
  Um={k:{value:ct(keyC)},g:{value:ct(glowC)},s:{value:tt},hit:{value:0}};const deck=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.05),new THREE.ShaderMaterial({uniforms:Um,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D k,g,s;uniform float hit;void main(){vec3 c=texture2D(k,u).rgb;float d=1.-u.y;vec3 l=vec3(0.);for(int i=0;i<9;i++){float f=float(i)/8.;l+=texture2D(s,vec2(mix(.5,u.x,.75)+(f-.5)*.22,.12+f*.6)).rgb;}l/=9.;
    c=c*(.55+l*3.4*exp(-d*1.6))+l*.050*exp(-d*3.4);float lg=texture2D(g,u).a;c+=vec3(.66,.63,.58)*lg*.62;vec2 q=(u-vec2(.472,.484))/vec2(.24,.062);c+=vec3(.30,.26,.22)*hit*exp(-dot(q,q)*2.);
    c+=vec3(.020,.012,.003)*(1.-d*.6);gl_FragColor=vec4(c,1.);}`}));deck.rotation.x=-Math.PI/2;deck.position.set(0,0,1.03);S.add(deck);
  const front=new THREE.Mesh(new THREE.PlaneGeometry(9,5),flat('#0a0603'));front.rotation.x=-Math.PI/2;front.position.set(0,-.08,2);S.add(front);
  [text1,text2]=words()}
/* handheld phone: slow drift, small tremor, a little push-in early on */
const wob=(T,s)=>Math.sin(T*.83+s)*.55+Math.sin(T*1.71+s*2.3)*.3+Math.sin(T*3.9+s*4.1)*.12+Math.sin(T*8.3+s*1.7)*.045;
let last=-1;const g2=mk(270,480),gx=g2.getContext('2d');
export async function frame(T,f,c){if(f!==last){const i=await pic(f);vx.drawImage(i,0,0,1920,1080);vt.needsUpdate=true;tx.drawImage(vc,0,0,32,18);Um.s.value.needsUpdate=true;last=f}
  const N=3;for(let k=0;k<N;k++){const t=T+k/N/30*.5,z=lerp(6.42,5.98,io(P(t,.35,2.3)))-.10*P(t,9.9,10.1)*(1-P(t,10.1,11.2))-.10*sm(P(t,16.2,24)),shk=.012*Math.exp(-Math.max(0,t-9.98)*5)*(t>9.98)+.009*Math.exp(-Math.max(0,t-22.5)*5)*(t>22.5);
    cam.position.copy(onAxis(6.1-(z+wob(t,5)*.03),wob(t,2.6)*.05+Math.cos(t*53)*shk,.05+wob(t,1)*.05+Math.sin(t*61)*shk));cam.lookAt(-.02+lerp(-.16,0,io(P(t,.35,2.3)))+wob(t,3.3)*.03,CEN[1]+.015+lerp(.12,0,io(P(t,.35,2.3)))+wob(t,4.4)*.022,CEN[2]);cam.rotateZ(-.006+wob(t,6)*.0055);
    lay.forEach((o,i)=>o.material.uniforms.a.value=.80+.20*Math.sin(t*(1.7+i*.8)+i*2.1));Um.hit.value=t<.45?P(t,.32,.45):1-P(t,.45,1.05);
    R.render(S,cam);c.globalAlpha=1/(k+1);c.drawImage(R.domElement,0,0)}
  c.globalAlpha=1;gx.globalCompositeOperation='copy';gx.filter='brightness(.75) contrast(1.6) blur(7px)';gx.drawImage(c.canvas,0,0,270,480);c.globalCompositeOperation='lighter';c.globalAlpha=.42;c.drawImage(g2,0,0,RW,RH);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const v=c.createRadialGradient(540,900,500,540,960,1250);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=v;c.fillRect(0,0,RW,RH);
  c.globalAlpha=.032;for(let i=0;i<4;i++)c.drawImage(noise,-h2(f,i)*400,-h2(f,i+9)*400,1500*(1+i*.1),2400);c.globalAlpha=1;
  {const d=c.createRadialGradient(540,420,60,540,420,560);d.addColorStop(0,'rgba(8,5,0,.42)');d.addColorStop(1,'rgba(8,5,0,0)');c.fillStyle=d;c.fillRect(0,0,RW,1000)}c.drawImage(text1,0,196);const e=out(P(T,1.62,2.05));if(e>0){c.save();c.globalAlpha=e;c.translate(0,(1-e)*26);c.drawImage(text2,0,196);c.restore()}}
const noise=(()=>{const n=mk(600,900),x=n.getContext('2d'),d=x.createImageData(600,900);for(let i=0;i<d.data.length;i+=4){const v=h1(i*.37)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=90}x.putImageData(d,0,0);return n})();
