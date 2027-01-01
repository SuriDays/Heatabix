// ================= 🌍 3D-WERELD PLUS (v101, Ricky 01-01: "voeg dit allemaal toe 1 voor 1") =================
// 1 dag/nacht + regen · 2 bots met een eigen leven · 3 live potjes op schermen · 4 Signature Move · 5 emotes · 6 element-krachten
// 7 Mijn Huis · 8 Hall of Legends · 9 Bijlmer + metro · 10 Daily Quest · 11 verzamelkaarten · 12 seizoensdecor · 13 lichte 3D-stand · 14 camera draaien
// Getallen (beloningen, kansen, tijden) zijn voorstel.
const WX = { lampK: 1, day: 0, wet: false, yaw: 0, zoom: 1, bub: [], fx: [], fw: [], conf: [], rain: [], snow: [], crowd: [], statues: [], cheerAt: 0, fps: { a: 0, n: 0 }, ptr: {}, twoF: false, tv: { seats: [7, 5, 6, 4], heat: 0, card: 0, at: 0, c: null, t: null }, netF: '', lastOrbQ: 0 };
try { WX.liteUser = localStorage.getItem('hx-3dlite') || 'auto'; } catch (e) { WX.liteUser = 'auto'; }
H3.lite = WX.liteUser === 'on';
const WX_CARDS = [['Heat', '🔥', '#c4161c'], ['Joker', '🃏', '#6a1b9a'], ['Ace', '🅰', '#1565c0'], ['Stop Heat', '🛑', '#b71c1c'], ['Symbol', '🔣', '#00838f'], ['O.P', '👑', '#c9a227'], ['Human', '🧍', '#6d4c41'], ['Demon', '😈', '#4a148c'], ['Angel', '😇', '#90caf9'], ['Devil', '👹', '#880e4f'], ['God', '🌟', '#f9a825'], ['Shine', '✨', '#26a69a']];
const WX_SPOTS = [['street', 230, 420], ['street', 1180, 650], ['street', 990, 380], ['street', 1400, 690], ['stadium', 120, 600], ['stadium', 800, 560], ['casino', 160, 590], ['casino', 750, 600], ['myhome', 690, 520], ['legends', 450, 560], ['bijlmer', 200, 480], ['bijlmer', 1450, 800]];
const WX_LINES = ['Heata la Heat!', 'Who\'s up for a game?', 'Did you see that 92 Heat?', 'Never throw a lone Joker…', 'Save the table!', 'Stadium tonight?', 'I knocked too early again 😅', 'Jump In!', 'Mopa is digging again…', 'Exodia is a myth. Or is it?', 'HeataCino pays out tonight 💰', 'Happy New Year! 🎆'];
const WX_QUESTS = [{ k: 'play', n: 2, t: 'Play 2 games' }, { k: 'win', n: 1, t: 'Win 1 game' }, { k: 'orb', n: 5, t: 'Grab 5 mana orbs in the world' }, { k: 'visit', n: 4, t: 'Visit 4 places (Stadium, HeataCino, Bijlmer, Hall of Legends, My Home)' }, { k: 'emote', n: 3, t: 'Do 3 emotes' }, { k: 'card', n: 1, t: 'Find 1 hidden card in the world' }, { k: 'power', n: 2, t: 'Use your element power 2 times' }];
const WX_LEG = [{ n: 'Vekk', x: 200, y: 300, t: '#1 Vekk — the very first Exodia ever, right after the 110 Heat record (Boesko slips).' }, { n: 'Ricky', x: 366, y: 250, t: '#2 Ricky — a true natural Exodia after 92 Heat (Mopa slips).' }, { n: 'Mopa', x: 533, y: 250, t: '#3 Mopa — through endless digging in the Glitch Era (Yeto slips).' }, { n: 'Mopa', x: 700, y: 300, t: '#4 Mopa — the second Glitch Era Exodia, Yeto slips again. After this came the dig limit of 5.' }];
const wxMix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const wxRnd = n => Math.random() * n;
function wxIs3() { return !!(W3.R && H3.on && !W3.failed && $('world').classList.contains('w3on')); }
function wxOut(S) { return !!S && (S.id === 'street' || S.id === 'bijlmer'); }

// ---------- 1 · dag/nacht op de echte tijd + weer ----------
function wxClock() { const d = new Date(); return (d.getHours() + d.getMinutes() / 60 + (WX.hOff || 0)) % 24; }
function wxDayK() { if (WX.forceDay != null) return WX.forceDay; const s = Math.sin((wxClock() - 6) / 12 * Math.PI); return Math.max(0, Math.min(1, (s + 0.2) / 0.55)); }
function wxWeather() { if (WX.forceW) return WX.forceW; let x = (Math.floor(Date.now() / 900000) * 2654435761) >>> 0; x ^= x >>> 13; x = (x * 2246822519) >>> 0; return x % 100 < 22 ? 'rain' : 'clear'; } // voorstel: 22% kans per kwartier
function wxSeason() { if (WX.forceSeason) return WX.forceSeason; const d = new Date(), m = d.getMonth() + 1, dd = d.getDate(); return { fw: (m === 12 && dd === 31) || (m === 1 && dd <= 2), snow: m === 12 || m <= 2, lamp: (m === 7 && dd === 1) || (m === 4 && dd === 27) }; }
function wxEnv(env, S) {
  const out = wxOut(S), k = wxDayK(); WX.day = k; WX.wet = out && wxWeather() === 'rain'; WX.lampK = out ? 1 - k * 0.75 : 1;
  if (S.id === 'myhome') Object.assign(env, { bg: h3Col('#1b1226'), fog: [0.1, 0.07, 0.13], amb: [1.04, 0.97, 0.92] });
  if (S.id === 'legends') Object.assign(env, { bg: h3Col('#120d04'), fog: [0.09, 0.07, 0.02], amb: [1.06, 0.98, 0.86] });
  if (!out) return env;
  let bg = wxMix(h3Col('#140f1c'), h3Col('#8ec5f0'), k), fog = wxMix([0.08, 0.06, 0.13], [0.62, 0.74, 0.86], k), amb = wxMix([0.8, 0.79, 1.0], [1.32, 1.26, 1.15], k);
  if (WX.wet) { bg = wxMix(bg, [0.25, 0.28, 0.34, 1], 0.55); fog = wxMix(fog, [0.3, 0.33, 0.38], 0.5); amb = amb.map(v => v * 0.82); }
  const an = (wxClock() - 6) / 12 * Math.PI; env.light = [Math.cos(an) * 0.7, 0.5 + Math.max(0, Math.sin(an)) * 0.5, 0.55];
  return Object.assign(env, { bg, fog, amb, fogD: S.id === 'bijlmer' ? 760 : env.fogD });
}

// ---------- 7 · 8 · 9 · nieuwe plekken ----------
function wxScenes(S) {
  S.myhome = { id: 'myhome', name: '🏠 My Home', w: 800, h: 620, spawn: { x: 400, y: 560 }, obst: [{ x: 0, y: 0, w: 800, h: 120 }, { x: 300, y: 300, w: 200, h: 120 }, { x: 65, y: 130, w: 100, h: 70 }, { x: 650, y: 125, w: 90, h: 60 }, { x: 630, y: 400, w: 130, h: 56 }], doors: [{ id: 'out', label: '🚪 Outside', x: 370, y: 588, w: 60, h: 30, to: 'street', from: 'home' }], tables: [], deco: [] };
  S.myhome.tables.push({ id: 'homeT', kind: 'stadium', x: 300, y: 300, w: 200, h: 120, chairs: [{ x: 360, y: 278, face: 'down' }, { x: 440, y: 278, face: 'down' }, { x: 530, y: 360, face: 'left' }, { x: 440, y: 446, face: 'up' }, { x: 360, y: 446, face: 'up', mine: true }, { x: 270, y: 360, face: 'right' }] });
  S.legends = { id: 'legends', name: '👑 Hall of Legends', w: 900, h: 700, spawn: { x: 450, y: 620 }, obst: [{ x: 0, y: 0, w: 900, h: 120 }, { x: 420, y: 420, w: 60, h: 40 }].concat(WX_LEG.map(l => ({ x: l.x - 32, y: l.y - 26, w: 64, h: 52 }))), doors: [{ id: 'out', label: '🚪 Outside', x: 420, y: 668, w: 60, h: 32, to: 'street', from: 'legends' }], tables: [], deco: [] };
  S.bijlmer = { id: 'bijlmer', name: '🏘 Bijlmer · Kraaiennest', w: 1600, h: 1000, spawn: { x: 1300, y: 480 }, obst: [{ x: 0, y: 0, w: 1600, h: 250 }, { x: 1200, y: 355, w: 200, h: 62 }, { x: 310, y: 630, w: 280, h: 140 }, { x: 560, y: 865, w: 280, h: 26 }], doors: [{ id: 'metro', label: '🚇 Metro', x: 1274, y: 420, w: 52, h: 24, to: 'metro', ex: 1300, ey: 452 }], tables: [], deco: [] };
  for (let x = 80; x < 1600; x += 160) S.bijlmer.obst.push({ x: x - 8, y: 332, w: 16, h: 16 });
  S.street.doors.push({ id: 'metro', label: '🚇 Metro', x: 1414, y: 520, w: 52, h: 30, to: 'metro', ex: 1440, ey: 560 });
}
function wxFloor(id) { // 2D-vloer (ook de 3D-grond): 1x gecachet
  const S = WD.scenes[id]; if (!S || ART.cache['room' + id]) return;
  artLayer('room' + id, S.w, S.h, g => {
    if (id === 'myhome') { for (let y = 0; y < S.h; y += 24) { g.fillStyle = (y / 24) % 2 ? '#6b4428' : '#74492b'; g.fillRect(0, y, S.w, 24); for (let x = ((y / 24) % 3) * 70; x < S.w; x += 210) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y, 2, 24); } g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y + 23, S.w, 1); }
      const rg = g.createRadialGradient(400, 360, 20, 400, 360, 200); rg.addColorStop(0, '#8e2430'); rg.addColorStop(1, '#5a1420'); g.fillStyle = rg; rr(g, 220, 250, 360, 220, 30); g.fill(); g.strokeStyle = '#ffd166'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#3a2a55'; g.fillRect(0, 0, S.w, 120); }
    if (id === 'legends') { for (let x = 0; x < S.w; x += 50) for (let y = 0; y < S.h; y += 50) { g.fillStyle = ((x + y) / 50) % 2 ? '#2a2418' : '#1a150c'; g.fillRect(x, y, 50, 50); } g.strokeStyle = 'rgba(255,209,102,.18)'; g.lineWidth = 1; for (let x = 0; x < S.w; x += 50) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S.h); g.stroke(); }
      g.fillStyle = '#7a1620'; g.fillRect(410, 300, 80, S.h); g.strokeStyle = '#ffd166'; g.lineWidth = 3; g.strokeRect(410, 300, 80, S.h); g.fillStyle = '#5a4300'; g.fillRect(0, 0, S.w, 120); }
    if (id === 'bijlmer') { g.fillStyle = '#3f7a3a'; g.fillRect(0, 0, S.w, S.h); const R = rnd(21); for (let k = 0; k < 3000; k++) { g.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.07)'; g.fillRect(R() * S.w, R() * S.h, 2, 2); }
      g.fillStyle = '#2a2930'; g.fillRect(0, 300, S.w, 90); g.fillStyle = '#8d8a92'; g.fillRect(0, 520, S.w, 40); g.fillRect(1260, 380, 80, 160); g.fillRect(760, 520, 40, 480);
      g.fillStyle = '#2f7fb8'; g.beginPath(); g.ellipse(450, 700, 150, 80, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#c0622e'; g.fillRect(930, 640, 240, 150); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(940, 650, 220, 130); g.beginPath(); g.moveTo(1050, 650); g.lineTo(1050, 780); g.stroke(); g.beginPath(); g.arc(1050, 715, 22, 0, 7); g.stroke();
      g.fillStyle = '#b9ac86'; g.fillRect(0, 0, S.w, 250); }
  });
}
function wxLoad(id) {
  WX.bub = []; WX.fx = []; WX.crowd = []; WX.statues = []; WX.conf = [];
  if (['myhome', 'legends', 'bijlmer'].indexOf(id) >= 0) wxFloor(id);
  const pool = (typeof ownNames === 'function' ? BOTS.map((b, i) => ownNames()[i] || b) : BOTS.slice()).filter(n => n && n !== (WD.P && WD.P.name));
  if (id === 'street') WD.npcs.forEach((e, i) => { e.role = i < 2 ? 'talk' : i === 2 ? 'visit' : null; e.roleT = 20 + wxRnd(20); e.talkI = i; });
  if (id === 'bijlmer') pool.slice(0, 6).forEach((n, i) => { const e = mkEnt(n, avOf(n), 200 + i * 230, 470 + (i % 3) * 110); e.wander = true; if (i < 2) { e.role = 'talk'; e.talkI = i; e.roleT = 30; } WD.npcs.push(e); });
  if (id === 'stadium') for (let r = 0; r < 4; r++) for (let k = 0; k < 7 - (r === 3 ? 2 : 0); k++) { const n = pool[(r * 7 + k) % pool.length] || 'Fan', e = mkEnt(n, Object.assign({}, avOf(n), { topC: (r * 3 + k) % 6 }), 140 + k * 105 + (r % 2) * 50, 130 - r * 20); e.h3y = 16 + 28 * r; e.dir = 'down'; e.seed = r * 7 + k; WX.crowd.push(e); }
  if (id === 'legends') { let my = []; try { my = JSON.parse(localStorage.getItem('hx-mylegends') || '[]'); } catch (e) {} WX.myLeg = my.slice(0, 4).map((l, i) => ({ t: l.t, d: l.d, x: [290, 610, 160, 740][i], y: [560, 560, 620, 620][i] })); WX.myLeg.forEach(l => { const e = mkEnt((WD.P && WD.P.name) || 'You', WD.av, l.x, l.y); e.h3y = 26; e.dir = 'down'; e.tint = '#e9c46a'; e.em = { k: 'pose', perm: true }; WX.statues.push(e); }); }
  if (id === 'legends') WX_LEG.forEach(l => { const e = mkEnt(l.n, avOf(l.n), l.x, l.y); e.h3y = 26; e.dir = 'down'; e.tint = '#d9a93a'; e.em = { k: 'pose', perm: true }; WX.statues.push(e); });
  if (id === 'myhome' || id === 'legends' || id === 'bijlmer') $('wHint').textContent = { myhome: 'Your own home · tap a chair to play at your own table · 🏆 Exodia display left · 📋 Home menu right', legends: 'Tap a statue to read the legend · 📜 Legends Archive in the middle', bijlmer: 'Kraaiennest, Bijlmer — where Heatabix began (2018) · 🚇 Metro to travel' }[id];
  if (['stadium', 'casino', 'bijlmer', 'legends', 'myhome'].indexOf(id) >= 0) wxQ('visit', 1, id);
}
function wxEnter(d) {
  if (d.to === 'metro') { wxMetro(); return true; }
  if (d.to === 'home' || d.to === 'legends') { const id = d.to === 'home' ? 'myhome' : 'legends'; wFade(() => wLoad(id)); return true; }
  return false;
}
function wxMenu(title, list, cb) { const box = $('wGo'); box.innerHTML = '<b>' + title + '</b>' + list.map(([id, l]) => '<button data-go="' + id + '">' + l + '</button>').join('') + '<button data-go="x" class="x">✕</button>'; box.classList.add('show'); $('wHint').hidden = true; box.onclick = e => { const b = e.target.closest('button[data-go]'); if (!b) return; box.classList.remove('show'); $('wHint').hidden = false; if (b.dataset.go !== 'x') cb(b.dataset.go); }; }
function wxMetro() { // 🚇 metro: reis tussen de wijken
  const cur = WD.scene.id, L = [['bijlmer', '🏘 Bijlmer · Kraaiennest'], ['street', '🏙 HeataStreets'], ['stadium', '🏟 Stadium'], ['casino', '🎰 HeataCino'], ['myhome', '🏠 My Home'], ['legends', '👑 Hall of Legends']].filter(x => x[0] !== cur);
  wxMenu('🚇 Metro — where to?', L, id => { wToast('🚇 Next stop: ' + L.find(x => x[0] === id)[1].replace(/^\S+\s/, '')); WD.busy = true; setTimeout(() => { WD.busy = false; wFade(() => { wLoad(id, id === 'street' ? { x: 1440, y: 572 } : null); if (id === 'stadium') setTimeout(wStadMenu, 450); }); }, 700); });
}

// ---------- 10 · Daily Quest ----------
function wxDayN() { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
function wxQS() { let s = null; try { s = JSON.parse(localStorage.getItem('hx-quest') || 'null'); } catch (e) {} const dn = wxDayN(); if (!s || s.d !== dn) s = { d: dn, n: 0, done: false, v: [], streak: s ? (s.done && s.d === dn - 1 ? s.streak : 0) : 0 }; return s; }
function wxQ(k, amt, tag) { try { const s = wxQS(), q = WX_QUESTS[s.d % WX_QUESTS.length]; if (s.done || q.k !== k) return; if (k === 'visit') { if (s.v.indexOf(tag) >= 0) return; s.v.push(tag); }
  s.n = Math.min(q.n, s.n + (amt || 1)); if (s.n >= q.n) { s.done = true; s.streak = (s.streak || 0) + 1; MANA.v = Math.min(MANA.max, MANA.v + 50); manaSave(); setTimeout(() => wToast('🏆 Daily Quest done! +50 mana · streak ' + s.streak), 900); if (WD.P) { burst(WD.P.x, WD.P.y - 30, '#ffd166', 40, 140); ring(WD.P.x, WD.P.y, '#ffd166', 120); } }
  localStorage.setItem('hx-quest', JSON.stringify(s)); } catch (e) {} }
function wxQuestPanel() { const s = wxQS(), q = WX_QUESTS[s.d % WX_QUESTS.length], col = wxCol();
  ask([{ k: 'a', t: '📜 Daily Quest — ' + q.t + '\n' + (s.done ? '✅ Done! Come back tomorrow for a new one.' : 'Progress: ' + s.n + ' / ' + q.n) + '\nReward: +50 mana (proposal) · 🔥 streak: ' + (s.streak || 0) + ' day(s)\n🃏 Hidden cards found: ' + col.length + ' / ' + WX_CARDS.length, o: [['ok', s.done ? '👍 Nice' : '💪 Let\'s go']] }], () => {}); }

// ---------- 11 · verzamelkaarten ----------
function wxCol() { try { return JSON.parse(localStorage.getItem('hx-col') || '[]'); } catch (e) { return []; } }
function wxPick(i) { const c = wxCol(); if (c.indexOf(i) >= 0) return; c.push(i); try { localStorage.setItem('hx-col', JSON.stringify(c)); } catch (e) {} const [nm, em] = WX_CARDS[i];
  const [, x, y] = WX_SPOTS[i]; burst(x, y - 20, '#ffd166', 30, 120); ring(x, y, '#ffd166', 80); wToast('🃏 Found: ' + em + ' ' + nm + ' (' + c.length + '/' + WX_CARDS.length + ')'); wxQ('card');
  if (c.length === WX_CARDS.length) { MANA.v = MANA.max; manaSave(); setTimeout(() => wToast('🌟 All ' + WX_CARDS.length + ' cards found! Heatadex Collector · mana full'), 2300); } }
function wxCardTex(R, i) { const [nm, em, col] = WX_CARDS[i]; return h3Tex(R, 'wxc|' + i, 96, 134, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, shade(col, 30)); g.addColorStop(1, shade(col, -30)); x.fillStyle = g; rr(x, 2, 2, w - 4, h - 4, 10); x.fill(); x.strokeStyle = '#ffd166'; x.lineWidth = 4; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '52px system-ui'; x.fillText(em, w / 2, h * 0.44); x.font = '900 15px Barlow, system-ui'; x.fillStyle = '#fff'; x.fillText(nm, w / 2, h * 0.84); }); }

// ---------- 5 · emotes · 6 · element-krachten ----------
function wxEmote(k) { const P = WD.P; if (!P || P.chair) return; if (k === 'sig') return wxSig('⭐ SIGNATURE'); P.em = { k, t0: WD.t }; if (k === 'wave') P.act = { t0: WD.t };
  WX.netF = k + ':' + (Date.now() % 1e6); WX.bub.push({ e: P, x: { wave: '👋 Hey!', dance: '💃 🎶', cheer: '🙌 Yeah!', heat: '🔥 HEAT!' }[k], t0: WD.t }); if (k === 'heat') wxPower(P, 'vuur', true); wxQ('emote');
  WD.npcs.forEach(e => { if (Math.hypot(e.x - P.x, e.y - P.y) < 200 && !e.chair && Math.random() < 0.6) { faceTo(e, P.x - e.x, P.y - e.y); e.em = { k: k === 'dance' ? 'dance' : 'cheer', t0: WD.t + wxRnd(0.4) }; } }); }
function wxEmoteMenu() { wxMenu('😀 Emote', [['wave', '👋 Wave'], ['dance', '💃 Dance'], ['cheer', '🙌 Cheer'], ['heat', '🔥 Heat! pose'], ['sig', '⭐ Signature Move']], wxEmote); }
function wxPower(e, el, small) { WX.fx.push({ k: el || 'vuur', e, t0: WD.t, small: !!small }); if (e === WD.P && !small) { WX.netF = 'p' + (el || 'v')[0] + ':' + (Date.now() % 1e6); wxQ('power'); } }
function wxRemoteF(e, f) { const k = String(f).split(':')[0]; if (k[0] === 'p') { wxPower(e, { v: 'vuur', w: 'water', a: 'aarde', l: 'lucht' }[k[1]] || 'vuur'); return; } e.em = { k, t0: WD.t }; if (k === 'heat') wxPower(e, 'vuur', true); WX.bub.push({ e, x: { wave: '👋', dance: '💃', cheer: '🙌', heat: '🔥 HEAT!' }[k] || '✨', t0: WD.t }); }
function wxFxDraw(R, f, glow) {
  const k = (WD.t - f.t0) / (f.small ? 1.4 : 2.2); if (k > 1 || k < 0) return k < 0; const x = f.e ? f.e.x : f.x, z = f.e ? f.e.y : f.z, A = 1 - k, sc = f.small ? 0.6 : 1, n = H3.lite ? 0.5 : 1;
  if (f.k === 'vuur') for (let i = 0; i < 28 * n; i++) { const a = i / (28 * n) * 6.283 + WD.t * 4, r = (24 + k * 34 + Math.sin(i * 1.7) * 6) * sc, y = (i * 7 + WD.t * 90) % 90; h3Bill(R, x + Math.cos(a) * r, 8 + y * sc, z + Math.sin(a) * r, (18 - y / 8) * sc, (22 - y / 6) * sc, i % 3 ? [1, 0.42, 0.08, A * 0.9] : [1, 0.86, 0.3, A * 0.9], { tex: glow, add: true, noDepth: true }); }
  if (f.k === 'water') { [0, 0.25].forEach(d => { const kk = Math.max(0, k - d); if (kk > 0) h3Draw(R, 'quad', M4.trs(x, 1.6, z, 0, (30 + kk * 280) * sc, (20 + kk * 170) * sc, 1, -Math.PI / 2), [0.45, 0.8, 1, (1 - kk) * 0.8], { tex: glow, add: true, noDepth: true, flat: true }); });
    for (let i = 0; i < 24 * n; i++) { const a = i / (24 * n) * 6.283, r = k * 130 * sc; h3Bill(R, x + Math.cos(a) * r, 6 + Math.sin(k * Math.PI) * 52 * sc, z + Math.sin(a) * r * 0.7, 9, 9, [0.6, 0.88, 1, A], { tex: glow, add: true, noDepth: true }); } }
  if (f.k === 'aarde') for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, hh = k < 0.7 ? Math.min(1, k * 4) : (1 - k) / 0.3, rx = x + Math.cos(a) * 52 * sc, rz = z + Math.sin(a) * 40 * sc; h3Draw(R, 'box', M4.trs(rx, hh * 16 * sc, rz, a, 15 * sc, 34 * hh * sc + 1, 15 * sc, 0.2, 0.15), h3Col(i % 2 ? '#7a5a3a' : '#5d4630'), { outline: 0.6 }); h3Bill(R, rx, 4, rz, 30, 16, [0.75, 0.6, 0.4, A * 0.5], { tex: glow, noDepth: true }); }
  if (f.k === 'lucht') for (let i = 0; i < 34 * n; i++) { const y = (i * 9 + WD.t * 130) % 140, a = i * 0.7 + WD.t * 8, r = (10 + y * 0.4) * sc; h3Bill(R, x + Math.cos(a) * r, y * sc, z + Math.sin(a) * r, 14 * sc, 4, [0.85, 0.97, 1, A * 0.75], { tex: glow, add: true, noDepth: true }); }
  return true;
}

// ---------- 4 · Signature Move (filmisch, met eigen 3D-scherm) ----------
function wxSig(label) {
  try { let box = $('wxSig'); if (!box) { box = document.createElement('div'); box.id = 'wxSig'; box.innerHTML = '<canvas></canvas><b></b><small>tap to skip</small>'; document.body.appendChild(box); }
    const cv = box.querySelector('canvas'); if (!WX.sigR) WX.sigR = h3Init(cv); const R = WX.sigR; if (!R) return;
    const av = WD.av || (typeof AVD !== 'undefined' ? AVD : {}), e = { av, x: 0, y: 0, dir: 'down', seed: 1, em: { k: 'sig', t0: 0 }, name: 'me' }, el = (typeof elOf === 'function' && WD.P) ? elOf(WD.P) : 'vuur', col = h3Col(typeof elCol === 'function' ? elCol(el) : '#ff7a2a'), glow = h3Glow(R);
    box.querySelector('b').textContent = label; box.classList.add('show'); const t0 = performance.now(); let stop = false; box.onclick = () => { stop = true; };
    try { navigator.vibrate && navigator.vibrate([40, 60, 120]); } catch (x) {}
    const loop = () => { const t = (performance.now() - t0) / 1000; if (stop || t > 3.6) { box.classList.remove('show'); return; }
      const W = innerWidth, H = innerHeight, an = -0.9 + t * 0.45, d = 420 - Math.min(1, t / 1.6) * 170; e.em.t0 = 0.15;
      h3Frame(R, W, H, [Math.sin(an) * d, 95 - t * 8, Math.cos(an) * d], [0, 36, 0], 0.8, { bg: [0, 0, 0, 0], amb: [1.1, 1.05, 1.0], light: [0.4, 0.9, 0.6], pl: [0, 40, 30], plc: col.slice(0, 3), fogD: 3000 });
      h3Draw(R, 'quad', M4.trs(0, 0.5, 0, 0, 160 + Math.sin(t * 6) * 10, 160, 1, -Math.PI / 2), [col[0], col[1], col[2], 0.55], { tex: glow, add: true, noDepth: true, flat: true });
      h3Char(R, e, t);
      for (let i = 0; i < (H3.lite ? 30 : 60); i++) { const a = i / 60 * 6.283 + t * 3, r = 30 + ((i * 13 + t * 40) % 50), y = (i * 11 + t * 80) % 120; h3Bill(R, Math.cos(a) * r, y, Math.sin(a) * r, 8, 8, [col[0], col[1], col[2], 1 - y / 120], { tex: glow, add: true, noDepth: true }); }
      requestAnimationFrame(loop); }; loop();
  } catch (e) { console.warn('sig', e); }
}
window.__wxEnd = (G, me, watching) => { try { if (watching) return; wxQ('play'); if (G.winner === me) { wxQ('win'); WX.cheerAt = Date.now(); const kd = String(G.result && G.result.kind || ''); if (/exodia|heatabix/i.test(kd)) setTimeout(() => wxSig(/exodia/i.test(kd) ? '🌟 EXODIA!' : '🔥 HEATABIX!'), 700); } } catch (e) {} };

// ---------- 3 · live potjes op de schermen ----------
function wxTvTex(R) { const tv = WX.tv; if (tv.c && WD.t - tv.at < 0.5) return tv.t; tv.at = WD.t;
  if (Math.random() < 0.7) { const i = Math.floor(wxRnd(4)); tv.seats[i] = Math.max(1, Math.min(12, tv.seats[i] + (Math.random() < 0.55 ? -1 : 1))); } if (Math.random() < 0.3) tv.heat = tv.heat > 30 || Math.random() < 0.2 ? 0 : tv.heat + 2; tv.card = (tv.card + 1) % WX_CARDS.length;
  const c = tv.c || document.createElement('canvas'); c.width = 320; c.height = 170; const x = c.getContext('2d');
  x.fillStyle = '#05070c'; x.fillRect(0, 0, 320, 170); const g = x.createRadialGradient(160, 92, 10, 160, 92, 120); g.addColorStop(0, '#2f9a5e'); g.addColorStop(1, '#14502f'); x.fillStyle = g; x.beginPath(); x.ellipse(160, 95, 115, 52, 0, 0, 7); x.fill(); x.strokeStyle = '#c9a227'; x.lineWidth = 3; x.stroke();
  [[160, 36], [285, 95], [160, 154], [35, 95]].forEach(([sx, sy], i) => { x.fillStyle = 'rgba(0,0,0,.7)'; rr(x, sx - 24, sy - 11, 48, 22, 8); x.fill(); x.fillStyle = tv.seats[i] <= 1 ? '#ff4f4f' : '#fff'; x.font = '800 13px Barlow, system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🂠 ' + tv.seats[i], sx, sy + 1); });
  const [, em, cc] = WX_CARDS[tv.card]; x.fillStyle = cc; rr(x, 146, 74, 28, 40, 5); x.fill(); x.font = '20px system-ui'; x.fillText(em, 160, 95);
  x.fillStyle = '#e53935'; x.beginPath(); x.arc(14, 14, 6, 0, 7); x.fill(); x.font = '900 13px Barlow, system-ui'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText('LIVE · bots', 26, 15); if (tv.heat) { x.fillStyle = '#ff7a2a'; x.textAlign = 'right'; x.fillText('🔥 Heat ' + tv.heat, 312, 15); }
  x.textAlign = 'center'; x.fillStyle = '#ffd166'; x.fillText('▶ Tap to watch', 160, 163);
  tv.c = c; tv.t = h3TexFromCanvas(R, c, tv.t); return tv.t; }
function wxWatch() { try { WD.stadMenu = false; wHide(); const w = $('sWatch'); if (w) w.checked = true; $('setup').classList.add('show'); const b = $('sBots'); if (b) b.value = '5'; wToast('📺'); setTimeout(() => $('sGo').click(), 80); } catch (e) { console.log('watch', e); } }
const WX_TVS = [[140, 'Stadium'], [420, 'HeataCino']];

// ---------- tikken ----------
function wxTap(x, y, sx, sy) {
  if (WX.twoF) return true; const S = WD.scene, P = WD.P, is3 = wxIs3();
  if (S.id === 'street' && is3) for (const [tx] of WX_TVS) { const p = h3Proj(W3.R, tx, 300, 233), q = h3Proj(W3.R, tx + 85, 348, 233); if (Math.abs(sx - p[0]) < Math.abs(q[0] - p[0]) && Math.abs(sy - p[1]) < Math.abs(q[1] - p[1])) { wxWatch(); return true; } }
  const near = (ax, ay, r) => Math.hypot(x - ax, y - ay) < r, walkDo = (ax, ay, f) => { if (!goTo(P, ax, ay, false, f)) f(); };
  if (S.id === 'street' && near(610, 535, 44)) { walkDo(640, 560, wxQuestPanel); return true; }
  if (S.id === 'myhome') { if (near(115, 165, 70)) { walkDo(115, 225, () => ask([{ k: 'a', t: '🏆 Your Exodia display: Stop Heat · Human · Demon · Devil · Angel · God · O.P — the 7 cards of the Heat Exodia Ritual. Win with Exodia and your Signature Move plays.', o: [['ok', '👑 Nice']] }], () => {})); return true; }
    if (near(695, 160, 60)) { walkDo(695, 215, () => { wHide(); cityShow(); cityHome(); }); return true; } }
  if (S.id === 'legends') { for (const l of WX_LEG) if (near(l.x, l.y, 46)) { walkDo(l.x, l.y + 50, () => ask([{ k: 'a', t: '👑 ' + l.t, o: [['ok', '🙏 Respect'], ['arch', '📜 Open the Legends Archive']] }], a => { if (a.a === 'arch') legShow(); })); return true; }
    for (const l of (WX.myLeg || [])) if (near(l.x, l.y, 46)) { walkDo(l.x, l.y - 50, () => ask([{ k: 'a', t: '★ YOUR LEGEND — ' + l.t + ' (' + l.d + ')\nYour statue stands here forever.', o: [['ok', '👑']] }], () => {})); return true; }
    if (near(450, 440, 50)) { walkDo(450, 490, () => legShow()); return true; } }
  if (S.id === 'bijlmer') { if (near(700, 878, 70)) { wToast('🎨 HEATABIX · SINCE 2018 · BIJLMER'); return true; } if (near(1050, 715, 90)) { P.em = { k: 'cheer', t0: WD.t }; wToast('🏀 Swish!'); return false; } }
  return false;
}

// ---------- elke frame: leven in de stad ----------
function wxStep(dt) {
  const S = WD.scene, P = WD.P; if (!S || !P) return;
  // 13 · lichte stand automatisch als het hapert
  if (wxIs3() && WX.liteUser === 'auto' && !H3.lite) { WX.fps.a += dt; WX.fps.n++; if (WX.fps.a > 4) { if (WX.fps.a / WX.fps.n > 1 / 24) { H3.lite = true; wToast('🪶 Light 3D mode on — smoother on this device'); } WX.fps.a = 0; WX.fps.n = 0; } }
  // 2 · bots met een eigen leven
  WD.npcs.forEach(e => { if (!e.role) { if (S.id === 'street' && e.wander && Math.random() < dt * 0.02) { e.role = Math.random() < 0.5 ? 'visit' : 'talk'; e.roleT = 25 + wxRnd(15); } return; }
    e.roleT -= dt; if (e.roleT <= 0 && !e.hid) { e.role = null; e.wander = true; return; }
    if (e.role === 'talk') { const a = (e.talkI % 2 ? 0.5 : -0.5) + (S.id === 'bijlmer' ? Math.PI : 0), cx = S.id === 'bijlmer' ? 790 : 750, cz = S.id === 'bijlmer' ? 600 : 600, tx = cx + Math.cos(a + Math.PI / 2) * 60 * (e.talkI % 2 ? 1 : -1), tz = cz; e.wander = false;
      if (Math.hypot(e.x - tx, e.y - tz) > 8) { if (!e.path.length) goTo(e, tx, tz, false); } else { faceTo(e, cx - e.x, 0); if (Math.random() < dt * 0.35) { e.act = { t0: WD.t }; WX.bub.push({ e, x: WX_LINES[Math.floor(wxRnd(WX_LINES.length))], t0: WD.t }); } } }
    if (e.role === 'visit') { e.wander = false; if (e.hid) { e.hidT -= dt; if (e.hidT <= 0) { const d = S.doors[Math.floor(wxRnd(S.doors.length))], tx = d.ex != null ? d.ex : d.x + d.w / 2, ty = d.ey != null ? d.ey : d.y - 6; e.x = tx; e.y = ty + 8; e.hid = false; e.path = []; burst(e.x, e.y - 20, '#7ee0ff', 12, 70); e.role = null; e.wander = true; } return; }
      if (!e.vDoor) { const L = S.doors.filter(d => d.id !== 'metro'); e.vDoor = L[Math.floor(wxRnd(L.length))]; } const d = e.vDoor, tx = d.ex != null ? d.ex : d.x + d.w / 2, ty = d.ey != null ? d.ey : d.y - 6;
      if (Math.hypot(e.x - tx, e.y - ty) < 10) { e.hid = true; e.hidT = 8 + wxRnd(10); e.vDoor = null; burst(e.x, e.y - 20, '#ffd166', 10, 60); } else if (!e.path.length) { if (!goTo(e, tx, ty, Math.random() < 0.3)) { e.role = null; e.wander = true; } } } });
  WX.bub = WX.bub.filter(b => WD.t - b.t0 < 3.2 && !b.e.hid);
  // 11 · kaarten oprapen · 10 · orbs tellen
  WX_SPOTS.forEach(([sid, x, y], i) => { if (sid === S.id && Math.hypot(P.x - x, P.y - y) < 28 && wxCol().indexOf(i) < 0) wxPick(i); });
  WD.orbs.forEach(o => { if (o.off > 24.5 && !o._q) { o._q = 1; wxQ('orb'); } else if (o.off <= 0) o._q = 0; });
  // 12 · vuurwerk
  const se = wxSeason(), out = wxOut(S), cx = WD.cam.x, cz = WD.cam.y - 30;
  if (out && se.fw && Math.random() < dt * (WX.day < 0.5 ? 1.6 : 0.8) && WX.fw.length < 40) { const pal = ['#ff4f4f', '#ffd166', '#7ee0ff', '#c084fc', '#3ddc84', '#ff7ad9']; WX.fw.push({ x: cx + wxRnd(700) - 350, z: cz + 40 - wxRnd(220), y: 0, vy: 260 + wxRnd(80), top: 125 + wxRnd(110), col: pal[Math.floor(wxRnd(pal.length))], sp: null, t: 0 }); }
  WX.fw = WX.fw.filter(f => { f.t += dt; if (!f.sp) { f.y += f.vy * dt; if (f.y >= f.top) { f.sp = []; const n = H3.lite ? 24 : 48; for (let i = 0; i < n; i++) { const a = wxRnd(6.283), b = Math.acos(wxRnd(2) - 1), v = 70 + wxRnd(40); f.sp.push([f.x, f.y, f.z, Math.cos(a) * Math.sin(b) * v, Math.cos(b) * v, Math.sin(a) * Math.sin(b) * v]); } f.bt = 0; } return true; }
    f.bt += dt; f.sp.forEach(s => { s[0] += s[3] * dt; s[1] += s[4] * dt; s[2] += s[5] * dt; s[4] -= 45 * dt; s[3] *= 0.985; s[5] *= 0.985; }); return f.bt < 1.8; });
  // regen en sneeuw rond de camera
  const snowy = out && (se.snow), wantR = out && WX.wet && !snowy ? (H3.lite ? 110 : 240) : 0, wantS = snowy ? (WX.wet ? (H3.lite ? 120 : 240) : (H3.lite ? 40 : 90)) : 0;
  while (WX.rain.length < wantR) WX.rain.push([cx + wxRnd(900) - 450, wxRnd(300), cz + wxRnd(700) - 450]); if (WX.rain.length > wantR) WX.rain.length = wantR;
  while (WX.snow.length < wantS) WX.snow.push([cx + wxRnd(900) - 450, wxRnd(320), cz + wxRnd(700) - 450, wxRnd(6)]); if (WX.snow.length > wantS) WX.snow.length = wantS;
  WX.rain.forEach(r => { r[1] -= 520 * dt; if (r[1] < 0) { r[0] = cx + wxRnd(900) - 450; r[1] = 260 + wxRnd(60); r[2] = cz + wxRnd(700) - 450; } });
  WX.snow.forEach(s => { s[1] -= (WX.wet ? 55 : 30) * dt; s[0] += Math.sin(WD.t * 1.3 + s[3]) * 14 * dt; if (s[1] < 0) { s[0] = cx + wxRnd(900) - 450; s[1] = 300; s[2] = cz + wxRnd(700) - 450; } });
  // stadion: het publiek juicht als jij net gewonnen hebt
  const cheer = Date.now() - WX.cheerAt < 20000; if (S.id === 'stadium' && cheer && Math.random() < dt * 20) WX.conf.push({ x: 120 + wxRnd(660), y: 150 + wxRnd(60), z: 60 + wxRnd(300), vy: -10 - wxRnd(20), col: ['#ffd166', '#ff4f4f', '#7ee0ff', '#3ddc84'][Math.floor(wxRnd(4))], t: 0 });
  WX.conf = WX.conf.filter(q => { q.t += dt; q.y += q.vy * dt; q.x += Math.sin(WD.t * 3 + q.z) * 20 * dt; return q.y > 0 && q.t < 6; });
  WX.crowd.forEach((e, i) => { if (cheer) { if (!e.em || WD.t - e.em.t0 > 2.4) e.em = { k: i % 3 ? 'cheer' : 'dance', t0: WD.t - wxRnd(1) }; } else if (Math.random() < dt * 0.05) e.em = { k: 'cheer', t0: WD.t }; });
}

// ---------- tekenen in 3D ----------
function wxWin(R, x, y, z, w, h, lit, k) { h3Draw(R, 'quad', M4.trs(x, y, z, 0, w, h), lit ? [1, 0.82, 0.45, 1] : [0.16, 0.2, 0.3, 1], { flat: true, emis: lit ? 0.9 * k : 0 }); }
function wxScene3(R, S, t, glow) { // eigen 3D-decor voor de nieuwe plekken (true = afgehandeld)
  const night = 1 - WX.day;
  if (S.id === 'myhome') {
    h3Draw(R, 'box', M4.trs(S.w / 2, 70, 56, 0, S.w, 140, 112), h3Col('#3a2a55'), { outline: 0.8 }); h3Bill(R, S.w / 2, 158, 60, 300, 56, [1, 1, 1, 1], { tex: w3Sign(R, '🏠 MY HOME') });
    [[250, 95], [550, 95]].forEach(([x, y]) => { h3Draw(R, 'quad', M4.trs(x, y, 112.6, 0, 90, 56), h3Col('#1d2a4a'), { flat: true, emis: 0.3 }); h3Draw(R, 'box', M4.trs(x, y, 112.3, 0, 96, 62, 1), h3Col('#e8d9b0'), { outline: 0.4 }); });
    // prijzenkast
    const tro = 3 + Math.floor(wxCol().length / 3); h3Draw(R, 'box', M4.trs(560, 72, 118, 0, 300, 6, 20), h3Col('#5a3a22'), { outline: 0.5 });
    for (let i = 0; i < Math.min(8, tro); i++) { const x = 430 + i * 36; h3Draw(R, 'cyl', M4.trs(x, 79, 120, 0, 5, 6, 5), h3Col('#c9a227'), { outline: 0.3 }); h3Draw(R, 'cone', M4.trs(x, 92, 120, Math.PI, 8, 14, 8), h3Col('#ffd166'), { emis: 0.25, outline: 0.3 }); }
    // Exodia-vitrine
    h3Draw(R, 'box', M4.trs(115, 14, 165, 0, 90, 28, 60), h3Col('#2a1a10'), { outline: 0.7 });
    ['Stop Heat', 'Human', 'Demon', 'Devil', 'Angel', 'God', 'O.P'].forEach((nm, i) => { const ci = WX_CARDS.findIndex(c => c[0] === nm), a = i / 7 * 6.283 + t * 0.8; h3Draw(R, 'quad', M4.trs(115 + Math.cos(a) * 26, 60 + Math.sin(t * 2 + i) * 4, 165 + Math.sin(a) * 16, -a + Math.PI / 2, 16, 22), [1, 1, 1, 1], { tex: wxCardTex(R, ci), flat: true, twoSide: true, emis: 0.2 }); });
    h3Draw(R, 'box', M4.trs(115, 62, 165, 0, 88, 66, 58), [0.7, 0.9, 1, 0.16], { noDepth: true, flat: true }); h3Bill(R, 115, 62, 165, 120, 120, [1, 0.8, 0.3, 0.3 + Math.sin(t * 2) * 0.1], { tex: glow, add: true, noDepth: true });
    // huis-menu bord, bank, plant
    h3Draw(R, 'box', M4.trs(695, 40, 150, 0, 80, 80, 10), h3Col('#2a1f3a'), { outline: 0.6 }); h3Bill(R, 695, 100, 150, 130, 34, [1, 1, 1, 1], { tex: w3Sign(R, '📋 Home menu') });
    h3Draw(R, 'box', M4.trs(695, 12, 428, 0, 120, 24, 46), h3Col('#7b3fd6'), { outline: 0.7 }); h3Draw(R, 'box', M4.trs(695, 30, 448, 0, 120, 34, 12), h3Col('#6a2fc0'), { outline: 0.6 });
    h3Draw(R, 'cyl', M4.trs(80, 10, 530, 0, 14, 20, 14), h3Col('#8a4a2a'), { outline: 0.5 }); h3Draw(R, 'sph', M4.trs(80, 38, 530, 0, 18), h3Col('#2f9a5e'), { outline: 0.6 });
    return true;
  }
  if (S.id === 'legends') {
    h3Draw(R, 'box', M4.trs(S.w / 2, 80, 56, 0, S.w, 160, 112), h3Col('#3a2c08'), { outline: 0.8 }); h3Bill(R, S.w / 2, 178, 60, 400, 62, [1, 1, 1, 1], { tex: w3Sign(R, '👑 HALL OF LEGENDS') });
    for (let x = 90; x < S.w; x += 180) h3Draw(R, 'cyl', M4.trs(x, 80, 118, 0, 12, 160, 12), h3Col('#c9b27a'), { outline: 0.5 });
    WX_LEG.forEach(l => { h3Shadow(R, l.x, l.y, 34); h3Draw(R, 'cyl', M4.trs(l.x, 13, l.y, 0, 30, 26, 24), h3Col('#4a4038'), { outline: 0.7 }); h3Draw(R, 'cyl', M4.trs(l.x, 26.5, l.y, 0, 31, 1.5, 25), h3Col('#c9a227'), { emis: 0.2 }); h3Draw(R, 'box', M4.trs(l.x, 10, l.y + 26, 0, 34, 12, 2), h3Col('#ffd166'), { emis: 0.3 }); h3Bill(R, l.x, 60, l.y, 110, 130, [1, 0.8, 0.35, 0.2 + Math.sin(t * 2 + l.x) * 0.06], { tex: glow, add: true, noDepth: true }); });
    (WX.myLeg || []).forEach(l => { h3Draw(R, 'cyl', M4.trs(l.x, 13, l.y, 0, 30, 26, 24), h3Col('#5a4a2a'), { outline: 0.7 }); h3Draw(R, 'cyl', M4.trs(l.x, 26.5, l.y, 0, 31, 1.5, 25), h3Col('#ffd166'), { emis: 0.3 }); h3Bill(R, l.x, 60, l.y, 110, 130, [1, 0.85, 0.4, 0.25], { tex: glow, add: true, noDepth: true }); });
    WX.statues.forEach(e => { try { h3Char(R, e, 0); } catch (x) {} });
    [[120, 480], [780, 480]].forEach(([x, z], i) => { h3Draw(R, 'cyl', M4.trs(x, 22, z, 0, 10, 44, 10), h3Col('#2a2418'), { outline: 0.5 }); for (let k = 0; k < 10; k++) { const y = (k * 9 + t * 60) % 40; h3Bill(R, x + Math.sin(t * 7 + k) * 4, 48 + y, z, 14 - y / 4, 18 - y / 3, [1, 0.5 + (k % 2) * 0.3, 0.1, 1 - y / 40], { tex: glow, add: true, noDepth: true }); } });
    h3Draw(R, 'box', M4.trs(450, 20, 440, 0, 56, 40, 36), h3Col('#5a3a22'), { outline: 0.6 }); h3Draw(R, 'box', M4.trs(450, 42, 440, 0, 40, 4, 28), h3Col('#f5ecd0'), { emis: 0.4 }); h3Bill(R, 450, 74, 440, 150, 34, [1, 1, 1, 1], { tex: w3Sign(R, '📜 Archive') });
    return true;
  }
  if (S.id === 'bijlmer') {
    // honingraatflats (zigzag) met ramen die 's avonds aangaan
    const pts = [[60, 170], [400, 80], [740, 170], [1080, 80], [1420, 170], [1600, 120]], ftex = h3Tex(R, 'flat|' + (night > 0.5 ? 1 : 0) + '|' + Math.floor(t / 6), 256, 128, (x, w, h) => { x.fillStyle = '#d8c9a0'; x.fillRect(0, 0, w, h); const RN = rnd(Math.floor(t / 6) + 5); for (let r = 0; r < 10; r++) for (let c = 0; c < 20; c++) { const lit = night > 0.5 && RN() < 0.45; x.fillStyle = lit ? '#ffd27a' : '#34394a'; x.fillRect(4 + c * 12.6, 4 + r * 12.4, 8, 7); } x.fillStyle = 'rgba(0,0,0,.12)'; for (let r = 0; r < 10; r++) x.fillRect(0, 12 + r * 12.4, w, 1.5); });
    for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); h3Draw(R, 'box', M4.trs((ax + bx) / 2, 110, (az + bz) / 2, Math.atan2(-(bz - az), bx - ax), L + 10, 220, 46), [1, 1, 1, 1], { tex: ftex, outline: 0.9, emis: night * 0.35 }); h3Draw(R, 'box', M4.trs((ax + bx) / 2, 223, (az + bz) / 2, Math.atan2(-(bz - az), bx - ax), L + 14, 6, 52), h3Col('#8a7c5c'), {}); }
    // metroviaduct + rijdende metro
    h3Draw(R, 'box', M4.trs(800, 95, 340, 0, 1600, 12, 46), h3Col('#9a9aa2'), { outline: 0.7 }); for (let x = 80; x < 1600; x += 160) h3Draw(R, 'cyl', M4.trs(x, 45, 340, 0, 7, 90, 7), h3Col('#8a8a92'), { outline: 0.5 });
    const tx = ((t * 170) % 2600) - 500; for (let c = 0; c < 3; c++) { const x = tx - c * 150; h3Draw(R, 'box', M4.trs(x, 119, 340, 0, 140, 34, 36), h3Col('#f2f2f2'), { outline: 0.7 }); h3Draw(R, 'box', M4.trs(x, 112, 340, 0, 141, 5, 37), h3Col('#d32f2f'), {}); for (let w = -3; w <= 3; w++) h3Draw(R, 'quad', M4.trs(x + w * 18, 124, 358.3, 0, 12, 12), [0.5, 0.75, 1, 1], { flat: true, emis: 0.3 + night * 0.6 }); }
    // station Kraaiennest
    h3Draw(R, 'box', M4.trs(1300, 40, 386, 0, 200, 80, 60), h3Col('#2a5a7a'), { outline: 0.8 }); h3Draw(R, 'box', M4.trs(1300, 82, 386, 0, 210, 6, 66), h3Col('#1a3a4a'), {}); h3Bill(R, 1300, 128, 400, 220, 46, [1, 1, 1, 1], { tex: w3Sign(R, '🚇 Kraaiennest') });
    h3Draw(R, 'quad', M4.trs(1300, 34, 416.3, 0, 70, 60), [0.6, 0.9, 1, 1], { flat: true, emis: 0.5 });
    // vijver, bomen, basketbalveld, muurschildering, lantaarns
    h3Draw(R, 'cyl', M4.trs(450, 1.2, 700, 0, 150, 2, 80), h3Col('#2f7fb8'), { emis: 0.2 + Math.sin(t * 2) * 0.04, flat: true });
    [[240, 600], [660, 620], [240, 820], [660, 800], [120, 700], [900, 480], [200, 450], [1500, 600]].forEach(([x, z], i) => { h3Shadow(R, x, z, 26); h3Draw(R, 'cyl', M4.trs(x, 22, z, 0, 4, 44, 4), h3Col('#4a2f1d'), { outline: 0.5 }); h3Draw(R, 'sph', M4.trs(x, 58, z, Math.sin(t + i) * 0.05, 24, 22, 24), h3Col(['#2f9a5e', '#38b06a', '#2a8a52'][i % 3]), { outline: 0.7 }); });
    [[945, 715, 1], [1155, 715, -1]].forEach(([x, z, s]) => { h3Draw(R, 'cyl', M4.trs(x, 35, z, 0, 2.5, 70, 2.5), h3Col('#333'), { outline: 0.3 }); h3Draw(R, 'box', M4.trs(x + s * 6, 70, z, Math.PI / 2, 30, 20, 2), h3Col('#f5f5f5'), { outline: 0.3 }); h3Draw(R, 'cyl', M4.trs(x + s * 14, 62, z, 0, 7, 1, 7), h3Col('#ff6a00'), {}); });
    const mural = h3Tex(R, 'mural', 512, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); ['#ff4fa0', '#ffd166', '#3ddc84', '#4fc3ff', '#c084fc'].forEach((c, i) => g.addColorStop(i / 4, c)); x.fillStyle = '#2a2a30'; x.fillRect(0, 0, w, h); x.fillStyle = g; x.font = '900 54px Barlow, system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HEATABIX', w / 2, 50); x.font = '800 24px Barlow, system-ui'; x.fillStyle = '#fff'; x.fillText('SINCE 2018 · BIJLMER · HEATA LA HEAT', w / 2, 100); });
    h3Draw(R, 'box', M4.trs(700, 36, 878, 0, 280, 72, 12), h3Col('#3a3a40'), { outline: 0.6 }); h3Draw(R, 'quad', M4.trs(700, 36, 871.5, Math.PI, 270, 66), [1, 1, 1, 1], { tex: mural, flat: true, twoSide: true });
    for (let x = 150; x < 1600; x += 260) { const fl = WX.lampK; h3Draw(R, 'cyl', M4.trs(x, 26, 512, 0, 2.2, 52, 2.2), h3Col('#16141c'), { outline: 0.4 }); h3Draw(R, 'sph', M4.trs(x, 56, 512, 0, 5), h3Col('#ffe6b0'), { emis: 1.2 * fl, flat: true }); h3Bill(R, x, 56, 512, 46, 46, [1, 0.6, 0.25, 0.35 * fl], { tex: glow, add: true, noDepth: true }); }
    return true;
  }
  return false;
}
function wxExtra(R, S, t, glow) {
  const se = wxSeason(), out = wxOut(S), night = 1 - WX.day;
  if (S.id === 'street') {
    // 's avonds ramen aan (bovenste rij)
    if (night > 0.3) DOORS_STREET.forEach((d, di) => { for (let i = 0; i < 5; i++) wxWin(R, d.x - 80 + i * 40, 238, 231, 16, 10, ((di * 5 + i) * 7 + Math.floor(t / 5)) % 3 !== 0, night); });
    // live-schermen
    WX_TVS.forEach(([x, nm]) => { h3Draw(R, 'box', M4.trs(x, 300, 231, 0, 180, 104, 6), h3Col('#111'), { outline: 0.6 }); h3Draw(R, 'quad', M4.trs(x, 300, 234.2, 0, 170, 95), [1, 1, 1, 1], { tex: wxTvTex(R), flat: true, emis: 0.35 }); h3Draw(R, 'cyl', M4.trs(x, 254, 225, 0, 4, 8, 4), h3Col('#222'), {}); });
    // metro-ingang
    h3Draw(R, 'box', M4.trs(1440, 6, 520, 0, 70, 12, 40), h3Col('#3a3a44'), { outline: 0.6 }); h3Draw(R, 'quad', M4.trs(1440, 12.3, 520, 0, 56, 30, 1, -Math.PI / 2), h3Col('#15151a'), { flat: true });
    h3Draw(R, 'cyl', M4.trs(1482, 40, 522, 0, 2.5, 80, 2.5), h3Col('#222'), { outline: 0.3 }); h3Bill(R, 1482, 92, 522, 90, 30, [1, 1, 1, 1], { tex: w3Sign(R, '🚇 METRO') });
    // Daily Quest-bord
    const qs = wxQS(); h3Draw(R, 'cyl', M4.trs(610, 22, 535, 0, 3, 44, 3), h3Col('#4a2f1d'), { outline: 0.3 }); h3Draw(R, 'box', M4.trs(610, 52, 535, 0, 54, 34, 4), h3Col('#7a5230'), { outline: 0.5 }); h3Bill(R, 610, 92 + Math.sin(t * 3) * 3, 535, 30, 30, [1, 1, 1, 1], { tex: h3Tex(R, 'qmark|' + (qs.done ? 1 : 0), 64, 64, (x) => { x.font = '46px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(qs.done ? '✅' : '❗', 32, 34); }) });
  }
  if (S.id === 'stadium') WX.crowd.forEach(e => { try { h3Char(R, e, t); } catch (x) {} });
  WX.conf.forEach(q => h3Bill(R, q.x, q.y, q.z, 5, 7, h3Col(q.col, 0.95), { flat: true, twoSide: true }));
  // verzamelkaarten
  const col = wxCol(); WX_SPOTS.forEach(([sid, x, y], i) => { if (sid !== S.id || col.indexOf(i) >= 0) return; const b = Math.sin(t * 2.4 + i) * 4; h3Draw(R, 'quad', M4.trs(x, 26 + b, y, t * 1.6 + i, 20, 28), [1, 1, 1, 1], { tex: wxCardTex(R, i), flat: true, twoSide: true, emis: 0.3 }); h3Bill(R, x, 26 + b, y, 60, 60, [1, 0.85, 0.4, 0.45], { tex: glow, add: true, noDepth: true }); h3Shadow(R, x, y, 10, 0.25); });
  // effecten
  WX.fx = WX.fx.filter(f => wxFxDraw(R, f, glow));
  // seizoen
  if (out && se.lamp) [330, 728].forEach(z => { for (let x = 40; x < S.w; x += 36) h3Draw(R, 'sph', M4.trs(x, 88 + Math.sin(x * 0.05) * 6, z, 0, 5), h3Col(['#ff7a00', '#ffd166', '#3ddc84', '#ff4f4f'][(x / 36) % 4 | 0]), { emis: 0.9, flat: true }); });
  WX.fw.forEach(f => { if (!f.sp) { h3Bill(R, f.x, f.y, f.z, 10, 10, h3Col('#ffe6b0', 1), { tex: glow, add: true, noDepth: true }); for (let k = 1; k < 5; k++) h3Bill(R, f.x, f.y - k * 9, f.z, 6, 6, [1, 0.7, 0.3, 0.6 - k * 0.12], { tex: glow, add: true, noDepth: true }); return; }
    const A = Math.max(0, 1 - f.bt / 1.8), c = h3Col(f.col, A); f.sp.forEach(s => h3Bill(R, s[0], s[1], s[2], 9, 9, c, { tex: glow, add: true, noDepth: true })); if (f.bt < 0.25) h3Bill(R, f.x, f.top, f.z, 220, 220, h3Col(f.col, 0.35 * (1 - f.bt / 0.25)), { tex: glow, add: true, noDepth: true }); });
  if (out && WX.day > 0.05) h3Draw(R, 'ground', M4.trs(0, 0.9, 0, 0, S.w, 1, S.h), [1, 0.96, 0.86, WX.day * (WX.wet ? 0.12 : 0.26)], { flat: true, noDepth: true, add: true }); // daglicht
  if (out && se.snow) h3Draw(R, 'ground', M4.trs(0, 0.8, 0, 0, S.w, 1, S.h), [1, 1, 1, WX.wet ? 0.2 : 0.08], { flat: true, noDepth: true });
  WX.snow.forEach(s => h3Bill(R, s[0], s[1], s[2], 5, 5, [1, 1, 1, 0.9], { tex: glow, noDepth: true }));
  WX.rain.forEach(r => h3Bill(R, r[0], r[1], r[2], 2.4, 24, [0.8, 0.88, 1, 0.75], { flat: true, noDepth: true, emis: 0.4 }));
  if (WX.wet && !se.snow) for (let i = 0; i < 10; i++) { const x = (i * 397) % S.w, z = 360 + (i * 211) % 340, k = (t * 1.5 + i * 0.37) % 1; h3Draw(R, 'quad', M4.trs(x, 0.9, z, 0, 90, 44, 1, -Math.PI / 2), [0.5, 0.6, 0.8, 0.22], { tex: glow, noDepth: true, flat: true }); h3Draw(R, 'quad', M4.trs(x, 1, z, 0, 10 + k * 40, 6 + k * 22, 1, -Math.PI / 2), [0.85, 0.9, 1, 0.5 * (1 - k)], { tex: glow, add: true, noDepth: true, flat: true }); }
}

// ---------- 2D-laag: tekstballonnen, bordjes ----------
function wxOverlay(c, W, H) {
  const is3 = wxIs3(), cam = WD.cam, S = WD.scene, P3 = (x, z, h) => is3 ? w3Proj(x, z, h) : [(x - cam.x) * cam.z + W / 2, (z - h * 0.8 - cam.y) * cam.z + H / 2];
  c.textAlign = 'center'; c.textBaseline = 'middle';
  WX.bub.forEach(b => { const e = b.e, [sx, sy] = P3(e.x, e.y, 96 - (e.sitK || 0) * 9), al = Math.min(1, (3.2 - (WD.t - b.t0)) * 2); if (sx < -80 || sx > W + 80 || sy < -40) return; c.globalAlpha = al; c.font = '700 12.5px Barlow, system-ui'; const tw = Math.min(200, c.measureText(b.x).width + 18);
    c.fillStyle = 'rgba(255,255,255,.95)'; rr(c, sx - tw / 2, sy - 34, tw, 24, 12); c.fill(); c.beginPath(); c.moveTo(sx - 5, sy - 10.5); c.lineTo(sx + 5, sy - 10.5); c.lineTo(sx, sy - 3); c.fill(); c.fillStyle = '#1a1014'; c.fillText(b.x, sx, sy - 21.5, 190); c.globalAlpha = 1; });
  const tag = (x, z, h, txt, col) => { const [sx, sy] = P3(x, z, h); if (sx < -60 || sx > W + 60 || sy < -20 || sy > H + 20) return; c.font = '800 11.5px Barlow, system-ui'; const tw = c.measureText(txt).width + 14; c.fillStyle = 'rgba(20,12,4,.82)'; rr(c, sx - tw / 2, sy - 9, tw, 18, 9); c.fill(); c.strokeStyle = col || '#ffd166'; c.lineWidth = 1; c.stroke(); c.fillStyle = col || '#ffd166'; c.fillText(txt, sx, sy + 1); };
  if (S.id === 'legends') { WX_LEG.forEach((l, i) => tag(l.x, l.y + 30, 2, '#' + (i + 1) + ' ' + l.n)); (WX.myLeg || []).forEach(l => tag(l.x, l.y + 30, 2, '★ You · ' + l.t, '#7ee0ff')); }
  if (S.id === 'street') { tag(610, 535, 110, '📜 Daily Quest'); }
  if (S.id === 'myhome') tag(115, 165, 104, '🏆 Exodia display');
}

// ---------- 14 · camera draaien (2 vingers of knoppen) + 13 · lichte stand ----------
(function wxInit() {
  try {
    const cv = $('wCv'); cv.style.touchAction = 'none';
    const pts = () => Object.values(WX.ptr), geo = () => { const [a, b] = pts(); return { an: Math.atan2(b.y - a.y, b.x - a.x), d: Math.hypot(b.x - a.x, b.y - a.y) || 1 }; };
    document.addEventListener('pointerdown', ev => { if (ev.target !== cv) return; WX.ptr[ev.pointerId] = { x: ev.clientX, y: ev.clientY }; if (pts().length >= 2) { ev.stopImmediatePropagation(); WX.twoF = true; if (WD.P) { WD.P.path = []; WD.P.onArrive = null; WD.P.doorTo = null; } const g = geo(); WX.g0 = { an: g.an, d: g.d, yaw: WX.yaw, zoom: WX.zoom }; } }, true);
    document.addEventListener('pointermove', ev => { if (!WX.ptr[ev.pointerId]) return; WX.ptr[ev.pointerId] = { x: ev.clientX, y: ev.clientY }; if (WX.twoF && pts().length >= 2 && WX.g0) { const g = geo(); WX.yaw = Math.max(-1.2, Math.min(1.2, WX.g0.yaw - (g.an - WX.g0.an))); WX.zoom = Math.max(0.55, Math.min(1.5, WX.g0.zoom * WX.g0.d / g.d)); } }, true);
    const up = ev => { delete WX.ptr[ev.pointerId]; if (!pts().length) setTimeout(() => { if (!pts().length) WX.twoF = false; }, 120); };
    document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
    const box = document.createElement('div'); box.id = 'wxCam'; box.innerHTML = '<button data-c="l" title="Rotate left (Q)">⟲</button><button data-c="r" title="Rotate right (E)">⟳</button><button data-c="i" title="Zoom in">＋</button><button data-c="o" title="Zoom out">－</button><button data-c="h" title="Reset camera">⌂</button>';
    $('world').appendChild(box); box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const c = b.dataset.c; if (c === 'l') WX.yaw = Math.max(-1.2, WX.yaw - 0.3); if (c === 'r') WX.yaw = Math.min(1.2, WX.yaw + 0.3); if (c === 'i') WX.zoom = Math.max(0.55, WX.zoom * 0.85); if (c === 'o') WX.zoom = Math.min(1.5, WX.zoom / 0.85); if (c === 'h') { WX.yaw = 0; WX.zoom = 1; } };
    addEventListener('keydown', e => { if (!WD.on || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return; if (e.key === 'q') WX.yaw = Math.max(-1.2, WX.yaw - 0.15); if (e.key === 'e') WX.yaw = Math.min(1.2, WX.yaw + 0.15); });
    const em = document.createElement('button'); em.id = 'wEmo'; em.title = 'Emotes'; em.textContent = '😀 Emote'; $('wSpell').parentNode.insertBefore(em, $('wSpell')); em.onclick = wxEmoteMenu;
    const acts = document.querySelector('.wrap>.top .acts'); if (acts) { const lb = document.createElement('button'); const lbl = () => { lb.textContent = '🪶 Light 3D: ' + WX.liteUser; }; lbl(); lb.title = 'auto = turns on by itself when the game stutters'; lb.onclick = () => { WX.liteUser = { auto: 'on', on: 'off', off: 'auto' }[WX.liteUser]; H3.lite = WX.liteUser === 'on'; try { localStorage.setItem('hx-3dlite', WX.liteUser); } catch (e) {} lbl(); }; acts.appendChild(lb); }
  } catch (e) { console.log('wxInit', e); }
})();
try { window.__WX = WX; window.__wxSig = wxSig; window.__wxQ = wxQ; window.__wxMetroGo = id => { WD.busy = false; wFade(() => wLoad(id)); }; } catch (e) {}
