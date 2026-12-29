import {W,H,clamp,lerp,P,io,sm,lin,out,inn,back,h1,h2,kf,mk,F,icon,rr,ytIcon,pin,txt,G,loadImg} from './common.js';
/* ---- ad frames, loaded on demand ---- */
const cache=new Map();let miss=new Set();
const fr=n=>{n=clamp(Math.round(n),309,772);const c=cache.get(n);if(!c)miss.add(n);return c};
async function fill(){for(const n of miss){const i=await loadImg(`/out/ad/${String(n).padStart(4,'0')}.jpg`);const c=mk(1280,720);c.getContext('2d').drawImage(i,0,0,1280,720);cache.set(n,c)}miss.clear();if(cache.size>130){const keep=new Set(POOL.map(p=>p[1]).concat(STR));for(const k of cache.keys()){if(cache.size<=90)break;if(!keep.has(k))cache.delete(k)}}}
const im=(c,n,x,y,w,h)=>{const i=fr(n);if(i)c.drawImage(i,x,y,w,h)};
const f0=t=>309+t*30; // ad second -> frame
const POOL=[['search.mov',f0(1.2)],['suggest.mov',f0(2.55)],['phone_feed.mov',f0(3.4)],['one_video.mov',f0(5.8)],['city.mov',f0(7.3)],['no_miss.mov',f0(9.1)],['turn.mov',f0(10.25)],['world_top.mov',f0(11.9)],['arrived.mov',f0(12.9)]].map(a=>[a[0],Math.round(a[1])]);
const CUT=[0,1.9,2.7,5.05,6.1,8,9.95,12.2,13.75,15.45];
const NM=['search bar','suggest','phone','one video','city run','no miss','turn','arrived','logo'];
const STR=[];CUT.slice(0,-1).forEach((a,i)=>{const b=CUT[i+1];for(let t=a+.3;t<b-.05;t+=.62)STR.push(Math.round(f0(t)))});
const VX=456,VY=52,VW=1012,VH=569.25,X0=190,PX=112,tx=t=>X0+t*PX;
const Y={t:722,l:748,g:774,v:804,s:880,m:926};
const COL=['#2aa4ff','#7c5cff','#ff8a3d','#ffc21a','#35d65a','#19d0c8','#ff3d8b','#ff4040','#f2f2f5','#3f7bff','#b45cff','#2fe08a'];
const dark=c=>['#ffc21a','#f2f2f5'].includes(c)?'#2a2000':'#fff';
/* ---- clips ---- */
const L={t:[],l:[],g:[],s:[],m:[]};
[[.1,1.7,'Search YouTube'],[2.9,1.2,'Play'],[4.4,1.5,'From one video'],[6.25,1.1,'Up next'],[7.7,1.7,'Never miss a moment'],[10.7,1.2,'Riyadh at Night'],[12.2,1.35,'to the world.'],[14.1,1.2,'YouTube']].forEach(a=>L.t.push(a));
[[0,1.4],[2.15,.42],[2.85,.95],[4.3,1.15],[6.05,.9],[7.45,1.4],[9.55,.55],[10.35,1.05],[12.1,1.3],[13.85,.85]].forEach(a=>L.l.push([...a,'Light']));
[[.05,2.6,'search bar'],[2.75,1.2,'feed grid'],[4.2,1.6,'route'],[6.1,1.35,'nav card'],[7.6,1.7,'chapters'],[9.5,.7,'turn'],[10.5,1.5,'channels'],[12.15,1.4,'colour wave'],[13.8,1.5,'logo flip']].forEach(a=>L.g.push(a));
for(let i=0,t=0;t<15.2;i++){const w=.3+h1(i)*.75;L.s.push([t,Math.min(w,15.3-t)]);t+=w+.05+h1(i+50)*.22}
[0,2.1,2.75,4.15,5.9,7.25,9.3,10.15,11.6,12.9].forEach((a,i,r)=>L.m.push([a,(r[i+1]??15.45)-a]));
/* ---- static chrome ---- */
let base;
function chrome(){base=mk(W,H);const c=base.getContext('2d');c.fillStyle='#17171c';c.fillRect(0,0,W,H);
  c.fillStyle='#1f1f25';c.fillRect(0,0,W,34);
  icon(c,'smart-display',86,17,20,'#ddd');txt(c,'Media Pool',100,18,15,600);icon(c,'auto-awesome',198,17,17,'#ddd');txt(c,'Effects Library',210,18,15,600);txt(c,'Edit Index',344,18,15,400,'#77777f');txt(c,'Sound Library',436,18,15,400,'#77777f');
  icon(c,'tune',1582,17,18,'#eee');txt(c,'Mixer',1596,18,15,600);txt(c,'Metadata',1658,18,15,400,'#77777f');icon(c,'palette',1750,17,18,'#eee');txt(c,'Color',1764,18,15,600);icon(c,'equalizer',1826,17,18,'#eee');txt(c,'Scopes',1840,18,15,600);
  c.fillStyle='#1b1b21';c.fillRect(0,34,448,636);c.fillStyle='#141418';c.fillRect(0,34,62,636);
  ['Master','Shots','Feed','City','Pins','Sound','Logo'].forEach((s,i)=>txt(c,s,10,62+i*24,12,i===1?600:400,i===1?'#fff':'#77777f'));['Toolbox','YouTube','Open FX','Filters'].forEach((s,i)=>txt(c,s,8,490+i*22,12,i===1?600:400,i===1?'#fff':'#77777f'));
  txt(c,'YouTube',74,52,15,600);txt(c,'Effects Library',74,462,15,600);
  [['Red Glow','bolt','#d3123a'],['Video City','equalizer','#7a2bd0'],['Traffic','light-mode','#241417'],['Play Pin','PIN','#2a0d16'],['Colour Wave','blur-on','#201a33'],['Feed Grid','layers','#7a1027']].forEach((e,i)=>{const x=76+(i%2)*186,y=482+(i>>1)*60;c.fillStyle='#232329';rr(c,x-4,y-4,178,54,5);c.fill();c.fillStyle=e[2];rr(c,x,y,66,46,4);c.fill();if(e[1]==='PIN')pin(c,x+33,y+42,12);else if(i===2){['#ff5a6e','#ffd36b','#ff0033'].forEach((k,j)=>{c.fillStyle=k;c.fillRect(x+6,y+10+j*11,54,5)})}else if(i===4){['#ff3b6b','#ff9a2e','#ffe14d','#a44dff'].forEach((k,j)=>{c.strokeStyle=k;c.lineWidth=5;c.beginPath();c.arc(x+33,y+42,30-j*6,Math.PI,0);c.stroke()})}else icon(c,e[1],x+33,y+23,34);const [a,b]=e[0].split(' ');txt(c,a,x+78,y+14,13,600);if(b)txt(c,b,x+78,y+31,13,600)});
  // right
  c.fillStyle='#1b1b21';c.fillRect(1476,34,444,636);txt(c,'Primaries',1486,50,14,600);txt(c,'Color Wheels',1562,50,14,400,'#77777f');txt(c,'Scopes',1486,252,14,600);txt(c,'Parade',1544,252,14,400,'#77777f');txt(c,'Mixer',1486,408,14,600);
  c.fillStyle='#0b0b0d';c.fillRect(1484,264,428,130);['SFX','Hits','Music','Foley','Main'].forEach((s,i)=>{const x=1520+i*86;txt(c,s,x,436,13,600,i===4?'#ffb347':'#fff','center');txt(c,'S   M',x,454,10,500,'#888','center');for(let k=0;k<7;k++)txt(c,String(-k*8),x-32,476+k*28,9,500,'#666');c.fillStyle='#08080a';c.fillRect(x-3,468,5,186);c.fillRect(x+16,468,8,186);c.fillRect(x+27,468,8,186)});c.fillStyle='#2dd06f';c.fillRect(1484,420,428,2);
  c.fillStyle='#000';c.fillRect(VX,VY,VW,VH);txt(c,'Fit ⌄',VX+4,43,13,500,'#ccc');txt(c,'YouTube',VX+VW/2,43,13,600,'#ff4060','center');
  // transport
  c.fillStyle='#1f1f25';c.fillRect(448,622,1028,48);['skip-previous','play-arrow','stop','play-arrow','skip-next','repeat'].forEach((k,i)=>{const x=VX+VW/2-110+i*40;c.save();if(i===1){c.translate(x,0);c.scale(-1,1);c.translate(-x,0)}icon(c,k,x,634,20,'#ddd');c.restore()});
  for(let i=0;i<9;i++){c.strokeStyle=i===7?'#4a8dff':'#aaa';c.lineWidth=1.6;c.strokeRect(VX+VW/2-150+i*30,653,16,8)}
  // timeline
  c.fillStyle='#19191e';c.fillRect(0,672,W,346);c.fillStyle='#1f1f24';c.fillRect(0,672,X0-6,346);txt(c,'YouTube',28,686,12,600,'#ff4060');
  for(let s=0;s<16;s++){c.fillStyle='#555';c.fillRect(tx(s),700,1,8);txt(c,`00:${String(s).padStart(2,'0')}:00`,tx(s)+4,694,11,500,'#8b8b93');for(let k=1;k<4;k++){c.fillStyle='#3a3a40';c.fillRect(tx(s+k/4),704,1,4)}}
  [['V4','Titles',Y.t,22],['V3','Light',Y.l,22],['V2','Graphics',Y.g,26],['V1','Video',Y.v,68],['A1','SFX',Y.s,38],['A2','Music',Y.m,58]].forEach(([a,b,y,h],i)=>{txt(c,a,12,y+h/2,12,700,i===3||i===5?'#ff4060':'#aaa');txt(c,b,40,y+h/2,13,500,'#ddd');icon(c,'lock',136,y+h/2,13,'#777');icon(c,'visibility',158,y+h/2,13,'#777');c.fillStyle='#ffffff0a';c.fillRect(X0-6,y+h+2,W,1)});
  c.fillStyle='#141417';c.fillRect(0,1020,W,60);txt(c,'YouTube ad  ·  built with Claude',20,1052,16,600);[['Media','smart-display'],['Cut','content-cut'],['Edit','layers'],['Fusion','auto-awesome'],['Color','palette'],['Sound','music-note'],['Deliver','rocket-launch']].forEach(([s,k],i)=>{const x=690+i*92;icon(c,k,x,1041,21,i===2?'#fff':'#8b8b93');txt(c,s,x,1065,12,500,i===2?'#fff':'#8b8b93','center');if(i===2){c.fillStyle='#ff0033';c.fillRect(x-44,1076,88,3)}});
  ytIcon(c,1768,1050,40);txt(c,'YouTube',1796,1052,22,700)}
/* ---- progress ---- */
const B=.48,T0=1.5;
const headT=T=>T<T0?0:T<5.2?lerp(0,15.45,P(T,T0,5.2)):T<9.42?null:lerp(15.45,0,io(P(T,9.42,9.9)));
const NA=T=>kf(T,[[.6,6,lin],[1.1,12,lin],[2.5,32,lin],[5,47,lin],[7.3,82,lin],[9.3,97,lin]]);
const agents=[...Array(97)].map((_,i)=>{let lo=.55,hi=9.3;for(let k=0;k<20;k++){const m=(lo+hi)/2;NA(m)>i?hi=m:lo=m}return{born:i<6?.4:lo,p:i<6?.95+h1(i)*.4:.42+h1(i+20)*.5,o:h1(i+40)*2,c:i<6?i:Math.floor(h1(i+60)*12),big:i<6}});
const BIG=['Edit agent','Titles agent','Color agent','Light agent','Sound agent','Motion agent'];
const SMALL=['hook','beat','cut','trim','sync','grade','captions','zoom','pulse','glow','foley','mix','timing','ripple','mask','keyframe','bass','feed','thumbs','swell','pin','route','logo','camera','words'];
function target(i,k){const r=h2(i+1,k+7),a=h2(i+3,k+17),b=h2(i+5,k+29),t=k*agents[i].p-agents[i].o;const lim=t<5.2?clamp((t-T0)/3.7,.05,1):1;
  if(i<6&&t<9){const home=[[VX+a*VW,VY+VH*.3+b*200],[180+a*280*lim+300*b,230+h2(k,9)*560],[1520+a*330,130+b*90],[120+a*260,560+b*260],[1520+a*330,520+b*120],[VX+a*VW,640+b*140]][i];if(k%3!==2)return home}
  if(t<T0)return[60+a*380,80+b*560];
  if(r<.60)return[X0+a*(W-X0-60)*(t<5.2?Math.min(1,lim+.04):1),700+b*290];if(r<.80)return[VX+a*VW,VY+b*VH];if(r<.88)return[70+a*370,70+b*560];return[1490+a*400,80+b*560]}
function pos(i,T){const g=agents[i],q=(T+g.o)/g.p,k=Math.floor(q),u=io(clamp((q-k-.35)/.65));let a=target(i,k),b=target(i,k+1);if(T-g.born<g.p&&!g.big){}
  let x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u)-Math.sin(u*Math.PI)*60*(h2(i,k)-.3);const e=1-out(P(T,g.born,g.born+.5));x+=e*(h1(i+90)>.5?1:-1)*900;y+=e*300;
  const v=io(P(T,9.5+h1(i)*.12,9.9));return[lerp(x,870+(h1(i+5)-.5)*90,v),lerp(y,560+h1(i+6)*400,v),u]}
const SPR=new Map();
function cursor(c,x,y,col,label,s){const k=col+label+s.toFixed(3);let q=SPR.get(k);if(!q){q=mk(Math.ceil(300*s),Math.ceil(110*s));cursor0(q.getContext('2d'),40*s,36*s,col,label,s);SPR.set(k,q)}c.drawImage(q,x-40*s,y-36*s)}
function cursor0(c,x,y,col,label,s,a=1){c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(s,s);c.shadowColor=col;c.shadowBlur=20;c.fillStyle=col;c.strokeStyle='#fff';c.lineWidth=2.2;c.lineJoin='round';c.beginPath();c.moveTo(0,0);c.lineTo(5,23);c.lineTo(11,16);c.lineTo(20,16);c.closePath();c.fill();c.shadowBlur=0;c.stroke();
  c.font=F(17,600);const w=c.measureText(label).width+20;c.shadowColor=col;c.shadowBlur=16;c.fillStyle=col;rr(c,18,20,w,28,6);c.fill();c.shadowBlur=0;txt(c,label,28,35,17,600,dark(col));c.restore()}
/* ---- viewer shots ---- */
function shot(T){const b=Math.floor((T-T0)/B),t0=T0+b*B;const o=T<5.2?headT(t0+.3):[4.9,.8,11.5,8.6,3.6,13.2,5.7,10.2,1.6,12.7,9,7.2,14.9][((b-7)%13+13)%13];return{b,t0,n:f0(clamp(o+(T-t0)*(T<5.2?1:1.6),0,15.4))}}
function tiles(b){const r=h1(b*3.3);if(r<.25)return[[0,0,.5,1],[.5,0,.5,1]];if(r<.5)return[[0,0,1,.5],[0,.5,1,.5]];if(r<.75)return[[0,0,.34,1],[.34,0,.33,1],[.67,0,.33,1]];return[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]]}
function viewer(c,T){
  c.fillStyle='#000';c.fillRect(VX,VY,VW,VH);if(T<T0-.1)return;
  if(T>=9.42){im(c,f0(headT(T)),VX,VY,VW,VH);c.strokeStyle='#ffffff30';c.strokeRect(VX,VY,VW,VH);return}
  const s=shot(T),late=T>7.9;
  c.save();c.beginPath();c.rect(VX,VY,VW,VH);c.clip();c.fillStyle='#6d6b70';c.fillRect(VX,VY,VW,VH);if(s.b>0){const q=shot(s.t0-.01);c.globalAlpha=.55;c.filter='grayscale(.8) brightness(.9)';im(c,q.n,VX,VY,VW,VH);c.filter='none';c.globalAlpha=1}c.restore();
  if(late&&s.b%2){im(c,s.n,VX,VY,VW,VH)}else tiles(s.b).forEach((q,i)=>{const u=out(P(T,s.t0+i*.055,s.t0+.34+i*.055));if(u<=0)return;const a=h2(s.b,i)*6.283,d=(1-u)*(620+h2(s.b,i+9)*500),k=COL[Math.floor(h2(s.b,i+4)*12)];const w=q[2]*VW,h=q[3]*VH,x=VX+q[0]*VW+w/2+Math.cos(a)*d,y=VY+q[1]*VH+h/2+Math.sin(a)*d*.7;
    c.save();c.translate(x,y);c.rotate((1-u)*(h2(i,s.b+2)-.5)*1.1);const z=1+(1-u)*(h2(s.b+5,i)-.35)*.5;c.scale(z,z);const im0=fr(s.n);c.shadowColor=k;c.shadowBlur=30*(1-u)+4;c.fillStyle='#000';c.fillRect(-w/2,-h/2,w,h);c.shadowBlur=0;if(im0)c.drawImage(im0,q[0]*1280,q[1]*720,q[2]*1280,q[3]*720,-w/2,-h/2,w,h);c.globalAlpha=1-P(T,s.t0+.36,s.t0+.47)*.75;c.strokeStyle=k;c.lineWidth=4;c.strokeRect(-w/2,-h/2,w,h);c.restore()});
  c.strokeStyle='#ffffffb0';c.lineWidth=1.5;c.strokeRect(VX,VY,VW,VH)}
/* ---- timeline ---- */
function clipBox(c,x,y,w,h,col,label,born,T,ic){const u=P(T,born,born+.22);if(u<=0||w<3)return;const e=out(u);c.save();c.globalAlpha=e;const dy=(1-e)*-90;c.fillStyle=col;rr(c,x+1,y+dy,w-2,h,3);c.fill();c.fillStyle='#ffffff30';c.fillRect(x+1,y+dy,w-2,2);if(label&&w>40){c.beginPath();c.rect(x,y+dy,w-4,h);c.clip();txt(c,label,x+(ic?24:8),y+dy+h/2+1,12,600,col==='#f0a91b'?'#3a2600':'#fff');if(ic)icon(c,ic,x+13,y+dy+h/2,14)}if(u<1||T-born<.4){c.globalAlpha=(1-P(T,born+.1,born+.4))*.85;c.fillStyle='#fff';rr(c,x+1,y+dy,w-2,h,3);c.fill()}c.restore()}
const wave=(c,x,y,w,h,seed,col,dens=3)=>{c.fillStyle=col;for(let i=0;i<w;i+=dens){const a=(.18+.82*Math.pow(h1(seed*31+Math.floor(i/dens)),2))*(.55+.45*Math.sin((i+seed*40)*.03));c.fillRect(x+i,y+h/2-Math.abs(a)*h/2,dens-1,Math.abs(a)*h)}};
function timeline(c,T){const ht=headT(T),build=T<5.2?headT(T):15.5;const bt=t=>T0+t/15.45*3.7; // when the head reaches t
  CUT.slice(0,-1).forEach((a,i)=>{const b=CUT[i+1];if(build<=a)return;const e=Math.min(b,build),x=tx(a),w=tx(e)-x;c.save();c.beginPath();c.rect(x+1,Y.v,w-2,68);c.clip();c.fillStyle='#10151c';c.fillRect(x,Y.v,w,68);let k=0;for(let t=a+.3;t<b-.05;t+=.62,k++)im(c,Math.round(f0(t)),x+k*70,Y.v,92,52);const red=T>6.4+i*.24;c.fillStyle=red?'#e0142f':'#2572c9';c.fillRect(x,Y.v+52,w,16);txt(c,red?'✓ '+NM[i]:NM[i]+'.mov',x+6,Y.v+61,11,600);c.restore()});
  L.m.forEach((q,i)=>{if(build<=q[0])return;const x=tx(q[0]),w=tx(Math.min(q[0]+q[1],build))-x;c.fillStyle='#157a63';rr(c,x+1,Y.m,w-2,58,3);c.fill();c.save();c.beginPath();c.rect(x,Y.m,w-2,58);c.clip();wave(c,x+2,Y.m+10,q[1]*PX-4,44,i+3,'#7fe8c4');txt(c,'music.wav',x+6,Y.m+8,10,600,'#d5fff0');c.restore()});
  L.s.forEach((q,i)=>{const b=(i%3?bt(q[0])+.25:bt(q[0])+1.6+h1(i)*1.5);const x=tx(q[0]),w=q[1]*PX;if(T<b)return;clipBox(c,x,Y.s,w,38,'#2f8d45','',b,T);c.save();c.globalAlpha=P(T,b+.1,b+.3);wave(c,x+3,Y.s+4,w-6,30,i+40,'#9bf0a4',4);c.restore()});
  L.g.forEach((q,i)=>clipBox(c,tx(q[0]),Y.g,q[1]*PX,26,'#2b7fa8',q[2],bt(q[0])+(i%2?.35:1.7+h1(i)),T,'layers'));
  L.l.forEach((q,i)=>clipBox(c,tx(q[0]),Y.l,q[1]*PX,22,'#f0a91b',q[2],bt(q[0])+(i%2?2.4+h1(i)*1.6:.5),T));
  L.t.forEach((q,i)=>clipBox(c,tx(q[0]),Y.t,q[1]*PX,22,'#6f55dc',q[2],bt(q[0])+(i%2?.6:2.6+h1(i)*1.4),T));
  // markers and keyframes late on
  if(T>6)for(let i=0;i<26;i++){const b=6+i*.11;if(T<b)continue;const x=tx(h1(i+7)*15.2);c.fillStyle=COL[i%12];c.beginPath();c.moveTo(x-5,709);c.lineTo(x+5,709);c.lineTo(x,718);c.fill()}
  if(T>5.6)for(let i=0;i<44;i++){const b=5.6+i*.07;if(T<b)continue;const x=tx(h1(i+77)*15.2),y=[Y.g+13,Y.l+11,Y.v+44][i%3];c.save();c.translate(x,y);c.rotate(.785);c.fillStyle='#fff';c.fillRect(-3,-3,6,6);c.restore()}
  // build head
  if(T>=T0&&T<5.2){const x=tx(build);c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x-30,Y.v+34,4,x-30,Y.v+34,230);g.addColorStop(0,'rgba(120,190,255,.95)');g.addColorStop(.25,'rgba(50,120,255,.42)');g.addColorStop(1,'rgba(20,60,255,0)');c.fillStyle=g;c.fillRect(x-260,Y.v-200,460,460);c.restore();c.fillStyle='#fff';c.shadowColor='#fff';c.shadowBlur=40;c.fillRect(x-62,Y.v-2,62,72);c.fillRect(x-30,Y.m,30,58);c.shadowBlur=0}
  const s=T<T0?0:T>=9.42?ht:T<5.2?build:(shot(T).n-309)/30;const x=tx(clamp(s,0,15.45));c.fillStyle='#ff2045';c.fillRect(x-1,704,2.5,300);c.beginPath();c.moveTo(x-8,696);c.lineTo(x+8,696);c.lineTo(x+8,706);c.lineTo(x,714);c.lineTo(x-8,706);c.fill();return s}
/* ---- panels ---- */
function wheel(c,x,y,r,ax,ay,hot){const g=c.createConicGradient(0,x,y);['#ff3b3b','#ff3bd0','#5b4bff','#23b6ff','#27e08a','#d8e02a','#ff9a2e','#ff3b3b'].forEach((k,i,a)=>g.addColorStop(i/(a.length-1),k));c.strokeStyle=g;c.lineWidth=7;c.beginPath();c.arc(x,y,r,0,7);c.stroke();if(hot>0){const q=c.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,`rgba(255,120,80,${.6*hot})`);q.addColorStop(1,`rgba(255,60,60,${.12*hot})`);c.fillStyle=q;c.beginPath();c.arc(x,y,r-4,0,7);c.fill()}c.strokeStyle='#fff8';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+ax,y+ay);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(x+ax,y+ay,5,0,7);c.fill()}
function panels(c,T){
  POOL.forEach((p,i)=>{const x=74+(i%3)*124,y=68+Math.floor(i/3)*74;const on=T>1.7+i*.36;c.save();if(!on)c.filter='grayscale(1) brightness(.75)';im(c,p[1],x,y,116,56);c.restore();c.fillStyle=on?'#ff2a48':'#444';c.fillRect(x,y+55,116,2);if(T>T0&&T<9.4&&Math.floor(T/B)%9===i){c.strokeStyle='#ff3b58';c.lineWidth=2.5;c.strokeRect(x,y,116,56)}txt(c,p[0],x+58,y+65,10,500,'#a5a5ad','center')});
  const y=68+3*74;c.fillStyle='#000';c.fillRect(74,y,116,56);ytIcon(c,110,y+28,26);txt(c,'YouTube',127,y+29,13,700);c.fillStyle='#1c7f96';c.fillRect(198,y,116,56);icon(c,'layers',256,y+28,34);c.fillStyle='#5f48d6';c.fillRect(322,y,116,56);txt(c,'T',380,y+30,34,700,'#fff','center');['logo.mov','graphics','titles'].forEach((s,i)=>txt(c,s,132+i*124,y+65,10,500,'#a5a5ad','center'));
  ['#176b57','#23803a','#23803a'].forEach((k,i)=>{c.fillStyle=k;c.fillRect(74+i*124,y+74,116,50);wave(c,78+i*124,y+80,108,38,i+70,i?'#9bf0a4':'#7fe8c4')});['music','sfx','foley'].forEach((s,i)=>txt(c,s,132+i*124,y+133,10,500,'#a5a5ad','center'));
  const act=P(T,1.5,2.5);['Lift','Gamma','Gain'].forEach((s,i)=>{const x=1558+i*142;txt(c,s,x-58,78,13,500,'#ccc');const a=T*1.3+i*2;wheel(c,x,148,52,act*Math.cos(a)*18,act*Math.sin(a*1.4)*18,act*(.4+.6*Math.abs(Math.sin(T*2.4+i))));txt(c,`${(Math.sin(a)*.2).toFixed(2)}  ${(Math.cos(a)*.2).toFixed(2)}`,x,216,10,500,'#888','center')});
  if(T>T0){const b=Math.floor((T-T0)/B*2);c.save();c.globalCompositeOperation='lighter';['255,50,60','60,255,90','70,130,255'].forEach((k,j)=>{for(let i=0;i<130;i++){const u=i/130,x=1490+j*142+i*1.03,m=.2+.55*Math.abs(Math.sin(u*5+b*1.7+j*.4))*(j?.6:1);for(let q=0;q<4;q++){c.fillStyle=`rgba(${k},${.25+.35*h2(i,q+b)})`;c.fillRect(x,390-118*m*h2(i+j*200,q+b*3)-3,1.6,2.6)}c.fillStyle=`rgba(${k},.8)`;c.fillRect(x,388-118*m*.12,1.6,1.8)}});c.restore()}
  const bp=T<T0?0:Math.exp(-(((T-T0)%B)/B)*2.6);for(let i=0;i<5;i++){const x=1520+i*86,v=T<T0?0:clamp((.38+.55*bp)*(.6+.4*h2(i,Math.floor(T*9)))),h=186*v;c.fillStyle=G(c,0,654,0,468,'#1fe04a','#6dff5c','#ffe14d');c.fillRect(x+16,654-h,8,h);c.fillRect(x+27,654-h*.92,8,h*.92);const fy=590-36*Math.sin(T*1.1+i)*act;c.fillStyle='#eee';rr(c,x-10,fy-8,19,16,3);c.fill();c.fillStyle='#888';c.fillRect(x-10,fy-1,19,2)}}
function rings(c,T){for(const [t0,x,y] of [[2.6,350,840],[4.55,1010,830],[5.75,1500,860],[7.15,300,850],[8.3,960,380],[9.33,900,430]]){const u=P(T,t0,t0+.62);if(u<=0||u>=1)continue;const r=out(u)*1000,a=1-u;c.save();c.globalCompositeOperation='lighter';[['255,60,90',0],['255,210,120',7],['120,170,255',14]].forEach(([k,d])=>{c.strokeStyle=`rgba(${k},${a*.6})`;c.lineWidth=11*(1-u)+4;c.beginPath();c.arc(x,y,Math.max(1,r-d),0,7);c.stroke()});c.restore()}}
function crew(c,T){const n=97;for(let pass=0;pass<2;pass++)for(let i=n-1;i>=0;i--){const g=agents[i];if(g.born>T||(g.big?1:0)!==pass)continue;const p=pos(i,T),q=pos(i,T-.075),r=pos(i,T-.15),col=COL[g.c];const d=Math.hypot(p[0]-q[0],p[1]-q[1]);
    if(d>14){c.save();c.globalCompositeOperation='lighter';for(const [a,b,w,al] of [[p,q,g.big?9:5,.75],[q,r,g.big?5:2.4,.35]]){c.strokeStyle=col;c.globalAlpha=al*clamp(d/90);c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}c.restore();
      if(T>T0&&i%5===1&&p[1]>520&&T<9.4){c.save();c.globalAlpha=.7;c.fillStyle=col;rr(c,p[0]+4,p[1]-20,90,20,3);c.fill();c.restore()}}
    const u=p[2];if(u>.97||u<.001){const k=(T+g.o)/g.p,fr0=k-Math.floor(k),e=P(fr0,0,.34);if(e<1&&T>1){c.strokeStyle=col;c.globalAlpha=1-e;c.lineWidth=3;c.beginPath();c.arc(p[0],p[1],6+e*30,0,7);c.stroke();c.globalAlpha=1}}
    cursor(c,p[0],p[1],col,g.big?BIG[i]:SMALL[i%SMALL.length],g.big?1.42:.92+h1(i+3)*.16)}}
/* ---- burst that throws us into the ad ---- */
const NEON=['#ffd23b','#ff4d6a','#b48cff','#7ce8ff','#5dffa0','#ffffff'];
const steps=[...Array(15)].map((_,i)=>{const q=[];let x=h1(i)*W,y=(i+.5)/15*H,dx=h1(i+9)>.5?1:-1;q.push([x,y]);for(let k=0;k<16;k++){if(k%2)y+=(h2(i,k)>.5?1:-1)*(50+Math.floor(h2(k,i)*3)*42);else x+=dx*(70+Math.floor(h2(k+4,i)*4)*46);q.push([x,y])}return q});
function burst(c,T){const u=T-9.99,fade=1-P(T,10.28,10.44);
  im(c,309+Math.max(0,(T-10.3)*30),0,0,W,H);if(fade<=0)return;c.save();
  c.globalAlpha=fade*.45*(1-P(T,10.05,10.3));c.fillStyle='#0b0b12';c.fillRect(0,0,W,H);c.globalAlpha=fade;
  for(let i=0;i<230;i++){const a=h1(i)*6.283,sp=700+h1(i+300)*2600,d=60+sp*(1-Math.exp(-u*4.2))*.62,x=W/2+Math.cos(a)*d,y=H/2+Math.sin(a)*d*.72+u*u*500,s=10+h1(i+80)*34;c.save();c.translate(x,y);c.rotate(a+u*9*(h1(i+4)-.5));c.fillStyle=COL[i%12];c.globalAlpha=fade*(.55+.45*h1(i+2));rr(c,-s,-s*.3,s*2,s*.6,3);c.fill();c.restore()}
  c.globalCompositeOperation='lighter';c.lineJoin='miter';steps.forEach((q,i)=>{const k=out(P(T,10.0+h1(i)*.05,10.24))*(q.length-1);const e0=P(T,10.2,10.44)*(q.length-1);c.strokeStyle=NEON[i%6];c.shadowColor=NEON[i%6];c.shadowBlur=26;c.lineWidth=5.5;c.globalAlpha=fade*.9;c.beginPath();for(let j=0;j<q.length-1;j++){if(j>k||j+1<e0)continue;const v=clamp(k-j);c.moveTo(...q[j]);c.lineTo(lerp(q[j][0],q[j+1][0],v),lerp(q[j][1],q[j+1][1],v))}c.stroke()});c.shadowBlur=0;c.globalCompositeOperation='source-over';c.globalAlpha=fade;
  for(let i=0;i<20;i++){const a=h1(i+500)*6.283,d=(90+h1(i+520)*900)*(1-Math.exp(-u*7)),x=W/2+Math.cos(a)*d,y=H/2+Math.sin(a)*d*.62-90+u*u*700,s=(16+h1(i+540)*26)*back(P(u,0,.14));c.save();c.translate(x,y);c.rotate((h1(i+8)-.5)*.8);if(i%3)pin(c,0,s*2,s);else ytIcon(c,0,0,s*3.4);c.restore()}
  c.globalCompositeOperation='lighter';const fl=Math.max(0,1-P(T,10.02,10.32));const g=c.createLinearGradient(0,H/2-70,0,H/2+70);g.addColorStop(0,'rgba(180,210,255,0)');g.addColorStop(.5,`rgba(255,255,255,${fl})`);g.addColorStop(1,'rgba(180,210,255,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,H/2-70,W,140);
  c.restore();const w=1-P(T,10.0,10.15);c.fillStyle=`rgba(255,250,252,${w})`;c.fillRect(0,0,W,H)}
/* ---- frame ---- */
function draw(c,T){c.globalAlpha=1;c.filter='none';c.globalCompositeOperation='source-over';
  if(T<.56){im(c,770,0,0,W,H);return}
  if(T>=9.99){burst(c,T);return}
  c.drawImage(base,0,0);panels(c,T);const s=timeline(c,T);
  const f=Math.floor(s*30);const tc=`01:00:${String(Math.floor(f/30)).padStart(2,'0')}:${String(f%30).padStart(2,'0')}`;txt(c,tc,28,708,21,700);txt(c,tc,VX+VW-8,43,14,600,'#ddd','right');
  const n=Math.floor(NA(T));txt(c,'YouTube',866,18,16,600);txt(c,'Editing',938,18,15,400,'#88888f');c.fillStyle='#2b2b33';rr(c,1002,6,110,24,12);c.fill();c.fillStyle='#35d65a';c.beginPath();c.arc(1016,18,4,0,7);c.fill();txt(c,`${n} agents`,1026,19,14,600);
  viewer(c,T);rings(c,T);crew(c,T);
  const i0=1-P(T,.56,.68);if(i0>0){c.fillStyle=`rgba(0,0,0,${i0})`;c.fillRect(0,0,W,H)}
  const w=P(T,9.86,9.99);if(w>0){const g=c.createRadialGradient(890,700,10,890,700,300+w*2200);g.addColorStop(0,`rgba(255,255,255,${w})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle=`rgba(255,255,255,${inn(w)})`;c.fillRect(0,0,W,H)}}
const sub=mk(W,H),sc=sub.getContext('2d'),small=mk(480,270),s4=small.getContext('2d');
export async function setup(){chrome();draw(sc,2);POOL.forEach(p=>miss.add(p[1]));STR.forEach(n=>miss.add(clamp(n,309,772)));await fill()}
export async function frame(T,f,c,N=11){
  for(let g=0;g<3;g++){for(let k=0;k<N;k++)draw(sc,T+k/N/30*.7);if(!miss.size)break;await fill()}
  for(let k=0;k<N;k++){draw(sc,T+k/N/30*.7);c.globalAlpha=1/(k+1);c.drawImage(sub,0,0)}
  c.globalAlpha=1;if(T>.56){s4.globalCompositeOperation='copy';s4.filter='brightness(.8) contrast(1.8) blur(7px)';s4.drawImage(c.canvas,0,0,480,270);c.globalCompositeOperation='lighter';c.globalAlpha=.34;c.drawImage(small,0,0,W,H);c.globalAlpha=1;c.globalCompositeOperation='source-over'}}
