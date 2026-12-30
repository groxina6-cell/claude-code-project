// Finishing: spray mist, words, signature, the glass search card and the closing logo made of sand grains.
const W=1080,H=1920,GOLD='#ffd9a0',CR='#fff6e8';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),out=x=>1-(1-x)**4,io=x=>x<.5?8*x**4:1-(-2*x+2)**4/2,back=x=>1+2.6*(x-1)**3+1.6*(x-1)**2,mix=(a,b,x)=>a+(b-a)*x;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};let grain,G,M,CUES,SG,MIST,LOGO,PT;
export async function initText(){for(const[n,u,w]of[['Ruqaa','ArefRuqaa-Bold','700'],['Alex','Alexandria','100 900'],['Amiri','Amiri','400'],['Cin','Cinzel','400 900']]){const f=new FontFace(n,`url(/out/dkhoon/${u}.ttf)`,{weight:w});document.fonts.add(await f.load())}
 CUES=await(await fetch('/dkhoon/cues.json')).json();SG=await(await fetch('/out/dkhoon/sign.json')).json(); // {role,name}: kept out of the repo
 let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;const n=(w,h,al)=>{const c=cv(w,h),x=c.getContext('2d'),d=x.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=al<0?v:al}x.putImageData(d,0,0);return c};
 grain=[n(W/2,H/2,13),n(W/2,H/2,13),n(W/2,H/2,13)];
 MIST=await(await fetch('/out/dkhoon/mist.json')).json();PUFF=mkPuff();logo();G=cv(W,H).getContext('2d');M=cv(W,H).getContext('2d')}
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

// the closing logo: a mask, and one grain for every point inside it
function logo(){LOGO=cv(W,H);const x=LOGO.getContext('2d');x.fillStyle=x.strokeStyle='#fff';x.textAlign='center';
 x.save();x.translate(540,700);x.scale(2.15,2.15);x.beginPath();x.moveTo(-12,-105);x.bezierCurveTo(-34,-60,-30,-30,-2,-6);x.bezierCurveTo(10,-34,2,-62,-12,-105);x.fill();x.beginPath();x.moveTo(4,2);x.bezierCurveTo(26,18,34,44,14,58);x.bezierCurveTo(-4,68,-26,62,-34,46);x.bezierCurveTo(-18,54,4,52,10,42);x.bezierCurveTo(14,30,2,16,4,2);x.fill();x.restore();
 x.direction='rtl';x.font='400 168px Amiri';x.lineWidth=3;x.lineJoin='round';x.fillText('دخون الإماراتية',540,1040);x.strokeText('دخون الإماراتية',540,1040);x.direction='ltr';x.font='500 50px Cin';x.letterSpacing='14px';x.fillText('DKHOON EMIRATES',547,1195);
 const d=x.getImageData(0,0,W,H).data;let s=77;const r=()=>(s=s*16807%2147483647)/2147483647;PT=[];const all=[];for(let y=0;y<H;y+=1)for(let i=0;i<W;i+=1)if(d[(y*W+i)*4+3]>120)all.push(y*W+i);for(let k=0;k<34000;k++){const q=all[r()*all.length|0];PT.push([q%W+r(),(q/W|0)+r(),r(),r(),r(),r(),r()])}}
function ending(g,t){if(t<L0-.2)return;{const a=io(P(t,L0-.2,1.4)),q=g.createRadialGradient(540,900,60,540,960,1200);q.addColorStop(0,`rgba(22,9,4,${.66*a})`);q.addColorStop(1,`rgba(14,6,4,${.86*a})`);g.fillStyle=q;g.fillRect(0,0,W,H)}const COL=['#f7dda0','#e8bd6b','#d69e4a','#b97a33','#fff1cf'];
 // each grain drifts in on the wind, slows down and settles
 const done=io(P(t,L0+2.0,1.3));if(done<1){g.save();for(const p of PT){const d=(1-p[0]/W)*.75+p[2]*.7,k=P(t,L0-.1+d,2.0);if(k<=0)continue;const e=1-(1-k)**3,u=1-e,a=p[3]*6.28+u*3.2,X=p[0]+u*(760+420*p[4])+Math.cos(a)*u*150,Y=p[1]+u*(420*(p[5]-.35))+Math.sin(a)*u*190-Math.sin(e*3.14)*70*p[6],z=1.2+1.7*p[2]*(1+u);g.globalAlpha=cl(k*5)*(1-done*.85);g.fillStyle=COL[p[6]*5|0];g.fillRect(X,Y,z,z)}g.restore()}
 if(done>0){const m=()=>{M.globalCompositeOperation='source-over';M.filter='none';M.clearRect(0,0,W,H);M.drawImage(LOGO,0,0);M.globalCompositeOperation='source-in'};
  g.save();g.globalAlpha=done*.75;g.filter='blur(16px) brightness(0)';g.drawImage(LOGO,0,14);g.restore();
  m();let q=M.createLinearGradient(0,470,0,1250);for(const[a,c]of[[0,'#fbe7b2'],[.22,'#d8a24c'],[.42,'#fff0c4'],[.58,'#c98c38'],[.78,'#f3d083'],[1,'#d9a650']])q.addColorStop(a,c);M.fillStyle=q;M.fillRect(0,0,W,H);M.globalCompositeOperation='source-atop';
  for(const s of[L0+2.6,L0+4.1]){const x=mix(1500,-420,io(P(t,s,1.5)));q=M.createLinearGradient(x-130,0,x+130,70);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.95)');q.addColorStop(1,'rgba(255,255,255,0)');M.fillStyle=q;M.fillRect(0,0,W,H)}
  g.save();g.globalAlpha=done;g.drawImage(M.canvas,0,0);g.globalCompositeOperation='lighter';g.globalAlpha=done*.30;g.filter='blur(22px)';g.drawImage(M.canvas,0,0);g.restore();
  // an edge: light from above, shade below
  m();M.fillStyle='#5a3208';M.fillRect(0,0,W,H);M.globalCompositeOperation='destination-out';M.drawImage(LOGO,-2,-3);g.save();g.globalAlpha=done*.7;g.drawImage(M.canvas,0,0);g.restore()}
 // slow dust in front
 g.save();g.globalCompositeOperation='lighter';for(let i=0;i<90;i++){const p=PT[i*37],x=(p[2]*1300+t*(-26-30*p[3])+9000)%1200-60,y=(p[4]*1920+Math.sin(t*.6+p[5]*9)*30);g.globalAlpha=.10+.3*p[6]*(.5+.5*Math.sin(t*1.7+i));g.fillStyle='#ffd590';g.beginPath();g.arc(x,y,1+3.2*p[5]**3,0,7);g.fill()}g.restore()}
function spray(g,t){const f=Math.round(t*24),F=MIST[f];if(!F)return;g.save();for(const[x,y,z,a,w,c]of F){g.save();g.translate(x*W,y*H);g.rotate(w);g.globalAlpha=a;g.drawImage(PUFF,-z*H/2,-z*H/2,z*H,z*H);g.restore()}g.restore()}
let PUFF;const mkPuff=(()=>{const c=cv(256,256),x=c.getContext('2d');let s=21;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<70;i++){const a=r()*6.28,R=Math.sqrt(r())*74,z=18+r()*44,X=128+Math.cos(a)*R,Y=128+Math.sin(a)*R,q=x.createRadialGradient(X,Y,0,X,Y,z);q.addColorStop(0,'rgba(255,232,200,.13)');q.addColorStop(1,'rgba(255,226,186,0)');x.fillStyle=q;x.fillRect(0,0,256,256)}return c});
export function overlay(g,t,f){spray(g,t);
 let v=g.createRadialGradient(540,960,620,540,960,1240);v.addColorStop(0,'rgba(24,6,8,0)');v.addColorStop(1,'rgba(24,8,6,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);
 for(const c of CUES)line(g,t,c.w,c.y+(c.vy||0)*(t-c.w[0][1]),c.s,c) /* vy: px a second, to stay with the moving glass */;
 card(g,t);ending(g,t);sign(g,t);g.globalAlpha=1;g.drawImage(grain[f%3],0,0,W,H);const k=Math.max(1-P(t,0,.4),P(t,35.45,.5));if(k>0){g.fillStyle=`rgba(0,0,0,${k})`;g.fillRect(0,0,W,H)}}
