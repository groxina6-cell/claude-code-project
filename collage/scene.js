// Collage reel: paper cut-outs and animated Arabic words over a speaker. Times are seconds in the source clip.
export const FPS=25,ST=63.96,END=100.2,W=1080,H=1920;
const RED='#d8191c',INK='#171514',PAP='#ebe1c9',CR='#f3ecdb',HANDLE='@YBH.100';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),out=x=>1-Math.pow(1-x,4),io=x=>x<.5?16*x**5:1-Math.pow(-2*x+2,5)/2,back=x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},mix=(a,b,x)=>a+(b-a)*x;
const I={},IC={};let paper,grain,g;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const img=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
export async function init(){const f=new FontFace('A','url(/out/c/Alexandria.ttf)',{weight:'100 900'});document.fonts.add(await f.load());
 for(const n of['camera','chair','bell','heartL','heartR','flowers'])I[n]=await img(`/out/c/obj/${n}.png`);
 const fl=cv(I.flowers.width*.475|0,I.flowers.height);fl.getContext('2d').drawImage(I.flowers,0,0);I.flowers=fl;
 const ic=await(await fetch('/out/c/icons.json')).json();for(const k in ic)for(const[c,h]of[['i',INK],['c',CR],['r',RED]])IC[k+c]=await img('data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 24 24" color="${h}">${ic[k]}</svg>`));
 let s=7;const rn=()=>(s=s*16807%2147483647)/2147483647;const mk=(a,sc)=>{const c=cv(W,H),x=c.getContext('2d'),t=cv(W/sc|0,H/sc|0),y=t.getContext('2d'),d=y.createImageData(t.width,t.height);for(let i=0;i<d.data.length;i+=4){const v=rn()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=a}y.putImageData(d,0,0);x.drawImage(t,0,0,W,H);return c};
 grain=[mk(20,1),mk(20,1),mk(20,1)];paper=mk(16,3)}
export async function load(f){const n=String(f).padStart(4,'0');I.ft=await img(`/out/c/ft/${n}.jpg`)||I.ft;I.mt=await img(`/out/c/mt/${n}.webp`)}
// ---- helpers
const sp=(o,x,y,h,r=0,a=1,sx=1)=>{const w=o.width/o.height*h;g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(r);g.scale(sx,1);g.shadowColor='rgba(0,0,0,.42)';g.shadowBlur=34;g.shadowOffsetX=-14;g.shadowOffsetY=26;g.drawImage(o,-w/2,-h/2,w,h);g.restore()};
const disc=(x,y,r,c)=>{if(r<=0)return;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const rr=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
// words: [text,time,...]; each one rises out of a blur when it is said. align: x is the centre
function line(t,ws,x,y,sz,wt,col,{sh=0,mode='c',mw=900}={}){g.save();g.font=`${wt} ${sz}px A`;g.direction='rtl';g.textAlign='right';g.textBaseline='alphabetic';let sw=sz*.27,wd=ws.map(w=>g.measureText(w[0]).width),tot=wd.reduce((a,b)=>a+b,0)+sw*(ws.length-1);if(tot>mw){const q=mw/tot;sz*=q;sw*=q;tot=mw;wd=wd.map(v=>v*q);g.font=`${wt} ${sz}px A`}let X=mode=='c'?x+tot/2:x;
 ws.forEach((w,i)=>{const p=P(t,w[1]-.12,.42);if(p>0){const e=out(p);g.save();g.globalAlpha*=cl(p*2.2);g.fillStyle=w[2]||col;if(e<.985)g.filter=`blur(${((1-e)*sz*.2).toFixed(1)}px)`;if(sh){g.shadowColor=`rgba(0,0,0,${sh})`;g.shadowBlur=26;g.shadowOffsetY=5}g.fillText(w[0],X,y+(1-e)*sz*.42);g.restore()}X-=wd[i]+sw});g.restore()}
const lbl=(s,x,y,sz,c,al='left',wt=500)=>{g.font=`${wt} ${sz}px A`;g.direction=/[\u0600-\u06ff]/.test(s)?'rtl':'ltr';g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
const star=(x,y,r,c)=>{g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke();g.beginPath();g.arc(x,y,r*.45,0,7);g.stroke()};
const xx=(x,y,r,c,a)=>{g.save();g.translate(x,y);g.rotate(a+.785);g.strokeStyle=c;g.lineWidth=2.5;g.strokeRect(-r,-r*.32,2*r,r*.64);g.strokeRect(-r*.32,-r,r*.64,2*r);g.restore()};
function bg(c,t,a){g.fillStyle=c;g.fillRect(-60,-60,W+120,H+120);if(c==INK){const q=g.createRadialGradient(540,620,40,540,620,760);q.addColorStop(0,'rgba(110,88,62,.62)');q.addColorStop(1,'rgba(60,45,30,0)');g.fillStyle=q;g.fillRect(-60,-60,W+120,H+120)}g.drawImage(paper,-60,-60,W+120,H+120)}
function furn(t,a,fg,ac){const e=out(P(t,a+.1,.5));g.save();g.globalAlpha=e;g.strokeStyle=fg;g.fillStyle=fg;const y=205;disc(82,y,11,fg);g.fillRect(104,y-11,22,22);g.lineWidth=2.5;g.strokeRect(140,y-22,206,44);lbl('قروب العائلة',243,y+2,24,fg,'center');
 lbl(HANDLE,70,1836,26,fg);g.lineWidth=2;g.globalAlpha=e*.5;g.beginPath();g.moveTo(60,420);g.lineTo(60,420+480*e);g.stroke();g.globalAlpha=e;star(985,1800,20,fg);xx(955,655,24,ac,t*.35);disc(120,690,24*e,ac);g.restore()}
function phone(x,y,h,r,kind,t){const w=h*.49;g.save();g.translate(x,y);g.rotate(r);g.scale(h/1000,h/1000);g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=50;g.shadowOffsetX=-22;g.shadowOffsetY=36;const b=g.createLinearGradient(-245,0,245,0);[[0,'#f3ecdb'],[.03,'#4a4744'],[.08,'#1b1918'],[.92,'#2b2826'],[.965,'#d8d0bf'],[1,'#575350']].forEach(q=>b.addColorStop(...q));g.fillStyle=b;g.beginPath();g.roundRect(-245,-500,490,1000,76);g.fill();g.restore();
 g.beginPath();g.roundRect(-218,-474,436,948,54);g.clip();g.fillStyle='#e9e2d0';g.fillRect(-218,-474,436,948);
 if(kind=='chat'){rr(-218,-474,436,150,0,'#242120');disc(150,-388,34,'#cfc6b2');lbl('العائلة',98,-398,34,CR,'right',700);lbl('الكل شاف الرسالة',98,-362,20,'#b9b09c','right');
  const p=out(P(t,68,.4));g.save();g.globalAlpha=p;g.translate(0,(1-p)*50);rr(-168,-290,350,360,30,'#fffaf0');g.save();g.beginPath();g.roundRect(-150,-272,314,262,20);g.clip();g.fillStyle=RED;g.fillRect(-150,-272,314,262);g.drawImage(I.flowers,-62,-258,I.flowers.width/I.flowers.height*330,330);g.restore();lbl('وش رايكم؟',158,32,32,INK,'right',600);g.restore();
  const q=out(P(t,69.1,.4));g.save();g.globalAlpha=q;rr(-20,100,202,74,28,'#fffaf0');lbl('وينكم؟',158,139,32,INK,'right',600);g.restore();
  g.globalAlpha=.55*out(P(t,69.7,.4));g.setLineDash([14,12]);g.strokeStyle='#6b6456';g.lineWidth=4;g.beginPath();g.roundRect(-186,224,250,76,28);g.stroke();g.setLineDash([]);g.globalAlpha=1;rr(-190,386,330,60,30,'#fffaf0');disc(180,416,28,RED)}
 else{lbl('المحادثات',186,-396,42,INK,'right',800);[['أمي','chair'],['أبوي','camera']].forEach(([n],i)=>{const p=out(P(t,81.35+i*.25,.45)),Y=-250+i*250;g.save();g.globalAlpha=p;g.translate((1-p)*90,Y);rr(-196,-95,392,206,34,'#fffaf0');disc(128,8,54,i?'#2a2725':RED);g.fillStyle=CR;g.beginPath();g.arc(128,-6,19,0,7);g.fill();g.beginPath();g.arc(128,56,34,Math.PI,0);g.fill();lbl(n,52,-18,44,INK,'right',800);lbl('غير متصل',52,38,28,'#857c6b','right');disc(-150,8,13,'#c4bba6');g.restore()});for(let i=0;i<2;i++){rr(-196,260+i*110,392,84,26,'rgba(255,250,240,.6)')}}
 g.restore()}
const top=(t,a,b,c1,o={})=>{line(t,a,540,375,72,500,c1,o);line(t,b,540,545,o.sz||136,800,c1,o)};
// ---- posters
const S={
 noreply(t){const a=67.88;bg(INK,t,a);furn(t,a,CR,RED);const e=back(P(t,a,.55));disc(540,1190,445*e,RED);phone(545,1225+(1-out(P(t,a,.6)))*500,1080,-.09+Math.sin(t*.9)*.012,'chat',t);top(t,[['لكن',68.05],['للأسف',68.8]],[['لا',69.65],['يوجد',69.82],['ردود.',70.22]],CR)},
 rose(t){const a=71.05;bg(PAP,t,a);furn(t,a,INK,RED);disc(540,1200,430*back(P(t,a,.5)),RED);sp(I.flowers,540,1190+(1-out(P(t,a+.05,.6)))*600,1130,.03*Math.sin(t*1.6)-.03);top(t,[['ولو',71.2],['مجاملة',71.45]],[['بورود.',72.45]],INK,{sz:160})},
 online(t){const a=81.05;bg(INK,t,a);furn(t,a,CR,RED);const e=out(P(t,a,.7));g.strokeStyle='rgba(243,236,219,.8)';g.lineWidth=3;g.beginPath();g.arc(1010,120,330,0,7);g.stroke();disc(1010+330*Math.cos(2.2+t*.12),120+330*Math.sin(2.2+t*.12),24,RED);
  phone(560,1390+(1-e)*600,1330,.1+Math.sin(t)*.01,'list',t);top(t,[['ستتمنى',81.35],['أن',81.98],['ترى',82.28]],[['أحدهما',82.6],['متصل.',83.38,'#ff3b35']],CR)},
 bell(t){const a=83.95;bg(RED,t,a);furn(t,a,CR,INK);disc(540,1190,440*back(P(t,a,.5)),INK);const d=1-cl((t-84.1)/1.9),sw=.3*d*d*Math.sin((t-84.1)*15);g.save();g.translate(540,790+(1-out(P(t,a,.5)))*-700);g.rotate(sw);sp(I.bell,0,390,790);g.restore();
  for(let i=0;i<3;i++)for(const s of[-1,1]){g.save();g.globalAlpha=cl(d*1.3-i*.25)*(.55+.45*Math.sin(t*30+i));g.strokeStyle=CR;g.lineWidth=9;g.lineCap='round';g.beginPath();g.arc(540,1160,455+i*42,s>0?-.42:Math.PI-.22,s>0?.22:Math.PI+.42);g.stroke();g.restore()}
  top(t,[['وستصمت',84.12],['تلك',84.85]],[['الإشعارات.',85.15]],CR)},
 small(t){const a=92.08;bg(PAP,t,a);furn(t,a,INK,RED);disc(540,1220,400*back(P(t,a+.05,.55)),RED);const e=out(P(t,a+.05,.6));g.save();g.globalAlpha=.35*e;g.filter='blur(16px)';g.fillStyle='#000';g.beginPath();g.ellipse(520,1668,280,26,0,0,7);g.fill();g.restore();sp(I.chair,540,1245+(1-e)*600,880,0);
  g.save();g.globalAlpha=.09;line(t,[['فقدهم',94.35]],540,1790,330,900,INK,{mw:1300});g.restore();line(t,[['يتمان:',92.28,RED],['يتم',93.1],['أصغر',93.38]],540,375,80,600,INK);line(t,[['وهو',94.12],['فقدهم.',94.38]],540,555,150,800,INK)},
 big(t){const a=95.12;bg(RED,t,a);furn(t,a,CR,INK);disc(540,1050,400*back(P(t,a+.05,.5)),INK);const e=back(P(t,a+.05,.55)),b=out(P(t,96.7,.5)),dr=P(t,96.7,3.5),h=560*e;if(h>5){const j=b*(46+dr*14);sp(I.heartL,540-h*.21-j,1065+b*10,h,-.13*b);sp(I.heartR,540+h*.21+j,1065+b*24+dr*16,h,.17*b)}
  line(t,[['ويتم',95.28],['أكبر',95.7]],540,370,80,600,CR);line(t,[['وهو',96.7],['فقد',97.12]],540,545,150,800,CR);const z=1+.35*(1-out(P(t,97.98,.45)));g.save();g.translate(540,1690);g.scale(z,z);line(t,[['رضاهم.',98.08]],0,0,318,900,CR,{mw:985});g.restore()}};
// ---- speaker shots
const foot=()=>g.drawImage(I.ft,0,0,W,H),man=()=>I.mt&&g.drawImage(I.mt,0,0,W,H);
function card(t,a,x,y,w,h,r,c,txt,ic,z){const p=P(t,a-.1,.34);if(p<=0)return;const e=out(p),s=1+.7*(1-e),q=io(P(t,78.42+z*.035,.42));g.save();g.globalAlpha=cl(p*4);g.translate(x+q*(z%2?700:-700),y+q*900);g.rotate(r+(1-e)*.25+q*.9);g.scale(s,s);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=30+60*(1-e);g.shadowOffsetY=16+50*(1-e);g.fillStyle=c;g.beginPath();const n=9;g.moveTo(-w/2,-h/2);for(let i=1;i<=n;i++)g.lineTo(-w/2+w*i/n,-h/2+((i*37+z*13)%7-3)*1.6);g.lineTo(w/2+4,h/2);for(let i=n;i>=0;i--)g.lineTo(-w/2+w*i/n,h/2+((i*29+z*17)%9-4)*2);g.closePath();g.fill();g.shadowColor='transparent';const fc=c==PAP?INK:CR,k=c==PAP?'r':'c';g.clip();g.drawImage(paper,-w/2,-h/2);g.drawImage(IC[ic+k],-w/2+34,-h*.34,h*.68,h*.68);lbl(txt,w/2-44,6,h*.47,fc,'right',800);g.restore()}
function speak(t){foot();
 if(t<66.1){const a=64.1;disc(556,610,312*back(P(t,a,.5)),RED);man();const e=out(P(t,64.35,.55));line(t,[['وهذه',64.2],['الصورة',64.5]],540,135,64,600,INK);line(t,[['قد',65.05],['تعجبهم',65.2]],540,268,116,900,INK);sp(I.camera,835,1420+(1-e)*900,980,.05+.02*Math.sin(t*2));disc(150,250,22*e,RED);star(935,330,20,INK)}
 else if(t<68.4){const e=back(P(t,66.12,.45));g.save();g.translate(540,1480);g.rotate(-.045);g.scale(e,e);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=40;g.shadowOffsetY=24;rr(-400,-250,800,500,4,RED);g.shadowColor='transparent';g.drawImage(paper,0,0,800,500,-400,-250,800,500);g.fillStyle=RED;g.strokeStyle='rgba(23,21,20,.55)';g.lineWidth=2;g.strokeRect(-425,-225,800,500);
   g.save();g.translate(-300,-250);g.rotate(-.1+.03*Math.sin(t*3));rr(-150,-105,300,210,14,INK);disc(0,0,62,CR);g.drawImage(IC.playr,-52,-52,104,104);g.restore();line(t,[['وهذا',66.05],['المقطع',66.35]],90,-40,76,500,CR);line(t,[['قد',66.72],['يضحكهم',66.9]],0,140,130,800,CR,{mw:690});g.restore()}
 else if(t<81.2){if(t>80.1&&t<81.2){disc(556,610,312*back(P(t,80.12,.4)),RED);man()}
  [[73.42,390,960,640,226,-.05,RED,'اشكر','heart'],[74.3,710,1225,680,226,.04,INK,'اضحك','laugh'],[75.15,370,1450,600,210,-.035,PAP,'علّق','chat'],[75.95,700,1660,700,220,.05,RED,'تجاوب','reply'],[76.9,420,1130,680,226,.06,PAP,'أرسل','send'],[77.7,560,1400,800,260,-.04,INK,'اسألهم','ask']].forEach((c,i)=>card(t,...c,i));
  line(t,[['واسأل',78.8],['عنهم',79.12]],540,1475,78,600,'#fff',{sh:.75});line(t,[['فيوما',79.85],['ما..',80.32]],540,1680,160,900,'#fff',{sh:.75})}
 else if(t<89.44){const N=[[250,430,-.08,86.45],[850,760,.06,86.75],[190,800,.05,87.05],[880,1130,-.05,87.35],[220,1180,-.06,87.65],[870,400,.08,87.95],[250,1500,.04,88.2],[850,1470,.05,88.45]];
   N.forEach(([x,y,r,a],i)=>{const p=P(t,a,.42);if(p<=0)return;const e=back(p);g.save();g.globalAlpha=cl(p*3);g.translate(x,y-(1-e)*420);g.rotate(r+.015*Math.sin(t*2+i));g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;g.shadowOffsetY=16;rr(-190,-78,380,156,22,i%3==1?RED:PAP);g.shadowColor='transparent';const c=i%3==1?'c':'r',k=i%3==1?CR:INK;g.drawImage(IC['bell'+c],96,-40,80,80);lbl(i%2?'أبوي':'أمي',84,-26,38,k,'right',800);g.globalAlpha*=.4;rr(-130,18,214,16,8,k);g.restore()});man();
   const q=g.createLinearGradient(0,1300,0,1920);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.7)');g.fillStyle=q;g.fillRect(0,1300,W,620);line(t,[['التي',86.6],['طالما',87.15]],540,1550,78,600,'#fff',{sh:.7});line(t,[['تجاهلتها.',88.3]],540,1735,160,900,'#fff',{sh:.7})}
 else{disc(556,610,312*back(P(t,89.44,.5)),INK);man();line(t,[['وستعلم',89.5],['حينها',90.0]],540,135,64,600,INK);line(t,[['أن',91.08],['اليتم',91.3]],540,272,124,900,INK);star(935,330,20,INK);disc(150,250,22,INK)}}
// ---- timeline: [start,scene,entry direction]
const Q=[[0,speak],[67.88,S.noreply,1],[71.05,S.rose,-1],[73.2,speak,1],[81.05,S.online,1],[83.95,S.bell,-1],[86.42,speak,1],[92.08,S.small,1],[95.12,S.big,-1]];
export const cuts=Q.slice(1).map(q=>q[0]);
function put(q,t){const a=q[0]||64,z=q[1]==speak?1:1+.035*cl((t-a)/3.5);g.save();if(z>1){g.translate(540,960);g.scale(z,z);g.translate(-540,-960)}q[1](t);g.restore()}
export function draw(c,t){g=c;g.globalAlpha=1;let i=Q.length-1;while(i&&t<Q[i][0]-.17)i--;const q=Q[i],p=i?io(P(t,q[0]-.17,.34)):1;if(p<1){const d=q[2]*H;g.save();g.translate(0,-p*d);put(Q[i-1],t);g.restore();g.save();g.translate(0,(1-p)*d);g.beginPath();g.rect(0,0,W,H);g.clip();put(q,t);g.restore()}else put(q,t)}
export const fin=(c,f)=>{c.globalAlpha=1;c.drawImage(grain[f%3],0,0)};
export const whip=t=>cuts.some(c=>Math.abs(t+.02-c)<.21);
