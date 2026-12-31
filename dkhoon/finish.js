// Finishing: spray mist, words, signature, the glass search card and the closing logo made of sand grains.
const W=1080,H=1920,GOLD='#ffd9a0',CR='#fff6e8';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),out=x=>1-(1-x)**4,io=x=>x<.5?8*x**4:1-(-2*x+2)**4/2,back=x=>1+2.6*(x-1)**3+1.6*(x-1)**2,mix=(a,b,x)=>a+(b-a)*x;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// K = pixels per layout unit (2 for 4K). Everything is laid out on 1080x1920; canvas filters, shadows and source rectangles ignore the transform, so they are scaled here.
export const K=+(new URLSearchParams(location.search).get('k')||1);export const full=()=>{const x=cv(W*K,H*K).getContext('2d');x.scale(K,K);return x};
if(K!==1){const p=CanvasRenderingContext2D.prototype,big=i=>i instanceof HTMLCanvasElement&&i.width===W*K,own=n=>Object.getOwnPropertyDescriptor(p,n);for(const n of['shadowBlur','shadowOffsetX','shadowOffsetY']){const d=own(n);Object.defineProperty(p,n,{get:d.get,set(v){d.set.call(this,v*K)}})}
 const f=own('filter');Object.defineProperty(p,'filter',{get:f.get,set(v){f.set.call(this,v.replace(/blur\(([\d.e-]+)px\)/g,(_,n)=>`blur(${n*K}px)`))}});const di=p.drawImage;p.drawImage=function(i,...a){if(big(i)){if(a.length===2)a.push(W,H);else if(a.length===8)for(let k=0;k<4;k++)a[k]*=K}return di.call(this,i,...a)}}
let grain,G,M,CUES,SG,MIST,LOGO,PT;
export async function initText(){for(const[n,u,w]of[['Ruqaa','ArefRuqaa-Bold','700'],['Alex','Alexandria','100 900'],['Amiri','Amiri','400'],['Cin','Cinzel','400 900']]){const f=new FontFace(n,`url(/out/dkhoon/${u}.ttf)`,{weight:w});document.fonts.add(await f.load())}
 CUES=await(await fetch('/dkhoon/cues.json')).json();SG=await(await fetch('/out/dkhoon/sign.json')).json(); // {role,name}: kept out of the repo
 let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;const n=(w,h,al)=>{const c=cv(w,h),x=c.getContext('2d'),d=x.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=al<0?v:al}x.putImageData(d,0,0);return c};
 grain=[n(W*K/2,H*K/2,13),n(W*K/2,H*K/2,13),n(W*K/2,H*K/2,13)];
 MIST=await(await fetch(K===1?'/out/dkhoon/mist.json':'/out/dkhoon/mist60.json')).json();PUFF=mkPuff();logo();G=full();M=full()}
// words rise out of a blur as they are spoken: [text,time]
function line(g,t,ws,y,sz,{end=99,font='Ruqaa',wt=700,col=CR,x=540}={}){if(t<ws[0][1]-.1||t>end+.25)return;g.save();g.direction='rtl';g.textAlign='right';g.textBaseline='alphabetic';g.font=`${wt} ${sz}px ${font}`;const sp=sz*.26,wd=ws.map(w=>g.measureText(w[0]).width),tot=wd.reduce((a,b)=>a+b,0)+sp*(ws.length-1);let X=x+tot/2;const o=1-P(t,end,.2);
 ws.forEach(([w,a],i)=>{const p=P(t,a-.08,.55),e=out(p);if(p>0){g.save();g.globalAlpha=cl(p*2.2)*o;const b=(1-e)*16+(1-o)*14;if(b>.4)g.filter=`blur(${b}px)`;g.shadowColor='rgba(20,8,0,.75)';g.shadowBlur=30;g.shadowOffsetY=5;g.fillStyle=col;g.fillText(w,X,y+(1-e)*36);g.restore()}X-=wd[i]+sp});g.restore()}
function sign(g,t){const a=out(P(t,.8,1.2));if(a<=0)return;g.save();g.globalAlpha=a*.92;g.direction='rtl';g.textAlign='left';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=14;g.font='700 66px Ruqaa';g.fillStyle=GOLD;g.fillText(SG.name,64,196);const w=g.measureText(SG.name).width;const q=g.createLinearGradient(64,0,64+w,0);q.addColorStop(0,GOLD);q.addColorStop(1,'rgba(255,217,160,0)');g.fillStyle=q;g.fillRect(64,226,w*a,3);g.restore()}
const E0=28.25,L0=30.75;
function card(g,t){if(t<E0)return;const src=g.canvas,e=out(P(t,E0,.7));
 G.globalAlpha=1;G.filter='blur(26px) saturate(1.2) brightness(1.05)';G.drawImage(src,-40,-70,W+80,H+140);G.filter='none';g.save();g.globalAlpha=e;g.filter='blur(9px) brightness(.62)';g.drawImage(src,-16,-28,W+32,H+56);g.restore();
 const NAME=SG.role+' '+SG.name,go=io(P(t,E0+1.42,.55)),pr=1-.05*Math.sin(Math.PI*P(t,E0+1.2,.24)),k=back(P(t,E0+.05,.5))*pr*mix(1,.92,go),Y=mix(960,940,go);
 if(k>.02){const w=900,h=190,R=95;const X=1-io(P(t,L0-.35,.5));if(X<=0)return;g.save();g.globalAlpha=X;g.translate(540,Y);g.scale(k,k);g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=70;g.shadowOffsetY=34;g.fillStyle='rgba(40,20,8,.35)';g.beginPath();g.roundRect(-w/2,-h/2,w,h,R);g.fill();g.restore();
  g.save();g.beginPath();g.roundRect(-w/2,-h/2,w,h,R);g.clip();g.drawImage(G.canvas,540-w*.62,Y-h*.8,w*1.24,h*1.6,-w/2,-h/2,w,h);let q=g.createLinearGradient(0,-h/2,0,h/2);q.addColorStop(0,'rgba(255,255,255,.42)');q.addColorStop(.5,'rgba(255,255,255,.12)');q.addColorStop(1,'rgba(255,255,255,.24)');g.fillStyle=q;g.fillRect(-w/2,-h/2,w,h);
  const x=mix(-900,900,P(t,E0+.4,1.3));q=g.createLinearGradient(x-130,-60,x+130,60);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(-w/2,-h/2,w,h);g.restore();
  q=g.createLinearGradient(-w/2,-h/2,w/2,h/2);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.35,'rgba(255,255,255,.25)');q.addColorStop(.65,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,.85)');g.strokeStyle=q;g.lineWidth=3.5;g.beginPath();g.roundRect(-w/2+2,-h/2+2,w-4,h-4,R-2);g.stroke();
  const cx=-w/2+95,hit=P(t,E0+1.22,.32);q=g.createRadialGradient(cx-22,-26,6,cx,0,72);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,196,120,.30)');g.fillStyle=q;g.beginPath();g.arc(cx,0,66,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2.5;g.stroke();
  if(hit>0&&hit<1){g.save();g.globalAlpha=1-hit;g.lineWidth=6;g.beginPath();g.arc(cx,0,66+56*hit,0,7);g.stroke();g.restore()}
  g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.shadowColor='rgba(60,25,0,.6)';g.shadowBlur=10;g.beginPath();g.arc(cx-5,-6,21,0,7);g.moveTo(cx+11,10);g.lineTo(cx+27,26);g.stroke();
  const n=Math.floor(P(t,E0+.4,.75)*NAME.length+.001),s=NAME.slice(0,n);g.direction='rtl';g.textAlign='right';g.textBaseline='middle';g.font='600 78px Alex';g.fillStyle=n?'#fff':'rgba(255,255,255,.6)';g.fillText(n?s:'ابحث',w/2-64,6);if(t<E0+1.3&&(n&&n<NAME.length||Math.sin(t*11)>0)){const tw=n?g.measureText(s).width:-14;g.fillStyle='#fff';g.fillRect(w/2-64-tw-18,-44,5,88)}g.restore()}
g.globalAlpha=1}

// The closing logo is written by the wind in three steps: the mark, the name (right to left), the Latin line. One grain for every point.
const MY=640,FX=38.2;                                                     // centre of the mark, start of the fade
function mark(x){x.beginPath();x.moveTo(-12,-105);x.bezierCurveTo(-34,-60,-30,-30,-2,-6);x.bezierCurveTo(10,-34,2,-62,-12,-105);x.fill();x.beginPath();x.moveTo(4,2);x.bezierCurveTo(26,18,34,44,14,58);x.bezierCurveTo(-4,68,-26,62,-34,46);x.bezierCurveTo(-18,54,4,52,10,42);x.bezierCurveTo(14,30,2,16,4,2);x.fill()}
const when=(x,y)=>y<MY+190?L0+.25+.55*cl((MY+130-y)/360):y<1110?L0+1.05+.85*(1-x/W):L0+1.75+.35*Math.abs(x-540)/540; // when a grain sets off
function logo(){const x=full();LOGO=x.canvas;x.fillStyle=x.strokeStyle='#fff';x.textAlign='center';
 x.save();x.translate(556,MY+36);x.scale(2.35,2.35);mark(x);x.restore();
 x.direction='rtl';x.font='400 172px Amiri';x.lineWidth=3;x.lineJoin='round';x.fillText('دخون الإماراتية',540,1010);x.strokeText('دخون الإماراتية',540,1010);x.direction='ltr';x.font='500 50px Cin';x.letterSpacing='14px';x.fillText('DKHOON EMIRATES',547,1165);
 const d=x.getImageData(0,0,W*K,H*K).data;let s=77;const r=()=>(s=s*16807%2147483647)/2147483647;PT=[];const all=[];for(let y=0;y<H;y+=1)for(let i=0;i<W;i+=1)if(d[(y*W*K+i)*K*4+3]>120)all.push(y*W+i);for(let k=0;k<40000;k++){const q=all[r()*all.length|0];PT.push([q%W+r(),(q/W|0)+r(),r(),r(),r(),r(),r()])}}
// what has set so far: a soft edge that follows the grains
function setMask(c,t){const G=(y0,y1,f)=>{c.save();c.beginPath();c.rect(0,y0,W,y1-y0);c.clip();f();c.restore()},ramp=(g,p)=>{const w=.16,k=p*(1+w);g.addColorStop(cl(k-w),'#fff');g.addColorStop(cl(k),'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H)};
 G(0,MY+190,()=>ramp(c.createLinearGradient(0,MY+190,0,MY-230),P(t,L0+1.35,1.0)));G(MY+190,1110,()=>ramp(c.createLinearGradient(1060,0,20,0),P(t,L0+2.15,1.25)));G(1110,H,()=>{const g=c.createRadialGradient(540,1140,0,540,1140,480);ramp(g,P(t,L0+2.95,.8))})}
let SM;
function ending(g,t){if(t<L0-.2)return;{const a=io(P(t,L0-.2,1.2)),q=g.createRadialGradient(540,880,60,540,960,1200);q.addColorStop(0,`rgba(26,11,5,${.70*a})`);q.addColorStop(1,`rgba(12,5,3,${.92*a})`);g.fillStyle=q;g.fillRect(0,0,W,H)}const COL=['#f7dda0','#e8bd6b','#d69e4a','#b97a33','#fff1cf'];
 const Z=1.09-.09*out(P(t,L0,6.8));g.save();g.translate(540,900);g.scale(Z,Z);g.translate(-540,-900);
 // a warm light behind the mark that opens as the name is spoken
 {const a=io(P(t,L0+1.4,1.8))*(.9+.1*Math.sin(t*1.3));g.save();g.globalCompositeOperation='lighter';const q=g.createRadialGradient(540,MY+60,20,540,MY+120,640);q.addColorStop(0,`rgba(214,120,44,${.42*a})`);q.addColorStop(.45,`rgba(150,70,24,${.16*a})`);q.addColorStop(1,'rgba(90,40,10,0)');g.fillStyle=q;g.fillRect(-100,-100,W+200,H+200);g.restore()}
 // each grain rides in on the wind, slows down, settles, and gives way to solid gold
 if(t<L0+4.6)for(const p of PT){const s=when(p[0],p[1])+p[2]*.45,k=P(t,s,1.55);if(k<=0)continue;const fade=1-P(t,s+1.75,.6);if(fade<=0)continue;const e=1-(1-k)**3,u=1-e,a=p[3]*6.28+u*2.6,X=p[0]+u*(620+460*p[4])+Math.cos(a)*u*120,Y=p[1]+u*330*(p[5]-.25)+Math.sin(a)*u*130-Math.sin(e*3.14)*60*p[6],z=1.1+1.6*p[2]*(1+.8*u);g.globalAlpha=cl(k*5)*fade*(.55+.45*p[6]);g.fillStyle=COL[p[6]*5|0];g.fillRect(X,Y,z,z)}g.globalAlpha=1;
 if(t>L0+1.35){SM=SM||full();SM.globalCompositeOperation='source-over';SM.clearRect(0,0,W,H);SM.drawImage(LOGO,0,0);SM.globalCompositeOperation='destination-in';const c=full();setMask(c,t);SM.drawImage(c.canvas,0,0);const L=SM.canvas;
  const m=()=>{M.globalCompositeOperation='source-over';M.filter='none';M.clearRect(0,0,W,H);M.drawImage(L,0,0);M.globalCompositeOperation='source-in'};
  g.save();g.globalAlpha=.8;g.filter='blur(16px) brightness(0)';g.drawImage(L,0,14);g.restore();
  // gold: bands that slide slowly, as if the light moves over it, then two clean sweeps
  const o=-60+22*(t-L0);m();let q=M.createLinearGradient(0,420+o,160,1200+o);for(const[a,c]of[[0,'#fbe7b2'],[.18,'#d8a24c'],[.34,'#fff3cf'],[.5,'#c4852f'],[.66,'#f0cc7a'],[.82,'#fff0c4'],[1,'#cf9a43']])q.addColorStop(a,c);M.fillStyle=q;M.fillRect(0,0,W,H);M.globalCompositeOperation='source-atop';
  for(const s of[L0+3.1,L0+5.6]){const x=mix(1500,-420,io(P(t,s,1.5)));q=M.createLinearGradient(x-130,0,x+130,70);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.95)');q.addColorStop(1,'rgba(255,255,255,0)');M.fillStyle=q;M.fillRect(0,0,W,H)}
  g.save();g.drawImage(M.canvas,0,0);g.globalCompositeOperation='lighter';g.globalAlpha=.30;g.filter='blur(22px)';g.drawImage(M.canvas,0,0);g.restore();
  // an edge: light from above, shade below
  m();M.fillStyle='#4a2706';M.fillRect(0,0,W,H);M.globalCompositeOperation='destination-out';M.drawImage(L,-2,-3);g.save();g.globalAlpha=.75;g.drawImage(M.canvas,0,0);g.restore()}
 // a gold hairline opens from the centre, then the promise under it
 {const e=out(P(t,L0+3.7,1.1));if(e>0){const w=300*e,q=g.createLinearGradient(540-w,0,540+w,0);q.addColorStop(0,'rgba(240,205,125,0)');q.addColorStop(.5,'rgba(255,232,180,.95)');q.addColorStop(1,'rgba(240,205,125,0)');g.fillStyle=q;g.fillRect(540-w,1248,2*w,2.5)}}
 line(g,t,TAG,1400,118,{col:'#ffeac2'});g.restore();
 // slow dust in front
 g.save();g.globalCompositeOperation='lighter';for(let i=0;i<70;i++){const p=PT[i*37],x=(p[2]*1300+t*(-26-30*p[3])+9000)%1200-60,y=(p[4]*1920+Math.sin(t*.6+p[5]*9)*30);g.globalAlpha=io(P(t,L0,1))*(.08+.25*p[6]*(.5+.5*Math.sin(t*1.7+i)));g.fillStyle='#ffd590';g.beginPath();g.arc(x,y,1+3*p[5]**3,0,7);g.fill()}g.restore()}
const TAG=[['الفخامة',35.12],['لها',36.5],['ريحة',36.8]];
function spray(g,f){const F=MIST[f];if(!F)return;g.save();for(const[x,y,z,a,w,c]of F.m){g.save();g.translate(x*W,y*H);g.rotate(w);g.globalAlpha=a;g.drawImage(PUFF,-z*H/2,-z*H/2,z*H,z*H);g.restore()}g.lineCap='round';g.strokeStyle='#ffeed6';for(const[x,y,X,Y,w,o]of F.d){g.globalAlpha=o;g.lineWidth=Math.max(1,w*H);g.beginPath();g.moveTo(X*W,Y*H);g.lineTo(x*W+.01,y*H);g.stroke()}g.restore()}
let PUFF;const mkPuff=(()=>{const c=cv(256,256),x=c.getContext('2d');let s=21;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<70;i++){const a=r()*6.28,R=Math.sqrt(r())*58,z=24+r()*42,X=128+Math.cos(a)*R,Y=128+Math.sin(a)*R,q=x.createRadialGradient(X,Y,0,X,Y,z);q.addColorStop(0,'rgba(255,232,200,.13)');q.addColorStop(1,'rgba(255,226,186,0)');x.fillStyle=q;x.fillRect(0,0,256,256)}return c});
export function overlay(g,t,f){spray(g,f);
 let v=g.createRadialGradient(540,960,620,540,960,1240);v.addColorStop(0,'rgba(24,6,8,0)');v.addColorStop(1,'rgba(24,8,6,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);
 // a soft shade under the low captions, so the print on the base does not fight with them
 let sh=0;for(const c of CUES)if(c.y>1550)sh=Math.max(sh,P(t,c.w[0][1]-.3,.4)*(1-P(t,c.end||99,.3)));if(sh>0){v=g.createLinearGradient(0,1600,0,1800);v.addColorStop(0,'rgba(24,9,4,0)');v.addColorStop(1,`rgba(24,9,4,${.86*sh})`);g.fillStyle=v;g.fillRect(0,1600,W,H-1600)}
 for(const c of CUES)line(g,t,c.w,c.y+(c.vy||0)*(t-c.w[0][1]),c.s,c) /* vy: px a second, to stay with the moving glass */;
 card(g,t);ending(g,t);sign(g,t);g.globalAlpha=1;g.drawImage(grain[Math.round(t*24)%3],0,0,W,H);const k=Math.max(1-P(t,0,.4),P(t,FX,.7));if(k>0){g.fillStyle=`rgba(0,0,0,${k})`;g.fillRect(0,0,W,H)}}
