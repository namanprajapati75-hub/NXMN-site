/* Opening: four 3D letters, N X M N, each one a window onto a different kind of work (3D part: js/scene.js).
   This file fills the windows: the letter's video when the file exists, otherwise moving out-of-focus light. */
const GLYPH = { N: { w: 300, p: [[0, 0], [0, 380], [108, 380], [192, 200], [192, 380], [300, 380], [300, 0], [192, 0], [108, 180], [108, 0]] }, X: { w: 310, p: [[0, 380], [118, 380], [155, 288], [192, 380], [310, 380], [216, 190], [310, 0], [192, 0], [155, 92], [118, 0], [0, 0], [94, 190]] }, M: { w: 390, p: [[0, 0], [0, 380], [116, 380], [195, 212], [274, 380], [390, 380], [390, 0], [284, 0], [284, 184], [222, 58], [168, 58], [106, 184], [106, 0]] } };
const WORD = ['N', 'X', 'M', 'N'].map(k => GLYPH[k]);
(() => {
const NXs = window.NX, home = document.getElementById('home'), stick = home.querySelector('.stick'), still = document.documentElement.classList.contains('calm');
const LIGHT4 = [{ bg: ['#5a1d08', '#1c0703'], c: ['#ffb347', '#ff7a3d', '#ffe0a0', '#ff5470'] }, { bg: ['#101c66', '#04061c'], c: ['#4a78ff', '#ff2f4d', '#ffffff', '#21d4fd'] }, { bg: ['#07564a', '#021a18'], c: ['#22d6b0', '#ffe08a', '#ffffff', '#12b0c4'] }, { bg: ['#45128a', '#12042a'], c: ['#9a4dff', '#ff4fd8', '#3bc9ff', '#d0b4ff'] }];
const back = document.createElement('div'); back.className = 'bg2d'; back.setAttribute('aria-hidden', 'true');
back.innerHTML = `<div class="in">${SITE.hero.map(() => '<div class="pane"><canvas width="320" height="320"></canvas></div>').join('')}<div class="dim"></div></div>`; home.prepend(back);
const panes = [...back.querySelectorAll('.pane')], dim = back.querySelector('.dim');
const keys = SITE.hero.map((h, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'let'; b.dataset.open = h.open[0]; b.dataset.i = h.open[1]; b.setAttribute('aria-label', `Play ${h.name}`); b.innerHTML = `<span>${esc(h.name)}</span>`; stick.insertBefore(b, stick.querySelector('.reveal')); return b; });
NXs.glow = [1, 1, 1, 1]; NXs.tint = LIGHT4.map(l => l.c[0]);
let W, H, tall, hot = -1, act = 0;
keys.forEach((b, i) => { ['pointerenter', 'focus'].forEach(n => b.addEventListener(n, e => { if (e.pointerType !== 'touch') hot = i; })); ['pointerleave', 'blur'].forEach(n => b.addEventListener(n, () => { hot = -1; })); });

/* ---------- where the letters stand, in screen pixels ---------- */
function build() {
  W = innerWidth; H = stick.clientHeight; tall = W / H < .85; const iy = document.getElementById('intro').offsetTop, low = H < 520 && !tall, top = tall ? 82 : low ? 62 : 86, cap = tall ? 40 : low ? 34 : 46, gap = 24;
  const rows = tall ? [[0, 1], [2, 3]] : [[0, 1, 2, 3]], n = rows.length, wide = Math.max(...rows.map(r => r.reduce((a, i) => a + WORD[i].w + gap, -gap))), room = Math.max(90, iy - top - cap * n - 8);
  const sc = Math.min(W * (tall ? .9 : .885) / wide, room / n / 380), pos = [], free = room - 380 * sc * n;
  rows.forEach((r, j) => { const l = r.reduce((a, i) => a + WORD[i].w + gap, -gap) * sc; let x = (W - (tall ? wide * sc : l)) / 2; const k = tall ? (wide * sc - gap * sc) / (l - gap * sc) : 1, y = top + free * .5 + (380 * sc + cap) * j + 380 * sc; r.forEach((i, q) => { if (tall && q) x = (W + wide * sc) / 2 - WORD[i].w * sc; pos[i] = [x + WORD[i].w * sc / 2, y]; x += (WORD[i].w + gap) * sc * (tall ? 1 : k); }); });
  NXs.stage = { sc, pos, tall };
  keys.forEach((b, i) => { b.style.cssText = `left:${pos[i][0] - WORD[i].w * sc / 2}px;top:${pos[i][1] - 380 * sc}px;width:${WORD[i].w * sc}px;height:${380 * sc}px`; });
}
/* the 3D scene tells where each window is on screen */
NXs.place = (i, l, t, r, b, on) => { const s = panes[i].style; if (!on) { s.visibility = 'hidden'; return; } l = Math.max(-2, Math.floor(l) - 2); t = Math.max(-2, Math.floor(t) - 2); r = Math.min(W + 2, Math.ceil(r) + 2); b = Math.min(H + 2, Math.ceil(b) + 2); if (r - l < 4 || b - t < 4) { s.visibility = 'hidden'; return; } s.visibility = 'visible'; s.transform = `translate(${l}px,${t}px)`; s.width = r - l + 'px'; s.height = b - t + 'px'; };

/* ---------- videos: hero clip first, then the matching work video ---------- */
panes.forEach((p, i) => { const h = SITE.hero[i], list = [h.video, h.also].filter(Boolean), next = () => { const src = list.shift(); if (!src) return; const v = document.createElement('video'); Object.assign(v, { muted: true, playsInline: true, loop: true, preload: innerWidth < 760 ? 'metadata' : 'auto' }); v.onloadeddata = () => { p.classList.add('real'); p.v = v; }; v.onerror = () => { v.remove(); next(); }; v.src = src + '#t=0.1'; p.append(v); }; next(); });

/* ---------- light: soft discs and beams, like a city out of focus ---------- */
const spot = LIGHT4.map(l => l.c.map(c => { const s = document.createElement('canvas'); s.width = s.height = 96; const x = s.getContext('2d'), g = x.createRadialGradient(48, 48, 0, 48, 48, 47); g.addColorStop(0, c + '88'); g.addColorStop(.8, c + '99'); g.addColorStop(.92, c + 'dd'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return s; }));
const soft = LIGHT4.map(l => l.c.map(c => { const s = document.createElement('canvas'); s.width = s.height = 128; const x = s.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, c + 'ee'); g.addColorStop(.45, c + '55'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return s; }));
const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const ctx = panes.map(p => p.firstChild.getContext('2d'));
function paint(i, t) {
  const x = ctx[i], L = LIGHT4[i], S = 320, g = x.createLinearGradient(0, 0, S * .4, S); g.addColorStop(0, L.bg[0]); g.addColorStop(1, L.bg[1]);
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, S, S); x.globalCompositeOperation = 'lighter';
  if (i === 1) for (let b = 0; b < 5; b++) { const a = Math.PI / 2 + Math.sin(t * (.5 + b * .13) + b * 1.7) * .75, ox = S * (.1 + b * .2), c = L.c[[0, 1, 3, 0, 1][b]], q = x.createLinearGradient(ox, -10, ox + Math.cos(a) * 380, Math.sin(a) * 380); q.addColorStop(0, c + 'ff'); q.addColorStop(.5, c + '66'); q.addColorStop(1, c + '00'); x.fillStyle = q; x.globalAlpha = .095; for (let w = 1; w < 15; w++) { const o = w * .0105; x.beginPath(); x.moveTo(ox - w / 2, -10); x.lineTo(ox + w / 2, -10); x.lineTo(ox + Math.cos(a - o) * 420, Math.sin(a - o) * 420); x.lineTo(ox + Math.cos(a + o) * 420, Math.sin(a + o) * 420); x.fill(); } x.globalAlpha = 1; }
  const blobs = i === 3 ? 7 : 4; for (let b = 0; b < blobs; b++) { const r = S * (.5 + rnd(b, i) * .6), px = S * (.5 + .55 * Math.sin(t * (.21 + b * .05) + b * 2.1 + i)), py = S * (.5 + .5 * Math.cos(t * (.17 + b * .06) + b * 1.3)); x.globalAlpha = i === 3 ? .75 : .5; x.drawImage(soft[i][b % 4], px - r / 2, py - r / 2, r, r); }
  if (i === 2) for (let b = 0; b < 3; b++) { const u = ((t * .11 + b / 3) % 1) * 2 - .5; x.save(); x.translate(S * u, S / 2); x.rotate(.35); const q = x.createLinearGradient(-46, 0, 46, 0); q.addColorStop(0, L.c[b] + '00'); q.addColorStop(.5, L.c[b] + 'bb'); q.addColorStop(1, L.c[b] + '00'); x.globalAlpha = .8; x.fillStyle = q; x.fillRect(-46, -S, 92, S * 2); x.restore(); }
  const n = [26, 12, 14, 9][i]; for (let b = 0; b < n; b++) { const z = .3 + rnd(b, 1 + i) * .7, r = S * (.05 + .13 * z * z), sp = (.012 + .02 * z) * (i === 2 ? .6 : 1), px = S * ((rnd(b, 2 + i) + Math.sin(t * .2 + b) * .03 + (i === 1 ? t * sp : 0)) % 1.15), py = S * (1.12 - ((rnd(b, 3 + i) + (i === 1 ? 0 : t * sp)) % 1.25)); x.globalAlpha = (.28 + .5 * rnd(b, 5)) * (.65 + .35 * Math.sin(t * (.8 + rnd(b, 6) * 1.6) + b)); x.drawImage(spot[i][b % 4], px - r, py - r, r * 2, r * 2); }
}

/* ---------- every frame ---------- */
let born = 0, last = 0, n = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const off = document.hidden || NXs.view !== 'home' || scrollY > home.offsetHeight || !document.getElementById('player').hidden;
  if (off) { if (!frame.off) panes.forEach(p => p.v?.pause()); frame.off = true; return; } frame.off = false;
  if (now - last < 30 || (still && n > 3)) return; last = now; n++; if (!born) born = now;
  const t = now / 1000, age = still ? 9 : (now - born) / 1000, go = span(NXs.p, .04, .6), one = W < 760, inside = go > .3;
  if (one && !inside) act = Math.floor(t / 4) % 4; const on = inside ? 1 : one ? act : hot;
  panes.forEach((p, i) => {
    const k = Math.min(1, Math.max(0, (age - .7 - i * .22) * 2.2)), fl = k < 1 ? k * (Math.sin(age * 46 + i * 2) > -.2 ? 1 : .25) : 1, want = (on < 0 || on === i ? 1 : one ? .62 : .42) * fl;
    NXs.glow[i] += (want - NXs.glow[i]) * (k < 1 ? 1 : .14); p.style.opacity = NXs.glow[i].toFixed(3);
    if (p.v) { const play = !still && (one || inside ? i === on : true) && !(inside && i !== 1); if (play && p.v.paused) p.v.play().catch(() => {}); if (!play && !p.v.paused) p.v.pause(); }
    else if ((still || p.style.visibility !== 'hidden') && (still || !one || i === on || n % 3 === i % 3)) paint(i, t + i * 7);
  });
  dim.style.opacity = (span(NXs.p, .5, .74) * .58).toFixed(3);
  keys.forEach((b, i) => { b.style.visibility = go > .015 ? 'hidden' : ''; b.classList.toggle('on', on === i); b.classList.toggle('in', age > 1.3 + i * .22); });
}
addEventListener('resize', build); build(); document.fonts.ready.then(build); requestAnimationFrame(frame);
})();
