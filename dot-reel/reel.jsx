// "كل شي يبدأ بنقطة" - 30s vertical reel, 120 BPM (beat = 0.5s). Built in EffectCraft.
// OUT is replaced by build.sh
var W=1080,H=1920,FPS=30,OUT="__OUT__";
function hex(h){return [parseInt(h.substr(1,2),16)/255,parseInt(h.substr(3,2),16)/255,parseInt(h.substr(5,2),16)/255];}
var INK=hex("#141118"),BONE=hex("#F4EFE4"),RED=hex("#FF3F1F"),BLUE=hex("#2733E6"),YEL=hex("#FFC81E"),PINK=hex("#FFB5CF");

// ---------- helpers ----------
function comp(n,d,w,h){var c=app.project.items.addComp(n,w||W,h||H,1,d,FPS);c.motionBlur=true;c.shutterAngle=200;return c;}
function T(l,n){return l.property("Transform").property(n);}
var EASE={out:[8,88],io:[78,78],"in":[85,8],soft:[45,45],lin:null};
// keys: [[time,value,ease-into-this-key]]
function K(p,keys){if(!p||!p.setValueAtTime)throw new Error("bad prop "+JSON.stringify(keys[0])+" "+(p&&p.name));
  for(var i=0;i<keys.length;i++)p.setValueAtTime(keys[i][0],keys[i][1]);
  for(var i=0;i<keys.length;i++){
    var a=i>0?EASE[keys[i][2]||"out"]:null,b=i<keys.length-1?EASE[keys[i+1][2]||"out"]:null,idx=i+1;
    if((i>0&&!a)||(i<keys.length-1&&!b)){p.setInterpolationTypeAtKey(idx,KeyframeInterpolationType.LINEAR,KeyframeInterpolationType.LINEAR);continue;}
    var v=keys[i][1],n=(p.matchName=="ADBE Scale")?v.length:1,ea=[],eb=[];
    for(var k=0;k<n;k++){ea.push(new KeyframeEase(0,a?a[1]:33));eb.push(new KeyframeEase(0,b?b[0]:33));}
    p.setTemporalEaseAtKey(idx,ea,eb);
    if(p.matchName=="ADBE Position"){var z=v.length==3?[0,0,0]:[0,0];try{p.setSpatialTangentsAtKey(idx,z,z);}catch(e){}}
  }
}
function pop(l,t,s,from){s=s||100;K(T(l,"Scale"),[[t,[from||0,from||0]],[t+.17,[s*1.14,s*1.14],"out"],[t+.3,[s*.96,s*.96],"soft"],[t+.43,[s,s],"soft"]]);}
function bg(c,col){var l=c.layers.addSolid(col,"bg",c.width,c.height,1);return l;}
function shape(c,n,x,y){var l=c.layers.addShape();l.name=n;T(l,"Position").setValue([x,y]);l.motionBlur=true;return l;}
function group(l){return l.property("Contents").addProperty("ADBE Vector Group");}
function fill(v,col){var f=v.addProperty("ADBE Vector Graphic - Fill");f.property("ADBE Vector Fill Color").setValue(col);return f;}
function stroke(v,col,w){var s=v.addProperty("ADBE Vector Graphic - Stroke");s.property("ADBE Vector Stroke Color").setValue(col);s.property("ADBE Vector Stroke Width").setValue(w);
  s.property("ADBE Vector Stroke Line Cap").setValue(2);s.property("ADBE Vector Stroke Line Join").setValue(2);return s;}
function ell(v,r){var e=v.addProperty("ADBE Vector Shape - Ellipse");e.property("ADBE Vector Ellipse Size").setValue([2*r,2*r]);return e;}
function star(v,R,rot){var e=v.addProperty("ADBE Vector Shape - Star");e.property("ADBE Vector Star Points").setValue(8);
  e.property("ADBE Vector Star Outer Radius").setValue(R);e.property("ADBE Vector Star Inner Radius").setValue(R*.7654);e.property("ADBE Vector Star Rotation").setValue(rot||0);return e;}
function dot(c,n,col,x,y){var l=shape(c,n,x,y),v=group(l).property("Contents");ell(v,100);fill(v,col);return l;}   // scale 100 = radius 100
function ring(c,col,x,y,t,r,w){var l=shape(c,"ring",x,y),v=group(l).property("Contents"),e=ell(v,10),s=stroke(v,col,w);
  K(e.property("ADBE Vector Ellipse Size"),[[t,[20,20]],[t+.7,[2*r,2*r],"out"]]);K(s.property("ADBE Vector Stroke Width"),[[t,w],[t+.7,0,"soft"]]);l.inPoint=t;l.outPoint=t+.72;return l;}
function style(l,size,col,font){var p=l.property("Source Text"),d=p.value;d.font=font||"Alexandria-Black";d.fontSize=size;d.fillColor=col;d.justification=ParagraphJustification.CENTER_JUSTIFY;p.setValue(d);}
function text(c,s,size,col,x,y,maxW,font){var l=c.layers.addText(s);l.name=s;style(l,size,col,font);var r=l.sourceRectAtTime(0,false);
  if(maxW&&r.width>maxW){size*=maxW/r.width;style(l,size,col,font);}
  T(l,"Position").setValue([x,y]);l.motionBlur=true;l.__size=size;return l;}
// a word that slides up from behind an invisible edge (the edge is its own comp's border)
var wn=0;
function word(c,s,size,col,y,tIn,tOut,o){o=o||{};var h=Math.round(size*1.75);var pc=comp("w"+(++wn)+" "+s,c.duration,W,h);
  if(o.tape)bg(pc,o.tape);
  var l=text(pc,s,size,col,540,h*.64,o.maxW||930,o.font),p=T(l,"Position"),b=h*.64;
  var ks=[[tIn,[540,b+h]],[tIn+.42,[540,b],"out"]];if(tOut!==null&&!o.tape){ks.push([tOut,[540,b],"lin"]);ks.push([tOut+.28,[540,b-h],"in"]);}
  K(p,ks);K(T(l,"Rotation"),[[tIn,7],[tIn+.5,0,"out"]]);
  var L=c.layers.add(pc);L.name=s;L.motionBlur=true;T(L,"Position").setValue([540,y]);L.inPoint=tIn;if(tOut!==null&&!o.tape)L.outPoint=Math.min(c.duration,tOut+.3);
  if(o.tape){L.outPoint=c.duration;T(L,"Rotation").setValue(o.rot);var d=o.dir;T(L,"Scale").setValue([112,100]);
    K(T(L,"Position"),[[tIn-.1,[540+d*1400,y-d*0]],[tIn+.32,[540,y],"out"],[tOut,[540,y],"lin"],[tOut+.3,[540-d*1500,y],"in"]]);L.inPoint=Math.max(0,tIn-.1);}
  return L;}
// ---------- liquid glass ----------
// refracts whatever is under it: a displacement map that travels with the plate + frost + light
var gimg={},DIR=OUT.replace(/\/[^\/]*$/,"");
function img(n){if(!gimg[n])gimg[n]=app.project.importFile(new ImportOptions(new File(DIR+"/"+n+".png")));return gimg[n];}
function glass(c,kind,w,h,o){ // o: pos keys, scale keys, rot keys, push, frost, t0, t1
  function mv(l){K(T(l,"Position"),o.pos);if(o.scl)K(T(l,"Scale"),o.scl);if(o.rot)K(T(l,"Rotation"),o.rot);l.motionBlur=true;}
  function span(l){l.inPoint=o.t0||0;l.outPoint=Math.min(c.duration,o.t1||c.duration);}
  var mc=comp("map "+kind,c.duration);bg(mc,[128/255,128/255,128/255]);mv(mc.layers.add(img(kind+"_map")));
  var ml=c.layers.add(mc);ml.name="map "+kind;ml.enabled=false;
  if(o.frost){var f=c.layers.addSolid([1,1,1],"frost",w,h,1);f.adjustmentLayer=true;var q=f.property("Masks").addProperty("ADBE Mask Atom"),s=new Shape(),r=Math.min(w,h)/2,k=r*.5523;if(o.r){r=o.r;k=r*.5523;}
    s.vertices=[[r,0],[w-r,0],[w,r],[w,h-r],[w-r,h],[r,h],[0,h-r],[0,r]];s.inTangents=[[-k,0],[0,0],[0,-k],[0,0],[k,0],[0,0],[0,k],[0,0]];s.outTangents=[[0,0],[k,0],[0,0],[0,k],[0,0],[-k,0],[0,0],[0,-k]];s.closed=true;q.property("ADBE Mask Shape").setValue(s);
    var fb=f.property("Effects").addProperty("ADBE Gaussian Blur 2");fb.property(1).setValue(o.frost);fb.property(3).setValue(1);mv(f);span(f);}
  var a=c.layers.addSolid([1,1,1],"refract",W,H,1);a.adjustmentLayer=true;var e=a.property("Effects").addProperty("ADBE Displacement Map");
  e.property(1).setValue(ml.index);e.property(3).setValue(1);e.property(4).setValue(o.push||90);e.property(5).setValue(2);e.property(6).setValue(o.push||90);e.property(9).setValue(0);span(a);
  var l=c.layers.add(img(kind+"_light"));l.name="light "+kind;mv(l);span(l);
  if(o.sweep){var w=l.property("Effects").addProperty("ec.generate.cclightsweep"),iw=l.source.width,ih=l.source.height;w.property(2).setValue(-28);w.property(4).setValue(70);w.property(5).setValue(75);w.property(6).setValue(60);w.property(7).setValue(2);
    K(w.property(1),[[o.sweep,[-120,ih/2]],[o.sweep+.9,[iw+160,ih/2],"io"]]);}
  return l;}
function drift(l,t0,t1,a,b){K(T(l,"Scale"),[[t0,[a,a]],[t1,[b,b],"lin"]]);}
function poly(fn,n){var s=new Shape(),v=[],z=[];for(var i=0;i<n;i++){v.push(fn(i/n));z.push([0,0]);}s.vertices=v;s.inTangents=z;s.outTangents=z;s.closed=true;return s;}

// ---------- 1. the dot lands as the dot of ب  (0 - 3.5) ----------
var s1=comp("1 نقطة",3.5);bg(s1,BONE);
var TX=978,TY=1185;                                   // where the dot of ب belongs
var a=word(s1,"كل شي يبدأ",150,INK,700,.35,null,{maxW:760});
var b=text(s1,"ٮنقطة",290,INK,540,1125,980);
K(T(b,"Position"),[[.55,[540,2300]],[.95,[540,1125],"out"],[1.0,[540,1125],"lin"],[1.07,[540,1158],"out"],[1.35,[540,1118],"soft"],[1.55,[540,1125],"soft"]]);
K(T(b,"Scale"),[[.98,[100,100]],[1.07,[104,90],"out"],[1.3,[99,103],"soft"],[1.5,[100,100],"soft"]]);
b.inPoint=.5;
ring(s1,RED,TX,TY,1.0,330,26);ring(s1,INK,TX,TY,1.08,210,12);
var d=dot(s1,"dot",RED,540,960);
K(T(d,"Position"),[[0,[540,960]],[.2,[540,985],"soft"],[.6,[800,330],"out"],[1.0,[TX,TY],"in"],[1.18,[TX,TY-95],"out"],[1.36,[TX,TY],"in"],[1.45,[TX,TY-22],"out"],[1.54,[TX,TY],"in"],[2.7,[TX,TY],"lin"],[3.3,[540,960],"io"]]);
K(T(d,"Scale"),[[0,[90,90]],[.2,[108,70],"soft"],[.32,[62,96],"out"],[.6,[52,52],"soft"],[.97,[30,46],"in"],[1.03,[52,20],"out"],[1.18,[33,35],"soft"],[1.36,[34,34],"lin"],[1.4,[40,28],"out"],[1.54,[34,34],"soft"],[2.62,[34,34],"lin"],[2.8,[25,25],"soft"],[3.4,[1250,1250],"in"]]);

// ---------- 2. the dot walks and becomes a line  (3.5 - 7.5) ----------
var s2=comp("2 خط",4);bg(s2,RED);
var pts=[],len=[0];                                   // a snake with round turns
(function(){var P=[[540,960],[930,960],[930,720],[330,720],[330,1200],[150,1200],[150,960],[-260,960]],rr=100,st=9;
  function seg(a,b){var L=Math.sqrt(Math.pow(b[0]-a[0],2)+Math.pow(b[1]-a[1],2)),n=Math.max(1,Math.round(L/26));for(var i=0;i<n;i++)pts.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);}
  var cur=P[0];for(var i=1;i<P.length-1;i++){var a=P[i-1],b=P[i],c=P[i+1];function u(p,q){var L=Math.sqrt(Math.pow(q[0]-p[0],2)+Math.pow(q[1]-p[1],2));return [(q[0]-p[0])/L,(q[1]-p[1])/L];}
    var d1=u(b,a),d2=u(b,c),r=Math.min(rr,90+(i==5||i==6?0:10)),e1=[b[0]+d1[0]*r,b[1]+d1[1]*r],e2=[b[0]+d2[0]*r,b[1]+d2[1]*r],o=[e1[0]+d2[0]*r,e1[1]+d2[1]*r];
    seg(cur,e1);for(var k=0;k<st;k++){var t=k/st*Math.PI/2;pts.push([o[0]-d2[0]*r*Math.cos(t)-d1[0]*r*Math.sin(t),o[1]-d2[1]*r*Math.cos(t)-d1[1]*r*Math.sin(t)]);}cur=e2;}
  seg(cur,P[P.length-1]);pts.push(P[P.length-1]);})();
var N=pts.length-1;for(var i=1;i<=N;i++)len.push(len[i-1]+Math.sqrt(Math.pow(pts[i][0]-pts[i-1][0],2)+Math.pow(pts[i][1]-pts[i-1][1],2)));
function atLen(q){var L=q*len[N];for(var i=1;i<=N;i++)if(len[i]>=L){var f=(L-len[i-1])/(len[i]-len[i-1]);return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f];}return pts[N];}
function prog(t){var u=Math.max(0,Math.min(1,(t-.5)/2.3));return u<.5?2*u*u*(1-.35*(1-2*u)):1-Math.pow(-2*u+2,2)/2;}
function ribbon(c,col,w,delay,name){var l=shape(c,name,0,0),v=group(l).property("Contents"),q=v.addProperty("ADBE Vector Shape - Group"),s=new Shape(),z=[];for(var i=0;i<=N;i++)z.push([0,0]);
  s.vertices=pts;s.inTangents=z;s.outTangents=z;s.closed=false;q.property("ADBE Vector Shape").setValue(s);
  var st=stroke(v,col,w),tr=v.addProperty("ADBE Vector Filter - Trim"),e=tr.property("ADBE Vector Trim End");
  for(var f=0;f<=120;f+=1){var t=f/30;e.setValueAtTime(t,100*prog(t-delay));}l.inPoint=.5+delay;return st.property("ADBE Vector Stroke Width");}
var w1=word(s2,"النقطة تمشي",150,BONE,430,.15,2.95,{maxW:820});
ribbon(s2,INK,150,.16,"ribbon ink");ribbon(s2,YEL,100,.08,"ribbon yellow");ribbon(s2,BONE,48,0,"ribbon bone");
var w2=word(s2,"تصير خط",270,INK,1490,1.4,3.05,{maxW:900});
var h2=dot(s2,"dot",BONE,540,960);pop(h2,0,46);
for(var f=15;f<=84;f++){T(h2,"Position").setValueAtTime(f/30,atLen(prog(f/30)));}
glass(s2,"bar",330,330,{t0:2.0,t1:3.05,push:62,pos:[[2.0,[1300,1440]],[2.4,[930,1440],"out"],[2.95,[180,1440],"io"],[3.05,[120,1440],"lin"]],scl:[[2.0,[60,60]],[2.25,[112,96],"out"],[2.45,[100,100],"soft"],[2.85,[100,100],"lin"],[3.03,[0,0],"in"]]});
var wipe=ribbon(s2,BLUE,0,-9,"ribbon wipe");K(wipe,[[2.85,0],[3.15,170,"out"],[3.85,2600,"in"]]);

// ---------- 3. the line closes into shapes  (7.5 - 11.5) ----------
var s3=comp("3 شكل",4);bg(s3,BLUE);
function unit(fnR,rot){return function(u){var a=u*2*Math.PI-Math.PI/2+(rot||0),r=fnR(u);return [r*Math.cos(a),r*Math.sin(a)];};}
function ngon(n,R){return function(u){var k=2*Math.PI/n,a=(u*2*Math.PI+0)%k;return R*Math.cos(Math.PI/n)/Math.cos(a-Math.PI/n);};}
function star8(R){var ri=R*.7654;return function(u){var k=Math.PI/8,a=(u*2*Math.PI)%(2*k);if(a>k)a=2*k-a;return R*ri*Math.sin(k)/(ri*Math.sin(k-a)+R*Math.sin(a));};}
var NP=96,CIR=poly(unit(function(){return 330;}),NP),SQ=poly(unit(ngon(4,400)),NP),TRI=poly(unit(ngon(3,430)),NP),ST=poly(unit(star8(340)),NP);
var seq=[[.5,CIR,PINK],[1.0,SQ,RED],[1.5,TRI,BONE],[2.0,ST,YEL]],SY=965;
for(var i=0;i<4;i++)for(var j=0;j<2;j++){ // echoes: every shape throws two outlines of itself
  var l=shape(s3,"echo",540,SY),v=group(l).property("Contents"),q=v.addProperty("ADBE Vector Shape - Group");q.property("ADBE Vector Shape").setValue(seq[i][1]);var st=stroke(v,i==2?PINK:seq[i][2],10),t=seq[i][0]+.04+j*.12;
  K(T(l,"Scale"),[[t,[90,90]],[t+.95,[j?165:205,j?165:205],"out"]]);K(st.property?st.property("ADBE Vector Stroke Width"):st,[[t,j?10:22],[t+.9,0,"soft"]]);
  K(T(l,"Rotation"),[[t,i*90],[t+.95,i*90+(j?25:45),"out"]]);l.inPoint=t;l.outPoint=t+1;var gl=l.property("Effects").addProperty("ADBE Glo2");gl.property(2).setValue(20);gl.property(3).setValue(34);gl.property(4).setValue(1.1);}
var m=shape(s3,"morph",540,SY),mv=group(m).property("Contents"),mp=mv.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape"),mf=fill(mv,PINK).property("ADBE Vector Fill Color");
mp.setValueAtTime(.95,CIR);
var pr=[CIR,SQ,TRI,ST];for(var i=1;i<4;i++){var t=seq[i][0];mp.setValueAtTime(t-.06,pr[i-1]);mp.setValueAtTime(t+.12,pr[i]);mf.setValueAtTime(t-.06,seq[i-1][2]);mf.setValueAtTime(t+.08,seq[i][2]);}
var sk=[[.42,[0,0]],[.58,[112,112],"out"],[.75,[100,100],"soft"]],rk=[[.42,0]];
for(var i=1;i<4;i++){var t=seq[i][0];sk.push([t-.09,[100,100],"lin"],[t,[80,80],"soft"],[t+.14,[113,113],"out"],[t+.3,[100,100],"soft"]);rk.push([t-.06,(i-1)*90,"lin"],[t+.26,i*90,"out"]);}
rk.push([3.4,270+22.5,"lin"],[4,315,"soft"]);K(T(m,"Scale"),sk);K(T(m,"Rotation"),rk);m.inPoint=.42;
var o=shape(s3,"curl",540,SY),ov=group(o).property("Contents"),oe=ell(ov,330);stroke(ov,YEL,48);var ot=ov.addProperty("ADBE Vector Filter - Trim");
K(ot.property("ADBE Vector Trim End"),[[0,0],[.45,100,"io"]]);K(ot.property("ADBE Vector Trim Offset"),[[0,-120],[.5,0,"out"]]);o.outPoint=.56;
word(s3,"الخط يلتف",150,BONE,400,.1,3.45,{maxW:800});
word(s3,"يصير شكل",250,BONE,1560,1.0,3.5,{maxW:900});

// ---------- 4. the shape repeats: star-and-cross tiling  (11.5 - 16) ----------
var s4=comp("4 نقش",4.5);bg(s4,BLUE);
var R4=135,G=270,kz=340/R4*100;
var hub=s4.layers.addNull();hub.name="zoom";T(hub,"Anchor Point").setValue([0,0]);T(hub,"Position").setValue([540,SY]);
K(T(hub,"Scale"),[[0,[kz,kz]],[1.0,[100,100],"io"],[3.5,[88,88],"lin"],[4.45,[2100,2100],"in"]]);
K(T(hub,"Rotation"),[[0,0],[1.1,0,"lin"],[3.5,6,"soft"],[4.45,45,"in"]]);
function tiles(name,R,col,t0,step,spin,scl){var l=s4.layers.addShape();l.name=name;l.motionBlur=true;
  for(var y=-5;y<=5;y++)for(var x=-4;x<=4;x++){var dd=Math.sqrt(x*x+y*y),g=group(l),v=g.property("Contents");star(v,R,0);fill(v,typeof col=="function"?col(x,y):col);
    var tr=g.property("Transform");tr.property("Position").setValue([x*G,y*G]);var t=t0+dd*step,first=(x==0&&y==0&&name=="stars");
    if(!first)K(tr.property("Scale"),[[t,[0,0]],[t+.22,[scl*1.12,scl*1.12],"out"],[t+.4,[scl,scl],"soft"]]);
    var r=tr.property("Rotation");if(spin)K(r,[[t,-90],[t+.5,0,"out"],[2.5+dd*.05,0,"lin"],[2.9+dd*.05,45,"io"]]);}
  l.parent=hub;T(l,"Position").setValue([0,0]);T(l,"Anchor Point").setValue([0,0]);T(l,"Scale").setValue([100,100]);return l;}
tiles("stars",R4,YEL,.1,.09,false,100);
tiles("inner",R4*.74,function(x,y){return (x+y)%2?RED:PINK;},.9,.08,true,100);
tiles("core",R4*.4,INK,1.4,.08,true,100);
function plateKeys(y,t,out,dir){return {t0:t,t1:out+.45,sweep:t+.75,frost:9,push:95,
  pos:[[t,[540+dir*300,y+520]],[t+.5,[540,y-14],"out"],[t+.75,[540,y],"soft"],[out,[540,y],"lin"],[out+.4,[540-dir*1100,y],"in"]],
  scl:[[t,[30,30]],[t+.3,[112,90],"out"],[t+.48,[96,104],"soft"],[t+.66,[100,100],"soft"],[out,[100,100],"lin"],[out+.4,[125,80],"in"]]};}
function plateText(c,s,size,y,o,maxW){var l=text(c,s,size,BONE,540,y,maxW);var r=l.sourceRectAtTime(0,false);T(l,"Anchor Point").setValue([r.left+r.width/2,r.top+r.height/2]);
  K(T(l,"Position"),o.pos);K(T(l,"Scale"),o.scl);l.inPoint=o.t0;l.outPoint=o.t1;return l;}
var gA=plateKeys(430,.55,3.3,1),gB=plateKeys(1500,1.5,3.35,-1);
glass(s4,"pillA",880,270,gA);plateText(s4,"الشكل يتكرر",150,430,gA,690);
glass(s4,"pillB",800,350,gB);plateText(s4,"يصير نقش",190,1500,gB,620);

// ---------- 5. the pattern opens: paper-cut tunnel in real 3D  (16 - 20.5) ----------
var s5=comp("5 عالم",4.5);bg(s5,INK);
var cols=[BLUE,YEL,RED,BONE,PINK,INK],NR=20,DZ=640;
var end=dot(s5,"far dot",RED,540,960);end.threeDLayer=true;T(end,"Position").setValue([540,960,NR*DZ+500]);T(end,"Scale").setValue([420,420,100]);
for(var k=NR-1;k>=0;k--){var l=shape(s5,"cut "+k,540,960),v=group(l).property("Contents"),r=v.addProperty("ADBE Vector Shape - Rect");r.property("ADBE Vector Rect Size").setValue([5200,5200]);
  star(v,560,0);var ff=fill(v,cols[k%6]);ff.property("ADBE Vector Fill Rule").setValue(2);
  l.threeDLayer=true;T(l,"Position").setValue([540,960,k*DZ]);K(l.property("Transform").property("ADBE Rotate Z"),[[0,k*9],[4.5,k*9+(k%2?50:-50),"lin"]]);
  var es=stroke(v,[1,1,1],7);es.property("ADBE Vector Stroke Opacity").setValue(cols[k%6]==BONE?95:62);
  var sh=l.property("Effects").addProperty("ADBE Drop Shadow");sh.property(2).setValue(120);sh.property(4).setValue(26);sh.property(5).setValue(70);}
var cam=s5.layers.addCamera("cam",[540,960]);cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(1150);
K(T(cam,"Position"),[[0,[540,960,-1500]],[.5,[540,960,600],"out"],[1.6,[540,960,1500],"lin"],[2.1,[540,960,4900],"io"],[3.25,[540,960,5900],"lin"],[4.4,[540,960,NR*DZ+350],"in"]]);
K(T(cam,"Point of Interest"),[[0,[540,960,0]],[.5,[540,960,2100],"out"],[1.6,[540,960,3000],"lin"],[2.1,[540,960,6400],"io"],[3.25,[540,960,7400],"lin"],[4.4,[540,960,NR*DZ+1850],"in"]]);
K(cam.property("Transform").property("ADBE Rotate Z"),[[0,-25],[.6,0,"out"],[1.6,4,"lin"],[2.1,-6,"io"],[3.25,0,"lin"],[4.4,40,"in"]]);

var halo=dot(s5,"halo",hex("#FF8A4A"),540,960);halo.blendingMode=BlendingMode.SCREEN;var hb=halo.property("Effects").addProperty("ADBE Gaussian Blur 2");hb.property(1).setValue(150);
K(T(halo,"Scale"),[[0,[60,60]],[1,[170,170],"out"],[3.2,[230,230],"lin"],[4.35,[1100,1100],"in"]]);K(T(halo,"Opacity"),[[0,0],[.6,60,"soft"],[3.2,70,"lin"],[4.4,35,"soft"]]);
var op=[],osc=[[.35,[0,0]],[.62,[118,118],"out"],[.82,[95,95],"soft"],[1.0,[100,100],"soft"],[1.65,[100,100],"lin"],[1.85,[86,112],"soft"],[2.2,[100,100],"out"],[3.3,[100,100],"lin"],[3.75,[330,330],"in"]];
op=[[.35,[540,960]],[1.0,[565,935],"soft"],[1.65,[520,980],"soft"],[2.4,[555,985],"soft"],[3.3,[540,960],"soft"],[3.75,[540,960],"lin"]];
glass(s5,"orb",620,620,{t0:.35,t1:3.75,push:170,pos:op,scl:osc});
var gC=plateKeys(400,.35,3.05,1),gD=plateKeys(1510,1.6,3.1,-1);gC.sweep=1.2;
glass(s5,"pillA",880,270,gC);plateText(s5,"النقش ينفتح",150,400,gC,690);
glass(s5,"pillB",800,350,gD);plateText(s5,"يصير عالم",200,1510,gD,620);

// ---------- 6. it moves on the beat, so it speaks  (20.5 - 24.5) ----------
var s6=comp("6 إيقاع",4);bg(s6,RED);
var rows=8,rh=250;
for(var i=0;i<rows;i++){var l=s6.layers.addText("يتحرك يتحرك يتحرك يتحرك");l.name="row "+i;style(l,230,i%2?hex("#C9240A"):hex("#FF8A5C"));l.motionBlur=true;
  var dir=i%2?1:-1,y=170+i*rh,x0=540-dir*760,ks=[[0,[x0-dir*900,y]],[.4,[x0,y],"out"]];
  for(var q=1;q<=4;q++){ks.push([q*.5-.08,[x0+dir*(q-1)*260,y],"lin"]);ks.push([q*.5+.22,[x0+dir*q*260,y],"out"]);}K(T(l,"Position"),ks);l.outPoint=2.4;}
word(s6,"وإذا تحرّك",190,BONE,760,.05,1.95,{maxW:880});
ring(s6,YEL,540,1200,1.0,900,60);
var ck={t0:.9,t1:2.4,push:120,frost:5,r:150,sweep:1.25,pos:[[.9,[540,1215]],[2.4,[540,1215],"lin"]],scl:[[.92,[10,10]],[1.1,[112,112],"out"],[1.28,[96,97],"soft"],[1.45,[100,100],"soft"],[1.5,[106,95],"out"],[1.75,[100,100],"soft"],[2.4,[100,100],"lin"]]};
glass(s6,"card",900,560,ck);
var y6=text(s6,"يحكي",400,YEL,540,1290,720);y6.inPoint=.95;
K(T(y6,"Scale"),[[.95,[20,20]],[1.12,[118,118],"out"],[1.3,[97,97],"soft"],[1.45,[100,100],"soft"],[1.5,[108,94],"out"],[1.75,[100,100],"soft"],[2.0,[100,100],"lin"]]);
K(T(y6,"Rotation"),[[.95,-14],[1.2,0,"out"]]);

// recap: six panels pushed through on triplets
var rec=[["نقطة",YEL,INK,"dot",RED],["خط",INK,BONE,"line",YEL],["شكل",PINK,INK,"tri",YEL],["نقش",BLUE,BONE,"star",YEL],["عالم",BONE,INK,"rings",RED],["حكاية",RED,BONE,"",RED]];
for(var i=0;i<6;i++){var pc=comp("p"+i+" "+rec[i][0],2.2);bg(pc,rec[i][1]);var kind=rec[i][3],gc=rec[i][4];
  if(kind=="dot")dot(pc,"d",gc,540,960).property("Transform").property("Scale").setValue([400,400]);
  if(kind=="line")for(var q=0;q<5;q++){if(q==2)continue;var l=shape(pc,"l",540,960),v=group(l).property("Contents"),r=v.addProperty("ADBE Vector Shape - Rect");r.property("ADBE Vector Rect Size").setValue([2400,70]);fill(v,q%2?RED:gc);T(l,"Position").setValue([540,960+(q-2)*270+(q<2?-60:60)]);T(l,"Rotation").setValue(-14);}
  if(kind=="tri"){var l=shape(pc,"t",540,960),v=group(l).property("Contents");v.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(TRI);fill(v,gc);T(l,"Scale").setValue([150,150]);K(T(l,"Rotation"),[[0,-20],[.5,20,"lin"]]);}
  if(kind=="star")for(var y=-3;y<=3;y++)for(var x=-2;x<=2;x++){var l=shape(pc,"s",540+x*300,960+y*300),v=group(l).property("Contents");star(v,150,0);fill(v,gc);var l2=v;var gg=l.property("Contents").addProperty("ADBE Vector Group");star(gg.property("Contents"),80,0);fill(gg.property("Contents"),RED);gg.moveTo(1);}
  if(kind=="rings")for(var q=7;q>=1;q--){var l=shape(pc,"r",540,960),v=group(l).property("Contents");star(v,150*q,0);fill(v,[RED,BONE,BLUE,YEL,INK,PINK,RED][q-1]);T(l,"Rotation").setValue(q*7);}
  if(kind=="star"||kind=="rings"){var tp=shape(pc,"tape",540,960),v=group(tp).property("Contents"),r=v.addProperty("ADBE Vector Shape - Rect");r.property("ADBE Vector Rect Size").setValue([1400,520]);fill(v,rec[i][1]);T(tp,"Rotation").setValue(-4);}
  var t6=text(pc,rec[i][0],360,rec[i][2],540,1070,860);
  K(T(t6,"Scale"),[[0,[125,125]],[.33,[100,100],"out"]]);
  var L=s6.layers.add(pc);L.motionBlur=true;var t=2+i/3;L.startTime=t-.05;L.outPoint=i==5?4:t+1/3+.2;
  var dx=[[0,H],[-W,0],[0,-H],[W,0],[0,H],[-W,0]][i];
  K(T(L,"Position"),[[t-.05,[540+dx[0],960+dx[1]]],[t+.15,[540,960],"out"]]);}

// ---------- 7. back to a dot: it becomes the dot of ؟  (24.5 - 30) ----------
var s7=comp("7 وأنت",5.5);bg(s7,BONE);
var QX=__QX__,QY=__QY__;
var orbs=[[BLUE,250,1560,300],[PINK,880,1480,300],[YEL,560,1760,330],[RED,900,300,220],[YEL,170,250,200]];
for(var i=0;i<orbs.length;i++){var q=orbs[i],l=dot(s7,"light "+i,q[0],q[1],q[2]);var e=l.property("Effects").addProperty("ADBE Gaussian Blur 2");e.property(1).setValue(170);
  K(T(l,"Scale"),[[1.4,[40,40]],[2.4,[q[3],q[3]],"out"],[4.3,[q[3]*1.12,q[3]*1.12],"lin"],[4.9,[30,30],"in"]]);K(T(l,"Opacity"),[[1.4,0],[2.2,80,"soft"],[4.2,80,"lin"],[4.85,0,"soft"]]);
  K(T(l,"Position"),[[1.4,[540,1500]],[2.6,[q[1],q[2]],"out"],[4.9,[q[1]+(i%2?-160:160),q[2]-60],"lin"]]);}
word(s7,"\u200Fوانت، وش",170,INK,720,.75,4.2,{maxW:700});
var qh=text(s7,"بتحكي؟",300,INK,540,1125,930);
var ms=new Shape();ms.vertices=[[-700,-420],[700,-420],[700,300],[-700,300]];ms.closed=true;var mk=qh.property("Masks").addProperty("ADBE Mask Atom");mk.property("ADBE Mask Shape").setValue(ms);
var hole=new Shape(),hr=__HR__,hx=QX-540,hy=QY-1125;hole.vertices=[[hx-hr,hy-hr],[hx+hr,hy-hr],[hx+hr,hy+hr],[hx-hr,hy+hr]];hole.closed=true;
var mk2=qh.property("Masks").addProperty("ADBE Mask Atom");mk2.maskMode=MaskMode.SUBTRACT;mk2.property("ADBE Mask Shape").setValue(hole);
K(T(qh,"Position"),[[1.0,[540,2350]],[1.42,[540,1125],"out"],[1.5,[540,1125],"lin"],[1.57,[540,1150],"out"],[1.85,[540,1120],"soft"],[2.0,[540,1125],"soft"],[4.25,[540,1125],"lin"],[4.65,[540,2400],"in"]]);qh.inPoint=1;
var gE={t0:2.0,t1:4.75,push:80,frost:6,sweep:2.9,pos:[[2.0,[540,1900]],[2.45,[540,1488],"out"],[2.7,[540,1500],"soft"],[4.05,[540,1500],"lin"],[4.45,[540,2150],"in"]],scl:[[2.0,[40,40]],[2.35,[110,92],"out"],[2.6,[97,103],"soft"],[2.8,[100,100],"soft"],[4.65,[100,100],"lin"]]};
glass(s7,"credit",640,210,gE);
function cred(t,size,col,dy,f){var l=text(s7,t,size,col,540,1500,900,f),r=l.sourceRectAtTime(0,false);T(l,"Anchor Point").setValue([r.left+r.width/2,r.top+r.height/2-dy]);K(T(l,"Position"),gE.pos);K(T(l,"Scale"),gE.scl);l.inPoint=2;l.outPoint=4.75;}
cred("صُنع بالكامل في",42,INK,-42,"Alexandria-Medium");cred("EffectCraft",76,INK,30,"Alexandria-Bold");
ring(s7,RED,540,960,.45,420,30);ring(s7,RED,QX,QY,1.5,300,24);
var d7=dot(s7,"dot",RED,540,960);
K(T(d7,"Scale"),[[0,[1250,1250]],[.45,[70,70],"io"],[.6,[104,104],"out"],[.75,[108,72],"soft"],[.87,[62,98],"out"],[1.15,[55,55],"soft"],[1.47,[__QS__*.85,__QS__*1.3],"in"],[1.53,[__QS__*1.5,__QS__*.6],"out"],[1.7,[__QS__,__QS__],"soft"],[4.3,[__QS__,__QS__],"lin"],[4.42,[__QS__*1.3,__QS__*.75],"soft"],[4.75,[80,100],"out"],[5.0,[96,84],"soft"],[5.2,[90,90],"soft"]]);
K(T(d7,"Position"),[[0,[540,960]],[.6,[540,960],"lin"],[.75,[540,985],"soft"],[1.12,[300,330],"out"],[1.5,[QX,QY],"in"],[1.67,[QX,QY-46],"out"],[1.84,[QX,QY],"in"],[4.3,[QX,QY],"lin"],[4.42,[QX,QY+10],"soft"],[4.95,[540,960],"io"]]);

// ---------- master ----------
var M=comp("REEL",30);var S=[[s1,0],[s2,3.5],[s3,7.5],[s4,11.5],[s5,16],[s6,20.5],[s7,24.5]];
for(var i=0;i<S.length;i++){var l=M.layers.add(S[i][0]);l.startTime=S[i][1];}
// one shared finish: a breath of paper grain
var gr=M.layers.addSolid([.5,.5,.5],"grain",W,H,1);var ns=gr.property("Effects").addProperty("ADBE Noise2");ns.property(1).setValue(22);ns.property(2).setValue(0);gr.blendingMode=BlendingMode.SOFT_LIGHT;T(gr,"Opacity").setValue(28);
app.project.save(new File(OUT));
"ok "+app.project.numItems+" items";
