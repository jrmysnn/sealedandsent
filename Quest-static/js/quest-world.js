/* =====================================================================
   THE WALKABLE MAP
   Draws the realm, moves the couple (W A S D, arrow keys, tap to walk,
   on-screen pad on phones) and opens each place as a scroll.
   You don't need to edit this file: names and places live in config.js.
   ===================================================================== */
(() => {
  const C = window.WEDDING || {};
  const Q = C.quest || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(pointer: coarse)').matches;
  const params = new URLSearchParams(location.search);

  /* ---------- The world ---------- */
  const W = 2800, H = 1900;
  const START = { x: 1190, y: 1090 };
  const TALL = { chapel: 218, tavern: 170, board: 146, seer: 140, tower: 226, library: 114, vault: 150, oracle: 134, inn: 120, guild: 94 };
  const PLACES = [
    { id: 'tower', x: 1040, y: 880, def: 'The Clock Tower', hint: 'Countdown' },
    { id: 'chapel', x: 700, y: 600, def: 'The Wedding Chapel', hint: 'Ceremony' },
    { id: 'library', x: 360, y: 960, def: 'The Hall of Tales', hint: 'Our story' },
    { id: 'guild', x: 600, y: 1400, def: 'The Guild Hall', hint: 'Wedding party' },
    { id: 'board', x: 1380, y: 1290, def: 'The Quest Board', hint: 'RSVP' },
    { id: 'tavern', x: 1700, y: 900, def: 'The Feasting Tavern', hint: 'Reception' },
    { id: 'seer', x: 1990, y: 1320, def: "The Seer's Tent", hint: 'Find your seat' },
    { id: 'vault', x: 1480, y: 470, def: 'The Treasure Vault', hint: 'Registry' },
    { id: 'oracle', x: 2160, y: 560, def: 'The Oracle Well', hint: 'Questions' },
    { id: 'inn', x: 2330, y: 1560, def: 'The Harbor Inn', hint: 'Travel & stay' },
  ].filter((p) => {
    const name = Q.places?.[p.id];
    if (name === false) { $('#p-' + p.id)?.remove(); return false; }
    if (!$('#p-' + p.id)) return false; // section removed because it has no content
    p.name = name || p.def; return true;
  });

  // Seeded random, so the forests grow the same way every visit
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  // The sea: everything right of this coast line
  const coastX = (y) => 2520 + 70 * Math.sin(y / 170) + 30 * Math.sin(y / 61) - (y > 1150 ? (y - 1150) * 0.55 : 0);
  const inSea = (x, y) => x > coastX(y) + 10;
  // where the couple stands to enter a place (pulled back onto land for places by the shore)
  const doorOf = (p) => { let x = p.x - 10; const y = p.y + 95; while (inSea(x + 20, y) && x > 60) x -= 10; return { x, y }; };
  const ROAD = ['tower', 'chapel', 'library', 'guild', 'board', 'seer', 'inn'];

  const INK = '#3a2614';
  const near = (x, y, d) => PLACES.some((p) => Math.hypot(p.x - x, p.y - y) < d) || Math.hypot(START.x - x, START.y - y) < d;

  function roadPath() {
    // a winding road through every place, plus a branch north
    const pts = [START, ...PLACES.map((p) => ({ x: p.x, y: p.y + 16 }))];
    const order = [START, ...['tower', 'chapel', 'library', 'guild', 'board', 'seer', 'inn'].map((id) => PLACES.find((p) => p.id === id)).filter(Boolean).map((p) => ({ x: p.x, y: p.y + 16 }))];
    const branch = [START, ...['tavern', 'vault', 'oracle'].map((id) => PLACES.find((p) => p.id === id)).filter(Boolean).map((p) => ({ x: p.x, y: p.y + 16 }))];
    const curve = (arr) => arr.map((p, i) => {
      if (!i) return `M${p.x},${p.y}`;
      const a = arr[i - 1]; const mx = (a.x + p.x) / 2 + (i % 2 ? 60 : -60); const my = (a.y + p.y) / 2 + (i % 2 ? -40 : 40);
      return `Q${mx},${my} ${p.x},${p.y}`;
    }).join(' ');
    return [curve(order), curve(branch), pts.length];
  }

  const art = {
    mountain(x, y, s, snow) {
      const w = 120 * s, h = 110 * s;
      return `<g transform="translate(${x},${y})"><path d="M${-w / 2},0 L${-w * 0.08},${-h} L${w * 0.08},${-h * 0.86} L${w / 2},0 Z" fill="#c9b38a" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M${-w * 0.08},${-h} L${w * 0.02},${-h * 0.3} L${w / 2},0 L${w * 0.08},${-h * 0.86}Z" fill="#a88c62" opacity=".75"/>
        ${snow ? `<path d="M${-w * 0.08},${-h} L${-w * 0.2},${-h * 0.72} L${-w * 0.1},${-h * 0.78} L${-w * 0.02},${-h * 0.68} L${w * 0.06},${-h * 0.8} L${w * 0.08},${-h * 0.86}Z" fill="#f6efdf" stroke="${INK}" stroke-width="1.4"/>` : ''}
        ${[0.3, 0.5, 0.7].map((k) => `<path d="M${w * (k * 0.5 - 0.05)},${-h * (1 - k) * 0.9} l${w * 0.08},${h * 0.1}" stroke="${INK}" stroke-width="1.2" opacity=".55"/>`).join('')}</g>`;
    },
    pine(x, y, s) {
      return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-46 L-15,-14 L-8,-14 L-19,6 L19,6 L8,-14 L15,-14Z" fill="#4f6b3a" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M0,-46 L15,-14 L8,-14 L19,6 L3,6Z" fill="#3d5a2c"/><path d="M0,6 v8" stroke="${INK}" stroke-width="2.5"/></g>`;
    },
    oak(x, y, s) {
      return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,4 v10" stroke="${INK}" stroke-width="3"/><path d="M-18,0 c-10,-4 -8,-22 4,-22 c0,-14 22,-16 26,-4 c14,-2 16,20 2,24 c-6,6 -26,6 -32,2z" fill="#6d8a46" stroke="${INK}" stroke-width="1.8"/><circle cx="7" cy="-12" r="6" fill="#86a35a" opacity=".8"/></g>`;
    },
    wave(x, y, s) { return `<path class="wave" d="M${x},${y} q${10 * s},${-8 * s} ${20 * s},0 t${20 * s},0" fill="none" stroke="#2f5d74" stroke-width="2" stroke-linecap="round" opacity=".55"/>`; },
    hill(x, y, s) { return `<path d="M${x - 60 * s},${y} q${60 * s},${-55 * s} ${120 * s},0" fill="#b8b37a" stroke="${INK}" stroke-width="1.8" opacity=".85"/>`; },
  };

  // Buildings: drawn around (0,0) = the door step
  const building = {
    chapel: () => `<path d="M-50,0 v-62 l50,-34 l50,34 v62z" fill="#efe2c4" stroke="${INK}" stroke-width="3"/><path d="M-56,-60 l56,-40 l56,40" fill="none" stroke="#8e2a1e" stroke-width="9" stroke-linejoin="round"/>
      <path d="M-14,-96 v-58 h28 v58" fill="#efe2c4" stroke="${INK}" stroke-width="3"/><path d="M-20,-152 l20,-34 l20,34z" fill="#8e2a1e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M0,-200 v-18 M-7,-210 h14" stroke="#c9952f" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-124" r="9" fill="#c9952f" stroke="${INK}" stroke-width="2"/>
      <path d="M-14,0 v-30 a14,14 0 0 1 28,0 v30" fill="#5a3a20" stroke="${INK}" stroke-width="2.5"/><path d="M-38,-24 v-18 a7,7 0 0 1 14,0 v18z M24,-24 v-18 a7,7 0 0 1 14,0 v18z" fill="#6aa0b8" stroke="${INK}" stroke-width="2"/>`,
    tavern: () => `<path d="M-66,0 v-58 h132 v58z" fill="#e8d4a8" stroke="${INK}" stroke-width="3"/><path d="M-76,-56 l22,-46 h108 l22,46z" fill="#8a5a32" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      ${[-40, -10, 20].map((x) => `<path d="M${x},-56 v-6" stroke="${INK}" stroke-width="1.5"/>`).join('')}<rect x="32" y="-126" width="14" height="34" fill="#8a7d6a" stroke="${INK}" stroke-width="2.5"/>
      <path class="smoke" d="M39,-132 c-8,-10 8,-16 0,-28 c-8,-10 6,-18 2,-28" fill="none" stroke="#7a6a58" stroke-width="5" stroke-linecap="round" opacity=".45"/>
      <path d="M-56,-46 v-1 M-58,-40 h40 v22 h-40z M18,-40 h40 v22 h-40z" fill="#f2c25a" stroke="${INK}" stroke-width="2.5"/><path d="M-12,0 v-36 h24 v36" fill="#5a3a20" stroke="${INK}" stroke-width="2.5"/>
      <path d="M-66,-74 h-26 M-82,-74 v10" stroke="${INK}" stroke-width="2.5"/><rect x="-96" y="-66" width="28" height="22" rx="3" fill="#c9952f" stroke="${INK}" stroke-width="2"/><path d="M-88,-60 h10 v11 h-10z M-78,-57 h4 v6 h-4" fill="none" stroke="${INK}" stroke-width="1.6"/>`,
    board: () => `<path d="M-46,0 v-90 M46,0 v-90" stroke="#5a3a20" stroke-width="9" stroke-linecap="round"/><rect x="-60" y="-118" width="120" height="74" rx="4" fill="#9a6a3c" stroke="${INK}" stroke-width="3"/>
      <path d="M-66,-120 l66,-26 l66,26" fill="#7a4a26" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <g transform="rotate(-5 -28 -82)"><rect x="-48" y="-108" width="38" height="48" fill="#f3e6c6" stroke="${INK}" stroke-width="1.8"/><path d="M-42,-96 h26 M-42,-88 h22 M-42,-80 h26 M-42,-72 h16" stroke="${INK}" stroke-width="1.4"/></g>
      <g transform="rotate(4 26 -84)"><rect x="6" y="-110" width="42" height="52" fill="#fbf2dc" stroke="${INK}" stroke-width="1.8"/><path d="M27,-98 l3,6 7,1 -5,5 1,7 -6,-3 -6,3 1,-7 -5,-5 7,-1z" fill="#8e2a1e"/><path d="M14,-72 h26 M14,-66 h20" stroke="${INK}" stroke-width="1.4"/></g>
      <circle cx="-29" cy="-106" r="3" fill="#8e2a1e"/><circle cx="27" cy="-108" r="3" fill="#8e2a1e"/>`,
    seer: () => `<path d="M-64,0 l64,-118 l64,118z" fill="#6b3a7a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0,-118 l-18,118 M0,-118 l20,118" stroke="#c9952f" stroke-width="3"/>
      <path d="M-24,0 l24,-56 l24,56z" fill="#2a1730" stroke="${INK}" stroke-width="2.5"/><circle cx="0" cy="-14" r="9" fill="#9fd6e8" stroke="${INK}" stroke-width="2"/><circle class="orb" cx="0" cy="-14" r="15" fill="#9fd6e8" opacity=".35"/>
      <path d="M0,-118 v-22" stroke="${INK}" stroke-width="3"/><path class="flag" d="M0,-140 h24 l-6,7 l6,7 h-24z" fill="#c9952f" stroke="${INK}" stroke-width="2"/>
      ${[-40, -20, 20, 40].map((x, i) => `<path d="M${x},${-118 + Math.abs(x) * 1.84 - 30} l4,-6 4,6 -4,6z" fill="#f2c25a" opacity=".9" transform="translate(${-4 + i},${0})"/>`).join('')}`,
    tower: () => `<path d="M-34,0 v-150 h68 v150z" fill="#d9c7a0" stroke="${INK}" stroke-width="3"/><path d="M-42,-150 l42,-60 l42,60z" fill="#2f5d74" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      ${[-140, -110, -80, -50, -20].map((y) => `<path d="M-34,${y} h68" stroke="${INK}" stroke-width="1" opacity=".35"/>`).join('')}<circle cx="0" cy="-112" r="22" fill="#fbf2dc" stroke="${INK}" stroke-width="3"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<path d="M0,-131 v4" stroke="${INK}" stroke-width="2" transform="rotate(${i * 30} 0 -112)"/>`).join('')}
      <path class="hand-h" d="M0,-112 v-12" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path class="hand-m" d="M0,-112 v-17" stroke="#8e2a1e" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-12,0 v-30 a12,12 0 0 1 24,0 v30" fill="#5a3a20" stroke="${INK}" stroke-width="2.5"/><path d="M0,-210 v-16" stroke="${INK}" stroke-width="3"/><path class="flag" d="M0,-226 h22 l-5,6 l5,6 h-22z" fill="#8e2a1e" stroke="${INK}" stroke-width="2"/>`,
    library: () => `<path d="M-70,0 v-70 h140 v70z" fill="#eadbb8" stroke="${INK}" stroke-width="3"/><path d="M-80,-70 l80,-44 l80,44z" fill="#a37b45" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      ${[-52, -26, 26, 52].map((x) => `<rect x="${x - 6}" y="-64" width="12" height="64" fill="#f6eedb" stroke="${INK}" stroke-width="2"/>`).join('')}<path d="M-14,0 v-40 h28 v40" fill="#5a3a20" stroke="${INK}" stroke-width="2.5"/>
      <g transform="translate(0,-88)"><path d="M-16,0 q8,-6 16,0 q8,-6 16,0 v14 q-8,-6 -16,0 q-8,-6 -16,0z" fill="#fbf2dc" stroke="${INK}" stroke-width="2"/><path d="M0,0 v14" stroke="${INK}" stroke-width="1.5"/></g>`,
    vault: () => `<path d="M-80,0 q0,-110 80,-110 q80,0 80,110z" fill="#8a7d6a" stroke="${INK}" stroke-width="3"/><path d="M-34,0 v-38 a34,34 0 0 1 68,0 v38z" fill="#1d1712" stroke="${INK}" stroke-width="3"/>
      <g class="glint"><path d="M-22,0 l6,-16 h32 l6,16z" fill="#c9952f" stroke="${INK}" stroke-width="2"/><circle cx="-8" cy="-20" r="6" fill="#f2c25a" stroke="${INK}" stroke-width="1.5"/><circle cx="8" cy="-22" r="5" fill="#f2c25a" stroke="${INK}" stroke-width="1.5"/><circle cx="1" cy="-28" r="4" fill="#ffe08a"/></g>
      ${[[-56, -40], [-40, -78], [40, -78], [56, -40], [0, -96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#6d6152" stroke="${INK}" stroke-width="1.2"/>`).join('')}
      <path d="M-30,-106 c-16,-28 -40,-24 -52,-40 c16,4 30,-4 40,6 c-4,-14 6,-26 18,-30 c-4,12 8,24 2,40 c10,-10 26,-8 32,-2 c-14,0 -22,10 -26,24" fill="#4a5a3a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="-56" cy="-138" r="2.5" fill="#f2c25a"/>`,
    oracle: () => `<ellipse cx="0" cy="-8" rx="56" ry="20" fill="#8a7d6a" stroke="${INK}" stroke-width="3"/><path d="M-56,-8 v-26 a56,20 0 0 1 112,0 v26" fill="#a3947c" stroke="${INK}" stroke-width="3"/><ellipse cx="0" cy="-34" rx="46" ry="14" fill="#4d8fb0" stroke="${INK}" stroke-width="2.5"/>
      <ellipse class="ripple" cx="0" cy="-34" rx="20" ry="6" fill="none" stroke="#cfeefa" stroke-width="2"/><path d="M-44,-34 v-70 M44,-34 v-70" stroke="#5a3a20" stroke-width="6"/><path d="M-56,-100 l56,-34 l56,34z" fill="#2f5a2a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M0,-100 v30" stroke="${INK}" stroke-width="2"/><path d="M-8,-70 h16 v12 h-16z" fill="#6b5a44" stroke="${INK}" stroke-width="2"/><g class="sparks">${[[-30, -60], [26, -66], [0, -86]].map(([x, y]) => `<path d="M${x},${y} l2,-6 2,6 6,2 -6,2 -2,6 -2,-6 -6,-2z" fill="#ffe08a"/>`).join('')}</g>`,
    inn: () => `<path d="M-70,0 v-64 h140 v64z" fill="#efe2c4" stroke="${INK}" stroke-width="3"/><path d="M-78,-62 l16,-46 h124 l16,46z" fill="#2f5d74" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      ${[-46, -16, 14, 44].map((x) => `<rect x="${x - 9}" y="-50" width="18" height="20" fill="#f2c25a" stroke="${INK}" stroke-width="2"/>`).join('')}<path d="M-12,0 v-26 h24 v26" fill="#5a3a20" stroke="${INK}" stroke-width="2.5"/>
      <path d="M-26,-108 v-10 h16 v10 M18,-108 v-14 h12 v14" fill="#8a7d6a" stroke="${INK}" stroke-width="2"/><path d="M84,0 h80 M90,0 v14 M120,0 v14 M150,0 v14" stroke="#5a3a20" stroke-width="5"/>`,
    guild: () => `<path d="M-74,0 v-80 h148 v80z" fill="#d9c7a0" stroke="${INK}" stroke-width="3"/>${[-74, -48, -22, 4, 30, 56].map((x) => `<rect x="${x}" y="-94" width="18" height="16" fill="#d9c7a0" stroke="${INK}" stroke-width="2.4"/>`).join('')}
      <path d="M-18,0 v-44 a18,18 0 0 1 36,0 v44" fill="#5a3a20" stroke="${INK}" stroke-width="2.5"/><path d="M-50,-28 v-26 M50,-28 v-26" stroke="${INK}" stroke-width="2"/>
      <path class="flag" d="M-52,-62 h-0 v40 l-14,-8 l-14,8 v-40z" fill="#8e2a1e" stroke="${INK}" stroke-width="2" transform="translate(16,0)"/><path class="flag" d="M66,-62 v40 l-14,-8 l-14,8 v-40z" fill="#2f5a2a" stroke="${INK}" stroke-width="2"/>
      <g transform="translate(0,-70)"><path d="M-12,-12 l24,24 M12,-12 l-24,24" stroke="#c9952f" stroke-width="5" stroke-linecap="round"/><circle r="7" fill="#8e2a1e" stroke="${INK}" stroke-width="2"/></g>`,
  };

  function drawWorld() {
    seed = 7;
    const o = [];
    o.push(`<svg class="map" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">`);
    o.push(`<defs><radialGradient id="pg" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#f1e3c0"/><stop offset=".7" stop-color="#e5cf9f"/><stop offset="1" stop-color="#c9a66c"/></radialGradient>
      <linearGradient id="sea" x1="0" x2="1"><stop offset="0" stop-color="#8fb7c2"/><stop offset="1" stop-color="#4f7f93"/></linearGradient>
      <filter id="rough"><feTurbulence baseFrequency=".035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter></defs>`);
    o.push(`<rect width="${W}" height="${H}" fill="url(#pg)"/>`);
    // stains and blotches for an aged-paper look
    for (let i = 0; i < 26; i++) o.push(`<circle cx="${rnd() * W}" cy="${rnd() * H}" r="${40 + rnd() * 160}" fill="#a77d43" opacity="${0.025 + rnd() * 0.04}"/>`);
    // sea
    let sea = `M${W},0 L${coastX(0)},0`;
    for (let y = 0; y <= H; y += 20) sea += ` L${coastX(y)},${y}`;
    sea += ` L${W},${H}Z`;
    o.push(`<path d="${sea}" fill="url(#sea)" stroke="${INK}" stroke-width="3" filter="url(#rough)"/>`);
    let shore = ''; for (let y = 0; y <= H; y += 20) shore += `${y ? 'L' : 'M'}${coastX(y) - 14},${y} `;
    o.push(`<path d="${shore}" fill="none" stroke="#2f5d74" stroke-width="1.5" opacity=".45" stroke-dasharray="6 8"/>`);
    for (let i = 0; i < 70; i++) { const y = rnd() * H; const x = coastX(y) + 40 + rnd() * (W - coastX(y)); if (x < W - 30) o.push(art.wave(x, y, 0.8 + rnd() * 0.6)); }
    // sea serpent and ship
    o.push(`<g transform="translate(2620,820)"><path class="serpent" d="M-60,0 c10,-40 30,-40 40,0 c10,-40 30,-40 40,0 c10,-50 40,-50 44,-14 l14,-4 -10,12" fill="none" stroke="#2f5a4a" stroke-width="11" stroke-linecap="round"/><path d="M-60,0 c10,-40 30,-40 40,0 c10,-40 30,-40 40,0" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/></g>`);
    o.push(`<g class="ship" transform="translate(2560,1380)"><path d="M-46,0 h92 l-14,22 h-64z" fill="#7a4a26" stroke="${INK}" stroke-width="3"/><path d="M0,0 v-80" stroke="${INK}" stroke-width="3"/><path d="M2,-76 q34,24 0,64z" fill="#f3e6c6" stroke="${INK}" stroke-width="2.5"/><path d="M-2,-70 q-28,20 0,52z" fill="#efe2c4" stroke="${INK}" stroke-width="2.5"/><path d="M0,-80 h18 l-4,5 4,5 h-18" fill="#8e2a1e"/></g>`);
    // river from the northern mountains to the sea
    const river = 'M820,300 C860,420 980,430 1010,560 S900,760 1000,820 S1240,760 1300,900 S1220,1100 1500,1080 S1820,1060 1900,1140 S2160,1220 2300,1180 S2420,1120 2560,1110';
    o.push(`<path d="${river}" fill="none" stroke="#4f7f93" stroke-width="22" stroke-linecap="round" opacity=".85"/><path d="${river}" fill="none" stroke="#8fb7c2" stroke-width="10" stroke-linecap="round"/><path d="${river}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="14 18" opacity=".35"/>`);
    // lake near the oracle
    o.push(`<ellipse cx="2300" cy="380" rx="120" ry="58" fill="#8fb7c2" stroke="${INK}" stroke-width="2.5" filter="url(#rough)"/>`);
    // mountains along the north
    const mts = [];
    for (let x = 120; x < 2350; x += 70 + rnd() * 40) { const y = 230 + rnd() * 90 + (x > 1200 && x < 1800 ? 30 : 0); if (!near(x, y, 170)) mts.push([x, y, 0.7 + rnd() * 0.7]); }
    for (let x = 60; x < 600; x += 80) { const y = 420 + rnd() * 160; if (!near(x, y, 170)) mts.push([x, y, 0.5 + rnd() * 0.5]); }
    mts.sort((a, b) => a[1] - b[1]).forEach(([x, y, s]) => o.push(art.mountain(x, y, s, s > 1)));
    // a sleeping dragon on the mountain ridge (just ink)
    o.push(`<g transform="translate(1900,190) scale(1.15)" opacity=".9"><path d="M-120,30 c30,-50 70,-30 90,-10 c20,-40 60,-50 80,-20 c20,-30 60,-10 70,20 c-20,-10 -40,-6 -60,6 c-40,-10 -80,0 -100,10 c-30,-10 -60,-12 -80,-6z" fill="#7a3324" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M-30,-10 l-30,-60 l50,34 M40,-30 l10,-70 l30,64" fill="#8e2a1e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M120,20 c16,-6 30,0 38,10 l-14,4" fill="#7a3324" stroke="${INK}" stroke-width="2.5"/><circle cx="146" cy="22" r="2.6" fill="#ffe08a"/>
      <path d="M-120,30 c-30,10 -50,0 -64,-14 c4,14 -6,26 -14,30" fill="none" stroke="#7a3324" stroke-width="7" stroke-linecap="round"/></g>`);
    // roads
    const [r1, r2] = roadPath();
    [r1, r2].forEach((d) => o.push(`<path d="${d}" fill="none" stroke="#b08a55" stroke-width="20" stroke-linecap="round" opacity=".5"/><path d="${d}" fill="none" stroke="#7a5a30" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`));
    // bridges where the roads cross the river (approximate spots)
    [[1260, 905], [1880, 1132], [1000, 800]].forEach(([x, y]) => o.push(`<g transform="translate(${x},${y})"><rect x="-26" y="-16" width="52" height="32" rx="4" fill="#a37b45" stroke="${INK}" stroke-width="2.5"/>${[-18, -6, 6, 18].map((v) => `<path d="M${v},-16 v32" stroke="${INK}" stroke-width="1.2"/>`).join('')}</g>`));
    // forests, hills and fields
    const flora = [];
    const forest = (cx, cy, r, n, kind) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r; const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.7; if (!near(x, y, 120) && !inSea(x + 40, y) && x > 40 && y > 360 && y < H - 40) flora.push([y, kind === 'pine' || (kind === 'mix' && rnd() < 0.5) ? art.pine(x, y, 0.8 + rnd() * 0.5) : art.oak(x, y, 0.8 + rnd() * 0.5)]); } };
    forest(250, 700, 190, 42, 'pine'); forest(2080, 830, 220, 50, 'mix'); forest(1900, 480, 170, 34, 'pine'); forest(900, 1620, 260, 46, 'oak'); forest(250, 1650, 200, 34, 'mix'); forest(1640, 1620, 200, 30, 'oak'); forest(1250, 640, 110, 14, 'oak'); forest(2400, 980, 120, 16, 'pine');
    for (let i = 0; i < 18; i++) { const x = 200 + rnd() * 2100, y = 700 + rnd() * 1100; if (!near(x, y, 150) && !inSea(x + 80, y)) flora.push([y, art.hill(x, y, 0.6 + rnd() * 0.6)]); }
    flora.sort((a, b) => a[0] - b[0]).forEach((f) => o.push(f[1]));
    // tiny houses (a village by the board)
    [[1520, 1390], [1580, 1350], [1250, 1420], [1170, 1360]].forEach(([x, y]) => o.push(`<g transform="translate(${x},${y})"><path d="M-14,0 v-16 h28 v16z" fill="#efe2c4" stroke="${INK}" stroke-width="2"/><path d="M-18,-15 l18,-14 l18,14z" fill="#8e2a1e" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>`));
    // start signpost
    o.push(`<g transform="translate(${START.x - 70},${START.y + 10})"><path d="M0,0 v-60" stroke="#5a3a20" stroke-width="6"/><path d="M-4,-58 h56 l10,9 -10,9 h-56z" fill="#c9a66c" stroke="${INK}" stroke-width="2.4"/><text x="24" y="-44" font-family="Cinzel" font-weight="700" font-size="12" fill="${INK}" text-anchor="middle">START</text></g>`);
    // compass rose
    o.push(`<g transform="translate(2460,330)" class="compass"><circle r="70" fill="none" stroke="${INK}" stroke-width="2"/><circle r="58" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="3 5"/>
      ${[0, 90, 180, 270].map((a) => `<path d="M0,-80 L12,0 L0,12 L-12,0Z" fill="${a ? '#efe2c4' : '#8e2a1e'}" stroke="${INK}" stroke-width="2" transform="rotate(${a})"/>`).join('')}
      ${[45, 135, 225, 315].map((a) => `<path d="M0,-48 L7,0 L-7,0Z" fill="#c9952f" stroke="${INK}" stroke-width="1.5" transform="rotate(${a})"/>`).join('')}<text y="-90" text-anchor="middle" font-family="Cinzel" font-weight="900" font-size="22" fill="${INK}">N</text></g>`);
    // title cartouche
    o.push(`<g transform="translate(560,140)"><path d="M-330,-60 h660 q-20,60 0,120 h-660 q20,-60 0,-120z" fill="#f6ead0" stroke="${INK}" stroke-width="3"/><path d="M-312,-48 h624 q-14,48 0,96 h-624 q14,-48 0,-96z" fill="none" stroke="#c9952f" stroke-width="2"/>
      <text y="-8" text-anchor="middle" font-family="Cinzel Decorative" font-weight="700" font-size="34" fill="#5a1f14">${esc(Q.realm || `The Realm of ${C.couple?.first || ''} & ${C.couple?.second || ''}`)}</text>
      <text y="30" text-anchor="middle" font-family="IM Fell English" font-style="italic" font-size="22" fill="${INK}">${esc(C.dateText || '')}</text></g>`);
    o.push(`<text x="2620" y="1040" font-family="IM Fell English" font-style="italic" font-size="30" fill="#1f3f50" opacity=".7" transform="rotate(-80 2620 1040)">The Sapphire Sea</text>`);
    o.push(`<text x="1700" y="300" font-family="IM Fell English" font-style="italic" font-size="26" fill="${INK}" opacity=".6">Here sleeps a dragon</text>`);
    o.push(`<text x="140" y="1840" font-family="IM Fell English" font-style="italic" font-size="22" fill="${INK}" opacity=".55">Whispering Woods</text>`);
    // frame
    o.push(`<rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="${INK}" stroke-width="6"/><rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="#c9952f" stroke-width="2.5"/>`);
    o.push(`</svg>`);
    return o.join('');
  }

  /* ---------- Build the page ---------- */
  const world = $('#world'), vp = $('#viewport');
  world.style.width = W + 'px'; world.style.height = H + 'px';
  world.innerHTML = drawWorld();
  const layer = document.createElement('div'); layer.className = 'places'; world.append(layer);
  PLACES.forEach((p) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'place-pin'; b.dataset.id = p.id;
    b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; b.style.zIndex = Math.round(p.y);
    b.setAttribute('aria-label', `${p.name}: ${p.hint}`);
    b.innerHTML = `<svg viewBox="-110 -240 220 260" width="220" height="260" aria-hidden="true"><ellipse cx="0" cy="4" rx="80" ry="14" fill="#3a2614" opacity=".18"/>${building[p.id]()}</svg>
      <span class="marker" aria-hidden="true" style="top:${240 - TALL[p.id] - 58}px">!</span><span class="label"><b>${esc(p.name)}</b><small>${esc(p.hint)}</small></span>`;
    layer.append(b);
    p.el = b;
    const t = $(`[data-place-title="${p.id}"]`); if (t) t.textContent = p.name;
  });
  // venue blocks inside the scrolls
  $$('[data-venue]').forEach((box) => {
    const v = C.venue?.[box.dataset.venue]; if (!v) return box.remove();
    box.innerHTML = `<p class="v-name">${esc(v.name)}</p><p class="v-time">${esc(v.time || '')}</p><p class="v-addr">${esc(v.address || '')}</p>${v.mapUrl ? `<a class="btn ghost" href="${esc(v.mapUrl)}" target="_blank" rel="noopener">Show the way ↗</a>` : ''}`;
  });
  $$('dialog.place').forEach((d) => {
    const a = $('.place-art', d); if (a) a.style.backgroundImage = `url(assets/art/${d.dataset.art}.jpg)`;
    const x = document.createElement('button'); x.type = 'button'; x.className = 'close'; x.setAttribute('aria-label', 'Close'); x.textContent = '✕';
    x.addEventListener('click', () => d.close()); d.prepend(x);
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { opened = null; visit(d.id.slice(2)); });
  });

  // The couple
  const hero = document.createElement('div'); hero.className = 'party-walk';
  hero.innerHTML = '<span class="shadow"></span><span class="sprite groom"></span><span class="sprite bride"></span>';
  world.append(hero);
  const groom = $('.groom', hero), bride = $('.bride', hero);
  const bubble = document.createElement('button'); bubble.type = 'button'; bubble.className = 'enter-bubble'; bubble.hidden = true; world.append(bubble);

  /* ---------- State ---------- */
  const pos = { x: START.x, y: START.y };
  const trail = [];
  let face = 1, frame = 0, frameT = 0, moving = false;
  let target = null, pendingOpen = null, opened = null, nearP = null;
  const keys = new Set();
  let scale = 1, cam = { x: 0, y: 0 }, panOff = { x: 0, y: 0 };
  let saved = []; try { saved = JSON.parse(localStorage.getItem('quest-visited') || '[]'); } catch (e) { saved = []; }
  const visited = new Set(saved.filter((id) => PLACES.some((p) => p.id === id)));

  function fit() {
    const m = Math.min(innerWidth, innerHeight);
    scale = Math.max(0.5, Math.min(1, m / 860));
    world.style.setProperty('--s', scale);
  }
  addEventListener('resize', fit); fit();

  /* ---------- Quest log ---------- */
  const list = $('#log-list');
  function renderLog() {
    list.innerHTML = '';
    PLACES.forEach((p) => {
      const li = document.createElement('li');
      li.innerHTML = `<button type="button" class="${visited.has(p.id) ? 'done' : ''}"><span class="tick" aria-hidden="true">${visited.has(p.id) ? '✦' : '◇'}</span><span><b>${esc(p.name)}</b><small>${esc(p.hint)}</small></span></button>`;
      $('button', li).addEventListener('click', () => { toggleLog(false); travel(p); });
      list.append(li);
    });
    $('#log-count').textContent = `${visited.size}/${PLACES.length}`;
    PLACES.forEach((p) => p.el.classList.toggle('visited', visited.has(p.id)));
  }
  function visit(id) {
    if (!PLACES.some((p) => p.id === id) || visited.has(id)) return renderLog();
    visited.add(id); try { localStorage.setItem('quest-visited', JSON.stringify([...visited])); } catch (e) { /* private mode */ } renderLog();
    if (visited.size === PLACES.length) { toast(`Quest complete! We can't wait to see you on ${C.dateText || 'the day'}.`, 6000); celebrate(); }
  }
  const logBtn = $('#log-btn'), log = $('#questlog');
  function toggleLog(open = log.hidden) { log.hidden = !open; logBtn.setAttribute('aria-expanded', String(open)); }
  logBtn.addEventListener('click', () => toggleLog());
  renderLog();

  let toastT;
  function toast(msg, ms = 3800) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
  function celebrate() {
    if (reduce) return;
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('span'); s.className = 'spark';
      s.style.left = pos.x + (Math.random() - 0.5) * 60 + 'px'; s.style.top = pos.y - 60 + 'px';
      s.style.setProperty('--dx', (Math.random() - 0.5) * 380 + 'px'); s.style.setProperty('--dy', -120 - Math.random() * 260 + 'px');
      world.append(s); setTimeout(() => s.remove(), 1600);
    }
  }

  /* ---------- Opening a place ---------- */
  function openPlace(p) {
    const d = $('#p-' + p.id); if (!d || d.open) return;
    target = null; keys.clear(); opened = p.id;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    $('.place-body', d).scrollTop = 0;
  }
  function travel(p) {
    const go = () => { const d = doorOf(p); pos.x = d.x; pos.y = d.y; trail.length = 0; panOff = { x: 0, y: 0 }; place(true); openPlace(p); };
    if (reduce) return go();
    document.body.classList.add('fade'); setTimeout(() => { go(); document.body.classList.remove('fade'); }, 380);
  }

  /* ---------- Input ---------- */
  const KEYMAP = { w: [0, -1], arrowup: [0, -1], s: [0, 1], arrowdown: [0, 1], a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0] };
  addEventListener('keydown', (e) => {
    if (introOn || opened || e.target.closest?.('input,textarea,select,dialog')) return;
    const k = e.key.toLowerCase();
    if (KEYMAP[k]) { keys.add(k); target = null; pendingOpen = null; panOff = { x: 0, y: 0 }; e.preventDefault(); }
    if ((k === 'e' || k === 'enter' || k === ' ') && nearP && !e.target.closest?.('button,a')) { openPlace(nearP); e.preventDefault(); }
    if (k === 'q' || k === 'l') toggleLog();
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  // drag to look around, tap to walk
  let drag = null;
  vp.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('.enter-bubble')) return;
    drag = { x: e.clientX, y: e.clientY, ox: panOff.x, oy: panOff.y, moved: false, pin: e.target.closest('.place-pin') };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 8) { drag.moved = true; vp.classList.add('dragging'); }
    if (drag.moved) { panOff.x = drag.ox - dx / scale; panOff.y = drag.oy - dy / scale; }
  });
  addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag; drag = null; vp.classList.remove('dragging');
    if (d.moved) return;
    if (d.pin) { const p = PLACES.find((q) => q.id === d.pin.dataset.id); target = doorOf(p); pendingOpen = p; panOff = { x: 0, y: 0 }; return; }
    const r = world.getBoundingClientRect();
    target = { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; pendingOpen = null; panOff = { x: 0, y: 0 };
    ping(target.x, target.y);
  });
  // keyboard users: Enter on a pin opens it directly
  layer.addEventListener('keydown', (e) => { const b = e.target.closest('.place-pin'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); travel(PLACES.find((p) => p.id === b.dataset.id)); } });
  vp.addEventListener('wheel', (e) => { e.preventDefault(); panOff.x += e.deltaX / scale; panOff.y += e.deltaY / scale; }, { passive: false });
  function ping(x, y) { const s = document.createElement('span'); s.className = 'ping'; s.style.left = x + 'px'; s.style.top = y + 'px'; world.append(s); setTimeout(() => s.remove(), 700); }

  // on-screen pad
  const pad = $('#dpad');
  if (touch) pad.removeAttribute('aria-hidden'); else pad.remove();
  $$('button', pad).forEach((b) => {
    const k = { up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright' }[b.dataset.dir];
    const on = (e) => { e.preventDefault(); keys.add(k); target = null; pendingOpen = null; panOff = { x: 0, y: 0 }; };
    const off = () => keys.delete(k);
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
  });

  bubble.addEventListener('click', () => nearP && openPlace(nearP));

  /* ---------- Mini-map ---------- */
  const mini = $('#minimap'), miniDot = $('#mini-dot');
  $('#mini-inner').innerHTML = world.querySelector('svg.map').outerHTML;
  const miniPins = PLACES.map((p) => { const s = document.createElement('span'); s.className = 'mini-pin'; s.style.left = (p.x / W * 100) + '%'; s.style.top = (p.y / H * 100) + '%'; mini.append(s); return [p, s]; });
  mini.addEventListener('click', (e) => { const r = mini.getBoundingClientRect(); panOff = { x: (e.clientX - r.left) / r.width * W - pos.x, y: (e.clientY - r.top) / r.height * H - pos.y }; });

  /* ---------- The loop ---------- */
  const SPEED = 230; // px per second
  const G = { fw: 261, fh: 534, n: 5 }, B = { fw: 5603 / 13, fh: 500, n: 13 };
  function place(snap) {
    const vw = innerWidth / scale, vh = innerHeight / scale;
    let cx = pos.x + panOff.x - vw / 2, cy = pos.y + panOff.y - vh / 2;
    cx = Math.max(0, Math.min(W - vw, cx)); cy = Math.max(0, Math.min(H - vh, cy));
    if (vw > W) cx = (W - vw) / 2; if (vh > H) cy = (H - vh) / 2;
    if (snap) cam = { x: cx, y: cy }; else { cam.x += (cx - cam.x) * 0.12; cam.y += (cy - cam.y) * 0.12; }
    world.style.transform = `scale(${scale}) translate3d(${-cam.x}px,${-cam.y}px,0)`;
    hero.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`;
    hero.style.zIndex = Math.round(pos.y) + 2;
    miniDot.style.left = (pos.x / W * 100) + '%'; miniDot.style.top = (pos.y / H * 100) + '%';
  }
  let last = performance.now(), hudT = -1e9, stepped = false;
  const hudDays = $('[data-hud-days]');
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    let vx = 0, vy = 0;
    keys.forEach((k) => { const v = KEYMAP[k]; if (v) { vx += v[0]; vy += v[1]; } });
    if (!vx && !vy && target) {
      const dx = target.x - pos.x, dy = target.y - pos.y, dist = Math.hypot(dx, dy);
      if (dist < 6) { target = null; if (pendingOpen) { const p = pendingOpen; pendingOpen = null; openPlace(p); } }
      else { vx = dx / dist; vy = dy / dist; }
    }
    moving = !!(vx || vy) && !opened && !introOn;
    if (moving) {
      if (!stepped) { stepped = true; clearTimeout(toastT); $('#toast').classList.remove('on'); }
      const m = Math.hypot(vx, vy); vx /= m; vy /= m;
      let nx = pos.x + vx * SPEED * dt, ny = pos.y + vy * SPEED * dt;
      nx = Math.max(60, Math.min(W - 60, nx)); ny = Math.max(120, Math.min(H - 40, ny));
      if (inSea(nx, ny)) { if (!inSea(nx, pos.y)) ny = pos.y; else if (!inSea(pos.x, ny)) nx = pos.x; else { nx = pos.x; ny = pos.y; target = null; } }
      if (nx === pos.x && ny === pos.y && target) { target = null; if (pendingOpen && Math.hypot(pendingOpen.x - pos.x, pendingOpen.y + 30 - pos.y) < 200) { const p = pendingOpen; pendingOpen = null; openPlace(p); } }
      pos.x = nx; pos.y = ny;
      if (Math.abs(vx) > 0.2) face = vx > 0 ? 1 : -1;
      trail.push({ x: pos.x, y: pos.y, f: face }); if (trail.length > 400) trail.shift();
      frameT += dt; if (frameT > 0.11) { frameT = 0; frame++; }
    }
    // groom leads, the bride follows a few steps behind
    const lag = trail[Math.max(0, trail.length - 11)] || { x: pos.x, y: pos.y, f: face };
    const gF = moving ? frame % G.n : 0, bF = moving ? (frame + 4) % B.n : 2;
    groom.style.backgroundPosition = `${gF * 100 / (G.n - 1)}% 0`;
    groom.style.transform = `scaleX(${face})`;
    bride.style.backgroundPosition = `${bF * 100 / (B.n - 1)}% 0`;
    bride.style.transform = `translate(${(lag.x - pos.x) - face * 26}px,${lag.y - pos.y - 2}px) scaleX(${-(lag.f || face)})`;
    hero.classList.toggle('walking', moving);

    // which place are we standing at?
    let best = null, bd = 130;
    PLACES.forEach((p) => { const d = Math.hypot(p.x - pos.x, p.y + 30 - pos.y); if (d < bd) { bd = d; best = p; } });
    if (best !== nearP) {
      nearP = best;
      PLACES.forEach((p) => p.el.classList.toggle('near', p === best));
      if (best) { bubble.innerHTML = `${touch ? 'Tap' : '<kbd>E</kbd>'} Enter ${esc(best.name)}`; bubble.style.left = best.x + 'px'; bubble.style.top = (best.y - TALL[best.id] - 70) + 'px'; bubble.hidden = false; }
      else bubble.hidden = true;
    }
    place(false);
    if (now - hudT > 1000) { hudT = now; const d = $('#p-tower [data-count="days"]'); const v = d ? String(parseInt(d.textContent, 10) || 0) : String(Math.max(0, Math.ceil((new Date(C.date) - Date.now()) / 86400000))); if (hudDays.textContent !== v) hudDays.textContent = v; }
    miniPins.forEach(([p, s]) => s.classList.toggle('done', visited.has(p.id)));
    requestAnimationFrame(tick);
  }

  /* ---------- Intro: break the seal ---------- */
  const intro = $('#intro');
  let introOn = true;
  const deep = location.hash === '#seating' ? 'seer' : location.hash === '#rsvp' ? 'board' : null;
  function startGame() {
    if (!introOn) return;
    introOn = false; intro.classList.add('gone'); setTimeout(() => intro.remove(), 900);
    document.documentElement.classList.remove('locked');
    const guest = params.get('guest');
    if (!deep) setTimeout(() => !stepped && toast(guest ? `Welcome, ${guest}! ${touch ? 'Tap the map' : 'Use W A S D'} to explore.` : (touch ? 'Tap anywhere to walk. Tap a place to step inside.' : 'Walk with W A S D or the arrow keys. Press E at a place.'), 5200), 500);
    vp.focus({ preventScroll: true });
  }
  if (deep || params.has('skipintro') || C.invitation?.showIntro === false) {
    intro.remove(); introOn = false;
    if (deep) { const p = PLACES.find((q) => q.id === deep); if (p) { const d = doorOf(p); pos.x = d.x; pos.y = d.y; setTimeout(() => openPlace(p), 200); } }
  } else {
    document.documentElement.classList.add('locked');
    const seal = $('#seal');
    const open = () => { intro.classList.add('open'); setTimeout(() => $('#begin').focus({ preventScroll: true }), 900); };
    seal.addEventListener('click', open);
    $('#begin').addEventListener('click', startGame);
    intro.addEventListener('keydown', (e) => { if (e.key === 'Escape') startGame(); });
    setTimeout(() => seal.focus({ preventScroll: true }), 300);
  }

  // core puts the guest greeting in the intro; nothing else to do here
  place(true);
  requestAnimationFrame((t) => { last = t; tick(t); });
})();
