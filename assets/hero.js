/* Explore AI Kids — homepage enhancements: reveal-on-scroll + Three.js hero.
   Everything is progressive enhancement: if anything fails, the page still
   looks complete (gradient hero, all content visible). */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Reveal on scroll ---------------- */
  try {
    var targets = document.querySelectorAll('.card, .topic-card, .steps-grid > div');
    if (targets.length && 'IntersectionObserver' in window && !reduceMotion) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
      targets.forEach(function (el, i) {
        el.classList.add('reveal');
        el.style.transitionDelay = ((i % 3) * 70) + 'ms';
        io.observe(el);
      });
    }
  } catch (e) { /* reveal is decorative only */ }

  /* ---------------- Three.js hero ---------------- */
  var canvas = document.getElementById('hero-canvas');
  if (!canvas || !window.THREE) return;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (e) { return; } // WebGL unavailable — gradient hero remains.

  var hero = canvas.parentElement;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 2, 0.1, 100);
  camera.position.set(0, 0.4, 15);

  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  var key = new THREE.DirectionalLight(0xffffff, 1.05);
  key.position.set(5, 8, 7);
  scene.add(key);
  var pinkLight = new THREE.PointLight(0xec5f8f, 0.7, 40);
  pinkLight.position.set(-7, 3, 5);
  scene.add(pinkLight);
  var tealLight = new THREE.PointLight(0x12a5a5, 0.6, 40);
  tealLight.position.set(7, -3, 5);
  scene.add(tealLight);

  var group = new THREE.Group();
  scene.add(group);
  var floaters = [];
  function addFloater(obj, x, y, z, bobSpeed, bobAmp, spin) {
    obj.position.set(x, y, z);
    obj.userData = { baseY: y, bobSpeed: bobSpeed, bobAmp: bobAmp, spin: spin, phase: Math.random() * Math.PI * 2 };
    group.add(obj);
    floaters.push(obj);
  }

  /* Alphabet blocks: canvas-drawn letter faces on a soft 3D block. */
  function letterTexture(letter, bg, fg) {
    var s = 256, c = document.createElement('canvas');
    c.width = c.height = s;
    var ctx = c.getContext('2d');
    var r = 44;
    ctx.beginPath();
    ctx.moveTo(r, 6); ctx.lineTo(s - r, 6); ctx.quadraticCurveTo(s - 6, 6, s - 6, r);
    ctx.lineTo(s - 6, s - r); ctx.quadraticCurveTo(s - 6, s - 6, s - r, s - 6);
    ctx.lineTo(r, s - 6); ctx.quadraticCurveTo(6, s - 6, 6, s - r);
    ctx.lineTo(6, r); ctx.quadraticCurveTo(6, 6, r, 6); ctx.closePath();
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = '900 168px "Arial Rounded MT Bold","Segoe UI",Arial,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(letter, s / 2, s / 2 + 10);
    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }
  function letterBlock(letter, bg, fg, side) {
    var face = new THREE.MeshStandardMaterial({ map: letterTexture(letter, bg, fg), roughness: 0.35, metalness: 0.05 });
    var edge = new THREE.MeshStandardMaterial({ color: side, roughness: 0.5, metalness: 0.05 });
    var mesh = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.75, 1.75), [edge, edge, edge, edge, face, face]);
    return mesh;
  }
  /* Placed at the hero's edges so the centred headline/text stay clear. */
  addFloater(letterBlock('A', '#f0567a', '#ffffff', 0xd63d63), -5.7, 1.35, 0, 0.9, 0.28, 0.25);
  addFloater(letterBlock('B', '#7b4dff', '#ffffff', 0x6435e8), 5.8, 1.45, -0.6, 0.75, 0.32, -0.2);
  addFloater(letterBlock('C', '#0e9595', '#ffffff', 0x0b7c7c), -6.0, -1.65, 0, 1.05, 0.26, 0.22);

  /* Star (extruded shape) */
  function starMesh(color) {
    var shape = new THREE.Shape(), spikes = 5, outer = 1.05, inner = 0.48;
    for (var i = 0; i < spikes * 2; i++) {
      var rad = i % 2 === 0 ? outer : inner;
      var a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
      var x = Math.cos(a) * rad, y = Math.sin(a) * rad;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    var geo = new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 });
    geo.center();
    return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: color, roughness: 0.3, metalness: 0.15 }));
  }
  addFloater(starMesh(0xffb020), 3.2, -2.05, 0.6, 1.2, 0.3, 0.4);
  addFloater(starMesh(0xff6f61), 6.5, -1.5, 0.4, 1.0, 0.3, -0.35);

  /* Sphere + torus + octahedron accents */
  var sphere = new THREE.Mesh(new THREE.SphereGeometry(0.72, 40, 40),
    new THREE.MeshStandardMaterial({ color: 0x7b4dff, roughness: 0.25, metalness: 0.1 }));
  addFloater(sphere, -7.1, -0.35, -1, 0.85, 0.3, 0.15);
  var torus = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.3, 22, 48),
    new THREE.MeshStandardMaterial({ color: 0xf07a12, roughness: 0.3, metalness: 0.1 }));
  torus.rotation.x = 0.7;
  addFloater(torus, 7.3, -0.25, -0.8, 0.95, 0.3, 0.3);
  var octa = new THREE.Mesh(new THREE.OctahedronGeometry(0.55),
    new THREE.MeshStandardMaterial({ color: 0x3a6ff0, roughness: 0.25, metalness: 0.15, flatShading: true }));
  addFloater(octa, 2.7, 2.3, -1.2, 1.15, 0.28, 0.5);

  /* Mouse parallax (desktop pointer only; canvas itself ignores events). */
  var targetX = 0, targetY = 0, parX = 0, parY = 0;
  window.addEventListener('mousemove', function (ev) {
    targetX = (ev.clientX / window.innerWidth - 0.5) * 2;
    targetY = (ev.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function resize() {
    var w = hero.clientWidth, h = hero.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    /* Keep side objects in frame on narrow screens. */
    var spread = w < 640 ? 0.62 : 1;
    group.scale.set(spread, spread, 1);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  /* Pause rendering when the hero is off-screen or the tab is hidden. */
  var heroVisible = true, tabVisible = !document.hidden;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
    }, { threshold: 0.02 }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () { tabVisible = !document.hidden; });

  var clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    if (!heroVisible || !tabVisible) return;
    var t = clock.getElapsedTime();
    if (!reduceMotion) {
      floaters.forEach(function (obj) {
        var u = obj.userData;
        obj.position.y = u.baseY + Math.sin(t * u.bobSpeed + u.phase) * u.bobAmp;
        obj.rotation.y += 0.0035 * u.spin * 4;
        obj.rotation.x = Math.sin(t * 0.4 + u.phase) * 0.12;
      });
      parX += (targetX - parX) * 0.045;
      parY += (targetY - parY) * 0.045;
      group.rotation.y = parX * 0.16;
      group.rotation.x = parY * 0.08;
      group.position.x = parX * 0.35;
    }
    renderer.render(scene, camera);
  }
  tick();
})();
