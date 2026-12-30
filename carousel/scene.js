// Flat "guide page" look: off-white and black pages, one red, heavy Kufam headlines set to the right, a label on top and
// a page number at the bottom. The pages swipe like a carousel. Every scene is a function of time only.
export const FPS=25,ST=63.96,END=104.9;
const W=1080,H=1920,RED='#e8322b',INK='#141414',PG='#f2f0eb',CARD='#fbfaf7',EDGE='#dcd7cd',GR='#6b6760',GR2='#9a958c',YEL='#f5a61d',D1='#1d1d1d',D2='#2a2a2a',D3='#363636';
const HANDLE='@YBH.100',LRO='\u2066',PDI='\u2069',L=76,R=1004,PAGES=10;
let g,SIGN,IC={},man=null,bright=null;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),out=p=>1-(1-p)**4,io=p=>p<.5?8*p**4:1-(-2*p+2)**4/2,back=p=>p<=0?0:1+2.4*(p-1)**3+1.4*(p-1)**2,mix=(a,b,k)=>a+(b-a)*k,ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lerp=(a,b,k)=>{const x=hex(a),y=hex(b);return`rgb(${x.map((v,i)=>Math.round(mix(v,y[i],k)))})`};
const img=u=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
export async function init(){
 const F=[['K','Kufam','400 900'],['X','Plex-Regular','400'],['X','Plex-Medium','500'],['X','Plex-SemiBold','600'],['X','Plex-Bold','700']];
 for(const[n,u,w]of F)document.fonts.add(await new FontFace(n,`url(/out/k/${u}.ttf)`,{weight:w}).load());
 SIGN=(await(await fetch('/out/c/sign.json')).json()).name;const ic=await(await fetch('/out/c/icons.json')).json();
 for(const k in ic)for(const[n,c]of[['r',RED],['i',INK],['w',PG]])IC[k+n]=await img('data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 24 24" color="${c}">${ic[k]}</svg>`));
 bright=document.createElement('canvas');bright.width=W;bright.height=H}
// the speaker, cut out; bits of the yellow wall left under the arms are cleared, and the two darker side shots are lifted a little so that they sit with the others
export async function load(f){const m=await img(`/out/k/mt/${String(f).padStart(4,'0')}.webp`);man=m;if(m){const c=bright.getContext('2d');c.clearRect(0,0,W,H);c.filter=f>=54&&f<112||f>=240&&f<404?'brightness(1.22) contrast(1.04)':'none';c.drawImage(m,0,0,W,H);c.filter='none';
 if(f<54||f>=404&&f<507||f>=637){const y0=780,d=c.getImageData(0,y0,W,H-y0),a=d.data;for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const R0=a[i],G0=a[i+1],B0=a[i+2],q=(R0-B0)/(R0+1),h=(G0-B0)/(R0-B0+1);if(q>.42&&h>.52)a[i+3]*=1-cl((q-.42)/.14)}c.putImageData(d,0,y0)}}}
// ---- helpers
const rr=(x,y,w,h,r,c,s,lw=3)=>{if(w<=0||h<=0)return;g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}};
const disc=(x,y,r,c)=>{if(r>0){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}};
const font=(f,w,s)=>{g.font=`${w} ${s}px ${f}`;g.direction='rtl';g.textBaseline='alphabetic'};
const lbl=(s,x,y,z,c,al='right',w=500,f='X')=>{font(f,w,z);g.textAlign=al;g.fillStyle=c;g.fillText(s,x,y)};
const at=(x,y,k,fn,r=0)=>{if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.rotate(r);fn();g.restore()};
const icon=(n,x,y,s)=>IC[n]&&g.drawImage(IC[n],x-s/2,y-s/2,s,s);
// words rise from behind their own line as they are said: [[word,time,colour?],...]; off = when the line leaves upwards
function T(t,ws,y,o={}){const f=o.f||'K',w=o.w||900,al=o.al||'right';let z=o.z||132,x=o.x??R;font(f,w,z);const full=ws.map(q=>q[0]).join(' '),mw=o.mw||R-L;let tw=g.measureText(full).width;if(tw>mw){z*=mw/tw;font(f,w,z);tw=mw}
 if(al=='center')x+=tw/2;const sp=g.measureText(' ').width,k=o.off?io(P(t,o.off,.36)):0;if(k>=1)return;g.save();g.beginPath();g.rect(-W,y-z*1.3,W*3,z*1.86);g.clip();g.textAlign='right';
 for(const[s,a,c]of ws){const p=P(t,a-.12,.42);if(p>0){g.fillStyle=c||o.c||INK;g.globalAlpha=cl(p*5);g.fillText(s,x,y+(1-back(p))*z*1.15-k*z*1.9)}x-=g.measureText(s).width+sp}g.restore()}
function page(n,c,label){const dk=c!=PG,red=c==RED;g.fillStyle=c;g.fillRect(-4,-4,W+8,H+8);if(label)lbl(label,R,196,44,red?PG:RED,'right',800,'K');const nm=SIGN.split(' ').pop();if(n)lbl(nm,L,196,42,red||dk?PG:INK,'left',900,'K');
 g.fillStyle=red?'rgba(255,255,255,.35)':dk?'#383838':'#d6d4d0';g.fillRect(L,1764,R-L,2.5);const fc=red?'rgba(255,255,255,.85)':dk?GR2:GR;lbl('المقطع الأصلي '+LRO+HANDLE+PDI,R,1822,32,fc);if(n)lbl(ar(n)+' من '+ar(PAGES),L,1822,32,fc,'left')}
// speaker standing in a flat card, head above its top edge. h = [x,y] of the head top in the clip, to = where it goes
function speaker(x,y,w,h,c,hd,to,s,behind){rr(x,y,w,h,48,c);if(behind)behind();if(!man)return;g.save();g.beginPath();g.roundRect(x,y,w,h,48);g.rect(x,y-420,w,420+60);g.clip();g.translate(to[0]-hd[0]*s,to[1]-hd[1]*s);g.scale(s,s);g.drawImage(bright,0,0);g.restore()}
const FRONT=[556,340],SIDE=[590,80],SIDE2=[620,130],WIN=[515,370];
const person=(x,y,s,c,dash)=>{g.save();g.translate(x,y);g.scale(s,s);const d=()=>{g.beginPath();g.arc(0,-52,42,0,7);g.closePath();g.moveTo(-78,82);g.arc(0,82,78,Math.PI,0);g.closePath()};if(dash<1){g.fillStyle=c;g.globalAlpha=1-dash;d();g.fill()}if(dash>0){g.globalAlpha=dash;g.setLineDash([13,11]);g.strokeStyle=c;g.lineWidth=5;d();g.stroke()}g.restore()};
const bubble=(x,y,w,h,c,tail)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,tail>0?[34,34,8,34]:[34,34,34,8]);g.fill()};
// ---- pages
const S={};
S.picture=t=>{const a=63.96,b=66.12;page(1,PG,'قروب العائلة');
 T(t,[['وهذه',64.2],['الصورة',64.5]],400,{off:b-.22});T(t,[['قد',65.05],['تعجبهم.',65.2,RED]],560,{off:b-.18});
 T(t,[['وهذا',66.08],['المقطع',66.35]],400);T(t,[['قد',66.72],['يضحكهم.',66.9,RED]],560);
 const k=io(P(t,b-.17,.34)),Y=760,h=930;
 speaker(L,Y,R-L,h,t<b?RED:YEL,t<b?FRONT:SIDE,[540,Y-70],t<b?1:.95);
 const o=1-io(P(t,b-.2,.25));at(250,1500,back(P(t,64.4,.45))*o,()=>{rr(-150,-140,300,280,30,CARD);g.save();g.beginPath();g.roundRect(-126,-116,252,232,16);g.clip();g.fillStyle='#e9e5dd';g.fillRect(-126,-116,252,232);disc(62,-46+(1-out(P(t,64.7,.8)))*120,34,YEL);g.fillStyle=INK;g.beginPath();g.moveTo(-140,120);g.lineTo(-44,-22);g.lineTo(50,120);g.fill();g.fillStyle=RED;g.beginPath();g.moveTo(-10,120);g.lineTo(66,24);g.lineTo(150,120);g.fill();g.restore()});
 at(790,1490,back(P(t,66.3,.45)),()=>{rr(-190,-140,380,280,30,INK);for(let i=0;i<3;i++)disc(-150+i*30,-106,8,'#555');rr(-160,-80,320,190,16,D2);const q=1+.06*Math.sin((t-66.3)*9)*(1-P(t,66.6,1));disc(0,8,54*q,RED);g.fillStyle='#fff';g.beginPath();g.moveTo(-16,-18);g.lineTo(28,8);g.lineTo(-16,34);g.fill();rr(-160,122,320*P(t,66.4,1.5),6,3,RED)})};
S.noreply=t=>{const a=67.88;page(2,INK,'قروب العائلة');T(t,[['لكن',68.05],['للأسف',68.8]],315,{f:'X',w:500,z:64,c:'#e9e5dd'});T(t,[['لا',69.65],['يوجد',69.82]],490,{c:PG,z:140});T(t,[['ردود.',70.22,RED]],660,{z:160});
 const e=out(P(t,a+.02,.6)),y=780+(1-e)*160;rr(L,y,R-L,900,36,D1);g.fillStyle=D2;g.beginPath();g.roundRect(L,y,R-L,112,[36,36,0,0]);g.fill();for(let i=0;i<3;i++)disc(L+44+i*34,y+56,10,'#555');disc(R-62,y+56,34,RED);person(R-62,y+58,.27,PG,0);lbl('أمي',R-116,y+70,40,PG,'right',700);
 at(R-40,y+150,back(P(t,68.1,.4)),()=>{bubble(-400,0,400,330,D3,1);g.save();g.beginPath();g.roundRect(-382,18,364,230,20);g.clip();g.fillStyle='#e9e5dd';g.fillRect(-382,18,364,230);disc(-90,80,34,YEL);g.fillStyle=RED;g.beginPath();g.moveTo(-400,260);g.lineTo(-280,96);g.lineTo(-160,260);g.fill();g.fillStyle=INK;g.beginPath();g.moveTo(-250,260);g.lineTo(-140,150);g.lineTo(0,260);g.fill();g.restore();lbl('وش رايكم؟',-26,304,38,PG,'right',500)});
 at(R-40,y+506,back(P(t,69.05,.4)),()=>{bubble(-230,0,230,90,D3,1);lbl('وينكم؟',-28,60,38,PG,'right',500)});
 const q=P(t,69.55,.35),z=1-P(t,70.1,.3);g.save();g.globalAlpha=q;g.setLineDash([16,13]);rr(L+40,y+640,300,96,34,null,'#6a6a6a',4);g.setLineDash([]);g.globalAlpha=q*z;for(let i=0;i<3;i++)disc(L+150+i*40,y+688-9*Math.max(0,Math.sin(t*10-i*.9)),10,'#9a958c');g.restore();rr(L+40,y+792,R-L-180,72,36,D2);disc(R-76,y+828,36,'#3a3a3a')};
S.rose=t=>{const a=71.05;page(3,PG,'قروب العائلة');T(t,[['ولو',71.2],['مجاملة',71.45]],360,{f:'X',w:500,z:72});T(t,[['بورود.',72.42,RED]],600,{z:236});
 const e=back(P(t,a+.05,.5)),F=[[540,900,118,RED,0],[300,1010,96,YEL,.12],[785,1000,100,INK,.2],[410,1170,84,INK,.3],[675,1160,88,YEL,.36]],by=1330;
 F.forEach(([x,y,r,c,d])=>{const p=out(P(t,71.2+d,.75)),X=mix(540,x,p),Y=mix(by+60,y,p);g.strokeStyle=INK;g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(540,by+90);g.quadraticCurveTo(mix(540,x,.25),mix(by,Y,.55),X,Y);g.stroke();const sw=Math.sin(t*1.7+x)*.05;
  at(X,Y,back(P(t,71.5+d*1.6,.5)),()=>{for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.fillStyle=c;g.beginPath();g.ellipse(0,-r*.56,r*.36,r*.5,0,0,7);g.fill();g.restore()}disc(0,0,r*.3,c==YEL?INK:PG)},sw+(1-P(t,71.5+d*1.6,.6))*-.9)});
 g.save();g.translate(540,by+(1-e)*500);g.fillStyle=RED;g.beginPath();g.moveTo(-170,0);g.lineTo(170,0);g.lineTo(126,330);g.quadraticCurveTo(122,360,92,360);g.lineTo(-92,360);g.quadraticCurveTo(-122,360,-126,330);g.closePath();g.fill();rr(-190,-26,380,66,20,INK);g.restore()};
const DO=[['اشكر',73.42,'heart'],['اضحك',74.3,'laugh'],['علّق',75.15,'chat'],['تجاوب',75.95,'reply'],['أرسل',76.9,'send'],['اسألهم',77.7,'ask']];
S.list=t=>{let n=DO.filter(d=>t>=d[1]-.05).length;const m=io(P(t,78.36,.5));page(4,PG,m<.5?`${ar(Math.max(1,n))} من ${ar(6)}`:'قروب العائلة');
 const y=mix(330,790,m),h=mix(400,900,m),s=mix(.62,.95,m),fr=t>=80.12,f0=t<73.56;
 speaker(L,y,R-L,h,fr?YEL:RED,fr||f0?FRONT:SIDE2,[540,y-mix(56,74,m)],fr?1:f0?.78:s,()=>{});
 DO.forEach(([w,a,ic],i)=>{const q=io(P(t,78.3+(5-i)*.025,.36)),on=out(P(t,a-.08,.3)),cur=i==n-1&&t<78.3,k=cur?on:on*(1-out(P(t,(DO[i+1]||[0,99])[1]-.08,.3)));const Y=762+i*163+q*1200,g0=1+.035*Math.sin(Math.PI*P(t,a-.05,.3));
  if(Y>H)return;at(540,Y+70,g0,()=>{rr(-464,-70,928,143,34,lerp(CARD,INK,k),k>.5?null:EDGE,3);const x=392;disc(x,1,34,on>0?(k>.5?RED:INK):'#e4e0d8');if(on>0){const c=P(t,a,.22);g.strokeStyle='#fff';g.lineWidth=8;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x+14,-10);const c1=Math.min(1,c*2.4),c2=cl((c-.4)/.6);g.moveTo(x-15,2);g.lineTo(x-15+11*c1,2+12*c1);if(c2>0)g.lineTo(x-4+19*c2,14-26*c2);g.stroke()}
   g.save();g.globalAlpha=on;lbl(w,322+(1-on)*60,28,76,lerp(INK,PG,k),'right',900,'K');g.restore();at(-392,1,back(P(t,a+.06,.4)),()=>icon(ic+(k>.5?'w':'r'),0,0,84))})});
 T(t,[['واسأل',78.8],['عنهم',79.12]],420,{z:140});T(t,[['فيومًا',79.85,RED],['ما..',80.32,RED]],590,{z:140})};
S.online=t=>{const a=81.05;page(5,INK,'فيومًا ما');T(t,[['ستتمنى',81.35],['أن',81.98],['ترى',82.28]],318,{f:'X',w:500,z:72,c:'#e9e5dd'});T(t,[['أحدهما',82.6]],520,{c:PG,z:150});T(t,[['متصل.',83.38,RED]],690,{z:170});
 [['أمي',RED],['أبوي',YEL]].forEach(([n,c],i)=>{const e=out(P(t,a+.12+i*.14,.6)),y=840+i*400+(1-e)*220;g.save();g.globalAlpha=e;rr(L,y,R-L,350,40,D1,'#333');disc(R-170,y+175,115,c);person(R-170,y+185,.94,c==RED?PG:INK,0);lbl(n,R-330,y+165,92,PG,'right',900,'K');lbl('غير متصل',R-330,y+248,52,GR2);const u=((t-a)*.8+i*.4)%1;g.strokeStyle=GR2;g.globalAlpha=e*(1-u)*.8;g.lineWidth=4;g.beginPath();g.arc(L+110,y+175,22+u*46,0,7);g.stroke();g.globalAlpha=e;disc(L+110,y+175,20,GR2);g.restore()});};
S.bell=t=>{const a=83.95;page(6,PG,'فيومًا ما');T(t,[['وستصمت',84.12],['تلك',84.85]],360,{f:'X',w:500,z:76});T(t,[['الإشعارات.',85.15]],560,{z:190});
 const d=1-cl((t-84.05)/1.75),q=P(t,85.6,.4),c=lerp(INK,'#cbc6bc',q),e=out(P(t,a,.55)),sw=.34*d*d*Math.sin((t-84.05)*16);
 g.save();g.translate(540,800-(1-e)*500);for(let i=0;i<3;i++)for(const s of[-1,1]){g.save();g.globalAlpha=cl(d*1.6-i*.35-.12);g.strokeStyle=RED;g.lineWidth=16;g.lineCap='round';g.beginPath();g.arc(0,390,390+i*62-(i?0:10),s>0?-.3:Math.PI-.3,s>0?.3:Math.PI+.3);g.stroke();g.restore()}
 g.rotate(sw);disc(sw*-130,712,78,c);g.fillStyle=c;disc(0,28,46,c);g.beginPath();g.moveTo(-68,60);g.bezierCurveTo(-250,100,-262,300,-268,470);g.quadraticCurveTo(-276,570,-342,640);g.quadraticCurveTo(-352,690,-300,690);g.lineTo(300,690);g.quadraticCurveTo(352,690,342,640);g.quadraticCurveTo(276,570,268,470);g.bezierCurveTo(262,300,250,100,68,60);g.closePath();g.fill();g.restore();
 const n=Math.max(0,9-Math.floor(P(t,84.15,1.45)*9.99));at(770,960,back(P(t,a+.1,.4))*(1-io(P(t,85.62,.22)))*(1+.08*Math.max(0,1-((t-84.15)%.161)/.12)*(n?1:0)),()=>{disc(0,0,100,PG);disc(0,0,86,RED);lbl(ar(n),0,40,112,'#fff','center',900,'K')})};
S.ignored=t=>{const a=86.42;page(7,INK,'فيومًا ما');T(t,[['التي',86.6],['طالما',87.15]],372,{c:PG,z:132});T(t,[['تجاهلتها.',88.3,RED]],572,{z:160});
 const N=[[260,860,86.45],[820,1010,86.75],[250,1150,87.05],[830,1290,87.35],[260,1430,87.65],[820,1560,87.95],[800,800,88.2]];
 speaker(L,740,R-L,950,D2,WIN,[540,690],.98,()=>N.forEach(([x,y,b],i)=>{const p=P(t,b,.4);if(p>0)at(x,y-(1-out(p))*160,mix(.8,1,back(p)),()=>{g.globalAlpha=cl(p*4);rr(-172,-58,344,116,28,i%3==1?RED:CARD);const l=i%3==1,m=x<540?-1:1;disc(118*m,0,34,l?PG:RED);icon('bell'+(l?'r':'w'),118*m,0,44);lbl(i%2?'أبوي':'أمي',70*m,-2,38,l?PG:INK,m<0?'left':'right',700);rr(m<0?-70:-40,18,110,12,6,l?'rgba(255,255,255,.5)':'#d6d1c6')})}))};
S.know=t=>{page(8,PG,'حينها');T(t,[['وستعلم',89.5],['حينها',90]],325,{f:'X',w:500,z:76});T(t,[['أن',91.08],['اليتم',91.3,RED]],580,{z:195});speaker(L,770,R-L,920,INK,FRONT,[540,700],1,()=>{const e=out(P(t,91.2,.7));disc(540,968,292*e,RED)})};
const BIG=[400,1395];
S.small=t=>{page(9,PG,'يتمان');const o=93.02;T(t,[['يتمان:',92.28]],420,{z:170,off:o-.1});T(t,[['يتم',93.1],['أصغر',93.38]],400,{z:150});T(t,[['وهو',94.12],['فقدهم.',94.38,RED]],580,{z:150});
 const ring=(x,y,r,a)=>{const e=out(P(t,a,.6));if(e>0){g.save();g.translate(x,y);g.rotate(t*.12);g.setLineDash([22,18]);g.strokeStyle='#bdb8ae';g.lineWidth=5;g.beginPath();g.arc(0,0,r*e,0,7);g.stroke();g.restore()}};
 ring(780,930,215,92.3);ring(BIG[0],BIG[1],318,92.5);const e=back(P(t,93.2,.5));disc(780,930,215*e,INK);const f=P(t,94.3,.5),k=back(P(t,93.4,.45));at(780,940,k,()=>{person(-78,10-f*0,.9,PG,f);person(82,10,.9,PG,f)});
 const n=1-P(t,93.3,.3);g.save();g.globalAlpha=n*P(t,92.45,.3);lbl(ar(1),780,975,130,'#bdb8ae','center',900,'K');g.restore();g.save();g.globalAlpha=P(t,92.65,.3);lbl(ar(2),BIG[0],BIG[1]+66,190,'#bdb8ae','center',900,'K');g.restore()};
S.big=t=>{const a=95.12;page(10,RED,'يتمان');T(t,[['ويتم',95.28],['أكبر',95.7]],420,{z:160,c:PG});T(t,[['وهو',96.7],['فقد',97.12]],600,{z:150,c:PG});
 const e=back(P(t,95.5,.55)),b=out(P(t,96.72,.5)),dr=P(t,96.72,3.4),beat=1+.045*Math.max(0,Math.sin((t-95.6)*7))*(1-P(t,96.6,.1));
 const half=s=>{g.save();g.translate(s*(b*46+dr*16),b*(s>0?22:6)+dr*(s>0?14:0));g.rotate(s*.13*b);g.fillStyle=INK;g.beginPath();const z=[[0,-150],[34,-78],[-28,-14],[30,56],[-20,120],[0,215]];g.moveTo(...z[0]);z.slice(1).forEach(q=>g.lineTo(...q));g.bezierCurveTo(s*90,130,s*265,10,s*265,-120);g.bezierCurveTo(s*265,-250,s*80,-290,0,-150);g.closePath();g.fill();if(!b){g.strokeStyle=INK;g.lineWidth=5;g.stroke()}g.restore()};
 at(540,1010,e*beat*1.12,()=>{half(-1);half(1);if(b==0){g.fillStyle=INK;g.fillRect(-3,-148,6,350)}});
 const z=1+.3*(1-out(P(t,97.98,.4)));at(540,1640,z,()=>T(t,[['رضاهم.',98.08]],0,{x:0,al:'center',z:330,c:PG,mw:940}))};
// ---- closing page: a flat search bar types the name, then the page turns into a cover
S.sign=t=>{const a=99.75;page(0,INK,'');const go=io(P(t,101.72,.6)),en=back(P(t,a+.2,.5)),pr=1-.05*Math.sin(Math.PI*P(t,101.5,.24)),Y=mix(960,1420,go),wd=mix(900,640,go),hh=mix(180,130,go),k=hh/180;
 at(540,Y,en*pr,()=>{rr(-wd/2,-hh/2,wd,hh,hh/2,lerp(CARD,INK,go),go>.5?PG:null,4);const cx=-wd/2+hh/2,hit=P(t,101.52,.35);disc(cx,0,66*k,RED);if(hit>0&&hit<1){g.save();g.globalAlpha=1-hit;g.strokeStyle=RED;g.lineWidth=8;g.beginPath();g.arc(cx,0,66+60*hit,0,7);g.stroke();g.restore()}g.strokeStyle='#fff';g.lineWidth=9*k;g.lineCap='round';g.beginPath();g.arc(cx-5*k,-6*k,21*k,0,7);g.moveTo(cx+11*k,10*k);g.lineTo(cx+27*k,26*k);g.stroke();
  const n=Math.floor(P(t,100.35,.95)*SIGN.length+.001),s=SIGN.slice(0,n),X=wd/2-60*k,z=78*k;lbl(n?s:'ابحث',X,27*k,z,n?lerp(INK,PG,go):'#a8a399','right',700);const tw=n?g.measureText(s).width:-12;if(t<101.7&&(n&&n<SIGN.length||Math.sin(t*11)>0))rr(X-tw-16,-44,6,88,3,RED)});
 const W2=SIGN.split(' ');T(t,[[W2[0],102.05]],760,{z:250,c:PG});T(t,[[W2.slice(1).join(' '),102.25,RED]],1090,{z:330});const e=out(P(t,102.6,.6));rr(R-(R-L)*e,1230,(R-L)*e,6,3,'#383838')};
// ---- timeline: [start, scene, way in]; swipe = carousel to the next page, iris = [colour,x,y]
const Q=[[0,S.picture],[67.88,S.noreply,'swipe'],[71.05,S.rose,'swipe'],[73.2,S.list,'swipe'],[81.05,S.online,'swipe'],[83.95,S.bell,'up'],[86.42,S.ignored,[INK,540,1250]],[89.44,S.know,'swipe'],[92.08,S.small,'swipe'],[95.12,S.big,[RED,...BIG]],[99.75,S.sign,[INK,540,1010]]];
export function draw(c,t){g=c;g.globalAlpha=1;let i=Q.length-1;while(i&&t<Q[i][0]-.2)i--;const q=Q[i],p=i?P(t,q[0]-.2,.4):1;if(p>=1)return q[1](t);const w=q[2],prev=Q[i-1][1];
 if(typeof w=='string'){const e=io(p),dx=w=='swipe'?1:0,dy=dx?0:-1;g.fillStyle=INK;g.fillRect(0,0,W,H);g.save();g.translate(e*W*dx,e*H*dy);prev(t);g.restore();g.save();g.translate((e-1)*W*dx,(e-1)*H*dy);g.beginPath();g.rect(0,0,W,H);g.clip();q[1](t);g.restore();return}
 prev(t);const r=io(p)*1950;g.save();g.beginPath();g.arc(w[1],w[2],r,0,7);g.clip();q[1](t);g.restore()}
export const whip=t=>Q.slice(1).some(q=>Math.abs(t+.02-q[0])<.23)||t>66&&t<66.35||t>78.3&&t<78.95||t>101.68&&t<102.65;
