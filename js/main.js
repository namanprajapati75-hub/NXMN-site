/* Page building, player, slider, navigation. 3D objects are in scene.js. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const span = (p, a, b) => ease(clamp((p - a) / (b - a)));
if (calm) document.documentElement.classList.add('calm');

/* ---------- lists of videos ---------- */
const LISTS = { showreel: [SITE.showreel], work: SITE.work, ailab: [SITE.aiLab.raw, SITE.aiLab.final] };
for (const [k, p] of Object.entries(SITE.pages)) {
  p.reels.forEach(r => { r.user ||= p.handle || SITE.instagram; });
  LISTS[k] = p.reels;
}
const missing = new Set();

/* A box that shows the sample drawing and swaps to the real video when the file exists */
const media = v => `<div class="media" data-src="${esc(v.video)}">${ART[v.art] || ''}<span class="smp">Sample</span></div>`;
const card = (list, i) => { const v = LISTS[list][i]; return `<button class="th" type="button" data-open="${list}" data-i="${i}" aria-label="Play ${esc(v.title)}">${media(v)}<span class="pl">${IC.play}</span></button>`; };

const near = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  near.unobserve(e.target);
  const box = e.target, src = box.dataset.src;
  if (!src || missing.has(src)) return noFile(box);
  const v = document.createElement('video');
  Object.assign(v, { muted: true, playsInline: true, preload: 'metadata', loop: true });
  v.onloadeddata = () => { box.classList.add('real'); if (box.hasAttribute('data-auto') && !calm) v.play().catch(() => {}); };
  v.onerror = () => { missing.add(src); v.remove(); noFile(box); };
  v.src = src + '#t=0.1';
  box.append(v);
}), { rootMargin: '300px' });
function noFile(box) { if (!SITE.showSamples) box.closest('[data-item]')?.remove(); }
const watch = root => $$('.media', root).forEach(m => near.observe(m));

const frame = (v, o = '') => `<div class="reel ${v.wide ? 'wide' : ''} ${o}">
  <div class="vid">${media(v)}</div>
  <div class="r-top"><i class="av">${esc(v.user[0])}</i><b>${esc(v.user)}</b><a class="follow" href="https://instagram.com/${esc(v.user)}" target="_blank" rel="noopener">Follow</a></div>
  <div class="r-side"><button type="button" class="like" aria-label="Like" aria-pressed="false">${IC.heartf}<small>Like</small></button><button type="button" class="talk" aria-label="Comment">${IC.talk}<small>Comment</small></button><button type="button" class="share" aria-label="Share">${IC.send}<small>Share</small></button><button type="button" class="save" aria-label="Save" aria-pressed="false">${IC.save}</button></div>
  <div class="r-cap"><p>${esc(v.cap)}</p><span>${IC.note} Original audio</span></div>
  <div class="r-bar"><i></i></div></div>`;

/* ---------- build the page ---------- */
$('#mark').innerHTML = LOGO(C.paper, C.red, true);
$('#wall-logo').innerHTML = LOGO(C.paper, C.red, false);
$('#clients').innerHTML = `<div class="belt">${[1, 2, 3, 4].map(n => `<div ${n > 1 ? 'aria-hidden="true"' : ''}>${SITE.clients.map(c => `<span>${esc(c)}</span><i></i>`).join('')}</div>`).join('')}</div>`;
$('#prev').innerHTML = IC.left; $('#next').innerHTML = IC.right;

const FILT = [['all', 'All'], ['brands', 'Brands'], ['events', 'Events'], ['reels', 'Reels']];
$('#filters').innerHTML = FILT.map((f, i) => `<button type="button" data-f="${f[0]}" aria-pressed="${!i}">${f[1]}</button>`).join('');
const flow = $('#flow3');
flow.innerHTML = SITE.work.map((w, i) => `<div class="cf ${w.wide ? 'w' : ''}" data-item data-type="${esc(w.type)}"><div class="in">${card('work', i)}</div></div>`).join('');

const cmp = SITE.compare;
$('#ba').innerHTML = `<div class="raw">${ART[cmp.art]}</div><div class="fin">${ART[cmp.art]}<b class="burn">${esc(cmp.caption)}</b></div><span class="l">Raw</span><span class="l r">Final</span><div class="h"><i>${IC.lr}</i></div><input type="range" min="0" max="100" value="50" aria-label="Compare raw and final">`;
/* use real photos only when both exist */
Promise.all([cmp.raw, cmp.final].map(s => new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = no; m.alt = ''; m.src = s; }))).then(([a, b]) => { $('#ba .raw').replaceChildren(a); $('#ba .fin').replaceChildren(b); $('#ba').classList.add('photo'); }).catch(() => {});

const promptHTML = esc(SITE.aiLab.prompt).replace(/\*(.+?)\*/g, '<mark>$1</mark>');
$('#aiflow').innerHTML = `<div><h3>What I typed</h3><div class="pr"><p>${promptHTML}</p><button class="btn" type="button" data-copy="${esc(SITE.aiLab.prompt.replace(/\*/g, ''))}">Copy prompt</button></div></div>
<div class="tilt"><h3>What AI gave</h3><div class="box dull">${card('ailab', 0)}</div></div><div class="tilt"><h3>What I finished</h3><div class="box">${card('ailab', 1)}</div></div>`;

const wavebars = (n, s) => { let b = ''; for (let i = 0; i < n; i++) { const h = 20 + 70 * Math.abs(Math.sin(i * s) * Math.cos(i * .23 * s)); b += `<rect x="${i * 10}" y="${50 - h / 2}" width="6" height="${h}" rx="3"/>`; } return `<svg viewBox="0 0 ${n * 10} 100" preserveAspectRatio="none" fill="${C.ink}" aria-hidden="true">${b}</svg>`; };
const STRIP = {
  text: `<u style="flex:1.2">Hook line</u><s style="flex:1"></s><u style="flex:1.6">Captions</u><u style="flex:.8">Logo</u>`,
  fx: `<s style="flex:.8"></s><u style="flex:.6">Whoosh</u><s style="flex:1.3"></s><u style="flex:.5">Hit</u><s style="flex:1.2"></s>`,
  video: [['run', 1.2], ['steel', .6], ['medal', .5], ['run', .9], ['cam', .4], ['steel', .5], ['run', 1.1]].map(v => `<u style="flex:${v[1]}">${ART[v[0]]}</u>`).join(''),
  voice: `<u style="flex:1.8">${wavebars(60, .9)}</u><s style="flex:.6"></s><u style="flex:1.6">${wavebars(50, 1.3)}</u>`,
  music: `<u style="flex:1">${wavebars(130, .61)}</u>`
};
$('#slabs').innerHTML = SITE.layers.map((l, i) => `<button type="button" class="slab ${l.id}" data-l="${i}" style="--i:${SITE.layers.length - 1 - i}" aria-pressed="${i === 0}"><em>${esc(l.name)}</em><span>${STRIP[l.id] || ''}<b class="ph2"></b></span></button>`).join('');
const why = i => {
  $$('.slab').forEach((s, n) => s.setAttribute('aria-pressed', n === i));
  $('#why').innerHTML = `<p class="hint">One reel, opened up. Tap any layer to see why it is there.</p><div class="tabs">${SITE.layers.map((l, n) => `<button type="button" data-l="${n}" aria-pressed="${n === i}">${esc(l.name)}</button>`).join('')}</div><h3>${esc(SITE.layers[i].name)}</h3><p class="ans" aria-live="polite">${esc(SITE.layers[i].why)}</p>`;
};
why(0);

$('#pg').innerHTML = Object.entries(SITE.pages).map(([k, p]) => `<a href="#reels-${k}" class="pc"><div class="duo"><div>${ART[p.arts[1]]}</div><div>${ART[p.arts[0]]}</div></div><h3>${esc(p.name)}</h3><p>${esc(p.short)}</p></a>`).join('');
$('#sv').innerHTML = SITE.services.map(s => `<article><div class="slot" data-3d="${s.prop}"></div><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><a class="btn" href="#contact" data-service="${esc(s.name)}" aria-label="Contact for ${esc(s.name)}">Contact for this service</a></article>`).join('');
$('#ways').innerHTML = [['WhatsApp', SITE.phone, `https://wa.me/${SITE.whatsapp}`], ['Call', SITE.phone, `tel:+${SITE.whatsapp}`], ['Email', SITE.email, `mailto:${SITE.email}`], ['Instagram', '@' + SITE.instagram, `https://instagram.com/${SITE.instagram}`]].map(w => `<a href="${esc(w[2])}" ${w[2][0] === 'h' ? 'target="_blank" rel="noopener"' : ''}><b>${w[0]}</b><span>${esc(w[1])}</span></a>`).join('');
$('#f-service').innerHTML = SITE.services.map(s => `<option>${esc(s.name)}</option>`).join('') + '<option>Something else</option>';

/* "imagination" gets the colours of the sunrise, letter by letter */
$('#im').innerHTML = [...'imagination'].map((l, i) => `<i style="color:${['#FFF0A0', '#FFE45C', '#F8DC1C', '#FFC928', '#FFB52E', '#FFA13F', '#FF9152', '#FF8468', '#FF7F83', '#FF82A0', '#FF86B4'][i]}">${l}</i>`).join('');

/* section edges: hills in the next colour with paper plants that grow as you scroll (js/garden.js) */
$$('section[data-c]').forEach(s => {
  if (!GARDEN[s.id]) return;
  const w = document.createElement('div'); w.className = 'edge'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = GARDEN[s.id](); s.prepend(w);
});
for (const [id, d] of Object.entries(DECO)) { const w = document.createElement('div'); w.className = 'deco d-' + id; w.setAttribute('aria-hidden', 'true'); w.innerHTML = d; $('#' + id)?.prepend(w); }

/* ---------- bottom timeline ---------- */
const NAV = [['home', 'Home', 'coal', 1], ['work', 'Work', 'paper', 1.2], ['compare', 'Raw vs final', 'sky', 1.1], ['ai', 'AI Lab', 'pink', .9], ['edit', 'Edit ke peeche', 'teal', 1.2], ['pages', 'My pages', 'yel', .9], ['services', 'Services', 'butter', 1], ['about', 'About', 'red', .8], ['contact', 'Contact', 'blue', 1]];
$('#tl').innerHTML = `<div class="cl">${NAV.map(n => `<a href="#${n[0]}" style="--c:var(--${n[2]});--w:${n[3]}" class="${n[2]}">${n[1]}</a>`).join('')}<i class="ph"></i></div><a class="wa" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>`;
const clips = $$('.tl .cl a'), head = $('.tl .ph');

/* ---------- top menu: liquid glass once you scroll ---------- */
const nav = $('#top'), LIGHT = ['sky', 'pink', 'teal', 'yel', 'butter'];
function glass() {
  nav.classList.toggle('glass', scrollY > 24); nav.classList.toggle('sky', state.view === 'home');
  const y = 46, s = $$(state.view === 'home' ? '#home-view section, .clients' : '#wall').findLast(e => e.getBoundingClientRect().top <= y);
  nav.classList.toggle('dark', !!s && (s.id === 'clients' || LIGHT.includes(s.dataset.c)));
}
/* Real edge refraction where the browser supports it (Chrome, Edge). Others get the frosted version. */
function lens() {
  if (!window.chrome || !nav.offsetWidth) return;
  const w = nav.offsetWidth, h = nav.offsetHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'), d = x.createImageData(w, h), r = Math.min(h / 2, 26), rim = 20;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = i + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r, mx = Math.max(qx, 0), my = Math.max(qy, 0), l = Math.hypot(mx, my), dist = r - l - Math.min(Math.max(qx, qy), 0);
    const b = Math.max(0, 1 - dist / rim) ** 2, nx = (l ? mx / l : qx > qy ? 1 : 0) * Math.sign(px), ny = (l ? my / l : qy >= qx ? 1 : 0) * Math.sign(py), o = (j * w + i) * 4;
    d.data[o] = 128 - nx * b * 127; d.data[o + 1] = 128 - ny * b * 127; d.data[o + 2] = 128; d.data[o + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  $('#lens').innerHTML = `<feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feDisplacementMap in="b" in2="m" scale="58" xChannelSelector="R" yChannelSelector="G" result="r"/><feColorMatrix in="r" type="saturate" values="1.5"/>`;
  nav.classList.add('lens');
}

/* ---------- scroll driven things ---------- */
const state = window.NX = { p: 0, target: 0, view: 'home', mx: 0, my: 0 };
const secs = NAV.map(n => $('#' + n[0])), edges = $$('.edge').map(w => ({ w, plants: $$('.gp', w) }));
function hero(p) {
  const t = 1 - span(p, .02, .2), it = $('#intro'); it.style.opacity = t; it.style.visibility = t < .02 ? 'hidden' : ''; it.style.transform = `translateY(${(1 - t) * 60}px)`;
  $('#mark').style.setProperty('--m', t);
  const r = span(p, .6, .86), rv = $('#reveal'); rv.style.opacity = r; rv.style.visibility = p < .6 ? 'hidden' : ''; rv.style.transform = `scale(${1.25 - r * .25})`;
}
function curve() {
  const r = flow.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return;
  const mid = r.left + r.width / 2; let best = 1e9, cur;
  $$('.cf:not([hidden])', flow).forEach(c => {
    const b = c.getBoundingClientRect(), d = (b.left + b.width / 2 - mid) / (r.width * .5), a = clamp(d, -1.3, 1.3);
    if (!calm) c.firstElementChild.style.transform = `translateZ(${-Math.abs(a) * 260}px) rotateY(${a * -46}deg)`;
    if (Math.abs(d) < best) { best = Math.abs(d); cur = c; }
  });
  if (cur && state.cur !== cur) {
    state.cur = cur; $$('.cf', flow).forEach(c => c.classList.toggle('on', c === cur));
    const w = SITE.work[+$('.th', cur).dataset.i]; $('#now').innerHTML = `<b>${esc(w.title)}</b>${esc(w.info)}`;
  }
}
function tick() {
  const y = scrollY, vh = innerHeight;
  glass();
  if (state.view === 'home') {
    const H = secs[0]; state.target = calm ? 0 : clamp(y / Math.max(1, H.offsetHeight - vh));
    edges.forEach(({ w, plants }) => {
      const top = w.parentElement.getBoundingClientRect().top; if (top < -60 || top > vh + 260) return;
      const k = calm ? 1 : clamp((vh * 1.02 - top) / (vh * .5));
      plants.forEach((b, i) => { const g = clamp(k * 1.7 - (i * 37 % 100) / 145), e = 1 + 2.2 * (g - 1) ** 3 + 1.2 * (g - 1) ** 2; b.style.transform = `scale(${(.3 + .7 * e).toFixed(3)},${Math.max(0, e).toFixed(3)})`; });
    });
    const sc = $('#screen').getBoundingClientRect();
    if (!calm && sc.top < vh && sc.bottom > 0) { const k = clamp((sc.top + sc.height / 2 - vh * .52) / (vh * .7), -.25, 1); $('#screen').style.transform = `rotateX(${k * 46}deg) translateZ(${-Math.abs(k) * 220}px)`; }
    const sp = $('#space').getBoundingClientRect();
    if (sp.top < vh && sp.bottom > 0) $('#space').style.setProperty('--x', calm ? 1 : span(clamp((vh - sp.top) / (vh * .95)), .35, 1).toFixed(3));
    /* playhead */
    let idx = 0; const probe = y + vh * .45, tops = secs.map(s => s.offsetTop);
    tops.forEach((t, i) => { if (t <= probe) idx = i; });
    const end = tops[idx + 1] ?? document.documentElement.scrollHeight, f = clamp((probe - tops[idx]) / (end - tops[idx]));
    clips.forEach((c, i) => { const on = i === idx; if (c.classList.contains('on') !== on) { c.classList.toggle('on', on); on ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'); } });
    const c = clips[idx]; head.style.transform = `translateX(${c.offsetLeft + c.offsetWidth * f}px)`;
    curve();
  } else { clips.forEach((c, i) => c.classList.toggle('on', i === 5)); const c = clips[5]; head.style.transform = `translateX(${c.offsetLeft + c.offsetWidth * .5}px)`; }
}
let queued = 0; const ask = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; tick(); glide(); }); };
let gliding = 0;
function glide() { /* camera inertia for the opening shot */
  if (gliding) return;
  const step = () => {
    const d = state.target - state.p; state.p += d * .14; if (Math.abs(d) < .0006) state.p = state.target;
    hero(state.p);
    if (state.p !== state.target) requestAnimationFrame(step); else gliding = 0;
  }; gliding = 1; step();
}
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); flow.addEventListener('scroll', () => requestAnimationFrame(curve), { passive: true });
if (!calm) addEventListener('pointermove', e => {
  state.mx = e.clientX / innerWidth * 2 - 1; state.my = e.clientY / innerHeight * 2 - 1;
  if (e.pointerType !== 'mouse') return;
  const t = e.target.closest?.('.tilt .th,.rg .th');
  if (state.tilt && state.tilt !== t) state.tilt.style.transform = '';
  if (t) { const b = t.getBoundingClientRect(); t.style.transform = `rotateY(${((e.clientX - b.left) / b.width - .5) * 16}deg) rotateX(${((e.clientY - b.top) / b.height - .5) * -12}deg) translateZ(20px)`; }
  state.tilt = t;
}, { passive: true });

/* pop-up headings: they stand up once, like a pop-up book */
const pop = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('up'); pop.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('section h2').forEach(h => pop.observe(h));

/* ---------- work carousel ---------- */
const go = d => { const on = $$('.cf:not([hidden])', flow), i = clamp(on.indexOf(state.cur) + d, 0, on.length - 1); center(on[i]); };
const center = (c, smooth = true) => { if (c) flow.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - flow.clientWidth / 2, behavior: smooth && !calm ? 'smooth' : 'auto' }); };
$('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
flow.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(e.key === 'ArrowLeft' ? -1 : 1); } });
$('#filters').onclick = e => {
  const f = e.target.dataset.f; if (!f) return;
  $$('button', e.currentTarget).forEach(b => b.setAttribute('aria-pressed', b === e.target));
  $$('.cf', flow).forEach(c => { c.hidden = f !== 'all' && c.dataset.type !== f; });
  state.cur = null; center($$('.cf:not([hidden])', flow)[f === 'all' ? 2 : 0], false); curve();
};

/* ---------- compare slider ---------- */
const ba = $('#ba'), rng = $('#ba input'), setBA = v => ba.style.setProperty('--v', v + '%');
rng.oninput = () => setBA(rng.value); setBA(50);

/* ---------- small actions ---------- */
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); };
const copy = async s => { try { await navigator.clipboard.writeText(s); toast('Copied'); } catch { const a = document.createElement('textarea'); a.value = s; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); toast(ok ? 'Copied' : 'Copy did not work. Select the text and copy it.'); } };
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) return openPlayer(o.dataset.open, +(o.dataset.i || 0), o);
  const c = e.target.closest('[data-copy]'); if (c) return copy(c.dataset.copy);
  const l = e.target.closest('#edit [data-l]'); if (l) return why(+l.dataset.l);
  const s = e.target.closest('[data-service]'); if (s) { $('#f-service').value = s.dataset.service; draft(); }
});
$$('.th').forEach(hoverPlay);
function hoverPlay(t) { t.addEventListener('pointerenter', () => { if (!calm) $('video', t)?.play().catch(() => {}); }); t.addEventListener('pointerleave', () => $('video', t)?.pause()); }

/* ---------- enquiry form: opens WhatsApp with the message ---------- */
const F = ['f-name', 'f-service', 'f-msg'].map(i => $('#' + i));
function draft() {
  const [n, s, m] = F.map(f => f.value.trim());
  $('#f-send').href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hi Naman, I'm ${n}.\nService: ${s}${m ? '\n\n' + m : ''}`)}`;
  try { sessionStorage.setItem('nxmn-form', JSON.stringify(F.map(f => f.value))); } catch {}
}
try { JSON.parse(sessionStorage.getItem('nxmn-form'))?.forEach((v, i) => { if (v) F[i].value = v; }); } catch {}
F.forEach(f => f.addEventListener('input', () => { draft(); f.removeAttribute('aria-invalid'); $('#err').textContent = ''; })); draft();
$('#f-send').onclick = e => {
  const bad = F[0].value.trim() ? null : F[0]; if (!bad) return;
  e.preventDefault(); bad.setAttribute('aria-invalid', 'true'); bad.focus();
  $('#err').textContent = 'Write your name first.';
};
$('#form').onsubmit = e => { e.preventDefault(); $('#f-send').click(); };

/* ---------- reels page ---------- */
const FIRST = 8; let tab = 'ai', shown = FIRST;
$('#rtabs').innerHTML = Object.entries(SITE.pages).map(([k, p]) => `<button type="button" role="tab" data-t="${k}">${esc(p.name)}</button>`).join('');
function wall() {
  const p = SITE.pages[tab], h = p.handle || SITE.instagram;
  $$('#rtabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab));
  $('#rintro').textContent = p.intro; $('#rlink').textContent = `Open @${h} on Instagram`; $('#rlink').href = `https://instagram.com/${h}`;
  $('#rg').innerHTML = p.reels.slice(0, shown).map((r, i) => `<div data-item>${card(tab, i)}</div>`).join('');
  $('#more').hidden = shown >= p.reels.length; watch($('#rg')); $$('#rg .th').forEach(hoverPlay);
}
$('#rtabs').onclick = e => { const t = e.target.dataset.t; if (t) { shown = FIRST; tab = t; wall(); try { history.replaceState(null, '', '#reels-' + t); } catch {} } };
$('#rtabs').onkeydown = e => { const b = $$('#rtabs button'), i = b.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && i > -1) { const n = b[(i + d + b.length) % b.length]; n.focus(); n.click(); } };
$('#more').onclick = () => { const n = shown; shown += FIRST; wall(); $$('#rg .th')[n]?.focus(); };

/* ---------- views, with a rolling hills wipe between them ---------- */
$('#wipe').innerHTML = ['pink', 'red', ''].map((c, i) => `<svg viewBox="0 0 1440 1200" preserveAspectRatio="none" style="--d:${i * 70}ms;${c ? `color:var(--${c})` : ''}"><path fill="currentColor" d="M0 ${110 - i * 10}Q180 ${10 + i * 40} 360 ${90 - i * 20}T720 ${80 + i * 12}T1080 ${70 - i * 16}T1440 ${100 - i * 18}V1200H0Z"/></svg>`).join('');
async function route(first) {
  const h = location.hash.slice(1), to = h.startsWith('reels') ? 'reels' : 'home';
  const k = h.split('-')[1]; if (to === 'reels' && SITE.pages[k] && k !== tab) { tab = k; shown = FIRST; if (state.view === 'reels') return wall(); }
  if (to === state.view && !(first && to === 'reels')) return;
  const w = $('#wipe'), move = !first && !calm;
  if (move) { w.style.setProperty('--c', `var(--${to === 'reels' ? 'yel' : 'ink'})`); w.className = 'wipe in'; await new Promise(r => setTimeout(r, 520)); }
  state.view = to; $('#home-view').hidden = to !== 'home'; $('#reels-view').hidden = to !== 'reels';
  document.title = to === 'reels' ? 'Reels by nxmn' : 'nxmn: Naman Prajapati, video editor';
  if (to === 'reels') { wall(); scrollTo({ top: 0, behavior: 'instant' }); } else { const s = h && document.getElementById(h); scrollTo({ top: s ? s.offsetTop : 0, behavior: 'instant' }); }
  tick(); if (move) { w.className = 'wipe out'; setTimeout(() => { w.className = 'wipe'; }, 560); }
}
addEventListener('hashchange', () => route());

/* ---------- player: every video plays inside the reel frame ---------- */
const pl = $('#player'); let from, list, seen, muted = false, raf = 0, pushed = false;
function openPlayer(name, i, el) {
  list = LISTS[name].filter(v => SITE.showSamples || !missing.has(v.video)); const start = Math.max(0, list.indexOf(LISTS[name][i])); from = el;
  pl.innerHTML = `<div class="feed" tabindex="-1">${list.map((v, n) => `<div class="slide" data-n="${n}"><div class="side"><h2>${esc(v.title)}</h2><p>${esc(v.info)}</p>${v.prompt ? '<button class="btn see" type="button">See prompt</button>' : `<a class="btn" href="#contact" data-close data-service="${esc(v.service || '')}">${v.service ? 'Contact for this service' : 'Contact me'}</a>`}</div>${frame(v)}<div></div></div>`).join('')}</div>
  <div class="nx"><button type="button" data-close aria-label="Close">${IC.x}</button><button type="button" id="snd" aria-label="Mute">${IC.snd}</button>${list.length > 1 ? `<button type="button" id="up" aria-label="Previous video">${IC.up}</button><button type="button" id="dn" aria-label="Next video">${IC.down}</button>` : ''}</div>`;
  pl.hidden = false; document.documentElement.classList.add('lock'); $('#page').inert = $('#top').inert = $('#tl').inert = true;
  const feed = $('.feed', pl); feed.scrollTo({ top: start * feed.clientHeight, behavior: 'instant' });
  $$('.slide', pl).forEach(s => {
    if (list[s.dataset.n].prompt) { $('.reel', s).insertAdjacentHTML('beforeend', `<button type="button" class="see small">See prompt</button><div class="psheet" hidden><h3>Prompt</h3><p>${esc(list[s.dataset.n].prompt)}</p><button class="btn" type="button" data-copy="${esc(list[s.dataset.n].prompt)}">Copy prompt</button></div>`); }
  });
  seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? start_(e.target) : stop_(e.target)), { root: feed, threshold: .6 });
  $$('.slide', pl).forEach(s => seen.observe(s));
  if (!calm && el) { const a = el.getBoundingClientRect(), r = $$('.reel', pl)[start], b = r.getBoundingClientRect(); r.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width}) rotateY(-28deg)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)' }); pl.animate([{ backgroundColor: 'transparent' }, {}], 400); }
  $('[data-close]', $('.nx', pl)).focus({ preventScroll: true });
  try { history.pushState({ player: 1 }, ''); pushed = true; } catch { pushed = false; }
}
function start_(s) {
  const box = $('.media', s), src = box.dataset.src, bar = $('.r-bar i', s); s.classList.add('live'); let v = $('video', box);
  if (!v && src && !missing.has(src)) {
    v = document.createElement('video'); Object.assign(v, { playsInline: true, loop: true, preload: 'auto' });
    v.onloadeddata = () => box.classList.add('real'); v.onerror = () => { missing.add(src); v.remove(); }; v.src = src; box.append(v);
  }
  if (v) { v.muted = muted; v.play().catch(() => { v.muted = true; muted = true; sndIcon(); v.play().catch(() => {}); }); }
  const t0 = performance.now(); cancelAnimationFrame(raf);
  const run = t => { const d = v && v.isConnected && v.duration ? v.currentTime / v.duration : ((t - t0) / 9000) % 1; bar.style.transform = `scaleX(${d})`; raf = requestAnimationFrame(run); }; raf = requestAnimationFrame(run);
}
function stop_(s) { s.classList.remove('live'); $('video', s)?.pause(); }
const sndIcon = () => { const b = $('#snd'); if (b) { b.innerHTML = muted ? IC.mute : IC.snd; b.setAttribute('aria-label', muted ? 'Turn sound on' : 'Mute'); } };
function closePlayer(viaBack) {
  if (pl.hidden) return; cancelAnimationFrame(raf); seen.disconnect(); pl.hidden = true; pl.innerHTML = ''; document.documentElement.classList.remove('lock'); $('#page').inert = $('#top').inert = $('#tl').inert = false;
  from?.focus({ preventScroll: true }); if (pushed && viaBack !== true) { pushed = false; history.back(); }
}
addEventListener('popstate', () => { if (!pl.hidden) { pushed = false; closePlayer(true); } });
const step = d => { const f = $('.feed', pl); f.scrollBy({ top: d * f.clientHeight, behavior: calm ? 'auto' : 'smooth' }); };
const like = (r, on) => { const b = $('.like', r); on ??= b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); if (on) { const h = document.createElement('div'); h.className = 'pop'; h.innerHTML = IC.heartf; r.append(h); setTimeout(() => h.remove(), 900); } };
let lastTap = 0;
pl.addEventListener('click', e => {
  const b = e.target.closest('button,a'), r = e.target.closest('.reel');
  if (b?.hasAttribute('data-close')) { const svc = b.dataset.service; closePlayer(b.tagName === 'A'); if (b.tagName === 'A') { e.preventDefault(); if (svc) { $('#f-service').value = svc; draft(); } location.hash === '#contact' ? $('#contact').scrollIntoView() : location.hash = 'contact'; } return; }
  if (b?.id === 'snd') { muted = !muted; $$('video', pl).forEach(v => { v.muted = muted; }); return sndIcon(); }
  if (b?.id === 'up') return step(-1); if (b?.id === 'dn') return step(1);
  if (b?.classList.contains('see')) { const s = $('.psheet', b.closest('.slide')); s.hidden = !s.hidden; return; }
  if (b?.classList.contains('like')) return like(r);
  if (b?.classList.contains('save')) return b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  const v = r && list[r.closest('.slide').dataset.n];
  if (b?.classList.contains('talk')) { const a = document.createElement('a'); a.href = v.link || `https://instagram.com/${v.user}`; a.target = '_blank'; a.rel = 'noopener'; return a.click(); }
  if (b?.classList.contains('share')) { const url = v.link || location.href.split('#')[0]; return navigator.share ? navigator.share({ title: v.title, url }).catch(x => { if (x.name !== 'AbortError') copy(url); }) : copy(url); }
  if (b || !r || e.target.closest('.psheet')) return;
  if (e.timeStamp - lastTap < 320) { lastTap = 0; return like(r, true); }
  lastTap = e.timeStamp; const vid = $('video', r); if (vid) setTimeout(() => { if (lastTap) vid.paused ? vid.play() : vid.pause(); }, 330);
});
addEventListener('keydown', e => {
  if (pl.hidden) return;
  if (e.key === 'Escape') closePlayer(); if (e.key === 'ArrowDown') { e.preventDefault(); step(1); } if (e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
  if (e.key === 'Tab') { const f = $$('button,a', pl).filter(x => x.offsetParent && x.closest('.live,.nx')), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); } }
});

new ResizeObserver(lens).observe(nav); watch(document); route(true); hero(0); tick(); if (state.view === 'home') center($$('.cf', flow)[2], false); curve();
document.fonts.ready.then(() => { tick(); if (location.hash && state.view === 'home') document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); });
