// Torn paper pieces for the intro: newspaper clippings, cardboard, dotted paper and tape. All drawn here, no photos and no real newspaper.
// make() paints every piece once into its own canvas (shadow and torn white edge included), then put() only places it.
const INK='#1d1a17',NEWS='#e9dfc8',FIB='#fbf7ee';
const BODY='كل فكرة تبدأ بورقة وقلم ثم قصاصة ولون وحركة وصوت حتى تصير مقطع يشد العين ويوصل للناس والباقي شغل وصبر وتجربة بعد تجربة'.split(' ');
let seed=11;const rn=()=>(seed=seed*16807%2147483647)/2147483647;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// a rectangle whose sides wander like a hand tear; `cut` sides stay straight as if cut with scissors
function outline(w,h,amp,cut=''){const p=[],side=(x0,y0,x1,y1,k)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(L/9)),nx=(y1-y0)/L,ny=-(x1-x0)/L,a=rn()*9,b=rn()*9;for(let i=0;i<n;i++){const q=i/n,e=Math.sin(Math.PI*q)**.4,o=cut.includes(k)?0:(Math.sin(q*L/70+a)*.5+Math.sin(q*L/27+b)*.3+(rn()-.5)*.7)*amp*e;p.push([x0+(x1-x0)*q+nx*o,y0+(y1-y0)*q+ny*o])}};
 side(0,0,w,0,'t');side(w,0,w,h,'r');side(w,h,0,h,'b');side(0,h,0,0,'l');return p}
const trace=(x,p,k=0,w=0,h=0)=>{x.beginPath();p.forEach(([a,b],i)=>{const X=a+(w/2-a)*k/w*2+(k?(rn()-.5)*3:0),Y=b+(h/2-b)*k/h*2+(k?(rn()-.5)*3:0);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath()};
function piece(w,h,paint,{amp=9,cut='',fib=7}={}){const m=50,c=cv(w+m*2,h+m*2),x=c.getContext('2d'),p=outline(w,h,amp,cut);x.translate(m,m);
 x.save();x.shadowColor='rgba(0,0,0,.38)';x.shadowBlur=26;x.shadowOffsetY=13;x.fillStyle=FIB;trace(x,p);x.fill();x.restore();
 x.save();trace(x,p,fib,w,h);x.clip();paint(x,w,h);
 // creases and paper grain
 for(let i=0;i<w*h/260;i++){x.fillStyle=rn()>.5?'rgba(255,255,255,.10)':'rgba(40,25,5,.09)';x.fillRect(rn()*w,rn()*h,2+rn()*2,2)}
 for(let i=0;i<2;i++){const a=rn()*w,b=rn()*w,q=x.createLinearGradient(a,0,a+26,8);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,'rgba(0,0,0,.09)');q.addColorStop(.52,'rgba(255,255,255,.28)');q.addColorStop(1,'rgba(255,255,255,0)');x.save();x.transform(1,0,(b-a)/h*.3,1,0,0);x.fillStyle=q;x.fillRect(a,-20,26,h+40);x.restore()}
 x.restore();return c}
// printed photos as halftone dots; each returns how dark a point is, x and y run from -1 to 1
const PIC={
 hills:(x,y)=>Math.hypot(x-.35,y+.3)<.3?.05:y>.35+Math.sin(x*4)*.22?.95:y>.05+Math.sin(x*3+2)*.3?.6:.25+.2*y,
 lens:(x,y)=>{const r=Math.hypot(x*1.25,y);return Math.hypot(x+.25,y+.3)<.12?0:r<.3?.95:r<.5?.5:r<.72?.9:r<.8?.15:.32},
 play:(x,y)=>x>-.28&&x<.42&&Math.abs(y)<(.42-x)*.72?.02:Math.hypot(x*1.25,y)<.8?.85:.22,
 globe:(x,y)=>{const r=Math.hypot(x*1.25,y)/.82;return r>1?.15:Math.abs(y%.4)<.045||Math.abs(Math.abs(x*1.25)/Math.sqrt(1-Math.min(.99,y*y/.68))-.42)<.05||Math.abs(x)<.03?.95:.42},
 eye:(x,y)=>{const e=.62*(1-x*x);if(Math.abs(y)>e)return .3;const r=Math.hypot(x*1.3,y);return Math.hypot(x+.1,y+.14)<.08?0:r<.2?1:r<.46?.62:.04}};
function half(x,X,Y,w,h,f,c=INK,s=7){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle='#f3ecda';x.fillRect(X,Y,w,h);x.fillStyle=c;x.beginPath();for(let j=0;j<h/s*2;j++)for(let i=0;i<w/s+1;i++){const a=i*s+(j%2)*s/2,b=j*s/2,r=Math.sqrt(Math.max(0,f(a/w*2-1,b/h*2-1)))*s*.56;if(r>.5){x.moveTo(X+a+r,Y+b);x.arc(X+a,Y+b,r,0,7)}}x.fill();x.restore()}
const T=(x,s,X,Y,z,w=900,al='right',c=INK)=>{x.font=`${w} ${z}px Cairo`;x.direction='rtl';x.textAlign=al;x.fillStyle=c;x.fillText(s,X,Y)};
function column(x,R,Y,w,h,z=15){x.font=`700 ${z}px Cairo`;x.direction='rtl';x.textAlign='right';x.fillStyle='rgba(45,38,30,.82)';let k=Math.floor(rn()*BODY.length);for(let y=Y+z;y<Y+h;y+=z*1.45){const ln=[];let W=0;for(;;){const q=BODY[k%BODY.length],m=x.measureText(q).width;if(W+m+ln.length*5>w)break;ln.push([q,m]);W+=m;k++}const gap=ln.length>1?(w-W)/(ln.length-1):0;let X=R;for(const[q,m]of ln){x.fillText(q,X,y);X-=m+gap}}}
const news=(head,pic,top)=>(x,w,h)=>{x.fillStyle=NEWS;x.fillRect(0,0,w,h);const M=26;let y=M;x.fillStyle=INK;
 if(top){x.fillRect(M,y,w-2*M,3);T(x,top,w-M,y+30,20,700);T(x,'العدد الأول',M+92,y+30,18,700);x.fillRect(M,y+42,w-2*M,2);y+=48}
 let z=Math.min(78,h*.24);x.font=`900 ${z}px Cairo`;z*=Math.min(1,(w-2*M)/x.measureText(head).width);T(x,head,w-M,y+z*1.02,z);y+=z*1.42;x.fillStyle=INK;x.fillRect(M,y,w-2*M,2);y+=14;
 const c=Math.max(2,Math.round(w/190)),cw=(w-2*M-(c-1)*18)/c;const pw=pic?(c>2?cw*2+18:cw):0;if(pic)half(x,M,y,pw,h-y-M*.4,PIC[pic]);
 for(let i=0;i<c;i++){const R=w-M-i*(cw+18);if(R-cw<M+pw-1)continue;column(x,R,y-4,cw,h-y)}};
const strip=(x,w,h)=>{x.fillStyle=NEWS;x.fillRect(0,0,w,h);const c=5,cw=(w-170)/c-18;for(let i=0;i<c;i++){const R=w-85-i*(cw+18);if(i==1||i==3){half(x,R-cw,18,cw,h-30,PIC[i==1?'hills':'eye'],INK,6)}else{T(x,['أفكار تتحرك','','صوت وصورة','','قص ولصق'][i],R,54,30);column(x,R,66,cw,h-60)}}};
const card=(x,w,h)=>{x.fillStyle='#c0935f';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=11){x.fillStyle=i%22?'rgba(90,55,20,.13)':'rgba(255,230,190,.13)';x.fillRect(i,0,5,h)}for(let i=0;i<w*h/700;i++){x.fillStyle=rn()>.5?'rgba(80,45,15,.35)':'rgba(255,235,205,.35)';x.fillRect(rn()*w,rn()*h,2+rn()*8,1.6)}
 // peeled patch showing the corrugated layer
 x.save();trace(x,outline(w*.42,h*.36,10).map(([a,b])=>[a+w*.06,b+h*.56]));x.clip();x.fillStyle='#a97b48';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){const q=x.createLinearGradient(i,0,i+16,0);q.addColorStop(0,'#80592f');q.addColorStop(.5,'#d3a873');q.addColorStop(1,'#80592f');x.fillStyle=q;x.fillRect(i,0,16,h)}x.restore()};
const dots=(bg,fg)=>(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;for(let j=0;j*13<h+26;j++)for(let i=0;i*26<w+26;i++){const r=9.5*(1-j*13/h*.85);if(r<1)continue;x.beginPath();x.arc(i*26+(j%2)*13,j*13,r,0,7);x.fill()}};
export const K={};
export function make(){seed=11;
 K.sun=piece(400,300,news('صباح الإبداع','hills','جريدة الفكرة'));K.idea=piece(430,360,news('فكرة تتحول لمقطع','eye'));K.ad=piece(480,380,news('إعلان يشد العين','play','إعلانات'));
 K.lens=piece(440,400,news('قص ولصق','lens'));K.big=piece(900,690,news('أفكار تتحرك','hills','جريدة الفكرة'),{amp:13});K.world=piece(460,400,news('محتوى عربي للعالم','globe'));K.goal=piece(350,205,news('خطوة خطوة','')); K.next=piece(420,380,news('الجاي أقوى','play'));
 K.card=piece(460,340,card,{amp:12,fib:4});K.red=piece(360,300,dots('#e8322b','#b51f1a'));K.yel=piece(360,300,dots('#f5a61d','#fff3d6'));K.dark=piece(360,300,dots('#26221e','#f5a61d'));
 K.top=piece(1180,190,strip,{amp:11,cut:'tlr'});K.bot=piece(1180,230,strip,{amp:13,cut:'blr'});K.cbot=piece(760,200,card,{amp:14,cut:'b',fib:4});
 const t=cv(190,60),x=t.getContext('2d');x.fillStyle='rgba(236,220,170,.86)';x.beginPath();for(let i=0;i<=6;i++)x.lineTo(i%2?9:0,5+i*8.3);for(let i=6;i>=0;i--)x.lineTo(i%2?181:190,5+i*8.3);x.fill();x.fillStyle='rgba(255,255,255,.25)';x.fillRect(9,14,172,9);K.tape=t;
 // the torn edge that leads each new page in
 const e=cv(170,1920),y=e.getContext('2d'),n=240,a=[],b=[];for(let i=0;i<=n;i++){const Y=i*8;a.push([44+Math.sin(i*.21)*7+Math.sin(i*.67)*5+rn()*7,Y]);b.push([112+Math.sin(i*.17+2)*11+Math.sin(i*.5)*6+rn()*8,Y])}
 y.shadowColor='rgba(0,0,0,.45)';y.shadowBlur=26;y.shadowOffsetX=10;y.fillStyle=FIB;y.beginPath();[...a,...b.reverse()].forEach(q=>y.lineTo(...q));y.fill();y.shadowColor='transparent';for(let i=0;i<2600;i++){y.fillStyle=rn()>.5?'rgba(120,100,70,.16)':'rgba(255,255,255,.8)';y.fillRect(56+rn()*50,rn()*1920,2+rn()*7,1.5)}K.edge=e;
 const gr=cv(1080,1920),z=gr.getContext('2d');for(let i=0;i<52000;i++){z.fillStyle=rn()>.5?'rgba(255,255,255,.055)':'rgba(0,0,0,.055)';z.fillRect(rn()*1080,rn()*1920,2+rn()*3,2)}K.grain=gr}
// which pieces sit on which page: [piece, x, y, turn, delay, size, tape?]; `front` ones cover the drawing
export const PAGES=[
 {back:[['sun',262,500,-.1,.45,.95,1]],front:[['cbot',860,1862,-.04,-1,1],['bot',540,1880,.012,-1,1]]},
 {back:[['card',935,1090,.12,.3,.8],['idea',238,1085,-.13,.45,.92,1],['red',960,1800,-.2,.6,.8]]},
 {back:[['yel',935,985,.16,.3,.85],['ad',250,1712,-.07,.42,.95],['card',900,1660,.12,.55,.9]]},
 {back:[['card',160,1110,-.14,.25,.85],['lens',850,1700,.12,.4,.95]]},
 {back:[['big',540,1345,-.035,.1,.92],['red',70,1740,.2,.35,.8]]},
 {back:[['world',245,1185,-.13,.35,.95,1],['card',935,1690,.14,.5,.95],['red',120,1740,.18,.6,.75]]},
 {back:[['goal',262,418,-.05,.4,.98,1],['yel',90,1790,.16,.5,.8]]},
 {back:[['next',228,1240,-.12,.35,.95,1],['card',960,1720,-.13,.45,.95],['yel',110,1730,.15,.55,.85]]}];
const back=p=>p<=0?0:1+2.2*(p-1)**3+1.2*(p-1)**2;
export function put(g,list,u){const f=Math.floor(u*8)/8;for(const[n,x,y,r,d,s,tape]of list||[]){const k=back(Math.min(1,Math.max(0,(f-d)/.4)));if(k<=0)continue;const c=K[n];g.save();g.translate(x,y);g.rotate(r+(1-k)*.35+Math.sin(f*47+x)*.007);g.scale(s*k,s*k);g.drawImage(c,-c.width/2,-c.height/2);if(tape){g.rotate(.06);g.drawImage(K.tape,-95,-c.height/2+18)}g.restore()}}
export function frame(g,i){g.drawImage(K.top,-100,-140);if(i){g.drawImage(K.cbot,i%2?-250:470,1752);g.drawImage(K.bot,-100,1770)}}
