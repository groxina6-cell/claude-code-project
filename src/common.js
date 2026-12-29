import {ICONS,YT,YTI,MIND} from './assets.js';
export const W=1920,H=1080;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const P=(t,a,b)=>clamp((t-a)/(b-a));
export const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
export const sm=x=>x*x*(3-2*x);
export const lin=x=>x;
export const out=x=>1-Math.pow(1-x,4);
export const inn=x=>x*x*x;
export const back=x=>1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2);
export const h1=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const h2=(a,b)=>h1(a*13.37+b*71.93);
export function kf(t,ks){
  if(t<=ks[0][0])return ks[0][1];
  for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const e=ks[i][2]||io,u=e((t-ks[i-1][0])/(ks[i][0]-ks[i-1][0]));
    const a=ks[i-1][1],b=ks[i][1];return Array.isArray(a)?a.map((v,j)=>lerp(v,b[j],u)):lerp(a,b,u)}
  return ks[ks.length-1][1];
}
export const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export const F=(px,w=500)=>`${w} ${px}px "Inter Display", Inter, "IBM Plex Sans Arabic", sans-serif`;
const cache={};
function svgImg(body,vw,vh,scale){return new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('svg'));i.src='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${vw*scale}" height="${vh*scale}" viewBox="0 0 ${vw} ${vh}">${body}</svg>`)})}
export const loadImg=src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error(src));i.src=src});
const paths=s=>[...s.matchAll(/ d="([^"]+)"/g)].map(m=>m[1]);
export const yt={};
export async function init(){
  for(const w of [400,500,600,700])await document.fonts.load(`${w} 40px "Inter Display"`);
  for(const w of [400,500,600,700])await document.fonts.load(`${w} 40px "IBM Plex Sans Arabic"`,'ع');
  for(const k in ICONS)cache[k]=await svgImg(ICONS[k].replaceAll('currentColor','#fff'),24,24,8);
  yt.icon=paths(YTI).map(d=>new Path2D(d));yt.word=paths(YT).map(d=>new Path2D(d));yt.mind=await svgImg(MIND,128,128,2);
}
const tint={};
export function icon(c,name,x,y,s,col='#fff'){
  const k=name+col;if(!tint[k]){const t=mk(192,192),g=t.getContext('2d');g.drawImage(cache[name],0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,192,192);tint[k]=t}
  c.drawImage(tint[k],x-s/2,y-s/2,s,s)}
export function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
export function ytIcon(c,x,y,w,sx=1){
  const s=w/256;c.save();c.translate(x,y);c.scale(s*sx,s);c.translate(-128,-90);
  const g=c.createLinearGradient(0,0,256,180);g.addColorStop(0,'#ff0033');g.addColorStop(.62,'#ff0033');g.addColorStop(1,'#ff2791');
  c.fillStyle=g;c.fill(yt.icon[0]);c.fillStyle='#fff';c.fill(yt.icon[1]);c.restore()}
export function pin(c,x,y,s,sx=1){ // tip at x,y ; s = head radius
  c.save();c.translate(x,y);c.scale(s*sx,s);
  const g=c.createRadialGradient(-.3,-2.5,.1,0,-2,1.5);g.addColorStop(0,'#ff5068');g.addColorStop(.5,'#ff1238');g.addColorStop(1,'#d40026');
  c.fillStyle=g;c.beginPath();c.arc(0,-2,1,Math.PI*.86,Math.PI*.14);c.bezierCurveTo(.62,-.98,.2,-.7,.09,-.08);c.quadraticCurveTo(0,.06,-.09,-.08);c.bezierCurveTo(-.2,-.7,-.62,-.98,-.91,-1.58);c.fill();
  c.fillStyle='#fff';c.beginPath();c.moveTo(-.25,-2.42);c.lineTo(.48,-2);c.lineTo(-.25,-1.58);c.closePath();c.lineJoin='round';c.lineWidth=.12;c.strokeStyle='#fff';c.fill();c.stroke();c.restore()}
export function txt(c,s,x,y,px,w=500,col='#fff',al='left'){c.font=F(px,w);c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';c.direction=/[\u0600-\u06ff]/.test(s)?'rtl':'ltr';c.fillText(s,x,y)}
export const G=(c,x0,y0,x1,y1,...st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g};
export function riyadh(c,x,y,w,h,t=0){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/640,h/360);
  c.fillStyle=G(c,0,0,0,360,'#12062b','#4a1147','#c22b4e','#ff8a4a');c.fillRect(0,0,640,360);
  for(let i=0;i<50;i++){c.fillStyle=`rgba(255,255,255,${.2+.6*h1(i)})`;c.fillRect(h1(i+9)*640,h1(i+77)*150,1.6,1.6)}
  for(let L=0;L<2;L++)for(let i=0;i<26;i++){const bw=24+h2(i,L)*22,bh=(L?40:70)+h2(i,L+5)*(L?60:80),bx=i*27-20;c.fillStyle=L?'#1a0b22':'#3a1238';c.fillRect(bx,290-bh,bw,bh+20);
    c.fillStyle=L?'#ffc46b':'#e8708a';for(let a=0;a<4;a++)for(let b=0;b<bh/11;b++)if(h2(i*9+a,b+L*50)>.62)c.fillRect(bx+4+a*7,294-bh+b*11,3,4)}
  c.fillStyle=G(c,300,40,400,290,'#d9b8ff','#5b2a6c','#1b0a24');c.beginPath();c.moveTo(312,300);c.quadraticCurveTo(300,140,318,48);c.quadraticCurveTo(350,150,382,48);c.quadraticCurveTo(400,140,388,300);c.fill();
  c.fillStyle='#ff3b62';c.fillRect(319,50,62,6);
  c.fillStyle=G(c,150,80,170,300,'#ffd9a0','#6a2f3c');c.beginPath();c.moveTo(160,78);c.lineTo(188,300);c.lineTo(132,300);c.fill();c.fillStyle='#ffe28a';c.beginPath();c.arc(160,128,9,0,7);c.fill();
  c.fillStyle='#0d0612';c.fillRect(0,300,640,60);
  for(let i=0;i<22;i++){const s=i%2?1:-1,u=((h1(i)+s*t*.25*(1+h1(i+3)))%1+1)%1;c.fillStyle=s>0?'#ff2b4a':'#ffe9c0';c.fillRect(u*760-60,312+(i%4)*11,46,3)}
  c.restore()}
const THS=[
 (c)=>riyadh(c,0,0,512,288,1),
 (c)=>{c.fillStyle=G(c,0,0,0,288,'#ffb35c','#ff6a3d','#7a2333');c.fillRect(0,0,512,288);c.fillStyle='#fff3cf';c.beginPath();c.arc(370,92,38,0,7);c.fill();['#d8622f','#a63f2b','#5e1f28'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.moveTo(0,190+i*30);c.bezierCurveTo(140,110+i*45,260,250+i*20,512,150+i*45);c.lineTo(512,288);c.lineTo(0,288);c.fill()})},
 (c)=>{c.fillStyle=G(c,0,0,0,288,'#1ba35a','#0a5a35');c.fillRect(0,0,512,288);for(let i=0;i<8;i+=2){c.fillStyle='#ffffff14';c.fillRect(i*64,0,64,288)}c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(24,24,464,240);c.beginPath();c.moveTo(256,24);c.lineTo(256,264);c.moveTo(308,144);c.arc(256,144,52,0,6.3);c.stroke();icon(c,'sports-soccer',256,144,96)},
 (c)=>{c.fillStyle=G(c,0,0,512,288,'#090a24','#30127a','#d02a8c');c.fillRect(0,0,512,288);c.fillStyle=G(c,180,60,340,230,'#ffd1a1','#ff5f8a','#5a1b9c');c.beginPath();c.arc(260,144,84,0,7);c.fill();c.strokeStyle='#ffe3c4';c.lineWidth=9;c.beginPath();c.ellipse(260,144,142,30,-.3,0,7);c.stroke()},
 (c)=>{c.fillStyle='#101418';c.fillRect(0,0,512,288);const k=['#ff5f7a','#7ad7ff','#ffd36b','#8bffa9','#d59bff'];for(let i=0;i<10;i++){let x=30+(i%4)*24;for(let j=0;j<4;j++){const w=30+h2(i,j)*80;c.fillStyle=k[(i+j)%5];rr(c,x,22+i*25,w,11,5);c.fill();x+=w+12}}},
 (c)=>{c.fillStyle=G(c,0,0,512,288,'#ff3d2e','#ff9a1f');c.fillRect(0,0,512,288);c.fillStyle='#fff';c.beginPath();c.arc(256,144,104,0,7);c.fill();c.fillStyle='#ffcf5a';c.beginPath();c.arc(256,144,82,0,7);c.fill();for(let i=0;i<12;i++){c.fillStyle=i%3?'#d8301f':'#3fa34a';c.beginPath();c.arc(256+Math.cos(i*2.4)*(18+i*4.5),144+Math.sin(i*2.4)*(18+i*4.5),12,0,7);c.fill()}},
 (c)=>{c.fillStyle=G(c,0,0,0,288,'#0e2f57','#3d8fc9','#d3f0ff');c.fillRect(0,0,512,288);['#5b7fa6','#33587f','#14304f'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.moveTo(0,288);for(let x=0;x<=512;x+=64)c.lineTo(x,(x/64+i)%2?90+i*45+h2(x,i)*30:190+i*25);c.lineTo(512,288);c.fill()})},
 (c)=>{c.fillStyle=G(c,0,0,512,288,'#1a0033','#6b00c9');c.fillRect(0,0,512,288);for(let i=0;i<24;i++){const h=30+h1(i*3)*190;c.fillStyle=`hsl(${290+i*4},100%,65%)`;rr(c,18+i*20,144-h/2,11,h,5);c.fill()}},
 (c)=>{c.fillStyle=G(c,0,0,0,288,'#200a10','#7a0f22');c.fillRect(0,0,512,288);c.fillStyle='#ff1f3d';c.beginPath();c.moveTo(50,200);c.quadraticCurveTo(90,150,180,145);c.quadraticCurveTo(250,85,350,140);c.quadraticCurveTo(450,150,470,200);c.closePath();c.fill();c.fillStyle='#1b2430';c.beginPath();c.moveTo(195,145);c.quadraticCurveTo(250,102,325,143);c.fill();for(const x of [135,385]){c.fillStyle='#0a0a0a';c.beginPath();c.arc(x,203,36,0,7);c.fill();c.fillStyle='#c8c8c8';c.beginPath();c.arc(x,203,18,0,7);c.fill()}},
 (c)=>{c.fillStyle=G(c,0,0,512,288,'#0aa5a0','#0d3b78');c.fillRect(0,0,512,288);icon(c,'stadia-controller',256,140,210)},
 (c)=>{c.fillStyle=G(c,0,0,0,288,'#8fe3ff','#1287c4','#063a66');c.fillRect(0,0,512,288);for(let i=0;i<5;i++){c.fillStyle=`rgba(255,255,255,${.12+i*.07})`;c.beginPath();c.moveTo(0,120+i*34);for(let x=0;x<=512;x+=8)c.lineTo(x,120+i*34+Math.sin(x/50+i*2)*16);c.lineTo(512,288);c.lineTo(0,288);c.fill()}},
 (c)=>{c.fillStyle=G(c,0,0,512,288,'#ffe14d','#ff9f1a');c.fillRect(0,0,512,288);c.fillStyle='#ffc79a';c.beginPath();c.arc(400,130,58,0,7);c.fill();c.fillStyle='#2a1710';c.beginPath();c.arc(400,112,62,3.1,6.3);c.fill();c.fillStyle='#d11a3d';rr(c,315,200,170,120,50);c.fill();txt(c,'صدمة!',34,104,88,700,'#111');txt(c,'24 ساعة',36,196,50,700,'#d11a3d')},
 (c)=>{for(let i=0;i<8;i++)for(let j=0;j<5;j++){c.fillStyle=(i+j)%2?'#e9d7b8':'#8a5b3c';c.fillRect(i*64,j*64-10,64,64)}c.fillStyle='#161616';c.beginPath();c.arc(256,90,34,0,7);c.fill();c.fillRect(236,110,40,90);rr(c,200,196,112,36,10);c.fill()},
 (c)=>{c.fillStyle=G(c,0,0,512,288,'#06261c','#12805a');c.fillRect(0,0,512,288);c.strokeStyle='#5dffb0';c.lineWidth=9;c.lineJoin='round';c.beginPath();c.moveTo(20,230);[190,205,140,160,90,110,40].forEach((y,i)=>c.lineTo(90+i*65,y));c.stroke()},
 (c)=>{c.fillStyle=G(c,0,0,0,288,'#02020c','#0b1c4d');c.fillRect(0,0,512,288);for(let i=0;i<90;i++){c.fillStyle='#fff';c.globalAlpha=h1(i);c.fillRect(h1(i+1)*512,h1(i+400)*288,2.5,2.5)}c.globalAlpha=1;icon(c,'rocket-launch',256,144,170)},
 (c)=>{c.fillStyle=G(c,0,0,512,288,'#ff2d55','#7a0bd0');c.fillRect(0,0,512,288);icon(c,'mic',130,144,180);txt(c,'مباشر',225,112,84,700);txt(c,'بودكاست',227,198,46,500,'#ffd6e6')},
];
export let atlas,thumbs=[];
export function buildThumbs(){atlas=mk(2048,1152);const a=atlas.getContext('2d');
  THS.forEach((f,i)=>{const t=mk(512,288),c=t.getContext('2d');f(c);
    const d=['12:04','7:24','8:31','مباشر','21:10','0:58','15:22','3:45'][i%8];c.font=F(26,700);const w=c.measureText(d).width+18;c.fillStyle=d==='مباشر'?'#ff0033':'#000c';rr(c,500-w,244,w,34,7);c.fill();txt(c,d,509-w,262,26,700);
    thumbs.push(t);a.drawImage(t,(i%4)*512,(i>>2)*288)})}
