// ===================== 🎬 TAFEL-ANIMATIES (Ricky 29-12) =====================
// Alleen beeld: kaarten vliegen naar de stapel en naar je hand, effecten voor Heat, Stop Heat en speciale kaarten,
// poppetjes aan tafel. Spelregels en kaartfuncties veranderen niet.
const FXS = { topId: null, hand: null, counts: null, heat: 0, gameT0: null, busy: 0 };
function fxOk() { try { if (document.hidden) return false; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false; const G = HX.state(); if (!G || (G.opts && G.opts.speed && G.opts.speed < 250)) return false; return !(typeof WATCH !== 'undefined' && WATCH.on && WATCH.loop); } catch (e) { return false; } }
function fxBuzz() { // 📳 jouw beurt: telefoon laten trillen
  try { if (localStorage.getItem('hx-buzz') === '0') return; } catch (e) {}
  try { let fl = document.getElementById('turnFlash'); if (!fl) { fl = document.createElement('div'); fl.id = 'turnFlash'; document.body.appendChild(fl); } fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); } catch (e) {} // iPhone kan niet trillen vanuit een website: daarom ook een gouden flits + een kort tikje geluid
  try { if (typeof SFX === 'undefined' || SFX.on) { const AC = window.AudioContext || window.webkitAudioContext; const ac = fxBuzz.ac || (fxBuzz.ac = new AC()); if (ac.state === 'suspended') ac.resume(); [0, 0.13].forEach((dt, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = i ? 1175 : 880; g.gain.setValueAtTime(0.0001, ac.currentTime + dt); g.gain.exponentialRampToValueAtTime(0.22, ac.currentTime + dt + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dt + 0.16); o.connect(g).connect(ac.destination); o.start(ac.currentTime + dt); o.stop(ac.currentTime + dt + 0.18); }); } } catch (e) {}
  try { if (navigator.vibrate && navigator.vibrate([90, 60, 140])) return; } catch (e) {}
  try { // iPhone (Safari 18+): een schakelaar-checkbox geeft een korte haptische tik
    let lb = document.getElementById('fxHapL'); if (!lb) { lb = document.createElement('label'); lb.id = 'fxHapL'; lb.style.cssText = 'position:fixed;left:-99px;top:-99px;width:1px;height:1px;overflow:hidden;opacity:0'; lb.innerHTML = '<input type="checkbox" switch>'; document.body.appendChild(lb); }
    lb.click(); setTimeout(() => lb.click(), 160);
  } catch (e) {}
}
function fxRect(el) { if (!el) return null; const r = el.getBoundingClientRect(); return r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; }
function fxSnap() {
  const s = { hand: {}, seats: {}, deck: null };
  try { document.querySelectorAll('#hand .card[data-id]').forEach(el => { s.hand[el.dataset.id] = fxRect(el); });
    document.querySelectorAll('#ring .seat[data-i]').forEach(el => { s.seats[el.dataset.i] = fxRect(el); });
    s.deck = fxRect(document.querySelector('#ring .deck')); } catch (e) {}
  return s;
}
function fxFly(html, from, to, opt) {
  if (!from || !to || FXS.busy > 14) return null;
  const d = document.createElement('div'); d.className = 'fxFly' + (opt && opt.back ? ' back' : ''); d.innerHTML = html || '';
  d.style.cssText = 'left:' + to.x + 'px;top:' + to.y + 'px;width:' + to.w + 'px;height:' + to.h + 'px';
  document.body.appendChild(d); FXS.busy++;
  const sx = (from.x + from.w / 2) - (to.x + to.w / 2), sy = (from.y + from.h / 2) - (to.y + to.h / 2), sc = Math.max(0.35, Math.min(1.6, from.w / to.w));
  const rot = (opt && opt.rot) || (Math.random() * 30 - 15), dur = (opt && opt.dur) || 380;
  const an = d.animate([{ transform: 'translate(' + sx + 'px,' + sy + 'px) scale(' + sc + ') rotate(' + rot + 'deg)', opacity: opt && opt.fadeIn ? 0.2 : 1 }, { transform: 'translate(' + sx * 0.35 + 'px,' + (sy * 0.35 - (opt && opt.small ? 10 : 26)) + 'px) scale(' + (opt && opt.small ? 1 : (sc + 1) / 2 * 1.08) + ') rotate(' + rot / 3 + 'deg)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: dur, delay: (opt && opt.delay) || 0, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  an.onfinish = () => { d.remove(); FXS.busy--; if (opt && opt.done) opt.done(); };
  setTimeout(() => { if (d.isConnected) { d.remove(); FXS.busy = Math.max(0, FXS.busy - 1); if (opt && opt.done) opt.done(); } }, dur + ((opt && opt.delay) || 0) + 400);
  return d;
}
function fxBurst(kind, label) {
  const ring = document.querySelector('.table'); if (!ring) return; const r = ring.getBoundingClientRect();
  const d = document.createElement('div'); d.className = 'fxBurst ' + kind; d.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height * 0.45) + 'px';
  d.innerHTML = '<i></i><i></i>' + (label ? '<b>' + esc(label) + '</b>' : ''); document.body.appendChild(d); setTimeout(() => d.remove(), kind === 'stop' ? 1500 : 1100);
}
function fxSeatHop(i) { const el = document.querySelector('#ring .seat[data-i="' + i + '"] .fxAv'); if (el) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); } }
function fxAvatars(G) { // poppetjes in de stoelen en bij jouw hand
  try {
    document.querySelectorAll('#ring .seat[data-i]').forEach(el => { if (el.querySelector('.fxAv')) return; const i = +el.dataset.i, p = G.players[i]; if (!p) return; const me = i === ME, av = me && typeof WD !== 'undefined' && WD.made ? WD.av : avOf(p.name); const src = avPortrait(p.name, av); if (!src) return; const im = document.createElement('img'); im.className = 'fxAv'; im.alt = ''; im.src = src; el.prepend(im); });
    const mn = $('meName'); if (mn && !document.getElementById('fxMeAv') && typeof WD !== 'undefined' && WD.made) { const im = document.createElement('img'); im.id = 'fxMeAv'; im.className = 'fxAv me'; im.alt = ''; im.src = avPortrait(myName(), WD.av); mn.parentNode.insertBefore(im, mn); }
  } catch (e) {}
}
function fxAfter(G, s) {
  if (!G) return;
  const fresh = FXS.gameT0 !== G.t0; if (fresh) { FXS.gameT0 = G.t0; FXS.topId = null; FXS.hand = null; FXS.counts = null; FXS.heat = 0; const old = document.getElementById('fxMeAv'); if (old) old.remove(); }
  fxAvatars(G); try { blzBtn(G); } catch (e) {} try { casOnlineTick(G); } catch (e) {} try { casHud(G); } catch (e) {} try { window.__posApply && window.__posApply(); } catch (e) {} try { const rb = $('rzBox'), ring = $('ring'), vis = !!(ring && ring.offsetParent !== null && G && !(document.getElementById('world') && document.getElementById('world').offsetParent !== null && !WD.inGame)); if (rb) { rb.classList.toggle('on', vis); if (vis) { let bot = ring.getBoundingClientRect().bottom; ring.querySelectorAll('.seat').forEach(el => { bot = Math.max(bot, el.getBoundingClientRect().bottom); }); rb.style.top = Math.round(bot + scrollY + 4) + 'px'; } } if (vis && !localStorage.getItem('hx-rz') && G.players.length >= 9 && !fxAfter.rzAuto) { fxAfter.rzAuto = 1; setTimeout(() => window.__rzFit && window.__rzFit(), 300); } } catch (e) {} try { t3Ready(); } catch (e) {}
  const tbl = document.querySelector('.table'); if (tbl) { const h = Math.min(1, (G.heat || 0) / 40); tbl.style.setProperty('--fxh', h.toFixed(2)); tbl.classList.toggle('fxHeat', (G.heat || 0) > 0); tbl.classList.toggle('fxBig', (G.heat || 0) >= 30); }
  const meBox = document.querySelector('.me'); if (meBox) meBox.classList.toggle('fxMyTurn', G.cur === ME && G.winner == null);
  const myT = G.cur === ME && G.winner == null && !(typeof WATCH !== 'undefined' && WATCH.on); if (myT && !FXS.myT && !fresh) fxBuzz(); FXS.myT = myT;
  const ok = fxOk() && !fresh;
  // 1) gespeelde kaart: van hand of stoel naar de stapel
  const top = G.pile && G.pile.length ? G.pile[G.pile.length - 1] : null;
  if (top && top.id !== FXS.topId) {
    if (ok && FXS.topId != null) {
      const dest = document.querySelector('#ring .pile .card[data-id="' + top.id + '"]') || document.querySelector('#ring .pile .card'), to = fxRect(dest);
      const from = s.hand[top.id] || (top.by != null ? s.seats[top.by] : null) || s.deck;
      if (dest && to && from) { const w = Math.min(54, to.w), h = Math.round(w * 1.4), sm = { x: to.x + to.w / 2 - w / 2, y: to.y + to.h / 2 - h / 2, w, h }, fr = { x: from.x + from.w / 2 - w * 0.4, y: from.y + from.h / 2 - h * 0.4, w: w * 0.8, h: h * 0.8 }; dest.style.opacity = '0'; dest.style.transition = 'opacity .18s'; fxFly(cardHtml(top), fr, sm, { small: true, done: () => { dest.style.opacity = ''; } }); if (top.by != null) fxSeatHop(top.by); }
      try { if (top.r === 'SP') { if (top.k === 'stopheat') fxBurst('stop', 'STOP HEAT'); else if (['op', 'exodia', 'god', 'devil', 'omni', 'overheat', 'royalq', 'royal10'].indexOf(top.k) >= 0) fxBurst('legend', HX.SPEC[top.k].n); else fxBurst('spec', HX.SPEC[top.k].n); }
        else if ((G.heat || 0) > FXS.heat) fxBurst('heat', '🔥 ' + G.heat); } catch (e) {}
    }
    FXS.topId = top.id;
  }
  // 2) kaarten erbij in je eigen hand: vanaf de trekstapel
  const me = G.players[ME]; if (me) { const ids = me.hand.map(c => c.id); if (ok && FXS.hand) { let k = 0; ids.forEach(id => { if (FXS.hand.has(id) || k >= 6) return; const el = document.querySelector('#hand .card[data-id="' + id + '"]'), to = fxRect(el); if (!el || !to || !s.deck) return; el.style.visibility = 'hidden'; fxFly(el.outerHTML.replace('visibility: hidden;', ''), s.deck, to, { delay: k * 70, rot: 8, fadeIn: true, done: () => { el.style.visibility = ''; } }); k++; }); } FXS.hand = new Set(ids); }
  // 3) tegenstanders pakken kaarten: kaartrug van de stapel naar hun stoel
  const cnt = G.players.map(p => p.hand.length);
  if (ok && FXS.counts && s.deck) { let k = 0; cnt.forEach((n, i) => { if (i === ME || k >= 3) return; const d = n - (FXS.counts[i] || 0); if (d > 0) { const to = s.seats[i] || fxRect(document.querySelector('#ring .seat[data-i="' + i + '"]')); if (to) { const tgt = { x: to.x + to.w / 2 - 14, y: to.y + to.h / 2 - 20, w: 28, h: 40 }; for (let m = 0; m < Math.min(3, d); m++) fxFly('', s.deck, tgt, { back: true, delay: m * 80, dur: 420 }); k++; } } }); }
  FXS.counts = cnt; FXS.heat = G.heat || 0;
}
(function fxInit() {
  try { // ✋ Alles verschuifbaar (Ricky 01-01): houd een balk/knop even vast (0,35 s) en sleep hem waar je wilt — onthouden per apparaat
    const SEL = { fnBan: '#fnBan', ghBox: '#ghBox', meFrom: '#meFrom', emoBar: '#emoBar', rzBox: '#rzBox', casHud: '#casHud', plInv: '#plInv', dpMis: '#dpMis', dpTrk: '#dpTrk' };
    let POS = {}; try { POS = JSON.parse(localStorage.getItem('hx-pos') || '{}') || {}; } catch (e) {}
    const apply = () => Object.keys(SEL).forEach(k => { const el = document.querySelector(SEL[k]); if (el && POS[k]) el.style.translate = POS[k][0] + 'px ' + POS[k][1] + 'px'; });
    window.__posApply = apply; window.__posReset = () => { POS = {}; try { localStorage.removeItem('hx-pos'); } catch (e) {} Object.keys(SEL).forEach(k => { const el = document.querySelector(SEL[k]); if (el) el.style.translate = ''; }); };
    let hold = null, drag = null, eat = false;
    const keyOf = t => { for (const k of Object.keys(SEL)) { const el = t.closest && t.closest(SEL[k]); if (el) return [k, el]; } return null; };
    document.addEventListener('pointerdown', ev => { const hit = keyOf(ev.target); if (!hit) return; const [k, el] = hit, x0 = ev.clientX, y0 = ev.clientY, b = POS[k] || [0, 0];
      hold = { k, el, x0, y0, t: setTimeout(() => { drag = { k, el, x0, y0, b }; el.classList.add('hxDrag'); try { navigator.vibrate && navigator.vibrate(15); } catch (e) {} }, 350) }; }, true);
    document.addEventListener('pointermove', ev => { if (hold && !drag && Math.hypot(ev.clientX - hold.x0, ev.clientY - hold.y0) > 10) { clearTimeout(hold.t); hold = null; }
      if (!drag) return; ev.preventDefault(); const dx = drag.b[0] + ev.clientX - drag.x0, dy = drag.b[1] + ev.clientY - drag.y0; drag.el.style.translate = dx + 'px ' + dy + 'px'; drag.cur = [Math.round(dx), Math.round(dy)]; }, { passive: false, capture: true });
    document.addEventListener('touchmove', ev => { if (drag) ev.preventDefault(); }, { passive: false, capture: true });
    const end = () => { if (hold) { clearTimeout(hold.t); hold = null; } if (!drag) return; drag.el.classList.remove('hxDrag'); if (drag.cur) { POS[drag.k] = drag.cur; try { localStorage.setItem('hx-pos', JSON.stringify(POS)); } catch (e) {} eat = true; setTimeout(() => eat = false, 350); } drag = null; };
    document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
    document.addEventListener('click', ev => { if (eat) { ev.stopPropagation(); ev.preventDefault(); eat = false; } }, true);
    document.addEventListener('contextmenu', ev => { if (keyOf(ev.target)) ev.preventDefault(); }, true);
    const acts = document.querySelector('.wrap>.top .acts'), rb = document.createElement('button'); rb.textContent = '✋ Reset positions'; rb.title = 'Zet alle verschoven balken terug'; rb.onclick = () => window.__posReset(); acts.appendChild(rb);
  } catch (e) {}
  try { // 🔍 tafel-zoom
    const box = document.createElement('div'); box.id = 'rzBox'; box.innerHTML = '<span>🔍</span><button data-z="-1" aria-label="Zoom out">−</button><span id="rzV">100%</span><button data-z="1" aria-label="Zoom in">+</button><button class="fit" data-z="0" aria-label="Fit everyone">⤢</button>'; document.body.appendChild(box);
    let z = +(localStorage.getItem('hx-rz') || 0) || 0; window.__rzSet = (v, save) => { z = Math.max(0.45, Math.min(1.3, Math.round(v * 100) / 100)); document.documentElement.style.setProperty('--rz', z); $('rzV').textContent = Math.round(z * 100) + '%'; if (save) try { localStorage.setItem('hx-rz', String(z)); } catch (e) {} };
    const fit = () => { const ring = $('ring'); if (!ring) return; window.__rzSet(1); const r0 = ring.getBoundingClientRect(); let minX = r0.left, maxX = r0.right; ring.querySelectorAll('.seat').forEach(el => { const r = el.getBoundingClientRect(); minX = Math.min(minX, r.left); maxX = Math.max(maxX, r.right); }); const need = (maxX - minX) + 16, have = innerWidth - 56; window.__rzSet(Math.min(1, have / need), true); };
    window.__rzFit = fit; if (z) window.__rzSet(z); else document.documentElement.style.setProperty('--rz', 1);
    box.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const d = +b.dataset.z; if (!d) fit(); else window.__rzSet((z || 1) + d * 0.1, true); };
    let pd = 0, pz = 1; const ringWrap = document; ringWrap.addEventListener('touchstart', ev => { if (ev.touches.length === 2 && ev.target.closest && ev.target.closest('#ring')) { pd = Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY); pz = z || 1; } }, { passive: true });
    ringWrap.addEventListener('touchmove', ev => { if (pd && ev.touches.length === 2) { ev.preventDefault(); const d = Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY); window.__rzSet(pz * d / pd, false); } }, { passive: false });
    ringWrap.addEventListener('touchend', ev => { if (pd && ev.touches.length < 2) { pd = 0; window.__rzSet(z, true); } }, { passive: true });
    document.addEventListener('gesturestart', ev => { if (ev.target.closest && ev.target.closest('#ring')) ev.preventDefault(); }, { passive: false });
  } catch (e) {}
  try { const acts = document.querySelector('.wrap>.top .acts'), b = document.createElement('button'); b.id = 'b3d'; const lab = () => b.textContent = '🧊 3D: ' + (H3.on ? 'on' : 'off'); lab(); b.title = '3D on/off'; b.onclick = () => { h3Toggle(!H3.on); lab(); if (H3.on) setTimeout(() => location.reload(), 150); }; acts.insertBefore(b, acts.firstChild); } catch (e) {}
  try { const hd = $('hand'); let cur = null; const off = () => { if (cur) { cur.classList.remove('tilt'); cur = null; } };
    const mv = ev => { const p = ev.touches ? ev.touches[0] : ev, el = document.elementFromPoint(p.clientX, p.clientY), cd = el && el.closest && el.closest('#hand .card'); if (cd !== cur) { off(); cur = cd; if (cd) cd.classList.add('tilt'); } if (!cd) return; const r = cd.getBoundingClientRect(), x = (p.clientX - r.left) / r.width, y = (p.clientY - r.top) / r.height; cd.style.setProperty('--ry', ((x - 0.5) * 22).toFixed(1) + 'deg'); cd.style.setProperty('--rx', ((0.5 - y) * 22).toFixed(1) + 'deg'); cd.style.setProperty('--gx', (x * 100).toFixed(0) + '%'); cd.style.setProperty('--gy', (y * 100).toFixed(0) + '%'); };
    hd.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || ev.buttons) mv(ev); }, { passive: true }); hd.addEventListener('touchmove', mv, { passive: true }); ['pointerleave', 'pointerup', 'touchend', 'touchcancel'].forEach(t => hd.addEventListener(t, off, { passive: true })); } catch (e) {}
  try { const tp = document.querySelector('.wrap>.top'); $('bMenu2').onclick = ev => { ev.stopPropagation(); tp.classList.toggle('open'); }; tp.querySelector('.acts').addEventListener('click', () => setTimeout(() => tp.classList.remove('open'), 60)); document.addEventListener('click', ev => { if (!tp.contains(ev.target)) tp.classList.remove('open'); }); $('bMore').onclick = () => { const m = document.querySelector('.me'); m.classList.toggle('more'); $('bMore').textContent = m.classList.contains('more') ? '✕' : '⋯'; }; } catch (e) {}
  try { $('bDbl').onclick = () => { if (A.casDouble(ME) !== false) { try { emoShow('💰 Double Down', 'je inzet is verdubbeld'); } catch (e) {} } }; } catch (e) {}
  try { $('bBlitz').onclick = () => { BLZ.on = !BLZ.on; try { emoShow('⚡ Blitz', BLZ.on ? 'aan — tik een oplichtende kaart om in te grijpen' : 'uit'); } catch (e) {} render(); }; } catch (e) {}
  try { const r0 = render; render = function () { let s = null; try { s = fxSnap(); } catch (e) {} const out = r0.apply(this, arguments); try { fxAfter(HX.state(), s || {}); } catch (e) { console.log('fx', e); } return out; }; } catch (e) { console.log('fxInit', e); }
  try { const st = document.createElement('style'); st.textContent = `
.fxFly{position:fixed;z-index:850;pointer-events:none;will-change:transform}.fxFly .card{width:100%!important;height:100%!important;margin:0!important;min-height:0!important;font-size:12px!important;overflow:hidden;box-shadow:0 12px 28px rgba(0,0,0,.55)}
.fxFly .card .r{font-size:22px!important}.fxFly .card .s{font-size:20px!important}.fxFly .card .tag,.fxFly .card .em{font-size:9px!important}
.fxFly.back{border-radius:6px;background:repeating-linear-gradient(45deg,#7a1d22 0 6px,#5a1016 6px 12px);border:2px solid #ffd166;box-shadow:0 6px 16px rgba(0,0,0,.5)}
.table.fxHeat{box-shadow:inset 0 0 calc(30px + 80px * var(--fxh,0)) rgba(255,90,20,calc(.15 + .45 * var(--fxh,0)));transition:box-shadow .5s}
.table.fxBig{animation:fxBig 1.4s ease-in-out infinite}@keyframes fxBig{50%{box-shadow:inset 0 0 140px rgba(255,40,0,.6)}}
.me.fxMyTurn{box-shadow:0 0 0 2px #ffd166,0 0 22px rgba(255,209,102,.45);border-radius:14px;transition:box-shadow .3s}
.fxBurst{position:fixed;z-index:860;pointer-events:none;transform:translate(-50%,-50%)}
.fxBurst i{position:absolute;left:0;top:0;width:40px;height:40px;margin:-20px;border-radius:50%;border:4px solid #ffd166;animation:fxRing 1s ease-out forwards}.fxBurst i+i{animation-delay:.15s}
.fxBurst b{position:absolute;left:0;top:0;transform:translate(-50%,-50%);white-space:nowrap;font:900 28px Barlow,system-ui;color:#ffd166;text-shadow:0 0 14px #ff7a2a,0 3px 0 #000;animation:fxTxt 1.1s ease-out forwards}
.fxBurst.heat i{border-color:#ff5a14}.fxBurst.heat b{color:#ffb000;font-size:34px}
.fxBurst.spec i{border-color:#c084fc}.fxBurst.spec b{color:#f0d9ff;text-shadow:0 0 12px #7b3fd6,0 3px 0 #000;font-size:22px}
.fxBurst.legend i{border-color:#ffd166;border-width:6px}.fxBurst.legend b{font-size:34px}
.fxBurst.stop i{border-color:#ff2d2d;border-width:8px;animation-duration:1.3s}.fxBurst.stop b{font-size:44px;color:#fff;background:#c4161c;padding:4px 18px;border:4px solid #fff;border-radius:10px;text-shadow:none;animation:fxStamp 1.5s cubic-bezier(.2,1.6,.4,1) forwards}
@keyframes fxRing{from{transform:scale(.3);opacity:1}to{transform:scale(9);opacity:0}}
@keyframes fxTxt{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-90%) scale(1)}}
@keyframes fxStamp{0%{opacity:0;transform:translate(-50%,-50%) scale(2.6) rotate(-12deg)}25%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-8deg)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1) rotate(-8deg)}}
.seat .fxAv{display:block;width:34px;height:34px;margin:-22px auto 0;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5));transition:transform .2s}.ring.many .seat .fxAv,.ring.huge .seat .fxAv{width:26px;height:26px;margin-top:-16px}
.seat .fxAv{filter:drop-shadow(0 0 5px rgba(126,224,255,.55)) drop-shadow(0 2px 2px rgba(0,0,0,.5))}.seat.now .fxAv{filter:drop-shadow(0 0 9px #ffd166) drop-shadow(0 0 3px #fff)}
.seat .fxAv.hop{animation:fxHop .5s ease}@keyframes fxHop{40%{transform:translateY(-8px) scale(1.12)}}
.fxAv.me{width:30px;height:30px;vertical-align:middle;margin-right:4px}
.seat.now .fxAv{animation:fxIdle 1.2s ease-in-out infinite}@keyframes fxIdle{50%{transform:translateY(-3px)}}
`; document.head.appendChild(st); } catch (e) {}
})();
