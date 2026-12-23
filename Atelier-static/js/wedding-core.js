/*!
 * Wedding template core
 * Reads everything from window.WEDDING (config.js) and wires up:
 * intro invitation, text binding, countdown, walking couple, calendar,
 * schedule, gallery + lightbox, palette, FAQ, RSVP, QR seating lookup.
 * You should not need to edit this file. Edit config.js instead.
 */
(() => {
  'use strict';

  // The editor (edit-my-website.html) previews unsaved changes by passing them in window.name.
  // Only inside the editor's preview frame; replies are never sent from a preview.
  const C = (() => {
    try {
      if (window.top !== window && /[?&]preview=/.test(location.search) && window.name.startsWith('ss-preview:')) {
        const P = JSON.parse(window.name.slice(11));
        P.rsvp = { ...(P.rsvp || {}), provider: 'demo', endpoint: '' };
        if (P.seating) delete P.seating.source;
        return P;
      }
    } catch (e) { /* fall back to config.js */ }
    return window.WEDDING || {};
  })();
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const params = new URLSearchParams(location.search);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const get = (path, obj = C) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  const weddingDate = new Date(C.date);
  const guestName = (params.get('guest') || '').trim().slice(0, 80);

  /* ---------- Text binding ---------- */
  function bind() {
    Object.entries(C.theme || {}).forEach(([k, v]) => document.documentElement.style.setProperty(`--${k}`, v));
    $$('[data-text]').forEach((n) => { const v = get(n.dataset.text); if (v != null) n.textContent = v; });
    $$('[data-src]').forEach((n) => { const v = get(n.dataset.src); if (v) n.src = v; else if (n.dataset.optional != null) n.remove(); });
    $$('[data-poster]').forEach((n) => { const v = get(n.dataset.poster); if (v) n.poster = v; });
    $$('[data-href]').forEach((n) => { const v = get(n.dataset.href); if (v) n.href = v; else if (n.dataset.optional != null) n.remove(); });
    $$('[data-show-if]').forEach((n) => { const has = n.dataset.showIf.split('|').some((k) => { const v = get(k.trim()); return v && !(Array.isArray(v) && !v.length); }); if (!has) n.remove(); });
    const title = `${C.couple?.first} & ${C.couple?.second} · ${C.dateText}`;
    document.title = title;
    const meta = $('meta[name="description"]');
    if (meta) meta.content = `${C.couple?.first} & ${C.couple?.second} are getting married on ${C.dateText}. ${C.venue?.ceremony?.name || ''}`;
    if (C.monogram) { const icon = $('link[rel="icon"]'); if (icon) icon.href = C.monogram; }
    if (guestName) $$('[data-guest-name]').forEach((n) => { n.textContent = guestName; n.closest('[data-guest-greeting]')?.removeAttribute('hidden'); });
  }


  /* ---------- Monogram drawn from the couple's initials ----------
   * Used when config.js leaves `monogram` empty. It draws couple.initials
   * in the design's own fonts and colour, so the seal, header and closing
   * always match the couple's names. Set `monogram` to a PNG to use your own. */
  const monoTargets = () => $$('[data-src="monogram"]');
  function autoMonogram() {
    if (C.monogram) return;
    const css = getComputedStyle(document.documentElement);
    const v = (k) => css.getPropertyValue(k).trim();
    const M = C.monogramStyle || {};
    const color = M.color || v('--gold') || '#a98445';
    const font = M.font || v('--display') || v('--serif') || 'Georgia, serif';
    const ampFont = M.ampFont || v('--script') || font;
    document.documentElement.style.setProperty('--mono-color', color);
    const raw = String(C.couple?.initials || `${(C.couple?.first || ' ')[0]} & ${(C.couple?.second || ' ')[0]}`);
    const parts = raw.split(/&|\+| and /i).map((x) => x.trim()).filter(Boolean);
    const a = (parts[0] || '').toUpperCase(), b = (parts[1] || '').toUpperCase();
    const hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const mix = (c, t, k) => `rgb(${c.map((x, i) => Math.round(x + (t[i] - x) * k)).join(',')})`;
    const draw = () => {
      const S = 640, cv = document.createElement('canvas'); cv.width = cv.height = S;
      const g = cv.getContext('2d');
      let base; try { base = hex(color); } catch (e) { base = [169, 132, 69]; }
      const grad = g.createLinearGradient(0, 80, S, S - 80);
      grad.addColorStop(0, mix(base, [255, 255, 255], .25)); grad.addColorStop(.4, mix(base, [0, 0, 0], .05)); grad.addColorStop(.62, mix(base, [255, 255, 255], .3)); grad.addColorStop(1, mix(base, [0, 0, 0], .18));
      g.strokeStyle = grad; g.fillStyle = grad;
      if (M.ring !== false) {
        g.lineWidth = 7; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 14, 0, Math.PI * 2); g.stroke();
        g.lineWidth = 2.4; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 30, 0, Math.PI * 2); g.stroke();
      }
      const big = 250, amp = 200, wt = M.weight || 500;
      g.textBaseline = 'alphabetic';
      g.font = `${wt} ${big}px ${font}`; const wa = g.measureText(a).width, wb = g.measureText(b).width;
      g.font = `400 ${amp}px ${ampFont}`; const wm = b ? g.measureText('&').width : 0;
      const gap = b ? 6 : 0, total = wa + wm + wb + gap * 2, fit = Math.min(1, 430 / total);
      g.save(); g.translate(S / 2, S / 2 + big * .34 * fit); g.scale(fit, fit);
      let x = -total / 2;
      g.font = `${wt} ${big}px ${font}`; g.fillText(a, x, 0); x += wa + gap;
      if (b) { g.font = `400 ${amp}px ${ampFont}`; g.fillText('&', x, -big * .06); x += wm + gap; g.font = `${wt} ${big}px ${font}`; g.fillText(b, x, 0); }
      g.restore();
      const url = cv.toDataURL('image/png');
      monoTargets().forEach((n) => { n.src = url; });
      const icon = $('link[rel="icon"]'); if (icon) icon.href = url;
    };
    draw();
    if (document.fonts) {
      Promise.all([document.fonts.load(`400 100px ${font}`, a + b), document.fonts.load(`400 100px ${ampFont}`, '&')]).then(draw, draw);
      document.fonts.ready.then(draw);
    }
  }

  /* ---------- Intro invitation ---------- */
  function intro() {
    const box = $('[data-intro]');
    if (!box) return;
    const skip = params.has('skipintro') || C.invitation?.showIntro === false;
    const finish = () => {
      box.classList.add('is-done');
      document.documentElement.classList.remove('intro-lock');
      const v = $('video', box); if (v) setTimeout(() => v.pause(), 900);
      setTimeout(() => box.setAttribute('hidden', ''), 1100);
      $('#main')?.focus({ preventScroll: true });
    };
    if (skip) { box.setAttribute('hidden', ''); return; }
    document.documentElement.classList.add('intro-lock');
    const timing = (box.dataset.timing || '900,1700,3600').split(',').map(Number);
    let opened = false;
    const open = () => {
      if (opened) return; opened = true;
      box.classList.add('is-opening');
      setTimeout(() => box.classList.add('is-out'), reduceMotion ? 0 : timing[0]);
      setTimeout(() => box.classList.add('is-read'), reduceMotion ? 0 : timing[1]);
      if (box.dataset.autoEnter !== 'false') setTimeout(() => { if (!box.classList.contains('is-done')) finish(); }, reduceMotion ? 300 : timing[2] + 2600);
    };
    $$('[data-open-invite]', box).forEach((b) => b.addEventListener('click', open));
    $$('[data-enter-site]', box).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); opened ? finish() : (open(), setTimeout(finish, timing[2])); }));
    $$('[data-skip-intro]', box).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); finish(); }));
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') finish(); });
    const v = $('video', box);
    if (v && reduceMotion) v.removeAttribute('autoplay');
  }

  /* ---------- Countdown + walking couple ---------- */
  function countdown() {
    const fields = Object.fromEntries($$('[data-count]').map((f) => [f.dataset.count, f]));
    const scenes = $$('[data-walk-scene]');
    const doneMsg = $$('[data-countdown-done]');
    const walkDays = Number(C.walkingCouple?.days || 120);
    if (!Object.keys(fields).length && !scenes.length) return;
    const tick = () => {
      const left = Math.max(0, weddingDate - Date.now());
      const s = Math.floor(left / 1000);
      const parts = { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
      Object.entries(parts).forEach(([k, v]) => {
        const f = fields[k]; if (!f) return;
        const txt = String(v).padStart(k === 'days' ? Number(f.dataset.pad || 2) : 2, '0');
        if (f.textContent !== txt) { f.textContent = txt; f.classList.remove('tick'); void f.offsetWidth; f.classList.add('tick'); }
      });
      doneMsg.forEach((m) => { m.hidden = left > 0; });
      const progress = Math.min(1, Math.max(0, 1 - left / (walkDays * 86400000)));
      scenes.forEach((sc) => {
        sc.style.setProperty('--walk', progress.toFixed(4));
        sc.classList.toggle('is-close', progress > 0.92);
        sc.classList.toggle('is-met', left === 0);
      });
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Calendar ---------- */
  function calendar() {
    const start = weddingDate;
    const end = new Date(start.getTime() + (Number(C.durationHours || 6) * 3600000));
    const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const title = `${C.couple.first} & ${C.couple.second}'s Wedding`;
    const where = [C.venue?.ceremony?.name, C.venue?.ceremony?.address].filter(Boolean).join(', ');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Template//EN', 'BEGIN:VEVENT',
      `UID:${fmt(start)}-${norm(title).replace(/ /g, '-')}@wedding`, `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`, `SUMMARY:${title}`, `LOCATION:${where.replace(/,/g, '\\,')}`,
      `DESCRIPTION:${(C.invitation?.line2 || '').replace(/,/g, '\\,')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    $$('[data-calendar="ics"]').forEach((a) => {
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = `${norm(C.couple.first)}-${norm(C.couple.second)}-wedding.ics`;
    });
    $$('[data-calendar="google"]').forEach((a) => {
      a.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${fmt(start)}/${fmt(end)}&location=${encodeURIComponent(where)}`;
      a.target = '_blank'; a.rel = 'noopener';
    });
  }

  /* ---------- Lists ---------- */
  function lists() {
    $$('[data-render="venues"]').forEach((box) => {
      ['ceremony', 'reception'].forEach((k) => {
        const v = C.venue?.[k]; if (!v) return;
        box.append(el('article', 'w-venue', `
          <span class="w-venue-kind">${esc(v.label || k)}</span>
          <h3>${esc(v.name)}</h3>
          <p class="w-venue-time">${esc(v.time || '')}</p>
          <p class="w-venue-address">${esc(v.address || '')}</p>
          ${v.mapUrl ? `<a class="w-venue-map" href="${esc(v.mapUrl)}" target="_blank" rel="noopener">${esc(C.labels?.directions || 'Get directions')} <span aria-hidden="true">↗</span></a>` : ''}`));
      });
    });
    $$('[data-render="schedule"]').forEach((box) => {
      (C.schedule || []).forEach((s, i) => box.append(el('li', 'w-step', `
        <span class="w-step-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="w-step-time">${esc(s.time)}</span>
        <span class="w-step-body"><strong>${esc(s.title)}</strong>${s.note ? `<small>${esc(s.note)}</small>` : ''}</span>`)));
    });
    $$('[data-render="palette"]').forEach((box) => {
      (C.dressCode?.palette || []).forEach((p) => box.append(el('div', 'w-swatch', `<span class="w-swatch-chip" style="background:${esc(p.hex)}"></span><span class="w-swatch-name">${esc(p.name)}</span><small>${esc(p.hex)}</small>`)));
    });
    $$('[data-render="faq"]').forEach((box) => {
      (C.faq || []).forEach((f) => box.append(el('details', 'w-faq', `<summary>${esc(f.q)}</summary><p>${esc(f.a)}</p>`)));
    });
    $$('[data-render="party"]').forEach((box) => {
      (C.people || []).forEach((g) => box.append(el('article', 'w-party', `<h3>${esc(g.group)}</h3><ul>${g.names.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`)));
    });
    $$('[data-render="story"]').forEach((box) => {
      (C.story || []).forEach((s) => box.append(el('article', 'w-story', `<span class="w-story-when">${esc(s.when)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>`)));
    });

    $$('[data-render="registry"]').forEach((box) => {
      (C.registry?.items || []).forEach((r) => box.append(el('article', 'w-venue w-gift', `
          <span class="w-venue-kind">${esc(r.label || C.labels?.registry || 'Registry')}</span>
          <h3>${esc(r.name)}</h3>
          ${r.note ? `<p class="w-venue-address">${esc(r.note)}</p>` : ''}
          ${r.url ? `<a class="w-venue-map" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.linkText || C.labels?.viewRegistry || 'View registry')} <span aria-hidden="true">↗</span></a>` : ''}`)));
    });
    $$('[data-render="hotels"]').forEach((box) => {
      (C.stay?.hotels || []).forEach((h) => box.append(el('article', 'w-venue w-hotel', `
          <span class="w-venue-kind">${esc(h.label || C.labels?.hotel || 'Where to stay')}</span>
          <h3>${esc(h.name)}</h3>
          ${h.address ? `<p class="w-venue-address">${esc(h.address)}</p>` : ''}
          ${h.note ? `<p class="w-venue-note">${esc(h.note)}</p>` : ''}
          ${h.url ? `<a class="w-venue-map" href="${esc(h.url)}" target="_blank" rel="noopener">${esc(h.linkText || C.labels?.bookRoom || 'Book a room')} <span aria-hidden="true">↗</span></a>` : ''}`)));
    });
    $$('[data-render="tips"]').forEach((box) => {
      (C.stay?.tips || []).forEach((f) => box.append(el('details', 'w-faq', `<summary>${esc(f.q)}</summary><p>${esc(f.a)}</p>`)));
    });
    gallery();
  }

  function gallery() {
    const box = $('[data-render="gallery"]');
    if (!box) return;
    const items = C.gallery || [];
    items.forEach((g, i) => {
      const b = el('button', `w-photo w-photo-${i + 1}`, `<img src="${esc(g.src)}" alt="${esc(g.alt || g.caption || '')}" loading="lazy" /><span>${esc(g.caption || '')}</span>`);
      b.type = 'button';
      b.setAttribute('aria-label', `View photo: ${g.caption || i + 1}`);
      b.addEventListener('click', () => show(i));
      box.append(b);
    });
    const dlg = el('dialog', 'w-lightbox', `
      <button class="w-lb-close" type="button" aria-label="Close">×</button>
      <button class="w-lb-arrow w-lb-prev" type="button" aria-label="Previous photo">‹</button>
      <figure><img alt="" /><figcaption></figcaption></figure>
      <button class="w-lb-arrow w-lb-next" type="button" aria-label="Next photo">›</button>`);
    document.body.append(dlg);
    let cur = 0;
    function show(i) {
      cur = (i + items.length) % items.length;
      $('img', dlg).src = items[cur].src; $('img', dlg).alt = items[cur].alt || '';
      $('figcaption', dlg).textContent = items[cur].caption || '';
      if (!dlg.open) dlg.showModal();
    }
    $('.w-lb-close', dlg).onclick = () => dlg.close();
    $('.w-lb-prev', dlg).onclick = () => show(cur - 1);
    $('.w-lb-next', dlg).onclick = () => show(cur + 1);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  }

  /* ---------- RSVP ---------- */
  function rsvp() {
    const form = $('#rsvp-form');
    if (!form) return;
    const R = C.rsvp || {};
    const meal = $('[name="meal"]', form);
    if (meal) {
      if (R.mealOptions?.length) R.mealOptions.forEach((m) => meal.append(new Option(m, m)));
      else meal.closest('.w-field')?.remove();
    }
    const guests = $('[name="guests"]', form);
    if (guests) for (let i = 1; i <= Number(R.maxGuests || 2); i++) guests.append(new Option(String(i), String(i)));
    if (guestName && form.elements.name) form.elements.name.value = guestName;

    const attendingFields = $$('[data-if-attending]', form);
    const sync = () => {
      const yes = form.elements.attending?.value !== 'no';
      attendingFields.forEach((f) => { f.hidden = !yes; });
    };
    form.addEventListener('change', sync); sync();

    const status = $('[data-rsvp-status]', form.parentElement) || $('[data-rsvp-status]');
    const setStatus = (msg, kind) => { if (!status) return; status.textContent = msg; status.dataset.kind = kind || ''; };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      if (data.website) return; // honeypot
      delete data.website;
      data.submittedAt = new Date().toISOString();
      data.couple = `${C.couple.first} & ${C.couple.second}`;
      const btn = $('[type="submit"]', form);
      btn.disabled = true; setStatus(C.labels?.sending || 'Sending…');
      try {
        const provider = (R.provider || 'demo').toLowerCase();
        if (provider === 'php') {
          const res = await fetch(R.endpoint || 'api/rsvp.php', { method: 'POST', body: new URLSearchParams(data), headers: { Accept: 'application/json' } });
          const j = await res.json().catch(() => ({}));
          if (!res.ok || j.ok === false) throw new Error(j.error || 'Server error');
        } else if (provider === 'google-sheets' && R.endpoint) {
          await fetch(R.endpoint, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) });
        } else if (provider === 'formspree' && R.endpoint) {
          const res = await fetch(R.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
          if (!res.ok) throw new Error('Form service error');
        } else if (provider === 'email' && R.email) {
          const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n');
          location.href = `mailto:${R.email}?subject=${encodeURIComponent(`RSVP: ${data.name}`)}&body=${encodeURIComponent(body)}`;
        } else {
          const all = JSON.parse(localStorage.getItem('rsvp-demo') || '[]'); all.push(data);
          localStorage.setItem('rsvp-demo', JSON.stringify(all));
          await new Promise((r) => setTimeout(r, 700));
        }
        const yes = data.attending !== 'no';
        form.classList.add('is-sent');
        setStatus(yes ? (R.thanksYes || 'Thank you! We can’t wait to celebrate with you.') : (R.thanksNo || 'Thank you for letting us know. You will be missed!'), 'ok');
        form.reset(); sync();
      } catch (err) {
        setStatus(R.errorText || 'Sorry, something went wrong. Please try again or contact us directly.', 'error');
      } finally { btn.disabled = false; }
    });
  }

  /* ---------- QR codes ---------- */
  function qrSvg(text, { color = '#000', bg = '#fff', margin = 2 } = {}) {
    if (typeof window.qrcode !== 'function') return '';
    const q = window.qrcode(0, 'M'); q.addData(text, 'Byte'); q.make();
    const n = q.getModuleCount(); const size = n + margin * 2; let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + margin},${r + margin}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="${bg}"/><path d="${d}" fill="${color}"/></svg>`;
  }
  const siteBase = () => (C.siteUrl || location.href.split(/[?#]/)[0]).replace(/index\.html$/, '');
  const seatUrl = (name) => `${siteBase()}${name ? `?guest=${encodeURIComponent(name)}` : ''}#seating`;

  /* ---------- Seating lookup ---------- */
  async function loadSeating() {
    const src = C.seating?.source;
    if (src) {
      try { const r = await fetch(src, { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (Array.isArray(j.tables)) C.seating.tables = j.tables; } } catch (e) { /* keep config tables */ }
    }
    seating();
  }

  function seating() {
    const tables = C.seating?.tables || [];
    const index = [];
    tables.forEach((t) => t.guests.forEach((g) => index.push({ name: g, key: norm(g), table: t })));
    $$('[data-qr="seating"]').forEach((n) => {
      const css = getComputedStyle(n);
      n.innerHTML = qrSvg(seatUrl(''), { color: css.getPropertyValue('--qr-ink').trim() || '#111', bg: css.getPropertyValue('--qr-bg').trim() || '#fff' });
    });
    $$('[data-render="tables"]').forEach((box) => {
      tables.forEach((t) => box.append(el('div', 'w-table', `<span class="w-table-no">${esc(t.table)}</span><span class="w-table-name">${esc(t.name || '')}</span><span class="w-table-count">${t.guests.length} ${esc(C.labels?.seats || 'guests')}</span>`)));
    });

    const form = $('#seat-form');
    if (!form) return;
    const input = $('input', form);
    const out = $('#seat-result');
    const list = $('#seat-suggest');
    const render = (match) => {
      $$('.w-table').forEach((t, i) => t.classList.toggle('is-active', match && tables[i] === match.table));
      if (!match) { out.innerHTML = ''; return; }
      const mates = match.table.guests.filter((g) => g !== match.name);
      out.innerHTML = `
        <div class="w-seat-card">
          <span class="w-seat-hello">${esc(C.seating?.foundText || 'Welcome,')} ${esc(match.name)}</span>
          <span class="w-seat-label">${esc(C.labels?.table || 'Table')}</span>
          <span class="w-seat-no">${esc(match.table.table)}</span>
          ${match.table.name ? `<span class="w-seat-tname">${esc(match.table.name)}</span>` : ''}
          ${mates.length ? `<span class="w-seat-mates">${esc(C.labels?.sharing || 'Sharing your table')}: ${mates.map(esc).join(', ')}</span>` : ''}
        </div>`;
    };
    const find = (q) => {
      const k = norm(q); if (k.length < 2) return [];
      const exact = index.filter((g) => g.key === k);
      if (exact.length) return exact;
      const words = k.split(' ');
      return index.filter((g) => words.every((w) => g.key.split(' ').some((p) => p.startsWith(w))));
    };
    const suggest = () => {
      const res = find(input.value);
      list.innerHTML = '';
      if (input.value.trim().length >= 2 && res.length > 1) res.slice(0, 6).forEach((r) => {
        const b = el('button', 'w-suggest', esc(r.name)); b.type = 'button';
        b.onclick = () => { input.value = r.name; list.innerHTML = ''; render(r); };
        list.append(b);
      });
    };
    input.addEventListener('input', suggest);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = find(input.value);
      list.innerHTML = '';
      if (res.length === 1) render(res[0]);
      else if (res.length > 1) { render(null); suggest(); out.innerHTML = `<p class="w-seat-msg">${esc(C.seating?.manyText || 'A few guests match. Please choose your name.')}</p>`; }
      else { render(null); out.innerHTML = `<p class="w-seat-msg">${esc(C.seating?.notFoundText || 'We couldn’t find that name. Please check the spelling or ask our coordinator.')}</p>`; }
    });
    if (guestName) {
      input.value = guestName;
      const res = find(guestName);
      if (res.length === 1) render(res[0]);
    }
  }

  /* ---------- Small UI ---------- */
  function ui() {
    const toggle = $('[data-menu-toggle]');
    const nav = $('[data-menu]');
    toggle?.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open)); nav?.classList.toggle('is-open', open);
    });
    nav?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { toggle?.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }));
    const header = $('[data-header]');
    if (header) { const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 40); addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
    const reveals = $$('[data-reveal]');
    if ('IntersectionObserver' in window && !reduceMotion) {
      const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } }), { threshold: 0.12 });
      reveals.forEach((r) => io.observe(r));
    } else reveals.forEach((r) => r.classList.add('is-visible'));
  }

  window.WeddingCore = { qrSvg, seatUrl, norm, esc };

  document.addEventListener('DOMContentLoaded', () => {
    autoMonogram(); bind(); intro(); lists(); countdown(); calendar(); rsvp(); loadSeating(); ui();
    if (location.hash === '#seating' || location.hash === '#rsvp') {
      document.querySelector('[data-intro]')?.setAttribute('hidden', '');
      document.documentElement.classList.remove('intro-lock');
      setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 60);
    }
  });
})();
