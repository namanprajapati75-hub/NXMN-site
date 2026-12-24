/* 3D objects: the N X M N letters plus one object in every [data-3d] slot.
   One canvas. 1 unit = 1 pixel at depth 0, so objects line up with the page. */
(() => {
if (!window.THREE) return;
const T = THREE, NXs = window.NX, box = document.getElementById('gl');
let R; try { R = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return; }
const phone = matchMedia('(max-width:760px)').matches, D = 1500, PAD = .16;
box.append(R.domElement);
R.setClearColor(0, 0); const edge = new T.Plane(new T.Vector3(0, 1, 0), 1e5); R.clippingPlanes = [edge]; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 60, 9000); cam.position.z = D;
scene.add(new T.HemisphereLight('#ffffff', '#c9b8ff', 2.1));
const key = new T.DirectionalLight('#fff3dc', 2.3); key.castShadow = true; key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); key.shadow.bias = -.0006; key.shadow.normalBias = 1.5; key.shadow.radius = 5;
scene.add(key, key.target);
const rim = new T.DirectionalLight('#ff86b4', .8); rim.position.set(900, -200, 500); scene.add(rim);
const wall = new T.Mesh(new T.PlaneGeometry(6000, 6000), new T.ShadowMaterial({ opacity: .2 })); wall.receiveShadow = true; scene.add(wall);

/* paper grain */
const pc = document.createElement('canvas'); pc.width = pc.height = 256; const px = pc.getContext('2d'), im = px.createImageData(256, 256);
for (let i = 0; i < im.data.length; i += 4) { const v = 118 + Math.random() * 74 + (Math.random() < .02 ? -50 : 0); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } px.putImageData(im, 0, 0);
const grain = new T.CanvasTexture(pc); grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.repeat.set(1 / 230, 1 / 230);
const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .88, bumpMap: grain, bumpScale: 1.6, ...o });
const flat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .8, ...o });
const mesh = (g, m, z = 0) => { const k = new T.Mesh(g, m); k.position.z = z; k.castShadow = k.receiveShadow = true; return k; };
const L = new T.SVGLoader();
const shapes = d => L.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(p => T.SVGLoader.createShapes(p)).map(s => {
  const f = a => a.map(p => new T.Vector2(p.x, -p.y)), e = s.extractPoints(14), n = new T.Shape(f(e.shape)); n.holes = e.holes.map(h => new T.Path(f(h))); return n; });
/* cut paper: an outline becomes a thick sheet */
const cut = (d, depth, face, side = face, z = 0, bevel = 2) => mesh(new T.ExtrudeGeometry(typeof d === 'string' ? shapes(d) : d, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 40 }), [mat(face), mat(side)], z);
const circle = r => { const s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); return s; };
const scallop = (r, n, k = .14) => { const s = new T.Shape(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, q = r * (1 - k + k * Math.abs(Math.sin(a * n / 2)) * 2); i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(q, 0); } return s; };
const rrect = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const G = (...k) => { const g = new T.Group(); if (k.length) g.add(...k); return g; };
const at = (o, x, y, z = 0) => { o.position.set(x, y, z); return o; };
const STAR = 'M0-10C1.5-3 3-1.5 10 0 3 1.5 1.5 3 0 10-1.5 3-3 1.5-10 0-3-1.5-1.5-3 0-10Z', HEART = 'M0 34C-60 -4 -54 -52 -26 -52C-10 -52 0 -40 0 -32C0 -40 10 -52 26 -52C54 -52 60 -4 0 34Z';
const starM = (s, c) => { const m = cut(STAR, 3, c, c, 0, .3); m.scale.set(s, s, s); return m; };
const heart = (s, c = C.red) => { const m = cut(HEART, 16, c, '#B3160E', -8, 5); m.scale.setScalar(s); return m; };

/* ---------- N X M N: hollow metal letters with a screen at the back ---------- */
const ptS = p => new T.Shape(p.map(q => new T.Vector2(q[0], q[1])));
/* the same outline, moved inwards by d */
const inset = (p, d) => { const n = p.length, area = p.reduce((a, q, i) => { const r = p[(i + 1) % n]; return a + q[0] * r[1] - r[0] * q[1]; }, 0), s = area > 0 ? 1 : -1; return p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), nu = [-u[1] / lu * s, u[0] / lu * s], nv = [-v[1] / lv * s, v[0] / lv * s], k = d / (1 + nu[0] * nv[0] + nu[1] * nv[1]); return [q[0] + (nu[0] + nv[0]) * k, q[1] + (nu[1] + nv[1]) * k]; }); };
const envMap = (() => { const e = new T.Scene(), add = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; e.add(new T.Mesh(new T.SphereGeometry(40, 24, 16), new T.MeshBasicMaterial({ color: '#07090d', side: T.BackSide })));
  add(26, 5, 0, 17, 8, '#ffffff', 7); add(3, 26, -19, 2, 9, '#bcd4ff', 7); add(4, 24, 19, 1, 6, '#ffd2a0', 6); add(1.4, 30, -6, 0, 22, '#ffffff', 3.4); add(5, 30, 9, 0, 22, '#8fa3c4', .8); add(.7, 30, 2.6, 0, 22, '#ffffff', 2.6); add(2.4, 30, -11, 0, 21, '#5c6f96', 1.2); add(1, 30, 14, 0, 20, '#ffe2bf', 3); add(40, 1.2, 0, 5, 23, '#ffffff', 1.6); add(40, 2, 0, -6, 23, '#28324a', 1); add(30, 3, 0, -16, 8, '#6f86b8', 1.4); const p = new T.PMREMGenerator(R), t = p.fromScene(e, .03).texture; p.dispose(); return t; })();
const cur = { value: new T.Vector3(-9e3, 0, 1) }, metal = new T.MeshStandardMaterial({ color: '#cdd2dc', metalness: 1, roughness: .17, envMap, envMapIntensity: 1.15 });
/* the pointer is a lamp: metal close to it lights up */
metal.onBeforeCompile = s => { s.uniforms.uCur = cur; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uCur;').replace('#include <opaque_fragment>', 'vec2 cd = (gl_FragCoord.xy - uCur.xy) / uCur.z; outgoingLight += vec3(1., .92, .8) * exp(-dot(cd, cd)) * (.22 + .9 * pow(1. - abs(normal.z), 1.5));\n#include <opaque_fragment>'); };
const chrome = new T.MeshStandardMaterial({ color: '#2a3040', metalness: 1, roughness: .06, envMap, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, transparent: true, depthWrite: false });
const hole = new T.MeshBasicMaterial({ color: 0, opacity: 0, transparent: true, blending: T.NoBlending, side: T.DoubleSide });
const DEP = 96, hero = G(), mirror = G(), letters = WORD.map((L, i) => {
  const o = ptS(L.p), q = inset(L.p, 10), r = inset(L.p, 12.5); o.holes = [new T.Path(q.map(v => new T.Vector2(v[0], v[1])))];
  const fr = new T.Mesh(new T.ExtrudeGeometry(o, { depth: DEP, bevelEnabled: true, bevelSize: 3.5, bevelThickness: 5, bevelSegments: 4 }), metal), P = [], K = [];
  r.forEach((a, n) => { const b = r[(n + 1) % r.length]; [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]].forEach(([v, f]) => { P.push(v[0], v[1], f ? DEP : 0); const c = f ? .05 : .95; K.push(c, c, c); }); });
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); lg.setAttribute('color', new T.Float32BufferAttribute(K, 3));
  const wallM = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), face = new T.ShapeGeometry(ptS(q)), sc = new T.Mesh(face, hole), gl = new T.Mesh(face, chrome); gl.position.z = DEP - 4; gl.renderOrder = 3; sc.renderOrder = 2;
  const g = G(fr, new T.Mesh(lg, wallM), sc, gl); g.children.forEach(m => { m.position.x = -L.w / 2; }); hero.add(g);
  const mf = new T.Mesh(face, new T.MeshBasicMaterial({ color: '#000', side: T.DoubleSide })), mr = G(fr.clone(), mf); mf.position.set(-L.w / 2, 0, 20); mirror.add(mr);
  return { g, mr, wallM, mf, w: L.w, tint: new T.Color(NXs.tint[i]) };
});
/* dark hall: the colour of every letter falls on the wall, plus a soft pool of light under the pointer */
const hall = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ clipping: true, uniforms: { uCur: cur, uP: { value: letters.map(() => new T.Vector3()) }, uC: { value: letters.map(() => new T.Vector3()) }, uIn: { value: 0 } },
  vertexShader: '#include <clipping_planes_pars_vertex>\nvoid main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <clipping_planes_vertex>\n}',
  fragmentShader: 'uniform vec3 uCur; uniform vec3 uP[4]; uniform vec3 uC[4]; uniform float uIn;\n#include <clipping_planes_pars_fragment>\nfloat h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\nvoid main(){\n#include <clipping_planes_fragment>\nvec2 f = gl_FragCoord.xy; vec3 c = vec3(.026, .032, .045); for (int i = 0; i < 4; i++) { vec2 d = (f - uP[i].xy) / uP[i].z; c += uC[i] * .30 * exp(-dot(d, d) * 1.15); } vec2 d = (f - uCur.xy) / (uCur.z * 1.7); c += vec3(.10, .095, .085) * exp(-dot(d, d)) * uIn; c += (h(f) - .5) * .014; gl_FragColor = vec4(c, 1.); }' }));
const floorC = document.createElement('canvas'); floorC.width = 2; floorC.height = 128; { const x = floorC.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(7,9,13,.66)'); g.addColorStop(.3, 'rgba(7,9,13,.9)'); g.addColorStop(.55, 'rgba(7,9,13,1)'); g.addColorStop(1, 'rgba(7,9,13,1)'); x.fillStyle = g; x.fillRect(0, 0, 2, 128); }
const floorT = new T.CanvasTexture(floorC); floorT.colorSpace = T.SRGBColorSpace; const floorM = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: floorT, transparent: true, depthWrite: false })); floorM.renderOrder = 1;
hero.add(mirror, hall, floorM);
const cl = v => Math.min(1, Math.max(0, v));
const facet = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true, ...o });
const bx = (a, k, e, c, x, y, z, rz = 0) => { const m = at(mesh(new T.BoxGeometry(a, k, e), flat(c)), x, y, z); m.rotation.z = rz; return m; };
scene.add(hero);

/* ---------- objects in the page ---------- */
const objs = {};
const smallLogo = s => { let x = -686; const g = G(...WORD.map(L => { const m = cut([ptS(L.p)], 14, C.paper, C.paper, 0, 0); m.position.set(x, -190, 0); x += L.w + 24; return m; })); g.scale.setScalar(s); return g; };
objs.phone = () => {
  const g = G(cut(rrect(150, 262, 24), 18, C.ink, C.red, -9, 3)), pic = new Image(), scr = mesh(new T.PlaneGeometry(134, 240), new T.MeshBasicMaterial({ color: '#fff' }), 13); scr.castShadow = false; g.add(scr);
  pic.onload = () => { const c = document.createElement('canvas'); c.width = 268; c.height = 480; const x = c.getContext('2d'); x.beginPath(); x.roundRect?.(0, 0, 268, 480, 34); x.clip(); x.drawImage(pic, 0, 0, 268, 480); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; scr.material.map = t; scr.material.transparent = true; scr.material.needsUpdate = true; draw = 1; };
  pic.src = 'data:image/svg+xml,' + encodeURIComponent(ART.car.replace('<svg ', '<svg width="300" height="534" '));
  const hs = [at(heart(.9), 104, 60, 50), at(heart(.55, C.pink), -112, -50, 60), at(heart(.42), 86, -70, 80)], p = at(cut('M-22-28 30 0-22 28Z', 18, C.sky, C.blue, 0, 4), -96, 84, 40); g.add(...hs, p);
  return { g, size: 335, tick: (t, m) => { g.rotation.set(m.y * .2 + .05, -.42 + Math.sin(t * .8) * .22 + m.x * .3, .06); hs.forEach((h, i) => { h.position.y += Math.sin(t * 1.6 + i * 2) * .16; h.rotation.y = Math.sin(t + i) * .5; }); } };
};
objs.garland = () => {
  const g = G(), ring = G(), n = 15; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = i % 2 ? C.yel : '#F5761A', f = G(cut(scallop(28, 11), 9, c, c, -8, 2), cut(scallop(20, 9), 8, c, c, 4, 2), cut(scallop(11, 7), 7, i % 2 ? '#F5761A' : C.yel, c, 14, 1.5)); at(f, Math.cos(a) * 112, Math.sin(a) * 112, Math.sin(a * 3) * 8); f.rotation.z = i; ring.add(f); }
  const h = heart(1.35); h.position.y = -10; g.add(ring, h, at(starM(2, C.pink), 134, 116, 30), at(starM(1.5, C.blue), -138, 96, 30));
  return { g, size: 320, tick: (t, m) => { g.rotation.set(m.y * .2, Math.sin(t * .6) * .4 + m.x * .3, 0); ring.rotation.z = t * .16; h.scale.setScalar(1.35 * (1 + .07 * Math.max(0, Math.sin(t * 3)) ** 6)); } };
};
objs.clapper = () => {
  const g = G(cut(rrect(260, 160, 12), 20, C.ink, C.red, -10, 2)), stick = G(), bar = (y, p) => { const b = cut('M0-17H262V17H0Z', 20, C.paper, C.paper, -10, 1); p.add(at(b, 0, y, -10)); for (let i = 0; i < 5; i++) p.add(at(cut('M0 17 24-17H48L24 17Z', 1.5, i % 2 ? C.red : C.ink, C.ink, 0, 0), 6 + i * 50, y, 12)); };
  const low = G(); bar(0, low); at(low, -131, 102); g.add(low); bar(17, stick); at(stick, -131, 122, 0); g.add(stick); const lo = at(smallLogo(.145), 0, -4, 12); g.add(lo); [-42, -60].forEach((y, i) => g.add(at(cut(`M0-3H${i ? 120 : 190}V3H0Z`, 2, C.sky, C.sky, 0, 0), -96, y, 12)));
  return { g, size: 420, tick: (t, m) => { g.rotation.set(m.y * .2 + .06, .4 + Math.sin(t * .7) * .2 + m.x * .3, -.05); g.position.y -= 46 * g.scale.x; const k = (t * .45) % 1; stick.rotation.z = k < .78 ? .5 * Math.min(1, k * 4) : k < .84 ? .5 * (1 - (k - .78) / .06) : 0; } };
};
objs.robot = () => {
  const g = G(), headG = G(), eye = x => { const m = cut(rrect(18, 28, 8.9), 4, C.sky, C.sky, 0, 1); return at(m, x, 4, 0); }, e = [eye(-28), eye(28)], face = G(...e, at(cut('M-15 0Q0 15 15 0L15 5Q0 21-15 5Z', 4, C.yel, C.yel, 0, 0), 0, -20, 0));
  headG.add(cut(rrect(158, 118, 34), 84, C.paper, '#E8CFA8', -42, 6), cut(rrect(126, 82, 24), 5, C.ink, C.ink, 46, 2), at(face, 0, 0, 54));
  [-1, 1].forEach(s => { const ear = mesh(new T.CylinderGeometry(21, 21, 17, 24), flat(C.red)); ear.rotation.z = Math.PI / 2; headG.add(at(ear, s * 92, 0, 0)); });
  const bulb = at(mesh(new T.SphereGeometry(13, 20, 14), flat(C.yel, { emissive: '#F8A81C', emissiveIntensity: .3 })), 0, 104, 0); headG.add(at(mesh(new T.CylinderGeometry(3.5, 3.5, 36, 8), flat(C.ink)), 0, 80, 0), bulb); at(headG, 0, 46, 0);
  const arm = s => { const a = G(at(mesh(new T.CylinderGeometry(9, 9, 52, 12), flat(C.sky)), 0, -24, 0), at(mesh(new T.SphereGeometry(15, 16, 12), flat(C.red)), 0, -54, 0)); return at(a, s * 62, -46, 0); }, l = arm(-1), r = arm(1);
  const pencil = G(at(mesh(new T.CylinderGeometry(6, 6, 70, 6), facet(C.yel)), 0, 0, 0), at(mesh(new T.ConeGeometry(6, 16, 6), facet(C.ink)), 0, 43, 0)); at(pencil, 0, -54, 16); pencil.rotation.z = 1.9; r.add(pencil);
  g.add(headG, cut(rrect(100, 84, 24), 62, C.red, '#B3160E', -31, 5), l, r, at(cut('M-13-17 18 0-13 17Z', 6, C.paper, C.paper, 0, 1), 0, -70, 38)); g.children[1].position.y = -70;
  return { g, size: 330, tick: (t, m) => { g.rotation.set(m.y * .12, m.x * .35 + Math.sin(t * .5) * .12, 0); headG.rotation.set(m.y * .28, m.x * .4, Math.sin(t * .9) * .07); face.position.set(m.x * 9, -m.y * 6, 54); const b = (t % 3.6) < .13 ? .1 : 1; e.forEach(q => { q.scale.y = b; }); l.rotation.z = -.35; r.rotation.z = 2.35 + Math.sin(t * 4) * .3; bulb.scale.setScalar(1 + .16 * Math.sin(t * 5)); g.position.y += Math.sin(t * 1.2) * 5; } };
};
/* small background objects */
const spin = (g, size, a = .3, b = .4, o = {}) => ({ g, size, tick: (t, m) => { g.rotation.set(Math.sin(t * a) * .4 + m.y * .2 + (o.x || 0), t * b * (o.full ? 1 : 0) + (o.full ? 0 : Math.sin(t * b) * .6) + m.x * .25, Math.sin(t * .7) * .12 + (o.z || 0)); g.position.y += Math.sin(t * 1.1 + size) * 9; } });
objs.lut = () => { const g = G(); for (let i = 0; i < 27; i++) { const x = i % 3, y = (i / 3 | 0) % 3, z = i / 9 | 0, c = new T.Color(.12 + x * .42, .14 + y * .38, .16 + z * .4), m = mesh(new T.BoxGeometry(27, 27, 27), new T.MeshStandardMaterial({ color: c, roughness: .6 })); g.add(at(m, (x - 1) * 36, (y - 1) * 36, (z - 1) * 36)); } return spin(g, 190, .4, .35, { full: 1, x: .5 }); };
objs.film = () => { const g = G(), cy = (r, h, c, y) => at(mesh(new T.CylinderGeometry(r, r, h, 28), flat(c)), 0, y, 0); g.add(cy(36, 78, C.yel, 0), cy(37, 20, C.red, -10), cy(40, 9, C.ink, 42), cy(40, 9, C.ink, -42), cy(12, 14, C.ink, 52)); const s = cut('M30-34H168L160 34H30Z', 3, C.ink, C.ink, 0, 0); g.add(at(s, 0, 0, 28)); for (let i = 0; i < 6; i++) [-26, 26].forEach(y => g.add(at(cut('M-5-4H5V4H-5Z', 2, C.paper, C.paper, 0, 0), 52 + i * 19, y, 30))); [70, 120].forEach((x, i) => g.add(at(cut('M-21-16H21V16H-21Z', 2, i ? C.pink : C.sky, C.ink, 0, 0), x, 0, 30))); g.children.forEach(k => { k.position.x -= 55; }); return spin(g, 220, .5, .5, { z: -.25 }); };
objs.planet = () => { const g = G(mesh(new T.IcosahedronGeometry(56, 2), facet(C.yel))), r = mesh(new T.TorusGeometry(88, 8, 10, 60), flat(C.red)); r.rotation.x = 1.25; r.scale.z = .5; g.add(r, at(mesh(new T.IcosahedronGeometry(12, 1), facet(C.sky)), 96, 40, 20)); return spin(g, 220, .3, .3, { z: .3 }); };
objs.chip = () => { const g = G(cut(rrect(110, 110, 14), 18, C.ink, '#2a3442', -9, 2), cut(rrect(58, 58, 10), 8, C.sky, C.blue, 9, 2), at(cut('M-9-12 13 0-9 12Z', 4, C.ink, C.ink, 0, 0), 0, 0, 20)); for (let i = 0; i < 4; i++) for (let s = 0; s < 4; s++) { const p = bx(9, 20, 6, C.yel, 0, 0, 0), k = -36 + i * 24; s < 2 ? at(p, k, s ? 66 : -66, 0) : (at(p, s === 2 ? 66 : -66, k, 0), p.rotation.z = Math.PI / 2); g.add(p); } return spin(g, 190, .5, .6, { x: -.3, z: .2 }); };
objs.star = () => spin(G(cut(STAR, 5, C.pink, C.red, -2.500, .8)), 25, .5, .8);
objs.starb = () => spin(G(cut(STAR, 5, C.yel, '#E2701A', -2.500, .8)), 25, .4, .7);
objs.heart = () => spin(heart(1), 130, .5, .8);
objs.play = () => spin(G(cut('M-28-38 40 0-28 38Z', 26, C.sky, C.blue, -13, 6)), 110, .5, .7);
objs.mic = () => { const g = G(mesh(new T.IcosahedronGeometry(36, 2), facet('#C9CFDA')), at(mesh(new T.CylinderGeometry(37, 33, 13, 24), flat(C.yel)), 0, -26, 0), at(mesh(new T.CylinderGeometry(26, 16, 100, 24), flat(C.red)), 0, -82, 0)); g.children.forEach(k => { k.position.y += 46; }); return spin(G(g), 200, .4, .5, { z: -.5 }); };
objs.marigold = () => { const g = G(); [[64, 13, '#F5761A', 0], [50, 12, C.yel, 12], [36, 10, '#F5761A', 24], [20, 8, C.yel, 34]].forEach(q => g.add(cut(scallop(q[0], q[1]), 10, q[2], '#C9550C', q[3], 2.5))); const o = spin(G(g), 160, .4, .5), k = o.tick; o.tick = (t, m) => { k(t, m); g.rotation.z = t * .2; }; return o; };
objs.plane = () => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute([90, 0, 0, -70, 22, 62, -56, 0, 10, 90, 0, 0, -56, 0, -10, -70, 22, -62, 90, 0, 0, -56, 0, 10, -60, -34, 0, 90, 0, 0, -60, -34, 0, -56, 0, -10], 3)); b.computeVertexNormals(); const g = G(mesh(b, facet(C.paper, { side: T.DoubleSide }))); return { g, size: 190, tick: (t, m) => { g.rotation.set(.55 + Math.sin(t) * .12, -.5 + m.x * .3, .3 + Math.sin(t * .8) * .14); g.position.x += Math.sin(t * .6) * 16; g.position.y += Math.sin(t * 1.1) * 13; } }; };
objs.bubble = () => { const d = [0, 1, 2].map(i => at(mesh(new T.SphereGeometry(9, 16, 12), flat(C.ink)), -30 + i * 30, 4, 16)), g = G(cut('M-66-44Q-70-52-58-54L58-50Q70-50 68-38L64 30Q64 42 52 41L-8 40-40 66-36 39-54 38Q-66 38-66 28Z', 22, C.pink, C.red, -11, 4), ...d); d.forEach(q => { q.position.y = 6; }); return { g, size: 170, tick: (t, m) => { g.rotation.set(m.y * .2, -.3 + m.x * .3 + Math.sin(t * .7) * .2, .08); d.forEach((q, i) => { q.position.y = 6 + Math.max(0, Math.sin(t * 4 - i * .8)) * 9; }); g.position.y += Math.sin(t) * 7; } }; };
const reel = (c, r) => { const s = circle(r); for (let i = 0; i < 5; i++) { const h = new T.Path(); h.absarc(Math.cos(i * 1.2566) * r * .56, Math.sin(i * 1.2566) * r * .56, r * .23, 0, Math.PI * 2); s.holes.push(h); } return cut(s, 16, c, C.ink, -8, 2); };
objs.camera = () => {
  const g = G(cut(rrect(230, 140, 14), 80, C.red, '#B3160E', -40, 4)), r1 = at(reel(C.yel, 62), -58, 122, 0), r2 = at(reel(C.sky, 50), 60, 112, 0);
  const lens = G(), cyl = (a, b, h, z, c) => { const m = mesh(new T.CylinderGeometry(a, b, h, 40), flat(c)); m.rotation.x = Math.PI / 2; m.position.z = z; return m; };
  lens.add(cyl(54, 54, 34, 58, C.ink), cyl(47, 47, 30, 84, C.paper), cyl(39, 39, 6, 100, C.ink), at(mesh(new T.SphereGeometry(33, 28, 18), flat(C.sky, { roughness: .12 })), 0, 0, 86), at(mesh(new T.SphereGeometry(15, 20, 14), flat(C.ink, { roughness: .1 })), 0, 0, 108), at(mesh(new T.SphereGeometry(5, 12, 10), new T.MeshBasicMaterial({ color: '#fff' })), 8, 9, 121)); at(lens, -20, -4, 0);
  g.add(r1, r2, lens, at(cut('M-13-13H13V13H-13Z', 6, C.yel, C.yel, 0, 1), 84, 38, 44));
  return { g, size: 330, tick: (t, m) => { g.rotation.set(m.y * .45 + .05, m.x * .8 + Math.sin(t * .5) * .08 + .12, 0); g.position.y -= 40 * g.scale.x; r1.rotation.z = -t * .8; r2.rotation.z = -t; } };
};
objs.naman = () => {
  const N = ["M466 -1V-309L310 -311Q355 -237 336 -188Q316 -138 268 -114Q220 -91 196 -111Q75 -214 70 -219Q26 -261 35 -325Q44 -389 95 -405Q99 -406 466 -405V-523H-50V-619H667V-523H590V55ZM235 -312Q137 -313 125 -269Q117 -239 149 -212Q184 -183 216 -202Q254 -224 253 -312Z", "M644 -523V-619H1354V-523H1279V56L1155 0V-172H948Q948 -121 934 -86Q921 -51 902 -36Q882 -22 859 -18Q836 -13 819 -16Q802 -19 792 -26Q727 -70 686 -119Q676 -131 673 -150Q670 -169 676 -191Q682 -213 698 -232Q713 -252 746 -264Q779 -275 824 -273V-523ZM948 -270 1155 -271V-523H948ZM823 -176Q792 -180 773 -169Q754 -158 754 -143Q753 -128 761 -115Q770 -108 784 -106Q798 -103 810 -122Q823 -141 823 -176Z", "M1804 -1V-309L1648 -311Q1693 -237 1674 -188Q1654 -138 1606 -114Q1558 -91 1534 -111Q1413 -214 1408 -219Q1364 -261 1373 -325Q1382 -389 1433 -405Q1437 -406 1804 -405V-523H1288V-619H2005V-523H1928V55ZM1573 -312Q1475 -313 1463 -269Q1455 -239 1487 -212Q1522 -183 1554 -202Q1592 -224 1591 -312Z"], g = G(), k = N.map((d, i) => { const m = cut(d, 150, C.yel, C.blue, -75, 10); m.position.set([-990, -990, -990][i], -260, 0); return G(m); }), s = [at(starM(10, C.paper), 960, 480, 120), at(starM(6, C.pink), -960, 520, 60)]; g.add(...k, ...s);
  return { g, size: 2150, w: 1, tick: (t, m) => { g.rotation.set(m.y * .22 - .06, -.3 + m.x * .4 + Math.sin(t * .5) * .1, .1); k.forEach((l, i) => { l.position.z = Math.sin(t * 1.1 + i * 1.1) * 44; }); s.forEach((q, i) => { q.rotation.z = t * (i ? -.4 : .3); }); } };
};
const slots = [...document.querySelectorAll('[data-3d]')].map(el => ({ el, k: el.dataset['3d'] }));

/* ---------- layout ---------- */
let W, H, vh, ch, iy = 600, top = 0, draw = 1, born = 0;
function size() {
  W = innerWidth; vh = innerHeight; iy = document.getElementById('intro').offsetTop; ch = Math.round(vh * (1 + PAD * 2)); H = ch; R.setPixelRatio(level ? 1 : Math.min(devicePixelRatio || 1, phone ? 1.75 : 1.5)); R.setSize(W, ch);
  cam.aspect = W / ch; cam.fov = 2 * Math.atan(ch / 2 / D) * 180 / Math.PI; cam.updateProjectionMatrix();
  const S = Math.max(W, vh) * .85, c = key.shadow.camera; Object.assign(c, { left: -S, right: S, top: S, bottom: -S, near: 10, far: 5200 }); c.updateProjectionMatrix(); draw = 1;
}
const E = t => 1 - (1 - t) ** 3, spring = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-6.5 * t) * Math.cos(9 * t);
const V3 = new T.Vector3(), TC = new T.Color();
function heroPose(p, t, age, y0) {
  const st = NXs.stage, sc = st.sc, go = cl((p - .04) / .56), e = go * go * (3 - 2 * go), hid = p > .605, px = R.getPixelRatio(), lamp = NXs.mx || NXs.my;
  /* scrolling: the camera goes through the middle of the X, until its window fills the screen */
  const need = Math.max(W / 88, vh / 150) * 1.12 / sc, k = Math.exp(Math.log(need) * e), c = [st.pos[1][0] - W / 2, vh / 2 - st.pos[1][1] + 190 * sc], m = 1 - (1 - go) ** 3, tilt = (1 - go) ** 2, on = calmN ? 1 : E(cl((age - .25) / 1.6));
  metal.envMapRotation.set(0, sm.x * .55 + (1 - on) * 2.2 + Math.sin(t * .25) * .12, 0); chrome.envMapRotation.set(sm.y * .2, sm.x * .8 + Math.sin(t * .3) * .15, 0); metal.envMapIntensity = .15 + on; chrome.envMapIntensity = on * .55;
  cur.value.set((sm.x + 1) / 2 * W * px, (ch / 2 - sm.y * vh / 2) * px, Math.min(W, vh) * .27 * px); hall.material.uniforms.uIn.value = lamp ? on : 0;
  letters.forEach((L, i) => {
    const x = st.pos[i][0] - W / 2, y = vh / 2 - st.pos[i][1], X = c[0] * (1 - m) + (x - c[0]) * k, Y = c[1] * (1 - m) + (y - c[1]) * k + y0;
    L.g.position.set(X, Y, -DEP * sc); L.g.scale.set(sc * k, sc * k, sc); L.g.rotation.set(sm.y * .05 * tilt, sm.x * .1 * tilt, 0); L.g.visible = !hid;
    const g = NXs.glow[i], pulse = g * (.86 + .14 * Math.sin(t * .9 + i * 1.8)); L.wallM.color.copy(L.tint).multiplyScalar(pulse * .95);
    L.mr.visible = !st.tall && go < .05; if (L.mr.visible) { L.mr.position.set(X, Y - 5 * sc, -DEP * sc); L.mr.scale.set(sc, -sc, sc); L.mf.material.color.copy(L.tint).multiplyScalar(pulse * .55); }
    const cx = (X + W / 2) * px, cy = (ch / 2 + Y + 190 * sc * k) * px, u = hall.material.uniforms; u.uP.value[i].set(cx, cy, 300 * sc * Math.min(k, 3) * px); TC.set(NXs.tint[i]); u.uC.value[i].set(TC.r, TC.g, TC.b).multiplyScalar(pulse * (1 - e * .6));
    if (hid) { NXs.place(i, 0, 0, W, vh, i === 1); return; }
    /* window corners on screen */
    L.g.updateMatrixWorld(true); let l = 1e9, r = -1e9, tp = 1e9, b = -1e9; for (const q of [[0, 0], [L.w, 0], [0, 380], [L.w, 380]]) { V3.set(q[0] - L.w / 2, q[1], 0).applyMatrix4(L.g.matrixWorld); const z = D / (D - V3.z), sx = W / 2 + V3.x * z, sy = vh / 2 - (V3.y - y0) * z; l = Math.min(l, sx); r = Math.max(r, sx); tp = Math.min(tp, sy); b = Math.max(b, sy); }
    NXs.place(i, l, tp, r, b, true);
  });
  hall.visible = !hid; hall.position.set(0, y0, -420); hall.scale.set(W * 1.5, vh * 2.2, 1);
  floorM.visible = !st.tall && go < .05 && !hid; const fy = vh / 2 - st.pos[0][1] + y0; floorM.scale.set(W * 1.2, 460 * sc, 1); floorM.position.set(0, fy - 232 * sc, 30);
}
/* slow phone or laptop: first lower the resolution, then drop shadows */
let slow = 0, prev = 0, level = 0;
function pace(now) {
  const d = now - prev; prev = now; if (d > 250) return;
  slow = Math.max(0, slow + (d > 34 ? 1 : -.6));
  if (slow > 40 && level < 2) { level++; slow = 0; if (level === 1) R.setPixelRatio(1); else { key.castShadow = false; wall.visible = false; } }
}
const calmN = document.documentElement.classList.contains('calm');
let last = 0, sm = { x: 0, y: 0 };
function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden || NXs.view !== 'home' || !document.getElementById('player').hidden) { if (NXs.view !== 'home') box.style.visibility = 'hidden'; return; }
  box.style.visibility = '';
  if (phone && now - last < 20) return; const dts = (now - last) / 1000; last = now;
  const t = now / 1000, y = scrollY, home = document.getElementById('home'), hEnd = home.offsetHeight - vh, pin = y <= hEnd;
  sm.x += (NXs.mx - sm.x) * .06; sm.y += (NXs.my - sm.y) * .06;
  if (!born) born = t; const age = calmN ? 9 : t - born;
  /* canvas follows the page natively after the opening shot, so objects never lag behind the text */
  box.classList.toggle('pin', pin); top = (pin ? 0 : y) - vh * PAD; R.domElement.style.transform = `translate3d(0,${top}px,0)`;
  const r0 = home.getBoundingClientRect(), seen = r0.bottom > -40; let any = seen;
  hero.visible = seen;
  if (seen) { const lift = pin ? 0 : y - hEnd; heroPose(NXs.p, calmN ? 0 : t, age, lift, Math.min(.05, dts)); }
  for (const s of slots) {
    const b = s.el.getBoundingClientRect(), on = b.bottom > -60 && b.top < vh + 60 && b.width > 0;
    if (!on) { if (s.o) s.o.g.visible = false; continue; }
    if (!s.o) { s.o = objs[s.k](); scene.add(s.o.g); }
    const g = s.o.g, k = s.o.w ? Math.min(b.width / s.o.size, b.height / 1000) : Math.min(b.width, b.height * 1.02) / s.o.size; any = true;
    g.visible = true; g.scale.setScalar(k); g.position.set(b.left + b.width / 2 - W / 2, vh / 2 - b.top - b.height / 2, 60); s.o.tick(calmN ? 0 : t, sm);
  }
  if (!any) { if (draw !== 2) { R.clear(); draw = 2; } return; }
  if (calmN && !draw && loop.y === y) return; loop.y = y; draw = 0; NXs.info = R.info.render;
  wall.visible = level < 2 && !(seen && r0.bottom > vh * .4); wall.position.z = -46;
  key.position.set(-620, 900, 1500);
  /* keep the opening scene inside its own section */
  if (seen) { const yb = vh / 2 - r0.bottom; edge.setFromCoplanarPoints(cam.position, new T.Vector3(-100, yb, 0), new T.Vector3(100, yb, 0)); if (edge.normal.y < 0) edge.negate(); } else edge.set(new T.Vector3(0, 1, 0), 1e5);
  R.render(scene, cam); pace(now);
  if (!document.documentElement.classList.contains('gl-on')) document.documentElement.classList.add('gl-on');
}
addEventListener('resize', size); size(); document.fonts.ready.then(size);
R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); document.documentElement.classList.remove('gl-on'); });
requestAnimationFrame(loop);
})();
