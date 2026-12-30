// Flat "guide page" look in calm colours: cream and deep teal pages, sage as the accent, sand and dusty rose beside it, heavy Kufam headlines set to the right, a label on top and
// a page number at the bottom. The pages swipe like a carousel. Every scene is a function of time only.
export const FPS=25,ST=63.96,END=104.9;
const W=1080,H=1920,RED='#4f8078',SOFT='#7ba499',LITE='#a8cdc1',INK='#26383a',PG='#f3f0e8',CARD='#fdfbf6',EDGE='#dcd8cb',GR='#6f7672',GR2='#a3b5ae',YEL='#e0c496',ROSE='#dba899',D1='#2f4446',D2='#3a5152',D3='#466061';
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
// The speaker, blended into the coloured card so that he does not look cut out: tighter and softer edges, one colour
// grade that shares the page's tones, the card's colour spilling onto the rim, a little grain and a soft shadow on the wall.
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},wall=f=>f<54?SOFT:f<112?ROSE:f<404?SOFT:f<507?YEL:f<637?D2:SOFT;
let near,far,shade;const LUT=[[0,[26,40,43]],[.28,[84,92,88]],[.62,[186,184,172]],[1,[252,247,236]]];
const tone=l=>{let i=1;while(i<3&&l>LUT[i][0])i++;const[a,x]=LUT[i-1],[b,y]=LUT[i],k=cl((l-a)/(b-a));return x.map((v,n)=>v+(y[n]-v)*k)},TONE=[...Array(256)].map((_,i)=>tone(i/255));
export async function load(f){const m=await img(`/out/k/mt/${String(f).padStart(4,'0')}.webp`);man=m;if(!m)return;near=near||mk();far=far||mk();shade=shade||mk();
 const o={willReadFrequently:true},c=bright.getContext('2d',o),n=near.getContext('2d',o),q=far.getContext('2d',o),z=shade.getContext('2d');
 for(const[x,b]of[[c,0],[n,2.2],[q,20]]){x.clearRect(0,0,W,H);x.filter=b?`blur(${b}px)`:'none';x.drawImage(m,0,0,W,H);x.filter='none'}
 const D=c.getImageData(0,0,W,H),d=D.data,A=n.getImageData(0,0,W,H).data,B=q.getImageData(0,0,W,H).data,side=f>=54&&f<112||f>=240&&f<404,win=f>=556&&f<637,front=!side&&!win,gain=side?1.27:win?1.1:1.02,wl=hex(wall(f));let sd=f*7919+1;
 for(let i=0;i<d.length;i+=4){let a=cl((A[i+3]/255-.52)/.4);a=a*a*(3-2*a);if(!a||!d[i+3]){d[i+3]=0;continue}
  let R0=d[i],G0=d[i+1],B0=d[i+2];if(front&&i>780*W*4){const u=(R0-B0)/(R0+1);if(u>.42&&(G0-B0)/(R0-B0+1)>.52)a*=1-cl((u-.42)/.14)}
  R0*=gain;G0*=gain;B0*=gain;const l=Math.min(255,.3*R0+.59*G0+.11*B0),t=TONE[l|0],w=(1-cl((B[i+3]/255-.5)/.46))*.5;sd=sd*16807%2147483647;const gr=(sd/2147483647-.5)*9;
  for(let k=0;k<3;k++){const v=[R0,G0,B0][k],x=t[k]*.42+v*.58;d[i+k]=x+(wl[k]*(.55+.45*l/255)-x)*(w+.07)+gr}
  d[i+3]=a*255}
 c.putImageData(D,0,0);z.clearRect(0,0,W,H);z.filter='blur(34px) brightness(0)';z.drawImage(bright,0,0);z.filter='none'}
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
function page(n,c,label){const dk=c!=PG,red=c==RED;g.fillStyle=c;g.fillRect(-4,-4,W+8,H+8);if(label)lbl(label,R,196,44,red?PG:dk?LITE:RED,'right',800,'K');const nm=SIGN.split(' ').pop();if(n)lbl(nm,L,196,42,red||dk?PG:INK,'left',900,'K');
 g.fillStyle=red?'rgba(255,255,255,.35)':dk?'#456062':'#d9d5c9';g.fillRect(L,1764,R-L,2.5);const fc=red?'rgba(255,255,255,.85)':dk?GR2:GR;lbl('المقطع الأصلي '+LRO+HANDLE+PDI,R,1822,32,fc);if(n)lbl(ar(n)+' من '+ar(PAGES),L,1822,32,fc,'left')}
// speaker standing in a flat card, head above its top edge. h = [x,y] of the head top in the clip, to = where it goes
function speaker(x,y,w,h,c,hd,to,s,behind){rr(x,y,w,h,48,c);g.save();g.beginPath();g.roundRect(x,y,w,h,48);g.clip();const sp=(cx,cy,r,a,b)=>{const q=g.createRadialGradient(cx,cy,20,cx,cy,r);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(x,y,w,h)};
 sp(x+w*.42,y+h*.3,w*.8,'rgba(255,250,238,.30)','rgba(255,250,238,0)');if(behind)behind();if(man){g.save();g.translate(to[0]-hd[0]*s,to[1]-hd[1]*s);g.scale(s,s);g.globalAlpha=.34;g.drawImage(shade,34,26);g.globalAlpha=1;g.drawImage(bright,0,0);g.restore()}
 const q=g.createLinearGradient(0,y+h-Math.min(330,h*.45),0,y+h),z=hex(c.startsWith('#')?c:SOFT).join();q.addColorStop(0,`rgba(${z},0)`);q.addColorStop(1,`rgba(${z},.62)`);g.fillStyle=q;g.fillRect(x,y,w,h);g.restore()}
const FRONT=[556,340],SIDE=[590,80],SIDE2=[620,130],WIN=[515,370];
const person=(x,y,s,c,dash)=>{const A=g.globalAlpha;g.save();g.translate(x,y);g.scale(s,s);const d=()=>{g.beginPath();g.arc(0,-52,42,0,7);g.closePath();g.moveTo(-78,82);g.arc(0,82,78,Math.PI,0);g.closePath()};if(dash<1){g.fillStyle=c;g.globalAlpha=A*(1-dash);d();g.fill()}if(dash>0){g.globalAlpha=A*dash;g.setLineDash([13,11]);g.strokeStyle=c;g.lineWidth=5;d();g.stroke()}g.restore()};
const bubble=(x,y,w,h,c,tail)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,tail>0?[34,34,8,34]:[34,34,34,8]);g.fill()};
// ---- pages
const S={};
S.picture=t=>{const a=63.96,b=66.12;page(1,PG,'قروب العائلة');
 T(t,[['وهذه',64.2],['الصورة',64.5]],400,{off:b-.22});T(t,[['قد',65.05],['تعجبهم.',65.2,RED]],560,{off:b-.18});
 T(t,[['وهذا',66.08],['المقطع',66.35]],400);T(t,[['قد',66.72],['يضحكهم.',66.9,RED]],560);
 const k=io(P(t,b-.17,.34)),Y=760,h=930;
 speaker(L,Y,R-L,h,t<b?SOFT:ROSE,t<b?FRONT:SIDE,[540,Y+56],t<b?1:.92);
 const o=1-io(P(t,b-.2,.25));at(250,1500,back(P(t,64.4,.45))*o,()=>{rr(-150,-140,300,280,30,CARD);g.save();g.beginPath();g.roundRect(-126,-116,252,232,16);g.clip();g.fillStyle='#e9e5dd';g.fillRect(-126,-116,252,232);disc(62,-46+(1-out(P(t,64.7,.8)))*120,34,YEL);g.fillStyle=INK;g.beginPath();g.moveTo(-140,120);g.lineTo(-44,-22);g.lineTo(50,120);g.fill();g.fillStyle=RED;g.beginPath();g.moveTo(-10,120);g.lineTo(66,24);g.lineTo(150,120);g.fill();g.restore()});
 at(790,1490,back(P(t,66.3,.45)),()=>{rr(-190,-140,380,280,30,INK);for(let i=0;i<3;i++)disc(-150+i*30,-106,8,'#6d8584');rr(-160,-80,320,190,16,D2);const q=1+.06*Math.sin((t-66.3)*9)*(1-P(t,66.6,1));disc(0,8,54*q,RED);g.fillStyle='#fff';g.beginPath();g.moveTo(-16,-18);g.lineTo(28,8);g.lineTo(-16,34);g.fill();rr(-160,122,320*P(t,66.4,1.5),6,3,RED)})};
S.noreply=t=>{const a=67.88;page(2,INK,'قروب العائلة');T(t,[['لكن',68.05],['للأسف',68.8]],315,{f:'X',w:500,z:64,c:'#e9e5dd'});T(t,[['لا',69.65],['يوجد',69.82]],490,{c:PG,z:140});T(t,[['ردود.',70.22,LITE]],660,{z:160});
 const e=out(P(t,a+.02,.6)),y=780+(1-e)*160;rr(L,y,R-L,900,36,D1);g.fillStyle=D2;g.beginPath();g.roundRect(L,y,R-L,112,[36,36,0,0]);g.fill();for(let i=0;i<3;i++)disc(L+44+i*34,y+56,10,'#6d8584');disc(R-62,y+56,34,ROSE);person(R-62,y+58,.27,INK,0);lbl('أمي',R-116,y+70,40,PG,'right',700);
 at(R-40,y+150,back(P(t,68.1,.4)),()=>{bubble(-400,0,400,330,D3,1);g.save();g.beginPath();g.roundRect(-382,18,364,230,20);g.clip();g.fillStyle='#e9e5dd';g.fillRect(-382,18,364,230);disc(-90,80,34,YEL);g.fillStyle=RED;g.beginPath();g.moveTo(-400,260);g.lineTo(-280,96);g.lineTo(-160,260);g.fill();g.fillStyle=INK;g.beginPath();g.moveTo(-250,260);g.lineTo(-140,150);g.lineTo(0,260);g.fill();g.restore();lbl('وش رايكم؟',-26,304,38,PG,'right',500)});
 at(R-40,y+506,back(P(t,69.05,.4)),()=>{bubble(-230,0,230,90,D3,1);lbl('وينكم؟',-28,60,38,PG,'right',500)});
 const q=P(t,69.55,.35),z=1-P(t,70.1,.3);g.save();g.globalAlpha=q;g.setLineDash([16,13]);rr(L+40,y+640,300,96,34,null,'#7f9995',4);g.setLineDash([]);g.globalAlpha=q*z;for(let i=0;i<3;i++)disc(L+150+i*40,y+688-9*Math.max(0,Math.sin(t*10-i*.9)),10,'#9a958c');g.restore();rr(L+40,y+792,R-L-180,72,36,D2);disc(R-76,y+828,36,'#466061')};
S.rose=t=>{const a=71.05;page(3,PG,'قروب العائلة');T(t,[['ولو',71.2],['مجاملة',71.45]],360,{f:'X',w:500,z:72});T(t,[['بورود.',72.42,RED]],600,{z:236});
 const e=back(P(t,a+.05,.5)),F=[[540,900,118,ROSE,0],[300,1010,96,YEL,.12],[785,1000,100,SOFT,.2],[410,1170,84,SOFT,.3],[675,1160,88,ROSE,.36]],by=1330;
 F.forEach(([x,y,r,c,d])=>{const p=out(P(t,71.2+d,.75)),X=mix(540,x,p),Y=mix(by+60,y,p);g.strokeStyle=INK;g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(540,by+90);g.quadraticCurveTo(mix(540,x,.25),mix(by,Y,.55),X,Y);g.stroke();const sw=Math.sin(t*1.7+x)*.05;
  at(X,Y,back(P(t,71.5+d*1.6,.5)),()=>{for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.fillStyle=c;g.beginPath();g.ellipse(0,-r*.56,r*.36,r*.5,0,0,7);g.fill();g.restore()}disc(0,0,r*.3,c==SOFT?PG:INK)},sw+(1-P(t,71.5+d*1.6,.6))*-.9)});
 g.save();g.translate(540,by+(1-e)*500);g.fillStyle=RED;g.beginPath();g.moveTo(-170,0);g.lineTo(170,0);g.lineTo(126,330);g.quadraticCurveTo(122,360,92,360);g.lineTo(-92,360);g.quadraticCurveTo(-122,360,-126,330);g.closePath();g.fill();rr(-190,-26,380,66,20,INK);g.restore()};
const DO=[['اشكر',73.42,'heart'],['اضحك',74.3,'laugh'],['علّق',75.15,'chat'],['تجاوب',75.95,'reply'],['أرسل',76.9,'send'],['اسألهم',77.7,'ask']];
S.list=t=>{let n=DO.filter(d=>t>=d[1]-.05).length;const m=io(P(t,78.36,.5));page(4,PG,m<.5?`${ar(Math.max(1,n))} من ${ar(6)}`:'قروب العائلة');
 const y=mix(330,790,m),h=mix(400,900,m),s=mix(.62,.95,m),fr=t>=80.12,f0=t<73.56;
 speaker(L,y,R-L,h,fr?YEL:SOFT,fr||f0?FRONT:SIDE2,[540,y+mix(24,56,m)],fr?1:f0?.62:s-.1*(1-m),()=>{});
 DO.forEach(([w,a,ic],i)=>{const q=io(P(t,78.3+(5-i)*.025,.36)),on=out(P(t,a-.08,.3)),cur=i==n-1&&t<78.3,k=cur?on:on*(1-out(P(t,(DO[i+1]||[0,99])[1]-.08,.3)));const Y=762+i*163+q*1200,g0=1+.035*Math.sin(Math.PI*P(t,a-.05,.3));
  if(Y>H)return;at(540,Y+70,g0,()=>{rr(-464,-70,928,143,34,lerp(CARD,INK,k),k>.5?null:EDGE,3);const x=392;disc(x,1,34,on>0?(k>.5?RED:INK):'#e6e2d6');if(on>0){const c=P(t,a,.22);g.strokeStyle='#fff';g.lineWidth=8;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x+14,-10);const c1=Math.min(1,c*2.4),c2=cl((c-.4)/.6);g.moveTo(x-15,2);g.lineTo(x-15+11*c1,2+12*c1);if(c2>0)g.lineTo(x-4+19*c2,14-26*c2);g.stroke()}
   g.save();g.globalAlpha=on;lbl(w,322+(1-on)*60,28,76,lerp(INK,PG,k),'right',900,'K');g.restore();at(-392,1,back(P(t,a+.06,.4)),()=>icon(ic+(k>.5?'w':'r'),0,0,84))})});
 T(t,[['واسأل',78.8],['عنهم',79.12]],420,{z:140});T(t,[['فيومًا',79.85,RED],['ما..',80.32,RED]],590,{z:140})};
S.online=t=>{const a=81.05;page(5,INK,'فيومًا ما');T(t,[['ستتمنى',81.35],['أن',81.98],['ترى',82.28]],318,{f:'X',w:500,z:72,c:'#e9e5dd'});T(t,[['أحدهما',82.6]],520,{c:PG,z:150});T(t,[['متصل.',83.38,LITE]],690,{z:170});
 [['أمي',ROSE],['أبوي',YEL]].forEach(([n,c],i)=>{const e=out(P(t,a+.12+i*.14,.6)),y=840+i*400+(1-e)*220;g.save();g.globalAlpha=e;rr(L,y,R-L,350,40,D1,'#456062');disc(R-170,y+175,115,c);person(R-170,y+185,.94,INK,0);lbl(n,R-330,y+165,92,PG,'right',900,'K');lbl('غير متصل',R-330,y+248,52,GR2);const u=((t-a)*.8+i*.4)%1;g.strokeStyle=GR2;g.globalAlpha=e*(1-u)*.8;g.lineWidth=4;g.beginPath();g.arc(L+110,y+175,22+u*46,0,7);g.stroke();g.globalAlpha=e;disc(L+110,y+175,20,GR2);g.restore()});};
S.quiet=t=>{const a=83.95;page(6,PG,'فيومًا ما');T(t,[['وستصمت',84.12],['تلك',84.85]],360,{f:'X',w:500,z:76});T(t,[['الإشعارات.',85.15]],560,{z:190});
 const e=out(P(t,a,.55)),q=io(P(t,85.55,.45)),x=270,y=690+(1-e)*600,w=540,h=1010,buzz=6*Math.sin(t*70)*(1-P(t,85.4,.2));
 g.save();g.translate(buzz*(((t-84.1)%.3)<.13&&t>84.1?1:0),0);rr(x,y,w,h,76,INK);rr(x+20,y+20,w-40,h-40,58,lerp('#cfe0d8',D2,q));rr(x+w/2-62,y+42,124,30,15,INK);
 [['أمي',ROSE],['أبوي',YEL],['أمي',ROSE],['أبوي',YEL],['أمي',ROSE]].forEach(([n,c],i)=>{const p=back(P(t,a+.12+i*.05,.45)),z=io(P(t,84.75+i*.17,.3));if(z>=1)return;g.save();g.globalAlpha=cl(p*3)*(1-z);g.translate((i%2?-1:1)*z*360,(1-p)*120);const Y=y+112+i*158;rr(x+4-34,Y,w+60,136,34,CARD,EDGE,3);const cx=x+w-46;disc(cx,Y+68,42,c);person(cx,Y+71,.34,INK,0);lbl(n,cx-66,Y+62,46,INK,'right',800,'K');rr(cx-66-230+i*22,Y+84,230-i*22,14,7,'#d6d1c6');g.restore()});
 g.globalAlpha=P(t,85.8,.35);rr(540-70,y+h-62,140,10,5,GR2);lbl('لا إشعارات',540,y+530,56,GR2,'center',600);g.restore()};
S.ignored=t=>{const a=86.42;page(7,INK,'فيومًا ما');T(t,[['التي',86.6],['طالما',87.15]],372,{c:PG,z:132});T(t,[['تجاهلتها.',88.3,LITE]],572,{z:160});
 const N=[[260,860,86.45],[820,1010,86.75],[250,1150,87.05],[830,1290,87.35],[260,1430,87.65],[820,1560,87.95],[800,800,88.2]];
 speaker(L,740,R-L,950,D2,WIN,[540,796],1,()=>N.forEach(([x,y,b],i)=>{const p=P(t,b,.4);if(p>0)at(x,y-(1-out(p))*160,mix(.8,1,back(p)),()=>{g.globalAlpha=cl(p*4);rr(-172,-58,344,116,28,i%3==1?ROSE:CARD);const l=false,u=i%3==1,m=x<540?-1:1;disc(118*m,0,34,u?INK:RED);icon('bell'+(l?'r':'w'),118*m,0,44);lbl(i%2?'أبوي':'أمي',70*m,-2,38,l?PG:INK,m<0?'left':'right',700);rr(m<0?-70:-40,18,110,12,6,u?'rgba(38,56,58,.35)':'#d6d1c6')})}))};
S.know=t=>{page(8,PG,'حينها');T(t,[['وستعلم',89.5],['حينها',90]],325,{f:'X',w:500,z:76});T(t,[['أن',91.08],['اليتم',91.3,RED]],580,{z:195});speaker(L,770,R-L,920,SOFT,FRONT,[540,836],1,()=>{const e=out(P(t,91.15,.8)),h=850*e;if(h>4){g.save();g.beginPath();g.roundRect(L,770,R-L,920,48);g.clip();g.fillStyle=YEL;g.beginPath();g.roundRect(200,1690-h,680,h+60,[Math.min(340,h),Math.min(340,h),0,0]);g.fill();g.restore()}})};
const BIG=[400,1395];
S.small=t=>{page(9,PG,'يتمان');const o=93.02;T(t,[['يتمان:',92.28]],420,{z:170,off:o-.1});T(t,[['يتم',93.1],['أصغر',93.38]],400,{z:150});T(t,[['وهو',94.12],['فقدهم.',94.38,RED]],580,{z:150});
 const ring=(x,y,r,a)=>{const e=out(P(t,a,.6));if(e>0){g.save();g.translate(x,y);g.rotate(t*.12);g.setLineDash([22,18]);g.strokeStyle='#bdb8ae';g.lineWidth=5;g.beginPath();g.arc(0,0,r*e,0,7);g.stroke();g.restore()}};
 ring(780,930,215,92.3);ring(BIG[0],BIG[1],318,92.5);const e=back(P(t,93.2,.5));disc(780,930,215*e,INK);const f=P(t,94.3,.5),k=back(P(t,93.4,.45));at(780,940,k,()=>{person(-78,10-f*0,.9,PG,f);person(82,10,.9,PG,f)});
 const n=1-P(t,93.3,.3);g.save();g.globalAlpha=n*P(t,92.45,.3);lbl(ar(1),780,975,130,'#bdb8ae','center',900,'K');g.restore();g.save();g.globalAlpha=P(t,92.65,.3);lbl(ar(2),BIG[0],BIG[1]+66,190,'#bdb8ae','center',900,'K');g.restore()};
S.big=t=>{const a=95.12;page(10,RED,'يتمان');T(t,[['ويتم',95.28],['أكبر',95.7]],420,{z:160,c:PG});T(t,[['وهو',96.7],['فقد',97.12]],600,{z:150,c:PG});
 const e=out(P(t,95.4,.6)),k=io(P(t,96.6,.75)),cx=540,by=1330,w=330,h=560*e,dw=mix(.16,1,k)*w;
 if(h>10){const arch=(x,W0,H0,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,by);g.lineTo(x,by-H0+W0/2);g.arc(x+W0/2,by-H0+W0/2,W0/2,Math.PI,0);g.lineTo(x+W0,by);g.closePath();g.fill()};
  g.save();g.globalAlpha=e*(1-k);g.fillStyle='rgba(243,226,190,.5)';g.beginPath();g.moveTo(cx-w/2,by);g.lineTo(cx+w/2,by);g.lineTo(cx+w/2+150,by+110);g.lineTo(cx-w/2-150,by+110);g.fill();g.restore();
  if(h>w){arch(cx-w/2-26,w+52,h+26,INK);arch(cx-w/2,w,h,lerp('#f6e3b8','#2f4446',k));g.save();g.beginPath();g.moveTo(cx-w/2,by);g.lineTo(cx-w/2,by-h+w/2);g.arc(cx,by-h+w/2,w/2,Math.PI,0);g.lineTo(cx+w/2,by);g.clip();g.fillStyle=ROSE;g.fillRect(cx+w/2-dw,by-h,dw,h);g.strokeStyle='rgba(38,56,58,.35)';g.lineWidth=5;g.strokeRect(cx+w/2-dw*.84,by-h*.47,dw*.68,h*.38);disc(cx+w/2-dw*.88,by-h*.52,11,INK);g.restore()}
  rr(cx-w/2-60,by,w+120,16,8,INK)}
 const z=1+.3*(1-out(P(t,97.98,.4)));at(540,1640,z,()=>T(t,[['رضاهم.',98.08]],0,{x:0,al:'center',z:330,c:PG,mw:940}))};
// ---- closing page: a flat search bar types the name, then the page turns into a cover
S.sign=t=>{const a=99.75;page(0,INK,'');const go=io(P(t,101.72,.6)),en=back(P(t,a+.2,.5)),pr=1-.05*Math.sin(Math.PI*P(t,101.5,.24)),Y=mix(960,1420,go),wd=mix(900,640,go),hh=mix(180,130,go),k=hh/180;
 at(540,Y,en*pr,()=>{rr(-wd/2,-hh/2,wd,hh,hh/2,lerp(CARD,INK,go),go>.5?PG:null,4);const cx=-wd/2+hh/2,hit=P(t,101.52,.35);disc(cx,0,66*k,RED);if(hit>0&&hit<1){g.save();g.globalAlpha=1-hit;g.strokeStyle=RED;g.lineWidth=8;g.beginPath();g.arc(cx,0,66+60*hit,0,7);g.stroke();g.restore()}g.strokeStyle='#fff';g.lineWidth=9*k;g.lineCap='round';g.beginPath();g.arc(cx-5*k,-6*k,21*k,0,7);g.moveTo(cx+11*k,10*k);g.lineTo(cx+27*k,26*k);g.stroke();
  const n=Math.floor(P(t,100.35,.95)*SIGN.length+.001),s=SIGN.slice(0,n),X=wd/2-60*k,z=78*k;lbl(n?s:'ابحث',X,27*k,z,n?lerp(INK,PG,go):'#a3aaa4','right',700);const tw=n?g.measureText(s).width:-12;if(t<101.7&&(n&&n<SIGN.length||Math.sin(t*11)>0))rr(X-tw-16,-44,6,88,3,RED)});
 const W2=SIGN.split(' ');T(t,[[W2[0],102.05]],760,{z:250,c:PG});T(t,[[W2.slice(1).join(' '),102.25,LITE]],1090,{z:330});const e=out(P(t,102.6,.6));rr(R-(R-L)*e,1230,(R-L)*e,6,3,'#456062')};
// ---- timeline: [start, scene, way in]; swipe = carousel to the next page, iris = [colour,x,y]
const Q=[[0,S.picture],[67.88,S.noreply,'swipe'],[71.05,S.rose,'swipe'],[73.2,S.list,'swipe'],[81.05,S.online,'swipe'],[83.95,S.quiet,'up'],[86.42,S.ignored,[INK,540,1250]],[89.44,S.know,'swipe'],[92.08,S.small,'swipe'],[95.12,S.big,[RED,...BIG]],[99.75,S.sign,[INK,540,1100]]];
export function draw(c,t){g=c;g.globalAlpha=1;let i=Q.length-1;while(i&&t<Q[i][0]-.2)i--;const q=Q[i],p=i?P(t,q[0]-.2,.4):1;if(p>=1)return q[1](t);const w=q[2],prev=Q[i-1][1];
 if(typeof w=='string'){const e=io(p),dx=w=='swipe'?1:0,dy=dx?0:-1;g.fillStyle=INK;g.fillRect(0,0,W,H);g.save();g.translate(e*W*dx,e*H*dy);prev(t);g.restore();g.save();g.translate((e-1)*W*dx,(e-1)*H*dy);g.beginPath();g.rect(0,0,W,H);g.clip();q[1](t);g.restore();return}
 prev(t);const r=io(p)*1950;g.save();g.beginPath();g.arc(w[1],w[2],r,0,7);g.clip();q[1](t);g.restore()}
export const whip=t=>Q.slice(1).some(q=>Math.abs(t+.02-q[0])<.23)||t>66&&t<66.35||t>78.3&&t<78.95||t>101.68&&t<102.65;
