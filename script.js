'use strict';
const $ = s => document.querySelector(s);
const world = $('#world'), ui = $('#ui'), cap = $('#caption'), actions = $('#actions'), fade = $('#fade'), film = $('#film');

/* ---------- seeded random, so scenery is identical on every replay ---------- */
let seed = 1;
const rnd = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (seed / 2147483647) * (a - b); };
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

/* ---------- THE GIRL: one rig, one palette, every scene ---------- */
const INK = '#2a1c33', SKIN = '#fde3d2', SKINLINE = '#a86f72';
const HEAD = 'translate(0 -288) scale(.72) translate(0 288)'; // slim, grown-up anime proportions
const boot = x => `<path d="M${x-11} -84 L${x+11} -84 Q${x+9} -45 ${x+10} -14 Q${x+17} -2 ${x+8} 2 L${x-9} 2 Q${x-14} -4 ${x-10} -16 Q${x-9} -45 ${x-11} -84Z" fill="#5b4068" stroke="${INK}" stroke-width="1.6"/>
<path d="M${x-13} -90 Q${x} -98 ${x+13} -90 L${x+12} -79 Q${x} -85 ${x-12} -79Z" fill="#fbf7ff" stroke="#b7aecb" stroke-width="1"/><path d="M${x-5} -70 Q${x-4} -40 ${x-5} -18" stroke="#9a78a8" stroke-width="2" fill="none" opacity=".7"/>`;
const leg = (x, cls) => `<g class="o ${cls}"><path d="M${x-10} -172 L${x+10} -172 L${x+7} -80 L${x-7} -80Z" fill="#3a3158"/>${boot(x)}</g>`;
const arm = s => `<path d="M${s*28} -270 Q${s*47} -268 ${s*52} -244 Q${s*58} -200 ${s*69} -150 Q${s*61} -142 ${s*52} -148 Q${s*42} -188 ${s*31} -232Z" fill="url(#coatS)" stroke="${INK}" stroke-width="1.8"/>
<path d="M${s*50} -155 Q${s*60} -160 ${s*71} -155 L${s*71} -145 Q${s*60} -140 ${s*51} -146Z" fill="#fbf7ff" stroke="#b7aecb" stroke-width="1"/>
<path d="M${s*55} -144 Q${s*53} -130 ${s*58} -120 Q${s*60} -113 ${s*63} -121 L${s*65} -112 Q${s*68} -109 ${s*68} -119 Q${s*72} -112 ${s*72} -123 L${s*68} -144Z" fill="${SKIN}" stroke="${SKINLINE}" stroke-width=".9"/>`;
const coat = `<path d="M-30 -274 Q0 -283 30 -274 Q42 -254 31 -222 Q25 -204 27 -192 Q44 -160 60 -90 Q30 -76 0 -80 Q-30 -76 -60 -90 Q-44 -160 -27 -192 Q-25 -204 -31 -222 Q-42 -254 -30 -274Z" fill="url(#coatG)" stroke="${INK}" stroke-width="1.8"/>
<path d="M27 -192 Q44 -160 60 -90 Q46 -84 32 -81 Q34 -140 16 -188Z" fill="#7f69b8" opacity=".45"/>
<path d="M-12 -188 Q-24 -135 -28 -83 M2 -188 L4 -81" stroke="#8670bd" stroke-width="1.4" fill="none"/>
<path d="M-60 -90 Q-30 -76 0 -80 Q30 -76 60 -90 L62 -80 Q30 -66 0 -70 Q-30 -66 -62 -80Z" fill="#fbf7ff" stroke="#b7aecb" stroke-width="1"/>`;
const belt = `<path d="M-28 -198 Q0 -190 28 -198 L29 -187 Q0 -179 -29 -187Z" fill="#76609f" stroke="${INK}" stroke-width="1"/>`;
const eye = x => { const o = x < 0 ? -1 : 1; return `<g><path d="M${x-13} -336 Q${x-2} -348 ${x+13} -339 Q${x+11} -321 ${x+1} -318 Q${x-10} -320 ${x-13} -336Z" fill="#fff"/>
<ellipse cx="${x}" cy="-331.5" rx="9" ry="11.8" fill="url(#iris)"/><ellipse cx="${x}" cy="-333" rx="4" ry="5.8" fill="#160a08"/>
<path d="M${x-6} -325 Q${x} -319.5 ${x+6} -325" fill="none" stroke="#f3c895" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="${x-3.6}" cy="-337" rx="3.2" ry="3.8" fill="#fff"/><circle cx="${x+4}" cy="-326" r="1.6" fill="#fff"/>
<path d="M${x-o*13} -336 Q${x-o*3} -350 ${x+o*13} -341 L${x+o*19} -343 L${x+o*13} -336 Q${x+o*3} -345 ${x-o*4} -343 Q${x-o*9} -341 ${x-o*13} -336Z" fill="#231312" stroke="#231312" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M${x-9} -348 Q${x} -354 ${x+10} -348" fill="none" stroke="#b47c78" stroke-width="1"/><path d="M${x-o*4} -318 Q${x+o*5} -317 ${x+o*10} -323" fill="none" stroke="#6d4248" stroke-width="1" stroke-linecap="round"/></g>`; };
const earring = x => `<g fill="#f7f8ff" stroke="#c9cde6" stroke-width="1"><path d="M${x} -320 v12" fill="none"/><circle cx="${x}" cy="-320" r="2.5"/><path d="M${x} -309 q6 8 0 13 q-6 -5 0 -13Z"/></g>`;
const flower = (x, y) => `<g transform="translate(${x} ${y})" fill="#fff" stroke="#c3bdd6" stroke-width=".8">${[0,72,144,216,288].map(a=>`<ellipse cy="-7" rx="4.5" ry="7" transform="rotate(${a})"/>`).join('')}<circle r="3.2" fill="#ffd58a"/></g>`;
const strands = (d, c = '#8a5c48', w = 1.3, op = .75) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
const scarfKnot = `<path d="M-23 -292 Q0 -277 23 -292 Q33 -279 24 -267 Q0 -252 -24 -267 Q-33 -279 -23 -292Z" fill="#fbfbff" stroke="#9995bd" stroke-width="1.4"/>
<path d="M-22 -275 Q0 -262 23 -277 M-18 -285 Q0 -274 18 -286" fill="none" stroke="#cfceee" stroke-width="1.8"/>`;

function girlFront(cls) {
  return `<g class="girl ${cls}"><g class="o bob">
  <g transform="translate(0 -36)"><g transform="${HEAD}"><g class="o hair"><path d="M-48 -385 C-82 -350 -66 -300 -74 -260 C-82 -215 -62 -190 -92 -140 C-68 -146 -58 -158 -56 -172 C-56 -140 -66 -112 -82 -92 C-40 -108 -30 -150 -30 -200 L30 -200 C30 -140 46 -108 88 -96 C68 -122 58 -148 62 -176 C72 -152 86 -142 100 -142 C66 -186 84 -222 74 -264 C66 -304 84 -350 48 -385 C24 -418 -24 -418 -48 -385Z" fill="url(#hairG)"/>
   ${strands('M-60 -300 C-68 -240 -50 -190 -78 -146 M-48 -250 C-44 -190 -52 -140 -70 -106 M60 -300 C70 -240 52 -190 90 -144 M46 -250 C46 -180 56 -130 78 -103')}</g></g></g>
  ${leg(-13,'legA')}${leg(13,'legB')}
  <g transform="translate(0 -36)"><g class="o breathe">
   <g class="o armL">${arm(-1)}</g>${coat}${belt}
   <path d="M-3 -189 q-14 -6 -12 3 q2 7 12 1 q10 6 12 -1 q2 -9 -12 -3 M-4 -185 l-6 20 M1 -185 l7 19" fill="none" stroke="#76609f" stroke-width="3" stroke-linecap="round"/>
   <g fill="#ffd58a" stroke="${INK}" stroke-width=".8">${[-244,-222].map(y=>`<circle cx="-9" cy="${y}" r="3.2"/><circle cx="9" cy="${y}" r="3.2"/>`).join('')}</g>
   <g transform="${HEAD}"><g class="o head">
    <path d="M-10 -306 L10 -306 Q10 -286 14 -272 L-14 -272 Q-10 -286 -10 -306Z" fill="#f2c6b4"/>
    <path d="M-43 -360 C-43 -398 43 -398 43 -360 C43 -336 39 -320 26 -305 C15 -294 7 -286 0 -285 C-7 -286 -15 -294 -26 -305 C-39 -320 -43 -336 -43 -360Z" fill="${SKIN}" stroke="${SKINLINE}" stroke-width="1"/>
    <g class="o eyes">${eye(-20)}${eye(20)}</g>
    <path d="M-34 -354 Q-22 -362 -8 -356 M8 -356 Q22 -362 34 -354" fill="none" stroke="#3a211d" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M1.5 -320 Q3.5 -313 0 -311.5" fill="none" stroke="#c48478" stroke-width="1.3" stroke-linecap="round"/><circle cx="-1" cy="-316" r="1.2" fill="#fff" opacity=".8"/>
    <ellipse cx="-27" cy="-313" rx="10" ry="4.5" fill="#ff8fa3" opacity=".3"/><ellipse cx="27" cy="-313" rx="10" ry="4.5" fill="#ff8fa3" opacity=".3"/>
    <g class="blush2" stroke="#e8718f" stroke-width="1"><path d="M-32 -311 l3 -5 M-26 -311 l3 -5 M23 -311 l3 -5 M29 -311 l3 -5"/></g>
    <g class="mouth-soft"><path d="M-7 -300 Q-3 -303 0 -301 Q3 -303 7 -300 Q0 -298.5 -7 -300Z" fill="#c4606c"/><path d="M-7 -300 Q0 -299 7 -300 Q4 -294.5 0 -294.5 Q-4 -294.5 -7 -300Z" fill="#e5858d"/><path d="M-2 -296.5 h4" stroke="#fff" stroke-width="1" opacity=".7"/></g>
    <g class="mouth-smile"><path d="M-10 -302 Q0 -298.5 10 -302 Q6 -291 0 -291 Q-6 -291 -10 -302Z" fill="#b85464" stroke="#d9737f" stroke-width="1.8" stroke-linejoin="round"/><path d="M-7 -300 Q0 -297.5 7 -300" stroke="#fff" stroke-width="2" fill="none"/></g>
    <g class="o hair2" fill="url(#hairG)">
     <path d="M-50 -340 C-60 -400 -36 -419 0 -419 C38 -419 60 -400 50 -340 C45 -370 24 -382 -6 -400 C-28 -386 -44 -372 -50 -340Z"/>
     <path d="M-6 -404 C-42 -408 -57 -382 -53 -340 C-50 -300 -60 -262 -72 -214 C-52 -232 -42 -262 -41 -296 C-43 -328 -43 -350 -34 -365 C-24 -379 -12 -387 -6 -400Z"/>
     <path d="M-6 -404 C36 -412 58 -382 53 -340 C50 -300 66 -268 56 -228 C50 -198 64 -176 78 -166 C46 -168 32 -198 36 -234 C41 -262 38 -282 42 -308 C44 -340 39 -354 28 -368 C16 -382 0 -388 -6 -400Z"/>
     <path d="M-8 -402 C-22 -380 -24 -356 -40 -340 C-36 -368 -26 -392 -8 -402Z"/>
    </g>
    ${strands('M-10 -408 C-40 -396 -50 -368 -47 -330 C-45 -292 -54 -258 -66 -224 M-2 -408 C32 -402 48 -376 47 -336 C46 -296 58 -268 50 -230 C46 -206 56 -184 68 -172 M-14 -400 C-30 -386 -38 -368 -44 -350')}
    ${strands('M-38 -386 Q-26 -404 -13 -408 M6 -408 Q28 -404 40 -386', '#c9906c', 4, .6)}
    ${flower(-45,-366)}${earring(-44)}${earring(44)}
   </g></g>
   <g class="o tail"><path d="M10 -272 Q32 -262 42 -222 Q52 -192 76 -180 L62 -165 Q38 -174 29 -208 Q23 -240 4 -258Z" fill="#eef0ff" stroke="#9995bd" stroke-width="1.4"/><path d="M76 -180 l9 5 M72 -175 l8 8 M68 -170 l6 9" stroke="#eef0ff" stroke-width="2.4"/></g>
   ${scarfKnot}
   <g class="o armswing"><g class="o armR">${arm(1)}</g></g>
  </g></g></g></g>`;
}

function girlBack() {
  return `<g class="girl back walking"><g class="o bob">${leg(-13,'legA')}<g class="o" style="animation-delay:-.65s">${leg(13,'legB')}</g>
  <g transform="translate(0 -36)"><g class="o armswing">${arm(-1)}${arm(1)}</g>${coat}${belt}
  <path d="M-25 -290 Q0 -278 25 -290 L25 -266 Q0 -256 -25 -266Z" fill="#fbfbff" stroke="#9995bd" stroke-width="1.4"/>
  <g transform="${HEAD}"><g class="o hair"><path d="M-50 -350 C-62 -418 62 -418 50 -350 C44 -300 62 -250 70 -215 C78 -180 92 -165 104 -158 C76 -156 62 -172 54 -190 C62 -140 78 -118 90 -102 C52 -106 32 -138 24 -160 C20 -122 6 -96 -10 -80 C-14 -118 -22 -138 -30 -154 C-40 -128 -58 -112 -82 -110 C-58 -140 -54 -168 -56 -190 C-68 -172 -84 -166 -98 -166 C-52 -220 -54 -290 -50 -350Z" fill="url(#hairG)"/>
  ${strands('M-24 -390 C-42 -320 -30 -230 -66 -126 M-6 -398 C-14 -300 6 -220 -8 -96 M20 -392 C40 -320 22 -230 76 -114 M34 -360 C50 -290 46 -230 88 -168')}
  ${strands('M-34 -392 Q0 -412 34 -392', '#c9906c', 5, .55)}${flower(-45,-366)}</g></g></g></g></g>`;
}

function girlSide() {
  return `<g class="girl side walking"><g class="o bob">
  <g transform="translate(0 -36)"><g transform="${HEAD}"><g class="o hair"><path d="M20 -395 C-60 -420 -66 -350 -62 -320 C-60 -270 -90 -230 -130 -190 C-105 -186 -88 -192 -78 -202 C-90 -160 -110 -130 -140 -112 C-80 -108 -44 -160 -28 -215 C-12 -250 -6 -280 -5 -300Z" fill="url(#hairG)"/>${strands('M-30 -380 C-60 -310 -44 -230 -122 -122 M-20 -340 C-20 -260 -60 -200 -96 -130')}</g></g></g>
  <g class="o legB" style="filter:brightness(.7)">${leg(0,'')}</g>${leg(0,'legA')}
  <g transform="translate(0 -36)">
  <path d="M-19 -276 Q8 -285 22 -268 Q31 -236 19 -196 Q34 -150 48 -90 Q8 -76 -50 -86 Q-28 -150 -23 -196 Q-33 -246 -19 -276Z" fill="url(#coatG)" stroke="${INK}" stroke-width="1.8"/>
  <path d="M-50 -86 Q8 -76 48 -90 L51 -80 Q8 -66 -54 -76Z" fill="#fbf7ff" stroke="#b7aecb" stroke-width="1"/>
  <path d="M-23 -198 Q0 -190 20 -198 L22 -187 Q0 -179 -24 -187Z" fill="#76609f"/>
  <g transform="${HEAD}"><g class="o head">
  <path d="M-9 -308 L12 -308 Q11 -288 15 -272 L-11 -272Z" fill="#f2c6b4"/>
  <path d="M-30 -370 C-22 -404 40 -404 41 -354 Q40 -342 42 -334 Q44 -325 50 -316 Q50 -313 43 -312 Q45 -306 41 -302 Q44 -298 39 -295 Q38 -286 26 -286 Q8 -286 -10 -300 C-32 -325 -30 -370 -30 -370Z" fill="${SKIN}" stroke="${SKINLINE}" stroke-width="1"/>
  <g class="o eyes"><path d="M23 -340 Q32 -346 39 -339 Q38 -322 31 -319 Q24 -324 23 -340Z" fill="#fff"/><ellipse cx="32" cy="-331" rx="5.5" ry="10.5" fill="url(#iris)"/><ellipse cx="33" cy="-333" rx="2.4" ry="5" fill="#160a08"/><ellipse cx="30.5" cy="-337" rx="2.2" ry="3.2" fill="#fff"/><path d="M16 -340 L22 -342 Q31 -352 41 -340 Q31 -345 23 -340Z" fill="#231312" stroke="#231312" stroke-width="1.6" stroke-linejoin="round"/></g>
  <path d="M24 -354 Q32 -360 40 -353" fill="none" stroke="#3a211d" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="24" cy="-313" rx="9" ry="4.5" fill="#ff8fa3" opacity=".3"/>
  <path d="M34 -298 Q39 -296 42 -301" fill="none" stroke="#c4606c" stroke-width="2.4" stroke-linecap="round"/>
  <g class="o hair2" fill="url(#hairG)"><path d="M45 -346 C52 -418 -4 -422 -30 -406 C-62 -386 -50 -340 -50 -320 C-48 -285 -55 -265 -70 -244 C-30 -255 -16 -292 -14 -325 C-8 -360 8 -378 26 -376 C36 -374 42 -362 45 -346Z"/><path d="M24 -380 C0 -378 -12 -345 -8 -310 C-4 -280 -14 -255 -8 -228 C9 -255 9 -285 8 -312 C7 -345 14 -364 24 -380Z"/></g>
  ${strands('M24 -408 C-20 -410 -42 -380 -40 -330 C-38 -295 -48 -270 -62 -252 M14 -376 C-4 -350 2 -300 -6 -240')}${strands('M-30 -394 Q-8 -412 24 -404', '#c9906c', 4, .6)}
  ${earring(5)}${flower(-12,-372)}
  </g></g>
  <g class="o tail" style="transform-origin:-10px -270px"><path d="M-10 -276 Q-46 -280 -70 -262 Q-94 -246 -120 -254 L-116 -234 Q-88 -224 -66 -243 Q-42 -262 -8 -258Z" fill="#eef0ff" stroke="#9995bd" stroke-width="1.4"/></g>
  <path d="M-21 -290 Q4 -276 21 -288 Q30 -274 18 -266 Q0 -255 -19 -265Z" fill="#fbfbff" stroke="#9995bd" stroke-width="1.4"/>
  <g class="o armswing"><path d="M-12 -262 Q9 -272 13 -248 L17 -150 Q6 -142 -6 -149 L-13 -232Z" fill="url(#coatS)" stroke="${INK}" stroke-width="1.8"/><path d="M-7 -156 Q6 -161 18 -156 L18 -146 Q6 -141 -7 -146Z" fill="#fbf7ff"/><ellipse cx="6" cy="-133" rx="7" ry="13" fill="${SKIN}" stroke="${SKINLINE}" stroke-width=".9"/></g>
  </g></g></g>`;
}
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="105" ry="13" fill="#1b1c55" opacity=".35"/>${inner}</g>`;

/* ---------- backgrounds ---------- */
const DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b2a"/><stop offset=".55" stop-color="#2a2466"/><stop offset=".85" stop-color="#6b4f99"/><stop offset="1" stop-color="#d99ac0"/></linearGradient>
<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe4ff"/><stop offset="1" stop-color="#6a70b4"/></linearGradient>
<linearGradient id="coatG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6c6f7"/><stop offset="1" stop-color="#9d86d4"/></linearGradient>
<linearGradient id="coatS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cbb9f2"/><stop offset="1" stop-color="#a48edb"/></linearGradient>
<linearGradient id="hairG" gradientUnits="userSpaceOnUse" x1="0" y1="-415" x2="0" y2="-110"><stop offset="0" stop-color="#43291f"/><stop offset=".5" stop-color="#1d100e"/><stop offset="1" stop-color="#4a2c22"/></linearGradient>
<linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0c08"/><stop offset=".45" stop-color="#4a2415"/><stop offset=".8" stop-color="#8a4f2c"/><stop offset="1" stop-color="#d89a62"/></linearGradient>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1f52"/><stop offset="1" stop-color="#5a3a70"/></linearGradient>
<linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d86d0"/><stop offset="1" stop-color="#1a2358"/></linearGradient>
<radialGradient id="warm"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc56e" stop-opacity=".4"/><stop offset="1" stop-color="#ffc56e" stop-opacity="0"/></radialGradient>
<radialGradient id="cool"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#cfd8ff" stop-opacity=".45"/><stop offset="1" stop-color="#cfd8ff" stop-opacity="0"/></radialGradient>
</defs></svg>`;
document.body.insertAdjacentHTML('afterbegin', DEFS);

const layer = (d, body) => `<svg class="layer" style="--d:${d}" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
const glow = (x, y, r, g = 'warm') => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g})"/>`;
const sky = () => `<rect x="-100" y="-100" width="1800" height="1100" fill="url(#sky)"/>
${many(140, () => `<circle class="tw" style="animation-delay:-${rnd(3).toFixed(1)}s" cx="${rnd(1600)|0}" cy="${rnd(520)|0}" r="${rnd(2,.5).toFixed(1)}" fill="#fff"/>`)}
${glow(1180,170,190,'cool')}<circle cx="1180" cy="170" r="62" fill="#fdf8ea"/><circle cx="1163" cy="155" r="13" fill="#e8e1de" opacity=".6"/>
${many(5, i => `<g class="cloud" style="animation-delay:-${i*13}s" opacity=".22" fill="#cbb8ee">${many(6, k => `<ellipse cx="${i*350+k*48-60}" cy="${110+i%3*85+rnd(20,-20)}" rx="${rnd(120,60)|0}" ry="${rnd(30,16)|0}"/>`)}</g>`)}`;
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
  return `<g transform="translate(${x} ${base}) scale(${s})" class="${open?'open':''}">${glow(0,-200,420,'cool')}${tower(-300,100,330)}${tower(300,100,330)}${tower(-175,90,430)}${tower(175,90,430)}
  <rect x="-260" y="-250" width="520" height="250" fill="#9c92d0"/>${tower(0,130,480)}<rect x="-150" y="-290" width="300" height="290" fill="#a79dda"/>
  <path d="M-170 -290 L0 -400 L170 -290Z" fill="#383374"/>
  <path d="M-92 0 V-150 A92 92 0 0 1 92 -150 V0Z" fill="#ffe6b0"/>${glow(0,-110,190)}
  <path class="door doorL" d="M-92 0 V-150 A92 92 0 0 1 0 -242 V0Z" fill="#4b3266" stroke="#ffd58a" stroke-width="5"/>
  <path class="door doorR" d="M92 0 V-150 A92 92 0 0 0 0 -242 V0Z" fill="#4b3266" stroke="#ffd58a" stroke-width="5"/></g>`;
}

const lights = y => [0,1].map(r => `<path d="M-50 ${y+r*40} ${many(6,i=>`q150 ${90-r*25} 300 0 `)}" fill="none" stroke="#c79c5c" stroke-width="2"/>${many(48, i => { const x = -30+i*36, t = ((x+50)%300)/300; return `<g class="tw" style="animation-delay:-${(i%7)*.4}s">${glow(x, y+r*40+4*t*(1-t)*(45-r*12)+8, 18)}<circle cx="${x}" cy="${y+r*40+4*t*(1-t)*(45-r*12)+8}" r="4" fill="#fff1c4"/></g>`; })}`).join('');
const windowView = (x, y, w, h) => `<clipPath id="wc${x}"><path d="M${x} ${y+h} V${y+w/2} A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2} V${y+h}Z"/></clipPath>
  <g clip-path="url(#wc${x})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sky)"/>${glow(x+w*.7,y+h*.25,70,'cool')}<circle cx="${x+w*.7}" cy="${y+h*.25}" r="24" fill="#fdf8ea"/>${many(30,()=>`<circle class="tw" cx="${x+rnd(w)|0}" cy="${y+rnd(h*.7)|0}" r="${rnd(3,1)|0}" fill="#fff"/>`)}${pine(x+w*.22,y+h,.7)}${pine(x+w*.8,y+h,.9)}</g>
  <path d="M${x} ${y+h} V${y+w/2} A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2} V${y+h}Z M${x+w/2} ${y} V${y+h} M${x} ${y+h*.55} H${x+w}" fill="none" stroke="#e9d3b0" stroke-width="10"/>
  <path d="M${x-26} ${y+h} h${w+52} v18 h${-(w+52)}Z" fill="#f0e2c8"/>`;
function hall() {
  const cake = `<g transform="translate(1130 730)">${glow(0,-130,170)}<path d="M-130 0 Q0 30 130 0 L150 150 H-150Z" fill="#efe9ff"/><ellipse rx="135" ry="22" fill="#fff"/>
   <rect x="-85" y="-70" width="170" height="68" rx="10" fill="#f4bfd6"/><rect x="-55" y="-122" width="110" height="55" rx="9" fill="#fff5fb"/><path d="M-85 -58 q14 22 28 0 q14 22 28 0 q14 22 28 0 q14 22 28 0 q14 22 29 0 q14 22 29 0" fill="none" stroke="#fff" stroke-width="9"/>
   ${[-30,0,30].map(x=>`<rect x="${x-4}" y="-150" width="8" height="28" fill="#b9a6e8"/><path class="flame" d="M${x} -172 q10 13 0 21 q-10 -8 0 -21" fill="#ffd58a"/>`).join('')}</g>`;
  return layer(4, `<rect x="-100" y="-100" width="1800" height="1100" fill="url(#wall)"/>${windowView(230,150,270,500)}${windowView(1100,150,270,500)}`)
   + layer(10, `<path d="M-100 690 H1800 V1000 H-100Z" fill="#3b2650"/>${many(12,i=>`<path d="M${800+(i-6)*90} 690 L${800+(i-6)*260} 1000" stroke="#5b3d70" stroke-width="3"/>`)}
     ${xmas(590,760,1.35)}${lights(40)}`)
   + layer(16, cake + [[470,780],[700,800],[400,830]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><rect x="-38" y="-55" width="76" height="58" fill="${['#9d86d4','#e8a9c6','#e9c27c'][i]}"/><rect x="-7" y="-55" width="14" height="58" fill="#fff6dc"/><path d="M0 -55 q-34 -34 -28 -2 M0 -55 q34 -34 28 -2" fill="none" stroke="#fff6dc" stroke-width="7"/></g>`).join(''));
}

/* ---------- audio (synthesised: no files, no licences) ---------- */
let ac, musicOn = false, musicTimer, step = 0, userTouchedMusic = false;
const audio = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
function tone(f, dur = .5, vol = .12, type = 'sine', delay = 0) {
  const a = audio(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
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
function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; flakes = Array.from({ length: Math.min(240, W / 5) }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() })); }
addEventListener('resize', size); size();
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

/* ---------- director helpers ---------- */
let timers = [], current = 0;
const after = (ms, f) => timers.push(setTimeout(f, ms));
const say = html => { cap.innerHTML = html; };
const buttons = list => { actions.innerHTML = ''; list.forEach(([label, fn]) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { chime([660, 990], .07); fn(); }; actions.appendChild(b); }); };
const shot = (html, cam = 'push', dur = 16) => { world.innerHTML = `<div class="cam" style="--cam:${cam};--dur:${dur}s">${html}</div>`; };
const cut = fn => { fade.classList.add('on'); after(750, () => { fn(); fade.classList.remove('on'); }); };

/* ---------- SCENES ---------- */
const scenes = [
function opening() {
  mode = { snow: 0, magic: 0, fire: 0 };
  shot(`<svg class="layer" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect x="-100" y="-100" width="1800" height="1100" fill="#02030c"/><g class="tw">${glow(800,400,80,'cool')}<path d="M800 374 L805 395 L826 400 L805 405 L800 426 L795 405 L774 400 L795 395Z" fill="#fff"/></g></svg>`, 'push', 5);
  after(3200, () => cut(() => {
    mode.snow = 1;
    shot(street() + streetFront(), 'travel', 24);
  }));
  after(5000, () => say('<p>“Every year, December brings magic...”</p>'));
  after(10500, () => say('<p>“But this year, something is different...”</p>'));
  after(15500, () => say('<p>“Because someone special was born.”</p>'));
  after(20000, () => { say('<h1>THE PRACHI STORY</h1><h2>THE GIRL WHO BROUGHT MAGIC TO CHRISTMAS</h2>'); chime(); buttons([['Start Movie', () => { if (!userTouchedMusic) setMusic(true); go(1); }]]); });
},
function girlScene() {
  mode = { snow: 1, magic: 0, fire: 0 };
  const star = `<g class="fall">${glow(940,330,75)}<path d="M940 305 L946 324 L966 330 L946 336 L940 356 L934 336 L914 330 L934 324Z" fill="#fff6d6"/><path d="M955 320 L1100 215" stroke="#ffe2a8" stroke-width="4" opacity=".6" stroke-linecap="round"/></g>`;
  // shot A: she watches the sky
  shot(street() + layer(22, at(760,870,1.25, girlFront('lookup'))) + streetFront(), 'rise', 8);
  say('<p>A quiet December evening...</p>');
  // shot B: from behind
  after(6500, () => cut(() => { say(''); shot(street() + layer(22, `<g class="walkpath" style="--x0:760px;--y0:900px;--s0:1.3;--x1:750px;--y1:730px;--s1:.55;--wt:8s">${girlBack()}</g>`) + streetFront(), 'follow', 8); }));
  // shot C: side angle
  after(14000, () => cut(() => { shot(street() + layer(22, `<g class="walkpath" style="--x0:650px;--y0:850px;--s0:1.1;--x1:930px;--y1:850px;--s1:1.1;--wt:8s">${girlSide()}</g>`) + streetFront(), 'push', 9); }));
  // shot D: the star
  after(21500, () => cut(() => {
    shot(street() + layer(22, at(800,875,1.3, girlFront('lookup')) + star) + streetFront(), 'push', 14);
    after(2800, () => world.querySelector('.girl').classList.add('smile'));
    after(4200, () => { world.querySelector('.girl').classList.add('reach'); chime(); });
    after(5500, () => { say('<p>“Somewhere in this beautiful universe, a special day is waiting...”</p>'); buttons([['Continue', () => go(2)]]); });
  }));
  buttons([['Next scene', () => go(2)]]);
},
function journey() {
  mode = { snow: 1, magic: 1, fire: 0 };
  const star = `<g class="float">${glow(850,380,90)}<path d="M850 355 L856 374 L876 380 L856 386 L850 406 L844 386 L824 380 L844 374Z" fill="#fff6d6"/></g>`;
  shot(forest() + layer(20, star + `<g class="walkpath" style="--x0:720px;--y0:920px;--s0:1.15;--x1:795px;--y1:668px;--s1:.28;--wt:18s">${girlBack()}</g>`) + forestFront(), 'follow', 18);
  say('<p>She followed the little star, deep into the winter forest...</p>');
  after(8000, () => say('<p>where the lake held the moon, and the lights remembered her name.</p>'));
  after(12000, () => buttons([['Open the castle doors', () => go(3)]]));
},
function reveal() {
  mode = { snow: 1, magic: 1, fire: 0 };
  shot(forest(1.05) + layer(20, at(800,895,.62, girlBack())) + forestFront(), 'zoomin', 7);
  world.querySelector('.girl').classList.remove('walking');
  say('<p>And the doors began to open...</p>');
  after(200, () => world.querySelector('.door').parentNode.classList.add('open'));
  after(1200, () => chime([523,659,784,1047], .2));
  after(6000, () => cut(() => {
    mode = { snow: 0, magic: 1, fire: 1 };
    shot(hall() + layer(24, at(840,915,1.2, girlFront(''))), 'push', 12);
    say('');
    after(1200, () => world.querySelector('.girl').classList.add('smile'));
    after(1500, () => { say('<h1>HAPPY BIRTHDAY PRACHI!</h1><h2>25 DECEMBER</h2>'); chime(); buttons([['Reveal Your Surprise', () => go(4)]]); });
  }));
},
function room() {
  mode = { snow: 0, magic: 1, fire: 0 };
  shot(hall() + layer(20, at(800,935,.82, girlFront('smile'))), 'push', 30);
  say('<p>Your birthday room, Prachi. Touch everything.</p>');
  ui.innerHTML = `<div class="room">
  <button class="item" id="gift" type="button"><svg viewBox="0 0 100 100"><g class="glow">${glow(50,40,60)}</g><rect x="18" y="48" width="64" height="44" rx="4" fill="#9d86d4"/><rect x="44" y="48" width="12" height="44" fill="#ffd58a"/><g class="lid"><rect x="13" y="36" width="74" height="15" rx="4" fill="#b9a6e8"/><rect x="44" y="36" width="12" height="15" fill="#ffd58a"/><path d="M50 36 q-28 -28 -24 -2 M50 36 q28 -28 24 -2" fill="none" stroke="#ffd58a" stroke-width="5"/></g></svg><span>Open the gift</span></button>
  <div class="item"><svg viewBox="0 0 100 100" id="cake"><ellipse cx="50" cy="92" rx="46" ry="6" fill="#fff"/><rect x="12" y="62" width="76" height="29" rx="5" fill="#f4bfd6"/><rect x="22" y="44" width="56" height="20" rx="4" fill="#fff3fa"/><path d="M12 68 q9 12 19 0 q9 12 19 0 q9 12 19 0 q9 12 19 0" fill="none" stroke="#fff" stroke-width="4"/>
    ${[16,33,50,67,84].map((x,i)=>{const y=i>0&&i<4?44:62;return `<g class="candle" tabindex="0" role="button" aria-label="Candle ${i+1}"><rect x="${x-7}" y="${y-44}" width="14" height="44" fill="transparent"/><rect x="${x-2.5}" y="${y-18}" width="5" height="18" fill="#b9a6e8"/><g class="flame">${glow(x,y-26,13)}<path d="M${x} ${y-35} q7 9 0 15 q-7 -6 0 -15" fill="#ffd58a"/></g><circle class="smoke" cx="${x}" cy="${y-24}" r="4" fill="#dcdcf0"/></g>`}).join('')}</svg><span id="cakeLabel">Tap each candle</span></div>
  <button class="item" id="album" type="button"><svg viewBox="0 0 100 100"><rect x="14" y="18" width="58" height="68" rx="4" fill="#e9c27c" transform="rotate(-9 43 52)"/><rect x="28" y="16" width="60" height="72" rx="4" fill="#fff"/><rect x="34" y="22" width="48" height="50" fill="url(#sky)"/><circle cx="68" cy="34" r="6" fill="#fdf8ea"/><path d="M34 72 L52 50 L64 64 L70 58 L82 72Z" fill="#dfe4ff"/></svg><span>Photo album</span></button>
  <button class="item" id="mail" type="button"><svg viewBox="0 0 100 100"><rect x="8" y="30" width="84" height="54" rx="4" fill="#f6e9dc"/><path d="M8 84 L50 54 L92 84" fill="none" stroke="#c9a98c" stroke-width="2"/><path class="flap" d="M8 30 L50 62 L92 30Z" fill="#ead6c4" stroke="#c9a98c" stroke-width="2"/><circle cx="50" cy="60" r="8" fill="#c1557a"/></svg><span>Sealed letter</span></button>
  <button class="item" id="star" type="button"><svg viewBox="0 0 100 100"><g class="tw">${glow(50,52,50)}</g><path d="M50 12 L60 40 L90 41 L66 59 L75 88 L50 70 L25 88 L34 59 L10 41 L40 40Z" fill="#ffe7a8" stroke="#fff" stroke-width="2"/></svg><span>Secret star</span></button></div>`;
  $('#gift').onclick = e => { const g = e.currentTarget, o = g.classList.toggle('opened'); if (o) { chime(); const r = g.getBoundingClientRect(); burst(r.left + r.width/2, r.top + 30, 110, 5); say('<p>Inside: one whole year of good luck, little joys and brave new beginnings. It is all yours.</p>'); } else { tone(300,.3); say(''); } };
  const candles = [...ui.querySelectorAll('.candle')];
  candles.forEach(c => { const out = () => { if (c.classList.contains('out')) return; c.classList.add('out'); tone(220, .25, .12, 'triangle'); const left = candles.filter(k => !k.classList.contains('out')).length;
      $('#cakeLabel').textContent = left ? `${left} still glowing` : 'Wish made!';
      if (!left) { chime([523,659,784,1047,1319], .12); say('<p>Make a wish, Prachi. The stars are listening.</p>'); for (let i = 0; i < 4; i++) after(i * 300, () => burst(W * Math.random(), H * .25, 80)); relight(); } };
    c.onclick = out; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); out(); } }; });
  function relight() { buttons([['Light the candles again', () => { candles.forEach(c => c.classList.remove('out')); $('#cakeLabel').textContent = 'Tap each candle'; say(''); roomButtons(); }], ['Read your letter', () => go(5)]]); }
  const roomButtons = () => buttons([['Continue to your letter', () => go(5)]]);
  roomButtons();
  $('#album').onclick = () => { chime([880,1175]); gallery(); };
  $('#mail').onclick = e => { e.currentTarget.classList.add('opened'); chime([392,523,659]); after(900, () => open(`<div class="paper">${LETTER}</div>`)); };
  $('#star').onclick = () => { chime([1047,1319,1568,2093]); open(`<div class="paper"><p>A secret, just for you:</p><p>You were born on a day when the whole world lights up. That feels about right. On the days you forget how much you matter, look for the brightest light and remember that someone made a whole little film to remind you.</p></div>`); };
},
function letter() {
  mode = { snow: 0, magic: 1, fire: 0 };
  const lift = innerWidth < 700 ? -270 : 0; // portrait: raise her above the letter
  shot(layer(4, `<rect x="-100" y="-100" width="1800" height="1100" fill="url(#wall)"/>${windowView(330,100,460,600)}<g id="winsnow">${many(45,()=>`<circle class="float" style="animation-delay:-${rnd(6).toFixed(1)}s" cx="${rnd(770,350)|0}" cy="${rnd(650,200)|0}" r="${rnd(4,2)|0}" fill="#fff" opacity=".85"/>`)}</g>`)
   + layer(12, `<path d="M-100 760 H1800 V1000 H-100Z" fill="#3b2650"/>${glow(890,520,330)}<g transform="translate(${lift ? 160 : 0} ${lift})"><path d="M300 700 h600 v36 h-600Z" fill="#6d4a80"/><path d="M330 736 h540 v80 h-540Z" fill="#4c315f"/>
     <g transform="translate(640 890) scale(1.25)"><g class="sit">${girlFront('smile')}</g></g>
     <path d="M520 760 Q650 720 780 770 Q800 830 760 850 H520 Q490 800 520 760Z" fill="#8a6fae"/><path d="M520 765 Q650 735 778 775" fill="none" stroke="#f4bfd6" stroke-width="7"/></g>`), lift ? 'push' : 'zoomin', 20);
  // seated: legs are tucked under the blanket
  world.querySelectorAll('.legA,.legB').forEach(l => l.style.display = 'none');
  ui.innerHTML = `<div class="paper letter">${LETTER}</div>`;
  buttons([['The final scene', () => go(6)]]);
},
function ending() {
  mode = { snow: 1, magic: 0, fire: 1 };
  shot(layer(4, sky()) + layer(9, hills(690,'#3b3574',110) + town(760,15,'#423a76',.55) + xmas(1100,770,.6) + glow(800,740,520))
   + layer(18, `<path d="M-100 900 Q300 800 640 760 Q820 730 1000 775 Q1300 850 1800 900 V1000 H-100Z" fill="url(#snow)"/>${at(800,866,.76, `<g id="ender">${girlBack()}</g>`)}`) + layer(26, pine(170,960,1.6) + pine(1450,950,1.4)), 'rise', 18);
  world.querySelector('.girl').classList.remove('walking');
  say('<p>One birthday.<br>One beautiful soul.<br>A million magical memories.</p>');
  after(5500, () => { const e = world.querySelector('#ender'); e.innerHTML = girlFront(''); });
  after(6500, () => world.querySelector('#ender .girl').classList.add('smile', 'wave'));
  after(9500, () => { say('<h1>HAPPY BIRTHDAY PRACHI</h1><h2>MERRY CHRISTMAS</h2><p>Made with love, just for you.<br>Bhagyashri</p>'); chime(); buttons([['Replay the movie', () => go(0)], ['Back to the birthday room', () => go(4)]]); });
}];

const LETTER = ['Dear Prachi,', 'Today is your day, and I hope it brings you a million reasons to smile.', 'May your dreams become reality, may your heart always stay happy, and may your life be filled with beautiful adventures.', 'You deserve all the happiness in this universe.', 'Keep smiling, keep shining and never stop being yourself.', 'Happy Birthday, Prachi!', 'With love ♡<br>Bhagyashri'].map((l, i) => `<p style="animation-delay:${i*.6}s">${l}</p>`).join('');

/* ---------- modal + photo gallery ---------- */
const modal = $('#modal'), body = $('#modalBody');
function open(html) { body.innerHTML = html; modal.hidden = false; $('#modalClose').focus(); }
function shut() { modal.hidden = true; body.innerHTML = ''; const m = $('#mail'); if (m) m.classList.remove('opened'); }
$('#modalClose').onclick = () => { tone(400,.2); shut(); };
addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
// To add the sixth photo: put it at photos/6.jpg and set its src below to 'photos/6.jpg'.
const album = [
  { src: 'photos/1.jpg', caption: 'That quiet, graceful look. You never have to try.' },
  { src: 'photos/2.jpg', caption: 'Soft days suit you. I wish you many more of them.' },
  { src: 'photos/3.jpg', caption: 'Little moments like this are the ones worth keeping.' },
  { src: 'photos/4.jpg', caption: 'Lost in your own world, and it looks lovely from here.' },
  { src: 'photos/5.jpg', caption: 'This smile. Please never let anything dim it.' },
  { src: '',             caption: 'Saved for the memory we have not made yet.' }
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

/* ---------- navigation ---------- */
function go(n) {
  timers.forEach(clearTimeout); timers = []; shut(); current = n;
  fade.classList.add('on');
  timers.push(setTimeout(() => {
    say(''); ui.innerHTML = ''; actions.innerHTML = ''; sparks = []; seed = 7 + n * 101;
    scenes[n](); fade.classList.remove('on');
    $('#btnSkip').hidden = n !== 0;
    document.querySelectorAll('#chapters button').forEach((b, i) => b.setAttribute('aria-current', i === n));
  }, 700));
}
['Opening','The girl','The journey','The reveal','Birthday room','The letter','Finale'].forEach((name, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.title = name; b.setAttribute('aria-label', `Scene ${i+1}: ${name}`); b.onclick = () => go(i); $('#chapters').appendChild(b);
});
$('#btnMusic').onclick = () => { userTouchedMusic = true; setMusic(!musicOn); };
$('#btnSkip').onclick = () => { if (!userTouchedMusic) setMusic(true); go(1); };
$('#btnReplay').onclick = () => go(0);
go(0);
