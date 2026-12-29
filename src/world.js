// ===================== 🚶 HEATABIX LIVING WORLD (Ricky 29-12) =====================
// Je komt als eigen poppetje in de wereld, loopt door ruimtes, gaat aan tafel zitten en speelt.
// Bovenop de bestaande game: setup, Heat City en het kaartspel blijven gewoon werken.
const AVD = { skin: 2, hair: 'kort', hairC: 0, top: 'hoodie', topC: 0, pants: 1, shoes: 0, acc: 'geen' };
const AV_SKIN = ['#f6d3b3', '#e8b48f', '#c98d62', '#a86b43', '#7d4a2b', '#55311c'];
const AV_HAIRC = ['#1b1210', '#4a2a17', '#8a5a2b', '#d9b26a', '#b8341f', '#e8e8e8', '#3a7bd5', '#ff4fa0'];
const AV_COL = ['#c4161c', '#ffd166', '#1f9d55', '#2f6fd6', '#7b3fd6', '#111111', '#f2f2f2', '#ff7a2a'];
const AV_PANTS = ['#1c1c1c', '#2b3a55', '#5a4630', '#3d3d3d', '#7a1d22', '#e9e2cf'];
const AV_SHOES = ['#f2f2f2', '#111111', '#c4161c', '#ffd166'];
const AV_HAIR = [['kort', 'Kort'], ['afro', 'Afro'], ['krullen', 'Krullen'], ['vlechten', 'Vlechten'], ['dreads', 'Dreads'], ['kaal', 'Kaal'], ['lang', 'Lang']];
const AV_TOP = [['hoodie', 'Hoodie'], ['jersey', 'Jersey #4'], ['pak', 'Pak'], ['trainingspak', 'Trainingspak'], ['tshirt', 'T-shirt']];
const AV_ACC = [['geen', 'Geen'], ['pet', 'Pet'], ['hoed', 'Dealer-hoed'], ['bril', 'Zonnebril'], ['koptelefoon', 'Koptelefoon'], ['kroon', 'Kroon']];
const MANA = { v: 60, max: 100 }; try { MANA.v = Math.max(0, Math.min(100, +localStorage.getItem('hx-mana') || 60)); } catch (e) {}
const WD = { parts: [], orbs: [], motes: [], on: false, av: null, scene: null, raf: 0, last: 0, t: 0, cam: { x: 0, y: 0, z: 1 }, camT: null, P: null, npcs: [], fade: 0, fadeTo: null, busy: false, tapT: 0, keys: {}, toast: null, seatInfo: null, inGame: false };
try { WD.av = Object.assign({}, AVD, JSON.parse(localStorage.getItem('hx-avatar') || 'null') || {}); WD.made = !!localStorage.getItem('hx-avatar'); } catch (e) { WD.av = Object.assign({}, AVD); WD.made = false; }
function avSave() { try { localStorage.setItem('hx-avatar', JSON.stringify(WD.av)); WD.made = true; } catch (e) {} }
function avOf(name) { // vaste look per bot-naam (zelfde naam = zelfde poppetje)
  let h = 0; for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pick = (a, k) => a[(h >>> k) % a.length];
  return { skin: (h >>> 2) % AV_SKIN.length, hair: pick(AV_HAIR, 5)[0], hairC: (h >>> 8) % 5, top: pick(AV_TOP, 11)[0], topC: (h >>> 14) % AV_COL.length, pants: (h >>> 17) % AV_PANTS.length, shoes: (h >>> 20) % AV_SHOES.length, acc: ['geen', 'geen', 'pet', 'bril', 'koptelefoon'][(h >>> 23) % 5] };
}

// ---------- tekenen van een poppetje (voeten op x,y) ----------
function drawChar(c, e, t) {
  const a = e.av, sk = AV_SKIN[a.skin] || AV_SKIN[2], hc = AV_HAIRC[a.hairC] || AV_HAIRC[0], tc = AV_COL[a.topC] || AV_COL[0], pc = AV_PANTS[a.pants] || AV_PANTS[0], sh = AV_SHOES[a.shoes] || AV_SHOES[0];
  const mv = e.moving ? (e.run ? 1.35 : 1) : 0, ph = e.phase || 0, sit = e.sitK || 0;
  const sw = Math.sin(ph) * (e.run ? 0.95 : 0.6) * mv * (1 - sit);
  const bob = e.moving ? Math.abs(Math.sin(ph)) * (e.run ? 2.6 : 1.6) : Math.sin(t * 2.1 + (e.seed || 0)) * 0.7;
  const dir = e.dir || 'down', side = dir === 'left' || dir === 'right';
  let flip = dir === 'left' ? -1 : 1;
  if (e.turnT > 0) flip *= Math.max(0.15, Math.abs(Math.cos((1 - e.turnT / 0.16) * Math.PI))); // draaien
  const lean = e.run && e.moving ? 0.12 : 0;
  c.save(); c.translate(e.x, e.y);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 0, 13, 4.5, 0, 0, Math.PI * 2); c.fill();
  c.translate(0, -sit * 9); c.scale(flip, 1); if (side) c.rotate(lean);
  const hipY = -15 - bob * 0.5, shY = -31 - bob, headY = -41 - bob;
  const lim = (x1, y1, x2, y2, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  // benen
  if (side) {
    if (sit > 0.01) { const kx = 10 * sit; lim(0, hipY, kx, hipY + 1, 6, pc); lim(kx, hipY + 1, kx + 1, -1, 6, pc); c.fillStyle = sh; c.fillRect(kx - 1, -3, 8, 4); }
    else { [1, -1].forEach(s => { const an = sw * s, fx = Math.sin(an) * 14, fy = hipY + Math.cos(an) * 14; lim(0, hipY, fx, fy, 6, s > 0 ? pc : shade(pc, -18)); c.fillStyle = s > 0 ? sh : shade(sh, -25); c.fillRect(fx - 2, fy - 2, 8, 4); }); }
  } else {
    [-4, 4].forEach((lx, i) => { const st = sw * (i ? 1 : -1) * 3.5, ly = Math.max(-2, -1 + st - sit * 8); lim(lx, hipY, lx, ly, 6, pc); c.fillStyle = sh; c.fillRect(lx - 3.5, ly - 1, 7, 3.5); });
  }
  // romp
  const tw = side ? 13 : 18, tt = a.top;
  c.fillStyle = tc; rr(c, -tw / 2, shY, tw, hipY - shY + 2, 5); c.fill();
  if (tt === 'pak') { c.fillStyle = '#f2f2f2'; c.beginPath(); c.moveTo(-3, shY); c.lineTo(3, shY); c.lineTo(0, shY + 9); c.fill(); c.fillStyle = '#c4161c'; c.fillRect(-1, shY + 2, 2, 8); }
  if (tt === 'hoodie') { c.strokeStyle = shade(tc, -30); c.lineWidth = 1.5; c.beginPath(); c.arc(0, shY + 1, 6, 0.1, Math.PI - 0.1); c.stroke(); if (!side && dir === 'down') { c.fillStyle = shade(tc, -20); rr(c, -5, hipY - 6, 10, 5, 2); c.fill(); } }
  if (tt === 'trainingspak') { c.fillStyle = '#ffffff'; c.fillRect(side ? -1 : -tw / 2 + 1, shY + 2, 2, hipY - shY - 2); if (!side) c.fillRect(tw / 2 - 3, shY + 2, 2, hipY - shY - 2); }
  if (tt === 'jersey' && !side) { c.fillStyle = tc === '#ffd166' || tc === '#f2f2f2' ? '#111' : '#ffd166'; c.font = 'bold 10px Barlow, system-ui, sans-serif'; c.textAlign = 'center'; c.fillText('4', 0, shY + 11); }
  // armen
  const act = e.act && t - e.act.t0 < 0.7 ? (t - e.act.t0) / 0.7 : 0;
  if (side) { const an = -sw * 0.9; lim(0, shY + 3, Math.sin(an) * 12, shY + 3 + Math.cos(an) * 12, 5, shade(tc, -10)); c.fillStyle = sk; c.beginPath(); c.arc(Math.sin(an) * 13, shY + 3 + Math.cos(an) * 13, 2.6, 0, 7); c.fill(); }
  else {
    [-1, 1].forEach(s => { const wave = act && s === 1, an = wave ? -2.4 + Math.sin(act * Math.PI * 4) * 0.35 : sw * s * 0.5 + (sit ? 0.5 * s : 0), ax = tw / 2 * s, hx = ax + Math.sin(an) * 12 * s, hy = shY + 3 + Math.cos(an) * 12;
      lim(ax, shY + 3, hx, hy, 5, shade(tc, -10)); c.fillStyle = sk; c.beginPath(); c.arc(hx, hy, 2.6, 0, 7); c.fill(); });
  }
  // hoofd
  c.fillStyle = sk; c.beginPath(); c.arc(0, headY, 9, 0, Math.PI * 2); c.fill();
  drawHair(c, a.hair, hc, headY, dir, side);
  if (dir !== 'up') { // gezicht
    const blink = ((t + (e.seed || 0)) % 4.2) < 0.12; c.fillStyle = '#1a1010';
    if (side) { if (blink) c.fillRect(3, headY - 1, 3, 1); else { c.beginPath(); c.arc(4.5, headY - 1, 1.3, 0, 7); c.fill(); } }
    else { [-3.2, 3.2].forEach(x => { if (blink) c.fillRect(x - 1.5, headY - 1, 3, 1); else { c.beginPath(); c.arc(x, headY - 1, 1.3, 0, 7); c.fill(); } }); c.strokeStyle = 'rgba(60,20,20,.75)'; c.lineWidth = 1; c.beginPath(); c.arc(0, headY + 2.5, 2.6, 0.2, Math.PI - 0.2); c.stroke(); }
  }
  drawAcc(c, a.acc, headY, dir, side);
  c.restore();
}
function drawHair(c, h, col, hy, dir, side) {
  c.fillStyle = col;
  if (h === 'kaal') return;
  if (h === 'afro') { c.beginPath(); c.arc(0, hy - 3, 12.5, Math.PI * 0.95, Math.PI * 2.05); c.fill(); if (dir === 'up') { c.beginPath(); c.arc(0, hy, 12, 0, 7); c.fill(); } return; }
  if (h === 'krullen') { [[-7, -5], [-3, -9], [2, -10], [7, -6], [9, -1], [-9, -1]].forEach(([x, y]) => { c.beginPath(); c.arc(x, hy + y, 4.2, 0, 7); c.fill(); }); if (dir === 'up') { c.beginPath(); c.arc(0, hy, 9.5, 0, 7); c.fill(); } return; }
  c.beginPath(); c.arc(0, hy - 1, 9.6, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(9.6, hy - 2); c.lineTo(-9.6, hy - 2); c.fill();
  if (dir === 'up') { c.beginPath(); c.arc(0, hy, 9.4, 0, 7); c.fill(); }
  if (h === 'vlechten') { c.strokeStyle = col; c.lineWidth = 2.4; c.lineCap = 'round'; [-6, -2, 2, 6].forEach(x => { c.beginPath(); c.moveTo(x, hy - 6); c.lineTo(x * 1.25, hy + (dir === 'up' ? 13 : 9)); c.stroke(); }); }
  if (h === 'dreads') { c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round'; [-8, -4, 4, 8].concat(dir === 'up' ? [0] : []).forEach(x => { c.beginPath(); c.moveTo(x, hy - 4); c.lineTo(x * 1.2, hy + 12); c.stroke(); }); }
  if (h === 'lang') { c.fillRect(-10, hy - 3, 4, 15); c.fillRect(6, hy - 3, 4, 15); if (dir === 'up') c.fillRect(-9, hy - 2, 18, 14); }
}
function drawAcc(c, a, hy, dir, side) {
  if (a === 'pet') { c.fillStyle = '#c4161c'; c.beginPath(); c.arc(0, hy - 3, 9.8, Math.PI, Math.PI * 2); c.fill(); c.fillRect(side ? 4 : -7, hy - 4, side ? 9 : 14, 3); c.fillStyle = '#ffd166'; c.font = 'bold 7px system-ui'; c.textAlign = 'center'; if (!side && dir === 'down') c.fillText('H', 0, hy - 6); }
  if (a === 'hoed') { c.fillStyle = '#111'; c.fillRect(-12, hy - 9, 24, 3); c.fillRect(-7.5, hy - 22, 15, 14); c.fillStyle = '#ffd166'; c.fillRect(-7.5, hy - 12, 15, 2.5); }
  if (a === 'bril' && dir !== 'up') { c.fillStyle = '#111'; if (side) c.fillRect(2, hy - 3, 7, 3.5); else { c.fillRect(-7, hy - 3, 6, 3.5); c.fillRect(1, hy - 3, 6, 3.5); c.fillRect(-1, hy - 2, 2, 1); } }
  if (a === 'koptelefoon') { c.strokeStyle = '#222'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, hy - 1, 11, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.fillStyle = '#ff7a2a'; if (!side || dir === 'right') c.fillRect(8, hy - 4, 4, 7); if (!side) c.fillRect(-12, hy - 4, 4, 7); if (side) c.fillRect(-2, hy - 4, 4, 7); }
  if (a === 'kroon') { c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(-8, hy - 8); c.lineTo(-8, hy - 15); c.lineTo(-4, hy - 11); c.lineTo(0, hy - 17); c.lineTo(4, hy - 11); c.lineTo(8, hy - 15); c.lineTo(8, hy - 8); c.fill(); }
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function shade(hex, d) { const n = parseInt(hex.slice(1), 16), cl = v => Math.max(0, Math.min(255, v)); return 'rgb(' + cl((n >> 16) + d) + ',' + cl(((n >> 8) & 255) + d) + ',' + cl((n & 255) + d) + ')'; }
const AVIMG = {}; // klein portret voor aan tafel (gecachet per naam)
function avPortrait(name, av) {
  const k = name + '|' + JSON.stringify(av); if (AVIMG[k]) return AVIMG[k];
  try { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const c = cv.getContext('2d'); c.scale(1.5, 1.5); drawChar(c, { x: 21, y: 60, av, dir: 'down', seed: 1 }, 0.5); AVIMG[k] = cv.toDataURL('image/png'); } catch (e) { AVIMG[k] = ''; }
  return AVIMG[k];
}


// ---------- ✨ MAGIE: mana, aura, deeltjes (Ricky 29-12) ----------
function auraCol(e) { if (e === WD.P) { try { const t = tierOf(XP.d.bxp); if (t && t[2]) return t[2]; } catch (x) {} return '#ffd166'; } return e.dealer ? '#ffd166' : (AV_COL[e.av.topC] || '#c084fc'); }
function hexA(c, a) { if (c[0] !== '#') return c; const n = parseInt(c.length === 4 ? c.slice(1).split('').map(x => x + x).join('') : c.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
function drawAura(c, e, t) {
  const me = e === WD.P, col = auraCol(e), s = me ? 1 : 0.55, pul = 0.75 + Math.sin(t * 2.4 + (e.seed || 0)) * 0.25, y0 = e.y - (e.sitK || 0) * 9;
  const g = c.createRadialGradient(e.x, y0 - 22, 2, e.x, y0 - 22, 40 * s + 8); g.addColorStop(0, hexA(col, 0.32 * pul * s)); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(e.x, y0 - 22, 40 * s + 8, 0, 7); c.fill();
  if (!me) return;
  c.save(); c.translate(e.x, e.y); c.scale(1, 0.38); c.rotate(t * 0.8); c.strokeStyle = hexA(col, 0.55 * pul); c.lineWidth = 2;
  c.beginPath(); c.arc(0, 0, 24, 0, 7); c.stroke(); c.setLineDash([4, 7]); c.beginPath(); c.arc(0, 0, 30, 0, 7); c.stroke(); c.setLineDash([]);
  for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2; c.fillStyle = hexA(col, 0.8 * pul); c.beginPath(); c.arc(Math.cos(an) * 30, Math.sin(an) * 30, 2.2, 0, 7); c.fill(); }
  c.restore();
}
function burst(x, y, col, n, sp) { for (let k = 0; k < n; k++) { const an = Math.random() * Math.PI * 2, v = (sp || 90) * (0.4 + Math.random()); if (WD.parts.length < 260) WD.parts.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 30, life: 0.7 + Math.random() * 0.6, t: 0, col, r: 1.5 + Math.random() * 2.5 }); } }
function ring(x, y, col, max) { WD.parts.push({ ring: true, x, y, t: 0, life: 0.9, col, max: max || 120 }); }
function magicInit(S) {
  WD.parts = []; WD.motes = []; WD.orbs = [];
  for (let k = 0; k < 70; k++) WD.motes.push({ x: Math.random() * S.w, y: Math.random() * S.h, ph: Math.random() * 7, sp: 8 + Math.random() * 16, col: ['#7ee0ff', '#c084fc', '#ffd166', '#ff7ab8'][k % 4], r: 0.8 + Math.random() * 1.8 });
  const n = S.id === 'street' ? 7 : 3;
  for (let k = 0, tries = 0; k < n && tries < 200; tries++) { const x = 60 + Math.random() * (S.w - 120), y = (S.id === 'street' ? 340 : 160) + Math.random() * (S.id === 'street' ? 380 : 440); if (walkable(S, x, y) && Math.hypot(x - S.spawn.x, y - S.spawn.y) > 80) { WD.orbs.push({ x, y, ph: Math.random() * 7, off: 0 }); k++; } }
}
function magicStep(dt) {
  const S = WD.scene, P = WD.P;
  MANA.v = Math.min(MANA.max, MANA.v + dt * 1.5);
  WD.motes.forEach(m => { m.y -= m.sp * dt; m.x += Math.sin(WD.t + m.ph) * 6 * dt; if (m.y < 0) { m.y = S.h; m.x = Math.random() * S.w; } });
  WD.orbs.forEach(o => { if (o.off > 0) { o.off -= dt; return; } if (Math.hypot(P.x - o.x, P.y - o.y) < 26) { o.off = 25; MANA.v = Math.min(MANA.max, MANA.v + 15); burst(o.x, o.y - 14, '#7ee0ff', 22, 110); ring(o.x, o.y - 10, '#7ee0ff', 60); wToast('✨ +15 mana'); manaSave(); } });
  WD.parts = WD.parts.filter(q => { q.t += dt; if (!q.ring) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 40 * dt; q.vx *= 0.98; } return q.t < q.life; });
  if (Math.random() < dt * 6 && P) { const col = auraCol(P); WD.parts.push({ x: P.x + (Math.random() - 0.5) * 26, y: P.y - Math.random() * 40, vx: 0, vy: -24 - Math.random() * 20, life: 1 + Math.random(), t: 0, col, r: 1.2 + Math.random() * 1.4 }); }
  const bar = $('wMana'); if (bar) { bar.style.width = (MANA.v / MANA.max * 100).toFixed(1) + '%'; $('wManaT').textContent = Math.floor(MANA.v) + ' / ' + MANA.max; $('wSpell').disabled = MANA.v < 40; }
}
function manaSave() { try { localStorage.setItem('hx-mana', String(Math.round(MANA.v))); } catch (e) {} }
function drawMagicBack(c, S, t) {
  // ley-lijnen met energie die naar de deuren stroomt
  if (S.id === 'street') { S.doors.forEach((d, i) => { const x1 = 750, y1 = 505, x2 = d.ex, y2 = d.ey; c.strokeStyle = 'rgba(126,224,255,.10)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 40, x2, y2); c.stroke();
      for (let k = 0; k < 2; k++) { const u = ((t * 0.25 + i * 0.13 + k * 0.5) % 1), ix = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2, iy = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * ((y1 + y2) / 2 + 40) + u * u * y2; c.fillStyle = 'rgba(126,224,255,.7)'; c.beginPath(); c.arc(ix, iy, 2.5, 0, 7); c.fill(); } });
    // portalen voor elke deur
    S.doors.forEach((d, i) => { const x = d.ex, y = d.top ? d.ey - 26 : d.ey + 22; c.save(); c.translate(x, y); c.scale(1, 0.35); for (let k = 0; k < 3; k++) { c.strokeStyle = 'rgba(192,132,252,' + (0.35 - k * 0.09) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 18 + k * 7 + Math.sin(t * 3 + i + k) * 2, t * (1 + k * 0.4), t * (1 + k * 0.4) + 4.5); c.stroke(); } c.restore(); });
  }
  // magische cirkel onder de tafels
  S.tables.forEach(T => { const cx = T.x + T.w / 2, cy = T.y + T.h / 2 + 8, col = T.kind === 'casino' ? '255,79,160' : '126,224,255'; c.save(); c.translate(cx, cy); c.scale(1, 0.5); c.rotate(t * 0.15);
    c.strokeStyle = 'rgba(' + col + ',.28)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, T.w / 2 + 60, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, T.w / 2 + 46, 0, 7); c.stroke();
    for (let k = 0; k < 12; k++) { const an = k / 12 * Math.PI * 2; c.save(); c.rotate(an); c.fillStyle = 'rgba(' + col + ',' + (0.3 + 0.3 * Math.sin(t * 2 + k)) + ')'; c.font = '700 14px system-ui'; c.textAlign = 'center'; c.fillText('ᚺᛖᚨᛏᚨᛒᛁᚲ'[k % 8] || '✦', 0, -(T.w / 2 + 50)); c.restore(); }
    c.restore(); });
  // mana-orbs
  WD.orbs.forEach(o => { if (o.off > 0) return; const b = Math.sin(t * 2.5 + o.ph) * 4, g = c.createRadialGradient(o.x, o.y - 16 + b, 1, o.x, o.y - 16 + b, 18); g.addColorStop(0, 'rgba(220,250,255,.95)'); g.addColorStop(0.35, 'rgba(126,224,255,.75)'); g.addColorStop(1, 'rgba(126,224,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(o.x, o.y - 16 + b, 18, 0, 7); c.fill(); c.fillStyle = 'rgba(126,224,255,.25)'; c.beginPath(); c.ellipse(o.x, o.y, 9, 3, 0, 0, 7); c.fill(); });
}
function drawMagicFront(c, S, t) {
  S.doors.forEach((d, i) => { const tx = d.ex != null ? d.ex : d.x + d.w / 2, ty = d.ey != null ? d.ey : d.y - 6, up = d.top !== false && S.id === 'street', y = (up ? ty - 70 : S.id === 'street' ? ty + 60 : ty - 40) + Math.sin(t * 4 + i) * 5; c.fillStyle = 'rgba(255,209,102,.9)'; c.beginPath(); if (up || S.id !== 'street') { c.moveTo(tx - 9, y - 8); c.lineTo(tx + 9, y - 8); c.lineTo(tx, y + 4); } else { c.moveTo(tx - 9, y + 8); c.lineTo(tx + 9, y + 8); c.lineTo(tx, y - 4); } c.fill(); });
  WD.motes.forEach(m => { const a = 0.35 + 0.35 * Math.sin(t * 3 + m.ph); c.fillStyle = hexA(m.col, a); c.beginPath(); c.arc(m.x, m.y, m.r, 0, 7); c.fill(); });
  WD.parts.forEach(q => { const k = q.t / q.life; if (q.ring) { c.strokeStyle = hexA(q.col, 1 - k); c.lineWidth = 3 * (1 - k) + 1; c.save(); c.translate(q.x, q.y); c.scale(1, 0.45); c.beginPath(); c.arc(0, 0, q.max * k, 0, 7); c.stroke(); c.restore(); return; } c.fillStyle = hexA(q.col, 1 - k); c.beginPath(); c.arc(q.x, q.y, q.r * (1 - k * 0.5), 0, 7); c.fill(); });
}
function wSpell() { // 🔮 Aura Burst: kost 40 mana, puur voor de show
  if (MANA.v < 40 || !WD.P) return; MANA.v -= 40; manaSave(); const P = WD.P, col = auraCol(P);
  P.act = { t0: WD.t }; ring(P.x, P.y - 4, col, 170); ring(P.x, P.y - 4, '#7ee0ff', 120); burst(P.x, P.y - 26, col, 50, 160); burst(P.x, P.y - 26, '#ffffff', 16, 120);
  WD.npcs.forEach(e => { if (Math.hypot(e.x - P.x, e.y - P.y) < 220) { e.act = { t0: WD.t + Math.random() * 0.3 }; faceTo(e, P.x - e.x, P.y - e.y); } });
  wToast('🔮 Aura Burst!');
}


// ---------- 🌍 SAMEN IN ÉÉN WERELD (Ricky 29-12): online spelers als poppetje ----------
const AVK = ['skin', 'hair', 'hairC', 'top', 'topC', 'pants', 'shoes', 'acc'];
function avPack(a) { return [a.skin, AV_HAIR.findIndex(x => x[0] === a.hair), a.hairC, AV_TOP.findIndex(x => x[0] === a.top), a.topC, a.pants, a.shoes, AV_ACC.findIndex(x => x[0] === a.acc)]; }
function avUnpack(v) { if (!Array.isArray(v)) return Object.assign({}, AVD); const g = (arr, i) => (arr[i] || arr[0])[0]; return { skin: +v[0] || 0, hair: g(AV_HAIR, +v[1] || 0), hairC: +v[2] || 0, top: g(AV_TOP, +v[3] || 0), topC: +v[4] || 0, pants: +v[5] || 0, shoes: +v[6] || 0, acc: g(AV_ACC, +v[7] || 0) }; }
WD.rem = {}; WD.netT = 0; WD.netLast = null; WD.netBeat = 0;
function wNetSend(dt) {
  try { if (!PL.on) return; } catch (e) { return; }
  WD.netT += dt; WD.netBeat += dt; if (WD.netT < 0.25) return; WD.netT = 0;
  const P = WD.P, S = WD.scene; if (!P || !S) return;
  const w = { s: S.id, x: Math.round(P.x), y: Math.round(P.y), d: P.dir[0], m: P.moving ? 1 : 0, r: P.run ? 1 : 0, k: P.sitTo > 0.5 ? 1 : 0, a: avPack(WD.av), n: P.name };
  const L = WD.netLast, ch = !L || L.s !== w.s || Math.abs(L.x - w.x) > 3 || Math.abs(L.y - w.y) > 3 || L.d !== w.d || L.m !== w.m || L.k !== w.k;
  if (!ch && WD.netBeat < 4) return; WD.netBeat = 0; WD.netLast = w; plPush({ w });
}
function wNetOff() { try { if (PL.on && WD.netLast) { WD.netLast = null; plPush({ w: null }); } } catch (e) {} }
function wNetRecv(dt) {
  let list = []; try { list = PL.on ? PL.list : []; } catch (e) {}
  const S = WD.scene, now = Date.now(), seen = {};
  list.forEach(q => { const w = q.w; if (!w || w.s !== S.id || now - (q.wt || 0) > 15000) return; seen[q.pid] = 1;
    let e = WD.rem[q.pid]; if (!e) { e = WD.rem[q.pid] = mkEnt(q.name, avUnpack(w.a), w.x, w.y); e.remote = true; e.pid = q.pid; burst(w.x, w.y - 20, '#3ddc84', 14, 80); }
    e.name = q.name; e.av = avUnpack(w.a); e.tx = w.x; e.ty = w.y; e.tdir = { l: 'left', r: 'right', u: 'up', d: 'down' }[w.d] || 'down'; e.run = !!w.r; e.sitTo = w.k ? 1 : 0; });
  Object.keys(WD.rem).forEach(id => { if (!seen[id]) delete WD.rem[id]; });
  Object.values(WD.rem).forEach(e => { if (e.turnT > 0) e.turnT = Math.max(0, e.turnT - dt); e.sitK += (e.sitTo - e.sitK) * Math.min(1, dt * 7);
    const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
    if (d > 260) { e.x = e.tx; e.y = e.ty; d && 0; }
    else if (d > 1.5) { const sp = Math.max((e.run ? 230 : 120) * 1.15, d * 3) * dt; const k = Math.min(1, sp / d); e.x += dx * k; e.y += dy * k; e.moving = true; e.phase += dt * (e.run ? 15 : 10); faceTo(e, dx, dy); }
    else { e.moving = false; if (e.tdir && e.dir !== e.tdir) { e.dir = e.tdir; e.turnT = 0.16; } } });
}
function wOnlinePanel(open) {
  const box = $('wGo'); $('wHint').hidden = !!open; if (!open) { box.classList.remove('show'); return; }
  let list = []; try { list = PL.on ? PL.list : []; } catch (e) {}
  box.innerHTML = '<b>👥 Online spelers</b>' + (list.length ? list.map(q => '<button data-inv="' + q.pid + '">📨 ' + esc(q.name) + (q.w && q.w.s === WD.scene.id ? ' · hier' : q.w ? ' · in de wereld' : '') + '</button>').join('') : '<span style="flex-basis:100%;text-align:center;color:#c9b98f;font-size:13px">Nu niemand anders online. Zet «Zichtbaar» aan in het menu (Online spelen) om elkaar te zien.</span>') + '<button data-inv="x" class="x">✕</button>';
  box.classList.add('show');
  box.onclick = e => { const b = e.target.closest('button[data-inv]'); if (!b) return; box.classList.remove('show'); $('wHint').hidden = false; if (b.dataset.inv === 'x') return; wInvite(b.dataset.inv); };
}
async function wInvite(pid) { // uitnodigen vanuit de wereld: er wordt een tafel gemaakt en je vriend krijgt de JOIN-balk
  wToast('📨 Uitnodiging wordt verstuurd…');
  try { await plInviteTo(pid); } catch (e) { console.log('wInvite', e); }
  try { if (NET.mode === 'hostLobby') { wHide(); $('setup').classList.add('show'); try { $('hdOnline').open = true; } catch (e) {} } } catch (e) {}
}

// ---------- de ruimtes ----------
const DOORS_STREET = [
  { id: 'stadium', label: '🏟 Stadium', col: '#1f6f45', x: 140 },
  { id: 'casino', label: '🎰 HeataCino', col: '#7a1d22', x: 420 },
  { id: 'legends', label: '👑 Hall of Legends', col: '#5a4300', x: 700 },
  { id: 'home', label: '🏠 Mijn Huis', col: '#3a2a55', x: 980 },
  { id: 'lore', label: '📜 Archief', col: '#3d3328', x: 1260 }
];
const DOORS_STREET2 = [
  { id: 'hall', label: '🏛 Hall of Fame', col: '#4a3a1a', x: 280 },
  { id: 'dome', label: '🏆 Tournament Dome', col: '#2a2a5a', x: 640 },
  { id: 'lab', label: '🧪 Ability Lab', col: '#1d4a4a', x: 1000 },
  { id: 'story', label: '📖 Story Tower', col: '#4a1d3a', x: 1340 }
];
function mkScenes() {
  const S = {};
  S.street = { id: 'street', name: 'The HeataStreets', w: 1500, h: 1000, spawn: { x: 750, y: 630 }, obst: [], doors: [], tables: [], deco: [] };
  DOORS_STREET.forEach(d => { S.street.obst.push({ x: d.x - 110, y: 0, w: 220, h: 250 }); S.street.doors.push({ id: d.id, label: d.label, col: d.col, x: d.x - 26, y: 244, w: 52, h: 30, to: d.id, ex: d.x, ey: 290, top: true }); });
  DOORS_STREET2.forEach(d => { S.street.obst.push({ x: d.x - 110, y: 820, w: 220, h: 180 }); S.street.doors.push({ id: d.id, label: d.label, col: d.col, x: d.x - 26, y: 808, w: 52, h: 26, to: d.id, ex: d.x, ey: 780, top: false }); });
  S.street.obst.push({ x: 690, y: 470, w: 120, h: 70 }); // fontein
  S.stadium = { id: 'stadium', name: '🏟 Stadium', w: 900, h: 700, spawn: { x: 450, y: 620 }, obst: [{ x: 290, y: 250, w: 320, h: 170 }, { x: 0, y: 0, w: 900, h: 120 }], doors: [{ id: 'out', label: '🚪 Naar buiten', x: 420, y: 668, w: 60, h: 32, to: 'street', from: 'stadium' }], tables: [], deco: [] };
  S.stadium.tables.push({ id: 'stadT', kind: 'stadium', x: 290, y: 250, w: 320, h: 170, chairs: [
    { x: 370, y: 228, face: 'down' }, { x: 530, y: 228, face: 'down' }, { x: 640, y: 335, face: 'left' }, { x: 530, y: 446, face: 'up' }, { x: 370, y: 446, face: 'up', mine: true }, { x: 260, y: 335, face: 'right' }] });
  S.casino = { id: 'casino', name: '🎰 HeataCino', w: 900, h: 700, spawn: { x: 450, y: 620 }, obst: [{ x: 270, y: 230, w: 360, h: 180 }, { x: 0, y: 0, w: 900, h: 110 }, { x: 30, y: 150, w: 70, h: 330 }, { x: 800, y: 150, w: 70, h: 330 }], doors: [{ id: 'out', label: '🚪 Naar buiten', x: 420, y: 668, w: 60, h: 32, to: 'street', from: 'casino' }], tables: [], deco: [] };
  S.casino.tables.push({ id: 'casT', kind: 'casino', x: 270, y: 230, w: 360, h: 180, dealers: [{ x: 400, y: 214 }, { x: 500, y: 214 }], chairs: [
    { x: 250, y: 300, face: 'right' }, { x: 300, y: 432, face: 'up' }, { x: 400, y: 440, face: 'up', mine: true }, { x: 500, y: 440, face: 'up' }, { x: 600, y: 432, face: 'up' }, { x: 650, y: 300, face: 'left' }] });
  return S;
}

// ---------- pad zoeken (grid A*) ----------
function walkable(S, x, y) { if (x < 20 || y < 20 || x > S.w - 20 || y > S.h - 12) return false; for (const o of S.obst) if (x > o.x - 12 && x < o.x + o.w + 12 && y > o.y - 6 && y < o.y + o.h + 12) return false; return true; }
function findPath(S, sx, sy, tx, ty) {
  const C = 20, W = Math.ceil(S.w / C), H = Math.ceil(S.h / C), id = (i, j) => j * W + i, key = (x, y) => [Math.max(0, Math.min(W - 1, Math.round(x / C))), Math.max(0, Math.min(H - 1, Math.round(y / C)))];
  const ok = (i, j) => i >= 0 && j >= 0 && i < W && j < H && walkable(S, i * C, j * C);
  let [si, sj] = key(sx, sy), [ti, tj] = key(tx, ty);
  if (!ok(ti, tj)) { let best = null, bd = 1e9; for (let r = 1; r < 12 && !best; r++) for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) { const i = ti + di, j = tj + dj; if (ok(i, j)) { const d = di * di + dj * dj; if (d < bd) { bd = d; best = [i, j]; } } } if (!best) return null; [ti, tj] = best; tx = ti * C; ty = tj * C; }
  if (!ok(si, sj)) return [{ x: tx, y: ty }];
  const open = [id(si, sj)], g = new Map([[id(si, sj), 0]]), from = new Map(), hh = (i, j) => Math.hypot(i - ti, j - tj), seen = new Set(); let n = 0;
  while (open.length && n++ < 6000) {
    let bi = 0; for (let k = 1; k < open.length; k++) { const a = open[k], b = open[bi]; if (g.get(a) + hh(a % W, (a / W) | 0) < g.get(b) + hh(b % W, (b / W) | 0)) bi = k; }
    const cur = open.splice(bi, 1)[0]; const ci = cur % W, cj = (cur / W) | 0; if (ci === ti && cj === tj) break; seen.add(cur);
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const ni = ci + di, nj = cj + dj; if (!ok(ni, nj) || (di && dj && (!ok(ci + di, cj) || !ok(ci, cj + dj)))) continue; const nid = id(ni, nj); if (seen.has(nid)) continue; const ng = g.get(cur) + (di && dj ? 1.414 : 1); if (!g.has(nid) || ng < g.get(nid)) { g.set(nid, ng); from.set(nid, cur); if (open.indexOf(nid) < 0) open.push(nid); } }
  }
  const end = id(ti, tj); if (!from.has(end) && end !== id(si, sj)) return [{ x: tx, y: ty }];
  const pts = []; let c = end; while (c !== undefined && c !== id(si, sj)) { pts.unshift({ x: (c % W) * C, y: ((c / W) | 0) * C }); c = from.get(c); }
  if (pts.length) { pts[pts.length - 1] = { x: tx, y: ty }; }
  // inkorten: punten overslaan zolang de lijn vrij is
  const out = []; let px = sx, py = sy, k = 0;
  while (k < pts.length) { let far = k; for (let m = pts.length - 1; m > k; m--) { if (lineFree(S, px, py, pts[m].x, pts[m].y)) { far = m; break; } } out.push(pts[far]); px = pts[far].x; py = pts[far].y; k = far + 1; }
  return out;
}
function lineFree(S, x1, y1, x2, y2) { const d = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(d / 8); for (let i = 1; i < n; i++) { if (!walkable(S, x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n)) return false; } return true; }

// ---------- entiteiten ----------
function mkEnt(name, av, x, y) { return { name, av, x, y, dir: 'down', moving: false, run: false, phase: 0, path: [], sitK: 0, sitTo: 0, chair: null, seed: Math.random() * 10, turnT: 0, act: null, idleT: 1 + Math.random() * 3 }; }
function faceTo(e, dx, dy) { const nd = Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); if (nd !== e.dir) { e.dir = nd; e.turnT = 0.16; } }
function stepEnt(e, dt, S) {
  if (e.turnT > 0) e.turnT = Math.max(0, e.turnT - dt);
  e.sitK += (e.sitTo - e.sitK) * Math.min(1, dt * 7); if (Math.abs(e.sitTo - e.sitK) < 0.01) e.sitK = e.sitTo;
  if (e.sitTo > 0 || e.sitK > 0.05) { e.moving = false; return; }
  if (!e.path.length) { e.moving = false; return; }
  const p = e.path[0], dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy), sp = (e.run ? 230 : 120) * dt;
  faceTo(e, dx, dy);
  if (d <= sp) { e.x = p.x; e.y = p.y; e.path.shift(); if (!e.path.length) { e.moving = false; if (e.onArrive) { const f = e.onArrive; e.onArrive = null; f(); } } }
  else { e.x += dx / d * sp; e.y += dy / d * sp; e.moving = true; e.phase += dt * (e.run ? 15 : 10); }
}
function goTo(e, x, y, run, then) { const pth = findPath(WD.scene, e.x, e.y, x, y); if (!pth) return false; e.path = pth; e.run = !!run; e.onArrive = then || null; return true; }

// ---------- scene laden ----------
function wLoad(id, at) {
  WD.scenes = WD.scenes || mkScenes(); const S = WD.scenes[id]; WD.scene = S; WD.npcs = [];
  const P = WD.P || mkEnt(myName(), WD.av, S.spawn.x, S.spawn.y); WD.P = P; P.name = myName(); P.av = WD.av; P.path = []; P.sitK = 0; P.sitTo = 0; P.chair = null; P.moving = false;
  const sp = at || S.spawn; P.x = sp.x; P.y = sp.y; P.dir = id === 'street' ? 'down' : 'up';
  const pool = (typeof ownNames === 'function' ? BOTS.map((b, i) => ownNames()[i] || b) : BOTS.slice()).filter(n => n && n !== P.name);
  S.tables.forEach(T => { T.chairs.forEach(c => { c.occ = null; }); });
  if (id === 'stadium') { const T = S.tables[0], k = 2 + Math.floor(Math.random() * 3); T.botNames = pool.slice(0, k); const free = T.chairs.filter(c => !c.mine); T.botNames.forEach((n, i) => { const c = free[i]; const e = mkEnt(n, avOf(n), c.x, c.y); e.dir = c.face; e.sitTo = e.sitK = 1; e.chair = c; c.occ = n; WD.npcs.push(e); }); }
  if (id === 'casino') { const T = S.tables[0], k = 1 + Math.floor(Math.random() * 3); T.botNames = pool.slice(0, k); T.dealerNames = pool.slice(k, k + 2); const free = T.chairs.filter(c => !c.mine); T.botNames.forEach((n, i) => { const c = free[i * 2 % free.length]; const e = mkEnt(n, avOf(n), c.x, c.y); e.dir = c.face; e.sitTo = e.sitK = 1; e.chair = c; c.occ = n; WD.npcs.push(e); });
    T.dealerNames.forEach((n, i) => { const d = T.dealers[i], av = Object.assign(avOf(n), { acc: 'hoed', top: 'pak', topC: 5 }); const e = mkEnt(n, av, d.x, d.y); e.dir = 'down'; e.dealer = true; WD.npcs.push(e); }); }
  if (id === 'street') { pool.slice(0, 7).forEach((n, i) => { const e = mkEnt(n, avOf(n), 200 + i * 170, 380 + (i % 3) * 120); e.wander = true; WD.npcs.push(e); }); }
  magicInit(S); WD.doorFree = false;
  const cz = wZoom(); WD.cam = { x: P.x, y: P.y - 40, z: cz }; WD.camT = null;
  $('wRoom').textContent = S.name; wHint();
}
function wZoom() { const vw = innerWidth, vh = innerHeight; return Math.max(0.85, Math.min(1.7, Math.min(vw / 620, vh / 560))); }
function wHint() { const S = WD.scene; $('wHint').textContent = S.id === 'street' ? 'Tik op een gebouw of loop naar de gouden pijl om naar binnen te gaan · 🗺 = snel ergens heen' : (S.id === 'stadium' ? 'Tik op een stoel: je kiest hoe je speelt en gaat aan tafel zitten · pak de blauwe mana-orbs' : 'Tik op een vrije stoel om aan tafel te gaan zitten · pak de blauwe mana-orbs'); }

// ---------- tekenen van de wereld ----------
function wDraw() {
  const cv = $('wCv'), c = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const S0 = WD.scene; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = S0.id === 'street' ? '#1d1d22' : S0.id === 'casino' ? '#1a070a' : '#0d1a14'; c.fillRect(0, 0, W, H);
  const S = WD.scene, cam = WD.cam, t = WD.t;
  c.save(); c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  if (S.id === 'street') drawStreet(c, S, t); else drawRoom(c, S, t);
  drawMagicBack(c, S, t);
  // diepte-sortering: alles met een y
  const ents = WD.npcs.concat(Object.values(WD.rem || {}), [WD.P]).slice().sort((a, b) => a.y - b.y);
  const tables = S.tables;
  const items = ents.map(e => ({ y: e.y, f: () => { drawAura(c, e, t); drawChar(c, e, t); } }));
  tables.forEach(T => items.push({ y: T.y + T.h * 0.55, f: () => drawTable(c, T, t) }));
  tables.forEach(T => T.chairs.forEach(ch => items.push({ y: ch.y - 1, f: () => drawChair(c, ch, T) })));
  items.sort((a, b) => a.y - b.y).forEach(i => i.f());
  if (S.id === 'street') drawStreetFront(c, S, t);
  drawMagicFront(c, S, t);
  c.restore();
  // naambalken (altijd leesbaar, boven alles)
  const toScr = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];
  c.textAlign = 'center'; c.textBaseline = 'middle';
  ents.forEach(e => { const [sx, sy] = toScr(e.x, e.y - 62 + (e.sitK || 0) * 9); if (sx < -60 || sx > W + 60 || sy < -30 || sy > H + 30) return; const me = e === WD.P, txt = (e.dealer ? '🎩 ' : e.remote ? '🌐 ' : '') + e.name; c.font = (me ? '800 ' : '700 ') + '13px Barlow, system-ui, sans-serif'; const tw = c.measureText(txt).width + 16;
    c.fillStyle = me ? 'rgba(255,209,102,.95)' : e.remote ? 'rgba(20,110,60,.92)' : e.dealer ? 'rgba(60,40,0,.85)' : 'rgba(0,0,0,.62)'; rr(c, sx - tw / 2, sy - 10, tw, 20, 10); c.fill(); if (!me) { c.strokeStyle = e.dealer ? '#ffd166' : 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.stroke(); }
    c.fillStyle = me ? '#2a1a00' : '#fff'; c.fillText(txt, sx, sy + 1); });
  // deurlabels en stoelmarkering
  S.doors.forEach(d => { const [sx, sy] = toScr(d.x + d.w / 2, d.top === false ? d.y + d.h + 22 : d.y - 18); if (S.id === 'street') return; c.font = '700 12px Barlow, system-ui'; const tw = c.measureText(d.label).width + 14; c.fillStyle = 'rgba(20,10,10,.75)'; rr(c, sx - tw / 2, sy - 9, tw, 18, 9); c.fill(); c.fillStyle = '#ffd166'; c.fillText(d.label, sx, sy + 1); });
  if (WD.toast && t - WD.toast.t0 < 2.2) { c.globalAlpha = Math.min(1, (2.2 - (t - WD.toast.t0)) * 2); c.font = '800 15px Barlow, system-ui'; const tw = c.measureText(WD.toast.x).width + 28; c.fillStyle = 'rgba(0,0,0,.8)'; rr(c, W / 2 - tw / 2, H - 120, tw, 34, 17); c.fill(); c.fillStyle = '#ffd166'; c.fillText(WD.toast.x, W / 2, H - 102); c.globalAlpha = 1; }
  if (WD.fade > 0) { c.fillStyle = 'rgba(0,0,0,' + Math.min(1, WD.fade) + ')'; c.fillRect(0, 0, W, H); }
}
function drawStreet(c, S, t) {
  // straat, stoep, plein
  c.fillStyle = '#26262b'; c.fillRect(0, 0, S.w, S.h);
  c.fillStyle = '#34343a'; c.fillRect(0, 250, S.w, 70); c.fillRect(0, 740, S.w, 80);
  c.fillStyle = '#2d2d33'; for (let x = 0; x < S.w; x += 60) { c.fillRect(x, 320, 58, 2); c.fillRect(x, 738, 58, 2); }
  c.strokeStyle = 'rgba(255,209,102,.35)'; c.lineWidth = 4; c.setLineDash([30, 26]); c.beginPath(); c.moveTo(0, 530); c.lineTo(S.w, 530); c.stroke(); c.setLineDash([]);
  // plein met tegels
  c.fillStyle = '#3a2f2a'; rr(c, 560, 400, 380, 260, 40); c.fill(); c.strokeStyle = 'rgba(255,209,102,.18)'; c.lineWidth = 2; c.stroke();
  // fontein
  c.fillStyle = '#4b4b55'; c.beginPath(); c.ellipse(750, 505, 70, 38, 0, 0, 7); c.fill(); c.fillStyle = '#2f6fd6'; c.beginPath(); c.ellipse(750, 503, 58, 29, 0, 0, 7); c.fill();
  for (let i = 0; i < 14; i++) { const k = (t * 0.9 + i / 14) % 1, an = i / 14 * Math.PI * 2; c.fillStyle = 'rgba(180,220,255,' + (1 - k) * 0.8 + ')'; c.beginPath(); c.arc(750 + Math.cos(an) * k * 40, 480 - Math.sin(k * Math.PI) * 30 + Math.sin(an) * k * 14, 2.2, 0, 7); c.fill(); }
  c.fillStyle = '#ffd166'; c.font = '900 13px Barlow, system-ui'; c.textAlign = 'center'; c.fillText('HEATA LA HEAT', 750, 560);
  // lantaarns met zacht flikkerend licht
  [120, 400, 680, 960, 1240].forEach((x, i) => { [330, 728].forEach(y => { const fl = 0.75 + Math.sin(t * 3 + i * 1.7 + y) * 0.08 + (Math.sin(t * 17 + i) > 0.97 ? -0.3 : 0); const g = c.createRadialGradient(x + 40, y, 4, x + 40, y, 90); g.addColorStop(0, 'rgba(255,190,90,' + 0.35 * fl + ')'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(x - 60, y - 90, 200, 180); c.fillStyle = '#18181c'; c.fillRect(x + 38, y - 40, 4, 40); c.fillStyle = 'rgba(255,214,140,' + fl + ')'; c.beginPath(); c.arc(x + 40, y - 42, 5, 0, 7); c.fill(); }); });
}
function drawFacade(c, d, top, t) {
  const x = d.x - 110, y = top ? 0 : 820, h = top ? 250 : 180;
  c.fillStyle = d.col; c.fillRect(x, y, 220, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, top ? y + h - 8 : y, 220, 8);
  for (let r = 0; r < (top ? 3 : 1); r++) for (let k = 0; k < 4; k++) { const on = Math.sin(t * 0.4 + k * 2.1 + r * 3.3 + x) > -0.6; c.fillStyle = on ? 'rgba(255,214,140,.75)' : 'rgba(30,30,40,.8)'; c.fillRect(x + 20 + k * 50, y + (top ? 30 + r * 56 : 40), 30, 36); }
  const dx = d.x - 26, dy = top ? 244 - 50 : 834; c.fillStyle = '#140a08'; c.fillRect(dx, dy, 52, 50); c.fillStyle = 'rgba(255,209,102,.65)'; c.fillRect(dx + 22, dy + 24, 3, 4);
  const pulse = 0.6 + Math.sin(t * 2 + x) * 0.25 + (Math.sin(t * 13 + x) > 0.96 ? -0.4 : 0); // neonbord
  c.font = '900 17px Barlow, system-ui'; c.textAlign = 'center'; const sy = top ? 150 : 812; c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, x + 10, sy - 2, 200, 28, 8); c.fill(); c.shadowColor = '#ff7a2a'; c.shadowBlur = 12 * pulse; c.fillStyle = 'rgba(255,209,102,' + (0.55 + pulse * 0.45) + ')'; c.fillText(d.label, d.x, sy + 18); c.shadowBlur = 0;
}
function drawStreetFront(c, S, t) { DOORS_STREET.forEach(d => drawFacade(c, d, true, t)); DOORS_STREET2.forEach(d => drawFacade(c, d, false, t)); }
function drawRoom(c, S, t) {
  const cas = S.id === 'casino';
  c.fillStyle = cas ? '#2a0c10' : '#1a2a22'; c.fillRect(0, 0, S.w, S.h);
  for (let x = 0; x < S.w; x += 50) for (let y = 120; y < S.h; y += 50) { if (((x + y) / 50) % 2) { c.fillStyle = cas ? 'rgba(255,209,102,.035)' : 'rgba(255,255,255,.03)'; c.fillRect(x, y, 50, 50); } }
  c.fillStyle = cas ? '#4a0f16' : '#13372a'; c.fillRect(0, 0, S.w, 120); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 112, S.w, 8);
  if (cas) { // tapijt, kroonluchter-licht, gokkasten
    c.fillStyle = '#5e121b'; rr(c, 200, 160, 500, 460, 30); c.fill(); c.strokeStyle = '#c9a227'; c.lineWidth = 3; c.stroke();
    const g = c.createRadialGradient(450, 320, 20, 450, 320, 320); g.addColorStop(0, 'rgba(255,220,150,' + (0.18 + Math.sin(t * 1.3) * 0.03) + ')'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(100, 0, 700, 700);
    [[30, 150], [30, 260], [30, 370], [800, 150], [800, 260], [800, 370]].forEach(([x, y], i) => { c.fillStyle = '#3a3a44'; rr(c, x, y, 70, 100, 8); c.fill(); c.fillStyle = '#111'; c.fillRect(x + 10, y + 18, 50, 30); const sym = ['🍒', '7', '🔥', '💎', '👑'];
      for (let k = 0; k < 3; k++) { c.fillStyle = '#ffd166'; c.font = '700 13px system-ui'; c.textAlign = 'center'; c.fillText(sym[Math.floor(t * 6 + i * 3 + k * 7) % sym.length], x + 18 + k * 17, y + 38); }
      const on = Math.sin(t * 5 + i) > 0; c.fillStyle = on ? '#ff4fa0' : '#7a1d22'; c.beginPath(); c.arc(x + 35, y + 10, 4, 0, 7); c.fill(); c.fillStyle = '#c9a227'; c.fillRect(x + 62, y + 50, 4, 30); });
    c.font = '900 30px Barlow, system-ui'; c.textAlign = 'center'; c.shadowColor = '#ff4fa0'; c.shadowBlur = 16 + Math.sin(t * 3) * 6; c.fillStyle = '#ffd166'; c.fillText('🎰 HEATACINO', 450, 72); c.shadowBlur = 0;
  } else { // tribunes met bewegende vlaggen
    c.fillStyle = '#0f2a20'; for (let r = 0; r < 3; r++) c.fillRect(0, 14 + r * 30, S.w, 22);
    for (let k = 0; k < 9; k++) { const x = 60 + k * 100, w = Math.sin(t * 3 + k) * 6; c.fillStyle = k % 2 ? '#c4161c' : '#ffd166'; c.beginPath(); c.moveTo(x, 20); c.lineTo(x + 40 + w, 30); c.lineTo(x, 44); c.fill(); }
    c.font = '900 28px Barlow, system-ui'; c.textAlign = 'center'; c.fillStyle = '#ffd166'; c.fillText('🏟 HEATABIX STADIUM', 450, 104);
    const g = c.createRadialGradient(450, 335, 20, 450, 335, 300); g.addColorStop(0, 'rgba(255,255,220,' + (0.12 + Math.sin(t * 1.1) * 0.02) + ')'); g.addColorStop(1, 'rgba(255,255,220,0)'); c.fillStyle = g; c.fillRect(100, 60, 700, 600);
  }
  S.doors.forEach(d => { c.fillStyle = '#140a08'; c.fillRect(d.x, d.y, d.w, d.h); c.fillStyle = 'rgba(255,209,102,.6)'; c.fillRect(d.x, d.y, d.w, 3); });
}
function drawTable(c, T, t) {
  const cas = T.kind === 'casino', cx = T.x + T.w / 2, cy = T.y + T.h / 2;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(cx, cy + 12, T.w / 2 + 6, T.h / 2, 0, 0, 7); c.fill();
  c.fillStyle = cas ? '#5a3214' : '#4a2a14'; c.beginPath(); c.ellipse(cx, cy, T.w / 2, T.h / 2, 0, 0, 7); c.fill();
  const g = c.createRadialGradient(cx, cy - 10, 10, cx, cy, T.w / 2); g.addColorStop(0, cas ? '#2a8a52' : '#2f7d4c'); g.addColorStop(1, cas ? '#0d4a28' : '#14492c'); c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, T.w / 2 - 12, T.h / 2 - 10, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,209,102,.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, cy, T.w / 2 - 30, T.h / 2 - 26, 0, 0, 7); c.stroke();
  // kaarten op tafel
  for (let k = 0; k < 4; k++) { c.save(); c.translate(cx - 30 + k * 6, cy - 4); c.rotate(-0.2 + k * 0.13); c.fillStyle = '#fff'; rr(c, -9, -13, 18, 26, 3); c.fill(); c.fillStyle = k % 2 ? '#c4161c' : '#111'; c.font = 'bold 9px system-ui'; c.textAlign = 'center'; c.fillText(['A', '2', 'K', '7'][k], 0, -2); c.restore(); }
  c.fillStyle = '#7a1d22'; rr(c, cx + 30, cy - 14, 20, 28, 3); c.fill(); c.strokeStyle = '#ffd166'; c.lineWidth = 1; c.stroke();
  if (cas) { [[-90, 30], [-60, 40], [60, 40], [90, 30]].forEach(([dx, dy], i) => { for (let s = 0; s < 3; s++) { c.fillStyle = ['#2f6fd6', '#d63b3b', '#1f9d55', '#222'][i]; c.beginPath(); c.ellipse(cx + dx, cy + dy - s * 3, 9, 4, 0, 0, 7); c.fill(); } }); }
  c.fillStyle = 'rgba(255,209,102,.8)'; c.font = '900 11px Barlow, system-ui'; c.textAlign = 'center'; c.fillText(cas ? 'HEATACINO · 2 DEALERS' : 'HEATABIX', cx, cy + 34);
}
function drawChair(c, ch, T) {
  const free = !ch.occ, me = WD.P && WD.P.chair === ch;
  c.fillStyle = me ? '#ffd166' : free ? '#7a5634' : '#4a3420';
  c.save(); c.translate(ch.x, ch.y); rr(c, -13, -8, 26, 16, 5); c.fill();
  c.fillStyle = shade(me ? '#ffd166' : '#7a5634', -30); const bk = ch.face; if (bk === 'up') c.fillRect(-13, 6, 26, 6); else if (bk === 'down') c.fillRect(-13, -16, 26, 6); else if (bk === 'left') c.fillRect(11, -14, 6, 24); else c.fillRect(-17, -14, 6, 24);
  if (free && !WD.inGame && !(WD.P && WD.P.chair)) { const p = 0.5 + Math.sin(WD.t * 4) * 0.5; c.strokeStyle = 'rgba(255,209,102,' + (0.35 + p * 0.5) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 2, 18, 9, 0, 0, 7); c.stroke(); }
  c.restore();
}

// ---------- lus ----------
function wLoop(ts) {
  if (!WD.on) { WD.raf = 0; return; }
  const dt = Math.min(0.05, (ts - (WD.last || ts)) / 1000); WD.last = ts; WD.t += dt;
  const S = WD.scene, P = WD.P;
  // toetsenbord
  const kx = (WD.keys.ArrowRight || WD.keys.d ? 1 : 0) - (WD.keys.ArrowLeft || WD.keys.a ? 1 : 0), ky = (WD.keys.ArrowDown || WD.keys.s ? 1 : 0) - (WD.keys.ArrowUp || WD.keys.w ? 1 : 0);
  if ((kx || ky) && !P.chair && !WD.busy) { const sp = (WD.keys.Shift ? 230 : 120) * dt, nx = P.x + kx * sp, ny = P.y + ky * sp; P.path = []; P.onArrive = null; P.run = !!WD.keys.Shift; faceTo(P, kx, ky); if (walkable(S, nx, P.y)) P.x = nx; if (walkable(S, P.x, ny)) P.y = ny; P.moving = true; P.phase += dt * (P.run ? 15 : 10); }
  else stepEnt(P, dt, S);
  WD.npcs.forEach(e => { stepEnt(e, dt, S); if (e.wander && !e.path.length) { e.idleT -= dt; if (e.idleT <= 0) { e.idleT = 2 + Math.random() * 4; for (let k = 0; k < 6; k++) { const x = 60 + Math.random() * (S.w - 120), y = 340 + Math.random() * 380; if (walkable(S, x, y)) { goTo(e, x, y, Math.random() < 0.15); break; } } if (Math.random() < 0.25) e.act = { t0: WD.t }; } }
    if (e.sitK > 0.9 && Math.random() < dt * 0.15) e.act = { t0: WD.t }; });
  magicStep(dt); wNetSend(dt); wNetRecv(dt);
  if (!WD.busy && !P.chair && !P.doorTo && WD.fadeTo == null) { let near = null; for (const d of S.doors) { const tx = d.ex != null ? d.ex : d.x + d.w / 2, ty = d.ey != null ? d.ey : d.y - 6; if (Math.hypot(P.x - tx, P.y - ty) < 28) near = d; }
    if (!near) WD.doorFree = true; else if (WD.doorFree && !P.path.length) { WD.doorFree = false; P.act = { t0: WD.t }; wEnter(near); } }
  // deur in de straat: binnenlopen
  if (!WD.busy && P.path.length === 0 && P.doorTo) { const d = P.doorTo; P.doorTo = null; wEnter(d); }
  // camera
  if (WD.camT) { const k = Math.min(1, (WD.t - WD.camT.t0) / WD.camT.dur), e2 = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; WD.cam.x = WD.camT.x0 + (WD.camT.x - WD.camT.x0) * e2; WD.cam.y = WD.camT.y0 + (WD.camT.y - WD.camT.y0) * e2; WD.cam.z = WD.camT.z0 + (WD.camT.z - WD.camT.z0) * e2; if (k >= 1) { const f = WD.camT.done; WD.camT = null; if (f) f(); } }
  else { const z = wZoom(), W = innerWidth / z / 2, H = innerHeight / z / 2, tx = Math.max(W, Math.min(S.w - W, P.x)), ty = Math.max(H, Math.min(S.h - H, P.y - 30)); WD.cam.x += ((S.w < W * 2 ? S.w / 2 : tx) - WD.cam.x) * Math.min(1, dt * 5); WD.cam.y += ((S.h < H * 2 ? S.h / 2 : ty) - WD.cam.y) * Math.min(1, dt * 5); WD.cam.z += (z - WD.cam.z) * Math.min(1, dt * 4); }
  if (WD.fadeTo != null) { WD.fade += (WD.fadeTo > WD.fade ? 1 : -1) * dt * 4; if ((WD.fadeTo === 1 && WD.fade >= 1) || (WD.fadeTo === 0 && WD.fade <= 0)) { WD.fade = WD.fadeTo; const f = WD.fadeDone; WD.fadeTo = null; WD.fadeDone = null; if (f) f(); } }
  try { wDraw(); } catch (e) { console.log('wDraw', e); }
  WD.raf = requestAnimationFrame(wLoop);
}
function wFade(then) { WD.fadeTo = 1; WD.fadeDone = () => { then(); WD.fadeTo = 0; }; }
function wToast(x) { WD.toast = { x, t0: WD.t }; }

// ---------- interactie ----------
function wTap(ev) {
  if (WD.busy || WD.inGame) return;
  const r = $('wCv').getBoundingClientRect(), sx = ev.clientX - r.left, sy = ev.clientY - r.top, z = WD.cam.z, x = (sx - innerWidth / 2) / z + WD.cam.x, y = (sy - innerHeight / 2) / z + WD.cam.y;
  const now = performance.now(), dbl = now - WD.tapT < 320; WD.tapT = now; const S = WD.scene, P = WD.P;
  if (P.chair) return;
  // stoel?
  for (const T of S.tables) for (const ch of T.chairs) if (Math.hypot(x - ch.x, y - ch.y) < 24) return wSit(T, ch);
  // deur? (ruime tikzone rond elke deur)
  for (const d of S.doors) { const tx = d.ex != null ? d.ex : d.x + d.w / 2, ty = d.ey != null ? d.ey : d.y - 6; if (Math.hypot(x - tx, y - ty) < 60) { P.doorTo = null; goTo(P, tx, ty, dbl, () => { P.act = { t0: WD.t }; P.doorTo = d; }); return; } }
  for (const d of S.doors) { const pad = 16; if (x > d.x - pad && x < d.x + d.w + pad && y > d.y - pad - (d.top ? 50 : 0) && y < d.y + d.h + pad + (d.top === false ? 40 : 0)) { const tx = d.ex != null ? d.ex : d.x + d.w / 2, ty = d.ey != null ? d.ey : d.y - 6; P.doorTo = null; goTo(P, tx, ty, dbl, () => { P.act = { t0: WD.t }; P.doorTo = d; }); return; } }
  // gevel in de straat (tik op het gebouw)
  if (S.id === 'street') { const all = DOORS_STREET.map(d => [d, true]).concat(DOORS_STREET2.map(d => [d, false])); for (const [d, top] of all) { if (x > d.x - 110 && x < d.x + 110 && ((top && y < 250) || (!top && y > 820))) { const door = S.doors.find(q => q.id === d.id); goTo(P, door.ex, door.ey, dbl, () => { P.act = { t0: WD.t }; P.doorTo = door; }); return; } } }
  // online speler?
  for (const e of Object.values(WD.rem || {})) if (Math.hypot(x - e.x, y - (e.y - 25)) < 24) { P.act = { t0: WD.t }; faceTo(P, e.x - P.x, e.y - P.y); ask([{ k: 'a', t: '🌐 ' + e.name + ' is online. Wat wil je doen?', o: [['wave', '👋 Zwaaien'], ['inv', '📨 Uitnodigen voor een potje'], ['x', 'Niets']] }], a => { if (a.a === 'wave') { P.act = { t0: WD.t }; try { plPush({ wave: { to: e.pid, t: Date.now() } }); } catch (er) {} wToast('👋 Je zwaait naar ' + e.name); } else if (a.a === 'inv') wInvite(e.pid); }); return; }
  // poppetje?
  for (const e of WD.npcs) if (Math.hypot(x - e.x, y - (e.y - 25)) < 22) { e.act = { t0: WD.t }; faceTo(e, P.x - e.x, P.y - e.y); P.act = { t0: WD.t }; wToast('👋 ' + e.name + (e.dealer ? ': Welkom aan de tafel van het huis' : e.sitK > 0.5 ? ': Kom erbij zitten!' : ': Heata la Heat!')); return; }
  goTo(P, x, y, dbl);
}
function wTravel(open) { // 🗺 snel naar een gebouw: tik en je personage rent erheen en gaat naar binnen
  const box = $('wGo'); $('wHint').hidden = !!open; if (!open) { box.classList.remove('show'); return; }
  const S = WD.scene; const list = S.id === 'street' ? DOORS_STREET.concat(DOORS_STREET2).map(d => [d.id, d.label]) : [['out', '🚪 Naar buiten']];
  box.innerHTML = '<b>🗺 Waar wil je heen?</b>' + list.map(([id, l]) => '<button data-go="' + id + '">' + l + '</button>').join('') + '<button data-go="x" class="x">✕</button>';
  box.classList.add('show');
  box.onclick = e => { const b = e.target.closest('button[data-go]'); if (!b) return; box.classList.remove('show'); $('wHint').hidden = false; if (b.dataset.go === 'x') return; wGoDoor(b.dataset.go); };
}
function wGoDoor(id) {
  const S = WD.scene, P = WD.P, d = S.doors.find(q => q.id === id); if (!d || P.chair || WD.busy) return;
  const tx = d.ex != null ? d.ex : d.x + d.w / 2, ty = d.ey != null ? d.ey : d.y - 6;
  if (Math.hypot(P.x - tx, P.y - ty) < 30) { P.act = { t0: WD.t }; return wEnter(d); }
  P.doorTo = null; goTo(P, tx, ty, true, () => { P.act = { t0: WD.t }; P.doorTo = d; });
  wToast('🏃 Op weg naar ' + d.label.replace(/^\S+\s/, ''));
}
function wEnter(d) {
  const S = WD.scene;
  if (d.to === 'street') { const back = WD.scenes.street.doors.find(q => q.id === d.from); return wFade(() => wLoad('street', back ? { x: back.ex, y: back.ey + 10 } : null)); }
  if (d.to === 'casino') return wFade(() => wLoad(d.to));
  if (d.to === 'stadium') return wFade(() => { wLoad('stadium'); setTimeout(wStadMenu, 450); });
  // bestaande gebouwen van Heat City openen
  WD.busy = true; setTimeout(() => { WD.busy = false; }, 600);
  try {
    if (d.to === 'legends') return legShow();
    if (d.to === 'hall') return scShow();
    if (d.to === 'lore') return $('rulesBox').classList.add('show');
    if (d.to === 'home') { wHide(); cityShow(); return cityHome(); }
    wHide(); const b = document.querySelector('.cityMap [data-z="' + d.to + '"]'); if (b) b.click();
  } catch (e) { console.log('wEnter', e); }
}
function wSeatBots(T, n) { // zet precies n bots aan de stadiontafel (de rest van de stoelen leeg)
  WD.npcs = WD.npcs.filter(e => e.chair == null || T.chairs.indexOf(e.chair) < 0); T.chairs.forEach(c => { if (c.occ !== (WD.P && WD.P.name)) c.occ = null; });
  let names = BOTS.map((b, i) => ownNames()[i] || b); try { const rn = rosterNames(); if (rn) names = rn; } catch (e) {}
  T.botNames = names.slice(0, n); const free = T.chairs.filter(c => !c.mine);
  T.botNames.slice(0, free.length).forEach((nm, i) => { const c = free[i], e = mkEnt(nm, avOf(nm), c.x, c.y); e.dir = c.face; e.sitTo = e.sitK = 1; e.chair = c; c.occ = nm; WD.npcs.push(e); burst(c.x, c.y - 20, '#7ee0ff', 10, 60); });
}
function wStadMenu() { // 🏟 in het stadion: het bestaande menu om te kiezen hoe je speelt
  if (!WD.scene || WD.scene.id !== 'stadium' || WD.inGame) return;
  WD.stadMenu = true; wHide(); $('setup').classList.add('show'); const b = $('sStadBan'); if (b) b.hidden = false; try { $('setup').querySelector('.box').scrollTop = 0; } catch (e) {}
}
function wStadGo() { // Start in het stadion: aan tafel gaan zitten, dan begint het potje met jouw keuzes
  WD.stadMenu = false; WD.fromMenu = true; const b = $('sStadBan'); if (b) b.hidden = true; $('setup').classList.remove('show');
  const S = WD.scene, T = S.tables[0], n = Math.max(1, +$('sBots').value || 3);
  $('world').classList.add('show'); WD.on = true; WD.last = 0; if (!WD.raf) WD.raf = requestAnimationFrame(wLoop);
  wSeatBots(T, n); const mine = T.chairs.find(c => c.mine); setTimeout(() => wSit(T, mine, true), 350);
}
function wSit(T, ch, go) {
  if (T.kind === 'stadium' && !go && !WD.inGame) { if (ch.occ && ch.occ !== WD.P.name) { wToast('🪑 Deze stoel is bezet door ' + ch.occ); return; } return wStadMenu(); }
  const P = WD.P;
  if (ch.occ && ch.occ !== P.name) { wToast('🪑 Deze stoel is bezet door ' + ch.occ); return; }
  if (WD.busy || P.chair) return; WD.busy = true; // geen dubbele actie
  ch.occ = P.name; // stoel meteen vastgezet: niemand anders kan hem pakken
  const ax = ch.x + (ch.face === 'left' ? 26 : ch.face === 'right' ? -26 : 0), ay = ch.y + (ch.face === 'up' ? 26 : ch.face === 'down' ? -24 : 0);
  const ok = goTo(P, ax, ay, false, () => { P.path = [{ x: ch.x, y: ch.y }]; P.onArrive = () => { P.dir = ch.face; P.turnT = 0.16; P.chair = ch; P.sitTo = 1; const cx0 = T.x + T.w / 2, cy0 = T.y + T.h / 2; setTimeout(() => { ring(cx0, cy0 + 8, T.kind === 'casino' ? '#ff4fa0' : '#7ee0ff', 260); burst(cx0, cy0, '#ffd166', 40, 140); }, 300); setTimeout(() => wToTable(T, ch), 750); }; });
  if (!ok) { ch.occ = null; WD.busy = false; wToast('Kan daar niet komen'); }
}
function wToTable(T, ch) { // camera naar de tafel, dan het kaartspel
  const cx = T.x + T.w / 2, cy = T.y + T.h / 2;
  WD.camT = { t0: WD.t, dur: 1.1, x0: WD.cam.x, y0: WD.cam.y, z0: WD.cam.z, x: cx, y: cy + 10, z: Math.min(3.2, Math.min(innerWidth / (T.w + 120), innerHeight / (T.h + 260)) * 1.25), done: () => wStartGame(T) };
}
function wStartGame(T) {
  const nBots = T.kind === 'casino' ? T.botNames.length + 2 : T.botNames.length, keep = T.kind === 'stadium' && WD.fromMenu; WD.fromMenu = false;
  if (!keep) try {
    if (myName() !== WD.P.name) nameSet(WD.P.name, true);
    $('sBots').value = String(Math.max(1, nBots));
    const md = $('sMode'); if (T.kind === 'casino') md.value = 'heatacino'; else if (md.value === 'heatacino') md.value = md.options[0].value; md.dispatchEvent(new Event('change'));
    ['sTour', 'sOly', 'sWatch', 'sRitual'].forEach(id => { if ($(id)) $(id).checked = false; });
    if (T.kind === 'casino' && $('sCasTrn')) $('sCasTrn').value = '';
  } catch (e) { console.log('wStart', e); }
  WD.inGame = true; WD.seatAt = { scene: WD.scene.id, table: T.id };
  const box = $('world'); box.classList.add('toGame');
  setTimeout(() => { box.classList.remove('show', 'toGame'); WD.on = false; document.body.classList.add('wInGame'); $('bStand').hidden = false; WD.busy = false; WD.directGo = true; try { $('sGo').click(); } catch (e) {} WD.directGo = false; document.querySelector('.wrap').classList.add('fxRise'); setTimeout(() => document.querySelector('.wrap').classList.remove('fxRise'), 900); }, 520);
}
function wStand() { // na het potje: opstaan en terug de wereld in
  $('bStand').hidden = true; document.body.classList.remove('wInGame'); try { $('endBox').classList.remove('show'); $('casTbl') && $('casTbl').classList.remove('show'); } catch (e) {}
  WD.inGame = false; wShow(true);
  const P = WD.P; if (P.chair) { const T = WD.scene.tables[0]; const cx = T.x + T.w / 2, cy = T.y + T.h / 2; WD.cam = { x: cx, y: cy, z: wZoom() * 2.2 }; WD.camT = { t0: WD.t, dur: 0.9, x0: cx, y0: cy, z0: WD.cam.z, x: P.x, y: P.y - 30, z: wZoom(), done: () => { P.sitTo = 0; setTimeout(() => { if (P.chair) { P.chair.occ = null; P.chair = null; } const out = P.dir === 'up' ? 26 : P.dir === 'down' ? -24 : 0; goTo(P, P.x + (P.dir === 'left' ? 26 : P.dir === 'right' ? -26 : 0), P.y + out); }, 420); } }; }
}

// ---------- tonen / verbergen ----------
function wShow(keep) {
  if (!WD.made) return avEdit(true);
  $('world').classList.add('show'); $('setup').classList.remove('show'); try { $('city').classList.remove('show'); } catch (e) {}
  if (!keep || !WD.scene) wLoad('street'); else { WD.P.name = myName(); WD.P.av = WD.av; }
  WD.on = true; WD.last = 0; if (!WD.raf) WD.raf = requestAnimationFrame(wLoop);
}
function wHide() { $('world').classList.remove('show'); WD.on = false; wNetOff(); }
function wMenu() { WD.stadMenu = false; const b = $('sStadBan'); if (b) b.hidden = true; wHide(); $('setup').classList.add('show'); }

// ---------- personage-editor ----------
function avEdit(first) {
  const box = $('avEd'); box.classList.add('show'); try { $('nameAsk').classList.remove('show'); $('nameAsk').hidden = true; } catch (e) {}
  const nm = $('avName'); nm.value = (localStorage.getItem('hx-myname') || (myName() !== 'Jij' ? myName() : '')) || '';
  const opt = (id, list, key) => { $(id).innerHTML = list.map(([v, l]) => '<button data-k="' + key + '" data-v="' + v + '" class="' + (WD.av[key] === v ? 'on' : '') + '">' + l + '</button>').join(''); };
  const sw = (id, cols, key) => { $(id).innerHTML = cols.map((c, i) => '<button data-k="' + key + '" data-v="' + i + '" class="sw' + (WD.av[key] === i ? ' on' : '') + '" style="background:' + c + '" aria-label="kleur ' + (i + 1) + '"></button>').join(''); };
  const draw = () => { opt('avHair', AV_HAIR, 'hair'); opt('avTop', AV_TOP, 'top'); opt('avAcc', AV_ACC, 'acc'); sw('avSkin', AV_SKIN, 'skin'); sw('avHairC', AV_HAIRC, 'hairC'); sw('avTopC', AV_COL, 'topC'); sw('avPants', AV_PANTS, 'pants'); sw('avShoes', AV_SHOES, 'shoes'); };
  draw();
  box.onclick = e => { const b = e.target.closest('button[data-k]'); if (!b) return; const k = b.dataset.k, v = b.dataset.v; WD.av[k] = isNaN(+v) || ['hair', 'top', 'acc'].indexOf(k) >= 0 ? v : +v; draw(); };
  const prev = { x: 0, y: 0, dir: 'down', moving: true, phase: 0, seed: 2, av: WD.av, name: '' }; let t = 0, last = 0, spin = 0;
  const loop = ts => { if (!box.classList.contains('show')) return; const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; t += dt; spin += dt; prev.phase += dt * 9; prev.dir = ['down', 'right', 'up', 'left'][Math.floor(spin / 1.6) % 4]; prev.moving = Math.floor(spin / 1.6) % 2 === 1; prev.av = WD.av;
    const cv = $('avCv'), c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.save(); c.translate(cv.width / 2, cv.height - 26); c.scale(3, 3); prev.x = 0; prev.y = 0; drawChar(c, prev, t); c.restore();
    c.textAlign = 'center'; c.font = '800 18px Barlow, system-ui'; const n = ($('avName').value || 'Jouw naam').slice(0, 14), tw = c.measureText(n).width + 22; c.fillStyle = 'rgba(255,209,102,.95)'; rr(c, cv.width / 2 - tw / 2, 12, tw, 28, 14); c.fill(); c.fillStyle = '#2a1a00'; c.fillText(n, cv.width / 2, 32);
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  $('avOk').onclick = () => { const n = $('avName').value.trim(); if (!n) { $('avName').focus(); $('avName').style.outline = '2px solid #ff7a2a'; return; } nameSet(n, true); avSave(); box.classList.remove('show'); if (WD.P) { WD.P.name = myName(); WD.P.av = WD.av; } AVIMG_ME.k = null; wShow(!!WD.scene); };
  $('avRnd').onclick = () => { const r = a => a[Math.floor(Math.random() * a.length)]; Object.assign(WD.av, { skin: Math.floor(Math.random() * AV_SKIN.length), hair: r(AV_HAIR)[0], hairC: Math.floor(Math.random() * AV_HAIRC.length), top: r(AV_TOP)[0], topC: Math.floor(Math.random() * AV_COL.length), pants: Math.floor(Math.random() * AV_PANTS.length), shoes: Math.floor(Math.random() * AV_SHOES.length), acc: r(AV_ACC)[0] }); draw(); };
  $('avSkip').hidden = !!first; $('avSkip').onclick = () => box.classList.remove('show');
}
const AVIMG_ME = { k: null };

// ---------- opstarten ----------
(function wInit() {
  try {
    const cv = $('wCv');
    cv.addEventListener('pointerdown', wTap);
    addEventListener('keydown', e => { if (!WD.on) return; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'Shift'].indexOf(e.key) >= 0) { WD.keys[e.key] = true; if (e.key.indexOf('Arrow') === 0) e.preventDefault(); } });
    addEventListener('keyup', e => { WD.keys[e.key] = false; });
    $('wSpell').onclick = wSpell; $('wOnl').onclick = () => wOnlinePanel(!$('wGo').classList.contains('show')); $('wTrav').onclick = () => wTravel(!$('wGo').classList.contains('show'));
    const go0 = $('sGo').onclick; $('sGo').onclick = function (ev) { if (WD.stadMenu && !WD.directGo) return wStadGo(); return go0.call(this, ev); };
    $('sWorld').addEventListener('click', () => { WD.stadMenu = false; const b = $('sStadBan'); if (b) b.hidden = true; });
    $('wEdit').onclick = () => avEdit(false); $('wMenu').onclick = wMenu; $('bStand').onclick = wStand; $('sWorld').onclick = () => wShow(!!WD.scene);
    const skip = /[?&](noworld|nonameask)\b/.test(location.search) || (typeof WATCH !== 'undefined' && WATCH.on);
    if (!skip) setTimeout(() => { try { if (document.getElementById('tvMenu') && !document.getElementById('tvMenu').hidden) return; wShow(false); } catch (e) { console.log('world', e); } }, 400);
  } catch (e) { console.log('wInit', e); }
})();
try { window.__WD = WD; window.__wGo = id => { const d = WD.scene.doors.find(q => q.id === id); if (d) goTo(WD.P, d.ex != null ? d.ex : d.x + d.w / 2, d.ey != null ? d.ey : d.y - 6, true, () => { WD.P.doorTo = d; }); }; } catch (e) {}
