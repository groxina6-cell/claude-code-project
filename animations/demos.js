// One live demo per library. Each `run(stage, fail)` draws into its stage and returns a cleanup function.
// Demos that load asynchronously report errors through `fail`.
import gsap from 'gsap';
import {animate as motionAnimate} from 'motion';
import {animate as animeAnimate, stagger} from 'animejs';
import lottie from 'lottie-web/build/player/lottie_light.js'; // the light player needs no eval
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {animated, useSpring} from '@react-spring/web';
import autoAnimate from '@formkit/auto-animate';
import Lenis from 'lenis';
import barba from '@barba/core';
import Splitting from 'splitting';
import Vivus from 'vivus';
import {animate as popAnimate} from 'popmotion';
import * as THREE from 'three';
import 'pixi.js/unsafe-eval'; // lets PixiJS run under a strict content security policy
import {Application, Graphics} from 'pixi.js';
import Matter from 'matter-js';
import p5 from 'p5';
import {tsParticles} from '@tsparticles/engine';
import {loadSlim} from '@tsparticles/slim';
import mojs from '@mojs/core';

const Y = '#ffcb1f', R = '#ff4a2e', W = '#fff8e4', K = '#17130d';
const size = s => [s.clientWidth, s.clientHeight];
const box = s => { s.innerHTML = '<div class="box"></div>'; return s.firstChild; };

// A small hand-written Lottie file: a square that spins and pulses.
const ease = {i: {x: [.4], y: [1]}, o: {x: [.6], y: [0]}};
const ease3 = {i: {x: [.4, .4, .4], y: [1, 1, 1]}, o: {x: [.6, .6, .6], y: [0, 0, 0]}};
const lottieData = {v: '5.7.0', fr: 60, ip: 0, op: 120, w: 200, h: 200, assets: [], layers: [{
  ty: 4, ind: 1, ip: 0, op: 120, st: 0, sr: 1, bm: 0, ao: 0,
  ks: {o: {a: 0, k: 100}, p: {a: 0, k: [100, 100, 0]}, a: {a: 0, k: [0, 0, 0]},
    r: {a: 1, k: [{t: 0, s: [0], ...ease}, {t: 119, s: [360]}]},
    s: {a: 1, k: [{t: 0, s: [60, 60, 100], ...ease3}, {t: 60, s: [130, 130, 100], ...ease3}, {t: 119, s: [60, 60, 100]}]}},
  shapes: [{ty: 'gr', it: [
    {ty: 'rc', d: 1, s: {a: 0, k: [80, 80]}, p: {a: 0, k: [0, 0]}, r: {a: 0, k: 14}},
    {ty: 'fl', o: {a: 0, k: 100}, c: {a: 0, k: [1, .29, .18, 1]}, r: 1},
    {ty: 'tr', p: {a: 0, k: [0, 0]}, a: {a: 0, k: [0, 0]}, s: {a: 0, k: [100, 100]}, r: {a: 0, k: 0}, o: {a: 0, k: 100}}]}]}]};

const demos = [
  {name: 'GSAP', use: 'الأقوى للتايم لاين والإعلانات والحركات المرتبة ورا بعض.', code: "gsap.to('.box', {x: 100, rotation: 360})",
    run(s) {
      s.innerHTML = '<div class="row">' + '<div class="box"></div>'.repeat(3) + '</div>';
      const t = gsap.timeline({repeat: -1, repeatDelay: .4, yoyo: true})
        .from(s.querySelectorAll('.box'), {y: 160, rotation: -180, stagger: .15, duration: .8, ease: 'back.out(1.6)'})
        .to(s.querySelectorAll('.box'), {borderRadius: 28, backgroundColor: R, stagger: .1, duration: .5});
      return () => t.kill();
    }},
  {name: 'Motion', use: 'خفيفة وسهلة، وممتازة لواجهات React والمواقع.', code: "animate('.box', {x: 100}, {type: 'spring'})",
    run(s) {
      const a = motionAnimate(box(s), {x: [-90, 90], rotate: [0, 180]}, {type: 'spring', bounce: .5, duration: 1.2, repeat: Infinity, repeatType: 'reverse', repeatDelay: .3});
      return () => a.stop();
    }},
  {name: 'Anime.js', use: 'حركات متتابعة على عناصر كثيرة، وتدعم SVG.', code: "animate('.dot', {scale: 2, delay: stagger(50)})",
    run(s) {
      s.innerHTML = '<div class="dots">' + '<i></i>'.repeat(45) + '</div>';
      const a = animeAnimate(s.querySelectorAll('i'), {scale: [.3, 1.4], backgroundColor: [Y, R], delay: stagger(70, {grid: [9, 5], from: 'center'}), duration: 700, loop: true, alternate: true, ease: 'inOutSine'});
      return () => a.pause();
    }},
  {name: 'Lottie', use: 'تشغّل أنيميشن جاهز طالع من After Effects كملف JSON.', code: "lottie.loadAnimation({container, path: 'a.json'})",
    run(s) {
      s.innerHTML = '<div style="width:200px;height:200px"></div>';
      const a = lottie.loadAnimation({container: s.firstChild, renderer: 'svg', loop: true, autoplay: true, animationData: structuredClone(lottieData)});
      return () => a.destroy();
    }},
  {name: 'React Spring', use: 'حركة طبيعية بفيزياء النابض، لمشاريع React بس.', code: 'const style = useSpring({from: {x: 0}, to: {x: 100}})',
    run(s) {
      const Ball = () => h(animated.div, {className: 'box', style: {borderRadius: 28, ...useSpring({from: {y: -80}, to: {y: 60}, loop: {reverse: true}, config: {tension: 170, friction: 9}})}});
      const root = createRoot(s.appendChild(document.createElement('div')));
      root.render(h(Ball));
      return () => root.unmount();
    }},
  {name: 'AutoAnimate', use: 'سطر واحد يحرّك القوائم إذا أضفت أو حذفت أو رتبت.', code: "autoAnimate(document.querySelector('ul'))",
    run(s) {
      s.innerHTML = '<div class="list">' + [1, 2, 3, 4, 5, 6, 7, 8].map(n => `<b>${n}</b>`).join('') + '</div>';
      const l = s.firstChild; autoAnimate(l, {duration: 450});
      const t = setInterval(() => l.append(...[...l.children].sort(() => Math.random() - .5)), 1100);
      return () => clearInterval(t);
    }},
  {name: 'Lenis', use: 'سكرول ناعم للصفحة كاملة. جرّب تسحب داخل المربع.', code: 'new Lenis({autoRaf: true})',
    run(s) {
      s.innerHTML = '<div class="scroller"><div>' + ['انزل', 'بنعومة', 'شوي', 'شوي', 'لين', 'الآخر'].map(w => `<span>${w}</span>`).join('') + '</div></div>';
      const w = s.firstChild, l = new Lenis({wrapper: w, content: w.firstChild, autoRaf: true});
      let down = false; const go = () => { down = !down; l.scrollTo(down ? 'bottom' : 'top', {duration: 2.2}); };
      go(); const t = setInterval(go, 3200);
      return () => { clearInterval(t); l.destroy(); };
    }},
  {name: 'Barba.js', use: 'انتقال ناعم بين صفحات الموقع بدون تحميل كامل. اضغط الرابط.', code: 'barba.init({transitions: [{leave, enter}]})',
    run(s) {
      const url = n => new URL('?page=' + n, location.href).href;
      const page = n => `<div class="pg" data-barba="container" data-barba-namespace="p${n}" style="background:${n === 1 ? R : Y};color:${K}"><b class="word">صفحة ${n === 1 ? '١' : '٢'}</b><a data-barba-history="replace" href="${url(3 - n)}">${n === 1 ? 'روح للثانية' : 'ارجع للأولى'}</a></div>`;
      s.innerHTML = `<div data-barba="wrapper">${page(1)}</div>`;
      barba.init({
        prevent: ({el}) => !el.closest('[data-barba="wrapper"]'),
        transitions: [{
          leave: ({current}) => gsap.to(current.container, {xPercent: -100, opacity: 0, duration: .4}).then(() => {}),
          enter: ({next}) => gsap.from(next.container, {xPercent: 100, opacity: 0, duration: .4}).then(() => {}),
        }]});
      // A real site fetches the next page. This demo is one file, so both pages go in Barba's cache.
      const fill = () => [1, 2].forEach(n => barba.cache.set(url(n), Promise.resolve({html: `<html><body><div data-barba="wrapper">${page(n)}</div></body></html>`, url: {href: url(n), ...barba.url.parse(url(n))}}), 'init', 'fulfilled'));
      fill(); barba.hooks.after(fill);
      return () => barba.destroy();
    }},
  {name: 'Splitting', use: 'تقسّم النص عشان تحرّكه. للعربي قسّم بالكلمات، لأن تقسيم الحروف يفكها عن بعض.', code: "Splitting({target: '.title', by: 'words'})",
    run(s) {
      const play = () => { s.innerHTML = '<div class="split" style="direction:rtl;font-size:28px;font-weight:700;padding:16px;text-align:center">كل كلمة تطلع لحالها هنا</div>'; Splitting({target: s.firstChild, by: 'words'}); };
      play(); const t = setInterval(play, 3000);
      return () => clearInterval(t);
    }},
  {name: 'Vivus', use: 'ترسم خطوط SVG كأنها تنرسم باليد. حلوة للشعارات.', code: "new Vivus('logo', {duration: 100})",
    run(s) {
      s.innerHTML = `<svg width="200" height="170" viewBox="0 0 200 170" fill="none" stroke="${Y}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 150H180"/><path d="M40 150V80L100 30L160 80V150"/><path d="M85 150V105H115V150"/><path stroke="${R}" d="M165 25a14 14 0 1 1-28 0a14 14 0 1 1 28 0"/></svg>`;
      let on = true;
      const v = new Vivus(s.firstChild, {type: 'oneByOne', duration: 110, start: 'autostart'}, i => setTimeout(() => on && i.play(i.getStatus() === 'end' ? -1 : 1), 500));
      return () => { on = false; v.stop(); };
    }},
  {name: 'Animate.css', use: 'حركات جاهزة بـCSS بس. تضيف الكلاس وخلاص.', code: '<h1 class="animate__animated animate__bounceIn">',
    run(s) {
      const names = ['bounceIn', 'tada', 'flipInX', 'rubberBand', 'zoomInDown', 'jackInTheBox']; let i = 0;
      const play = () => { const n = names[i++ % names.length]; s.innerHTML = `<div class="word animate__animated animate__${n}">${n}</div>`; };
      play(); const t = setInterval(play, 1700);
      return () => clearInterval(t);
    }},
  {name: 'Popmotion', use: 'تحسب لك أرقام الحركة. قديمة، والأفضل Motion للجديد.', code: 'animate({from: 0, to: 100, onUpdate: v => …})',
    run(s) {
      const b = box(s);
      const a = popAnimate({from: -100, to: 100, type: 'spring', stiffness: 90, damping: 7, repeat: Infinity, repeatType: 'reverse', repeatDelay: 300, onUpdate: v => { b.style.transform = `translateX(${v}px) scale(${1 + Math.abs(v) / 250})`; }});
      return () => a.stop();
    }},
  {name: 'Three.js', use: 'مشاهد ثلاثية الأبعاد كاملة داخل المتصفح.', code: 'new THREE.WebGLRenderer().render(scene, camera)',
    run(s) {
      const [w, hh] = size(s), r = new THREE.WebGLRenderer({antialias: true, alpha: true});
      r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, hh); s.append(r.domElement);
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, w / hh, .1, 50); cam.position.z = 5;
      const geo = new THREE.TorusKnotGeometry(1, .34, 128, 24), mat = new THREE.MeshStandardMaterial({color: Y, roughness: .35});
      const mesh = new THREE.Mesh(geo, mat), sun = new THREE.DirectionalLight(W, 3), rim = new THREE.DirectionalLight(R, 4);
      sun.position.set(3, 4, 5); rim.position.set(-4, -2, 1); scene.add(mesh, sun, rim, new THREE.AmbientLight(W, .4));
      r.setAnimationLoop(t => { mesh.rotation.set(t / 2600, t / 1700, 0); r.render(scene, cam); });
      return () => { r.setAnimationLoop(null); geo.dispose(); mat.dispose(); r.dispose(); r.forceContextLoss(); };
    }},
  {name: 'PixiJS', use: 'رسم ثنائي الأبعاد سريع جدًا للألعاب والمؤثرات.', code: 'await new Application().init({background: "#000"})',
    run(s, fail) {
      const app = new Application(); let live = true, ready = false;
      app.init({resizeTo: s, background: K, antialias: true, preference: 'webgl'}).then(() => {
        ready = true; if (!live) return app.destroy(true);
        s.append(app.canvas);
        const all = Array.from({length: 60}, (_, i) => { const g = new Graphics().star(0, 0, 5, 6 + i % 7 * 2).fill(i % 3 ? Y : R); app.stage.addChild(g); return g; });
        let t = 0;
        app.ticker.add(k => { t += k.deltaTime / 60; all.forEach((g, i) => { const a = i * .42 + t * .7, d = 12 + i * 2.1; g.position.set(app.screen.width / 2 + Math.cos(a) * d * 1.2, app.screen.height / 2 + Math.sin(a) * d * .8); g.rotation = a * 2; }); });
      }).catch(e => live && fail(e));
      return () => { live = false; if (ready) app.destroy(true); };
    }},
  {name: 'Matter.js', use: 'فيزياء حقيقية: جاذبية وتصادم وارتداد.', code: 'Composite.add(engine.world, [ball, ground])',
    run(s) {
      const {Engine, Render, Runner, Bodies, Composite} = Matter, [w, hh] = size(s), e = Engine.create(), wall = {isStatic: true, render: {fillStyle: W}};
      const r = Render.create({element: s, engine: e, options: {width: w, height: hh, wireframes: false, background: K, pixelRatio: Math.min(devicePixelRatio, 2)}}), run = Runner.create();
      Composite.add(e.world, [Bodies.rectangle(w / 2, hh + 15, w * 2, 50, wall), Bodies.rectangle(-20, 0, 40, hh * 3, wall), Bodies.rectangle(w + 20, 0, 40, hh * 3, wall)]);
      let n = 0; const drop = [];
      const t = setInterval(() => {
        const x = w * (.2 + Math.random() * .6), o = {restitution: .6, render: {fillStyle: n % 3 ? Y : R}};
        const b = n++ % 2 ? Bodies.circle(x, -20, 15, o) : Bodies.rectangle(x, -20, 30, 30, o);
        drop.push(b); Composite.add(e.world, b); if (drop.length > 28) Composite.remove(e.world, drop.shift());
      }, 260);
      Render.run(r); Runner.run(run, e);
      return () => { clearInterval(t); Render.stop(r); Runner.stop(run); Engine.clear(e); };
    }},
  {name: 'p5.js', use: 'فن ورسم بالكود. أسهل بداية لو تبي تتعلم.', code: 'function draw() { circle(mouseX, mouseY, 40) }',
    run(s) {
      const [w, hh] = size(s);
      const p = new p5(q => {
        q.setup = () => { q.createCanvas(w, hh); q.noStroke(); };
        q.draw = () => { q.background(K); for (let j = 0; j < 6; j++) for (let x = 0; x <= w; x += 14) { q.fill(j % 2 ? R : Y); q.circle(x, hh / 2 + (j - 2.5) * 26 + q.sin(x * .02 + q.frameCount * .04 + j * .7) * 18, 5 + 4 * q.sin(x * .05 + j)); } };
      }, s);
      return () => p.remove();
    }},
  {name: 'tsParticles', use: 'خلفيات جزيئات ونقاط متصلة وثلج واحتفالات.', code: "tsParticles.load({id: 'bg', options})",
    run(s, fail) {
      s.innerHTML = '<div style="position:absolute;inset:0"></div>'; let c, live = true;
      slimReady.then(() => tsParticles.load({id: 'particles-demo', element: s.firstChild, options: {fullScreen: {enable: false}, background: {color: K}, particles: {
        number: {value: 45}, paint: {fill: {color: {value: [Y, R, W]}, enable: true}}, color: {value: [Y, R, W]}, size: {value: {min: 2, max: 5}}, move: {enable: true, speed: 1.6}, links: {enable: true, color: Y, distance: 90, opacity: .5}}}}))
        .then(x => { c = x; if (!live) c?.destroy(); }).catch(e => live && fail(e));
      return () => { live = false; c?.destroy(); };
    }},
  {name: 'mo.js', use: 'انفجارات ومؤثرات صغيرة لأزرار اللايك والتفاعل.', code: 'new mojs.Burst({count: 12}).play()',
    run(s) {
      s.innerHTML = '<div style="position:absolute;inset:0"></div>';
      const b = new mojs.Burst({parent: s.firstChild, radius: {20: 95}, count: 12, angle: {0: 40}, children: {shape: ['circle', 'rect', 'cross'], fill: [Y, R, W], stroke: Y, radius: 11, scale: {1: 0}, duration: 1100, easing: 'cubic.out'}});
      b.replay(); const t = setInterval(() => b.replay(), 1500);
      return () => { clearInterval(t); b.stop(); };
    }},
];
const slimReady = loadSlim(tsParticles);

const grid = document.getElementById('grid'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const status = window.demoStatus = {};
const fail = (d, e) => { status[d.name] = String(e); d.stage.textContent = 'ما اشتغلت على هذا المتصفح'; console.error(d.name, e); };
const start = d => {
  stop(d); d.stage.textContent = '';
  status[d.name] = 'ok';
  try { d.end = d.run(d.stage, e => fail(d, e)); } catch (e) { fail(d, e); }
};
const stop = d => { try { d.end?.(); } catch (e) { console.error(d.name, e); } d.end = null; };
const seen = new IntersectionObserver(list => list.forEach(x => { const d = demos.find(d => d.stage === x.target); x.isIntersecting ? !d.end && start(d) : stop(d); }), {rootMargin: '80px'});
demos.forEach((d, i) => {
  const a = document.createElement('article');
  a.innerHTML = `<div class="stage"></div><div class="top"><h2 dir="ltr"></h2><button id="replay-${i}">${calm ? 'تشغيل' : 'إعادة'}</button></div><p></p><code></code>`;
  a.querySelector('h2').textContent = d.name; a.querySelector('p').textContent = d.use; a.querySelector('code').textContent = d.code;
  a.querySelector('button').onclick = () => start(d);
  d.stage = a.firstChild; grid.append(a);
  if (!calm) seen.observe(d.stage);
});
