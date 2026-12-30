// Intro reel, 9:16, built to the rules of the arabic-brand-carousel skill: Cairo 900/700, a brand bar on every slide,
// one highlighted word per headline with a hand-drawn underline. Slides swipe the Arabic way. Only the first name appears.
// All the words are in SLIDES. Each one appears when the voiceover says it: the times are in cues.json, written by sync.py.
import {ytIcon,init as artInit} from '/src/common.js';
import {K,PAGES,make,put,frame} from './paper.js';
export const FPS=30;export let END=0;
const W=1080,H=1920,L=90,R=990,INK='#141414',PG='#f2f0eb',RED='#e8322b',YEL='#f5a61d',D1='#222120';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),out=p=>1-(1-p)**4,io=p=>p<.5?8*p**4:1-(-2*p+2)**4/2,back=p=>p<=0?0:1+2.4*(p-1)**3+1.4*(p-1)**2,mix=(a,b,k)=>a+(b-a)*k;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
// bg = page colour, pill = label, tag = small line that is not spoken, up = small spoken line, h = headline lines ('*word' is the highlight),
// sub = line below, list = goals. up, h, sub and list (and the first pill) must follow the order of the speech: init() stops if a word has no match
export const SLIDES=[
 {bg:INK,pill:'هلا والله',h:['أنا','*طارق'],z:290,lh:1.14,dy:75,uy:.36,sub:'يا هلا ومرحبا فيكم',art:'sun'},
 {bg:PG, pill:'من أنا', up:'باختصار',h:['أحوّل الفكرة','إلى مقطع','*يتحرك'],z:150,art:'morph'},
 {bg:RED,pill:'أعمالي', up:'شوفوا شغلي',h:['إعلان','*يوتيوب'],z:170,art:'ad'},
 {bg:PG, pill:'أعمالي', tag:'العمل الثاني',h:['ريل قصاصات','*الورق'],z:160,art:'paper'},
 {bg:YEL,pill:'أعمالي', tag:'العمل الثالث',h:['ريل بأسلوب','*الكاروسيل'],z:160,art:'cards'},
 {bg:INK,pill:'طموحي',  up:'طموحي',h:['محتوى عربي','ينافس','*العالم'],z:160,art:'globe'},
 {bg:PG, pill:'أهدافي', h:['*وأهدافي؟'],z:210,dy:90,uy:.62,art:'goals',list:['أتعلم شي جديد كل يوم','أطوّر شغلي مع كل عمل','أبني مشروعي الخاص']},
 {bg:RED,pill:'الختام', h:['والجاي','*أقوى'],z:220,lh:1.42,sub:'تابعوني وخلّونا نبدأ',art:'end'}];
const SW=.5;
export const moving=t=>SLIDES.some(s=>s.a&&t>s.a-SW/2-.04&&t<s.a+SW/2+.04);
let g;
// ties every on-screen word to the moment it is spoken
const nm=w=>w.replace(/[\u064b-\u0652.،؟!*]/g,'');
function bind(s,words){let k=0;const one=w=>{const q=words[k++];if(!q||![nm(q[0]),nm(q[0]).replace(/^و/,'')].includes(nm(w)))throw Error(`"${w}" is not the next spoken word (${q?.[0]})`);return{w:w.replace('*',''),t:q[1],e:q[2]}},ln=l=>l.split(' ').map(one);
 if(s.say)s.pillW=ln(s.pill);if(s.up)s.upW=ln(s.up);s.hW=s.h.map(ln);if(s.sub)s.subW=ln(s.sub);if(s.list)s.listW=s.list.map(ln);if(k!=words.length)throw Error('spoken but not shown: '+words[k][0])}
const warp=(w,t)=>{let i=w.length-1;while(i&&t<w[i][0])i--;const a=w[i],b=w[i+1];return a[1]+(t-a[0])*(b&&t>a[0]?(b[1]-a[1])/(b[0]-a[0]):1)};
export async function init(){const q=await(await fetch('/intro/cues.json')).json();SLIDES.forEach((s,i)=>{s.a=q.cuts[i];s.warp=q.warp[i];bind(s,q.words[i])});END=q.end;for(const w of[700,900])document.fonts.add(await new FontFace('Cairo',`url(/out/intro/Cairo-${w}.ttf)`,{weight:w}).load());await artInit();make()}
const font=(w,s)=>{g.font=`${w} ${s}px Cairo`;g.direction='rtl';g.textBaseline='alphabetic'};
const tx=(s,x,y,z,c,al='right',w=700)=>{font(w,z);g.textAlign=al;g.fillStyle=c;g.fillText(s,x,y)};
const rr=(x,y,w,h,r,c)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));g.fill()};
const disc=(x,y,r,c)=>{if(r<=0)return;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const at=(x,y,k,r,fn)=>{if(k<=0)return;g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);fn();g.restore()};
const tri=(x,y,s,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-s*.42,y-s*.55);g.lineTo(x+s*.6,y);g.lineTo(x-s*.42,y+s*.55);g.closePath();g.fill()};
const sh=(b,o,a)=>{g.shadowColor=`rgba(0,0,0,${a})`;g.shadowBlur=b;g.shadowOffsetY=o},ns=()=>{g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0};
// a line of words, right to left; each word comes in on its own time. fn(word, right edge, progress) draws it
const line=(ws,x,w,z,t,d,fn)=>{let pre='';for(const q of ws){font(w,z);const X=x-(pre?g.measureText(pre).width:0);pre+=q.w+' ';const p=P(t,q.t-.05,d);if(p>0)fn(q,X,p)}};
const small=(ws,x,y,z,c,t)=>line(ws,x,700,z,t,.22,(q,X,p)=>{g.save();g.globalAlpha*=cl(p*1.6);tx(q.w,X,y+(1-out(p))*26,z,c);g.restore()});
function under(x1,x2,y,p,c){if(p<=0)return;g.save();g.strokeStyle=c;g.lineWidth=13;g.lineCap='round';g.lineJoin='round';g.beginPath();const n=40;for(let i=0;i<=n*p;i++){const q=i/n,x=mix(x2,x1,q),yy=y+Math.sin(q*5.2)*7-q*10;i?g.lineTo(x,yy):g.moveTo(x,yy)}g.stroke();g.restore()}
const col=s=>s.bg==PG?{t:INK,m:'#6b6760',hi:RED}:s.bg==INK?{t:PG,m:'#a8a39a',hi:YEL}:s.bg==RED?{t:'#fff',m:'#ffe3dd',hi:INK}:{t:INK,m:'#4a3207',hi:'#c01f19'};
// a drawn sunset for the video card (no real place on purpose)
function sunset(u){const q=g.createLinearGradient(0,-242,0,242);q.addColorStop(0,'#2a1140');q.addColorStop(.5,'#b32a4c');q.addColorStop(1,'#ff9a4a');g.fillStyle=q;g.fillRect(-460,-270,920,540);disc(150,40-u*12,96,'#ffd27d');
 [[90,'#7d2145',.004,60,9],[150,'#4a1438',.007,46,20],[200,'#1c0a20',.011,34,38]].forEach(([y,c,f,a,v])=>{g.fillStyle=c;g.beginPath();g.moveTo(-460,270);for(let x=-460;x<=460;x+=8)g.lineTo(x,y+Math.sin((x+u*v)*f+y)*a+Math.sin((x+u*v)*f*2.7)*a*.3);g.lineTo(460,270);g.fill()})}
// attention helpers: a flock of birds, a burst when the highlighted word lands, a short impact shake
const bird=(x,y,k,f,c)=>{g.strokeStyle=c;g.lineWidth=9*k;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x-46*k,y-30*k*f);g.quadraticCurveTo(x-20*k,y-26*k*f-8*k,x,y);g.quadraticCurveTo(x+20*k,y-26*k*f-8*k,x+46*k,y-30*k*f);g.stroke()};
const flock=(u,y,c,n=7)=>{for(let i=0;i<n;i++){const q=(i+1)>>1,sd=i%2?1:-1,x=1230-(u-.2)*430+q*105,yy=y+sd*q*52-u*38+Math.sin(u*2+i)*12;bird(x,yy,1-q*.1,Math.sin(u*13+i*1.1),c)}};
const burst=(x,y,p,cs)=>{if(p<=0||p>=1)return;const e=out(p);for(let i=0;i<22;i++){const a=i*2.4,d=(180+(i*67)%260)*e,X=x+Math.cos(a)*d*1.35,Y=y+Math.sin(a)*d+p*p*240,k=(1-p)*(14+(i*13)%16);g.save();g.translate(X,Y);g.rotate(a+p*6);g.fillStyle=cs[i%cs.length];i%3?g.fillRect(-k,-k*.45,k*2,k*.9):(g.beginPath(),g.arc(0,0,k*.7,0,7),g.fill());g.restore()}};
const ART={
 sun(u,s){const y=1770;for(let i=4;i>=0;i--)disc(540,y+260-out(P(u,.1+i*.07,1))*260,(190+i*105)*(1+.012*Math.sin(u*2.4-i)),['#f5a61d','#e8322b','#a4231e','#5b1b18','#2c1716'][i]);flock(u,1620,PG)},
 morph(u){const X=540,Y=1370,p=io(P(u,1.25,.6)),e=back(P(u,.35,.5));
  // an idea dot opens into a player, then the playhead runs over its timeline
  const w=mix(150,860,p),h=mix(150,484,p);at(X,Y-60,e,0,()=>{sh(50,24,.22);rr(-w/2,-h/2,w,h,mix(75,38,p),mix(0,1,p)>.5?INK:RED);ns();if(p>.55){const q=P(p,.55,.45);g.globalAlpha=q;g.save();g.beginPath();g.roundRect(-w/2,-h/2,w,h,38);g.clip();const v=u-1.6;rr(-w/2,-h/2,w,h,0,YEL);disc(190+v*-55,-40,120,RED);g.fillStyle=INK;g.beginPath();g.moveTo(-w/2,h/2);g.lineTo(-200-v*22,-20);g.lineTo(60-v*22,h/2);g.fill();g.fillStyle='#3a2a16';g.beginPath();g.moveTo(-120-v*34,h/2);g.lineTo(120-v*34,70);g.lineTo(400-v*34,h/2);g.fill();g.restore();const k=back(P(u,1.75,.4))*(1-P(u,2.5,.3));disc(0,0,82*k,PG);if(k>.05)tri(4,0,62*k,RED)}});
  const q=out(P(u,1.7,.5));if(q>0){for(let i=0;i<3;i++){const y=1590+i*44;rr(110+(1-q)*200,y,860*q,30,10,'#dcd7cd');const a=[[.02,.4],[.2,.62],[.48,.5]][i];rr(110+860*a[0],y,860*a[1]*q,30,10,[RED,INK,YEL][i])}const x=110+860*cl((u-1.9)/1.9);rr(x-4,1572,8,156,4,RED);disc(x,1572,15,RED)}},
 ad(u){const e=out(P(u,.15,.6)),y=1210+(1-e)*600;g.save();g.translate(540,y);g.rotate(-.035+.035*e);sh(70,34,.4);rr(-430,-242,860,600,40,'#fff');ns();g.save();g.beginPath();g.roundRect(-430,-242,860,484,[40,40,0,0]);g.clip();const z=1.04+u*.025;g.scale(z,z);sunset(u);g.restore();
  rr(-430,236,860*cl((u-.3)/2.9),10,0,'#ff0033');ytIcon(g,320,300,120);rr(-60,276,290,24,12,'#d9d5cd');rr(50,314,180,18,9,'#e6e2da');
  const s=P(u,1.45,.12),sb=s>=1;at(-285,302,back(P(u,.9,.4))*(1-.1*Math.sin(Math.PI*P(u,1.4,.25))),0,()=>{rr(-115,-34,230,68,34,sb?'#e6e2da':INK);tx(sb?'مشترك':'اشترك',0,13,36,sb?INK:'#fff','center')});g.restore();
  for(let i=0;i<9;i++){const p=P(u,1.5+i*.015,.7);if(p>0&&p<1){const a=i/9*6.28;disc(255+Math.cos(a)*out(p)*170,y+302+Math.sin(a)*out(p)*130,13*(1-p),i%2?YEL:'#fff')}}},
 paper(u){const f=Math.floor(u*8)/8,j=n=>Math.sin(f*51+n*9)*.012;
  const cut=(x,y,d,r,fn)=>at(x,y,back(P(f,d,.4)),r+j(x),fn);
  const torn=(w,h,c,n)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<=80;i++){const q=i/80*4,sd=Math.floor(q)%4,k=q%1,z=Math.sin(i*12.9+n*7)*9;const p=[[-w/2+w*k,-h/2+z],[w/2+z,-h/2+h*k],[w/2-w*k,h/2+z],[-w/2+z,h/2-h*k]][sd];i?g.lineTo(...p):g.moveTo(...p)}g.closePath();g.fill()};
  cut(540,1340,.15,-.03,()=>{sh(26,12,.25);torn(800,640,'#fffdf8',1);ns();g.strokeStyle='#d7dfe6';g.lineWidth=3;for(let y=-250;y<300;y+=56){g.beginPath();g.moveTo(-380,y);g.lineTo(380,y);g.stroke()}});
  cut(330,1240,.4,-.12,()=>{sh(20,10,.3);torn(330,360,RED,2);ns();disc(0,-10,104,'#fff');disc(0,-10,82,INK);disc(0,-10,46,'#4a4a4a');disc(-22,-34,14,'#fff')});
  cut(760,1290,.65,.1,()=>{sh(20,10,.3);torn(300,420,YEL,3);ns();g.strokeStyle=INK;g.lineWidth=12;g.beginPath();g.moveTo(0,170);g.quadraticCurveTo(-24,60,0,-40);g.stroke();for(let i=0;i<6;i++){g.save();g.translate(0,-50);g.rotate(i*Math.PI/3+j(5)*4);g.fillStyle='#fff';g.beginPath();g.ellipse(0,-56,30,46,0,0,7);g.fill();g.restore()}disc(0,-50,28,RED)});
  cut(500,1560,.95,-.05,()=>{sh(18,8,.3);torn(500,150,INK,4);ns();tx('قص ولصق',0,28,80,PG,'center',900)});
  cut(330,1062,1.2,-.3,()=>{g.globalAlpha=.75;rr(-80,-24,160,48,2,'#e9d9a6')});cut(790,1078,1.3,.3,()=>{g.globalAlpha=.75;rr(-80,-24,160,48,2,'#e9d9a6')})},
 cards(u){const n=5,pos=[.65,1.17,1.69,2.21].reduce((p,d)=>p+io(P(u,d,.38)),0);const C=[RED,INK,PG,RED,INK],T=['فكرة','صورة','كلمة','حركة','صوت'];
  g.save();g.translate(0,(1-out(P(u,.1,.55)))*900);
  for(let i=n-1;i>=0;i--){const d=i-pos;if(Math.abs(d)>1.9)continue;const s=1-.14*Math.min(1,Math.abs(d));at(540-d*530,1350,s,0,()=>{sh(50,26,.28);rr(-240,-300,480,600,36,C[i]);ns();const f=C[i]==PG?INK:'#fff';tx(AR(i+1)+' / '+AR(n),-200,-232,30,f,'left');
    if(i==0){disc(0,-40,95,YEL);disc(0,-40,58,'#ffd27d')}if(i==1){rr(-130,-150,260,210,20,YEL);disc(60,-90,28,RED);g.fillStyle=PG;g.beginPath();g.moveTo(-110,60);g.lineTo(-30,-60);g.lineTo(60,60);g.fill()}if(i==2){rr(-140,-120,280,44,22,INK);rr(-60,-52,200,44,22,RED);rr(-20,16,160,44,22,'#cfcabf')}if(i==3){for(let k=0;k<4;k++){g.globalAlpha=.25+.25*k;disc(-120+k*80,-40,46,'#fff')}g.globalAlpha=1}if(i==4)for(let k=0;k<7;k++){const h=60+110*Math.abs(Math.sin(u*6+k*1.3));rr(-135+k*42,-40-h/2,24,h,12,k%2?YEL:PG)}
    tx(T[i],0,215,104,f,'center',900)})}
  for(let i=0;i<n;i++){const on=Math.max(0,1-Math.abs(i-pos));rr(540-(i-2)*46-(9+on*14),1710,18+on*28,18,9,on>.5?INK:'#b77a10')}g.restore()},
 globe(u){const X=540,Y=1440,r=300*back(P(u,.2,.6));if(r<=0)return;const gl=g.createRadialGradient(X,Y,r*.6,X,Y,r*1.6);gl.addColorStop(0,'rgba(245,166,29,.28)');gl.addColorStop(1,'rgba(245,166,29,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);disc(X,Y,r,D1);g.save();g.beginPath();g.arc(X,Y,r,0,7);g.clip();g.strokeStyle='#5a564e';g.lineWidth=4;
  for(let i=0;i<8;i++){const a=((i/8+u*.06)%1)*Math.PI,k=Math.cos(a);g.beginPath();g.ellipse(X,Y,Math.abs(k)*r,r,0,k>0?-Math.PI/2:Math.PI/2,k>0?Math.PI/2:Math.PI*1.5);g.stroke()}for(const q of[-.6,-.3,0,.3,.6]){const w=Math.sqrt(1-q*q)*r;g.beginPath();g.moveTo(X-w,Y+q*r);g.lineTo(X+w,Y+q*r);g.stroke()}g.restore();
  g.strokeStyle='#5a564e';g.lineWidth=5;g.beginPath();g.arc(X,Y,r,0,7);g.stroke();
  const o=[X+20,Y+30],D=[[-210,-120],[190,-150],[-150,170],[215,110],[-20,-235]];D.forEach(([dx,dy],i)=>{const p=io(P(u,.9+i*.16,.6));if(!p)return;const x=X+dx,y=Y+dy,mx=(o[0]+x)/2,my=(o[1]+y)/2-110;g.strokeStyle=YEL;g.lineWidth=7;g.lineCap='round';g.beginPath();for(let k=0;k<=30*p;k++){const q=k/30,a=(1-q)**2,b=2*q*(1-q),c=q*q;const px=a*o[0]+b*mx+c*x,py=a*o[1]+b*my+c*y;k?g.lineTo(px,py):g.moveTo(px,py)}g.stroke();disc(x,y,17*back(P(u,1.45+i*.16,.3)),PG)});disc(...o,(26+4*Math.sin(u*7))*back(P(u,.75,.3)),RED)},
 goals(u,s,t){s.listW.forEach((ws,i)=>{const p=out(P(t,ws[0].t-.12,.4)),y=960+i*240;if(!p)return;g.save();g.globalAlpha=cl(p*2);g.translate((1-p)*-240,0);sh(30,12,.1);rr(L,y,R-L,200,40,'#fff');ns();disc(R-104,y+100,60,[RED,INK,YEL][i]);const k=P(t,ws.at(-1).t,.3);if(k){g.strokeStyle='#fff';g.lineWidth=14;g.lineCap=g.lineJoin='round';g.beginPath();const a=[R-132,y+102],b=[R-112,y+124],c=[R-76,y+80];g.moveTo(...a);const m=cl(k*2),n=cl(k*2-1);g.lineTo(mix(a[0],b[0],m),mix(a[1],b[1],m));if(n)g.lineTo(mix(b[0],c[0],n),mix(b[1],c[1],n));g.stroke()}small(ws,R-196,y+118,52,INK,t);g.restore()})},
 end(u,s,t){for(let i=0;i<3;i++){const p=out(P(u,.15+i*.08,.8));g.save();g.globalAlpha=.9;g.strokeStyle=['#fff','#ff8a7f','#f2574e','#ee433a'][i];g.lineWidth=10;g.beginPath();g.arc(540,1500,(165+i*70+Math.sin(u*3-i)*8)*p,0,7);g.stroke();g.restore()}const k=back(P(u,.3,.5))*(1+.04*Math.sin(u*6.5));disc(540,1500,130*k,INK);if(k>0)tri(548,1500,92*k,'#fff');burst(540,1500,P(t,s.subW.at(-1).t-.03,1),['#fff',INK,YEL])}};
function slide(i,t){const s=SLIDES[i],u=warp(s.warp,t),c=col(s);g.fillStyle=s.bg;g.fillRect(0,0,W,H);
 g.save();g.beginPath();g.rect(0,0,W,H);g.clip();const v=t-s.a+(i?.12:0);frame(g,i);put(g,PAGES[i].back,v);ART[s.art](u,s,t);put(g,PAGES[i].front,v);g.restore();
 // brand bar
 tx(AR(i+1)+' / '+AR(SLIDES.length),L,246,38,c.m,'left');font(700,38);const pw=g.measureText(s.pill).width+60;const pk=s.say?back(P(t,s.pillW[0].t-.05,.3)):1;at(R,233,pk,0,()=>{rr(-pw,-37,pw,74,37,c.t);s.say?small(s.pillW,-30,14,38,s.bg,t):tx(s.pill,-30,14,38,s.bg)});
 const imp=s.hW.at(-1)[0].t+.06,ik=t>imp?Math.exp(-(t-imp)*9)*(1-P(t,imp,.6)):0;g.save();g.translate(Math.sin(u*70)*16*ik,Math.cos(u*83)*13*ik);g.translate(R,620);g.scale(1+.05*ik,1+.05*ik);g.translate(-R,-620);
 let y=360+s.z*.55+(s.dy||0);if(s.up||s.tag){s.up?small(s.upW,R,366,46,c.m,t):tx(s.tag,R,366,46,c.m);y=440+s.z*.85}
 font(900,s.z);const Z=s.z*Math.min(1,...s.h.map(q=>(R-L)/g.measureText(q.replace('*','')).width));s.hW.forEach((ws,k)=>{const hi=s.h[k][0]=='*';font(900,Z);const tw=g.measureText(ws.map(q=>q.w).join(' ')).width;
  if(hi)burst(R-tw/2,y-Z*.3,P(t,imp-.03,.95),[c.t,c.hi,s.bg==YEL?'#fff':s.bg==RED?YEL:RED]);
  g.save();g.beginPath();g.rect(0,y-s.z*1.12,W,s.z*1.62);g.clip();line(ws,R,900,Z,t,.3,(q,X,p)=>tx(q.w,X,y+(1-back(p))*s.z*1.4,Z,hi?c.hi:c.t,'right',900));g.restore();
  if(hi)under(R-tw,R,y+s.z*(s.uy||.42),io(P(t,ws[0].t+.18,.4)),c.hi);y+=s.z*(s.lh||1.2)});
 if(s.sub)small(s.subW,R,y+s.z*.02+40,54,c.t,t);g.restore()}
export function draw(ctx,t){g=ctx;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;let i=SLIDES.length-1;while(i&&t<SLIDES[i].a-SW/2)i--;
 const p=i?io(P(t,SLIDES[i].a-SW/2,SW)):1;
 // next page enters from the left, like swiping an Arabic carousel
 if(p<1){g.save();g.translate(W*p,0);slide(i-1,t);g.restore()}
 g.save();g.translate(-W*(1-p),0);slide(i,t);g.restore();if(p<1)g.drawImage(K.edge,mix(-130,W+50,p)-78,0);g.drawImage(K.grain,0,0);
 SLIDES.forEach((s,k)=>{const n=SLIDES.length,w=(R-L-(n-1)*12)/n,x=R-(k+1)*w-k*12,e=SLIDES[k+1]?.a??END,q=P(t,s.a,e-s.a),dk=[INK,RED].includes(SLIDES[i].bg);g.fillStyle=dk?'rgba(255,255,255,.28)':'rgba(20,20,20,.18)';g.beginPath();g.roundRect(x,148,w,10,5);g.fill();if(q>0)rr(x+w*(1-q),148,w*q,10,5,dk?'#fff':INK)});
 const f=P(t,END-.35,.35);if(f){g.fillStyle=`rgba(20,20,20,${f})`;g.fillRect(0,0,W,H)}}
