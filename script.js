'use strict';
const $ = s => document.querySelector(s);
const world = $('#world'), ui = $('#ui'), cap = $('#caption'), actions = $('#actions'), film = $('#film');
const small = () => innerWidth < 700;

/* ---------- seeded random, so scenery is identical on every replay ---------- */
let seed = 1;
const rnd = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (seed / 2147483647) * (a - b); };
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

/* ---------- THE GIRL ----------
   Front view  = the illustrated Prachi (art/prachi.png), the SAME picture in every scene.
   Back view   = a drawn silhouette with the same hair, black long coat, grey muffler, black trousers and boots. */
const girlImg = (style = '', cls = '') => `<div class="actor ${cls}" style="${style}"><img src="art/prachi.png" alt="Prachi" draggable="false"><i class="shade"></i></div>`;
const backSVG = () => `<svg class="gback" viewBox="-120 -455 240 462" aria-hidden="true">
  <ellipse cx="0" cy="3" rx="72" ry="7" fill="#0b0d33" opacity=".38"/>
  <g class="lg lgA"><path d="M-29 -110 L-3 -110 L-4 -30 L-27 -30Z" fill="#17131a"/><path d="M-28 -32 L-4 -32 L-3 -4 Q-3 3 -10 3 L-24 3 Q-30 3 -29 -4Z" fill="#0d0a0d" stroke="#3a3238" stroke-width="1.2"/><path d="M-26 1 H-6" stroke="#4a4148" stroke-width="1.5"/></g>
  <g class="lg lgB"><path d="M3 -110 L29 -110 L27 -30 L4 -30Z" fill="#17131a"/><path d="M4 -32 L28 -32 L29 -4 Q30 3 24 3 L10 3 Q3 3 3 -4Z" fill="#0d0a0d" stroke="#3a3238" stroke-width="1.2"/><path d="M6 1 H26" stroke="#4a4148" stroke-width="1.5"/></g>
  <g class="torso">
   <path d="M-46 -318 Q0 -334 46 -318 Q54 -270 50 -226 Q56 -150 60 -92 Q0 -80 -60 -92 Q-56 -150 -50 -226 Q-54 -270 -46 -318Z" fill="url(#coatB)" stroke="#120e10" stroke-width="2"/>
   <path d="M0 -300 V-86" stroke="#0e0a0c" stroke-width="2.2" opacity=".8"/><path d="M-50 -226 Q-56 -150 -60 -92 M50 -226 Q56 -150 60 -92" stroke="#0e0a0c" stroke-width="1.5" fill="none"/>
   <path d="M-36 -322 Q-48 -318 -50 -304 Q-40 -292 -26 -298Z M36 -322 Q48 -318 50 -304 Q40 -292 26 -298Z" fill="#b6b1b5" stroke="#7d787d" stroke-width="1.4"/>
   <path d="M-44 -306 q8 6 16 0 M44 -306 q-8 6 -16 0" stroke="#8f8a8f" stroke-width="1.6" fill="none"/>
   <g class="arm armA"><path d="M-46 -314 Q-66 -296 -68 -240 Q-70 -200 -66 -166 L-48 -166 Q-48 -220 -42 -276Z" fill="url(#coatB)" stroke="#120e10" stroke-width="1.8"/><path d="M-69 -170 H-47 V-160 H-69Z" fill="#251f23" stroke="#4a4148" stroke-width="1"/><path d="M-66 -160 H-50 Q-48 -140 -52 -132 Q-58 -126 -64 -132 Q-68 -140 -66 -160Z" fill="#fde3d2" stroke="#a86f72" stroke-width="1"/></g>
   <g class="arm armB"><path d="M46 -314 Q66 -296 68 -240 Q70 -200 66 -166 L48 -166 Q48 -220 42 -276Z" fill="url(#coatB)" stroke="#120e10" stroke-width="1.8"/><path d="M69 -170 H47 V-160 H69Z" fill="#251f23" stroke="#4a4148" stroke-width="1"/><path d="M66 -160 H50 Q48 -140 52 -132 Q58 -126 64 -132 Q68 -140 66 -160Z" fill="#fde3d2" stroke="#a86f72" stroke-width="1"/></g>
   <g class="hairB"><path d="M-42 -382 C-48 -436 -22 -452 0 -452 C22 -452 48 -436 42 -382 C42 -352 34 -338 32 -322 C44 -290 50 -262 50 -226 C52 -196 46 -176 50 -146 C42 -158 36 -150 28 -164 C22 -150 12 -160 4 -146 C-4 -162 -14 -150 -22 -164 C-30 -150 -40 -158 -50 -146 C-46 -176 -52 -196 -50 -226 C-50 -262 -44 -290 -32 -322 C-34 -338 -42 -352 -42 -382Z" fill="url(#hairB)" stroke="#1b0f0b" stroke-width="1.6"/>
    <path d="M-20 -440 C-32 -390 -26 -330 -36 -262 C-40 -222 -34 -190 -38 -160 M2 -448 C-4 -390 6 -320 -2 -250 C-6 -210 0 -180 -2 -152 M24 -438 C34 -390 28 -330 38 -262 C42 -222 36 -190 40 -160" fill="none" stroke="#8a5c48" stroke-width="2" opacity=".5" stroke-linecap="round"/>
    <path d="M-30 -430 Q0 -458 30 -430" fill="none" stroke="#c9906c" stroke-width="5" opacity=".45" stroke-linecap="round"/></g>
  </g></svg>`;
const walker = (style, cls = '') => `<div class="walker ${cls}" style="${style}">${backSVG()}</div>`;

const DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b2a"/><stop offset=".55" stop-color="#2a2466"/><stop offset=".85" stop-color="#6b4f99"/><stop offset="1" stop-color="#d99ac0"/></linearGradient>
<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe4ff"/><stop offset="1" stop-color="#6a70b4"/></linearGradient>
<linearGradient id="coatG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4044"/><stop offset="1" stop-color="#1a1417"/></linearGradient>
<linearGradient id="coatS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d353a"/><stop offset="1" stop-color="#1a1417"/></linearGradient>
<linearGradient id="hairG" gradientUnits="userSpaceOnUse" x1="0" y1="-415" x2="0" y2="-110"><stop offset="0" stop-color="#43291f"/><stop offset=".5" stop-color="#1d100e"/><stop offset="1" stop-color="#4a2c22"/></linearGradient>
<linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0c08"/><stop offset=".45" stop-color="#4a2415"/><stop offset=".8" stop-color="#8a4f2c"/><stop offset="1" stop-color="#d89a62"/></linearGradient>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1f52"/><stop offset="1" stop-color="#5a3a70"/></linearGradient>
<linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d86d0"/><stop offset="1" stop-color="#1a2358"/></linearGradient>
<radialGradient id="warm"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc56e" stop-opacity=".4"/><stop offset="1" stop-color="#ffc56e" stop-opacity="0"/></radialGradient>
<radialGradient id="cool"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#cfd8ff" stop-opacity=".45"/><stop offset="1" stop-color="#cfd8ff" stop-opacity="0"/></radialGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080c2e"/><stop offset="1" stop-color="#26225e"/></linearGradient>
<linearGradient id="hairB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3b2c"/><stop offset=".45" stop-color="#2b1913"/><stop offset="1" stop-color="#4f3124"/></linearGradient>
<linearGradient id="coatB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2428"/><stop offset=".5" stop-color="#3d353a"/><stop offset="1" stop-color="#1b1619"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d2"/><stop offset=".6" stop-color="#ffd98a"/><stop offset="1" stop-color="#ffb85c"/></linearGradient>
<linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></linearGradient>
</defs></svg>`;
document.body.insertAdjacentHTML('afterbegin', DEFS);

const layer = (d, body) => `<svg class="layer" style="--d:${d}" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
const glow = (x, y, r, g = 'warm') => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g})"/>`;
const sky = () => `<rect x="-100" y="-100" width="1800" height="1100" fill="url(#sky)"/>
${many(140, () => `<circle class="tw" style="animation-delay:-${rnd(3).toFixed(1)}s" cx="${rnd(1600)|0}" cy="${rnd(520)|0}" r="${rnd(2,.5).toFixed(1)}" fill="#fff"/>`)}
${glow(1390,330,190,'cool')}<circle cx="1390" cy="330" r="62" fill="#fdf8ea"/><circle cx="1373" cy="315" r="13" fill="#e8e1de" opacity=".6"/>
${many(5, i => `<g class="cloud" style="animation-delay:-${i*13}s" opacity=".22" fill="#cbb8ee">${many(6, k => `<ellipse cx="${i*350+k*48-60}" cy="${400+i%3*60+rnd(20,-20)}" rx="${rnd(120,60)|0}" ry="${rnd(30,16)|0}"/>`)}</g>`)}`;
const hills = (y, c, amp) => `<path d="M-100 ${y} ${many(6, i => `Q${i*300+50} ${y-rnd(amp,amp/3)|0} ${(i+1)*300-100} ${y} `)}L1800 1000 L-100 1000Z" fill="${c}"/>`;

function house(x, base, w, h, c) {
  const rh = w * .42, top = base - h;
  let win = '';
  for (let r = 0; r < Math.floor(h / 55); r++) for (let k = 0; k < Math.floor(w / 44); k++) {
    const lit = rnd() > .3, wx = x + 14 + k * 42, wy = top + 20 + r * 52;
    win += `<rect x="${wx}" y="${wy}" width="22" height="28" rx="3" fill="${lit?'#ffd58a':'#1b1b47'}"/><path d="M${wx+11} ${wy}v28M${wx} ${wy+13}h22" stroke="${c}" stroke-width="2.5"/>`;
  }
  return `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${c}"/>${win}
  <path d="M${x-18} ${top+8} L${x+w/2} ${top-rh} L${x+w+18} ${top+8}Z" fill="#242356"/>
  <path d="M${x-20} ${top+6} L${x+w/2} ${top-rh-6} L${x+w+20} ${top+6} L${x+w-6} ${top-4} Q${x+w*.75} ${top+6} ${x+w/2} ${top-rh+20} Q${x+w*.25} ${top+6} ${x+6} ${top-4}Z" fill="#e8ecff"/>
  ${many(Math.floor(w/22), i => `<circle class="tw" style="animation-delay:-${i*.37}s" cx="${x+8+i*22}" cy="${top+14+Math.sin(i)*3}" r="3.5" fill="${['#ffd58a','#f4bfd6','#cfe0ff'][i%3]}"/>`)}`;
}
function xmas(x, base, s) {
  let t = `<g transform="translate(${x} ${base}) scale(${s})">${glow(0,-190,230)}<rect x="-16" y="-40" width="32" height="40" fill="#43284a"/>`;
  [[150,-30,-170],[122,-105,-245],[94,-185,-320],[64,-255,-385]].forEach(([w,b,top]) => {
    t += `<path d="M0 ${top} L${w} ${b} Q0 ${b+34} ${-w} ${b}Z" fill="#1d4a5c"/><path d="M${-w} ${b} Q0 ${b+34} ${w} ${b}" fill="none" stroke="#eaf0ff" stroke-width="9" stroke-linecap="round"/>
    <path d="M${-w*.62} ${b-30} Q0 ${b+8} ${w*.55} ${b-48}" fill="none" stroke="#ffd58a" stroke-width="2"/>`;
    for (let i = 0; i < 9; i++) t += `<circle class="tw" style="animation-delay:-${rnd(3).toFixed(1)}s" cx="${(-w*.65+i*w*.16)|0}" cy="${b-8-rnd(40)|0}" r="6" fill="${['#ffd58a','#f4bfd6','#dbe6ff'][i%3]}"/>`;
  });
  return t + `${glow(0,-390,60)}<path d="M0 -418 L8 -396 L31 -394 L13 -380 L19 -357 L0 -370 L-19 -357 L-13 -380 L-31 -394 L-8 -396Z" fill="#fff1c4"/></g>`;
}
const lamp = (x, y, h) => `${glow(x,y-h,110)}<path d="M${x} ${y} V${y-h+16}" stroke="#141437" stroke-width="10"/><path d="M${x-17} ${y-h-18}h34l-7 34h-20Z" fill="#ffe0a0" stroke="#141437" stroke-width="5"/><path d="M${x-25} ${y-h-18}Q${x} ${y-h-44} ${x+25} ${y-h-18}Z" fill="#e8ecff"/>`;
const pine = (x, y, s, c = '#1b2f5c') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-30" width="18" height="34" fill="#241c3d"/>${[[90,-20,-150],[72,-90,-215],[52,-160,-285]].map(([w,b,t])=>`<path d="M0 ${t} L${w} ${b} Q0 ${b+20} ${-w} ${b}Z" fill="${c}"/><path d="M0 ${t} L${w*.5} ${(t+b)/2} Q0 ${(t+b)/2-6} ${-w*.55} ${(t+b)/2+8}Z" fill="#dfe6ff" opacity=".85"/>`).join('')}</g>`;
const town = (base, n, c, s) => many(n, i => house(i*(1700/n)-60+rnd(30), base+rnd(18), rnd(150,95)*s|0, rnd(170,90)*s|0, c));

function street() {
  return layer(4, sky()) + layer(10, hills(600,'#3b3574',130) + town(625,13,'#37336e',.6) + xmas(1010,640,.55))
    + layer(18, town(690,7,'#4a3d78',1.1) + `<path d="M-100 685 Q500 660 900 690 T1800 680 V1000 H-100Z" fill="url(#snow)"/>
    <path d="M690 690 Q640 780 430 1000 H1200 Q900 790 800 690Z" fill="#a9aee0" opacity=".75"/>`)
    ;
}
const streetFront = () => layer(30, lamp(470,830,330) + lamp(1150,800,290) + lamp(1500,940,520) + pine(90,900,1.25) + pine(1530,760,.8));

function forest(castleScale = .55, open = false) {
  return layer(4, sky()) + layer(9, hills(590,'#453c7e',200) + castle(800,590,castleScale,open))
   + layer(15, many(26, i => pine((i<13? i*46-60 : 1060+(i-13)*46), 650+rnd(30), rnd(.8,.5), '#27396c')) + `<path d="M-100 640 Q800 600 1800 640 V1000 H-100Z" fill="url(#snow)"/>
     <ellipse cx="1090" cy="775" rx="420" ry="92" fill="url(#ice)" stroke="#e8ecff" stroke-width="5"/>
     ${many(7, i => `<ellipse class="shimmer" style="animation-delay:-${i*.6}s" cx="${1180+rnd(20,-20)}" cy="${728+i*17}" rx="${54-i*5}" ry="3.5" fill="#fff6dc" opacity=".85"/>`)}
     <path d="M790 645 Q720 750 560 1000 H860 Q780 780 815 645Z" fill="#f4f0ff" opacity=".55"/>`);
}
const forestFront = () => layer(28, pine(120,930,2) + pine(1490,940,2.1) + pine(300,790,1.05) + pine(1360,720,.8)
  + many(22, i => `<g class="float" style="animation-delay:-${rnd(6).toFixed(1)}s">${glow(rnd(1500,100)|0, rnd(720,330)|0, rnd(22,9)|0, i%3?'warm':'cool')}</g>`));

function castle(x, base, s, open) {
  const tower = (tx, w, h) => `<rect x="${tx-w/2}" y="${-h}" width="${w}" height="${h}" fill="#8e83c4"/><rect x="${tx}" y="${-h}" width="${w/2}" height="${h}" fill="#6f64a8"/><path d="M${tx-w/2-12} ${-h} L${tx} ${-h-w*1.5} L${tx+w/2+12} ${-h}Z" fill="#383374"/><path d="M${tx} ${-h-w*1.5} L${tx+w/4} ${-h-w*.75} Q${tx} ${-h-w*.6} ${tx-w/4} ${-h-w*.75}Z" fill="#eef1ff"/>
    ${many(Math.floor(h/80), i => `<path class="tw" style="animation-duration:${5+i}s" d="M${tx-9} ${-h+60+i*75} v-18 a9 9 0 0 1 18 0 v18Z" fill="#ffd58a"/>`)}`;
  return `<g transform="translate(${x} ${base}) scale(${s})" class="castle ${open?'open':''}">${glow(0,-200,420,'cool')}${tower(-300,100,330)}${tower(300,100,330)}${tower(-175,90,430)}${tower(175,90,430)}
  <rect x="-260" y="-250" width="520" height="250" fill="#9c92d0"/>${tower(0,130,480)}<rect x="-150" y="-290" width="300" height="290" fill="#a79dda"/>
  <path d="M-170 -290 L0 -400 L170 -290Z" fill="#383374"/>
  <path class="beam" d="M-92 0 L92 0 L430 360 L-430 360Z" fill="url(#beamG)"/>
  <path d="M-92 0 V-150 A92 92 0 0 1 92 -150 V0Z" fill="url(#gold)"/>
  <g class="inlight">${glow(0,-110,230)}<path d="M-30 0 L-6 -230 M0 0 V-240 M30 0 L6 -230" stroke="#fff6d2" stroke-width="5" opacity=".55"/><path d="M-60 0 V-100 M60 0 V-100" stroke="#e0a95a" stroke-width="2" opacity=".5"/></g>
  <path class="door doorL" d="M-92 0 V-150 A92 92 0 0 1 0 -242 V0Z" fill="#4b3266" stroke="#ffd58a" stroke-width="5"/>
  <path class="door doorR" d="M92 0 V-150 A92 92 0 0 0 0 -242 V0Z" fill="#4b3266" stroke="#ffd58a" stroke-width="5"/>
  <path d="M-92 0 V-150 A92 92 0 0 1 92 -150 V0" fill="none" stroke="#ffd58a" stroke-width="6"/></g>`;
}
const lights = y => [0,1].map(r => `<path d="M-50 ${y+r*40} ${many(6,i=>`q150 ${90-r*25} 300 0 `)}" fill="none" stroke="#c79c5c" stroke-width="2"/>${many(48, i => { const x = -30+i*36, t = ((x+50)%300)/300; return `<g class="tw" style="animation-delay:-${(i%7)*.4}s">${glow(x, y+r*40+4*t*(1-t)*(45-r*12)+8, 18)}<circle cx="${x}" cy="${y+r*40+4*t*(1-t)*(45-r*12)+8}" r="4" fill="#fff1c4"/></g>`; })}`).join('');
const windowView = (x, y, w, h) => `<clipPath id="wc${x}"><path d="M${x} ${y+h} V${y+w/2} A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2} V${y+h}Z"/></clipPath>
  <g clip-path="url(#wc${x})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sky)"/>${glow(x+w*.7,y+h*.25,70,'cool')}<circle cx="${x+w*.7}" cy="${y+h*.25}" r="24" fill="#fdf8ea"/>${many(30,()=>`<circle class="tw" cx="${x+rnd(w)|0}" cy="${y+rnd(h*.7)|0}" r="${rnd(3,1)|0}" fill="#fff"/>`)}${pine(x+w*.22,y+h,.7)}${pine(x+w*.8,y+h,.9)}</g>
  <path d="M${x} ${y+h} V${y+w/2} A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2} V${y+h}Z M${x+w/2} ${y} V${y+h} M${x} ${y+h*.55} H${x+w}" fill="none" stroke="#e9d3b0" stroke-width="10"/>
  <path d="M${x-26} ${y+h} h${w+52} v18 h${-(w+52)}Z" fill="#f0e2c8"/>`;
const HALL_C = () => small()
  ? { tree: [640, 800, .95], cake: [975, 745, .5], gifts: [[735, 800, .7], [830, 812, .7]], win: [[560, 250]] }
  : { tree: [250, 790, 1.1], cake: [975, 715, .55], gifts: [[470, 790, .9], [560, 806, .9]], win: [[540, 230], [1010, 230]] };
const HALL_R = () => small()
  ? { tree: [650, 800, .9], win: [[560, 250]] }
  : { tree: [150, 790, 1.05], win: [[560, 230], [1010, 230]] };
function hall(o) {
  const cake = o.cake ? `<g transform="translate(${o.cake[0]} ${o.cake[1]}) scale(${o.cake[2]})">${glow(0,-130,170)}<path d="M-130 0 Q0 30 130 0 L150 150 H-150Z" fill="#efe9ff"/><ellipse rx="135" ry="22" fill="#fff"/>
   <rect x="-85" y="-70" width="170" height="68" rx="10" fill="#f4bfd6"/><rect x="-55" y="-122" width="110" height="55" rx="9" fill="#fff5fb"/><path d="M-85 -58 q14 22 28 0 q14 22 28 0 q14 22 28 0 q14 22 28 0 q14 22 29 0 q14 22 29 0" fill="none" stroke="#fff" stroke-width="9"/>
   ${[-30,0,30].map(x=>`<rect x="${x-4}" y="-150" width="8" height="28" fill="#b9a6e8"/><path class="flame" d="M${x} -172 q10 13 0 21 q-10 -8 0 -21" fill="#ffd58a"/>`).join('')}</g>` : '';
  const gifts = (o.gifts || []).map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-38" y="-55" width="76" height="58" fill="${['#9d86d4','#e8a9c6','#e9c27c'][i%3]}"/><rect x="-7" y="-55" width="14" height="58" fill="#fff6dc"/><path d="M0 -55 q-34 -34 -28 -2 M0 -55 q34 -34 28 -2" fill="none" stroke="#fff6dc" stroke-width="7"/></g>`).join('');
  return layer(4, `<rect x="-100" y="-100" width="1800" height="1100" fill="url(#wall)"/>${o.win.map(([x, y]) => windowView(x, y, 270, 420)).join('')}`)
   + layer(10, `<path d="M-100 700 H1800 V1000 H-100Z" fill="#3b2650"/>${many(12,i=>`<path d="M${800+(i-6)*90} 700 L${800+(i-6)*260} 1000" stroke="#5b3d70" stroke-width="3"/>`)}
     ${o.tree ? xmas(o.tree[0], o.tree[1], o.tree[2]) : ''}${lights(40)}`)
   + layer(16, cake + gifts);
}
/* ---------- audio (synthesised: no files, no licences) ---------- */
let ac, musicOn = false, musicTimer, step = 0, userTouchedMusic = false;
const audio = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
function tone(f, dur = .5, vol = .12, type = 'sine', delay = 0) {
  if (!ac) return; if (ac.state === 'suspended') ac.resume(); const a = ac, o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
const chime = (notes = [784, 988, 1175, 1568], gap = .09) => notes.forEach((n, i) => tone(n, 1.1, .09, 'sine', i * gap));
const TUNE = [659,0,784,988,880,0,784,0, 587,0,740,880,784,0,659,0, 523,0,659,784,988,0,880,784, 740,0,587,0,659,0,0,0];
const BASS = [164.8,146.8,130.8,123.5];
function setMusic(on) {
  musicOn = on; clearInterval(musicTimer);
  const b = $('#btnMusic'); b.textContent = `Music: ${on ? 'On' : 'Off'}`; b.setAttribute('aria-pressed', on);
  if (on) { audio(); musicTimer = setInterval(() => {
    const n = TUNE[step % TUNE.length]; if (n) { tone(n, 1.4, .06); tone(n * 2, .6, .015); }
    if (step % 8 === 0) tone(BASS[(step / 8) % 4 | 0], 3, .07, 'triangle'); step++;
  }, 340); }
}

/* ---------- particles: snow, sparkles, fireworks ---------- */
const cv = $('#fx'), cx = cv.getContext('2d');
let W, H, flakes = [], sparks = [], mode = { snow: 1, magic: 0, fire: 0 };
function size() { W = cv.width = film.clientWidth; H = cv.height = film.clientHeight; flakes = Array.from({ length: Math.min(240, W / 5) }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() })); }
addEventListener('resize', size); addEventListener('pointerdown', () => audio(), { once: true }); size();
function burst(x, y, n = 70, power = 4) {
  const hue = [42, 330, 260, 205][Math.random() * 4 | 0];
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * power + .5; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue }); }
}
let last = 0;
(function loop(t) {
  requestAnimationFrame(loop); cx.clearRect(0, 0, W, H);
  if (mode.snow) for (const f of flakes) {
    f.y += .4 + f.z * 1.3; f.x += Math.sin((t || 0) / 1400 + f.z * 9) * .4 + .25;
    if (f.y > H) { f.y = -5; f.x = Math.random() * W; } if (f.x > W) f.x = 0;
    cx.fillStyle = `rgba(255,255,255,${.3 + f.z * .6})`; cx.beginPath(); cx.arc(f.x, f.y, .8 + f.z * 2.4, 0, 6.283); cx.fill();
  }
  if (mode.magic && Math.random() < .2) sparks.push({ x: Math.random() * W, y: H * (.4 + Math.random() * .55), vx: 0, vy: -.4, life: 1, hue: 45, soft: 1 });
  if (mode.fire && t - last > 900) { last = t; burst(W * (.12 + Math.random() * .76), H * (.12 + Math.random() * .3), 80, 4.5); if (musicOn) tone(90, .5, .12, 'triangle'); }
  cx.globalCompositeOperation = 'lighter';
  sparks = sparks.filter(p => p.life > 0);
  for (const p of sparks) {
    p.x += p.vx; p.y += p.vy; if (!p.soft) { p.vy += .035; p.vx *= .985; } p.life -= p.soft ? .006 : .013;
    cx.fillStyle = `hsla(${p.hue},100%,76%,${Math.max(0, p.life)})`; cx.beginPath(); cx.arc(p.x, p.y, p.soft ? 2 : 2.3, 0, 6.283); cx.fill();
  }
  cx.globalCompositeOperation = 'source-over';
})(0);
addEventListener('pointermove', e => { film.style.setProperty('--px', (e.clientX / W - .5) * -1); film.style.setProperty('--py', (e.clientY / H - .5) * -.6); });

/* ---------- director: timing, captions, buttons, cross-fades (never a black screen) ---------- */
let timers = [], current = 0, skipping = false, sayTok = 0;
const after = (ms, fn) => {
  if (skipping) return fn();
  const t = { ms, fn, done: false };
  t.id = setTimeout(() => { t.done = true; fn(); }, ms); timers.push(t);
};
// "Skip Intro": run everything that is still waiting, right now, in order, so the scene lands on its final state.
function skip() {
  const left = timers.filter(t => !t.done).sort((a, b) => a.ms - b.ms);
  timers.forEach(t => clearTimeout(t.id)); timers = []; skipping = true;
  left.forEach(t => { try { t.fn(); } catch (e) { console.error(e); } });
  skipping = false; world.querySelectorAll('.cam').forEach(c => c.classList.add('in'));
}
function stagger() {
  const items = [];
  [...cap.children].forEach(el => {
    if (el.tagName === 'P' && /<br/i.test(el.innerHTML)) {
      el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(p => `<span class="ln">${p}</span>`).join('');
      items.push(...el.querySelectorAll('.ln'));
    } else items.push(el);
  });
  items.forEach((el, i) => { el.style.animationDelay = (skipping ? 0 : i * 1.15) + 's'; });
}
function say(html) {
  const tok = ++sayTok;
  const put = () => { if (tok !== sayTok) return; cap.innerHTML = html; cap.classList.toggle('on', !!html); cap.classList.remove('hide'); if (html) stagger(); };
  if (!cap.innerHTML || skipping) return put();
  cap.classList.add('hide'); setTimeout(put, 450);
}
function buttons(list) {
  actions.innerHTML = '';
  list.forEach(([label, fn], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.style.animationDelay = i * .15 + 's';
    b.onclick = () => { audio(); chime([660, 990], .07); fn(); }; actions.appendChild(b);
  });
}
// New shot fades in ON TOP of the old one, so the previous picture stays visible until the new one is solid.
function shot(html, cam = 'push', dur = 16, fadeMs = 1500) {
  const d = document.createElement('div');
  d.className = 'cam'; d.style.cssText = `--cam:${cam};--dur:${dur}s;--fade:${skipping ? 0 : fadeMs}ms`; d.innerHTML = html;
  const old = [...world.children];
  world.appendChild(d);
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
  setTimeout(() => old.forEach(o => o.remove()), (skipping ? 0 : fadeMs) + 150);
  return d;
}
const crossfade = (html, cam, dur, ms) => shot(html, cam, dur, ms);
/* ---------- SCENES ---------- */
const NIGHT = `<svg class="layer" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect x="-100" y="-100" width="1800" height="1100" fill="url(#night)"/><g class="tw">${glow(800,400,90,'cool')}<path d="M800 374 L805 395 L826 400 L805 405 L800 426 L795 405 L774 400 L795 395Z" fill="#fff"/></g></svg>`;
const scenes = [
function opening() {
  mode = { snow: 0, magic: 0, fire: 0 };
  shot(NIGHT, 'push', 6, 1200);
  after(3200, () => { mode.snow = 1; shot(street() + streetFront(), 'travel', 26, 2400); });
  after(5000, () => say('<p>“Every year, December brings magic...”</p>'));
  after(10500, () => say('<p>“But this year, something is different...”</p>'));
  after(15500, () => say('<p>“Because someone special was born.”</p>'));
  after(20000, () => { say('<h1>THE PRACHI STORY</h1><h2>THE GIRL WHO BROUGHT MAGIC TO CHRISTMAS</h2>'); chime(); buttons([['Start Movie', () => { if (!userTouchedMusic) setMusic(true); go(1); }]]); });
},
function girlScene() {
  mode = { snow: 1, magic: 0, fire: 0 };
  const star = layer(22, `<g class="fall">${glow(940,330,75)}<path d="M940 305 L946 324 L966 330 L946 336 L940 356 L934 336 L914 330 L934 324Z" fill="#fff6d6"/><path d="M955 320 L1100 215" stroke="#ffe2a8" stroke-width="4" opacity=".6" stroke-linecap="round"/></g>`);
  // one continuous shot: she walks slowly through the snowy street, then the star falls
  shot(street() + girlImg('--ah:' + (small() ? 64 : 78) + '%;--ax:var(--x0);--x0:22%;--x1:50%;--wt:10s', 'walk walkin') + streetFront(), 'travel', 26, 2000);
  after(900, () => say('<p>A quiet December evening...</p>'));
  after(10500, () => { const a = world.querySelector('.actor'); a.style.left = '50%'; a.style.animation = ''; a.classList.remove('walk', 'walkin'); a.classList.add('look'); });
  after(11000, () => { world.querySelector('.cam').insertAdjacentHTML('beforeend', star); });
  after(15500, () => { mode.magic = 1; chime(); say('<p>“Somewhere in this beautiful universe, a special day is waiting...”</p>'); buttons([['Continue', () => go(2)]]); });
},
function journey() {
  mode = { snow: 1, magic: 1, fire: 0 };
  const star = layer(20, `<g class="float">${glow(850,380,90)}<path d="M850 355 L856 374 L876 380 L856 386 L850 406 L844 386 L824 380 L844 374Z" fill="#fff6d6"/></g>`);
  shot(forest() + star + walker('--x0:45%;--y0:3%;--h0:58%;--x1:50.3%;--y1:32%;--h1:9%;--wt:17s', 'walking walkp') + forestFront(), 'follow', 20, 2000);
  after(900, () => say('<p>She followed the little star, deep into the winter forest...</p>'));
  after(9000, () => say('<p>where the lake held the moon, and the lights remembered her name.</p>'));
  after(14500, () => buttons([['Open the castle doors', () => go(3)]]));
},
function reveal() {
  mode = { snow: 1, magic: 1, fire: 0 };
  const hallCam = () => {
    mode = { snow: 0, magic: 1, fire: 1 };
    shot(hall(HALL_C()) + girlImg('--ah:' + (small() ? 62 : 70) + '%;--ax:50%'), 'push', 16, 2200);
    after(1800, () => { say('<h1>HAPPY BIRTHDAY PRACHI!</h1><h2>25 DECEMBER</h2>'); chime(); buttons([['Reveal Your Surprise', () => go(4)]]); });
  };
  shot(forest(.7) + walker('--x0:46%;--y0:5%;--h0:34%;--x1:50%;--y1:33%;--h1:9%;--wt:15s', 'walking walkp') + forestFront(), 'zoomin', 26, 2000);
  after(1000, () => say('<p>And the doors began to open...</p>'));
  after(4500, () => { world.querySelector('.castle').classList.add('open'); chime([523, 659, 784, 1047], .22); });
  after(16500, hallCam);
},
function room() {
  mode = { snow: 0, magic: 1, fire: 0 };
  shot(hall(HALL_R()) + girlImg('--ah:' + (small() ? 50 : 80) + '%;--ax:' + (small() ? 50 : 22) + '%'), 'push', 30, 1800);
  after(800, () => say('<p>Your birthday room, Prachi. Touch everything.</p>'));
  ui.innerHTML = `<div class="room">
  <button class="item" id="gift" type="button"><svg viewBox="0 0 100 100"><g class="glow">${glow(50,40,60)}</g><rect x="18" y="48" width="64" height="44" rx="4" fill="#9d86d4"/><rect x="44" y="48" width="12" height="44" fill="#ffd58a"/><g class="lid"><rect x="13" y="36" width="74" height="15" rx="4" fill="#b9a6e8"/><rect x="44" y="36" width="12" height="15" fill="#ffd58a"/><path d="M50 36 q-28 -28 -24 -2 M50 36 q28 -28 24 -2" fill="none" stroke="#ffd58a" stroke-width="5"/></g></svg><span>Open the gift</span></button>
  <div class="item"><svg viewBox="0 0 100 100" id="cake"><ellipse cx="50" cy="92" rx="46" ry="6" fill="#fff"/><rect x="12" y="62" width="76" height="29" rx="5" fill="#f4bfd6"/><rect x="22" y="44" width="56" height="20" rx="4" fill="#fff3fa"/><path d="M12 68 q9 12 19 0 q9 12 19 0 q9 12 19 0 q9 12 19 0" fill="none" stroke="#fff" stroke-width="4"/>
    ${[16,33,50,67,84].map((x,i)=>{const y=i>0&&i<4?44:62;return `<g class="candle" tabindex="0" role="button" aria-label="Candle ${i+1}"><rect x="${x-7}" y="${y-44}" width="14" height="44" fill="transparent"/><rect x="${x-2.5}" y="${y-18}" width="5" height="18" fill="#b9a6e8"/><g class="flame">${glow(x,y-26,13)}<path d="M${x} ${y-35} q7 9 0 15 q-7 -6 0 -15" fill="#ffd58a"/></g><circle class="smoke" cx="${x}" cy="${y-24}" r="4" fill="#dcdcf0"/></g>`}).join('')}</svg><span id="cakeLabel">Tap each candle</span></div>
  <button class="item" id="album" type="button"><svg viewBox="0 0 100 100"><rect x="14" y="18" width="58" height="68" rx="4" fill="#e9c27c" transform="rotate(-9 43 52)"/><rect x="28" y="16" width="60" height="72" rx="4" fill="#fff"/><rect x="34" y="22" width="48" height="50" fill="url(#sky)"/><circle cx="68" cy="34" r="6" fill="#fdf8ea"/><path d="M34 72 L52 50 L64 64 L70 58 L82 72Z" fill="#dfe4ff"/></svg><span>Photo album</span></button>
  <button class="item" id="mail" type="button"><svg viewBox="0 0 100 100"><rect x="8" y="30" width="84" height="54" rx="4" fill="#f6e9dc"/><path d="M8 84 L50 54 L92 84" fill="none" stroke="#c9a98c" stroke-width="2"/><path class="flap" d="M8 30 L50 62 L92 30Z" fill="#ead6c4" stroke="#c9a98c" stroke-width="2"/><circle cx="50" cy="60" r="8" fill="#c1557a"/></svg><span>Sealed letter</span></button>
  <button class="item" id="star" type="button"><svg viewBox="0 0 100 100"><g class="tw">${glow(50,52,50)}</g><path d="M50 12 L60 40 L90 41 L66 59 L75 88 L50 70 L25 88 L34 59 L10 41 L40 40Z" fill="#ffe7a8" stroke="#fff" stroke-width="2"/></svg><span>Secret star</span></button></div>`;
  $('#gift').onclick = e => { const g = e.currentTarget, o = g.classList.toggle('opened'); if (o) { chime(); const r = g.getBoundingClientRect(), f = film.getBoundingClientRect(); burst(r.left - f.left + r.width/2, r.top - f.top + 30, 110, 5); say('<p>Inside: one whole year of good luck, little joys and brave new beginnings. It is all yours.</p>'); } else { tone(300,.3); say(''); } };
  const candles = [...ui.querySelectorAll('.candle')];
  candles.forEach(c => { const out = () => { if (c.classList.contains('out')) return; c.classList.add('out'); tone(220, .25, .12, 'triangle'); const left = candles.filter(k => !k.classList.contains('out')).length;
      $('#cakeLabel').textContent = left ? `${left} still glowing` : 'Wish made!';
      if (!left) { chime([523,659,784,1047,1319], .12); say('<p>Make a wish, Prachi. The stars are listening.</p>'); for (let i = 0; i < 4; i++) after(i * 300, () => burst(W * Math.random(), H * .3, 80)); relight(); } };
    c.onclick = out; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); out(); } }; });
  const roomButtons = () => buttons([['Continue to your letter', () => go(5)]]);
  function relight() { buttons([['Light the candles again', () => { candles.forEach(c => c.classList.remove('out')); $('#cakeLabel').textContent = 'Tap each candle'; say(''); roomButtons(); }], ['Read your letter', () => go(5)]]); }
  roomButtons();
  $('#album').onclick = () => { chime([880,1175]); gallery(); };
  $('#mail').onclick = e => { e.currentTarget.classList.add('opened'); chime([392,523,659]); setTimeout(() => open(`<div class="paper">${LETTER}</div>`), 900); };
  $('#star').onclick = () => { chime([1047,1319,1568,2093]); open(`<div class="paper"><p>A secret, just for you:</p><p>You were born on a day when the whole world lights up. That feels about right. On the days you forget how much you matter, look for the brightest light and remember that someone made a whole little film to remind you.</p></div>`); };
},
function letter() {
  mode = { snow: 0, magic: 1, fire: 0 };
  shot(hall(HALL_C()) + girlImg('--ah:' + (small() ? 50 : 76) + '%;--ax:50%', 'sway'), 'push', 30, 1800);
  ui.innerHTML = `<div class="paper letter">${LETTER}</div>`;
  after(500, () => buttons([['The final scene', () => go(6)]]));
},
function ending() {
  mode = { snow: 1, magic: 0, fire: 1 };
  const hill = layer(4, sky()) + layer(9, hills(690,'#3b3574',110) + town(760,15,'#423a76',.55) + xmas(1100,770,.6) + glow(800,740,520))
   + layer(18, `<path d="M-100 900 Q300 800 640 760 Q820 730 1000 775 Q1300 850 1800 900 V1000 H-100Z" fill="url(#snow)"/>`);
  const h = small() ? 40 : 46;
  shot(hill + `<div class="turn" style="--ah:${h}%;--ax:50%;--ab:13%"><div class="tb">${backSVG().replace('class="gback"', 'class="gback still"')}</div>${girlImg('--ah:100%;--ax:50%;--ab:0%', 'tf')}</div>` + layer(26, pine(170,960,1.6) + pine(1450,950,1.4)), 'rise', 20, 2200);
  after(900, () => say('<p>One birthday.<br>One beautiful soul.<br>A million magical memories.</p>'));
  after(6500, () => world.querySelector('.turn').classList.add('front'));
  after(10500, () => { say('<h1>HAPPY BIRTHDAY PRACHI</h1><h2>MERRY CHRISTMAS</h2><p>Made with love, just for you.<br>Bhagyashri</p>'); chime(); buttons([['Replay the movie', () => go(0)], ['Back to the birthday room', () => go(4)]]); });
}];

const LETTER = ['Dear Prachi,', 'Today is your day, and I hope it brings you a million reasons to smile.', 'May your dreams become reality, may your heart always stay happy, and may your life be filled with beautiful adventures.', 'You deserve all the happiness in this universe.', 'Keep smiling, keep shining and never stop being yourself.', 'Happy Birthday, Prachi!', 'With love ♡<br>Bhagyashri'].map((l, i) => `<p style="animation-delay:${i*.6}s">${l}</p>`).join('');

/* ---------- modal + photo gallery ---------- */
const modal = $('#modal'), body = $('#modalBody');
function open(html) { body.innerHTML = html; modal.hidden = false; $('#modalClose').focus(); }
function shut() { modal.hidden = true; body.innerHTML = ''; const m = $('#mail'); if (m) m.classList.remove('opened'); }
$('#modalClose').onclick = () => { tone(400,.2); shut(); };
addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
// The six album photos and their captions.
const album = [
  { src: 'photos/1.jpg', caption: 'That quiet, graceful look. You never have to try.' },
  { src: 'photos/2.jpg', caption: 'Soft days suit you. I wish you many more of them.' },
  { src: 'photos/3.jpg', caption: 'Little moments like this are the ones worth keeping.' },
  { src: 'photos/4.jpg', caption: 'Lost in your own world, and it looks lovely from here.' },
  { src: 'photos/5.jpg', caption: 'This smile. Please never let anything dim it.' },
  { src: 'photos/6.jpg', caption: 'That little smile says it all. Stay this happy, always.' }
];
let slot = 0;
function gallery() {
  open(`<h3 class="albumTitle">Our little album</h3><div class="grid">${album.map((p, i) => `<figure><button type="button" data-i="${i}" aria-label="Photo ${i+1}">${p.src ? `<img src="${p.src}" alt="Memory ${i+1} of Prachi">` : '<span>Our next memory<small>Tap to add a photo</small></span>'}</button><figcaption>${p.caption}</figcaption></figure>`).join('')}</div>`);
  body.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { slot = +b.dataset.i; album[slot].src ? view(slot) : $('#photoInput').click(); });
}
function view(i) {
  open(`<div class="viewer"><img src="${album[i].src}" alt="Memory ${i+1} of Prachi"><p>${album[i].caption}</p><div><button type="button" id="prev">Previous</button><button type="button" id="all">All photos</button><button type="button" id="change">Change photo</button><button type="button" id="next">Next</button></div></div>`);
  const move = d => { let j = i; do j = (j + d + album.length) % album.length; while (!album[j].src); view(j); };
  $('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1); $('#all').onclick = gallery;
  $('#change').onclick = () => { slot = i; $('#photoInput').click(); };
}
$('#photoInput').onchange = e => { const f = e.target.files[0]; if (!f) return; album[slot].src = URL.createObjectURL(f); e.target.value = ''; chime(); view(slot); };

/* ---------- navigation: story moves only through the scene buttons ---------- */
function go(n) {
  timers.forEach(t => clearTimeout(t.id)); timers = []; shut(); current = n;
  cap.classList.add('hide'); ui.classList.add('hide'); actions.classList.add('hide');
  after(420, () => {
    ui.innerHTML = ''; actions.innerHTML = ''; sparks = []; seed = 7 + n * 101; sayTok++; cap.innerHTML = ''; cap.classList.remove('on', 'hide');
    ui.classList.remove('hide'); actions.classList.remove('hide');
    scenes[n]();
  });
}
$('#btnMusic').onclick = () => { userTouchedMusic = true; setMusic(!musicOn); };
$('#btnSkip').onclick = skip;
$('#btnReplay').onclick = () => go(0);
go(0);
