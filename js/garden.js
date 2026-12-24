/* Section edges: a hill with editing tools that pop up on scroll (sunflowers before My Instagram pages). */
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, stem = (h, c, w = 5) => `<path d="M0 0Q${h * .08} ${-h / 2} 0 ${-h}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const leaf = (x, y, s, r, c) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${c}" d="M0 0Q16-6 20-26 2-24 0 0Z"/>`;
const GREEN = '#1F8F6F', LIME = '#8FD45F', DEEP = '#17705A';
const wfm = (d, n = 11) => [...Array(n)].map((_, i) => { const b = 10 + Math.abs(Math.sin(i * 1.7)) * 24; return `<path d="M${(i - (n - 1) / 2) * 12} ${-b / 2}v${b}" stroke="${d}" stroke-width="5.500" stroke-linecap="round"/>`; }).join('');
const box = (w, h, r, c) => `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
/* tools and timeline pieces every editor knows. (0,0) is the bottom middle */
const PLANT = {
  sun: (h) => stem(h, GREEN, 7) + leaf(0, -h * .3, 1.900, 24, GREEN) + leaf(0, -h * .45, 1.700, -84, LIME) + `<g transform="translate(0 ${-h})">${[...Array(14)].map((_, i) => `<path transform="rotate(${i * 25.7})" fill="${i % 2 ? '#F5A623' : '#FFD33C'}" d="M-7-14Q0-46 7-14Z"/>`).join('')}<circle r="17" fill="#7A3B1E"/><circle r="10" fill="#5B2A14"/></g>`,
  grass: (h, c = GREEN) => P(`M-20 0Q-24 ${-h * .6}-32 ${-h * .8}-12 ${-h * .5}-9 0ZM-9 0Q-4 ${-h * .8} 4 ${-h} 6 ${-h * .5} 5 0ZM5 0Q14 ${-h * .6} 30 ${-h * .75} 18 ${-h * .3} 17 0Z`, c),
  clip: (c, d) => `<g transform="rotate(-6)">${box(170, 58, 9, c)}<path d="M-85-58h12v58h-12ZM73-58h12v58H73Z" fill="${d}" opacity=".35"/><g transform="translate(0 -29)">${wfm(d)}</g></g>`,
  play: (c, d) => box(104, 104, 24, c) + P('M-18-80Q-18-88-10-84L28-58Q34-52 28-46L-10-20Q-18-16-18-24Z', d),
  cursor: (c, d) => `<g transform="translate(-26 -112)"><path d="M0 0V88L22 68 40 108 60 99 42 60H72Z" fill="${c}" stroke="${d}" stroke-width="7" stroke-linejoin="round"/></g>`,
  key: (c, d) => `<path d="M0-104 46-54 0-4-46-54Z" fill="${c}"/><path d="M0-104 46-54 0-4Z" fill="${d}"/>`,
  text: (c, d) => `<path d="M-44-96H44V-8H-44Z" fill="none" stroke="${d}" stroke-width="5"/>${[[-44, -96], [44, -96], [-44, -8], [44, -8]].map(p => `<rect x="${p[0] - 8}" y="${p[1] - 8}" width="16" height="16" rx="3" fill="${d}"/>`).join('')}${P('M-28-80H28V-62H9V-22H-9V-62H-28Z', c)}`,
  curve: (c, d) => box(132, 104, 14, c) + `<path d="M-46-20C6-20-6-84 46-84" fill="none" stroke="${d}" stroke-width="7" stroke-linecap="round"/><path d="M-46-20H4M46-84H-4" stroke="${d}" stroke-width="3"/><circle cx="6" cy="-20" r="7" fill="${d}"/><circle cx="-6" cy="-84" r="7" fill="${d}"/>`,
  snap: (c, d) => `<g transform="rotate(10)">${P('M-46-100H-16V-50A16 16 0 0 0 16-50V-100H46V-50A46 46 0 0 1-46-50Z', c)}${P('M-46-100H-16V-78H-46ZM16-100H46V-78H16Z', d)}</g>`,
  cut: (c, d) => `<g transform="translate(0 -4)"><path d="M-10-40 30-122 20-34ZM10-40-30-122-20-34Z" fill="${d}"/><circle cx="-20" cy="-22" r="16" fill="none" stroke="${c}" stroke-width="10"/><circle cx="20" cy="-22" r="16" fill="none" stroke="${c}" stroke-width="10"/><circle cy="-60" r="5" fill="${c}"/></g>`,
  film: (c, d) => `<g transform="rotate(9)">${box(84, 128, 8, c)}${[0, 1, 2, 3, 4, 5].map(i => `<path d="M-36 ${-120 + i * 20}h11v11h-11ZM25 ${-120 + i * 20}h11v11h-11Z" fill="${d}"/>`).join('')}<path d="M-18-118H18V-68H-18ZM-18-60H18V-10H-18Z" fill="${d}"/></g>`,
  fx: (c, d) => box(100, 92, 22, c) + `<text y="-28" text-anchor="middle" font-family="Anek" font-weight="800" font-size="62" fill="${d}">fx</text>`,
  clap: (c, d) => box(128, 78, 10, c) + `<g transform="translate(-64 -80) rotate(-12)"><rect y="-24" width="130" height="24" rx="5" fill="${d}"/><path d="M14-24H34L22 0H2ZM54-24H74L62 0H42ZM94-24H114L102 0H82Z" fill="${c}"/></g><path d="M-44-50H44M-44-30H10" stroke="${d}" stroke-width="6" stroke-linecap="round"/>`,
  wheel: () => `<g transform="translate(0 -54)">${['#EB2A20', '#FF9F4F', '#F8DC1C', '#8FD45F', '#2F9A85', '#6FCDE4', '#2F1FCB', '#FF86B4'].map((c, i) => `<path transform="rotate(${i * 45})" fill="${c}" d="M0 0V-54A54 54 0 0 1 38.200-38.200Z"/>`).join('')}<circle r="22" fill="#F8E9CF"/><circle cx="5" cy="-5" r="6" fill="#0D1720"/></g>`,
  bit: (h, c, k = 0) => `<g transform="translate(0 ${-h})">${[P('M0-12 12 0 0 12-12 0Z', c), P('M-9-11 13 0-9 11Z', c), P('M-4-13H4V-4H13V4H4V13H-4V4H-13V-4H-4Z', c), `<circle r="8" fill="none" stroke="${c}" stroke-width="5"/>`][k]}</g>`
};
const HILL = ['M0 210V160Q170 96 360 150T760 140T1130 152T1440 126V210Z', 'M0 210V138Q210 168 420 132T820 156T1180 126T1440 158V210Z'];
/* height of the hill at x, read from the same curve that is drawn */
const hy = (x, k) => { const n = HILL[k].match(/-?\d+/g).map(Number).slice(2, -1); let [x0, y0, cx, cy] = [0, n[0], n[1], n[2]]; for (let i = 3; i < n.length; i += 2) { const [x1, y1] = [n[i], n[i + 1]]; if (x <= x1) { let a = 0, b = 1, t = .5; for (let j = 0; j < 14; j++) { t = (a + b) / 2; (1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1 < x ? a = t : b = t; } return (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1; } [cx, cy, x0, y0] = [2 * x1 - cx, 2 * y1 - cy, x1, y1]; } return y0; };
/* list: [plant, x, height, ...colours] */
const edge = (c, k, list) => `<svg viewBox="0 0 1440 210" preserveAspectRatio="xMidYMax slice">${list.map((p, i) => `<g transform="translate(${p[1]} ${(hy(p[1], k) + (/sun|grass/.test(p[0]) ? 12 : p[0] === 'clip' ? -2 : 4)).toFixed(0)}) scale(${/sun|grass/.test(p[0]) ? 1 : .72})"><g class="gp"><g class="sw" style="animation-delay:${-(i * 1.3 % 5).toFixed(1)}s">${PLANT[p[0]](...p.slice(2))}</g></g></g>`).join('')}<path d="${HILL[k]}" fill="${c}"/></svg>`;
const GARDEN = {
  compare: () => edge(C.sky, 0, [['clip', 120, C.yel, C.ink], ['bit', 262, 92, C.pink, 0], ['key', 330, C.pink, '#E0609A'], ['bit', 430, 70, C.yel, 2], ['cut', 520, C.red, C.paper], ['bit', 930, 64, C.pink, 1], ['play', 1010, C.red, C.paper], ['bit', 1110, 96, C.yel, 3], ['clip', 1220, C.pink, C.ink], ['key', 1372, C.yel, '#DDB800']]),
  ai: () => edge(C.pink, 1, [['cursor', 90, C.paper, C.ink], ['bit', 200, 96, C.red, 0], ['fx', 300, C.blue, C.yel], ['bit', 420, 74, C.blue, 2], ['curve', 560, C.ink, C.yel], ['bit', 680, 88, C.red, 1], ['key', 760, C.yel, '#DDB800'], ['wheel', 900], ['bit', 1010, 76, C.blue, 3], ['text', 1110, C.ink, C.red], ['bit', 1220, 98, C.yel, 0], ['clip', 1340, C.blue, C.sky]]),
  edit: () => edge(C.teal, 0, [['film', 90, C.ink, C.yel], ['bit', 200, 92, C.blue, 0], ['snap', 310, C.red, C.paper], ['bit', 410, 70, C.ink, 2], ['clip', 550, C.blue, C.sky], ['key', 690, C.yel, '#DDB800'], ['cut', 810, C.blue, C.ink], ['bit', 910, 90, C.red, 1], ['play', 1020, C.ink, C.yel], ['bit', 1130, 72, C.blue, 3], ['curve', 1240, C.blue, C.yel], ['fx', 1380, C.red, C.paper]]),
  pages: () => edge(C.yel, 1, [['sun', 70, 110], ['grass', 160, 56], ['sun', 260, 78], ['grass', 400, 50, LIME], ['sun', 500, 116], ['grass', 600, 60], ['sun', 700, 84], ['grass', 790, 50, LIME], ['sun', 900, 118], ['grass', 1010, 58], ['sun', 1110, 80], ['sun', 1230, 112], ['grass', 1320, 56, LIME], ['sun', 1400, 82]]),
  services: () => edge(C.butter, 0, [['play', 90, C.red, C.paper], ['bit', 200, 92, C.blue, 2], ['text', 300, C.blue, C.ink], ['bit', 400, 70, C.red, 0], ['clip', 540, C.ink, C.yel], ['cursor', 700, C.paper, C.ink], ['bit', 790, 74, C.blue, 3], ['wheel', 890], ['bit', 1000, 90, C.red, 1], ['snap', 1100, C.blue, C.paper], ['bit', 1200, 70, C.ink, 0], ['film', 1310, C.blue, C.sky], ['key', 1410, C.red, '#B3160E']]),
  about: () => edge(C.red, 1, [['clap', 100, C.ink, C.paper], ['bit', 220, 92, C.blue, 0], ['key', 320, C.pink, '#E0609A'], ['bit', 410, 70, C.teal, 2], ['curve', 540, C.blue, C.yel], ['cut', 690, C.blue, C.ink], ['bit', 790, 88, C.pink, 1], ['fx', 900, C.teal, C.butter], ['bit', 1010, 72, C.blue, 3], ['clip', 1140, C.pink, C.ink], ['bit', 1270, 92, C.teal, 0], ['play', 1370, C.blue, C.yel]]),
  contact: () => edge(C.blue, 0, [['curve', 100, C.ink, C.yel], ['bit', 220, 92, C.yel, 0], ['cursor', 320, C.paper, C.ink], ['bit', 420, 70, C.paper, 2], ['film', 540, C.ink, C.paper], ['bit', 640, 90, C.pink, 1], ['clip', 780, C.yel, C.ink], ['key', 920, C.pink, '#E0609A'], ['bit', 1010, 74, C.yel, 3], ['clap', 1130, C.ink, C.paper], ['bit', 1250, 92, C.paper, 0], ['snap', 1360, C.sky, C.ink]])
};

/* small 3D objects that float on the plain section colours */
const slot = (k, css, cls = '') => `<div class="slot ${cls}" data-3d="${k}" style="${css}"></div>`;
const DECO = {
  compare: slot('lut', 'width:150px;height:150px;left:7%;bottom:22%', 'hm') + slot('film', 'width:150px;height:130px;left:22%;bottom:20%', 'hm'),
  ai: slot('planet', 'width:130px;height:120px;left:71%;top:112px', 'hm') + slot('chip', 'width:96px;height:96px;right:1%;bottom:15%', 'hm'),
  services: slot('star', 'width:64px;height:64px;left:3%;top:31%', 'hm') + slot('starb', 'width:70px;height:70px;left:66%;top:27%', 'hm'),
  about: slot('marigold', 'width:110px;height:110px;left:3%;bottom:27%', 'hm') + slot('play', 'width:84px;height:84px;left:3%;top:14%', 'hm'),
  contact: slot('plane', 'width:130px;height:110px;left:42%;top:10%', 'hm') + slot('bubble', 'width:120px;height:110px;left:3%;top:15%', 'hm') + slot('heart', 'width:76px;height:76px;left:48%;bottom:11%', 'hm') + slot('starb', 'width:60px;height:60px;right:1.500%;top:15%', 'hm')
};
