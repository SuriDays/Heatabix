// ===================== 🚶 HEATABIX LIVING WORLD (Ricky 29-12) =====================
// Je komt als eigen poppetje in de wereld, loopt door ruimtes, gaat aan tafel zitten en speelt.
// Bovenop de bestaande game: setup, Heat City en het kaartspel blijven gewoon werken.
const AVD = { skin: 2, hair: 'kort', hairC: 0, top: 'hoodie', topC: 0, pants: 1, shoes: 0, acc: 'geen', el: 'vuur' };
const AV_SKIN = ['#f6d3b3', '#e8b48f', '#c98d62', '#a86b43', '#7d4a2b', '#55311c'];
const AV_HAIRC = ['#1b1210', '#4a2a17', '#8a5a2b', '#d9b26a', '#b8341f', '#e8e8e8', '#3a7bd5', '#ff4fa0'];
const AV_COL = ['#c4161c', '#ffd166', '#1f9d55', '#2f6fd6', '#7b3fd6', '#111111', '#f2f2f2', '#ff7a2a'];
const AV_PANTS = ['#1c1c1c', '#2b3a55', '#5a4630', '#3d3d3d', '#7a1d22', '#e9e2cf'];
const AV_SHOES = ['#f2f2f2', '#111111', '#c4161c', '#ffd166'];
const AV_HAIR = [['kort', 'Short'], ['afro', 'Afro'], ['krullen', 'Curls'], ['vlechten', 'Braids'], ['dreads', 'Dreads'], ['kaal', 'Bald'], ['lang', 'Long']];
const AV_TOP = [['hoodie', 'Hoodie'], ['jersey', 'Jersey #4'], ['pak', 'Suit'], ['trainingspak', 'Tracksuit'], ['tshirt', 'T-shirt']];
const AV_EL = [['vuur', '🔥 Fire', '#ff7a2a'], ['water', '💧 Water', '#4fc3ff'], ['aarde', '🌿 Earth', '#7bd36a'], ['lucht', '🌪 Air', '#dff1ff']];
function elOf(e) { const a = e && e.av; if (a && a.el) return a.el; return AV_EL[Math.floor(Math.abs(((e && e.seed) || String((e && e.name) || '').length) * 7)) % 4][0]; }
function elCol(e) { const x = AV_EL.find(z => z[0] === elOf(e)); return x ? x[2] : '#ffd166'; }
const AV_ACC = [['geen', 'None'], ['pet', 'Cap'], ['hoed', 'Dealer hat'], ['bril', 'Sunglasses'], ['koptelefoon', 'Headphones'], ['kroon', 'Crown']];
const MANA = { v: 60, max: 100 }; try { MANA.v = Math.max(0, Math.min(100, +localStorage.getItem('hx-mana') || 60)); } catch (e) {}
const WD = { parts: [], orbs: [], motes: [], on: false, av: null, scene: null, raf: 0, last: 0, t: 0, cam: { x: 0, y: 0, z: 1 }, camT: null, P: null, npcs: [], fade: 0, fadeTo: null, busy: false, tapT: 0, keys: {}, toast: null, seatInfo: null, inGame: false };
try { WD.av = Object.assign({}, AVD, JSON.parse(localStorage.getItem('hx-avatar') || 'null') || {}); WD.made = !!localStorage.getItem('hx-avatar'); } catch (e) { WD.av = Object.assign({}, AVD); WD.made = false; }
function avSave() { try { localStorage.setItem('hx-avatar', JSON.stringify(WD.av)); WD.made = true; } catch (e) {} }
function avOf(name) { // vaste look per bot-naam (zelfde naam = zelfde poppetje)
  let h = 0; for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pick = (a, k) => a[(h >>> k) % a.length];
  return { skin: (h >>> 2) % AV_SKIN.length, hair: pick(AV_HAIR, 5)[0], hairC: (h >>> 8) % 5, top: pick(AV_TOP, 11)[0], topC: (h >>> 14) % AV_COL.length, pants: (h >>> 17) % AV_PANTS.length, shoes: (h >>> 20) % AV_SHOES.length, acc: ['geen', 'geen', 'pet', 'bril', 'koptelefoon'][(h >>> 23) % 5] };
}

// ---------- 🎨 poppetjes in anime-stijl (Ricky 30-12): zachte vormen, cel-shading, grote ogen, vloeiende kleding ----------
const AV_EYE = ['#5a3418', '#2d6a8a', '#3f7a3a', '#8a5a1a', '#6b3fa0', '#a8361f'];
const OL = 'rgba(28,14,12,.92)';
function olFill(c, col, w) { c.fillStyle = col; c.fill(); c.lineWidth = w || 1.25; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke(); }
function limb(c, pts, w, col) { // getekende ledemaat met omlijning (bezier door de punten)
  const path = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else c.lineTo(pts[1][0], pts[1][1]); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  path(); c.strokeStyle = OL; c.lineWidth = w + 2.4; c.stroke();
  path(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function shoe(c, x, y, col, sideDir) { c.beginPath(); if (sideDir) c.ellipse(x + 2, y - 1.4, 4.6, 2.6, 0, 0, 7); else c.ellipse(x, y - 1.4, 3.6, 2.5, 0, 0, 7); olFill(c, col, 1.1); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x + (sideDir ? 3 : -0.8), y - 2.4, 1.6, 0.7, 0, 0, 7); c.fill(); }

function drawChar(c, e, t) {
  const a = e.av, sk = AV_SKIN[a.skin] || AV_SKIN[2], hc = AV_HAIRC[a.hairC] || AV_HAIRC[0], tc = AV_COL[a.topC] || AV_COL[0], pc = AV_PANTS[a.pants] || AV_PANTS[0], shc = AV_SHOES[a.shoes] || AV_SHOES[0];
  const seed = e.seed || ((String(e.name || '').length * 7) % 10), eyeC = AV_EYE[(a.skin + a.hairC + (a.topC || 0)) % AV_EYE.length];
  const mv = e.moving ? (e.run ? 1.35 : 1) : 0, ph = e.phase || 0, sit = e.sitK || 0;
  const sw = Math.sin(ph) * (e.run ? 0.95 : 0.6) * mv * (1 - sit);
  const breathe = Math.sin(t * 2.1 + seed) * 0.6;
  const bob = e.moving ? Math.abs(Math.sin(ph)) * (e.run ? 2.4 : 1.4) : breathe;
  const dir = e.dir || 'down', side = dir === 'left' || dir === 'right', back = dir === 'up';
  let flip = dir === 'left' ? -1 : 1;
  if (e.turnT > 0) flip *= Math.max(0.15, Math.abs(Math.cos((1 - e.turnT / 0.16) * Math.PI)));
  const wind = Math.sin(t * 3.2 + seed) * 1.2 + (e.moving ? -flip * (e.run ? 3.5 : 2) : 0); // kleding wappert
  const auraC = (typeof auraCol === 'function' ? auraCol(e) : '#ffd166') || '#ffd166';
  c.save(); c.translate(e.x, e.y);
  // zachte schaduw
  const sg = c.createRadialGradient(0, 0, 1, 0, 0, 15); sg.addColorStop(0, 'rgba(0,0,0,.38)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.beginPath(); c.ellipse(0, 0, 15, 5, 0, 0, 7); c.fill();
  c.translate(0, -sit * 9); c.scale(flip, 1); if (side && e.run && e.moving) c.rotate(0.1);
  const hipY = -16 - bob * 0.5, shY = -30 - bob, headY = -43 - bob, tt = a.top;
  const tcD = shade(tc, -38), tcL = shade(tc, 28), pcD = shade(pc, -25);

  // ---- sjerp achterkant (wappert) ----
  const sash = () => { c.beginPath(); c.moveTo(-2, hipY - 2); c.quadraticCurveTo(-6 + wind, hipY + 6, -9 + wind * 2.2, hipY + 12 + Math.sin(t * 5 + seed) * 1.2); c.lineTo(-5 + wind * 1.8, hipY + 12); c.quadraticCurveTo(-3 + wind * 0.7, hipY + 5, 1, hipY - 1); c.closePath(); olFill(c, auraC, 1); };
  if (!back) sash();

  // ---- haar achter het hoofd (lang/vlechten/dreads) ----
  if (back || a.hair === 'lang' || a.hair === 'vlechten' || a.hair === 'dreads') hairBack(c, a.hair, hc, headY, side, back, wind, t);

  // ---- benen ----
  if (side) {
    if (sit > 0.01) { const kx = 10 * sit; limb(c, [[0, hipY], [kx, hipY + 1]], 6.2, pc); limb(c, [[kx, hipY + 1], [kx + 1, -2]], 5.6, pc); shoe(c, kx + 1, 0, shc, true); }
    else [-1, 1].forEach(s => { const an = sw * s, kx = Math.sin(an) * 6 + 1, ky = hipY + 7, fx = Math.sin(an) * 12, fy = Math.min(0, hipY + Math.cos(an) * 16); limb(c, [[0, hipY], [kx + 2, ky], [fx, fy - 2]], 5.8, s > 0 ? pc : pcD); shoe(c, fx, fy + 0.5, s > 0 ? shc : shade(shc, -30), true); });
  } else {
    [-3.6, 3.6].forEach((lx, i) => { const st = sw * (i ? 1 : -1) * 3.2, ly = Math.max(-2, -1 + st - sit * 8); limb(c, [[lx, hipY], [lx * 1.15, (hipY + ly) / 2], [lx * 1.1, ly - 1.5]], 5.8, i ? pcD : pc); shoe(c, lx * 1.1, ly + 0.5, shc, false); });
  }

  // ---- romp: tuniek met uitlopende zoom ----
  const tw = side ? 12 : 17, hem = tt === 'pak' ? 1 : 3.5;
  c.beginPath(); c.moveTo(-tw / 2 + 1, shY + 1); c.quadraticCurveTo(0, shY - 2.5, tw / 2 - 1, shY + 1);
  c.quadraticCurveTo(tw / 2 + 1, (shY + hipY) / 2, tw / 2 + hem, hipY + 3);
  c.quadraticCurveTo(0 + wind * 0.4, hipY + 5.5, -tw / 2 - hem, hipY + 3);
  c.quadraticCurveTo(-tw / 2 - 1, (shY + hipY) / 2, -tw / 2 + 1, shY + 1); c.closePath();
  olFill(c, tc, 1.3);
  // cel-schaduw (rechterkant) + licht
  c.save(); c.clip(); c.fillStyle = tcD; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(side ? -2 : 2.5, shY - 4); c.quadraticCurveTo(side ? 3 : 7, (shY + hipY) / 2, side ? 1 : 5, hipY + 8); c.lineTo(20, hipY + 8); c.lineTo(20, shY - 4); c.fill();
  c.globalAlpha = 0.35; c.fillStyle = tcL; c.fillRect(-tw / 2 - 4, shY - 2, 3.5, hipY - shY + 6); c.globalAlpha = 1;
  // details per outfit
  if (tt === 'pak') { c.fillStyle = '#f4efe4'; c.beginPath(); c.moveTo(-3.5, shY - 1); c.lineTo(3.5, shY - 1); c.lineTo(0, shY + 9); c.fill(); c.fillStyle = '#c4161c'; c.beginPath(); c.moveTo(-1.3, shY + 1); c.lineTo(1.3, shY + 1); c.lineTo(0.8, shY + 9); c.lineTo(0, shY + 10.5); c.lineTo(-0.8, shY + 9); c.fill(); }
  if (tt === 'hoodie') { c.strokeStyle = tcD; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-1.5, shY + 2); c.lineTo(-2, shY + 8); c.moveTo(1.5, shY + 2); c.lineTo(2, shY + 8); c.stroke(); if (!side && !back) { c.fillStyle = tcD; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(0, hipY - 3, 5.5, 2.8, 0, 0, 7); c.fill(); c.globalAlpha = 1; } }
  if (tt === 'trainingspak') { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-tw / 2 + 0.5, shY + 1, 1.6, hipY - shY + 3); if (!side) c.fillRect(tw / 2 - 2.1, shY + 1, 1.6, hipY - shY + 3); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-0.5, shY, 1, 7); }
  if (tt === 'jersey' && !side && !back) { c.fillStyle = tc === '#ffd166' || tc === '#f2f2f2' ? '#111' : '#ffd166'; c.font = '900 9px Barlow, system-ui, sans-serif'; c.textAlign = 'center'; c.fillText('4', 0, shY + 10.5); }
  if (tt === 'tshirt' && !back) { c.strokeStyle = tcD; c.lineWidth = 1.1; c.beginPath(); c.arc(0, shY - 0.5, 3.2, 0.2, Math.PI - 0.2); c.stroke(); }
  c.restore();
  // riem / sjerp-knoop
  c.fillStyle = shade(auraC, -30); c.beginPath(); c.moveTo(-tw / 2 - 0.5, hipY - 2.2); c.quadraticCurveTo(0, hipY - 0.6, tw / 2 + 0.5, hipY - 2.2); c.lineTo(tw / 2 + 1, hipY + 0.6); c.quadraticCurveTo(0, hipY + 2.2, -tw / 2 - 1, hipY + 0.6); c.closePath(); olFill(c, auraC, 1);
  if (back) sash();

  // ---- armen ----
  const act = e.act && t - e.act.t0 < 0.7 ? (t - e.act.t0) / 0.7 : 0;
  const arm = (ax, an, s, far) => { const ex = ax + Math.sin(an) * 6 * s, ey = shY + 2 + Math.cos(an) * 6.5, hx = ax + Math.sin(an * 1.15) * 12 * s, hy = shY + 2 + Math.cos(an * 1.15) * 12.5; limb(c, [[ax, shY + 2], [ex, ey], [hx, hy]], 4.6, far ? tcD : tc); c.beginPath(); c.arc(hx, hy + 0.5, 2.4, 0, 7); olFill(c, far ? shade(sk, -20) : sk, 1); };
  if (side) arm(0, -sw * 0.9, 1, false);
  else [-1, 1].forEach(s => { const wave = act && s === 1, an = wave ? -2.5 + Math.sin(act * Math.PI * 4) * 0.35 : sw * s * 0.5 + 0.18 + (sit ? 0.5 : 0); arm(tw / 2 * s - s * 0.5, an, s, s === 1 && !wave); });

  // ---- nek + hoofd ----
  c.fillStyle = shade(sk, -28); c.fillRect(-2.2, headY + 8, 4.4, shY - headY - 7);
  const hr = 10.8;
  c.beginPath(); c.moveTo(-hr, headY - 1); c.bezierCurveTo(-hr, headY - hr * 1.25, hr, headY - hr * 1.25, hr, headY - 1);
  c.bezierCurveTo(hr, headY + 6.5, side ? 6 : 4.5, headY + hr + 0.8, side ? 2.5 : 0, headY + hr + 1.2);
  c.bezierCurveTo(side ? -4 : -4.5, headY + hr + 0.8, -hr, headY + 6.5, -hr, headY - 1); c.closePath();
  olFill(c, sk, 1.3);
  // cel-schaduw gezicht
  c.save(); c.clip(); c.fillStyle = shade(sk, -26); c.globalAlpha = 0.5; c.beginPath(); c.ellipse(side ? -6 : 7, headY + 3, 6, 12, 0, 0, 7); c.fill(); c.globalAlpha = 1; c.restore();
  // oor
  if (!back) { const ex = side ? -3 : hr - 0.5; [side ? [ex] : [-ex, ex]][0].forEach(x => { c.beginPath(); c.ellipse(x, headY + 1.5, 2, 2.8, 0, 0, 7); olFill(c, sk, 1); }); }

  if (!back) face(c, side, headY, eyeC, sk, t, seed, e);
  hairFront(c, a.hair, hc, headY, side, back, wind, t);
  if (a.acc === 'bril') { if (!back) { c.fillStyle = 'rgba(15,15,20,.92)'; c.strokeStyle = '#111'; c.lineWidth = 1; if (side) { c.beginPath(); c.ellipse(5, headY + 1.2, 3.4, 2.4, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(1.5, headY + 0.5); c.lineTo(-4, headY); c.stroke(); } else { [-4.2, 4.2].forEach(x => { c.beginPath(); c.ellipse(x, headY + 1.3, 3.4, 2.5, 0, 0, 7); c.fill(); }); c.beginPath(); c.moveTo(-1, headY + 0.6); c.lineTo(1, headY + 0.6); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(side ? 3.4 : -6.2, headY, 1.6, 0.8); } }
  else if (a.acc === 'hoed') { const hy = headY - 9; c.beginPath(); c.ellipse(0, hy, 15, 3.6, 0, 0, 7); olFill(c, '#151515', 1.1); c.beginPath(); c.moveTo(-8.5, hy); c.quadraticCurveTo(-9.5, hy - 10, -7.5, hy - 11); c.lineTo(7.5, hy - 11); c.quadraticCurveTo(9.5, hy - 10, 8.5, hy); c.closePath(); olFill(c, '#1d1d1d', 1.1); c.fillStyle = '#ffd166'; c.fillRect(-8.6, hy - 3.6, 17.2, 2.4); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-6.5, hy - 10, 2, 6); }
  else if (a.acc !== 'geen') { c.save(); c.translate(0, headY - 3); c.scale(1.22, 1.22); drawAcc(c, a.acc, 0, dir, side); c.restore(); }
  c.restore();
}

function face(c, side, hy, eyeC, sk, t, seed, e) {
  const blink = ((t + seed) % 4.2) < 0.13, happy = e.act && t - e.act.t0 < 1.2;
  const eye = (x, s) => {
    if (blink || happy) { c.strokeStyle = OL; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); if (happy && !blink) c.arc(x, hy + 2.2, 2.6, Math.PI * 1.15, Math.PI * 1.85); else c.arc(x, hy + 0.6, 2.6, 0.2, Math.PI - 0.2); c.stroke(); return; }
    c.fillStyle = '#fffdf8'; c.beginPath(); c.ellipse(x, hy + 1.3, 2.5, 3.2, 0, 0, 7); c.fill();
    c.fillStyle = eyeC; c.beginPath(); c.ellipse(x + 0.35 * s, hy + 1.7, 1.75, 2.5, 0, 0, 7); c.fill();
    c.fillStyle = '#120808'; c.beginPath(); c.ellipse(x + 0.4 * s, hy + 1.9, 0.9, 1.35, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 0.5, hy + 0.7, 0.75, 0, 7); c.fill(); c.beginPath(); c.arc(x + 0.9, hy + 2.8, 0.38, 0, 7); c.fill();
    c.strokeStyle = OL; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 2.8 * s, hy - 0.4); c.quadraticCurveTo(x, hy - 2.6, x + 2.9 * s, hy - 0.6); c.stroke(); // wimperlijn
  };
  const brow = (x, s) => { c.strokeStyle = shade('#3a2418', 0); c.lineWidth = 1.1; c.beginPath(); c.moveTo(x - 2.3 * s, hy - 3.6); c.quadraticCurveTo(x, hy - 4.9, x + 2.4 * s, hy - 4.1); c.stroke(); };
  if (side) { eye(4.6, 1); brow(4.6, 1); c.strokeStyle = shade(sk, -45); c.lineWidth = 1; c.beginPath(); c.moveTo(10.2, hy + 3); c.lineTo(11.2, hy + 5); c.lineTo(10, hy + 5.6); c.stroke(); c.strokeStyle = OL; c.beginPath(); c.moveTo(7.8, hy + 8); c.quadraticCurveTo(8.8, hy + 8.6, 9.6, hy + 7.8); c.stroke(); }
  else {
    [-4.2, 4.2].forEach((x, i) => { eye(x, i ? 1 : -1); brow(x, i ? 1 : -1); });
    c.strokeStyle = shade(sk, -45); c.lineWidth = 0.9; c.beginPath(); c.moveTo(0.3, hy + 4.2); c.lineTo(-0.4, hy + 5.4); c.stroke();
    c.strokeStyle = OL; c.lineWidth = 1.1; c.beginPath(); if (happy) { c.moveTo(-2.2, hy + 7); c.quadraticCurveTo(0, hy + 9.6, 2.2, hy + 7); c.closePath(); c.fillStyle = '#7a2626'; c.fill(); c.stroke(); } else { c.moveTo(-1.7, hy + 7.4); c.quadraticCurveTo(0, hy + 8.4, 1.7, hy + 7.4); c.stroke(); }
    c.fillStyle = 'rgba(255,110,120,.28)'; [-6.3, 6.3].forEach(x => { c.beginPath(); c.ellipse(x, hy + 5.2, 1.9, 1.05, 0, 0, 7); c.fill(); });
  }
}

function hairPath(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 2) c.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); c.closePath(); }
function hairShine(c, hy, col, w) { c.strokeStyle = shade(col, 70); c.globalAlpha = 0.55; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); c.arc(-1, hy - 4, w || 7, Math.PI * 1.2, Math.PI * 1.45); c.stroke(); c.beginPath(); c.arc(1, hy - 4, w || 7, Math.PI * 1.55, Math.PI * 1.7); c.stroke(); c.globalAlpha = 1; }
function hairBack(c, h, col, hy, side, back, wind, t) {
  if (h === 'kaal') return;
  if (h === 'lang') { hairPath(c, [[-11, hy - 3], [-13 + wind * 0.5, hy + 9], [-9 + wind, hy + 17], [0, hy + 19 + wind * 0.2], [9 + wind, hy + 17], [13 + wind * 0.5, hy + 9], [11, hy - 3], [0, hy - 16], [-11, hy - 3]]); olFill(c, shade(col, -12), 1.2); }
  if (h === 'vlechten') { [-6, -2, 2, 6].forEach((x, i) => { const sway = Math.sin(t * 2.6 + i) * 0.8 + wind * 0.5; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x * 1.25 + sway * k * 0.4, hy + 2 + k * 3.6, 1.9, 2.2, 0, 0, 7); olFill(c, k % 2 ? col : shade(col, 25), 0.8); } }); }
  if (h === 'dreads') { [-8, -4, 0, 4, 8].forEach((x, i) => { const sway = Math.sin(t * 2.4 + i) * 1 + wind * 0.6; limb(c, [[x, hy - 4], [x * 1.15 + sway * 0.5, hy + 5], [x * 1.25 + sway, hy + 14]], 2.8, i % 2 ? col : shade(col, 18)); }); }
  if (back && (h === 'kort' || h === 'afro' || h === 'krullen')) { /* achterhoofd volgt in hairFront */ }
}
function hairFront(c, h, col, hy, side, back, wind, t) {
  if (h === 'kaal') { c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-3, hy - 7, 4, 2, -0.4, 0, 7); c.fill(); return; }
  if (h === 'afro') { const r = 14; c.beginPath(); for (let k = 0; k <= 16; k++) { const an = Math.PI * (0.92 + k / 16 * 1.16), rr2 = r + (k % 2 ? 1.4 : -0.4); const x = Math.cos(an) * rr2, y = hy - 3 + Math.sin(an) * rr2; k ? c.lineTo(x, y) : c.moveTo(x, y); } if (back) c.arc(0, hy, 13, 0, Math.PI); else c.quadraticCurveTo(0, hy - 6, -r, hy - 1); c.closePath(); olFill(c, col, 1.2); hairShine(c, hy - 3, col, 10); return; }
  if (h === 'krullen') { const pts = [[-9.5, -1], [-9, -6], [-5.5, -10], [-1, -12], [4, -11], [8, -7.5], [10, -2.5]]; if (back) pts.push([7, 4], [0, 6], [-7, 4]); pts.forEach(([x, y], i) => { c.beginPath(); c.arc(x, hy + y, 4.4, 0, 7); olFill(c, i % 2 ? col : shade(col, 14), 1); }); hairShine(c, hy, col, 8); return; }
  // basis: anime-pony met punten
  if (back) { c.beginPath(); c.ellipse(0, hy - 1, 11.6, 12.4, 0, 0, 7); olFill(c, col, 1.2); hairShine(c, hy, col); return; }
  const w = 11.8, top = hy - 13.5;
  const pts = side
    ? [[-w, hy + 2], [-w - 1, top + 2], [-2, top], [6, top - 1], [w, hy - 5], [9, hy - 6.5], [8.5, hy - 2.5], [6.5, hy - 6], [4, hy - 6.5], [2.5, hy - 2], [0, hy - 5.5], [-4, hy - 4], [-6, hy + 1], [-8, hy + 2.5], [-w, hy + 2]]
    : [[-w, hy + 1], [-w - 0.5, top + 3], [0, top], [w + 0.5, top + 3], [w, hy + 1], [9.5, hy - 2], [8.5, hy - 5.2], [7, hy - 2.5], [5, hy - 1.5], [4.2, hy - 5.8], [2.5, hy - 6], [1, hy - 2.2], [-1.2, hy - 6.2], [-3.4, hy - 6], [-4.8, hy - 1.8], [-6.8, hy - 5.5], [-8.6, hy - 5], [-9.2, hy - 1.5], [-w, hy + 1]];
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i += 2) c.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); c.closePath();
  olFill(c, col, 1.25); hairShine(c, hy, col);
  if (h === 'lang' && !side) { [-1, 1].forEach(s => { hairPath(c, [[s * 9, hy - 3], [s * 12.5, hy + 6], [s * 10.5 + wind * 0.4, hy + 14], [s * 8, hy + 8], [s * 8.2, hy - 1]]); olFill(c, col, 1); }); }
}

function avPortrait(name, av) {
  const k = name + '|' + JSON.stringify(av); if (AVIMG[k]) return AVIMG[k];
  try { const cv = document.createElement('canvas'); cv.width = 96; cv.height = 96; const c = cv.getContext('2d'); c.scale(2, 2); drawChar(c, { x: 24, y: 72, av, dir: 'down', seed: 1, name }, 0.5); AVIMG[k] = cv.toDataURL('image/png'); } catch (e) { AVIMG[k] = ''; }
  return AVIMG[k];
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


// ---------- ✨ MAGIE: mana, aura, deeltjes (Ricky 29-12) ----------
function auraCol(e) { if (e && !e.dealer && e.av) return elCol(e); if (e === WD.P) { try { const t = tierOf(XP.d.bxp); if (t && t[2]) return t[2]; } catch (x) {} return '#ffd166'; } return e.dealer ? '#ffd166' : (AV_COL[e.av.topC] || '#c084fc'); }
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
  WD.parts = WD.parts.filter(q => { q.t += dt; if (q.kind === 'wind') { q.an += dt * 5; q.cy += q.vy * dt; q.x = q.cx + Math.cos(q.an) * q.rad; q.y = q.cy + Math.sin(q.an) * q.rad * 0.4; } else if (!q.ring) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g != null ? q.g : 40) * dt; q.vx *= 0.98; if (q.kind === 'leaf') { q.rot += q.sp * dt; q.vx += Math.sin(WD.t * 3 + q.rot) * 20 * dt; } if (q.kind === 'drop' && q.y >= q.fy) { if (WD.parts.length < 250) WD.parts.push({ ring: true, x: q.x, y: q.fy, t: 0, life: 0.45, col: q.col, max: 12 }); return false; } } return q.t < q.life; });
  if (P && Math.random() < dt * 9) elPart(P, 1);
  if (WD.npcs && Math.random() < dt * 3) { const e = WD.npcs[Math.floor(Math.random() * WD.npcs.length)]; if (e && !e.dealer) elPart(e, 0.6); }
  const bar = $('wMana'); if (bar) { bar.style.width = (MANA.v / MANA.max * 100).toFixed(1) + '%'; $('wManaT').textContent = Math.floor(MANA.v) + ' / ' + MANA.max; $('wSpell').disabled = MANA.v < 40; }
}
// 🌀 Elemental Aura (v91): elk poppetje heeft een element — vuur, water, aarde of lucht — met eigen deeltjes
function elPart(e, s) {
  if (WD.parts.length > 240) return; const n0 = WD.parts.length; try { elPart0(e, s); } finally { for (let k = n0; k < WD.parts.length; k++) if (WD.parts[k].gy == null) WD.parts[k].gy = e.y; }
}
function elPart0(e, s) { const el = elOf(e), col = elCol(e), x = e.x + (Math.random() - 0.5) * 26 * s, y = e.y - Math.random() * 44;
  if (el === 'vuur') WD.parts.push({ x, y, vx: (Math.random() - 0.5) * 10, vy: -38 - Math.random() * 30, g: -10, life: 0.7 + Math.random() * 0.6, t: 0, col: Math.random() < 0.4 ? '#ffd166' : col, r: 1.4 + Math.random() * 1.8 * s, kind: 'ember' });
  else if (el === 'water') WD.parts.push({ x, y: e.y - 50 - Math.random() * 10, vx: (Math.random() - 0.5) * 14, vy: 10, g: 140, life: 0.6 + Math.random() * 0.3, t: 0, col, r: 1.6 * s + 0.6, kind: 'drop', fy: e.y });
  else if (el === 'aarde') WD.parts.push({ x, y: e.y - 46, vx: (Math.random() - 0.5) * 30, vy: 6, g: 10, life: 1.6 + Math.random(), t: 0, col: Math.random() < 0.3 ? '#c9e86a' : col, r: 2.2 * s + 0.8, kind: 'leaf', rot: Math.random() * 7, sp: (Math.random() - 0.5) * 6 });
  else WD.parts.push({ x: e.x, y: e.y - 24, cx: e.x, cy: e.y - 24, an: Math.random() * 7, rad: 16 + Math.random() * 10, vy: -12, g: 0, life: 1 + Math.random() * 0.5, t: 0, col, r: 1, kind: 'wind' });
}
function manaSave() { try { localStorage.setItem('hx-mana', String(Math.round(MANA.v))); } catch (e) {} }
function drawMagicBack(c, S, t) {
  // ley-lijnen met energie die naar de deuren stroomt
  if (S.id === 'street') { S.doors.forEach((d, i) => { const x1 = 750, y1 = 505, x2 = d.ex, y2 = d.ey; c.strokeStyle = 'rgba(126,224,255,.045)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 40, x2, y2); c.stroke();
      for (let k = 0; k < 2; k++) { const u = ((t * 0.25 + i * 0.13 + k * 0.5) % 1), ix = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2, iy = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * ((y1 + y2) / 2 + 40) + u * u * y2; c.fillStyle = 'rgba(126,224,255,.45)'; c.beginPath(); c.arc(ix, iy, 2, 0, 7); c.fill(); } });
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
  WD.parts.forEach(q => { const k = q.t / q.life; if (q.ring) { c.strokeStyle = hexA(q.col, 1 - k); c.lineWidth = 3 * (1 - k) + 1; c.save(); c.translate(q.x, q.y); c.scale(1, 0.45); c.beginPath(); c.arc(0, 0, q.max * k, 0, 7); c.stroke(); c.restore(); return; } const al = 1 - k;
    if (q.kind === 'leaf') { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = hexA(q.col, al); c.beginPath(); c.ellipse(0, 0, q.r * 1.6, q.r * 0.7, 0, 0, 7); c.fill(); c.strokeStyle = hexA('#2d5a1e', al * 0.6); c.lineWidth = 0.6; c.beginPath(); c.moveTo(-q.r * 1.4, 0); c.lineTo(q.r * 1.4, 0); c.stroke(); c.restore(); return; }
    if (q.kind === 'drop') { c.fillStyle = hexA(q.col, al * 0.9); c.beginPath(); c.moveTo(q.x, q.y - q.r * 2.2); c.quadraticCurveTo(q.x + q.r, q.y, q.x, q.y + q.r); c.quadraticCurveTo(q.x - q.r, q.y, q.x, q.y - q.r * 2.2); c.fill(); return; }
    if (q.kind === 'wind') { c.strokeStyle = hexA(q.col, al * 0.7); c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.ellipse(q.cx, q.cy, q.rad, q.rad * 0.4, 0, q.an - 0.9, q.an); c.stroke(); return; }
    if (q.kind === 'ember') { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = hexA(q.col, al); c.shadowColor = q.col; c.shadowBlur = 6; c.beginPath(); c.arc(q.x + Math.sin(WD.t * 9 + q.r * 5) * 1.2, q.y, q.r * (1 - k * 0.6), 0, 7); c.fill(); c.restore(); return; }
    c.fillStyle = hexA(q.col, al); c.beginPath(); c.arc(q.x, q.y, q.r * (1 - k * 0.5), 0, 7); c.fill(); });
}
function wSpell() { // 🔮 Aura Burst: kost 40 mana, puur voor de show
  if (MANA.v < 40 || !WD.P) return; MANA.v -= 40; manaSave(); const P = WD.P, col = auraCol(P);
  P.act = { t0: WD.t }; for (let k = 0; k < 40; k++) { const a0 = WD.parts.length; elPart(P, 1.6); const q = WD.parts[a0]; if (q && q.kind !== 'wind') { const an = Math.random() * 7, v = 60 + Math.random() * 120; q.vx = Math.cos(an) * v; q.vy = Math.sin(an) * v - 40; q.life *= 1.4; } else if (q) q.rad *= 2.5; } ring(P.x, P.y - 4, col, 170); ring(P.x, P.y - 4, '#7ee0ff', 120); burst(P.x, P.y - 26, col, 50, 160); burst(P.x, P.y - 26, '#ffffff', 16, 120);
  WD.npcs.forEach(e => { if (Math.hypot(e.x - P.x, e.y - P.y) < 220) { e.act = { t0: WD.t + Math.random() * 0.3 }; faceTo(e, P.x - e.x, P.y - e.y); } });
  wToast({ vuur: '🔥 Fire Burst!', water: '💧 Tidal Burst!', aarde: '🌿 Earth Burst!', lucht: '🌪 Wind Burst!' }[elOf(P)] || '🔮 Aura Burst!');
  try { wxPower(P, elOf(P)); } catch (e) {}
}


// ---------- 🌍 SAMEN IN ÉÉN WERELD (Ricky 29-12): online spelers als poppetje ----------
const AVK = ['skin', 'hair', 'hairC', 'top', 'topC', 'pants', 'shoes', 'acc', 'el'];
function avPack(a) { return [a.skin, AV_HAIR.findIndex(x => x[0] === a.hair), a.hairC, AV_TOP.findIndex(x => x[0] === a.top), a.topC, a.pants, a.shoes, AV_ACC.findIndex(x => x[0] === a.acc), AV_EL.findIndex(x => x[0] === a.el)]; }
function avUnpack(v) { if (!Array.isArray(v)) return Object.assign({}, AVD); const g = (arr, i) => (arr[i] || arr[0])[0]; return { skin: +v[0] || 0, hair: g(AV_HAIR, +v[1] || 0), hairC: +v[2] || 0, top: g(AV_TOP, +v[3] || 0), topC: +v[4] || 0, pants: +v[5] || 0, shoes: +v[6] || 0, acc: g(AV_ACC, +v[7] || 0), el: v[8] != null && v[8] >= 0 ? g(AV_EL, +v[8]) : undefined }; }
WD.rem = {}; WD.netT = 0; WD.netLast = null; WD.netBeat = 0;
function wNetSend(dt) {
  try { if (!PL.on) return; } catch (e) { return; }
  WD.netT += dt; WD.netBeat += dt; if (WD.netT < 0.25) return; WD.netT = 0;
  const P = WD.P, S = WD.scene; if (!P || !S) return;
  const w = { s: S.id, x: Math.round(P.x), y: Math.round(P.y), d: P.dir[0], m: P.moving ? 1 : 0, r: P.run ? 1 : 0, k: P.sitTo > 0.5 ? 1 : 0, a: avPack(WD.av), n: P.name, f: WX.netF || '' };
  const L = WD.netLast, ch = !L || L.s !== w.s || Math.abs(L.x - w.x) > 3 || Math.abs(L.y - w.y) > 3 || L.d !== w.d || L.m !== w.m || L.k !== w.k || L.f !== w.f;
  if (!ch && WD.netBeat < 4) return; WD.netBeat = 0; WD.netLast = w; plPush({ w });
}
function wNetOff() { try { if (PL.on && WD.netLast) { WD.netLast = null; plPush({ w: null }); } } catch (e) {} }
function wNetRecv(dt) {
  let list = []; try { list = PL.on ? PL.list : []; } catch (e) {}
  const S = WD.scene, now = Date.now(), seen = {};
  list.forEach(q => { const w = q.w; if (!w || w.s !== S.id || now - (q.wt || 0) > 15000) return; seen[q.pid] = 1;
    let e = WD.rem[q.pid]; if (!e) { e = WD.rem[q.pid] = mkEnt(q.name, avUnpack(w.a), w.x, w.y); e.remote = true; e.pid = q.pid; burst(w.x, w.y - 20, '#3ddc84', 14, 80); }
    e.name = q.name; e.av = avUnpack(w.a); e.tx = w.x; e.ty = w.y; e.tdir = { l: 'left', r: 'right', u: 'up', d: 'down' }[w.d] || 'down'; e.run = !!w.r; e.sitTo = w.k ? 1 : 0; if (e._f === undefined) e._f = w.f || ''; else if ((w.f || '') !== e._f) { e._f = w.f || ''; if (e._f) try { wxRemoteF(e, e._f); } catch (x) {} } });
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
  try { wxScenes(S); } catch (e) { console.log('wxScenes', e); }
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
  $('wRoom').textContent = S.name; wHint(); try { wxLoad(id); } catch (e) { console.log('wxLoad', e); }
}
function wZoom() { const vw = innerWidth, vh = innerHeight; return Math.max(1.1, Math.min(2.2, Math.min(vw / 620, vh / 560) * 1.3)); }
function wHint() { const S = WD.scene; $('wHint').textContent = S.id === 'street' ? 'Tik op een gebouw of loop naar de gouden pijl om naar binnen te gaan · 🗺 = snel ergens heen' : (S.id === 'stadium' ? 'Tik op een stoel: je kiest hoe je speelt en gaat aan tafel zitten · pak de blauwe mana-orbs' : 'Tik op een vrije stoel om aan tafel te gaan zitten · pak de blauwe mana-orbs'); }

// ---------- tekenen van de wereld ----------
function wDraw() {
  const cv = $('wCv'), c = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const S0 = WD.scene; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = S0.id === 'street' ? '#1d1d22' : S0.id === 'casino' ? '#1a070a' : '#0d1a14'; c.fillRect(0, 0, W, H);
  const S = WD.scene, cam = WD.cam, t = WD.t, is3 = w3Ready();
  let ents = WD.npcs.concat(Object.values(WD.rem || {}), [WD.P]).filter(e => !e.hid);
  if (is3) { c.clearRect(0, 0, W, H); try { w3Render(W, H); } catch (e) { W3.failed = true; $('world').classList.remove('w3on'); try { console.warn('3D fout', e); } catch (x) {} } }
  else {
  c.save(); c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  if (S.id === 'street') drawStreet(c, S, t); else drawRoom(c, S, t);
  drawMagicBack(c, S, t);
  // diepte-sortering: alles met een y
  ents = ents.slice().sort((a, b) => a.y - b.y);
  const tables = S.tables;
  const items = ents.map(e => ({ y: e.y, f: () => { drawAura(c, e, t); drawChar(c, e, t); } }));
  tables.forEach(T => items.push({ y: T.y + T.h * 0.55, f: () => drawTable(c, T, t) }));
  tables.forEach(T => T.chairs.forEach(ch => items.push({ y: ch.y - 1, f: () => drawChair(c, ch, T) })));
  items.sort((a, b) => a.y - b.y).forEach(i => i.f());
  if (S.id === 'street') drawStreetFront(c, S, t);
  drawMagicFront(c, S, t);
  c.restore();
  }
  try { drawAmbient(c, W, H, S, t); } catch (e) {}
  // naambalken (altijd leesbaar, boven alles)
  const toScr = is3 ? ((x, y) => w3Proj(x, y + 62, 76)) : ((x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2]);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  ents.forEach(e => { const [sx, sy] = toScr(e.x, e.y - 62 + (e.sitK || 0) * 9); if (sx < -60 || sx > W + 60 || sy < -30 || sy > H + 30) return; const me = e === WD.P, txt = (e.dealer ? '🎩 ' : e.remote ? '🌐 ' : '') + e.name; c.font = (me ? '800 ' : '700 ') + '13px Barlow, system-ui, sans-serif'; const tw = c.measureText(txt).width + 16;
    c.fillStyle = me ? 'rgba(255,209,102,.95)' : e.remote ? 'rgba(20,110,60,.92)' : e.dealer ? 'rgba(60,40,0,.85)' : 'rgba(0,0,0,.62)'; rr(c, sx - tw / 2, sy - 10, tw, 20, 10); c.fill(); if (!me) { c.strokeStyle = e.dealer ? '#ffd166' : 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.stroke(); }
    c.fillStyle = me ? '#2a1a00' : '#fff'; c.fillText(txt, sx, sy + 1); });
  // deurlabels en stoelmarkering
  S.doors.forEach(d => { const [sx, sy] = toScr(d.x + d.w / 2, d.top === false ? d.y + d.h + 22 : d.y - 18); if (S.id === 'street') return; c.font = '700 12px Barlow, system-ui'; const tw = c.measureText(d.label).width + 14; c.fillStyle = 'rgba(20,10,10,.75)'; rr(c, sx - tw / 2, sy - 9, tw, 18, 9); c.fill(); c.fillStyle = '#ffd166'; c.fillText(d.label, sx, sy + 1); });
  try { wxOverlay(c, W, H); } catch (e) {}
  if (WD.toast && t - WD.toast.t0 < 2.2) { c.globalAlpha = Math.min(1, (2.2 - (t - WD.toast.t0)) * 2); c.font = '800 15px Barlow, system-ui'; const tw = c.measureText(WD.toast.x).width + 28; c.fillStyle = 'rgba(0,0,0,.8)'; rr(c, W / 2 - tw / 2, H - 120, tw, 34, 17); c.fill(); c.fillStyle = '#ffd166'; c.fillText(WD.toast.x, W / 2, H - 102); c.globalAlpha = 1; }
  if (WD.fade > 0) { c.fillStyle = 'rgba(0,0,0,' + Math.min(1, WD.fade) + ')'; c.fillRect(0, 0, W, H); }
}
// ---------- 🎨 wereld-art v2 (Ricky 30-12): zacht, warm, levendig — statische lagen 1x gecachet (sneller) ----------
const ART = { cache: {} };
function artLayer(key, w, h, paint) { // tekent 1x naar een offscreen canvas (2x scherp), daarna alleen nog kopiëren
  let L = ART.cache[key]; if (L) return L;
  const k = 2, cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const c = cv.getContext('2d'); c.scale(k, k); paint(c);
  return (ART.cache[key] = cv);
}
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function cobble(c, x0, y0, w, h, base, seed, size) {
  const R = rnd(seed), sz = size || 22; c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.fillStyle = base; c.fillRect(x0, y0, w, h);
  for (let y = y0; y < y0 + h + sz; y += sz * 0.62) { const off = (Math.round((y - y0) / (sz * 0.62)) % 2) * sz * 0.5; for (let x = x0 - sz + off; x < x0 + w + sz; x += sz) {
    const v = (R() - 0.5) * 18, sx = x + (R() - 0.5) * 3, sy = y + (R() - 0.5) * 2, rw = sz * (0.42 + R() * 0.06), rh = sz * (0.26 + R() * 0.04);
    c.fillStyle = shade(base, 7 + v * 0.5); c.beginPath(); c.ellipse(sx, sy, rw, rh, (R() - 0.5) * 0.3, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.03)'; c.beginPath(); c.ellipse(sx - rw * 0.2, sy - rh * 0.35, rw * 0.55, rh * 0.35, 0, 0, 7); c.fill(); } }
  c.restore();
}
function drawStreet(c, S, t) {
  const L = artLayer('street', S.w, S.h, g => {
    // nachtelijke weg + stoepen + plein
    cobble(g, 0, 0, S.w, S.h, '#2b2a33', 7, 26);
    const road = g.createLinearGradient(0, 320, 0, 740); road.addColorStop(0, '#1c1b22'); road.addColorStop(0.5, '#24232b'); road.addColorStop(1, '#1c1b22'); g.fillStyle = road; g.fillRect(0, 320, S.w, 420);
    const RN = rnd(3); for (let k = 0; k < 2600; k++) { g.fillStyle = RN() > 0.5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.08)'; g.fillRect(RN() * S.w, 320 + RN() * 420, 1.5, 1.5); }
    g.strokeStyle = 'rgba(255,209,102,.28)'; g.lineWidth = 4; g.setLineDash([34, 28]); g.beginPath(); g.moveTo(0, 345); g.lineTo(S.w, 345); g.moveTo(0, 715); g.lineTo(S.w, 715); g.stroke(); g.setLineDash([]);
    [[250, 70], [740, 80]].forEach(([y, h], i) => { cobble(g, 0, y, S.w, h, '#3a3640', 11 + i, 14); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, i ? y : y + h - 3, S.w, 3); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i ? y - 6 : y + h, S.w, 6); });
    // plein: mozaïek met vlam-embleem
    g.save(); g.translate(750, 530); g.scale(1, 0.62);
    const pg = g.createRadialGradient(0, 0, 40, 0, 0, 230); pg.addColorStop(0, '#5a4636'); pg.addColorStop(1, '#3a2c26'); g.fillStyle = pg; g.beginPath(); g.arc(0, 0, 230, 0, 7); g.fill();
    for (let r = 0; r < 5; r++) for (let k = 0; k < 24 + r * 8; k++) { const an = k / (24 + r * 8) * Math.PI * 2, rr2 = 110 + r * 24; g.fillStyle = (k + r) % 2 ? 'rgba(255,209,102,.10)' : 'rgba(0,0,0,.12)'; g.beginPath(); g.arc(Math.cos(an) * rr2, Math.sin(an) * rr2, 8, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,209,102,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 228, 0, 7); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.stroke();
    for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * Math.PI / 4); g.fillStyle = 'rgba(255,122,42,.22)'; g.beginPath(); g.moveTo(0, -104); g.quadraticCurveTo(14, -150, 0, -205); g.quadraticCurveTo(-14, -150, 0, -104); g.fill(); g.restore(); }
    g.restore();
    // plantenbakken met bomen (statische stam + schaduw)
    [[600, 430], [900, 430], [600, 640], [900, 640]].forEach(([x, y]) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 8, 26, 9, 0, 0, 7); g.fill(); g.fillStyle = '#5b3a24'; rr(g, x - 20, y - 6, 40, 16, 6); g.fill(); g.fillStyle = '#7a4f30'; rr(g, x - 20, y - 6, 40, 5, 3); g.fill(); g.fillStyle = '#4a2f1d'; g.fillRect(x - 3, y - 26, 6, 22); });
  });
  c.drawImage(L, 0, 0, S.w, S.h);
  // bomen: zacht wiegende kruinen
  [[600, 430], [900, 430], [600, 640], [900, 640]].forEach(([x, y], i) => { const sw = Math.sin(t * 1.3 + i) * 1.6; [[0, -42, 22, '#1d5b3a'], [-10, -36, 15, '#237047'], [11, -38, 15, '#1a5034'], [sw, -52, 15, '#2b8053']].forEach(([dx, dy, r, col], k) => { c.fillStyle = col; c.beginPath(); c.arc(x + dx + sw * (k / 3), y + dy, r, 0, 7); c.fill(); }); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(x - 6 + sw, y - 56, 8, 0, 7); c.fill();
    if (i % 2 === 0) for (let k = 0; k < 3; k++) { const ph = (t * 0.25 + k * 0.33 + i * 0.1) % 1; c.fillStyle = 'rgba(255,190,220,' + (0.7 * (1 - ph)) + ')'; c.beginPath(); c.ellipse(x - 20 + k * 18 + Math.sin(t * 2 + k) * 8, y - 40 + ph * 50, 2.2, 1.3, t + k, 0, 7); c.fill(); } });
  // fontein: stenen rand, levend water, waterstralen
  const fx = 750, fy = 505;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(fx, fy + 10, 78, 40, 0, 0, 7); c.fill();
  const rim = c.createLinearGradient(0, fy - 40, 0, fy + 40); rim.addColorStop(0, '#9a94a6'); rim.addColorStop(1, '#4d4858'); c.fillStyle = rim; c.beginPath(); c.ellipse(fx, fy, 72, 38, 0, 0, 7); c.fill();
  const wg = c.createRadialGradient(fx - 15, fy - 8, 4, fx, fy, 62); wg.addColorStop(0, '#7fd4ff'); wg.addColorStop(0.6, '#2f8fd6'); wg.addColorStop(1, '#1c4f8f'); c.fillStyle = wg; c.beginPath(); c.ellipse(fx, fy - 1, 60, 29, 0, 0, 7); c.fill();
  c.save(); c.beginPath(); c.ellipse(fx, fy - 1, 60, 29, 0, 0, 7); c.clip();
  for (let k = 0; k < 4; k++) { const r = ((t * 18 + k * 16) % 64); c.strokeStyle = 'rgba(220,245,255,' + (0.45 * (1 - r / 64)) + ')'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(fx, fy - 4, r, r * 0.48, 0, 0, 7); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(fx - 22 + Math.sin(t) * 4, fy - 12, 16, 4, -0.2, 0, 7); c.fill(); c.restore();
  c.fillStyle = '#b6b0c2'; rr(c, fx - 7, fy - 34, 14, 32, 5); c.fill(); c.fillStyle = '#8a8496'; c.beginPath(); c.ellipse(fx, fy - 34, 16, 6, 0, 0, 7); c.fill();
  for (let i = 0; i < 22; i++) { const k = (t * 0.8 + i / 22) % 1, an = i / 22 * Math.PI * 2, px = fx + Math.cos(an) * k * 46, py = fy - 38 - Math.sin(k * Math.PI) * 34 + Math.sin(an) * k * 18; c.fillStyle = 'rgba(200,236,255,' + (1 - k) * 0.85 + ')'; c.beginPath(); c.arc(px, py, 2.4 - k, 0, 7); c.fill(); }
  const fg = c.createRadialGradient(fx, fy - 20, 4, fx, fy - 20, 110); fg.addColorStop(0, 'rgba(126,224,255,.18)'); fg.addColorStop(1, 'rgba(126,224,255,0)'); c.fillStyle = fg; c.fillRect(fx - 110, fy - 130, 220, 220);
  c.font = '900 13px Barlow, system-ui'; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.5)'; c.fillText('HEATA LA HEAT', fx + 1, fy + 57); c.fillStyle = '#ffd166'; c.fillText('HEATA LA HEAT', fx, fy + 56);
  // lantaarns: smeedijzer + warm lichtbad (additief)
  [120, 400, 680, 960, 1240].forEach((x, i) => { [330, 728].forEach(y => { const fl = 0.8 + Math.sin(t * 3 + i * 1.7 + y) * 0.07 + (Math.sin(t * 17 + i) > 0.985 ? -0.35 : 0), lx = x + 40;
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(lx, y - 10, 4, lx, y, 120); g.addColorStop(0, 'rgba(255,170,80,' + 0.32 * fl + ')'); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(lx, y, 120, 70, 0, 0, 7); c.fill(); c.restore();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(lx, y + 1, 7, 2.5, 0, 0, 7); c.fill();
    c.fillStyle = '#16141c'; rr(c, lx - 2.2, y - 46, 4.4, 46, 2); c.fill(); c.fillRect(lx - 5, y - 3, 10, 3);
    c.fillStyle = '#16141c'; c.beginPath(); c.moveTo(lx - 7, y - 50); c.lineTo(lx + 7, y - 50); c.lineTo(lx + 4, y - 58); c.lineTo(lx - 4, y - 58); c.fill();
    const lg = c.createRadialGradient(lx, y - 50, 1, lx, y - 50, 9); lg.addColorStop(0, 'rgba(255,240,200,' + fl + ')'); lg.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = lg; c.beginPath(); c.arc(lx, y - 50, 9, 0, 7); c.fill(); }); });
}
function drawStreetFront(c, S, t) { DOORS_STREET.forEach(d => drawFacade(c, d, true, t)); DOORS_STREET2.forEach(d => drawFacade(c, d, false, t)); }
function drawFacade(c, d, top, t) {
  const x = d.x - 110, y = top ? 0 : 820, h = top ? 250 : 180, W = 220;
  const key = 'fac' + d.id + (top ? 't' : 'b');
  const L = artLayer(key, W, h + 20, g => {
    const wall = g.createLinearGradient(0, 0, 0, h); wall.addColorStop(0, shade(d.col, 30)); wall.addColorStop(1, shade(d.col, -25)); g.fillStyle = wall; g.fillRect(0, 0, W, h);
    // baksteen-textuur
    const R = rnd(d.x); for (let yy = 4; yy < h; yy += 9) for (let xx = ((yy / 9) % 2) * 9; xx < W; xx += 18) { g.fillStyle = 'rgba(0,0,0,' + (0.05 + R() * 0.06) + ')'; g.fillRect(xx, yy, 16, 1); g.fillRect(xx, yy - 8, 1, 8); }
    // kroonlijst + zijpilaren
    g.fillStyle = shade(d.col, -45); g.fillRect(0, top ? 0 : 0, W, 10); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 10, W, 2);
    [0, W - 10].forEach(px => { const pg = g.createLinearGradient(px, 0, px + 10, 0); pg.addColorStop(0, shade(d.col, -40)); pg.addColorStop(1, shade(d.col, 5)); g.fillStyle = pg; g.fillRect(px, 0, 10, h); });
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, top ? h - 10 : 0, W, 10);
  });
  c.drawImage(L, x, y, W, h + 20);
  // ramen met warm, levend licht en gordijnen
  for (let r = 0; r < (top ? 3 : 1); r++) for (let k = 0; k < 4; k++) { if (!top && (k === 1 || k === 2)) continue; const wx = x + 22 + k * 48, wy = y + (top ? 26 + r * 52 : 46), on = Math.sin(t * 0.25 + k * 2.1 + r * 3.3 + x) > -0.55;
    c.fillStyle = '#1a1420'; rr(c, wx - 2, wy - 2, 34, 40, 5); c.fill();
    if (on) { const lg = c.createLinearGradient(0, wy, 0, wy + 36); lg.addColorStop(0, 'rgba(255,226,160,.95)'); lg.addColorStop(1, 'rgba(255,160,70,.85)'); c.fillStyle = lg; } else c.fillStyle = '#2a2638';
    rr(c, wx, wy, 30, 36, 4); c.fill();
    if (on) { c.fillStyle = 'rgba(120,30,40,.55)'; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 8, wy + 16, wx + 3, wy + 36); c.lineTo(wx, wy + 36); c.fill(); c.beginPath(); c.moveTo(wx + 30, wy); c.quadraticCurveTo(wx + 22, wy + 16, wx + 27, wy + 36); c.lineTo(wx + 30, wy + 36); c.fill();
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,180,90,.10)'; c.beginPath(); c.ellipse(wx + 15, wy + 18, 30, 26, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(wx + 14, wy, 2, 36); c.fillRect(wx, wy + 17, 30, 2);
    c.fillStyle = shade(d.col, -50); c.fillRect(wx - 4, wy + 37, 38, 4); }
  // deur met boog + luifel
  const dx = d.x - 26, dy = top ? 244 - 54 : 830;
  c.fillStyle = '#120806'; c.beginPath(); c.moveTo(dx, dy + 54); c.lineTo(dx, dy + 14); c.quadraticCurveTo(dx + 26, dy - 6, dx + 52, dy + 14); c.lineTo(dx + 52, dy + 54); c.fill();
  const dg = c.createLinearGradient(0, dy, 0, dy + 54); dg.addColorStop(0, 'rgba(255,209,102,.35)'); dg.addColorStop(1, 'rgba(255,209,102,0)'); c.fillStyle = dg; c.beginPath(); c.moveTo(dx + 6, dy + 54); c.lineTo(dx + 6, dy + 16); c.quadraticCurveTo(dx + 26, dy + 1, dx + 46, dy + 16); c.lineTo(dx + 46, dy + 54); c.fill();
  c.strokeStyle = shade(d.col, 40); c.lineWidth = 3; c.beginPath(); c.moveTo(dx, dy + 54); c.lineTo(dx, dy + 14); c.quadraticCurveTo(dx + 26, dy - 6, dx + 52, dy + 14); c.lineTo(dx + 52, dy + 54); c.stroke();
  if (top) { const ay = dy - 16; for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#f4efe4' : d.col; c.beginPath(); c.moveTo(dx - 14 + k * 13.3, ay); c.lineTo(dx - 14 + (k + 1) * 13.3, ay); c.lineTo(dx - 14 + (k + 1) * 13.3 + 2, ay + 12); c.quadraticCurveTo(dx - 14 + (k + 0.5) * 13.3 + 1, ay + 17, dx - 14 + k * 13.3 + 2, ay + 12); c.fill(); } }
  // neonbord
  const pulse = 0.65 + Math.sin(t * 2 + x) * 0.2 + (Math.sin(t * 13 + x) > 0.97 ? -0.45 : 0);
  c.font = '900 17px Barlow, system-ui'; c.textAlign = 'center'; const sy = top ? 150 : 802;
  c.fillStyle = 'rgba(10,6,10,.72)'; rr(c, x + 14, sy - 3, 192, 30, 10); c.fill(); c.strokeStyle = 'rgba(255,122,42,' + (0.35 + pulse * 0.4) + ')'; c.lineWidth = 1.5; c.stroke();
  c.shadowColor = '#ff7a2a'; c.shadowBlur = 14 * pulse; c.fillStyle = 'rgba(255,214,120,' + (0.6 + pulse * 0.4) + ')'; c.fillText(d.label, d.x, sy + 18); c.shadowBlur = 0;
}
function drawRoom(c, S, t) {
  const cas = S.id === 'casino';
  const L = artLayer('room' + S.id, S.w, S.h, g => {
    if (cas) { g.fillStyle = '#2a0c10'; g.fillRect(0, 0, S.w, S.h); for (let x = 0; x < S.w; x += 40) for (let y = 120; y < S.h; y += 40) { g.fillStyle = ((x + y) / 40) % 2 ? 'rgba(255,209,102,.045)' : 'rgba(0,0,0,.08)'; g.beginPath(); g.moveTo(x + 20, y); g.lineTo(x + 40, y + 20); g.lineTo(x + 20, y + 40); g.lineTo(x, y + 20); g.fill(); }
      const tg = g.createRadialGradient(450, 380, 40, 450, 380, 300); tg.addColorStop(0, '#7a1822'); tg.addColorStop(1, '#4a0f16'); g.fillStyle = tg; rr(g, 200, 160, 500, 460, 40); g.fill(); g.strokeStyle = '#c9a227'; g.lineWidth = 4; g.stroke(); g.strokeStyle = 'rgba(201,162,39,.4)'; g.lineWidth = 1.5; rr(g, 214, 174, 472, 432, 32); g.stroke();
      const wall = g.createLinearGradient(0, 0, 0, 120); wall.addColorStop(0, '#2a060b'); wall.addColorStop(1, '#5a121b'); g.fillStyle = wall; g.fillRect(0, 0, S.w, 120); for (let x = 20; x < S.w; x += 60) { g.fillStyle = 'rgba(201,162,39,.25)'; g.fillRect(x, 0, 2, 112); }
    } else { const turf = g.createLinearGradient(0, 120, 0, S.h); turf.addColorStop(0, '#16382a'); turf.addColorStop(1, '#0f2a1f'); g.fillStyle = turf; g.fillRect(0, 0, S.w, S.h); for (let x = 0; x < S.w; x += 60) { g.fillStyle = (x / 60) % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.05)'; g.fillRect(x, 120, 60, S.h); }
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 3; g.beginPath(); g.ellipse(450, 335, 260, 170, 0, 0, 7); g.stroke();
      for (let r = 0; r < 4; r++) { const sg = g.createLinearGradient(0, r * 28, 0, r * 28 + 26); sg.addColorStop(0, '#0d2219'); sg.addColorStop(1, '#174232'); g.fillStyle = sg; g.fillRect(0, r * 28, S.w, 26); const R = rnd(r * 99); for (let x = 8; x < S.w; x += 14) { g.fillStyle = ['#c4161c', '#ffd166', '#f4efe4', '#2f6fd6', '#1f9d55'][Math.floor(R() * 5)]; g.globalAlpha = 0.55; g.beginPath(); g.arc(x, r * 28 + 12, 4.5, 0, 7); g.fill(); g.globalAlpha = 1; } } }
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, cas ? 112 : 112, S.w, 10);
  });
  c.drawImage(L, 0, 0, S.w, S.h);
  if (cas) {
    const g = c.createRadialGradient(450, 320, 20, 450, 320, 340); g.addColorStop(0, 'rgba(255,220,150,' + (0.16 + Math.sin(t * 1.3) * 0.03) + ')'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(80, 0, 740, 700); c.restore();
    [[30, 150], [30, 260], [30, 370], [800, 150], [800, 260], [800, 370]].forEach(([x, y], i) => { const mg = c.createLinearGradient(x, 0, x + 70, 0); mg.addColorStop(0, '#2a2a34'); mg.addColorStop(0.5, '#4a4a58'); mg.addColorStop(1, '#2a2a34'); c.fillStyle = mg; rr(c, x, y, 70, 100, 10); c.fill(); c.strokeStyle = '#c9a227'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#0a0a10'; rr(c, x + 9, y + 18, 52, 32, 5); c.fill(); const sym = ['🍒', '7', '🔥', '💎', '👑'];
      for (let k = 0; k < 3; k++) { c.fillStyle = '#ffd166'; c.font = '700 13px system-ui'; c.textAlign = 'center'; c.fillText(sym[Math.floor(t * 6 + i * 3 + k * 7) % sym.length], x + 18 + k * 17, y + 39); }
      const on = Math.sin(t * 5 + i) > 0; c.fillStyle = on ? '#ff4fa0' : '#7a1d22'; c.shadowColor = '#ff4fa0'; c.shadowBlur = on ? 10 : 0; c.beginPath(); c.arc(x + 35, y + 9, 4, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#c9a227'; c.fillRect(x + 63, y + 52, 3, 28); c.beginPath(); c.arc(x + 64.5, y + 50, 4, 0, 7); c.fill(); });
    c.font = '900 30px Barlow, system-ui'; c.textAlign = 'center'; c.shadowColor = '#ff4fa0'; c.shadowBlur = 18 + Math.sin(t * 3) * 6; c.fillStyle = '#ffd166'; c.fillText('🎰 HEATACINO', 450, 72); c.shadowBlur = 0;
  } else {
    for (let k = 0; k < 9; k++) { const x = 60 + k * 100, w = Math.sin(t * 3 + k) * 6; c.fillStyle = '#ddd'; c.fillRect(x - 1, 14, 2, 34); c.fillStyle = k % 2 ? '#c4161c' : '#ffd166'; c.beginPath(); c.moveTo(x, 16); c.quadraticCurveTo(x + 20, 18 + w * 0.6, x + 40 + w, 26); c.quadraticCurveTo(x + 20, 34 - w * 0.6, x, 38); c.fill(); }
    c.font = '900 28px Barlow, system-ui'; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.5)'; c.fillText('🏟 HEATABIX STADIUM', 452, 106); c.fillStyle = '#ffd166'; c.fillText('🏟 HEATABIX STADIUM', 450, 104);
    c.save(); c.globalCompositeOperation = 'lighter'; [[200, 0], [700, 0]].forEach(([sx, sy], i) => { const bg = c.createLinearGradient(sx, sy, 450, 335); bg.addColorStop(0, 'rgba(255,255,220,.12)'); bg.addColorStop(1, 'rgba(255,255,220,0)'); c.fillStyle = bg; c.beginPath(); c.moveTo(sx - 20, sy); c.lineTo(sx + 20, sy); c.lineTo(450 + 180 + Math.sin(t * 0.7 + i) * 20, 420); c.lineTo(450 - 180 + Math.sin(t * 0.7 + i) * 20, 420); c.fill(); }); c.restore();
  }
  S.doors.forEach(d => { c.fillStyle = '#140a08'; rr(c, d.x, d.y, d.w, d.h, 6); c.fill(); const dg = c.createLinearGradient(0, d.y, 0, d.y + d.h); dg.addColorStop(0, 'rgba(255,209,102,.55)'); dg.addColorStop(1, 'rgba(255,209,102,0)'); c.fillStyle = dg; rr(c, d.x + 4, d.y + 3, d.w - 8, d.h - 6, 4); c.fill(); });
}
function drawTable(c, T, t) {
  const cas = T.kind === 'casino', cx = T.x + T.w / 2, cy = T.y + T.h / 2, rx = T.w / 2, ry = T.h / 2;
  const sg = c.createRadialGradient(cx, cy + 16, 10, cx, cy + 16, rx + 20); sg.addColorStop(0, 'rgba(0,0,0,.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.beginPath(); c.ellipse(cx, cy + 16, rx + 20, ry + 8, 0, 0, 7); c.fill();
  c.fillStyle = cas ? '#3a1e0c' : '#2e1a0c'; c.beginPath(); c.ellipse(cx, cy + 7, rx, ry, 0, 0, 7); c.fill(); // zijkant
  const wd = c.createLinearGradient(0, cy - ry, 0, cy + ry); wd.addColorStop(0, cas ? '#9a5a2a' : '#8a5428'); wd.addColorStop(1, cas ? '#4a2810' : '#40240f'); c.fillStyle = wd; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,230,180,.35)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(cx, cy - 1, rx - 2, ry - 2, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  const g = c.createRadialGradient(cx - rx * 0.2, cy - ry * 0.35, 8, cx, cy, rx); g.addColorStop(0, cas ? '#38a866' : '#3a9a5e'); g.addColorStop(0.7, cas ? '#13603a' : '#1a5a36'); g.addColorStop(1, cas ? '#0b3f24' : '#103a24'); c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, rx - 13, ry - 11, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,209,102,.4)'; c.lineWidth = 1.5; c.setLineDash([6, 5]); c.beginPath(); c.ellipse(cx, cy, rx - 32, ry - 27, 0, 0, 7); c.stroke(); c.setLineDash([]);
  for (let k = 0; k < 4; k++) { c.save(); c.translate(cx - 30 + k * 7, cy - 4 + Math.sin(t * 1.5 + k) * 0.6); c.rotate(-0.22 + k * 0.14); c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -8, -11, 18, 26, 3); c.fill(); c.fillStyle = '#fffdf6'; rr(c, -9, -13, 18, 26, 3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 0.6; c.stroke(); c.fillStyle = k % 2 ? '#c4161c' : '#111'; c.font = '800 9px system-ui'; c.textAlign = 'center'; c.fillText(['A', '2', 'K', '7'][k], 0, -2); c.fillText(['♠', '♥', '♣', '♦'][k], 0, 8); c.restore(); }
  c.fillStyle = '#7a1d22'; rr(c, cx + 30, cy - 14, 20, 28, 3); c.fill(); c.strokeStyle = '#ffd166'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,209,102,.5)'; c.font = '900 9px system-ui'; c.fillText('H', cx + 40, cy + 3);
  if (cas) { [[-90, 30], [-60, 40], [60, 40], [90, 30]].forEach(([dx, dy], i) => { for (let s = 0; s < 4; s++) { const col = ['#2f6fd6', '#d63b3b', '#1f9d55', '#222'][i]; c.fillStyle = shade(col, -30); c.beginPath(); c.ellipse(cx + dx, cy + dy - s * 3 + 1.5, 9, 4, 0, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(cx + dx, cy + dy - s * 3, 9, 4, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 0.8; c.setLineDash([2, 2]); c.stroke(); c.setLineDash([]); } }); }
  c.fillStyle = 'rgba(255,209,102,.85)'; c.font = '900 11px Barlow, system-ui'; c.textAlign = 'center'; c.fillText(cas ? 'HEATACINO · 2 DEALERS' : 'HEATABIX', cx, cy + 34);
}
function drawChair(c, ch, T) {
  const free = !ch.occ, me = WD.P && WD.P.chair === ch, base = me ? '#ffd166' : free ? '#8a2a30' : '#5a1c22';
  c.save(); c.translate(ch.x, ch.y);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 7, 15, 5, 0, 0, 7); c.fill();
  const bk = ch.face; c.fillStyle = shade(base, -35);
  if (bk === 'up') rr(c, -14, 4, 28, 9, 4); else if (bk === 'down') rr(c, -14, -18, 28, 10, 4); else if (bk === 'left') rr(c, 10, -16, 8, 26, 4); else rr(c, -18, -16, 8, 26, 4); c.fill();
  const cg = c.createLinearGradient(0, -8, 0, 8); cg.addColorStop(0, shade(base, 25)); cg.addColorStop(1, shade(base, -15)); c.fillStyle = cg; rr(c, -13, -8, 26, 16, 7); c.fill(); c.strokeStyle = 'rgba(255,209,102,.5)'; c.lineWidth = 1; c.stroke();
  if (free && !WD.inGame && !(WD.P && WD.P.chair)) { const p = 0.5 + Math.sin(WD.t * 4) * 0.5; c.strokeStyle = 'rgba(255,209,102,' + (0.35 + p * 0.5) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 2, 19 + p * 2, 10 + p, 0, 0, 7); c.stroke(); }
  c.restore();
}
function drawAmbient(c, W, H, S, t) { // scherm-laag: vignet + kleurtoon (filmisch)
  const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(8,0,12,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = S.id === 'casino' ? 'rgba(255,80,140,.10)' : S.id === 'street' ? 'rgba(255,150,80,.10)' : 'rgba(120,255,200,.06)'; c.fillRect(0, 0, W, H); c.restore();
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
  magicStep(dt); try { wxStep(dt); } catch (e) { console.log('wxStep', e); } wNetSend(dt); wNetRecv(dt);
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
  const r = $('wCv').getBoundingClientRect(), sx = ev.clientX - r.left, sy = ev.clientY - r.top, z = WD.cam.z, p3 = (W3.R && !W3.failed && H3.on) ? w3Pick(sx, sy) : null, x = p3 ? p3[0] : (sx - innerWidth / 2) / z + WD.cam.x, y = p3 ? p3[1] : (sy - innerHeight / 2) / z + WD.cam.y;
  const now = performance.now(), dbl = now - WD.tapT < 320; WD.tapT = now; const S = WD.scene, P = WD.P;
  if (P.chair) return;
  if (wxTap(x, y, sx, sy)) return;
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
  const S = WD.scene; if (wxEnter(d)) return;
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
  if (!WD.scene || (WD.scene.id !== 'stadium' && WD.scene.id !== 'myhome') || WD.inGame) return;
  WD.stadMenu = true; wHide(); $('setup').classList.add('show'); const b = $('sStadBan'); if (b) b.hidden = false; try { $('setup').querySelector('.box').scrollTop = 0; } catch (e) {}
}
function wStadGo() { // Start in het stadion: aan tafel gaan zitten, dan begint het potje met jouw keuzes
  WD.stadMenu = false; WD.fromMenu = true; const b = $('sStadBan'); if (b) b.hidden = true; $('setup').classList.remove('show');
  const S = WD.scene, T = S.tables[0], n = Math.max(1, +$('sBots').value || 3);
  $('world').classList.add('show'); WD.on = true; WD.last = 0; if (!WD.raf) WD.raf = requestAnimationFrame(wLoop);
  wSeatBots(T, n); const mine = T.chairs.find(c => c.mine); setTimeout(() => wSit(T, mine, true), 350);
}
// 🎰 HeataCino: kies met hoeveel spelers je aan tafel zit (Ricky 31-12) — jij + 1 t/m 5 tafelspelers, de 2 Dealers komen er altijd bij
function wCasPick(T, ch) {
  let box = $('wCasPick'); if (!box) { box = document.createElement('div'); box.id = 'wCasPick'; document.body.appendChild(box); }
  const max = 18, last = +(localStorage.getItem('hx-cas-n') || 0); // Ricky 31-12: tot 20 man, net als normaal (18 tafelspelers + 2 Dealers)
  box.innerHTML = '<div class="cpIn"><h3>🎰 How many players?</h3><p>Players at the table (you included). The 2 Dealers always join — max 20 in total, just like normal.</p><div class="cpRow">' + Array.from({ length: max - 1 }, (_, i) => i + 2).map(n => '<button data-n="' + n + '" class="' + (n === last ? 'on' : '') + '"><b>' + n + '</b><small>' + (n + 2) + ' total' + '</small></button>').join('') + '</div><button data-n="0" class="cpRnd">🎲 Random</button><button class="cpX">Cancel</button></div>';
  box.classList.add('show');
  box.onclick = e => { const b = e.target.closest('button'); if (!b) { if (e.target === box) { box.classList.remove('show'); WD.busy = false; } return; } box.classList.remove('show'); if (b.classList.contains('cpX')) { WD.busy = false; return; }
    let n = +b.dataset.n; if (!n) n = 2 + Math.floor(Math.random() * (max - 1)); try { localStorage.setItem('hx-cas-n', String(+b.dataset.n || last || 0)); } catch (x) {}
    const oldCh = T.chairs; WD.npcs = WD.npcs.filter(e => !e.chair || oldCh.indexOf(e.chair) < 0); T.chairs = casChairs(T, n); const mine = T.chairs.find(c => c.mine); wCasSeat(T, mine, n - 1); setTimeout(() => wSit(T, mine, true), 350); };
}
function casChairs(T, n) { // stoelen in een boog rond de tafel; de Dealers zitten bovenaan, jij onderaan in het midden
  const cx = T.x + T.w / 2, cy = T.y + T.h / 2, rx = T.w / 2 + 34 + Math.max(0, n - 8) * 3, ry = T.h / 2 + 30 + Math.max(0, n - 8) * 2, a0 = -0.55, a1 = Math.PI + 0.55, out = [];
  const mineI = Math.floor((n - 1) / 2);
  for (let i = 0; i < n; i++) { const a = n === 1 ? Math.PI / 2 : a1 - (a1 - a0) * (i / (n - 1)), sx = Math.cos(a), sy = Math.sin(a);
    out.push({ x: Math.round(cx + sx * rx), y: Math.round(cy + sy * ry), face: sy > 0.55 ? 'up' : sx > 0 ? 'left' : 'right', mine: i === mineI }); }
  return out;
}
function wCasSeat(T, ch, nb) {
  WD.npcs = WD.npcs.filter(e => e.chair == null || T.chairs.indexOf(e.chair) < 0); T.chairs.forEach(c => { if (c.occ !== (WD.P && WD.P.name)) c.occ = null; });
  const dn = T.dealerNames || []; let names = BOTS.map((b, i) => ownNames()[i] || b); try { const rn = rosterNames(); if (rn) names = rn; } catch (e) {}
  names = names.filter(x => dn.indexOf(x) < 0 && x !== (WD.P && WD.P.name));
  const free = T.chairs.filter(c => c !== ch); T.botNames = names.slice(0, Math.min(nb, free.length));
  T.botNames.forEach((nm, i) => { const c = free[i], e = mkEnt(nm, avOf(nm), c.x, c.y); e.dir = c.face; e.sitTo = e.sitK = 1; e.chair = c; c.occ = nm; WD.npcs.push(e); burst(c.x, c.y - 20, '#ff4fa0', 10, 60); });
}
function wSit(T, ch, go) {
  if (T.kind === 'casino' && !go && !WD.inGame) { if (ch.occ && ch.occ !== WD.P.name) { wToast('🪑 This seat is taken by ' + ch.occ); return; } return wCasPick(T, ch); }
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
    window.__wNames = T.kind === 'casino' ? (T.botNames || []).concat(T.dealerNames || []) : null;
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
  const draw = () => { opt('avHair', AV_HAIR, 'hair'); opt('avTop', AV_TOP, 'top'); opt('avAcc', AV_ACC, 'acc'); opt('avEl', AV_EL, 'el'); sw('avSkin', AV_SKIN, 'skin'); sw('avHairC', AV_HAIRC, 'hairC'); sw('avTopC', AV_COL, 'topC'); sw('avPants', AV_PANTS, 'pants'); sw('avShoes', AV_SHOES, 'shoes'); };
  draw();
  box.onclick = e => { const b = e.target.closest('button[data-k]'); if (!b) return; const k = b.dataset.k, v = b.dataset.v; WD.av[k] = isNaN(+v) || ['hair', 'top', 'acc', 'el'].indexOf(k) >= 0 ? v : +v; draw(); };
  const prev = { x: 0, y: 0, dir: 'down', moving: true, phase: 0, seed: 2, av: WD.av, name: '' }; let t = 0, last = 0, spin = 0;
  const loop = ts => { if (!box.classList.contains('show')) return; const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; t += dt; spin += dt; prev.phase += dt * 9; prev.dir = ['down', 'right', 'up', 'left'][Math.floor(spin / 1.6) % 4]; prev.moving = Math.floor(spin / 1.6) % 2 === 1; prev.av = WD.av;
    const cv = $('avCv'), c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.save(); c.translate(cv.width / 2, cv.height - 26); c.scale(3, 3); prev.x = 0; prev.y = 0; drawChar(c, prev, t); c.restore();
    c.textAlign = 'center'; c.font = '800 18px Barlow, system-ui'; const n = ($('avName').value || 'Your name').slice(0, 14), tw = c.measureText(n).width + 22; c.fillStyle = 'rgba(255,209,102,.95)'; rr(c, cv.width / 2 - tw / 2, 12, tw, 28, 14); c.fill(); c.fillStyle = '#2a1a00'; c.fillText(n, cv.width / 2, 32);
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
try { window.__drawChar = drawChar; window.__wSit = wSit; window.__w3Proj = (x, y) => (W3.R && H3.on && !W3.failed) ? w3Proj(x, y, 0) : null; window.__WD = WD; window.__wGo = id => { const d = WD.scene.doors.find(q => q.id === id); if (d) goTo(WD.P, d.ex != null ? d.ex : d.x + d.w / 2, d.ey != null ? d.ey : d.y - 6, true, () => { WD.P.doorTo = d; }); }; } catch (e) {}
