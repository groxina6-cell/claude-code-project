// Perfume ad: a glass bottle (Three.js) filmed in a dark studio, then in dunes at dusk. GSAP holds every move; each frame is drawn from its time alone.
import * as T from 'three';
import gsap from 'gsap';
import {bottle} from './bottle.js';
import {world} from './world.js';
import {mist} from './mist.js';
import {overlay,initText} from './text.js';
export const FPS=30,W=1080,H=1920;
let R,scene,cam,mir,cube,pm,envRT,mirRT,B,Wd,M,tl;
// every animated value lives here
export const S={th:-38,r:8.6,y:1.5,ty:1.12,fov:28,kB:0,kL:0,kR:0,kT:0,sweep:-95,cap:0,capS:0,press:0,desert:0,pan:0,expo:.8};
export async function init(){
 await initText();
 R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.toneMapping=T.ACESFilmicToneMapping;
 scene=new T.Scene();cam=new T.PerspectiveCamera(28,W/H,.1,200);cam.layers.enable(1);mir=cam.clone();mir.layers.enable(1);
 const cRT=new T.WebGLCubeRenderTarget(512,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 cube=new T.CubeCamera(.1,200,cRT);cube.position.set(0,1.2,0);cube.layers.set(1);scene.add(cube);
 pm=new T.PMREMGenerator(R);mirRT=new T.WebGLRenderTarget(W/2,H/2,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 Wd=world(scene,mirRT.texture);B=bottle(scene,cRT.texture);M=mist(scene);
 tl=gsap.timeline({paused:true});const k=(o,a,d,ease='sine.inOut')=>tl.to(S,{...o,duration:d,ease},a),set=(o,a)=>tl.set(S,o,a);
 // 0-4  darkness, one strip of light finds the edge of the glass
 k({kL:3.2,kB:.4},0,.6,'power2.out');k({kB:0,kL:0},3.6,.35,'power2.in');k({sweep:62},.3,3.6,'sine.inOut');k({th:6,r:7.6},0,4,'none');
 // 4-10.2  studio lights switch on, first full orbit
 set({th:-30,r:12.2,y:1.9,ty:1.2,kL:0,sweep:0},4);k({kB:1},4.02,.12,'power4.out');k({kL:1.5},4.5,.12,'power4.out');k({kR:1.5},4.98,.12,'power4.out');k({kT:1.3},5.46,.16,'power4.out');
 k({th:360},4,6.2,'sine.inOut');k({r:10.2},4,6.2,'sine.inOut');
 // 10.2-14.6  second move, close: half a turn from the base up to the cap
 set({th:24,r:5.6,y:.4,ty:.35},10.2);k({th:214},10.2,4.4,'sine.inOut');k({y:3.1,ty:1.42,r:7.5},10.4,4.2,'sine.inOut');
 // 14.6-19.6  cap off, press, spray
 set({th:-24,r:10.2,y:2.1,ty:1.7,pan:.2},14.6);k({th:-6,r:9.8,pan:.45},14.6,5,'sine.out');k({cap:1},14.72,.8,'power2.inOut');k({press:1},16.0,.14,'power3.out');k({press:0},17.2,.4,'power2.out');k({kB:.75,kT:.8},15.6,.6);k({kB:1.5,kL:2},16.0,1.2);
 // 19.5-26  the scent opens into the desert: third orbit
 set({desert:1,pan:0,expo:.5,kB:0,kL:.55,kR:.25,kT:0,th:-205,r:15.5,y:1.1,ty:1.25,cap:0,capS:1},19.55);k({th:155},19.55,6.6,'sine.inOut');k({r:11.6,y:1.45,ty:1.2},19.55,6.6,'sine.inOut');k({capS:0},25.0,.75,'power2.in');
 // 26-31  hero and end card
 k({th:158.5,r:11.1},26.15,5.35,'sine.out');
}
const V=(c,th,r,y,ty,f)=>{const a=th*Math.PI/180,X=Math.cos(a)*S.pan,Z=-Math.sin(a)*S.pan;c.position.set(Math.sin(a)*r+X,y,Math.cos(a)*r+Z);c.up.set(0,1,0);c.lookAt(X,ty,Z);c.fov=f;c.updateProjectionMatrix();c.updateMatrixWorld()};
let bl,bx;
export function draw(c,t,f){
 tl.seek(t);Wd.set(S,t);B.set(S,t);M.set(S,t,H);V(cam,S.th,S.r,S.y,S.ty,S.fov);V(mir,S.th,S.r,-S.y,-S.ty,S.fov);R.toneMappingExposure=S.expo;
 scene.environment=null;Wd.view(cam,false);cube.update(R,scene);envRT=pm.fromCubemap(cube.renderTarget.texture,envRT||null);scene.environment=envRT.texture;scene.environmentIntensity=1;
 Wd.view(cam,true);Wd.ground(false);M.show(false);R.setRenderTarget(mirRT);R.render(scene,mir);R.setRenderTarget(null);Wd.ground(true);M.show(true);
 R.render(scene,cam);
 c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.drawImage(R.domElement,0,0);
 // glow around the brightest parts
 if(!bl){bl=document.createElement('canvas');bl.width=W/4;bl.height=H/4;bx=bl.getContext('2d')}
 bx.filter='brightness(.72) contrast(2.6)';bx.drawImage(R.domElement,0,0,W/4,H/4);bx.filter='none';
 c.globalCompositeOperation='lighter';c.filter='blur(14px)';c.globalAlpha=.24;c.drawImage(bl,0,0,W,H);c.filter='blur(60px)';c.globalAlpha=.2;c.drawImage(bl,0,0,W,H);c.filter='none';c.globalAlpha=1;c.globalCompositeOperation='source-over';
 overlay(c,t,f)}
