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

  // Map look: 'vellum' (inked, old-school adventure map) or 'classic' (the original bright storybook look)
  const STYLE = (new URLSearchParams(location.search).get('style') || Q.style || 'vellum') === 'classic' ? 'classic' : 'vellum';
  const SP = STYLE === 'vellum' ? { ink: '#24160a', paper: ['#e6d3a6', '#c9a86f', '#6e4a22'], tree: '#4f5e30', treeOp: 0.6, mtn: '#bba57b', shade: '#3b2612', sea: '#56787d', grain: 0.26, vig: 0.8 } : null;
  const INK = SP ? SP.ink : '#3a2614';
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


  if (SP) Object.assign(art, {
    mountain(x, y, s, snow) {
      const w = 120 * s, h = 110 * s, px = -w * 0.06;
      let hatch = '';
      for (let i = 1; i < 9; i++) { const t = i / 9; const hx = px + (w / 2 - px) * t, hy = -h + h * t; hatch += `M${hx},${hy} l${-w * 0.05},${(h - h * t) * 0.75}`; }
      let ticks = '';
      for (let i = 1; i < 5; i++) { const t = i / 5; const lx = px - (w / 2 + px) * t, ly = -h + h * t; ticks += `M${lx},${ly} l${w * 0.05},${h * 0.06}`; }
      return `<g transform="translate(${x},${y})"><path d="M${-w / 2},0 Q${-w * 0.25},${-h * 0.55} ${px},${-h} Q${w * 0.2},${-h * 0.5} ${w / 2},0" fill="${SP.mtn}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="${hatch}" stroke="${SP.shade}" stroke-width="1.3" opacity=".8" stroke-linecap="round"/><path d="${ticks}" stroke="${INK}" stroke-width="1" opacity=".5"/>
        ${snow ? `<path d="M${px},${-h} q${-w * 0.08},${h * 0.18} ${-w * 0.14},${h * 0.26} q${w * 0.06},${-h * 0.02} ${w * 0.08},${h * 0.06} q${w * 0.05},${-h * 0.1} ${w * 0.12},${-h * 0.04}" fill="#fbf6e8" stroke="${INK}" stroke-width="1.2"/>` : ''}
        <path d="M${-w / 2 - 8},2 h${w + 16}" stroke="${INK}" stroke-width="1" opacity=".35"/></g>`;
    },
    pine(x, y, s) {
      return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-44 L-6,-30 L-3,-30 L-11,-16 L-6,-16 L-15,2 L15,2 L6,-16 L11,-16 L3,-30 L6,-30Z" fill="${SP.tree}" fill-opacity="${SP.treeOp}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M2,-28 l5,8 M3,-14 l7,10 M-1,-40 l3,6" stroke="${INK}" stroke-width="1" opacity=".6"/><path d="M0,2 v8" stroke="${INK}" stroke-width="2"/></g>`;
    },
    oak(x, y, s) {
      return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-1,2 v10" stroke="${INK}" stroke-width="2.2"/><path d="M-16,2 c-9,-2 -10,-16 -2,-19 c-3,-10 9,-17 16,-11 c6,-8 20,-3 17,7 c9,2 8,17 -1,20 c-4,5 -24,6 -30,3z" fill="${SP.tree}" fill-opacity="${SP.treeOp}" stroke="${INK}" stroke-width="1.6"/><path d="M4,-4 c4,0 8,-3 8,-7 M-8,-2 c3,1 6,0 7,-3" fill="none" stroke="${INK}" stroke-width="1.1" opacity=".7"/></g>`;
    },
    wave(x, y, s) { return `<path class="wave" d="M${x},${y} q${6 * s},${-5 * s} ${12 * s},0 q${6 * s},${-5 * s} ${12 * s},0" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" opacity=".45"/>`; },
    hill(x, y, s) { let h = ''; for (let i = 0; i < 4; i++) h += `M${x + 8 * s + i * 10 * s},${y - 30 * s + i * 7 * s} l${4 * s},${12 * s}`; return `<path d="M${x - 60 * s},${y} q${60 * s},${-55 * s} ${120 * s},0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><path d="${h}" stroke="${INK}" stroke-width="1.1" opacity=".55"/>`; },
  });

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

  const V = STYLE === 'vellum';
  if (V) Object.assign(art, {
    pine(x, y, s) {
      const tiers = [[-46, 7], [-34, 11], [-21, 15], [-7, 19]];
      return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,6 v9" stroke="${INK}" stroke-width="2.4"/>${tiers.map(([ty, w]) => `<path d="M0,${ty} L${-w},${ty + 16} Q0,${ty + 12} ${w},${ty + 16}Z" fill="#55603a" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M2,${ty + 4} L${w - 2},${ty + 15} M4,${ty + 9} l${w * 0.5},${5}" stroke="${INK}" stroke-width="1" opacity=".7"/>`).join('')}</g>`;
    },
    oak(x, y, s) {
      return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-2,2 l-1,12 M-2,8 l-5,-4 M-2,6 l5,-5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M-17,2 a7,7 0 0 1 -3,-12 a8,8 0 0 1 6,-12 a9,9 0 0 1 15,-5 a9,9 0 0 1 14,6 a8,8 0 0 1 2,13 a7,7 0 0 1 -6,10 a9,9 0 0 1 -14,1 a8,8 0 0 1 -14,-1z" fill="#6a7344" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M6,-2 a7,7 0 0 0 9,-6 M-6,0 a6,6 0 0 0 7,-3 M-12,-12 a6,6 0 0 1 6,-4" fill="none" stroke="${INK}" stroke-width="1.1" opacity=".75"/>
        <path d="M8,0 l6,-6 M11,1 l6,-7 M14,-2 l3,-4" stroke="${INK}" stroke-width=".9" opacity=".6"/>${[[-8, -8], [2, -16], [-1, -6], [10, -12], [-13, -3]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r=".9" fill="${INK}" opacity=".7"/>`).join('')}</g>`;
    },
    hill(x, y, s) { let h = ''; for (let i = 0; i < 6; i++) h += `M${x + 4 * s + i * 8 * s},${y - 34 * s + i * 6.5 * s} l${3 * s},${14 * s - i * 1.4 * s}`; return `<path d="M${x - 60 * s},${y} q${20 * s},${-14 * s} ${30 * s},${-26 * s} q${26 * s},${-24 * s} ${44 * s},${-6 * s} q${30 * s},${16 * s} ${46 * s},${32 * s}" fill="#b9a26f" fill-opacity=".55" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><path d="${h}" stroke="${INK}" stroke-width="1.1" opacity=".65"/>`; },
  });

  /* ---------- "Old-school module" ink buildings (vellum style) ---------- */
  const R = { st: '#c9b68c', st2: '#ad9870', wd: '#6e4c2b', wd2: '#8a6238', sl: '#55524a', rf: '#7a3a24', th: '#a9874c', gl: '#e8c46a', dk: '#24170b', pa: '#efe2c2' };
  const L = (d, w = 1.1, o = 0.55) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
  // stone courses with staggered joints
  const stones = (x, y, w, h, rh = 11, bw = 20) => { let d = ''; for (let r = 0, yy = y + rh; yy < y + h; yy += rh, r++) { d += `M${x},${yy} h${w} `; } for (let r = 0, yy = y; yy < y + h; yy += rh, r++) for (let xx = x + (r % 2 ? bw / 2 : bw); xx < x + w - 3; xx += bw) d += `M${xx},${yy} v${Math.min(rh, y + h - yy)} `; return L(d, 1, 0.45); };
  const shingles = (x, y, w, h, rh = 8) => { let d = ''; for (let yy = y + rh, r = 0; yy < y + h; yy += rh, r++) { d += `M${x},${yy} h${w} `; for (let xx = x + (r % 2 ? 5 : 10); xx < x + w; xx += 10) d += `M${xx},${yy} v-${rh * 0.6} `; } return L(d, 1, 0.5); };
  const planks = (x, y, w, h, s = 7) => { let d = ''; for (let xx = x + s; xx < x + w; xx += s) d += `M${xx},${y} v${h} `; return L(d, 1, 0.5); };
  const hatchR = (x, y, w, h, s = 5) => { let d = ''; for (let k = 0; k < w + h; k += s) { const x1 = x + Math.min(k, w), y1 = y + Math.max(0, k - w), x2 = x + Math.max(0, k - h), y2 = y + Math.min(k, h); d += `M${x1},${y1} L${x2},${y2} `; } return L(d, 1, 0.4); };
  const arch = (x, y, w, h, f = R.dk) => `<path d="M${x},${y} v-${h - w / 2} a${w / 2},${w / 2} 0 0 1 ${w},0 v${h - w / 2}z" fill="${f}" stroke="${INK}" stroke-width="2.2"/>`;
  const garch = (x, y, w, h, f = R.dk) => `<path d="M${x},${y} v-${h - w * 0.8} q0,-${w * 0.7} ${w / 2},-${w * 0.8} q${w / 2},${w * 0.1} ${w / 2},${w * 0.8} v${h - w * 0.8}z" fill="${f}" stroke="${INK}" stroke-width="2.2"/>`;
  const merlons = (x, y, w, n, mh = 12) => { const mw = w / (n * 2 - 1); let d = `M${x},${y}`; for (let i = 0; i < n; i++) { const a = x + i * 2 * mw; d += ` L${a},${y - mh} L${a + mw},${y - mh} L${a + mw},${y}`; if (i < n - 1) d += ` L${a + 2 * mw},${y}`; } return d; };
  const S = (d, f, w = 2.8) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const retro = {
    chapel: () => `${S('M-60,0 v-70 h120 v70z', R.st)}${stones(-60, -70, 120, 70)}
      ${S('M-68,-68 l68,-44 l68,44z', R.sl)}${shingles(-50, -104, 100, 36)}
      ${[-60, 52].map((x) => S(`M${x - 6},0 v-46 l7,-14 l7,14 v46z`, R.st2, 2.2)).join('')}
      ${S('M-18,-104 v-70 h36 v70z', R.st)}${stones(-18, -174, 36, 70, 12, 14)}
      ${S('M-24,-172 l24,-52 l24,52z', R.sl)}${L('M-12,-180 l12,-30 M12,-180 l-12,-30 M-17,-190 h34', 1, 0.5)}
      ${S('M0,-224 v-14', 'none', 3)}<circle cx="0" cy="-242" r="4" fill="${R.gl}" stroke="${INK}" stroke-width="2"/>
      ${garch(-8, -126, 16, 34, R.dk)}<circle cx="0" cy="-48" r="13" fill="${R.gl}" stroke="${INK}" stroke-width="2.4"/>${L('M-13,-48 h26 M0,-61 v26 M-9,-57 l18,18 M9,-57 l-18,18', 1.2, 0.7)}
      ${garch(-14, 0, 28, 30, R.wd)}${L('M0,0 v-26', 1.2, 0.6)}${garch(-46, -16, 14, 30, R.dk)}${garch(32, -16, 14, 30, R.dk)}${hatchR(18, -70, 42, 70)}`,
    tower: () => `${S('M-34,0 l4,-158 h60 l4,158z', R.st)}${stones(-32, -158, 64, 158, 12, 18)}
      ${S(merlons(-40, -154, 80, 5, 14) + ' L40,-154 v8 h-80z', R.st2, 2.4)}
      ${S('M-30,-168 l30,-58 l30,58z', R.sl)}${shingles(-18, -212, 36, 42, 7)}
      ${S('M0,-226 v-14', 'none', 3)}<path class="flag" d="M0,-240 h24 l-6,6 l6,6 h-24z" fill="${R.rf}" stroke="${INK}" stroke-width="2"/>
      <circle cx="0" cy="-112" r="22" fill="${R.pa}" stroke="${INK}" stroke-width="3"/><circle cx="0" cy="-112" r="17" fill="none" stroke="${INK}" stroke-width="1"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<path d="M0,-131 v4" stroke="${INK}" stroke-width="2" transform="rotate(${i * 30} 0 -112)"/>`).join('')}
      <path class="hand-h" d="M0,-112 v-12" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path class="hand-m" d="M0,-112 v-17" stroke="${R.rf}" stroke-width="2.4" stroke-linecap="round"/>
      ${S('M-3,-72 h6 v-18 h-6z M-3,-44 h6 v-16 h-6z', R.dk, 1.6)}${arch(-13, 0, 26, 32, R.wd)}${L('M-13,-16 h26', 1.4, 0.7)}${hatchR(10, -158, 24, 158, 6)}`,
    tavern: () => `${S('M-70,0 v-42 h140 v42z', R.st)}${stones(-70, -42, 140, 42, 10, 18)}
      ${S('M-76,-42 v-46 h152 v46z', R.pa)}${L('M-76,-42 h152 M-76,-88 h152 M-50,-88 v46 M-20,-88 v46 M20,-88 v46 M50,-88 v46 M-76,-42 l26,-46 M-50,-42 l-26,-46 M50,-42 l26,-46 M76,-42 l-26,-46', 3, 0.9)}
      ${S('M-86,-86 l30,-58 h112 l30,58z', R.th)}${L('M-70,-100 h140 M-62,-116 h124 M-54,-132 h108', 1.2, 0.55)}${hatchR(30, -142, 50, 54)}
      ${S('M30,-128 v-40 h18 v40', R.st2, 2.4)}<path class="smoke" d="M39,-172 c-8,-10 8,-16 0,-28 c-8,-10 6,-18 2,-28" fill="none" stroke="#6a5a48" stroke-width="5" stroke-linecap="round" opacity=".45"/>
      ${S('M-40,-80 h16 v-26 h-16z M24,-80 h16 v-26 h-16z', R.gl, 2)}${L('M-32,-80 v-26 M32,-80 v-26 M-40,-93 h16 M24,-93 h16', 1.2, 0.8)}
      ${arch(-14, 0, 28, 36, R.wd)}${planks(-14, -30, 28, 30, 7)}${S('M-50,-14 h16 v-18 h-16z M34,-14 h16 v-18 h-16z', R.gl, 2)}
      ${S('M-76,-64 h-24 M-92,-64 v8', 'none', 2.6)}${S('M-104,-56 h24 v22 h-24z', R.wd2, 2)}${L('M-97,-50 h10 v11 h-10z M-87,-47 h3 v6', 1.4, 0.9)}`,
    board: () => `${S('M-52,0 v-104 M52,0 v-104', 'none', 10)}${L('M-52,0 v-104 M52,0 v-104', 6, 0)}${S('M-57,0 v-104 h10 v104z M47,0 v-104 h10 v104z', R.wd, 2)}
      ${S('M-62,-120 h124 v76 h-124z', R.wd2)}${planks(-62, -120, 124, 76, 12)}
      ${S('M-72,-118 l72,-30 l72,30 l-8,6 l-64,-26 l-64,26z', R.sl, 2.6)}${shingles(-50, -140, 100, 20, 7)}
      <g transform="rotate(-5 -28 -82)">${S('M-50,-108 h40 v50 h-40z', R.pa, 1.8)}${L('M-44,-96 h28 M-44,-88 h22 M-44,-80 h28 M-44,-72 h16', 1.3, 0.8)}</g>
      <g transform="rotate(4 26 -84)">${S('M6,-112 h42 v54 h-42z', '#f6ecd2', 1.8)}<path d="M27,-100 l3,6 7,1 -5,5 1,7 -6,-3 -6,3 1,-7 -5,-5 7,-1z" fill="${R.rf}"/>${L('M14,-72 h26 M14,-66 h20', 1.3, 0.8)}</g>
      <circle cx="-30" cy="-106" r="3" fill="${INK}"/><circle cx="27" cy="-110" r="3" fill="${INK}"/>${S('M57,-96 h12 M66,-96 v6', 'none', 2)}${S('M61,-90 h10 v14 h-10z', R.gl, 1.8)}${hatchR(20, -120, 42, 76)}`,
    seer: () => `${S('M-46,0 v-62 h92 v62z', R.st)}${stones(-46, -62, 92, 62, 10, 16)}
      ${S('M-60,-58 q30,-14 60,-80 q30,66 60,80z', R.th)}${L('M-44,-66 q22,-10 44,-58 M44,-66 q-22,-10 -44,-58 M-24,-72 q12,-8 24,-50 M24,-72 q-12,-8 -24,-50', 1.2, 0.55)}
      ${S('M0,-138 v-16', 'none', 3)}<path class="flag" d="M0,-154 h22 l-5,6 l5,6 h-22z" fill="#4a3a5a" stroke="${INK}" stroke-width="2"/>
      ${garch(-14, 0, 28, 38, R.dk)}<circle cx="0" cy="-14" r="8" fill="#9fd6e8" stroke="${INK}" stroke-width="2"/><circle class="orb" cx="0" cy="-14" r="14" fill="#9fd6e8" opacity=".35"/>
      ${S('M-36,-26 h12 v-18 h-12z M24,-26 h12 v-18 h-12z', R.gl, 2)}${L('M-30,-34 l3,-5 3,5 -3,5z M30,-34 l3,-5 3,5 -3,5z', 1.2, 0.8)}${hatchR(16, -62, 30, 62)}`,
    library: () => `${S('M-80,0 v-8 h160 v8z', R.st2, 2.4)}${S('M-74,-8 v-6 h148 v6z', R.st2, 2.2)}${S('M-68,-14 v-60 h136 v60z', R.st)}
      ${[-56, -32, 32, 56].map((x) => S(`M${x - 7},-14 v-60 h14 v60z`, R.pa, 2)).join('')}${L([-56, -32, 32, 56].map((x) => `M${x - 3},-16 v-56 M${x + 3},-16 v-56`).join(' '), 0.9, 0.5)}
      ${S('M-76,-74 h152 v-8 h-152z', R.st2, 2.4)}${S('M-80,-82 l80,-36 l80,36z', R.st)}${L('M-56,-86 l56,-24 l56,24z', 1.4, 0.6)}<circle cx="0" cy="-94" r="6" fill="none" stroke="${INK}" stroke-width="1.6"/>
      ${arch(-14, -14, 28, 46, R.wd)}${L('M0,-14 v-40', 1.2, 0.6)}${hatchR(40, -74, 28, 60)}`,
    vault: () => `${S('M-92,0 c-6,-40 6,-74 26,-96 c18,-22 46,-40 70,-34 c28,4 52,26 66,52 c14,26 22,54 22,78z', R.st2)}
      ${L('M-70,-80 l14,8 M-40,-118 l10,14 M30,-118 l-6,16 M64,-80 l-14,10 M-84,-30 l16,2 M80,-30 l-16,4', 1.6, 0.6)}${hatchR(30, -120, 60, 120, 6)}
      ${S('M-38,0 v-40 a38,38 0 0 1 76,0 v40z', '#1a120b')}${S('M-44,0 v-40 a44,44 0 0 1 88,0 v40 h-6 v-40 a38,38 0 0 0 -76,0 v40z', R.st)}
      ${L('M-26,0 v-62 M-13,0 v-76 M0,0 v-78 M13,0 v-76 M26,0 v-62 M-36,-22 h72 M-38,-48 h76', 2.4, 0.95)}
      <g class="glint"><path d="M-18,0 l5,-12 h26 l5,12z" fill="#b58a2a" stroke="${INK}" stroke-width="2"/><circle cx="-4" cy="-16" r="4" fill="${R.gl}"/><circle cx="8" cy="-18" r="3" fill="${R.gl}"/></g>
      ${S('M-56,-108 l-10,-22 l10,6 l4,-18 l8,20 l8,-10 l-2,24z', '#4d5a38', 2)}`,
    oracle: () => `${S('M-54,-10 v-30 h108 v30 a54,14 0 0 1 -108,0z', R.st)}${stones(-54, -40, 108, 34, 10, 16)}<ellipse cx="0" cy="-40" rx="54" ry="14" fill="${R.st2}" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="0" cy="-40" rx="42" ry="9" fill="#3c5e66" stroke="${INK}" stroke-width="2"/><ellipse class="ripple" cx="0" cy="-40" rx="18" ry="4" fill="none" stroke="#bfe0e8" stroke-width="2"/>
      ${S('M-46,-44 v-62 h9 v62z M37,-44 v-62 h9 v62z', R.wd, 2.2)}${S('M-62,-104 l62,-34 l62,34 l-6,6 l-56,-30 l-56,30z', R.sl, 2.6)}${shingles(-42, -126, 84, 22, 7)}
      ${S('M-40,-90 h80', 'none', 3)}${L('M0,-90 v22', 1.6, 0.9)}${S('M-7,-68 h14 v12 h-14z', R.wd2, 2)}
      <g class="sparks">${[[-30, -62], [26, -68], [0, -150]].map(([x, y]) => `<path d="M${x},${y} l2,-6 2,6 6,2 -6,2 -2,6 -2,-6 -6,-2z" fill="${R.gl}"/>`).join('')}</g>${hatchR(20, -40, 34, 34)}`,
    inn: () => `${S('M-74,0 v-36 h148 v36z', R.st)}${stones(-74, -36, 148, 36, 9, 18)}
      ${S('M-78,-36 v-38 h156 v38z', R.pa)}${L('M-78,-36 h156 M-78,-74 h156 M-52,-74 v38 M-26,-74 v38 M0,-74 v38 M26,-74 v38 M52,-74 v38 M-78,-36 l26,-38 M26,-36 l26,-38', 2.6, 0.9)}
      ${S('M-86,-72 l20,-40 h132 l20,40z', R.rf)}${shingles(-72, -110, 144, 36, 8)}${hatchR(30, -110, 56, 38)}
      ${S('M-30,-110 v-14 h14 v14 M18,-110 v-18 h14 v18', R.st2, 2)}
      ${[-64, -40, 12, 38].map((x) => S(`M${x},-46 h14 v-20 h-14z`, R.gl, 1.8)).join('')}${arch(-12, 0, 24, 30, R.wd)}
      ${S('M84,0 v-34 l40,-16 l40,16 v34', R.wd2, 2.4)}${planks(84, -34, 80, 34, 8)}${S('M110,0 v-22 h28 v22', R.dk, 2)}`,
    guild: () => `${S('M-80,0 v-78 h160 v78z', R.st)}${stones(-80, -78, 160, 78, 11, 20)}
      ${S(merlons(-86, -76, 172, 7, 16) + ' L86,-76 v6 h-172z', R.st2, 2.4)}
      ${S('M-100,0 v-104 h30 v104z M70,0 v-104 h30 v104z', R.st)}${stones(-100, -104, 30, 104, 11, 15)}${stones(70, -104, 30, 104, 11, 15)}
      ${S(merlons(-104, -102, 38, 3, 12) + ' L-66,-102z', R.st2, 2.2)}${S(merlons(66, -102, 38, 3, 12) + ' L104,-102z', R.st2, 2.2)}
      ${S('M-88,-60 h6 v-18 h-6z M82,-60 h6 v-18 h-6z', R.dk, 1.6)}
      ${S('M-22,0 v-40 a22,22 0 0 1 44,0 v40z', R.dk)}${L('M-14,0 v-56 M-5,0 v-62 M5,0 v-62 M14,0 v-56 M-20,-20 h40 M-22,-40 h44', 2.2, 0.9)}
      <path class="flag" d="M-62,-64 v40 l-10,-8 l-10,8 v-40z" fill="${R.rf}" stroke="${INK}" stroke-width="2" transform="translate(28,0)"/><path class="flag" d="M62,-64 v40 l-10,-8 l-10,8 v-40z" fill="#3b4a2c" stroke="${INK}" stroke-width="2"/>
      ${hatchR(70, -104, 30, 104)}${hatchR(30, -78, 40, 78, 7)}`,
  };
  if (STYLE === 'vellum') { Object.assign(building, retro); Object.assign(TALL, { chapel: 244, tower: 240, tavern: 176, board: 150, seer: 154, library: 118, vault: 132, oracle: 154, inn: 128, guild: 112 }); }

  // where road paths cross the river path: [{x, y, a}] with a = the road's direction in degrees
  function crossings(riverD, roadDs) {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('style', 'position:absolute;width:0;height:0;visibility:hidden'); document.body.append(svg);
    const mk = (d) => { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); svg.append(p); return p; };
    const rv = mk(riverD), rl = rv.getTotalLength(), rpts = [];
    for (let t = 0; t <= rl; t += 6) { const q = rv.getPointAtLength(t); rpts.push(q.x, q.y); }
    const gap = (p) => { let m = 1e12; for (let i = 0; i < rpts.length; i += 2) { const dx = p.x - rpts[i], dy = p.y - rpts[i + 1], d = dx * dx + dy * dy; if (d < m) m = d; } return Math.sqrt(m); };
    const out = [];
    roadDs.forEach((d) => {
      const rd = mk(d), L = rd.getTotalLength();
      for (let t = 0; t <= L; t += 10) {
        if (gap(rd.getPointAtLength(t)) > 12) continue;
        let best = null; // refine around this spot
        for (let u = Math.max(0, t - 12); u <= Math.min(L, t + 12); u += 1.5) { const p = rd.getPointAtLength(u), m = gap(p); if (!best || m < best.m) best = { m, u, p }; }
        if (!out.some((o) => Math.hypot(o.x - best.p.x, o.y - best.p.y) < 60)) { const a = rd.getPointAtLength(Math.max(0, best.u - 6)), b = rd.getPointAtLength(Math.min(L, best.u + 6)); out.push({ x: best.p.x, y: best.p.y, a: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }); }
        t += 40;
      }
    });
    svg.remove();
    return out;
  }

  function drawWorld() {
    seed = 7;
    const o = [];
    o.push(`<svg class="map" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">`);
    o.push(`<defs><radialGradient id="pg" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#f1e3c0"/><stop offset=".7" stop-color="#e5cf9f"/><stop offset="1" stop-color="#c9a66c"/></radialGradient>
      <linearGradient id="sea" x1="0" x2="1"><stop offset="0" stop-color="#8fb7c2"/><stop offset="1" stop-color="#4f7f93"/></linearGradient>
      <filter id="rough"><feTurbulence baseFrequency=".035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter></defs>`);
    if (SP) o.push(`<defs><radialGradient id="pg2" cx="50%" cy="48%" r="72%"><stop offset="0" stop-color="${SP.paper[0]}"/><stop offset=".75" stop-color="${SP.paper[1]}"/><stop offset="1" stop-color="${SP.paper[2]}"/></radialGradient>
      <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .1  0 0 0 ${SP.grain} 0"/></filter>
      <filter id="blot" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .006" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .12  0 0 0 ${SP.grain * 1.6} -.12"/></filter>
      <filter id="wob"><feTurbulence baseFrequency=".03" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>
      <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset=".6" stop-color="#3a220c" stop-opacity="0"/><stop offset="1" stop-color="#2a1606" stop-opacity="${SP.vig}"/></radialGradient></defs>`);
    o.push(`<rect class="paper" width="${W}" height="${H}" fill="url(#${SP ? 'pg2' : 'pg'})"/>`);
    if (SP) o.push(`<rect class="paper" width="${W}" height="${H}" filter="url(#blot)"/>`);
    if (SP) o.push(`<g filter="url(#wob)">`);
    // stains and blotches for an aged-paper look
    for (let i = 0; i < 26; i++) o.push(`<circle cx="${rnd() * W}" cy="${rnd() * H}" r="${40 + rnd() * 160}" fill="#a77d43" opacity="${0.025 + rnd() * 0.04}"/>`);
    // sea
    let sea = `M${W},0 L${coastX(0)},0`;
    for (let y = 0; y <= H; y += 20) sea += ` L${coastX(y)},${y}`;
    sea += ` L${W},${H}Z`;
    o.push(`<path d="${sea}" fill="${SP ? SP.sea : 'url(#sea)'}" stroke="${INK}" stroke-width="3" filter="url(#rough)"/>`);
    if (SP) for (let k = 1; k < 9; k++) { let l = ''; for (let y = 0; y <= H; y += 20) l += `${y ? 'L' : 'M'}${coastX(y) + 10 + k * 13},${y} `; o.push(`<path d="${l}" fill="none" stroke="${INK}" stroke-width="${1.4 - k * 0.1}" opacity="${0.55 - k * 0.055}"/>`); }
    let shore = ''; for (let y = 0; y <= H; y += 20) shore += `${y ? 'L' : 'M'}${coastX(y) - 14},${y} `;
    o.push(`<path d="${shore}" fill="none" stroke="${V ? INK : '#2f5d74'}" stroke-width="1.5" opacity=".45" stroke-dasharray="6 8"/>`);
    for (let i = 0; i < 70; i++) { const y = rnd() * H; const x = coastX(y) + 40 + rnd() * (W - coastX(y)); if (x < W - 30) o.push(art.wave(x, y, 0.8 + rnd() * 0.6)); }
    // sea serpent and ship
    o.push(`<g transform="translate(2620,820)"><path class="serpent" d="M-60,0 c10,-40 30,-40 40,0 c10,-40 30,-40 40,0 c10,-50 40,-50 44,-14 l14,-4 -10,12" fill="none" stroke="${V ? '#3d4a3a' : '#2f5a4a'}" stroke-width="11" stroke-linecap="round"/><path d="M-60,0 c10,-40 30,-40 40,0 c10,-40 30,-40 40,0" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/></g>`);
    o.push(`<g class="ship" transform="translate(2560,1380)"><path d="M-46,0 h92 l-14,22 h-64z" fill="#7a4a26" stroke="${INK}" stroke-width="3"/><path d="M0,0 v-80" stroke="${INK}" stroke-width="3"/><path d="M2,-76 q34,24 0,64z" fill="#f3e6c6" stroke="${INK}" stroke-width="2.5"/><path d="M-2,-70 q-28,20 0,52z" fill="#efe2c4" stroke="${INK}" stroke-width="2.5"/><path d="M0,-80 h18 l-4,5 4,5 h-18" fill="#8e2a1e"/></g>`);
    // river from the northern mountains to the sea
    const river = 'M820,300 C860,420 980,430 1010,560 S900,760 1000,820 S1240,760 1300,900 S1220,1100 1500,1080 S1820,1060 1900,1140 S2160,1220 2300,1180 S2420,1120 2560,1110';
    o.push(`<path d="${river}" fill="none" stroke="${SP ? INK : '#4f7f93'}" stroke-width="${SP ? 20 : 22}" stroke-linecap="round" opacity=".85"/><path d="${river}" fill="none" stroke="${SP ? SP.sea : '#8fb7c2'}" stroke-width="${SP ? 15 : 10}" stroke-linecap="round"/><path d="${river}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="14 18" opacity=".35"/>`);
    // lake near the oracle
    o.push(`<ellipse cx="2300" cy="380" rx="120" ry="58" fill="${V ? SP.sea : '#8fb7c2'}" stroke="${INK}" stroke-width="2.5" filter="url(#rough)"/>${V ? [0.75, 0.5].map((k) => `<ellipse cx="2300" cy="380" rx="${120 * k}" ry="${58 * k}" fill="none" stroke="${INK}" stroke-width="1" opacity=".4"/>`).join('') : ''}`);
    // mountains along the north
    const mts = [];
    for (let x = 120; x < 2350; x += 70 + rnd() * 40) { const y = 230 + rnd() * 90 + (x > 1200 && x < 1800 ? 30 : 0); if (!near(x, y, 170)) mts.push([x, y, 0.7 + rnd() * 0.7]); }
    for (let x = 60; x < 600; x += 80) { const y = 420 + rnd() * 160; if (!near(x, y, 170)) mts.push([x, y, 0.5 + rnd() * 0.5]); }
    mts.sort((a, b) => a[1] - b[1]).forEach(([x, y, s]) => o.push(art.mountain(x, y, s, s > 1)));
    // a sleeping dragon on the mountain ridge (just ink)
    o.push(`<g transform="translate(1900,190) scale(1.15)" opacity=".9"><path d="M-120,30 c30,-50 70,-30 90,-10 c20,-40 60,-50 80,-20 c20,-30 60,-10 70,20 c-20,-10 -40,-6 -60,6 c-40,-10 -80,0 -100,10 c-30,-10 -60,-12 -80,-6z" fill="${V ? '#6b4a34' : '#7a3324'}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M-30,-10 l-30,-60 l50,34 M40,-30 l10,-70 l30,64" fill="${V ? '#5a3a28' : '#8e2a1e'}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M120,20 c16,-6 30,0 38,10 l-14,4" fill="#7a3324" stroke="${INK}" stroke-width="2.5"/><circle cx="146" cy="22" r="2.6" fill="#ffe08a"/>
      <path d="M-120,30 c-30,10 -50,0 -64,-14 c4,14 -6,26 -14,30" fill="none" stroke="#7a3324" stroke-width="7" stroke-linecap="round"/></g>`);
    // roads
    const [r1, r2] = roadPath();
    if (V) [r1, r2].forEach((d) => o.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round" opacity=".85"/><path d="${d}" fill="none" stroke="#d9c194" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="1 9" stroke-linecap="round" opacity=".55"/>`));
    else [r1, r2].forEach((d) => o.push(`<path d="${d}" fill="none" stroke="#b08a55" stroke-width="20" stroke-linecap="round" opacity=".5"/><path d="${d}" fill="none" stroke="#7a5a30" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`));
    // bridges exactly where each road crosses the river, turned to follow the road
    crossings(river, [r1, r2]).forEach(({ x, y, a }) => o.push(`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${a.toFixed(1)})">${V
      ? `<path d="M-32,-13 h64 v26 h-64z" fill="#c9b68c" stroke="${INK}" stroke-width="2.4"/>${[-24, -16, -8, 0, 8, 16, 24].map((v) => `<path d="M${v},-13 v26" stroke="${INK}" stroke-width="1" opacity=".55"/>`).join('')}<path d="M-36,-13 h72 M-36,13 h72" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>${[-30, 30].map((v) => `<path d="M${v},-17 v8 M${v},9 v8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`).join('')}`
      : `<rect x="-30" y="-16" width="60" height="32" rx="4" fill="#a37b45" stroke="${INK}" stroke-width="2.5"/>${[-20, -10, 0, 10, 20].map((v) => `<path d="M${v},-16 v32" stroke="${INK}" stroke-width="1.2"/>`).join('')}`}</g>`));
    // forests, hills and fields
    const flora = [];
    const forest = (cx, cy, r, n, kind) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r; const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.7; if (!near(x, y, 120) && !inSea(x + 40, y) && x > 40 && y > 360 && y < H - 40) flora.push([y, kind === 'pine' || (kind === 'mix' && rnd() < 0.5) ? art.pine(x, y, 0.8 + rnd() * 0.5) : art.oak(x, y, 0.8 + rnd() * 0.5)]); } };
    forest(250, 700, 190, 42, 'pine'); forest(2080, 830, 220, 50, 'mix'); forest(1900, 480, 170, 34, 'pine'); forest(900, 1620, 260, 46, 'oak'); forest(250, 1650, 200, 34, 'mix'); forest(1640, 1620, 200, 30, 'oak'); forest(1250, 640, 110, 14, 'oak'); forest(2400, 980, 120, 16, 'pine');
    for (let i = 0; i < 18; i++) { const x = 200 + rnd() * 2100, y = 700 + rnd() * 1100; if (!near(x, y, 150) && !inSea(x + 80, y)) flora.push([y, art.hill(x, y, 0.6 + rnd() * 0.6)]); }
    flora.sort((a, b) => a[0] - b[0]).forEach((f) => o.push(f[1]));
    // tiny houses (a village by the board)
    [[1520, 1390], [1580, 1350], [1250, 1420], [1170, 1360]].forEach(([x, y]) => o.push(`<g transform="translate(${x},${y})"><path d="M-14,0 v-16 h28 v16z" fill="${V ? '#e6d6b0' : '#efe2c4'}" stroke="${INK}" stroke-width="2"/><path d="M-18,-15 l18,-14 l18,14z" fill="${V ? '#7a5a3a' : '#8e2a1e'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${V ? `<path d="M-10,-18 l6,-5 M-4,-18 l8,-7 M4,-18 l6,-5 M-4,0 v-8 h6 v8 M-13,-8 h28" stroke="${INK}" stroke-width="1" opacity=".7" fill="none"/>` : ''}</g>`));
    // start signpost
    o.push(`<g transform="translate(${START.x - 70},${START.y + 10})"><path d="M0,0 v-60" stroke="#5a3a20" stroke-width="6"/><path d="M-4,-58 h56 l10,9 -10,9 h-56z" fill="#c9a66c" stroke="${INK}" stroke-width="2.4"/><text x="24" y="-44" font-family="Cinzel" font-weight="700" font-size="12" fill="${INK}" text-anchor="middle">START</text></g>`);
    // compass rose
    o.push(`<g transform="translate(2460,330)" class="compass"><circle r="70" fill="none" stroke="${INK}" stroke-width="2"/><circle r="58" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="3 5"/>
      ${[0, 90, 180, 270].map((a) => `<path d="M0,-80 L12,0 L0,12 L-12,0Z" fill="${a ? (V ? '#e6d6b0' : '#efe2c4') : (V ? '#6e2a1a' : '#8e2a1e')}" stroke="${INK}" stroke-width="2" transform="rotate(${a})"/>`).join('')}
      ${[45, 135, 225, 315].map((a) => `<path d="M0,-48 L7,0 L-7,0Z" fill="${V ? '#a8823c' : '#c9952f'}" stroke="${INK}" stroke-width="1.5" transform="rotate(${a})"/>`).join('')}<text y="-90" text-anchor="middle" font-family="Cinzel" font-weight="900" font-size="22" fill="${INK}">N</text></g>`);
    // title cartouche
    o.push(`<g transform="translate(560,140)"><path d="M-330,-60 h660 q-20,60 0,120 h-660 q20,-60 0,-120z" fill="#f6ead0" stroke="${INK}" stroke-width="3"/><path d="M-312,-48 h624 q-14,48 0,96 h-624 q14,-48 0,-96z" fill="none" stroke="#c9952f" stroke-width="2"/>
      <text y="-8" text-anchor="middle" font-family="Cinzel Decorative" font-weight="700" font-size="34" fill="#5a1f14">${esc(Q.realm || `The Realm of ${C.couple?.first || ''} & ${C.couple?.second || ''}`)}</text>
      <text y="30" text-anchor="middle" font-family="IM Fell English" font-style="italic" font-size="22" fill="${INK}">${esc(C.dateText || '')}</text></g>`);
    o.push(`<text x="2620" y="1040" font-family="IM Fell English" font-style="italic" font-size="30" fill="#1f3f50" opacity=".7" transform="rotate(-80 2620 1040)">The Sapphire Sea</text>`);
    o.push(`<text x="1700" y="300" font-family="IM Fell English" font-style="italic" font-size="26" fill="${INK}" opacity=".6">Here sleeps a dragon</text>`);
    o.push(`<text x="140" y="1840" font-family="IM Fell English" font-style="italic" font-size="22" fill="${INK}" opacity=".55">Whispering Woods</text>`);
    if (SP) { o.push('</g>'); o.push(`<rect class="paper" width="${W}" height="${H}" filter="url(#grain)" style="mix-blend-mode:multiply"/><rect class="paper" width="${W}" height="${H}" fill="url(#vig)"/>`); }
    // frame
    o.push(`<rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="${INK}" stroke-width="6"/><rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="#c9952f" stroke-width="2.5"/>`);
    o.push(`</svg>`);
    return o.join('');
  }

  /* The inked map is heavy to redraw (paper grain, ink wobble), so it is painted once into a
     picture and only the moving bits (waves, ship, sea serpent) and the lettering stay live. */
  function bakeMap(art) {
    const live = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    live.setAttribute('viewBox', `0 0 ${W} ${H}`); live.setAttribute('width', W); live.setAttribute('height', H); live.setAttribute('class', 'map-live'); live.setAttribute('aria-hidden', 'true');
    const lift = new Set();
    art.querySelectorAll('text, .wave, .ship, .serpent').forEach((n) => { while (n.parentNode !== art && n.parentNode.hasAttribute('transform')) n = n.parentNode; lift.add(n); });
    const holder = document.createElement('div'); holder.className = 'map-art'; world.append(holder);
    const full = art.cloneNode(true);
    const fallback = () => { live.remove(); holder.replaceWith(document.importNode(full, true)); };
    lift.forEach((n) => { live.append(document.importNode(n, true)); n.remove(); });
    let paper = null;
    if (SP) {
      art.querySelectorAll('.paper').forEach((n) => n.remove());
      art.querySelectorAll('[filter="url(#wob)"]').forEach((n) => n.removeAttribute('filter'));
      paper = new Image(); paper.src = 'assets/paper-vellum.jpg';
    }
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(art)], { type: 'image/svg+xml' }));
    world.append(live);
    const img = new Image();
    img.onload = async () => {
      try {
        if (paper) await paper.decode().catch(() => {});
        const k = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2, Math.sqrt(16e6 / (W * H)));
        const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); c.className = 'map-art';
        const g = c.getContext('2d');
        if (paper && paper.naturalWidth) g.drawImage(paper, 0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        holder.replaceWith(c);
        window.dispatchEvent(new CustomEvent('quest:map-baked', { detail: c }));
      } catch (e) { fallback(); }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => { URL.revokeObjectURL(url); fallback(); };
    img.src = url;
  }

  /* ---------- Build the page ---------- */
  const world = $('#world'), vp = $('#viewport');
  world.style.width = W + 'px'; world.style.height = H + 'px';
  bakeMap(new DOMParser().parseFromString(drawWorld(), 'image/svg+xml').documentElement);
  document.body.classList.add('style-' + STYLE);
  const layer = document.createElement('div'); layer.className = 'places'; world.append(layer);
  PLACES.forEach((p) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'place-pin'; b.dataset.id = p.id;
    b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; b.style.zIndex = Math.round(p.y);
    b.setAttribute('aria-label', `${p.name}: ${p.hint}`);
    const art2 = `<svg viewBox="-110 -240 220 260" width="220" height="260" aria-hidden="true"><ellipse cx="0" cy="4" rx="80" ry="14" fill="#3a2614" opacity=".18"/>${building[p.id]()}</svg>`;
    b.innerHTML = `${art2}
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
  const miniInner = $('#mini-inner');
  // once the map is baked, the mini-map draws from the same picture
  window.addEventListener('quest:map-baked', (e) => { const c = document.createElement('canvas'); c.width = 400; c.height = Math.round(400 * H / W); c.getContext('2d').drawImage(e.detail, 0, 0, c.width, c.height); miniInner.replaceChildren(c); }, { once: true });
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
