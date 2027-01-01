// ================= 🧠 MEER DIEPTE (v105, Ricky 01-01: 1·4·5·6·7·8·9·10 "zetten") =================
// 1 geheime missie · 4 botstijlen (engine) + scouting · 5 kaartteller · 6 loadout (deck bouwen) · 7 seizoensranglijst · 8 rivalen · 9 story-keuzes · 10 eigen legendes
// Punten, drempels en beloningen zijn voorstel.
const DPX = { mis: null, t0: null, trk: false, lo: [], loOn: false };
const dpJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
const dpS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
try { DPX.trk = localStorage.getItem('hx-trk') === '1'; DPX.lo = dpJ('hx-loadout', []); DPX.loOn = localStorage.getItem('hx-lo-on') === '1'; } catch (e) {}
const dpEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const STYLE_TXT = { aggro: ['🔥 Aggressor', 'starts Heat whenever they can'], careful: ['🛡 Careful', 'saves Aces and Stop Heats for later'], greedy: ['💰 Greedy', 'hoards special cards'], bluff: ['🎭 Bluffer', 'bluffs with shown cards and at Last Card'] };

// ---------- 1 · geheime missie ----------
const DP_MIS = [
  { k: 'win', t: 'Win this game', ok: (G, me, L, nm) => G.winner === me },
  { k: 'slip', t: 'Make {X} slip', ok: (G, me, L, nm, m) => G.result.slip === m.x },
  { k: 'jump', t: 'Do 2 Jump Ins', ok: (G, me, L, nm) => L.filter(l => l.indexOf('JUMP IN! ' + nm + ' speelt ook') === 0).length >= 2 },
  { k: 'noheat', t: 'Never take a Heat', ok: (G, me, L, nm) => !L.some(l => l.indexOf(nm + ': «Can’t play» — kan niet verdedigen en pakt de Heat') === 0) },
  { k: 'spec', t: 'Play 3 special cards', ok: (G, me, L, nm) => L.filter(l => new RegExp('^' + dpEsc(nm) + ' speelt .+✦').test(l)).length >= 3 },
  { k: 'ace', t: 'Play 3 Aces', ok: (G, me, L, nm) => L.filter(l => new RegExp('^' + dpEsc(nm) + ' speelt A[♥♠♦♣]').test(l)).length >= 3 },
  { k: 'low', t: 'End with 3 cards or fewer', ok: (G, me) => G.winner === me || G.players[me].hand.length <= 3 },
  { k: 'joker', t: 'Play 3 Jokers', ok: (G, me, L, nm) => L.filter(l => new RegExp('^' + dpEsc(nm) + ' speelt Joker( ✦)?\\.$').test(l) || l.indexOf(nm + ' speelt Joker.') === 0).length >= 3 }
];
function dpMisText(m, G) { return m ? m.t.replace('{X}', G && G.players[m.x] ? G.players[m.x].name : '?') : ''; }

// ---------- start van een potje ----------
function dpStart(G, opts) {
  try {
    if (!G || WATCH.on) { DPX.mis = null; return; } DPX.t0 = G.t0;
    const foes = G.players.map((p, i) => i).filter(i => i !== ME && !(G.opts.teamMode && HX.teamOf && HX.teamOf(i) === HX.teamOf(ME)));
    const def = DP_MIS[Math.floor(Math.random() * DP_MIS.length)]; DPX.mis = { k: def.k, t: def.t, x: foes.length ? foes[Math.floor(Math.random() * foes.length)] : null, t0: G.t0 };
    if (DPX.mis.k === 'slip' && DPX.mis.x == null) DPX.mis = { k: 'win', t: DP_MIS[0].t, t0: G.t0 };
    const add = t => G.log.unshift(t);
    // 4 · scouting: na 3 potjes tegen een bot weet je zijn stijl
    const sc = dpJ('hx-scout', {}); G.players.forEach((p, i) => { if (!p.bot || i === ME) return; const n = p.name; sc[n] = (sc[n] || 0) + 1; const st = HX.styleOf(i); if (st && sc[n] > 3) add('🧠 Scouting: ' + n + ' = ' + STYLE_TXT[st][0] + ' — ' + STYLE_TXT[st][1] + '.'); }); dpS('hx-scout', sc);
    // 9 · story-crew: de tegenstanders krijgen de stijl van de andere crew
    if (typeof STY !== 'undefined' && STY.cur != null && STY.cur >= 4 && STY.d.crew) G.players.forEach((p, i) => { if (p.bot && i !== ME) p.style = STY.d.crew === 'stadium' ? (i % 2 ? 'greedy' : 'bluff') : (i % 2 ? 'aggro' : 'careful'); });
    // 8 · rivaal aan tafel?
    const rv = dpRival(); if (rv && G.players.some((p, i) => i !== ME && p.name === rv.n)) add('⚔ Your rival ' + rv.n + ' is at the table (you ' + rv.w + ' : ' + rv.l + ' ' + rv.n + ').');
    // 6 · loadout
    if (DPX.loOn && DPX.lo.length === 3 && !G.opts.specialMode && !G.opts.heatacino && !G.opts.online && (typeof NET === 'undefined' || NET.mode === 'local')) dpLoadout(G, add);
    dpMisChip(G);
  } catch (e) { console.log('dpStart', e); }
}
function dpLoadout(G, add) {
  const find = k => { for (let d = 0; d < G.decks.length; d++) { const i = G.decks[d].findIndex(c => c.r === 'SP' && c.k === k); if (i >= 0) return [d, i]; } return null; };
  const give = (pi, ks) => { const got = []; ks.forEach((k, j) => { const f = find(k); if (!f) return; const c = G.decks[f[0]].splice(f[1], 1)[0], p = G.players[pi];
      if (j === 0) { const ni = p.hand.findIndex(x => x.r !== 'SP'); if (ni >= 0) G.decks[f[0]].unshift(p.hand.splice(ni, 1)[0]); p.hand.push(c); } // 1 kaart direct in je hand
      else { const d = Math.floor(Math.random() * G.decks.length), pos = Math.max(0, G.decks[d].length - 3 - Math.floor(Math.random() * 6)); G.decks[d].splice(pos, 0, c); } // 2 kaarten bovenin de maindecks
      got.push(HX.SPEC[k] ? HX.SPEC[k].n : k); }); return got; };
  const mine = DPX.lo.slice().sort(() => Math.random() - 0.5), g = give(ME, mine);
  const pool = Object.keys(HX.SPEC).filter(k => k !== 'op' && !HX.SPEC[k].trap);
  G.players.forEach((p, i) => { if (i === ME || !p.bot) return; const ks = pool.slice().sort(() => Math.random() - 0.5).slice(0, 3); give(i, ks); });
  if (g.length) add('🃏 LOADOUT — your deck: ' + g.join(', ') + '. One is in your hand, the others are in the maindecks. The bots brought their own loadout too.');
  else add('🃏 LOADOUT — your cards are not in this game mode.');
}
function dpMisChip(G) {
  let el = $('dpMis'); if (!el) { el = document.createElement('div'); el.id = 'dpMis'; document.body.appendChild(el); el.onclick = () => el.classList.toggle('open'); }
  el.hidden = !DPX.mis; if (DPX.mis) el.innerHTML = '🎯 <b>Secret mission</b><span>' + esc(dpMisText(DPX.mis, G)) + ' · +10 season pts</span>';
}

// ---------- 5 · kaartteller ----------
function dpTrack() {
  let el = $('dpTrk'); const G = HX.state && HX.state();
  if (!DPX.trk || !G || G.winner != null || (typeof WD !== 'undefined' && WD.on) || WATCH.on) { if (el) el.hidden = true; return; }
  if (!el) { el = document.createElement('div'); el.id = 'dpTrk'; document.body.appendChild(el); }
  const L = (typeof PROF !== 'undefined' && PROF.log) || []; let i0 = 0; for (let i = L.length - 1; i >= 0; i--) if (/Kaartenronde \d+|speeldeck geschud/.test(L[i])) { i0 = i; break; }
  const c = { jk: 0, a: 0, two: 0, sp: 0 }; for (let i = i0; i < L.length; i++) { const l = L[i]; if (!/ speelt /.test(l) || /^JUMP|test een nieuwe zet/.test(l)) { if (/^JUMP IN! .+ speelt ook (A|2)[♥♠♦♣]/.test(l)) { if (/ook A/.test(l)) c.a++; else c.two++; } continue; }
    if (/ speelt Joker\.$/.test(l)) c.jk++; else if (/ speelt A[♥♠♦♣]/.test(l)) c.a++; else if (/ speelt 2[♥♠♦♣]/.test(l)) c.two++; else if (/✦/.test(l)) c.sp++; }
  el.hidden = false; el.innerHTML = '🧮 <b>Played this card round</b><span>🃏 Joker ' + c.jk + ' · 🅰 Ace ' + c.a + ' · 2️⃣ ' + c.two + ' · ✦ special ' + c.sp + '</span>';
}
setInterval(() => { try { dpTrack(); } catch (e) {} }, 700);

// ---------- 7 · seizoen ----------
const DP_RANKS = [[0, '✨ Spark', '#ffd166'], [100, '🔥 Flame', '#ff9a3c'], [250, '🌋 Blaze', '#ff6a2a'], [450, '☄️ Inferno', '#ff3b3b'], [700, '💥 Meltdown', '#c04dff'], [1000, '👑 Heatabix', '#4fc3ff']];
function dpSeasonId() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function dpSeasonName(id) { const [y, m] = id.split('-'); return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+m - 1] + ' ' + y; }
function dpSeason() { let s = dpJ('hx-season', null); const id = dpSeasonId(); if (!s) s = { id, pts: 0, games: 0, best: 0, past: [] }; if (s.id !== id) { if (s.games) s.past.unshift({ id: s.id, rank: dpRank(s.pts)[1], pts: s.pts }); s = { id, pts: 0, games: 0, best: 0, past: s.past.slice(0, 24) }; } return s; }
function dpRank(p) { let r = DP_RANKS[0]; DP_RANKS.forEach(x => { if (p >= x[0]) r = x; }); return r; }
function dpSeasonShow() { const s = dpSeason(), r = dpRank(s.pts), nx = DP_RANKS.find(x => x[0] > s.pts);
  ask([{ k: 'a', t: '🏆 Season ' + dpSeasonName(s.id) + '\nRank: ' + r[1] + ' · ' + s.pts + ' pts · ' + s.games + ' games' + (nx ? '\nNext: ' + nx[1] + ' at ' + nx[0] + ' pts' : '\nTop rank reached!') + '\n\nPoints (proposal): win +25 · Exodia/HEATABIX win +40 · mission +10 · loss −5 · slip −10.\nRanks: ' + DP_RANKS.map(x => x[1] + ' ' + x[0]).join(' · ') + (s.past.length ? '\n\nPast seasons: ' + s.past.map(p => dpSeasonName(p.id) + ' ' + p.rank).join(' · ') : ''), o: [['ok', '👍']] }], () => {}); }

// ---------- 8 · rivalen ----------
function dpRival() { const R = dpJ('hx-riv', {}); let best = null; Object.keys(R).forEach(n => { const r = R[n], g = r.w + r.l; if (g < 3 || !r.l) return; const sc = g + r.l * 0.5 + (r.s || 0); if (!best || sc > best.sc) best = { n, w: r.w, l: r.l, s: r.s || 0, sc }; }); return best; }
const DP_TAUNT = { win: ['{R}: «Again, {M}? Really?»', '{R}: «That one stings.»', '{R}: «Enjoy it while it lasts.»'], lose: ['{R}: «Told you. My table.»', '{R}: «Heata la Heat, {M}!»', '{R}: «See you next round.»'] };

// ---------- 10 · eigen legendes ----------
function dpLegends() { return dpJ('hx-mylegends', []); }
function dpLegend(k, t) { const L = dpLegends(); if (L.some(x => x.k === k)) return null; const it = { k, t, d: new Date().toLocaleDateString('nl-NL') }; L.push(it); dpS('hx-mylegends', L); return it; }

// ---------- einde van een potje ----------
function dpEnd(G) {
  try {
    if (!G || WATCH.on || G.winner == null || DPX.endFor === G.t0) return; DPX.endFor = G.t0; const out = [], nm = G.players[ME].name, L = (typeof PROF !== 'undefined' && PROF.log) || [], won = G.winner === ME, kd = String(G.result.kind || '');
    let pts = 0;
    // 1 · missie
    if (DPX.mis && DPX.mis.t0 === G.t0) { const def = DP_MIS.find(d => d.k === DPX.mis.k); let ok = false; try { ok = !!def.ok(G, ME, L, nm, DPX.mis); } catch (e) {} out.push('🎯 Secret mission «' + esc(dpMisText(DPX.mis, G)) + '»: ' + (ok ? '✅ done! +10 pts' : '❌ not this time')); if (ok) pts += 10; }
    // 7 · seizoen
    const s = dpSeason(), r0 = dpRank(s.pts); pts += won ? (/EXODIA|HEATABIX/i.test(kd) ? 40 : 25) : G.result.slip === ME ? -10 : -5; s.pts = Math.max(0, s.pts + pts); s.games++; const r1 = dpRank(s.pts); s.best = Math.max(s.best || 0, s.pts); dpS('hx-season', s);
    out.push('🏆 Season ' + dpSeasonName(s.id) + ': ' + (pts >= 0 ? '+' : '') + pts + ' → ' + s.pts + ' pts · ' + r1[1] + (r1 !== r0 && r1[0] > r0[0] ? ' ⬆ RANK UP!' : ''));
    // 8 · rivalen
    const R = dpJ('hx-riv', {}); G.players.forEach((p, i) => { if (i === ME || (G.opts.teamMode && HX.teamOf && HX.teamOf(i) === HX.teamOf(ME))) return; const r = R[p.name] || (R[p.name] = { w: 0, l: 0, s: 0 }); if (won) r.w++; else if (G.winner === i) { r.l++; if (G.result.slip === ME) r.s++; } }); dpS('hx-riv', R);
    const rv = dpRival(); if (rv && G.players.some((p, i) => i !== ME && p.name === rv.n)) { const ri = G.players.findIndex(p => p.name === rv.n), L2 = won ? DP_TAUNT.win : G.winner === ri ? DP_TAUNT.lose : null; out.push('⚔ Rival ' + esc(rv.n) + ': you ' + rv.w + ' : ' + rv.l + (L2 ? ' · ' + esc(L2[Math.floor(Math.random() * L2.length)].replace('{R}', rv.n).replace('{M}', nm)) : '')); }
    // 10 · legendes
    const maxHeat = Math.max(0, ...L.map(l => { const m = /Heat staat op (\d+)|HEAT! (\d+) kaarten/.exec(l); return m ? +(m[1] || m[2]) : 0; }));
    const newL = [];
    if (won && /EXODIA/i.test(kd) && !/Mini/i.test(kd)) newL.push(dpLegend('exodia', '🌟 Exodia win'));
    if (won && maxHeat >= 50) newL.push(dpLegend('heat50', '🔥 Won a game with a ' + maxHeat + ' Heat'));
    if (won && typeof XP !== 'undefined' && (XP.d.streak || 0) >= 5) newL.push(dpLegend('streak5', '⚡ 5 wins in a row'));
    if (r1[0] >= 450) newL.push(dpLegend('inferno', '☄️ Reached Inferno rank'));
    newL.filter(Boolean).forEach(x => out.push('👑 NEW LEGEND: ' + esc(x.t) + ' — your statue now stands in the Hall of Legends!'));
    // 9 · story: crew kiezen na hoofdstuk 4
    let box = $('dpEnd'); if (!box) { box = document.createElement('div'); box.id = 'dpEnd'; $('endS').after(box); } box.innerHTML = out.map(x => '<div>' + x + '</div>').join('');
    if (DPX.mis) { DPX.mis = null; dpMisChip(G); }
  } catch (e) { console.log('dpEnd', e); }
}
function dpCrewAsk() {
  ask([{ k: 'c', t: '📖 Chapter 4 done — choose your side!\n\n🏟 Stadium Crew: the old guard of Kraaiennest. Honest Heat, loud tables, loyal to the end. You will face the HeataCino Crew: greedy players and bluffers.\n\n🎰 HeataCino Crew: money, style and big risks. You will face the Stadium Crew: aggressors and careful defenders.\n\nYour choice changes your opponents in chapters 5–8 and the ending.', o: [['stadium', '🏟 Stadium Crew'], ['casino', '🎰 HeataCino Crew']] }], a => { STY.d.crew = a.c; try { localStorage.setItem('hx-story', JSON.stringify(STY.d)); } catch (e) {} try { emoShow(a.c === 'stadium' ? '🏟 Stadium Crew' : '🎰 HeataCino Crew', 'Your side is chosen'); } catch (e) {} });
}
const DP_ENDING = { stadium: '🏟 STADIUM ENDING — The HeataCino Crew bows. The Stadium lights stay on all night and Kraaiennest chants your name: the table belongs to the people again.', casino: '🎰 HEATACINO ENDING — The Stadium Crew hands over the keys. Under the golden lights of the HeataCino you are the new house: every game in the city now runs through your table.' };

// ---------- 6 · loadout-scherm ----------
function dpLoadoutShow() {
  const all = Object.keys(HX.SPEC).filter(k => k !== 'op' && !HX.SPEC[k].trap), seen = all.filter(k => DEX.all || DEX.seen[k] || DEX.seen['SP:' + k] || DEX.seen[HX.SPEC[k].n]), pool = seen.length >= 6 ? seen : all;
  let pick = DPX.lo.filter(k => pool.indexOf(k) >= 0); let box = $('dpLoBox');
  if (!box) { box = document.createElement('div'); box.id = 'dpLoBox'; box.className = 'over'; document.body.appendChild(box); }
  const draw = () => { box.innerHTML = '<div class="box"><h2 style="margin:0">🃏 My Loadout</h2><p class="hint">Choose 3 special cards from your collection (' + pool.length + ' cards' + (pool === all ? ', all unlocked for now' : ' seen in your Heatadex') + '). At the start of a game 1 of them is in your hand and the other 2 are in the maindecks. The bots bring their own 3. Not in Special Mode, HeataCino or online.</p><div class="dpLoGrid">' +
      pool.map(k => '<button data-k="' + k + '" class="' + (pick.indexOf(k) >= 0 ? 'on' : '') + '">' + esc(HX.SPEC[k].n) + '<small>' + esc(HX.SPEC[k].tag || '') + '</small></button>').join('') + '</div>' +
      '<label style="display:block;margin:10px 0"><input type="checkbox" id="dpLoOn"' + (DPX.loOn ? ' checked' : '') + '> Use my loadout in games</label><div class="acts"><button class="go" id="dpLoOk">✔ Save (' + pick.length + '/3)</button><button id="dpLoX">Cancel</button></div></div>'; };
  draw(); box.classList.add('show');
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { const k = b.dataset.k, i = pick.indexOf(k); if (i >= 0) pick.splice(i, 1); else if (pick.length < 3) pick.push(k); else { pick.shift(); pick.push(k); } const on = $('dpLoOn').checked; draw(); $('dpLoOn').checked = on; return; }
    if (b.id === 'dpLoOk') { if (pick.length !== 3) { try { emoShow('🃏 Loadout', 'Pick exactly 3 cards'); } catch (x) {} return; } DPX.lo = pick.slice(); DPX.loOn = $('dpLoOn').checked; dpS('hx-loadout', DPX.lo); localStorage.setItem('hx-lo-on', DPX.loOn ? '1' : '0'); box.classList.remove('show'); try { emoShow('🃏 Loadout saved', DPX.lo.map(k => HX.SPEC[k].n).join(' · ') + (DPX.loOn ? '' : ' (off)')); } catch (x) {} }
    if (b.id === 'dpLoX') box.classList.remove('show'); };
}

// ---------- menu-knoppen ----------
(function dpInit() {
  try {
    const acts = document.querySelector('.wrap>.top .acts'); if (!acts) return;
    const mk = (txt, title, fn) => { const b = document.createElement('button'); b.textContent = txt; b.title = title; b.onclick = fn; acts.insertBefore(b, $('bNew')); return b; };
    mk('🏆 Season', 'Season ranking', dpSeasonShow); mk('🃏 Loadout', 'Build your deck: choose 3 special cards', dpLoadoutShow);
    const tb = mk('', 'Card tracker: how many Jokers, Aces, 2s and specials were played this card round', () => { DPX.trk = !DPX.trk; localStorage.setItem('hx-trk', DPX.trk ? '1' : '0'); lbl(); dpTrack(); }), lbl = () => { tb.textContent = '🧮 Tracker: ' + (DPX.trk ? 'on' : 'off'); }; lbl();
    mk('⚔ Rivals', 'Your rivals', () => { const R = dpJ('hx-riv', {}), L = Object.keys(R).map(n => [n, R[n]]).sort((a, b) => (b[1].w + b[1].l) - (a[1].w + a[1].l)).slice(0, 8), rv = dpRival(); ask([{ k: 'a', t: '⚔ Rivals' + (rv ? '\nYour rival: ' + rv.n + ' (you ' + rv.w + ' : ' + rv.l + ')' : '\nNo rival yet — play at least 3 games against someone who beat you once.') + (L.length ? '\n\n' + L.map(([n, r]) => n + ': you ' + r.w + ' : ' + r.l + (r.s ? ' · you slipped ' + r.s + '×' : '')).join('\n') : ''), o: [['ok', '👍']] }], () => {}); });
  } catch (e) { console.log('dpInit', e); }
})();
try { window.__dp = { DPX, dpEnd, dpStart, dpRival, dpSeason, dpCrewAsk, dpLoadoutShow }; } catch (e) {}
