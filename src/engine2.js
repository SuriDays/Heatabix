/* Heatabix Testgame — spelregels (First Edition + Fase 1 t/m 5). Geen DOM hier. */
var HX = (function () {
  var SUITS = ['♠', '♣', '♥', '♦']; // volgorde Ricky: schoppen, klaveren, harten, ruiten
  var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  var WIN_RANKS = ['3', '4', '5', '6', '9', '10', 'Q'];
  // Fase 1 — aantallen uit de officiële kaartverhouding (Reset, Snitch, 1 Kaart: 1x = voorstel)
  var SPEC = {
    abyss: { n: 'Abyss', tag: 'WILDCARD', c: 5 },
    jshift: { n: 'Joker Shift', tag: 'HEAT +5 · CHOOSE', c: 5, heat: 5 },
    jas: { n: "Joker Ace", tag: 'HEAT + TIME', c: 1, heat: 5 },
    symbool: { n: 'Symbol', tag: 'WIN CARD', c: 1 },
    stopheat: { n: 'Stop Heat', tag: 'STOP + TURN', c: 1 },
    reset: { n: 'Reset', tag: 'TO 7', c: 1 },
    snitch: { n: 'Snitch', tag: 'SHOW HAND', c: 1 },
    jverz: { n: 'Joker Insurance', tag: 'HEAT + IMMUNE', c: 1, heat: 5 },
    onekaart: { n: '1 Card', tag: 'TO 1', c: 1 },
    sniper: { n: 'Sniper', tag: 'TARGETED HEAT', c: 1, heat: 5 },
    jshield: { n: 'Joker Shield', tag: 'HEAT + SHIELD', c: 3, heat: 5 },
    dief: { n: 'Thief', tag: 'STEAL', c: 4 }, // Ricky 25-12: 4 Dief + 1 Dief+ = 5
    cloon: { n: 'Clone', tag: 'COPY', c: 3 }, // Ricky 25-12: 3 Cloon + 1 Cloon+ = 4
    cancel: { n: 'Cancel', tag: 'CANCEL', c: 4 }, // Ricky 25-12: 4 Cancel + 1 Cancel+ = 5
    god: { n: 'God', tag: 'MULTI', c: 1 },
    devil: { n: 'Devil', tag: 'MULTI', c: 1 },
    op: { n: 'O.P', tag: 'THE ONE ABOVE ALL', c: 1 },
    // Fase 2 — alle 1x (Kaarten Register)
    vortex: { n: 'Vortex', tag: '2 PLAYERS OUT', c: 1, f2: 1 },
    deck: { n: 'Deck', tag: 'TAKE FROM PILE', c: 1, f2: 1 },
    shuffle: { n: 'Shuffle', tag: 'SHUFFLE ALL', c: 1, f: 3 }, // Ricky 25-12: Shuffle hoort bij Fase 3
    hacker: { n: 'Hacker', tag: 'COMMAND', c: 1, f2: 1 },
    graaf: { n: 'Dig', tag: 'TAKE 1–10', c: 1, f2: 1 },
    poort: { n: 'Gate', tag: 'VIEW HAND', c: 1, f2: 1 },
    switch: { n: 'Switch', tag: 'SWAP HANDS', c: 1, f2: 1 },
    min10: { n: '–10', tag: 'DISCARD 10', c: 1, f2: 1 },
    weerkaats: { n: 'Reflect', tag: 'PASS ON', c: 1, f2: 1 },
    j8as: { n: "Joker 8 Ace", tag: 'HEAT +5 · MULTI', c: 1, f2: 1, heat: 5 },
    j10: { n: 'Joker 10', tag: 'HEAT +10', c: 1, heat: 10 },
    s10shift: { n: '10 Shift', tag: 'HEAT +10 · CHOOSE', c: 1, f2: 1, heat: 10 },
    s10verz: { n: '10 Insurance', tag: 'HEAT +10 · IMMUNE', c: 1, f2: 1, heat: 10 },
    s10shield: { n: '10 Shield', tag: 'HEAT +10 · SHIELD', c: 1, f2: 1, heat: 10 },
    s10as: { n: "10 Ace", tag: 'HEAT +10 + TIME', c: 1, f2: 1, heat: 10 },
    s10sniper: { n: '10 Sniper', tag: 'TARGETED HEAT 10', c: 1, f2: 1, heat: 10 },
    magneet: { n: 'Magnet', tag: 'BUNDLE HEAT', c: 1, f2: 1 },
    angel: { n: 'Angel', tag: 'MULTI', c: 1, f2: 1, multi: 1 },
    demon: { n: 'Demon', tag: 'MULTI', c: 1, f2: 1, multi: 1 },
    human: { n: 'Human', tag: 'MULTI', c: 1, f2: 1, multi: 1 },
    potent: { n: 'Potent', tag: 'ONLY YOU KEEP HEAT', c: 1, f: 5, sel: 1 }, // Ricky 06-12
    light: { n: 'Light', tag: 'EVERYONE SHOWS', c: 1, f: 5, sel: 1 }, // Ricky 06-12: Super Super Snitch
    dark: { n: 'Dark', tag: 'DARK STEAL', c: 1, f: 5, sel: 1 }, // Ricky 06-12 · 18-12 uit de game · 25-12 nieuwe regel: Dark Steal (blind 1 kaart stelen, 1 kaart teruggeven)
    animal: { n: 'Animal', tag: 'MULTI', c: 1, f: 5, sel: 1, multi: 1 }, // Ricky 06-12: Joker 20 · Shine (Select Mode)
    lucky: { n: 'Lucky Hand', tag: 'ABILITY', c: 1, f2: 1, ab: 1 },
    explosion: { n: 'Explosion', tag: 'ABILITY · 1x', c: 1, f2: 1, ab: 1, sel: 1 }, // idee Ricky 5 dec 2026 · Ricky 18-12: naar Select Mode
    ladder: { n: 'Ladder', tag: 'ABILITY', c: 1, f2: 1, ab: 1 },
    onzicht: { n: 'Invisible', tag: 'ABILITY', c: 1, f2: 1, ab: 1 },
    // Fase 3
    trashcan: { n: 'Trashcan', tag: 'DISCARD', c: 1, f: 3, sel: 1 }, // Ricky 11-12: naar Select Mode
    lms: { n: 'LMS', tag: 'EVERYONE TO 2', c: 1, f: 3 },
    superreset: { n: 'Super Reset', tag: 'CHOOSE WHO TO 7', c: 1, f: 3 },
    supersnitch: { n: 'Super Snitch', tag: 'SHOW 2 HANDS', c: 1, f: 3 },
    blackhole: { n: 'Black Hole', tag: 'REDEAL ALL', c: 1, f: 3 },
    abdief: { n: 'Ability Thief', tag: 'STEAL ABILITY', c: 1, f: 3 },
    blitz: { n: 'Blitz', tag: 'ABILITY', c: 1, f: 3, ab: 1 },
    plus1: { n: '+1', tag: 'ABILITY', c: 1, f: 3, ab: 1 },
    ghost: { n: 'Ghost', tag: 'ABILITY', c: 1, f: 3, ab: 1 },
    skip: { n: 'Skip', tag: 'ABILITY', c: 1, f: 3, ab: 1 },
    noheat: { n: 'No Heat', tag: 'ABILITY', c: 1, f: 3, ab: 1 },
    life: { n: 'Life', tag: 'ABILITY', c: 1, f: 3, ab: 1 },
    net: { n: 'Net', tag: 'ABILITY', c: 1, f: 3, ab: 1 },
    muur: { n: 'Wall', tag: 'ABILITY', c: 1, f: 3, ab: 1 },
    joker30: { n: 'Joker 30', tag: 'HEAT +30', c: 1, f: 5, heat: 30, selhp: 1 }, // Ricky 18-12: Select Mode + HeatMode + Team HeatMode
    joker40: { n: 'Joker 40', tag: 'HEAT +40', c: 1, f: 5, heat: 40, selhp: 1 },
    joker50: { n: 'Joker 50', tag: 'HEAT +50', c: 1, f: 5, heat: 50, selhp: 1 },
    s20verz: { n: '20 Insurance', tag: 'HEAT +20 · IMMUNE', c: 1, f: 5, heat: 20, selhp: 1 }, // Ricky 18-12: Select Mode + Team HeatMode
    icecold: { n: 'Ice Cold', tag: 'HEAT −10', c: 1, f: 5, sel: 1, heat: 1 }, // Ricky 18-12: negatieve Heat — beëindigt de Heat niet
    freezep: { n: 'Freeze+', tag: 'FREEZE + ONCE MORE', c: 1, f: 5, sel: 1 }, // Ricky 18-12
    bunker: { n: 'Bunker', tag: 'ABILITY · UNTARGETABLE', c: 1, f: 5, ab: 1, sel: 1 }, // Ricky 18-12
    doubledraw: { n: 'Double Draw', tag: 'ABILITY · 2 EXTRA CARDS', c: 1, f: 5, ab: 1, sel: 1 }, // Ricky 18-12
    hpplus: { n: 'HP+', tag: 'ABILITY · HEATMODE', c: 1, f: 1, ab: 1, hpOnly: 1 }, // Ricky 15-12: alleen (Team) HeatMode — 1x: de Heat gaat naar je HP in plaats van kaarten
    divinehand: { n: 'Divine Hand', tag: 'ABILITY · FAST FINISH', c: 1, f: 3, ab: 1, sel: 1 }, // Ricky 15-12: Fast Finish-straf 2 → 1 · Ricky 25-12: niet in Classics (Select Mode)
    opab: { n: 'O.P Ability', tag: 'ABILITY', c: 1, f: 3, ab: 1 },
    // Fase 4
    freeze: { n: 'Freeze', tag: 'FREEZE', c: 1, f: 4 },
    cancelp: { n: 'Cancel+', tag: 'CANCEL · ANYWHERE', c: 1, f: 4 },
    diefp: { n: 'Thief+', tag: 'STEAL · ANYWHERE', c: 1, f: 4 },
    overheat: { n: 'Overheat', tag: 'HEAT x2', c: 1, f: 4, heat: 10 },
    jumpinx: { n: 'Jump In X', tag: 'ABILITY', c: 1, f: 4, ab: 1 },
    aura2: { n: 'Aura +2', tag: 'ABILITY', c: 1, f: 4, ab: 1 },
    // Fase 5
    supercombo: { n: 'Super Combo', tag: 'PLAY 3X', c: 1, f: 5 },
    shine: { n: 'Shine', tag: 'FSZ + TURN', c: 1, f: 5 },
    absorb: { n: 'Absorb', tag: 'CHOOSE FROM MAINDECK', c: 1, f: 5 },
    del: { n: 'Delete', tag: 'CHOOSE WHAT YOU KEEP', c: 1, f: 5 },
    joker20: { n: 'Joker 20', tag: 'HEAT +20', c: 1, f: 5, heat: 20 },
    resetheat: { n: 'Reset Heat', tag: 'HEAT TO 0', c: 1, f: 5 },
    cloonp: { n: 'Clone+', tag: 'COPY · ANYWHERE', c: 1, f: 5 },
    flow: { n: 'Flow', tag: 'PASS HANDS', c: 1, f: 5 },
    healing: { n: 'Healing', tag: 'ABILITY', c: 1, f: 5, ab: 1 },
    reverse: { n: 'Reverse', tag: 'ABILITY', c: 1, f: 5, ab: 1 },
    mirror: { n: 'Mirror', tag: 'ABILITY', c: 1, f: 5, ab: 1 },
    excuse: { n: 'Excuse Me!', tag: 'ABILITY', c: 1, f: 5, ab: 1 },
    blood: { n: 'Blood', tag: 'TRAP CARD', c: 1, f: 5, trap: 1 },
    deathzone: { n: 'Deathzone', tag: 'TRAP CARD', c: 1, f: 5, trap: 1 },
    // Select Mode + Rare Cards (alleen met de optie «Select Mode-kaarten»)
    golem: { n: 'Golem', tag: 'HISTORY ERASER', c: 1, f: 5, sel: 1 },
    x2: { n: '2X', tag: 'HEAT ×2 · SNAPSHOT', c: 1, f: 5, sel: 1 },
    p25: { n: '25%', tag: 'GUESS MY SYMBOL', c: 1, f: 5, sel: 1 }, // Ricky 06-12 (v2): kies stil een symbool, een speler raadt
    glass: { n: 'Glass', tag: 'FREEZE SITUATION', c: 1, f: 5, sel: 1 },
    superboer: { n: 'Super Jack', tag: 'SYMBOL + ONCE MORE', c: 1, f: 5, sel: 1 },
    loop: { n: 'Loop', tag: 'TRAP CARD', c: 1, f: 5, sel: 1, trap: 1 },
    deadly: { n: 'Deadly Setup', tag: 'TRAP CARD · 1 ROUND', c: 1, f: 5, sel: 1, trap: 1 }, // Ricky 11-12
    heaven: { n: 'Heaven Realm', tag: 'TRAP CARD · HEAVEN STATE', c: 1, f: 5, sel: 1, trap: 1 }, // idee Ricky 06-12-2026
    poison: { n: 'Poison', tag: 'ABILITY', c: 1, f: 5, sel: 1, ab: 1 },
    star: { n: 'Star', tag: 'ABILITY', c: 1, f: 5, sel: 1, ab: 1 },
    shift2: { n: '2 Shift', tag: 'HEAT +2 · CHOOSE', c: 1, f: 5, heat: 2, sel: 1 } /* Ricky 05-12: alleen All-in + Select Mode */,
    opdestroy: { n: 'O.P Destroy', tag: 'DESTROYS ALL', c: 1, f: 5, allin: 1 },
    phoenix: { n: 'Phoenix', tag: 'ABILITY', c: 1, f: 5, sel: 1, ab: 1 },
    thiefeye: { n: 'Thief Eye', tag: 'ABILITY', c: 1, f: 5, sel: 1, ab: 1 },
    doubleedge: { n: 'Double Edge', tag: 'ABILITY', c: 1, f: 5, sel: 1, ab: 1 },
    sun: { n: 'Sun', tag: 'ABILITY', c: 1, f: 5, sel: 1, ab: 1 },
    moon: { n: 'Moon', tag: 'ABILITY', c: 1, f: 5, sel: 1, ab: 1 },
    water: { n: 'Water', tag: 'ABILITY · −50% HEAT', c: 1, f: 5, sel: 1, ab: 1 }, // Ricky 14-12: The Power of Reduction
    stopheatx: { n: 'Stop Heat X', tag: 'STOP HEAT · ANYWHERE', c: 1, f: 5, sel: 1 }, // Ricky 14-12: The Ultimate Heat Interruption — speciale Heatkaart
    abcancel: { n: 'Ability Cancel', tag: 'ABILITY · CANCEL', c: 1, f: 5, sel: 1, ab: 1 }, // Ricky 12-12: The Power to Disable an Ability
    royalq: { n: 'Royal Queen', tag: 'RARE · ON ANY Q', c: 1, f: 5, sel: 1, rare: 1 },
    royal10: { n: 'Royal 10', tag: 'RARE · ON ANY 10', c: 1, f: 5, sel: 1, rare: 1 }, // Ricky 14-12: broer van Royal Queen — de meeste Jump Ins vallen op Q en 10
    max8: { n: 'Max 8', tag: 'RARE · DOUBLE SKIP', c: 1, f: 5, sel: 1, rare: 1 }, // Ricky 14-12: The Double Skip Card — slaat 2 spelers over
    omni: { n: 'Omni', tag: 'RARE · ANY NORMAL CARD', c: 1, f: 5, rare: 1 } // Ricky 11-12: naar Heatabix Classics
    // Echo Strike verwijderd (Ricky 05-12-2026)
  };
  var RARE = ['royalq', 'royal10', 'omni'];
  var BASE = { cancelp: 'cancel', diefp: 'dief', cloonp: 'cloon' };
  function bk(k) { return BASE[k] || k; }
  function fase(k) { return SPEC[k].f || (SPEC[k].f2 ? 2 : 1); }
  var ONE = { op: 1, god: 1, devil: 1, angel: 1, demon: 1, human: 1, animal: 1 };
  var HEAT_F = ['joker30', 'joker40', 'joker50', 's20verz', 'icecold', 'snitch', 'supersnitch', 'animal', 'abyss', 'jshift', 'jas', 'stopheat', 'stopheatx', 'jverz', 'sniper', 'jshield', 'cancel', 'god', 'devil', 'op', 'j8as', 'j10', 's10shift', 's10verz', 's10shield', 's10as', 's10sniper', 'magneet', 'weerkaats', 'angel', 'demon', 'x2', 'echo', 'glass', 'shift2', 'cancelp', 'overheat', 'joker20', 'resetheat'];
  // effecten met een doelwit (voor Weerkaats en Onzichtbaar)
  var TARGETED = ['reset', 'snitch', 'onekaart', 'poort', 'switch', 'vortex', 'jshift', 's10shift', 'sniper', 's10sniper', 'devil', 'demon', 'supersnitch', 'freeze', 'blood'];
  var HEAT_TARGET = ['jshift', 's10shift', 'sniper', 's10sniper', 'demon'];
  var FUNC_R = ['A', '2', '7', '8', 'J', 'K', 'JK'];
  var REACT = ['cancel', 'dief', 'cloon', 'god', 'devil'];
  var SNIPER_INTO = ['stopheat', 'jverz', 'jshield', 's10verz', 's10shield', 'resetheat']; // Overheat tegen Sniper
  var SNIPER_OK = ['sniper', 's10sniper', 'overheat', 'stopheat', 'cancel', 'jverz', 'jshield', 'god', 'op', 'dief', 'cloon', 's10verz', 's10shield', 'angel', 'cancelp', 'diefp', 'resetheat'];
  var G = null, hooks = { render: function () {}, later: function (f, ms) { setTimeout(f, ms); }, log: function () {} };

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function isSp(c) { return c.r === 'SP'; }
  // O.P Absolute Law (en Overheat / Rare Cards): niet te stelen, cancelen, klonen, freezen of pakken
  function guarded(c) { return !!c && isSp(c) && (c.k === 'op' || c.k === 'overheat' || c.k === 'omni'); } // Royal Queen heeft geen speciale bescherming (Royal Queen-document)
  function isNormal(c) { return WIN_RANKS.indexOf(c.r) >= 0; }
  function isWin(c) { return isNormal(c) || (isSp(c) && (c.k === 'op' || c.k === 'royalq' || c.k === 'royal10' || c.k === 'omni')); }
  function isHeatBasic(c) { return c.r === '2' || c.r === 'JK'; }
  function heatValue(c) { return c.r === 'JK' ? 5 : c.r === '2' ? 2 : isSp(c) && SPEC[c.k].heat ? SPEC[c.k].heat : 0; }
  function name(c) { if (!c) return '—'; return isSp(c) ? SPEC[c.k].n : c.r === 'JK' ? 'Joker' : c.r === 'J' ? 'Boer' : c.virt && c.s === '★' ? (c.r === 'A' ? "Ace (zonder symbool)" : c.r) : c.r + c.s; }

  function buildDeck(level, maxF, sel, allin) {
    var d = [], id = 0;
    for (var k = 0; k < 8; k++) SUITS.forEach(function (s) { RANKS.forEach(function (r) { d.push({ s: s, r: r, id: id++ }); }); });
    for (var j = 0; j < 16; j++) d.push({ s: '★', r: 'JK', id: id++ });
    if (level > 0) Object.keys(SPEC).forEach(function (k) { if (SPEC[k].out) return; if (SPEC[k].allin ? !allin : SPEC[k].sel ? !(sel || allin) : fase(k) > maxF) return; var n = SPEC[k].c * (level === 2 ? (fase(k) > 1 ? 3 : 4) : 1); if (ONE[k]) n = level === 2 ? 2 : 1; for (var x = 0; x < n; x++) d.push({ s: '★', r: 'SP', k: k, id: id++ }); });
    return shuffle(d);
  }

  function newGame(opts) {
    var prev = G;
    var maxF = opts.fase != null ? opts.fase : (opts.fase2 ? 2 : 1); opts.maxF = maxF;
    var deck = buildDeck(opts.blitz ? 0 : opts.bixhunt ? 1 : (opts.fase1 || 0), maxF, opts.sel, opts.allin), decks = [[], [], [], [], [], [], []];
    if (opts.dim === 'noheat') deck = deck.filter(function (c) { return !(c.r === 'SP' && (SPEC[c.k].heat || ['stopheat', 'resetheat', 'magneet', 'overheat', 'echo', 'x2', 'jverz', 'jshield', 'net', 'muur', 'lucky', 'noheat', 'healing', 'sun', 'doubleedge', 'star'].indexOf(c.k) >= 0)); }); // No Heat Universe: Speciale Heatkaarten uit het deck
    if (!opts.hp) deck = deck.filter(function (c) { return !(c.r === 'SP' && SPEC[c.k] && SPEC[c.k].hpOnly); }); // HP+ alleen in HeatMode
    var hasSH = deck.some(function (c) { return c.r === 'SP' && SPEC[c.k] && SPEC[c.k].selhp; });
    if (!opts.sel && !opts.allin) deck = deck.filter(function (c) { return !(c.r === 'SP' && SPEC[c.k] && SPEC[c.k].selhp); });
    if (opts.hp && !opts.sel && !opts.allin && !opts.blitz && (opts.fase1 || 0) > 0) Object.keys(SPEC).forEach(function (k, j) { if (SPEC[k].selhp) deck.splice(Math.floor(Math.random() * (deck.length + 1)), 0, { s: '★', r: 'SP', k: k, id: 97000 + j }); }); // Joker 30/40/50 en 20 Verzekering ook in (Team) HeatMode
    var CU = opts.custom || null;
    if (CU) deck = deck.filter(function (c) { if (c.r !== 'SP') return true; var s0 = SPEC[c.k] || {}; if (CU.noAb && s0.ab) return false; if (CU.noTrap && s0.trap) return false; if (CU.noRare && s0.rare) return false; if (CU.noHeatSp && s0.heat) return false; if (CU.off && CU.off.indexOf(c.k) >= 0) return false; return true; });
    if (opts.structure) { var gn = deck.filter(function (c) { return c.k === 'golem'; }).length; for (var gx = gn; gx < 2; gx++) deck.push({ s: '★', r: 'SP', k: 'golem', id: 97000 + gx }); shuffle(deck); } // Structure Mode: 2 Golems in het spel (voorstel)
    if (opts.pack80) { // 🎁 Starter Pack-mode (Ricky 28-12): de 80 kaarten van het Starter Pack — 44 normaal, 24 functie, 4 Jokers, 8 speciale kaarten
      var sp80 = [], id80 = 98000;
      SUITS.forEach(function (s) { ['3', '4', '5', '6', '9', '10', 'Q'].forEach(function (r) { sp80.push({ s: s, r: r, id: id80++ }); }); ['3', '4', '5', '6'].forEach(function (r) { sp80.push({ s: s, r: r, id: id80++ }); }); ['A', '2', '7', '8', 'J', 'K'].forEach(function (r) { sp80.push({ s: s, r: r, id: id80++ }); }); });
      for (var jk = 0; jk < 4; jk++) sp80.push({ s: '★', r: 'JK', id: id80++ });
      ['stopheat', 'reset', 'dief', 'cancel', 'cloon', 'abyss', 'jshift', 'onekaart'].forEach(function (k) { sp80.push({ s: '★', r: 'SP', k: k, id: id80++ }); });
      deck = shuffle(sp80);
    }
    if (opts.bixhunt) deck = shuffle(deck.filter(function (c) { return c.r === 'SP' || (c.r === 'JK' ? c.id < 420 : c.id < 104); })); // Bix Hunt: 2 kaartsets + alle specials (voorstel)
    deck.forEach(function (c, i) { decks[i % 7].push(c); });
    var players = opts.names.map(function (n, i) {
      return { name: n, bot: opts.humans ? opts.humans.indexOf(i) < 0 : (i > 0 || !!opts.allBots), hand: [], ab: [], knocked: false, score: prev && prev.players[i] ? prev.players[i].score : 0, last: '' };
    });
    G = {
      opts: opts, players: players, decks: decks, pile: [], top: null, suit: null, free: true, heat: 0, lock: false, dir: 1, cur: 0,
      phase: 'normal', drew: false, drawn: null, graaf: 0, startHand: 7, round: 1, prevActor: null, winner: null, result: null,
      jump: null, react: null, seq: 0, log: [], insured: {}, shield: {}, sniper: false, lh: null, symSuit: null, symPlayed: 0, reveal: null, total: deck.length,
      vortex: {}, hack: null, revLast: {}, mustHeat: null, heatNo: 0, heatCards: [], netLast: {}, awoken: {}, blitzBy: null, heatQ: [], shufBonus: 0, lhHidden: 0, extraFor: null, peek: null, multi: null, blood: null, noWinFor: null, shineBy: null, skipLast: {}
    };
    if (opts.risingFlame) G.flame = prev && prev.flame && prev.flame.length === players.length && !opts.flameReset ? prev.flame.slice() : players.map(function () { return 1; });
    var HS = opts.zeroStart ? 0 : CU && CU.hand ? Math.max(3, Math.min(12, +CU.hand)) : opts.structure ? 8 : 7; G.startHand = HS;
    players.forEach(function (p) { for (var k = 0; k < HS; k++) p.hand.push(decks[k % 7].pop()); });
    if (opts.survival) players.forEach(function (p) { for (var k = 0; k < 3; k++) { var sx = decks[(k + 3) % 7].pop(); if (sx) p.hand.push(sx); } }); // Survival Mode: 10 startkaarten (voorstel)
    if (opts.hp) { G.hp = players.map(function () { return +opts.hp; }); G.hpLast = players.map(function (p) { return p.hand.length; }); G.revUsed = {}; }
    if (opts.give && SPEC[opts.give]) { // testmodus: deze kaart zit in jouw startkaarten
      var gc = null; decks.forEach(function (d) { if (!gc) { var ix = d.findIndex(function (x) { return x.k === opts.give; }); if (ix >= 0) gc = d.splice(ix, 1)[0]; } });
      if (!gc) { gc = { s: '★', r: 'SP', k: opts.give, id: 90000 + Math.floor(Math.random() * 9000) }; G.total++; }
      var back = players[0].hand.pop(); decks[0].unshift(back); players[0].hand.push(gc);
    }
    G.cur = opts.starter != null ? opts.starter : Math.floor(Math.random() * players.length);
    G.t0 = Date.now(); G.turns = 0;
    if (opts.bingo) return bingoStart();
    if (opts.bixhunt) return bixStart();
    if (CU) say('🛠 CUSTOM MODE — ' + customTxt(CU) + '.');
    if (opts.structure) { G.golemSt = 'dormant'; say('🗿 STRUCTURE MODE — 2 Golems in het spel, 8 startkaarten. Golem is DORMANT tot er een maindeck leeg is; daarna ACTIVE. Golem spelen = STRUCTURAL RESET: de Burn Zone plus alle maindecks worden opnieuw gelijk verdeeld.'); }
    if (opts.opMode) players.forEach(function (p, i) { p.hand.push({ s: '★', r: 'SP', k: 'op', id: 95000 + i }); G.total++; }); // O.P Mode: iedereen begint met een O.P
    if (opts.heatacino && players.length >= 3) { // 🎰 HeataCino (Casino Mode, Ricky 25-12): altijd 2 Dealers die tegen de tafel spelen (de laatste twee stoelen)
      var HC = opts.heatacino, nD = players.length >= 4 ? 2 : 1; G.dealers = [];
      for (var di = players.length - nD; di < players.length; di++) { G.dealers.push(di); players[di].dealer = true; if (players[di].name.indexOf('🎩') < 0) players[di].name = '🎩 ' + players[di].name; }
      if (HC.variant !== 2 && !HC.bonus) { // Ricky 28-12: Dealer 1 begint met O.P + 6 random kaarten, Dealer 2 met 7 random kaarten
        var d1 = players[G.dealers[0]], opc = null; for (var dq = 0; dq < 7 && !opc; dq++) { var dd2 = decks[dq], oi = dd2.findIndex(function (x) { return x.r === 'SP' && x.k === 'op'; }); if (oi >= 0) opc = dd2.splice(oi, 1)[0]; }
        if (!opc) { opc = { s: '★', r: 'SP', k: 'op', id: 97900 }; G.total++; } else G.total += 0;
        var bk = d1.hand.findIndex(function (x) { return x.r !== 'SP'; }); if (bk < 0) bk = 0; var old = d1.hand.splice(bk, 1, opc)[0]; if (old && opc.id !== 97900) decks[0].unshift(old); else if (old) { decks[0].unshift(old); }
      }
      say('🎰 HEATACINO — ' + G.dealers.map(function (di) { return players[di].name; }).join(' en ') + (G.dealers.length > 1 ? ' zijn de Dealers' : ' is de Dealer') + (HC.bonus ? ' · ⭐ BONUSRONDE: de Dealers beginnen zonder startkaart.' : HC.variant === 2 ? ' · Iedereen begint met 7 random kaarten.' : ' · ' + players[G.dealers[0]].name + ' begint met O.P + 6 kaarten, ' + (G.dealers[1] != null ? players[G.dealers[1]].name + ' met 7 random kaarten.' : '') ) + ' Win vóór een Dealer!');
    }
    if (opts.specialMode) { // Special Mode (Toernooi Mode #7): iedereen begint met precies 1 speciale/ability kaart uit de maindecks — geen O.P, geen dubbele
      var usedK = {}; players.forEach(function (p) {
        var pool = []; decks.forEach(function (d, di) { d.forEach(function (x, xi) { if (x.r === 'SP' && x.k !== 'op' && !usedK[x.k] && SPEC[x.k] && !SPEC[x.k].trap) pool.push([di, xi]); }); });
        if (!pool.length) return; var pk = pool[Math.floor(Math.random() * pool.length)], sc = decks[pk[0]].splice(pk[1], 1)[0]; usedK[sc.k] = 1;
        decks[pk[0]].unshift(p.hand.pop()); p.hand.push(sc);
      });
      say('🎴 SPECIAL MODE — iedereen begint met 1 speciale kaart. Jij weet de jouwe, niet die van de rest.');
    }
    if (opts.handicap && opts.hcFor != null && players[opts.hcFor]) { // Handicap Systeem (alleen casual): voordeel op basis van rankverschil
      var hl = +opts.handicap, hf = opts.hcFor, hp0 = players[hf], giveSH = function () { var sh = null; decks.forEach(function (d) { if (!sh) { var ix = d.findIndex(function (x) { return x.k === 'stopheat'; }); if (ix >= 0) sh = d.splice(ix, 1)[0]; } }); if (!sh) { sh = { s: '★', r: 'SP', k: 'stopheat', id: 96500 + hf }; G.total++; } decks[0].unshift(hp0.hand.pop()); hp0.hand.push(sh); };
      G.fix = {};
      if (hl === 1) { decks[0].unshift(hp0.hand.pop()); say('♿ HANDICAP (1 rank verschil) — ' + hp0.name + ' start met 6 kaarten.'); }
      if (hl === 2) { G.fix[hf] = 1; say('♿ HANDICAP (2 ranks) — ' + hp0.name + ' mag 1x een fout herstellen zonder straf.'); }
      if (hl === 3) { giveSH(); say('♿ HANDICAP (3 ranks) — ' + hp0.name + ' krijgt een gratis Stop Heat bij de start.'); }
      if (hl >= 4) { giveSH(); G.fix[hf] = 1; players.forEach(function (q, i) { if (i !== hf) { var xc = decks[i % 7].pop(); if (xc) q.hand.push(xc); } }); say('♿ HANDICAP (4+ ranks) — ' + hp0.name + ': gratis Stop Heat + 1 foutherstel; de anderen starten met 8 kaarten.'); }
    }
    if (opts.startDir) G.dir = opts.startDir; // slipper van het vorige potje speelt als laatste
    if (opts.dim === 'reverse') G.dir = -1; // Reverse Universe: rotatie omgekeerd
    if (opts.teams && !opts.teamMode && G.players.length >= 4) { G.nTeams = Math.max(2, Math.floor(G.players.length / 2)); say('👥 TEAM HEATMODE — ' + G.nTeams + ' teams van 2' + (G.players.length % 2 ? ' (1 team van 3)' : '') + ': ' + Array.apply(null, Array(G.nTeams)).map(function (_, t) { return G.players.filter(function (q, i) { return i % G.nTeams === t; }).map(function (q) { return q.name; }).join(' + '); }).join(' · ') + '.'); } // Ricky 06-12: Team Heatmode altijd in teams van 2
    if (opts.teamMode && G.players.length >= 4) { // Team Mode: teams van 2 of 4 spelers, om en om (teamgenoten nooit naast elkaar), per team een Captain en Co-Captain
      var tsz = opts.teamSize === 4 ? 4 : 2; G.nTeams = Math.max(2, Math.floor(G.players.length / tsz)); if (G.nTeams * 2 > G.players.length) G.nTeams = 2;
      var tsz0 = []; for (var tq = 0; tq < G.nTeams; tq++) tsz0.push(G.players.filter(function (q, i) { return i % G.nTeams === tq; }).length);
      G.oddTeams = Math.max.apply(null, tsz0) !== Math.min.apply(null, tsz0);
      if (G.oddTeams) { var big = Math.max.apply(null, tsz0); G.players.forEach(function (q, i) { if (tsz0[i % G.nTeams] < big && q.hand.length > 1) G.decks[i % 7].unshift(q.hand.pop()); }); say('⚖ ONEVEN TEAMS (' + tsz0.join(' / ') + ') — Underdog-bonus (voorstel): spelers in een kleiner team starten met 1 kaart minder.'); }
      G.capt = []; G.cocapt = []; G.teamPts = []; for (var tz = 0; tz < G.nTeams; tz++) { G.capt.push(null); G.cocapt.push(null); G.teamPts.push(0); }
      say('👥 TEAM MODE — ' + G.nTeams + ' teams van ' + (G.players.length / G.nTeams === Math.floor(G.players.length / G.nTeams) ? G.players.length / G.nTeams : '±' + Math.round(G.players.length / G.nTeams)) + ' spelers: ' + G.capt.map(function (x, t) { return TEAMICON[t] + ' ' + G.players.filter(function (q, i) { return i % G.nTeams === t; }).map(function (q) { return q.name; }).join(' + '); }).join(' · ') + '.');
      G.capt.slice().forEach(function (x0, t) { var m = G.players.map(function (q, i) { return i; }).filter(function (i) { return teamOf(i) === t; }); m.sort(function () { return Math.random() - 0.5; }); var N0 = G.players.length, adj = function (a, b) { return (a + 1) % N0 === b || (b + 1) % N0 === a; }; if (m.length > 2 && adj(m[0], m[1])) { var sw = m.findIndex(function (x, k) { return k > 1 && !adj(m[0], x); }); if (sw > 1) { var tmp = m[1]; m[1] = m[sw]; m[sw] = tmp; } } G.capt[t] = m[0]; G.cocapt[t] = m.length > 1 ? m[1] : null; }) // Captain en Co-Captain zitten nooit naast elkaar;
    } G.maxF = maxF;
    if (!opts.zeroStart) say(players[G.cur].name + (opts.starter != null ? ' begint als winnaar van het vorige potje.' : ' begint (Swashi).') + ' Er ligt nog geen kaart: alles mag.');
    G.votes = {}; players.forEach(function (p, i) { if (p.bot && Math.random() < 0.7) { var o = players.map(function (x, j) { return j; }).filter(function (j) { return j !== i; }); G.votes[i] = o[Math.floor(Math.random() * o.length)]; } }); // Crowd Vote: bots stemmen ook
    G.scOpen = !opts.blitz && !opts.hp && !opts.zeroStart; // Zero Start: geen S-R-H (je hebt nog geen hand)
    if (G.scOpen && players[G.cur].bot) { // bot-startkeuze
      var bh = players[G.cur].hand, good = bh.filter(function (c) { return c.r === 'SP' || c.r === 'JK' || c.r === 'A' || c.r === '2'; }).length;
      if (good === 0 && Math.random() < 0.6) startChoice(G.cur, 'reset'); else G.scOpen = false;
    }
    if (opts.zeroStart && !opts.bingo && !opts.bixhunt) { // 0️⃣ ZERO START (Ricky 12-12, MOD-008): iedereen begint met 0 kaarten · speler 1 pakt 1 kaart, speelt die verplicht en pakt er nog 1 · in spelersronde 1 kan niemand winnen
      G.cur = 0; G.zs1 = true; var zA = drawOne(randomDeck()), zB = drawOne(randomDeck()); if (zA) players[0].hand.push(zA); if (zB) players[0].hand.push(zB); G.zsForce = zA ? zA.id : null;
      say('0️⃣ ZERO START — iedereen begint met 0 kaarten. ' + players[0].name + ' heeft de openingsbeurt: 1 kaart pakken en verplicht spelen, daarna nog 1 kaart pakken. In spelersronde 1 kan niemand winnen.');
    }
    // 🌀 FLOWSTATE (Ricky 26-12): de mascottekaart — 1 per tafel, buiten het deck. De startspeler krijgt hem; na elk potje gaat hij naar de winnaar, die het volgende potje begint.
    G.flow = G.cur; say('🌀 ' + players[G.cur].name + ' heeft de FlowState-kaart' + (opts.starter != null ? ' (gewonnen vorig potje).' : '.'));
    if (tswapStart()) return G; // Team Mode: eerst kaarten wisselen met je teamgenoot
    beginTurn();
    return G;
  }

  function say(t) { G.log.unshift(t); if (G.log.length > 60) G.log.pop(); hooks.log(t); }
  function P(i) { return G.players[i]; }
  // Ricky 14-12 — Joker Shift & Tien Shift: direct naar links of rechts = gewone Joker/10, geen Heatloop (er moet minimaal 1 speler tussen zitten)
  // Legend (Ricky 14-12): stuur een Shift liever direct naar je buurman als die (bijna) even goed is — dan kan niemand een Heatloop terug naar jou maken
  function legendShift(pi, t) { if (lvl() !== 'legend' || t == null || nbShift(pi, t)) return t;
    var nb = [nbr(pi, 1, 1), nbr(pi, 1, -1)].filter(function (x) { return x !== pi && !isOut(x) && !invis(x) && foeOf(pi, x) && P(x).hand.length !== 1 || x === t; });
    var tn = P(t).hand.length, best = nb.filter(function (x) { return P(x).hand.length <= tn + 1; }).sort(function (x, y) { return P(x).hand.length - P(y).hand.length; })[0];
    return tn === 1 || best == null ? t : best; }
  function nbShift(from, to) { var side = function (d) { for (var k = 1; k < G.players.length; k++) { var j = nextIdx(from, k, d); if (!isOut(j)) return j; } return from; }; return to === side(1) || to === side(-1); }
  // Spelersronde (Ricky 15-12): een volledige ronde = de speler die de rotatie begon komt terug, met dezelfde rotatie, zonder dat iemand over hem heen is gegaan.
  // Jump In kan de ronde versnellen (S1 ♦3 · S2 ♦3 · S8 Jump In → S1 = 1 ronde). Over de starter heen (Jump In, 8) = gebroken rotatie: opnieuw tellen zodra de starter weer aan de beurt is.
  // Aas: de ronde loopt terug; komt de starter zo terug = halve rotatie (telt niet). Een nieuwe Aas kan de ronde weer verder opbouwen.
  function rtNew(s) { return { s: s, d0: G.dir, sum: 0, pos: s, broke: false, rounds: 0 }; }
  function rtStep(T, b) {
    if (!T || b == null || b === T.pos) return null; var n = G.players.length, sOut = isOut(T.s); // starter zelf uit (Vortex): over zijn plek heen gaan telt als zijn terugkeer
    if (T.broke) { T.pos = b; if (b === T.s || sOut) { T.broke = false; T.d0 = G.dir; T.sum = b === T.s ? 0 : ((((b - T.s) * G.dir) % n) + n) % n; return 'restart'; } return null; }
    var f = (((b - T.pos) * G.dir) % n + n) % n, d = G.dir === T.d0 ? f : -f, a = T.sum, z = a + d, lo = Math.min(a, z), hi = Math.max(a, z); T.pos = b;
    for (var m = Math.floor(lo / n) + 1; m * n < hi; m++) { if (sOut) { T.rounds++; T.sum = z - m * n * (z > a ? 1 : -1); T.d0 = G.dir; if (T.sum < 0 || T.sum >= n) T.sum = ((T.sum % n) + n) % n; return 'round'; } T.broke = true; T.sum = 0; return 'broke'; }
    if (z % n === 0) { T.sum = 0; T.d0 = G.dir; if (z === 0) return 'half'; T.rounds++; return 'round'; }
    T.sum = z; return null;
  }
  function rtAll(b) { // na elke verplaatsing van de beurt (ook Jump In)
    if (!G) return;
    if (!G.prTrk) G.prTrk = rtNew(b); else { if (isPlaced(G.prTrk.s)) G.prTrk.s = b; rtStep(G.prTrk, b); G.prRounds = G.prTrk.rounds; } // tafelteller: volledige spelersrondes vanaf de eerste speler
    if (G.hack && G.hack.trk && isPlaced(G.hack.by)) { say('💻 ' + P(G.hack.by).name + ' is uit het spel — het Hacker-commando vervalt.'); G.hack = null; }
    if (G.hack && G.hack.trk) { var r = rtStep(G.hack.trk, b), hn = P(G.hack.by).name;
      if (r === 'round') { if (G.hack.trk.rounds >= 2) { say('💻 2 volledige spelersrondes voorbij — Hacker-commando vervalt.'); G.hack = null; } else say('💻 Hacker-commando: spelersronde 1 van 2 voorbij.'); }
      else if (r === 'broke') say('💻 Gebroken rotatie — er is over ' + hn + ' heen gespeeld: deze ronde telt niet. Hacker telt opnieuw zodra ' + hn + ' weer aan de beurt is.');
      else if (r === 'half') say('💻 Halve rotatie (Aas) — ' + hn + ' is terug, maar de rotatie is veranderd: telt niet als spelersronde.'); }
    (G.vxR || []).slice().forEach(function (V) { var r = isPlaced(V.by) ? 'gone' : rtStep(V.trk, b), vn = P(V.by).name;
      if (r === 'gone') { G.vxR.splice(G.vxR.indexOf(V), 1); V.t.forEach(function (x) { if (G.vortex[x] > 0) { delete G.vortex[x]; say('🌀 ' + vn + ' is uit het spel — ' + P(x).name + ' is terug uit de Vortex.'); } }); return; }
      if (r === 'round') { if (V.trk.rounds >= 2) { G.vxR.splice(G.vxR.indexOf(V), 1); var back = V.t.filter(function (x) { return G.vortex[x] > 0; }); back.forEach(function (x) { delete G.vortex[x]; }); if (back.length) say('🌀 2 volledige spelersrondes voorbij — ' + back.map(function (x) { return P(x).name; }).join(' en ') + ' ' + (back.length > 1 ? 'zijn' : 'is') + ' terug uit de Vortex.'); } else say('🌀 Vortex (' + vn + '): spelersronde 1 van 2 voorbij.'); }
      else if (r === 'broke') say('🌀 Gebroken rotatie — er is over ' + vn + ' heen gespeeld: de Vortex telt opnieuw zodra ' + vn + ' weer aan de beurt is.');
      else if (r === 'half') say('🌀 Halve rotatie (Aas) — telt niet als spelersronde voor de Vortex.'); });
  }
  // Heat-levels (Ricky 15-12): 0 rust · 2 klein · 5 middel · 10 middelgroot · 15 groot · 20 Lvl. 0 · 30+ Collapse Zone. Namen = voorstel.
  var HEAT_LV = [[30, '', ''], [20, 'Meltdown Heat', 'de rand van de Critical Heat Zone'], [15, 'Inferno Heat', 'grote Heat'], [10, 'Blaze Heat', 'middelgrote Heat'], [5, 'Flame Heat', 'middel Heat'], [1, 'Spark Heat', 'kleine Heat'], [0, 'Rust', 'geen Heat']];
  function heatLv(h) { h = h || 0; if (h >= 80) return { n: czName(czLevel(h)), d: 'Collapse Zone Lvl. ' + czLevel(h), lv: 'cz' }; if (h >= 30) return { n: 'Critical Heat', d: 'Critical Heat Zone (30–79) — de Collapse Zone begint bij 80', lv: 30 }; /* Ricky 18-12 (Bible Bix): Collapse Zone vanaf 80+ */ for (var i = 1; i < HEAT_LV.length; i++) if (h >= HEAT_LV[i][0]) return { n: HEAT_LV[i][1], d: HEAT_LV[i][2], lv: HEAT_LV[i][0] }; return { n: 'Rust', d: 'geen Heat', lv: 0 }; }
  function slowW(ms) { var sp = (G && G.opts.speed) || 1100; return sp >= 2700 ? Math.round(ms * Math.min(2.5, sp / 1800)) : ms; } // Ricky 15-12: trage levels voor nieuwe spelers — ook meer tijd om te reageren
  function nbr(i, st, dir) { var n = G.players.length, x = i; for (var k = 0; k < n; k++) { x = nextIdx(x, st < 0 ? -1 : 1, dir); if (x === i || !isOut(x)) return x; } return x; } // Ricky 15-12: buren slaan spelers in de Vortex (en wie uit is) over — door Vortex krijg je een nieuwe tegenstander links/rechts
  function nextIdx(i, steps, dir) { var n = G.players.length; return (((i + (dir || G.dir) * (steps == null ? 1 : steps)) % n) + n) % n; }

  function drawOne(deckIdx) {
    var d = G.decks[deckIdx];
    if (!d || !d.length) {
      deckIdx = G.decks.findIndex(function (x) { return x.length; });
      if (deckIdx < 0) { reshuffle(); deckIdx = G.decks.findIndex(function (x) { return x.length; }); if (deckIdx < 0) return null; }
      d = G.decks[deckIdx];
    }
    return d.pop();
  }
  function reshuffle() {
    var keep = G.pile.pop(), rest = G.pile.filter(function (c) { return !c.virt; });
    // Ricky 18-12: de nieuwe kaartronde begint met de laatst gespeelde kaart — alleen als die symbool- en cijfergebonden is (geen Joker, speciale of virtuele kaart); anders begint het speeldeck leeg (Free State Zone)
    if (keep && G.phase !== 'heat' && (keep.virt || keep.r === 'SP' || keep.r === 'JK' || SUITS.indexOf(keep.s) < 0)) { if (!keep.virt) rest.push(keep); keep = null; G.free = true; G.top = null; }
    var hadAb = false; G.players.forEach(function (q) { var keepAb = q.ab.filter(function (x) { return x.k === 'opab'; }); var go = q.ab.filter(function (x) { return x.k !== 'opab'; }); if (go.length) hadAb = true; rest = rest.concat(go); q.ab = keepAb; });
    if (G.blood) { say('Blood eindigt (nieuwe Kaartenronde).'); if (G.bloodCard) rest.push(G.bloodCard); G.bloodCard = null; G.blood = null; }
    shuffle(rest);
    G.pile = keep ? [keep] : [];
    rest.forEach(function (c, i) { G.decks[i % 7].push(c); });
    G.round++; G.hot = {};
    say('Alle maindecks zijn op — speeldeck geschud: Kaartenronde ' + G.round + ' (+' + (G.round - 1) + ' bonuspunt).' + (hadAb ? ' Alle abilities zijn verdwenen.' : '') + (keep ? ' Het speelveld begint met ' + name(keep) + '.' : ' Het speeldeck begint leeg (Free State Zone).'));
  }
  function randomDeck() { var ok = []; G.decks.forEach(function (d, i) { if (d.length) ok.push(i); }); return ok.length ? ok[Math.floor(Math.random() * ok.length)] : 0; }
  function hpSync() {
    if (!G || !G.hp) return;
    // Elke kaart die je pakt kost HP (Heat, overtredingen, graven…), altijd minimaal 2 — alleen Muur kan 1 HP geven (Heat ≤ 20 verloren → 1 kaart). Ricky 15-12
    var mu1 = G.hpMuur || {}; G.players.forEach(function (q, i) { var d = q.hand.length - G.hpLast[i]; if (d > 0) G.hp[i] -= mu1[i] && d === 1 ? 1 : Math.max(2, d); G.hpLast[i] = q.hand.length; }); G.hpMuur = {};
  }
  var TEAMICON = ['🟠', '🔵', '🟢', '🟣', '🔴', '🟡', '🟤', '⚪', '⚫', '🌸', '💎', '🍀'];
  var TEAMCOL = ['#ff9a3c', '#4fa3ff', '#3ddc84', '#b47cff', '#ff4d4d', '#ffe14d', '#b5713c', '#f2f2f2', '#8a8f98', '#ff7eb6', '#00e5ff', '#b6ff3d'];
  function teamOf(i) { return i % ((G && G.nTeams) || 2); }
  function hpCheck() {
    if (!G.hp || G.winner != null) return false;
    hpSync();
    // Ricky 18-12 (Bible Bix): eerst Last Resort van de speler zelf, daarna pas Team Revive
    if (G.opts.lastResort) G.players.forEach(function (q, i) { // 🔥 LAST RESORT (Ricky 15-12, HeatMode+ en Team HeatMode+): 1x terug van 0 HP → 20 HP en 7 nieuwe kaarten
      G.lrUsed = G.lrUsed || {}; if (G.hp[i] > 0 || G.lrUsed[i]) return; G.lrUsed[i] = true;
      q.hand.forEach(function (c) { G.decks[randomDeck()].unshift(c); }); q.hand = []; for (var k = 0; k < 7; k++) { var d = drawOne(randomDeck()); if (d) q.hand.push(d); }
      q.knocked = false; G.hp[i] = 20; G.hpLast[i] = q.hand.length; rtAdd(i, 'lastresort');
      say('🔥 LAST RESORT — ' + q.name + ' is op 0 HP, maar gebruikt Last Resort: terug met 20 HP en 7 nieuwe kaarten! (1x per game)');
    });
    if (G.opts.teams) G.players.forEach(function (q, i) {
      if (G.hp[i] > 0 || G.revUsed[teamOf(i)]) return;
      var mate = G.players.map(function (x, j) { return j; }).filter(function (j) { return j !== i && teamOf(j) === teamOf(i) && G.hp[j] >= 30; }) /* Heat Revival: levende teamgenoot minimaal 30 HP */.sort(function (x, y) { return G.hp[y] - G.hp[x]; })[0];
      if (mate == null) return;
      var gv = Math.floor(G.hp[mate] / 2); G.hp[mate] -= gv; G.hp[i] = gv; G.revUsed[teamOf(i)] = true;
      say('💞 TEAM REVIVE — ' + P(mate).name + ' geeft de helft van zijn HP (' + gv + ') aan ' + q.name + '. (1x per team per game)');
    });
    var down = G.hp.some(function (h) { return h <= 0; }), over = G.hp.findIndex(function (h) { return h >= 200; });
    if (!down && over < 0) return false;
    var score = function (i) { return G.opts.teams ? G.hp.reduce(function (s, h, j) { return s + (teamOf(j) === teamOf(i) ? h : 0); }, 0) : G.hp[i]; };
    var best = over >= 0 ? over : G.players.map(function (x, i) { return i; }).sort(function (x, y) { return score(y) - score(x) || G.hp[y] - G.hp[x]; })[0];
    if (over < 0 && G.players.some(function (x, i) { return (G.opts.teams ? teamOf(i) !== teamOf(best) : i !== best) && score(i) === score(best); })) { if (!G.hpTieSaid) { say('⚖ Gelijkspel bestaat niet — het spel gaat door tot er een duidelijke winnaar is.'); G.hpTieSaid = true; } return false; }
    G.winner = best;
    var kind = over >= 0 ? '🔥 HEAT OVERFLOW (200+ HP)' : (G.opts.teams ? 'Team Heatmode — team ' + (teamOf(best) + 1) + ' heeft de meeste HP (' + score(best) + ')' : 'Heatmode — meeste HP');
    var places = G.players.map(function (q, i) { return { i: i, n: G.hp[i] }; }).sort(function (a, b) { return b.n - a.n; });
    places.forEach(function (x, k) { x.place = k > 0 && places[k - 1].n === x.n ? places[k - 1].place : k + 1; });
    G.result = { pts: G.hp[best], kind: kind, slip: null, round: G.round, places: places, ms: Date.now() - G.t0, turns: G.turns, hp: true };
    say('🏆 ' + P(best).name + (G.opts.teams ? ' (team ' + (teamOf(best) + 1) + ')' : '') + ' WINT — ' + kind + '.');
    hooks.render(); return true;
  }
  function give(pi, n, why) {
    if (why && G && G.lhStreak && /verkeerd|te laat|false finish|fout|incorrect|overtreding|vergeten/i.test(why)) G.lhStreak[pi] = 0;
    if (why && G && /verkeerd|te laat|false finish|fout|incorrect|overtreding|vergeten|placement|actieregel|snitch|expose/i.test(why) && !/25%/.test(why)) { rtAdd(pi, 'pen'); hs(pi, 'pen'); hs(pi, 'penK', n); if (/klop/i.test(why)) hs(pi, 'klopFout'); if (/jump/i.test(why)) hs(pi, 'jumpBad'); if (/false finish/i.test(why)) hs(pi, 'ffail'); }
    var p = P(pi); if (why && n === 2 && G.opts.legend) { n = 3; why += ' — Legend Mode: +3'; }
    if (why && n === 2 && G.opts.beginner && !p.bot) { n = 1; why += ' — Beginner Mode: +1'; }
    if (why && G.fix && G.fix[pi] > 0) { G.fix[pi]--; say('🩹 FOUTHERSTEL (handicap) — ' + p.name + ' herstelt zijn fout (' + why + ') zonder straf.'); return; }
    for (var k = 0; k < n; k++) { var c = drawOne(randomDeck()); if (c) p.hand.push(c); }
    if (p.hand.length > 1) p.knocked = false;
    if (why) say(p.name + ' pakt ' + n + ' kaart' + (n === 1 ? '' : 'en') + ' — ' + why + '.');
  }
  function hasAb(i, k) { if (G.dz || G.loop) return false; return P(i).ab.some(function (c) { return c.k === k || c.as === k; }); }
  function abCard(i, k) { if (G.dz || G.loop) return null; return P(i).ab.find(function (c) { return c.k === k || c.as === k; }); }
  // Excuse Me!: een charge vangt een persoonlijke fout op (strafkaarten vervallen)
  function excused(pi, why) {
    var e = abCard(pi, 'excuse'); if (!e || G.heat > 0) return false;
    e.ch = (e.ch == null ? 3 : e.ch) - 1;
    say('🙏 ' + P(pi).name + ': «Excuse Me!» — ' + why + ', strafkaarten vervallen (nog ' + e.ch + ' charge' + (e.ch === 1 ? '' : 's') + ').');
    if (e.ch <= 0) { P(pi).ab.splice(P(pi).ab.indexOf(e), 1); G.pile.splice(Math.max(0, G.pile.length - 1), 0, e); }
    return true;
  }
  function penalty(pi, n, why) { if (excused(pi, why)) return; give(pi, n, why); }
  function invis(i) { return hasAb(i, 'onzicht'); }
  function isOut(i) { return (G.vortex[i] || 0) > 0 || !!(G.placed && G.placed[i] != null) || !!(G.casPlace && G.casPlace[i] != null) || !!(G.coOut && G.coOut[i]); }
  function isPlaced(i) { return !!(G.placed && G.placed[i] != null) || !!(G.coOut && G.coOut[i]); } // Ricky 14-12: een Co-Captain die gewonnen heeft is uit het spel tot zijn Captain wint
  // Shield Setup / Shield Break (Ricky 11-12): de buren links én rechts van een beschermde speler gooien allebei Ace → de Shield breekt
  function shieldAce(pi) {
    if (!G.shield || G.players.length < 3) return;
    Object.keys(G.shield).forEach(function (k0) { var sp = +k0; if (!G.shield[sp] || sp === pi) return; var L = nbr(sp, 1, -1), Rr = nbr(sp, 1, 1); if (pi !== L && pi !== Rr) return;
      G.shAce = G.shAce || {}; var m = G.shAce[sp] = G.shAce[sp] || {}; m[pi === L ? 'l' : 'r'] = 1;
      if (m.l && m.r) { delete G.shield[sp]; delete G.shAce[sp]; say('🛡💥 SHIELD BREAK — links en rechts van ' + P(sp).name + ' zijn Ace gegooid: zijn Shield is gebroken.'); }
      else say('🛡 SHIELD SETUP — ' + P(pi).name + ' gooit de eerste A naast ' + P(sp).name + '. Nog één A van de andere buur en de Shield breekt.'); });
  }
  // Last Card Defense System (Tactiekboek): benoem de verdediging tegen een speler met 1 kaart
  function lcdTag(pi, c, was) {
    if (was === 'heat' || !G || G.players.length < 3 || c.virt) return; var nx = nextIdx(pi); if (nx === pi || isOut(nx) || P(nx).hand.length !== 1) return;
    var t = c.r === 'JK' || c.r === '2' ? 'Heat Defense (Joker / 2)' : c.r === '8' ? 'Skip Defense (8)' : c.r === 'A' ? 'Reverse Defense (A) — let op wie nu de volgende is' : c.r === 'J' ? 'Boer Setup Play (last resort, 25%)' : isSp(c) ? 'Special Defense (' + SPEC[c.k].n + ')' : null;
    if (t) say('🛡 LAST CARD DEFENSE — ' + P(pi).name + ': ' + t + ' tegen ' + P(nx).name + ' (1 kaart).');
  }
  // Heat Intelligence — The Art of Knowing When to Attack (Ricky 11-12): + = goed moment om Heat te starten, − = niet doen
  function heatTiming(pi) {
    var me = P(pi).hand.length, L = nbr(pi, 1, -1), Rr = nbr(pi, 1, 1), nx = P(nextIdx(pi)).hand.length, ln = P(L).hand.length, rn = P(Rr).hand.length, s = 0;
    var oth = G.players.map(function (q, i) { return i; }).filter(function (i) { return i !== pi && !isOut(i) && !isPlaced(i); });
    var h = P(pi).hand, heatN = h.filter(function (x) { return isHeatBasic(x) || (isSp(x) && SPEC[x.k].heat); }).length, ints = h.filter(function (x) { return isSp(x) && ['cancel', 'cancelp', 'dief', 'diefp', 'cloon', 'cloonp'].indexOf(x.k) >= 0; }).length;
    if (nx >= 1 && nx <= 3) s += 20;                          // 1–3 kaarten: onder druk zetten
    if (ln <= 3 && rn <= 3) s += 15;                          // links én rechts bijna klaar
    else if (nx >= 4 && nx <= 7) s += 3;                      // 4–7: mag, maar verwacht iets terug
    if (h.some(function (x) { return isSp(x) && x.k === 'stopheat'; }) && heatN >= 3) s += 12; // Stop Heat + veel Heat
    if (ints >= 2) s += 8;                                    // veel Cancel / Dief / Cloon
    if (me <= 3 && nx >= 10) s -= 30;                         // jij 1–3, je doelwit 10+
    if (ln >= 8 && rn >= 8) s -= 12;                          // beide buren veel kaarten: A Setup komt snel
    if (me <= 3 && oth.length && oth.every(function (i) { return P(i).hand.length >= 7; })) s -= 25; // jij weinig, de rest veel: jij wordt hun target
    return s;
  }
  // Divine Sacrifice (Ricky 11-12): offer 2 multi's tegelijk op = +3 punten en nog een keer spelen (win je daarna: + je winpunten)
  var DIV = [['god', 'devil'], ['angel', 'demon'], ['angel', 'human'], ['demon', 'human']];
  // ---------- ABILITY CANCEL (Ricky 12-12): activeer eerst, cancel later — alleen op je eigen beurt ----------
  // ---------- STOP HEAT X (Ricky 14-12): Heat stoppen vanuit iedere positie, op ieder moment ----------
  function stopXCard(pi) { return P(pi).hand.find(function (x) { return isSp(x) && x.k === 'stopheatx'; }); }
  function canStopX(pi) { return !!(G && G.winner == null && stopXCard(pi) && G.heat > 0 && !isOut(pi) && !(G.ds && G.ds.race) && !hacked(pi, stopXCard(pi))); }
  function stopHeatX(pi) { // speciale Heatkaart: vanuit iedere positie, op ieder moment tijdens Heat
    if (!canStopX(pi)) return false; var p = P(pi), sx = stopXCard(pi);
    p.hand.splice(p.hand.indexOf(sx), 1); sx.by = pi; G.pile.push(sx); G.top = sx; say(p.name + ' speelt Stop Heat X ✦.');
    G.react = null; G.jump = null; G.lh = null; G.flip = null;
    say('⛔ STOP HEAT X — ' + p.name + ' stopt de Heat vanuit zijn eigen plek' + (G.heatCards && G.heatCards.some(function (x) { return isSp(x) && x.k === 'op'; }) ? ' (ook tegen O.P)' : '') + '. Normal Stop Heat stops the Heat. Stop Heat X stops the Heat from anywhere.');
    hs(pi, 'stopOk'); endHeat('⛔ STOP HEAT X'); rtAdd(pi, 'stop');
    if (!p.hand.length) { give(pi, 2, 'geen kaarten zonder winst'); }
    return extraTurn(pi, 'Stop Heat X');
  }
  function abCancelOpts(pi) {
    if (!G || pi !== G.cur || G.winner != null || G.react || G.jump || G.heat > 0 || G.phase === 'heat' || (G.ds && G.ds.race) || !hasAb(pi, 'abcancel')) return [];
    var o = []; G.players.forEach(function (p, i) { if (i === pi || isPlaced(i)) return; p.ab.forEach(function (c) { o.push([i + ':' + c.id, p.name + ' — ' + SPEC[c.as || c.k].n]); }); });
    return o;
  }
  function abCancel(pi, key) {
    var ok = abCancelOpts(pi); if (!ok.length) return false; if (!ok.some(function (o) { return o[0] === key; })) key = ok[0][0];
    var ti = +String(key).split(':')[0], cid = +String(key).split(':')[1], tp = P(ti), tc = tp.ab.find(function (c) { return c.id === cid; }), me = P(pi), ac = abCard(pi, 'abcancel'); if (!tc || !ac) return false;
    tp.ab.splice(tp.ab.indexOf(tc), 1); me.ab.splice(me.ab.indexOf(ac), 1); tc.by = ti; ac.by = pi; G.pile.push(tc); G.pile.push(ac); G.top = ac; G.free = true; G.lock = false;
    rtAdd(pi, 'cancel');
    say('🚫 ABILITY CANCEL — ' + me.name + ' wijst ' + tp.name + ' aan en cancelt «' + SPEC[tc.as || tc.k].n + '». Beide kaarten gaan op het speeldeck. ' + me.name + '\'s beurt is voorbij — Free State Zone voor ' + P(nextIdx(pi)).name + '.');
    G.prevActor = pi; return passTurn(1);
  }
  function abCancelBot(pi) { // bots: cancel de gevaarlijkste ability van een tegenstander
    var ok = abCancelOpts(pi); if (!ok.length) return false; var W = { sun: 9, moon: 8, phoenix: 7, onzicht: 7, blitz: 7, explosion: 6, star: 6, mirror: 5, jumpinx: 5, life: 5, healing: 5, noheat: 5, muur: 4, net: 4, ghost: 4, lucky: 3, excuse: 3, reverse: 3 };
    var best = null, bw = -1; ok.forEach(function (o) { var ti = +o[0].split(':')[0], c = P(ti).ab.find(function (x) { return x.id === +o[0].split(':')[1]; }); var w = (W[c.as || c.k] || 2) + (P(ti).hand.length <= 3 ? 4 : 0) - (G.opts.teamMode && teamOf(ti) === teamOf(pi) ? 99 : 0); if (w > bw) { bw = w; best = o[0]; } });
    if (bw >= 6 || (bw >= 4 && Math.random() < 0.35)) return abCancel(pi, best); return false;
  }
  function canDivine(pi) {
    if (!G || pi !== G.cur || G.winner != null || G.react || G.jump || G.heat > 0 || G.phase !== 'normal' || G.hp) return [];
    var h = P(pi).hand; if (h.length < 3) return [];
    return DIV.map(function (d, k) { return k; }).filter(function (k) { return DIV[k].every(function (x) { return h.some(function (c) { return isSp(c) && c.k === x; }); }); });
  }
  function divine(pi, k) {
    var ok = canDivine(pi); if (!ok.length) return false; if (k == null || ok.indexOf(+k) < 0) k = ok[0];
    var p = P(pi); DIV[k].forEach(function (x) { var c = p.hand.find(function (y) { return isSp(y) && y.k === x; }); p.hand.splice(p.hand.indexOf(c), 1); c.by = pi; G.pile.push(c); G.top = c; });
    p.score += 3; G.divineBy = G.divineBy || {}; G.divineBy[pi] = (G.divineBy[pi] || 0) + 3; if (p.hand.length === 1) p.knocked = false; botKnock(pi);
    say('✨ DIVINE SACRIFICE — ' + p.name + ' offert ' + SPEC[DIV[k][0]].n + ' en ' + SPEC[DIV[k][1]].n + ' op: +3 punten. Win hij nu, dan komen zijn winpunten erbij (max 5).');
    return extraTurn(pi, 'Divine Sacrifice');
  }
  // Heatloop met Joker Ace / 10 Ace (Ricky 11-12): het Ace-deel stuurt de Heat terug naar de Shift-afzender, de rotatie blijft
  function heatLoopSp(pi, a, nm) {
    var sr = G.srPrev; if (!(sr && sr.to === pi && sr.from !== pi && !isOut(sr.from) && (!a || a.rev !== 'time') && !revBlock(pi))) return false;
    G.srPrev = null; var ln = (sr.n || 0) + 1; G.shiftRev = { from: pi, to: sr.from, n: ln }; G.sniper = false;
    say('♾️ HEATLOOP — ' + P(pi).name + ' stuurt de Heat (' + G.heat + ') met ' + nm + ' terug naar de afzender: ' + P(sr.from).name + '.' + (ln >= 2 ? ' HEATLOOP ' + ln + 'x — wie houdt het het langst vol?' : ''));
    G.prevActor = pi; G.cur = sr.from; beginTurn(); return true;
  }
  function toBottom(pi) { var p = P(pi); p.hand.forEach(function (c, i) { G.decks[(i + pi) % 7].unshift(c); }); p.hand = []; p.knocked = false; }

  // ---------- wat mag er? ----------
  // Mag de echte functie van deze speciale kaart nu?
  function funcOk(c, who) {
    var pi = who != null ? who : G.cur, heat = G.phase === 'heat' || G.heat > 0, me = P(pi);
    if (SPEC[c.k].ab) return !heat && !G.dz && !G.loop && me.hand.length > 1; // Ricky 13-12: een ability mag je ten alle tijde activeren (op en buiten je beurt), behalve in de Heat zone — alleen Deathzone/Loop verbieden abilities op hun eigen kaart
    if (c.k === 'icecold' && !heat) return false; // Ice Cold alleen in de Heat
    if ((c.k === 'hacker' || c.k === 'vortex') && (G.heaven || G.dz || G.loop)) return false; // Ricky 18-12: Hacker en Vortex zijn zelf al een state — niet tijdens Heaven State, Deathzone of Loop
    if (SPEC[c.k].trap && (G.blood || G.dz || G.loop || G.heaven)) return false; // Ricky 11-12: nooit 2 trap states tegelijk // geen limiet: ook dezelfde ability meerdere keren
    var k = bk(c.k);
    if (heat) {
      if (k === 'cloon') return false; // Cloon mag niet tijdens actieve Heat
      if (c.k === 'opdestroy') return true; // O.P Destroy schakelt de hele Heat uit
      if (c.k === 'echo') return !!G.lastHeat && !G.sniper; // Echo is geen verdediging tegen Sniper
      if (c.k === 'resetheat') return me.hand.some(function (x) { return x !== c && (isHeatBasic(x) || (isSp(x) && x.k !== 'resetheat' && (SPEC[x.k].heat || offerOpts(x).indexOf('JK') >= 0))); }); // daarna direct Heat spelen
      if (k === 'dief') return !!(G.lastHeat && !guarded(G.lastHeat.c)); // Ricky 11-12: Dief/Dief+ mag ook op jezelf
      if (c.k === 'x2' && (G.x2done || !G.heat)) return false; // 2X: niet twee keer in dezelfde Heat, niet op 0 Heat
      if (G.sniper) return SNIPER_OK.indexOf(c.k) >= 0;
      return HEAT_F.indexOf(c.k) >= 0;
    }
    if (c.k === 'stopheat' || c.k === 'resetheat' || c.k === 'freeze' || c.k === 'x2' || c.k === 'echo' || c.k === 'opdestroy') return false;
    if (G.loop && SPEC[c.k].heat) return false; // Loop: geen Heat starten
    if (c.k === 'royalq' || c.k === 'royal10') return true; // op alles behalve Heat
    if (c.k === 'omni' || c.k === 'glass' || c.k === 'superboer') return true;
    if (c.k === 'golem') return G.decks.some(function (d) { return !d.length; }) && G.pile.length > 0;
    if (c.k === 'deadly') return pi === G.cur && !G.dz && !G.loop && !G.blood && !G.heaven && !G.ds;
    if (c.k === 'deathzone') return !G.dz && !G.loop && !G.blood && !G.heaven && me.hand.some(function (x) { return x.r === 'J'; });
    if (c.k === 'loop') return !G.dz && !G.loop && !G.blood && !G.heaven;
    if (c.k === 'p25') return others(pi).some(function (x) { return !invis(x[0]) && !isOut(x[0]); });
    if (c.k === 'heaven') return !G.dz && !G.loop && !G.blood && !G.heaven;
    if (c.k === 'magneet') return !G.lock;
    if (k === 'cloon') return !G.blood && !G.dz && !G.loop && !!cloneSrc();
    if (k === 'dief') return !!stealSrc();
    if (k === 'cancel') return cancelOpts(pi).length > 0;
    if (c.k === 'abdief') return abTargets(pi).length > 0;
    if (c.k === 'del') return me.hand.length >= 3;
    if (c.k === 'freeze') return others(pi).some(function (x) { return !invis(x[0]); });
    if (c.k === 'blood') return pi === G.cur && G.players.filter(function (q, i) { return !invis(i) && !isOut(i); }).length >= 2 && !G.blood;
    if (c.k === 'weerkaats') return others(pi).some(function (x) { return !invis(x[0]); }); // Ricky 14-12: Weerkaats ook in Normal State — Turn Redirection
    if (G.lock && ['jas', 'j8as', 's10as'].indexOf(c.k) >= 0) return true; // alleen de Ace-functie (tijd terug)
    if (c.k === 'angel') return true;
    if (c.k === 'human') return true;
    if (c.k === 'animal') return true;
    if (c.k === 'light' || c.k === 'dark' || c.k === 'potent') return true; // Shine kan altijd buiten de Heat
    if (c.k === 'switch') return G.players.filter(function (p, i) { return p.hand.length !== 1 && !invis(i) && !isOut(i); }).length >= 2;
    if (c.k === 'deck') return G.pile.some(function (x) { return !(isSp(x) && x.k === 'op'); });
    if (c.k === 'min10') return true;
    if (G.lock && (SPEC[c.k].heat || c.k === 'demon')) return false;
    return true;
  }
  function abTargets(pi) {
    var o = [];
    G.players.forEach(function (q, i) { if (i === pi || hasAb(i, 'ghost')) return; q.ab.forEach(function (a) { if (a.k !== 'opab') o.push([a.id, SPEC[a.k].n + ' van ' + q.name]); }); });
    return o;
  }
  // Opoffering: Ability-, Trap- en Speciale kaarten mogen als Joker of Ace (Speciale Heatkaarten niet) (niet tegen een Sniper; Joker niet tijdens Heat-verbod)
  function offerOpts(c) {
    if (SPEC[c.k] && SPEC[c.k].ab && !c._abSac) return []; // Ricky 01-01: een Ability offer je pas op als hij geactiveerd voor je ligt — via de knop «Ability Sacrifice»
    if (c.k === 's10as' || RARE.indexOf(c.k) >= 0) return []; // 10 Ace en Rare Cards: niet opofferen
    if ((bCat(c) === 3 && ['resetheat', 'stopheat', 'overheat'].indexOf(c.k) < 0) || G.heaven) return []; // Ricky 14-12: Speciale Heatkaarten kun je niet opofferen — behalve Overheat, Stop Heat en Reset Heat (Shield als Ace is een functie, geen offer) // Ricky 07-12: Reset Heat mag wél opgeofferd worden als Joker of Ace // Heaven State: opofferen mag niet // Ricky 06-12: Speciale Heatkaarten hebben hun eigen regels (ze zijn al Heat) — opofferen mag met Ability-, Trap-, Speciale en Multifunctionele kaarten
    if (G.loop && G.phase !== 'heat') return ['A']; // Loop: geen Heat starten
    var base = SPEC[c.k].heat >= 10 ? ['A'] : ['JK', 'A']; // kaarten met 10: alleen als 10 of Ace
    if (G.phase === 'heat') return G.sniper ? [] : base;
    return G.lock ? ['A'] : base;
  }
  // Hacker-commando: geldt voor het doelwit in zijn volgende beurt (niet tijdens Heat)
  // Hacker geldt voor iedereen behalve de Hacker zelf (en Onzichtbaar), tot de Hacker weer aan de beurt is
  function hackHits(pi) { return !!G.hack && (pi !== G.hack.by || G.hack.self) && G.hack.free !== pi && !invis(pi); }
  function hacked(pi, c) {
    if (!G.hack || !hackHits(pi)) return false;
    if (isSp(c) && c.k === 'omni') return false; // Ricky 29-12: Omni mag je altijd gebruiken tijdens Hacker
    // // Ricky 28-12: alleen de Hacker-speler en Onzichtbaar zijn vrij; Weerkaats kaatst de Hacker niet meer terug
    if (isSp(c) && G.hack.by !== pi && ['hacker', 'human', 'op', 'shuffle'].indexOf(c.k) >= 0 && !G.hackRaw) { G.hackRaw = true; var hr = hacked(pi, c); G.hackRaw = false; if (hr) return false; } // Hacker Counter Protocol: deze kaarten mogen altijd om de Hacker uit te schakelen
    var m = G.hack.cmd, hh = isHeatBasic(c) || (isSp(c) && !!SPEC[c.k].heat);
    if (c.r === 'J') return true; // Boer verboden tijdens Hacker
    if (m === 'onlynormal') return !isNormal(c);
    if (m === 'nonormal') return isNormal(c);
    if (m === 'onlyheat') return !hh;
    if (m === 'noheat') return hh;
    if (m === 'onlyspec') return !(isSp(c) || c.r === 'JK' || c.r === 'A');
    if (m === 'nospec') return isSp(c);
    if (m === 'onlysuit') return c.s !== G.hack.suit;
    return false;
  }
  function soloHeat() { if (!G || !(G.heat > 0)) return false; var act = G.players.map(function (q, i) { return i; }).filter(function (i) { return !isOut(i) && !isPlaced(i); }); return act.length === 2 && act.some(function (i) { return i !== G.cur && G.insured[i]; }); }
  // 🧪 Testregel Busko 18-12 — Heat Grenseffect 20 + Heat Threshold System (elke 10): sta je precies op 20 Heat, dan mag je de grens niet met een gewone 2 of Joker doorbreken.
  // Wel: Ace (Heat blijft 20), een speciale kaart opofferen als Joker, of een speciale Heatkaart. Daarna is de grens doorbroken en mag iedereen weer normaal.
  function g20Block(c) { if (!G.opts.grens20 || isSp(c) || !(c.r === '2' || c.r === 'JK')) return false; if (G.opts.grens20 === 'streng') return G.heat <= 20 && G.heat + heatValue(c) > 20; /* vergelijkingsvariant (alleen voor tests): ook niet met een gewone kaart óver de 20 springen */ return G.heat >= 20 && G.heat % 10 === 0; /* Heat Threshold System (Busko 18-12): elke tientalgrens 20, 30, 40… opnieuw een special nodig */ }
  function heatLegal(c) {
    if (g20Block(c)) return false;
    if (soloHeat()) return false; // Ricky 11-12: 1 tegen 1 + Verzekering — jij vecht alleen tegen jezelf: Heat pakken (Lucky Hand op eigen risico)
    if (G.lh && c.id !== G.lh.id) return false;
    if (G.mustHeat === G.cur) { if (isSp(c)) return (!!SPEC[c.k].heat && funcOk(c)) || offerOpts(c).indexOf('JK') >= 0; return isHeatBasic(c); }
    if (isSp(c)) return funcOk(c) || offerOpts(c).length > 0;
    if (G.sniper) return false;
    return isHeatBasic(c) || c.r === 'A';
  }
  function noHeatRules() { return !!(G && G.opts && (G.opts.blitz || G.opts.dim === 'noheat')); }
  function legal(pi, c) {
    if (G.winner != null || G.react || G.jump || G.phase === 'poort' || G.m10d || G.awakeQ || G.invisQ) return false;
    if (G.blitzN === pi && !isNormal(c)) return false; // na Blitz tegen O.P: een normale kaart
    if (G.jumpX === pi && (isHeatBasic(c) || (isSp(c) && bCat(c) === 3))) return false;
    // Super Combo (Ricky 15-12): 3 sets, Heat mag ook op jezelf (Joker-Joker-Joker = 15 naar de volgende, Joker-Joker-A = 10 naar de vorige, Joker-Stop Heat-laatste kaart = Stop Heat Win). Staat er Heat, dan moet je Heat spelen.
    if (G.phase === 'normal' && !isSp(c) && G.chaos && G.chaos.r === 'any' && G.chaos.pi === pi) return true; // Chaos: deze beurt op alles
    if (noHeatRules() && G.phase === 'normal' && G.top && G.top.r === 'JK' && !isSp(c)) return true; // op een Joker mag alles (geen Heat)
    if (hacked(pi, c)) return false;
    if (G.heaven && !heavenOk(c)) return false; // Heaven State: geen functiekaarten, geen Heat
    if (G.phase === 'heat') return heatLegal(c);
    if (G.phase === 'symbool') return isNormal(c) && c.s === G.symSuit;
    if (isSp(c)) return funcOk(c) || offerOpts(c).length > 0;
    if (G.lock && isHeatBasic(c)) return false;
    if (G.loop && isHeatBasic(c)) return false;
    if ((G.free && G.phase !== 'combo') || !G.top) return true;
    if (c.r === 'JK' || c.r === 'J') return true;
    if (hasAb(pi, 'mirror') && color(c.s) && color(c.s) === color(G.suit)) return true;
    return c.s === G.suit || c.r === G.top.r; // ook in een combo: cijfer of symbool moet passen
  }
  function color(s) { return s === '♥' || s === '♦' ? 'R' : s === '♠' || s === '♣' ? 'Z' : null; }
  function legalCards(pi) { return P(pi).hand.filter(function (c) { return legal(pi, c); }); }

  // Vragen die bij een speciale kaart horen (UI vraagt ze, bots kiezen zelf)
  function cnt(i) { return invis(i) ? '?' : P(i).hand.length; }
  // heatT: Heat-doelwit (Onzichtbaar beschermt niet tegen Heat)
  function lbl(i, pi) { return (i === pi ? 'Jezelf' : P(i).name) + (i !== pi && G.opts.teamMode && G.capt && teamOf(i) === teamOf(pi) ? ' 🤝 teamgenoot' : '') + ' (' + cnt(i) + ')' + (i !== pi && invis(i) ? ' 👻 Onzichtbaar — immuun!' : ''); }
  function others(pi, heatT) { var r = G.players.map(function (p, i) { return [i, lbl(i, pi)]; }).filter(function (x) { return x[0] !== pi && !isOut(x[0]) && !(heatT && G.insured[x[0]]); }); return r.length ? r : [[nextIdx(pi), P(nextIdx(pi)).name]]; }
  function everyone(pi) { return G.players.map(function (p, i) { return [i, lbl(i, pi)]; }).filter(function (x) { return x[0] === pi || !isOut(x[0]); }); }
  // Cloon in je eigen beurt: kopieer de kaart die net op het speeldeck is gespeeld
  function cloneSrc() {
    var t = G.pile[G.pile.length - 1]; if (!t || (t.by === G.cur && G.selfClone === G.cur)) return null; // Ricky 11-12: Cloon/Cloon+ mag ook op jezelf (1x per beurt: geen eindeloze lus)
    if (isSp(t)) { if (['op', 'cloon', 'cloonp', 'weerkaats', 'stopheat', 'cancel', 'cancelp', 'dief', 'diefp', 'magneet', 'overheat', 'blackhole', 'lms', 'flow', 'blood', 'resetheat', 'deathzone', 'loop', 'golem', 'royalq', 'royal10', 'omni', 'echo'].indexOf(t.k) >= 0 || SPEC[t.k].ab) return null; if (G.lock && (SPEC[t.k].heat || t.k === 'demon')) return null; return { k: t.k }; }
    var r = G.top && G.top.virt ? G.top.r : t.r; if (FUNC_R.indexOf(r) < 0) return null; if (r === '2' || r === 'JK') return null; // Cloon kopieert geen normale Heat
    return { r: r };
  }
  // Dief in je eigen beurt: steel de kaart die net op het speeldeck is gespeeld
  function stealSrc() { var t = G.pile[G.pile.length - 1]; if (!t || isNormal(t) || t.virt || (isSp(t) && (t.k === 'op' || bk(t.k) === 'dief' || RARE.indexOf(t.k) >= 0)) || (t.by === G.cur && G.selfSteal === G.cur)) return null; return t; } // eigen kaart stelen: 1x per beurt (geen eindeloze lus) // Ricky 11-12: ook je eigen kaart stelen mag
  // Cancel in je eigen beurt: een lopend effect beëindigen
  function cancelOpts(pi) {
    var o = [];
    if (G.hack && G.hack.by !== pi && G.hack.cmd !== 'onlysuit') o.push(['hack', 'Hacker-commando stoppen']); // Ricky 14-12: Symbol Command is na het uitspreken niet meer te cancelen
    if (G.blood) o.push(['blood', 'Blood (Bond State) stoppen']);
    G.players.forEach(function (p, i) { if (G.vortex[i] > 0) o.push(['vx' + i, 'Vortex van ' + p.name + ' stoppen']); });
    G.players.forEach(function (p, i) { if (i !== pi && !hasAb(i, 'ghost')) p.ab.forEach(function (a) { if (a.k !== 'opab') o.push(['ab' + a.id, SPEC[a.k].n + ' van ' + p.name + ' uitschakelen']); }); });
    return o;
  }
  function suitOpts() { return SUITS.map(function (s) { return [s, s]; }); }
  function questions(pi, c) { var qq = questions0(pi, c); if (G && G.heaven) qq.forEach(function (x) { if (x.k === 'f' && x.o) x.o = x.o.filter(function (o) { return !heavenHeat(o[0]); }); }); return qq; }
  function questions0(pi, c) {
    if (!isSp(c) && c.r === 'A' && G.phase === 'heat' && G.shiftRev && G.shiftRev.to === pi && !isOut(G.shiftRev.from)) return [{ k: 'rev', t: "Ace op een 2 Shift / Joker Shift / 10 Shift — 2 opties: waar stuur je de Heat heen?", o: [['sender', '♾️ Heatloop — terug naar de afzender (' + P(G.shiftRev.from).name + ')'], ['time', '⟲ Terug in de tijd — naar ' + P(nextIdx(pi, 1, -G.dir)).name + ' (rotatie om)']] }];
    if (!isSp(c)) return c.r === 'J' ? [{ k: 'suit', t: 'Boer — kies het nieuwe symbool', o: suitOpts() }] : [];
    if (G.hack && G.hack.by !== pi && ['hacker', 'human', 'op', 'shuffle'].indexOf(c.k) >= 0 && G.phase !== 'heat' && (function () { G.hackRaw = true; var r = hacked(pi, c); G.hackRaw = false; return r; })()) return [{ k: 'hk', t: '💻 Hacker Counter Protocol — ' + SPEC[c.k].n + ' opofferen om de Hacker van ' + P(G.hack.by).name + ' uit te schakelen?', o: [['off', c.k === 'op' ? '«Hacker, ik schakel jou uit.» (O.P opofferen)' : '«Hacker, ik schakel Hacker uit.» (' + SPEC[c.k].n + ' opofferen)']].concat(c.k === 'shuffle' || c.k === 'op' ? [['fn', 'Speel ' + SPEC[c.k].n + ' met zijn functie — de Hacker valt ook weg']] : []) }];
    var heat = G.phase === 'heat', q = [], fo = funcOk(c, pi), oo = offerOpts(c);
    var how = [];
    if (fo) how.push(['func', 'Functie: ' + SPEC[c.k].n]);
    oo.forEach(function (x) { how.push([x, x === 'JK' ? (SPEC[c.k].ab ? '🃏 Opofferen als Joker (ability gaat weg)' : 'Joker (opoffering)') : (SPEC[c.k].ab ? '🅰 Opofferen als Ace (ability gaat weg)' : 'Ace (opoffering)')]); });
    if (how.length > 1 || !fo) q.push({ k: 'how', t: SPEC[c.k].n + ' — hoe speel je hem?' + (c.k === 'op' && oo.length ? ' (💡 tip: O.P nooit als A of Joker — de grootste verspilling, amateurzet)' : ''), o: how.map(function (h) { return h[0] === 'func' && SPEC[c.k].ab ? ['func', 'Activeer: ' + SPEC[c.k].n] : h; }) });
    var rest = specQuestions(pi, c, heat);
    if (bk(c.k) === 'cloon' && !heat && fo) { var src = cloneSrc(); rest = src.k ? specQuestions(pi, { r: 'SP', k: src.k, id: c.id }, false) : src.r === 'J' ? [{ k: 'suit', t: 'Cloon als Boer — kies het symbool', o: suitOpts() }] : []; rest.unshift({ k: 'info', t: 'Cloon kopieert: ' + (src.k ? SPEC[src.k].n : src.r === 'JK' ? 'Joker' : src.r), o: [['ok', 'Doorgaan']] }); }
    if (bk(c.k) === 'cancel' && !heat && fo) rest = [{ k: 'cx', t: 'Cancel — welk effect stop je?', o: cancelOpts(pi) }];
    if (bk(c.k) === 'dief' && !heat && fo) rest = [{ k: 'info', t: 'Dief steelt ' + name(stealSrc()) + ' van het speeldeck — daarna speel jij (FSZ).', o: [['ok', 'Stelen']] }];
    if (c.k === 'weerkaats' && !heat && fo) rest = [{ k: 'target', t: 'Weerkaats — Turn Redirection: wie krijgt de volgende beurt? (jezelf mag niet)' + (G.hack && hackHits(pi) ? ' · het Hacker-commando geldt dan ook niet meer voor jou' : ''), o: others(pi).filter(function (x) { return !invis(x[0]); }) }]; // Ricky 14-12
    rest.forEach(function (x) { var w = x.w; x.w = function (a) { return (!a.how || a.how === 'func') && (!w || w(a)); }; q.push(x); });
    return q;
  }
  function specQuestions(pi, c, heat) {
    if (c.k === 'royal10' && !heat) return [{ k: 'suit', t: 'Royal 10 — kies het symbool van de 10', o: suitOpts() }]; // Ricky 18-12
    var q = [];
    switch (c.k) {
      case 'abyss':
        q.push({ k: 'form', t: 'Abyss — verander in (K, 7, 8 = symboolgebonden · 2, Joker, Boer, A = niet symboolgebonden)', o: (heat ? ['A', '2', 'JK'] : G.lock ? ['A', '7', '8', 'J', 'K'] : ['A', '2', 'JK', '7', '8', 'J', 'K']).map(function (r) { return [r, (r === 'JK' ? 'Joker' : r === 'J' ? 'Boer (J)' : r) + (['K', '7', '8'].indexOf(r) >= 0 ? ' — symboolgebonden' : ' — niet symboolgebonden')]; }) });
        q.push({ k: 'suit', t: 'Abyss — noem het symbool (K, 7 en 8 zijn symboolgebonden)', o: suitOpts(), w: function (a) { return ['7', '8', 'K'].indexOf(a.form) >= 0; } }); // Ricky 13-12
        break;
      case 'shift2': q.push({ k: 'target', t: '2 Shift — naar wie stuur je de Heat (+2)?', o: others(pi, true) }); break;
      case 'jshift': q.push({ k: 'target', t: 'Joker Shift — naar wie stuur je de Heat (+5)?', o: others(pi, true) }); break;
      case 'jas': q.push({ k: 'mode', t: "Joker Ace — hoe gebruik je hem?", o: G.lock && !heat ? [['as', "Alleen Ace (tijd terug) — Heat-verbod"]] : [['both', 'Joker + tijd terug'], ['joker', 'Alleen Joker (+5)'], ['as', "Alleen Ace (tijd terug)"]] }); if (heat && G.shiftRev && G.shiftRev.to === pi && !isOut(G.shiftRev.from)) q.push({ k: 'rev', t: 'Heatloop of tijd terug?', o: [['sender', '♾️ Heatloop — terug naar de afzender (' + P(G.shiftRev.from).name + '), rotatie blijft'], ['time', '⟲ Terug in de tijd (rotatie om)']], w: function (a) { return a.mode !== 'joker'; } }); break;
      case 'symbool': q.push({ k: 'suit', t: 'Symbool — welk symbool speel je leeg?', o: suitOpts() }); break;
      case 'reset': q.push({ k: 'target', t: 'Reset — wie gaat terug naar 7 kaarten?', o: everyone(pi) }); break;
      case 'snitch':
        q.push({ k: 'target', t: 'Snitch — wie moet zijn kaarten tonen?', o: others(pi) });
        q.push({ k: 'after', t: 'En daarna?', o: [['niks', 'Niks — beurt gaat door'], ['as', "Ace — tijd terug"], ['joker', 'Joker — Heat starten']], w: function () { return !G.lock; } });
        break;
      case 'jverz': if (heat) q.push({ k: 'mode', t: 'Joker Verzekering', o: [['joker', 'Joker Verzekering (+5, jij uit de Heat)']].concat(G.sniper ? [] : [['as', "Ace Verzekering (tijd terug, jij uit de Heat)"]]) }); break;
      case 'onekaart': q.push({ k: 'target', t: '1 Kaart — wie gaat naar 1 kaart?', o: everyone(pi) }); break;
      case 'god':
        srQuestions(pi, q, function (a) { return a.f === 'superreset'; });
        q.push({ k: 'f', t: 'God — kies 1 functie', o: heat ? [['stopheat', 'Stop Heat'], ['cancelplus', 'Cancel+ (Heat weg + extra beurt)']] : [['symbool', 'Symbool'], ['superreset', 'Super Reset (iedereen naar 7)']] });
        q.push({ k: 'suit', t: 'Welk symbool?', o: suitOpts(), w: function (a) { return a.f === 'symbool'; } });
        break;
      case 'devil':
        q.push({ k: 'f', t: 'Devil — kies 1 functie', o: (heat ? [['verz10', '10 Verzekering (+10, jij uit de Heat)'], ['supersnitch', 'Super Snitch (2 spelers tonen) — de Heat gaat door']] : (G.lock ? [] : [['verz10', '10 Verzekering (start Heat 10)']]).concat([['supersnitch', 'Super Snitch (2 spelers tonen)'], ['onekaart', '1 Kaart']])) });
        q.push({ k: 'target', t: 'Wie gaat naar 1 kaart?', o: everyone(pi), w: function (a) { return a.f === 'onekaart'; } });
        q.push({ k: 'target', t: 'Eerste speler die toont', o: others(pi), w: function (a) { return a.f === 'supersnitch'; } });
        q.push({ k: 'target2', t: 'Tweede speler die toont', o: others(pi), w: function (a) { return a.f === 'supersnitch'; } });
        break;
      case 'deadly': break; // Ricky 12-12: Deadly Setup — het symbool komt van de open kaart, niet van de activator
      case 'p25':
        q.push({ k: 'suit', t: '25% — kies stil jouw symbool (de ander ziet het niet)', o: suitOpts() });
        q.push({ k: 'target', t: '25% — wie moet jouw symbool raden?', o: others(pi).filter(function (x) { return !invis(x[0]) && !isOut(x[0]); }) });
        break;
      case 'vortex':
        var vxo = others(pi).filter(function (o) { return !(G.vortex[o[0]] > 0); }); // Ricky 12-12: max 1 Vortex per speler
        q.push({ k: 'target', t: 'Vortex — eerste speler die 2 rondes overslaat', o: vxo.length ? vxo : others(pi) });
        if (vxo.length > 1) q.push({ k: 'target2', t: 'Vortex — tweede speler (een andere dan de eerste — max 1 Vortex per speler)', o: vxo, nx: 'target' });
        break;
      case 'deck': q.push({ k: 'pick', t: 'Deck — welke kaart pak je uit het speeldeck?' + lockedTxt(G.pile), o: pileOpts() }); break;
      case 'hacker': q.push({ k: 'cmd', t: 'Hacker — welk commando voor iedereen behalve jou (2 volledige rondes)?', o: HACK }); q.push({ k: 'hsuit', t: 'Hacker — welk symbool?', o: suitOpts(), w: function (a) { return a.cmd === 'onlysuit'; } }); break;
      case 'sniper': q.push({ k: 'target', t: 'Sniper — naar wie stuur je de Heat (+5)?', o: others(pi, true) }); break;
      case 'joker20': break;
      case 'jshield': case 's10shield': q.push({ k: 'smode', t: SPEC[c.k].n + ' — speel je hem als ' + (c.k === 'jshield' ? 'Joker' : '10') + ' of als Ace? (Shield is altijd automatisch actief)', o: [['heat', (c.k === 'jshield' ? 'Joker (+5)' : '10 (+10)') + ' + Shield'], ['as', 'Ace (tijd terug, geen Heat erbij) + Shield']] }); break;
      case 'omni':
        q.push({ k: 'osuit', t: 'Omni — welk symbool noem je?', o: suitOpts() });
        q.push({ k: 'orank', t: 'Omni — welk cijfer noem je?', o: ['3', '4', '5', '6', '9', '10', 'Q'].map(function (r) { return [r, r]; }) });
        break;
      case 'min10': if (P(pi).hand.filter(isNormal).length > 10) q.push({ k: 'pick10', multi: 10, t: 'Min 10 — kies welke 10 normale kaarten je weggooit', o: P(pi).hand.filter(isNormal).map(function (x) { return [x.id, name(x)]; }) }); break;
      case 'superboer': q.push({ k: 'suit', t: 'Super Boer — kies het nieuwe symbool', o: suitOpts() }); break;
      case 'poison': q.push({ k: 'target', t: 'Poison — op wie zet je het gif?', o: others(pi) }); break;
      case 'graaf':
        q.push({ k: 'deckI', t: 'Graaf — van welk maindeck?', o: G.decks.map(function (d, i) { return [i, 'Maindeck ' + (i + 1) + ' (' + d.length + ')']; }).filter(function (x) { return G.decks[x[0]].length; }) });
        q.push({ k: 'n', t: 'Graaf — hoeveel kaarten (eerst pakken, dan kijken)?', o: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return [n, n + '']; }) });
        break;
      case 'poort': q.push({ k: 'target', t: 'Poort — van wie bekijk je de hand (je pakt er 1 kaart uit)?', o: others(pi) }); break;
      case 'dark': { var dko = others(pi).filter(function (x) { return !invis(x[0]) && P(x[0]).hand.length; }); if (dko.length) q.push({ k: 'target', t: '🌑 Dark Steal — van wie trek je blind 1 kaart?', o: dko });
        var dkg = P(pi).hand.filter(function (x) { return x.id !== c.id && x.k !== 'op'; }).map(function (x) { return [x.id, name(x)]; }); if (dkg.length) q.push({ k: 'give', t: '🌑 Dark Steal — welke kaart geef je hem terug?', o: dkg }); break; }
      case 'switch':
        q.push({ k: 'target', t: 'Switch — eerste speler', o: everyone(pi).filter(function (x) { return P(x[0]).hand.length !== 1; }) });
        q.push({ k: 'target2', t: 'Switch — wisselt met (deze speler is daarna aan de beurt)', o: everyone(pi).filter(function (x) { return P(x[0]).hand.length !== 1; }) });
        break;
      case 'weerkaats': q.push(heat ? { k: 'target', t: 'Weerkaats — naar wie stuur je de Heat (' + G.heat + ')?', o: others(pi, true) } : { k: 'target', t: 'Weerkaats — Turn Redirection: wie krijgt de volgende beurt? (jezelf mag niet)', o: others(pi).filter(function (x) { return !invis(x[0]); }) }); break;
      case 'j8as': q.push({ k: 'mode', t: "Joker 8 Ace — kies de optie", o: G.lock && !heat ? [['as', "Ace (tijd terug) — Heat-verbod"]] : [['as', "Ace (tijd terug)"]].concat([['joker', 'Joker (+5)'], ['jas', "Joker Ace (+5, tijd terug)"], ['j8', 'Joker + 8 (+5, slaat 1 speler over)'], ['full', "Volledig (+5, tijd terug, slaat 1 over)"]]) }); break;
      case 's10shift':
        q.push({ k: 'target', t: '10 Shift — naar wie stuur je alle 10 Heat? (niet te verdelen)', o: others(pi, true) });
        break;
      case 's10verz': if (heat) q.push({ k: 'mode', t: '10 Verzekering', o: [['joker', '10 Verzekering (+10, jij uit de Heat)']].concat(G.sniper ? [] : [['as', "Ace Verzekering (tijd terug, jij uit de Heat)"]]) }); break;
      case 's10as': q.push({ k: 'mode', t: "10 Ace — hoe gebruik je hem?", o: G.lock && !heat ? [['as', "Alleen Ace (tijd terug) — Heat-verbod"]] : [['both', '10 + tijd terug'], ['joker', 'Alleen 10 (+10)'], ['as', "Alleen Ace (tijd terug)"]] }); if (heat && G.shiftRev && G.shiftRev.to === pi && !isOut(G.shiftRev.from)) q.push({ k: 'rev', t: 'Heatloop of tijd terug?', o: [['sender', '♾️ Heatloop — terug naar de afzender (' + P(G.shiftRev.from).name + '), rotatie blijft'], ['time', '⟲ Terug in de tijd (rotatie om)']], w: function (a) { return a.mode !== 'joker'; } }); break;
      case 's10sniper': q.push({ k: 'target', t: '10 Sniper — op wie richt je?', o: others(pi, true) }); break;
      case 'magneet':
        q.push({ k: 'm1', t: 'Magneet — eerste speler die al zijn Heat moet gooien', o: others(pi) });
        q.push({ k: 'm2', t: 'Magneet — tweede speler die al zijn Heat moet gooien', o: others(pi) });
        q.push({ k: 'target', t: 'Magneet — naar wie gaat de gebundelde Heat?', o: others(pi, true) });
        break;
      case 'angel':
        q.push({ k: 'f', t: 'Angel — kies 1 functie', o: heat ? [['s10shield', '10 Shield (+10 + schild)']] : [['min10', '–10 (10 acties: normale kaarten weg)']].concat(G.lock ? [] : [['s10shield', '10 Shield (start Heat 10 + schild)']]) });
        if (P(pi).hand.filter(isNormal).length > 10) q.push({ k: 'pick10', multi: 10, t: 'Min 10 — kies welke 10 normale kaarten je weggooit', o: P(pi).hand.filter(isNormal).map(function (x) { return [x.id, name(x)]; }), w: function (a) { return a.f === 'min10'; } });
        break;
      case 'demon':
        q.push({ k: 'f', t: 'Demon — kies 1 functie', o: [['magneet', 'Magneet (2 spelers gooien al hun Heat, naar 1 speler)'], ['s10shift', '10 Shift (+10 naar wie jij kiest)'], ['s10sniper', '10 Sniper (gerichte Heat 10)']] });
        q.push({ k: 'm1', t: 'Magneet — eerste speler', o: others(pi), w: function (a) { return a.f === 'magneet'; } });
        q.push({ k: 'm2', t: 'Magneet — tweede speler', o: others(pi), w: function (a) { return a.f === 'magneet'; } });
        q.push({ k: 'target', t: 'Naar wie stuur jij de Heat?', o: others(pi, true) });
        break;
      case 'animal':
        q.push({ k: 'f', t: 'Animal — kies 1 functie', o: heat ? [['joker20', 'Joker 20 (+20 Heat)']] : [['shine', 'Shine (FSZ + direct nog één kaart)']].concat(G.lock || G.loop ? [] : [['joker20', 'Joker 20 (start Heat 20)']]) });
        break;
      case 'human':
        q.push({ k: 'f', t: 'Human — kies 1 functie', o: [['graaf', 'Graaf (pak 1–10 van een maindeck)'], ['hacker', 'Hacker (commando voor iedereen)']] });
        q.push({ k: 'deckI', t: 'Graaf — van welk maindeck?', o: G.decks.map(function (d, i) { return [i, 'Maindeck ' + (i + 1) + ' (' + d.length + ')']; }).filter(function (x) { return G.decks[x[0]].length; }), w: function (a) { return a.f === 'graaf'; } });
        q.push({ k: 'n', t: 'Graaf — hoeveel kaarten?', o: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return [n, n + '']; }), w: function (a) { return a.f === 'graaf'; } });
        q.push({ k: 'cmd', t: 'Hacker — welk commando voor iedereen behalve jou?', o: HACK, w: function (a) { return a.f === 'hacker'; } });
        q.push({ k: 'hsuit', t: 'Hacker — welk symbool?', o: suitOpts(), w: function (a) { return a.f === 'hacker' && a.cmd === 'onlysuit'; } });
        break;
      case 'trashcan':
        q.push({ k: 'cat', t: 'Trashcan — commando: wat moet iedereen (behalve jij) weggooien?', o: TRASH });
        q.push({ k: 'tsuit', t: 'Trashcan — welk symbool?', o: suitOpts(), w: function (a) { return a.cat === 'suit'; } });
        break;
      case 'supersnitch':
        q.push({ k: 'target', t: 'Super Snitch — eerste speler die toont', o: others(pi) });
        q.push({ k: 'target2', t: 'Super Snitch — tweede speler', o: others(pi) });
        break;
      case 'abdief': q.push({ k: 'abid', t: 'Ability Dief — welke ability steel je?', o: abTargets(pi) }); break;

      case 'opab': q.push({ k: 'as', t: 'O.P Ability — in welke ability verander je?', o: Object.keys(SPEC).filter(function (x) { return SPEC[x].ab && x !== 'opab' && fase(x) <= G.maxF && !hasAb(pi, x); }).map(function (x) { return [x, SPEC[x].n]; }) }); break;
      case 'absorb':
        q.push({ k: 'deckI', t: 'Absorb — welk maindeck bekijk je?', o: G.decks.map(function (d, i) { return [i, 'Maindeck ' + (i + 1) + ' (' + d.length + ')']; }).filter(function (x) { return G.decks[x[0]].length; }) });
        q.push({ k: 'pick', t: 'Absorb — je ziet het hele maindeck: welke kaart pak je? (daarna schudden en nog een keer spelen)', w: function (a) { absAns = a; this.t = 'Absorb — je ziet het hele maindeck: welke kaart pak je? (daarna schudden en nog een keer spelen)' + lockedTxt(G.decks[a.deckI != null ? a.deckI : 0] || []); return true; }, get o() { var d = G.decks[absAns.deckI != null ? absAns.deckI : 0] || [], seen = {}, r = []; d.slice().reverse().forEach(function (x) { if (absorbOk(x) && !seen[name(x)]) { seen[name(x)] = 1; r.push([x.id, name(x)]); } }); return r.length ? r : [[-1, 'Niks']]; } });
        break;
      case 'del':
        for (var di = 0; di < 7; di++) (function (n) { q.push({ k: 'keep' + n, t: 'Delete — welke kaart houd je? (' + (n + 1) + ', minimaal 1)', w: function (a) { delAns = a; for (var j = 0; j < n; j++) if (a['keep' + j] === 'klaar') return false; return true; }, get o() { var chosen = []; for (var j = 0; j < n; j++) chosen.push(delAns['keep' + j]); var r = P(pi).hand.filter(function (x) { return x !== c && chosen.indexOf(x.id) < 0; }).map(function (x) { return [x.id, name(x)]; }); return (n > 0 ? [['klaar', '✓ Klaar — de rest gaat weg']] : []).concat(r); } }); })(di);
        break;
      case 'blood':
        q.push({ k: 'pair', t: 'Blood — kies 2 verschillende spelers die je verbindt (Bond State)', o: everyone(pi).filter(function (x) { return !invis(x[0]) && !isOut(x[0]); }), multi: 2 }); // Ricky 06-12: je verbindt altijd 2 verschillende spelers
        break;
      case 'overheat':
        q.push({ k: 'into', t: 'Overheat — in welke Speciale Heatkaart verander je?', o: OVER.filter(function (k) { if (heat && G.sniper) return SNIPER_INTO.indexOf(k) >= 0; return heat ? HEAT_F.indexOf(k) >= 0 || k === 'jk' : ['stopheat', 'resetheat'].indexOf(k) < 0; }).map(function (k) { return [k, k === 'jk' ? 'Joker (+5)' : SPEC[k].n]; }) });
        OVER.forEach(function (k) { if (k === 'jk') return; specQuestions(pi, { r: 'SP', k: k, id: c.id }, heat).forEach(function (x) { var w0 = x.w; x.w = function (a) { return a.into === k && (!w0 || w0(a)); }; q.push(x); }); });
        break;
      case 'superreset': srQuestions(pi, q, null); break;
      case 'op': { // O.P Regels (Ricky 05-12): elke Functiekaart, eindigen als normale kaart (blijft O.P), en met speelvrijheid elke speciale kaart
        var opSp = opSpecs(pi, c); // Ricky 12-12: O.P kan alle kaarten veranderen — elke speciale kaart en speciale Heatkaart, met zoekbalk
        if (G.heaven) { opSp = opSpecs(pi, c).filter(function (k) { return bCat({ r: 'SP', k: k }) !== 3; }); q.push({ k: 'f', t: 'O.P — waar verander je in? (Heaven State: geen functie of Heat)', o: [['win', '👑 Eindigen / spelen als normale kaart (blijft O.P)']].concat(opSp.length ? [['spec', '🔎 Speciale kaart naar keuze…']] : []) }); if (opSp.length) { q.push({ k: 'into', t: 'O.P — in welke speciale kaart verander je? (zoek op naam)', search: true, o: opSp.map(function (k) { return [k, SPEC[k].n]; }), w: function (a) { return a.f === 'spec'; } }); opSp.forEach(function (k) { specQuestions(pi, { r: 'SP', k: k, id: c.id }, false).forEach(function (x) { var w0 = x.w; x.w = function (a) { if (a.f === 'spec:' + k) { a.into = k; } return (a.f === 'spec' || a.f === 'spec:' + k) && a.into === k && (!w0 || w0(a)); }; q.push(x); }); }); } break; }
        var opF = { o: (G.hp ? [['hp40', '💚 +40 HP (Heatmode) — je beurt eindigt direct']] : []).concat(heat ? [['stopheat', 'Stop Heat'], ['joker', 'Joker (+5)'], ['2', '2 (+2)']].concat(G.sniper ? [] : [['as', "Ace"]], opSp.length ? [['spec', '🔎 Zoek: speciale Heatkaart / speciale kaart…']] : []) : (P(pi).hand.length <= 1 ? [['win', '👑 Eindigen als normale kaart (je laatste kaart — blijft O.P)']] : []).concat(opSp.length ? [['spec', '🔎 Zoek: elke speciale kaart / speciale Heatkaart…']] : [], G.lock ? [] : [['joker', 'Joker — Heat +5'], ['2', '2 — Heat +2']], [['as', 'A — rotatie om'], ['7', '7 — combo'], ['8', '8 — overslaan'], ['J', 'Boer — symbool kiezen'], ['K', 'Heer (K) — combo']])) };
        var opAll = opSp.map(function (k) { return ['spec:' + k, '✦ ' + SPEC[k].n + (bCat({ r: 'SP', k: k }) === 3 || SPEC[k].heat ? ' — 🔥 Speciale Heatkaart' + (SPEC[k].heat ? ' (+' + SPEC[k].heat + ')' : '') : ' — Speciale kaart')]; }).sort(function (x, y) { return x[1] < y[1] ? -1 : 1; });
        var opBase = opF.o.filter(function (o) { return o[0] !== 'spec'; });
        q.push({ k: 'f', t: 'O.P — waar verander je in? Zoek in de zoekbalk (' + (opBase.length + opAll.length) + ' mogelijkheden nu)', search: true, o: opBase.concat(opAll) }); // Ricky 13-12: zoekbalk direct met alle kaarten waar O.P op dit moment in kan veranderen
        q.push({ k: 'suit', t: 'O.P als Boer — kies het nieuwe symbool', o: suitOpts(), w: function (a) { return a.f === 'J'; } });
        if (opSp.length) {
          if (false) q.push({ k: 'into', t: 'O.P — in welke kaart verander je? Typ in de zoekbalk (' + opSp.length + ' kaarten)', search: true, o: opSp.map(function (k) { return [k, SPEC[k].n + (bCat({ r: 'SP', k: k }) === 3 || SPEC[k].heat ? ' 🔥 Speciale Heatkaart' + (SPEC[k].heat ? ' (+' + SPEC[k].heat + ')' : '') : ' ✦ Speciale kaart')]; }).sort(function (x, y) { return x[1] < y[1] ? -1 : 1; }), w: function (a) { return a.f === 'spec'; } });
          opSp.forEach(function (k) { specQuestions(pi, { r: 'SP', k: k, id: c.id }, false).forEach(function (x) { var w0 = x.w; x.w = function (a) { if (a.f === 'spec:' + k) { a.into = k; } return (a.f === 'spec' || a.f === 'spec:' + k) && a.into === k && (!w0 || w0(a)); }; q.push(x); }); });
        }
        break;
      }
    }
    return q;
  }

  var HACK = [['onlynormal', 'Alleen normale kaarten (3–6, 9, 10, Q)'], ['nonormal', 'Geen normale kaarten'], ['onlyheat', 'Alleen Heat'], ['noheat', 'Geen Heat'], ['onlyspec', "Alleen speciale kaarten (+ Joker en Ace)"], ['nospec', 'Geen speciale kaarten'], ['onlysuit', 'Alleen symbool …']];
  function hackName() { var h = HACK.filter(function (x) { return x[0] === G.hack.cmd; })[0][1]; return G.hack.cmd === 'onlysuit' ? 'Alleen symbool ' + G.hack.suit : h; }
  var absAns = {}, delAns = {}, srAns = {};
  var TRASH = [['8', 'Alle Achten'], ['combo', 'Alle combo-kaarten (7 en K)'], ['heat', 'Alle Heatkaarten (Joker en 2)'], ['A', "Alle Ace"], ['J', 'Alle Boeren (J)'], ['spheat', 'Alle Speciale Heatkaarten'], ['spec1', 'Precies 1 speciale kaart'], ['suit', 'Alle kaarten van 1 symbool']];
  var OVER = ['jshift', 'jas', 'jverz', 'sniper', 'jshield', 'stopheat', 'j8as', 'j10', 's10shift', 's10verz', 's10shield', 's10as', 's10sniper', 'joker20', 'resetheat'];
  function lockedTxt(list) { var s = {}; (list || []).forEach(function (x) { if (!absorbOk(x)) s[name(x)] = (s[name(x)] || 0) + 1; }); var k = Object.keys(s); return k.length ? ' 🔒 Je ziet hier ook: ' + k.map(function (n) { return n + (s[n] > 1 ? ' ×' + s[n] : ''); }).join(', ') + ' — die mag je niet pakken.' : ''; }
  function absorbOk(x) { return !(isSp(x) && ['op', 'overheat', 'opab'].indexOf(x.k) >= 0); }
  // Super Reset: kies 1, meerdere of alle spelers
  function srQuestions(pi, q, cond) {
    q.push({ k: 'srList', multi: 'any', t: 'Super Reset — wie gaan er terug naar 7 kaarten? Kies 1, meerdere of iedereen (ook jezelf). De laatst gekozen speler is daarna aan de beurt; kies je jezelf, dan speel jij nog een keer.', o: [['all', '🌍 IEDEREEN TEGELIJK (ook jij — behalve Onzichtbare spelers)']].concat(G.players.map(function (x, i) { return [i, x.name + (i === pi ? ' (jij)' : '') + ' · ' + (invis(i) && i !== pi ? '? kaarten, Onzichtbaar — immuun' : x.hand.length + ' kaarten')]; })), w: function (a) { srAns = a; return !cond || cond(a); } });
  }
  function pileOpts() {
    var r = [], seen = 0;
    for (var i = G.pile.length - 1; i >= 0 && seen < 20; i--) { var x = G.pile[i]; if (!absorbOk(x) || (isSp(x) && x.k === 'deck')) continue; /* Ricky 28-12: O.P, Overheat en O.P Ability nooit te pakken */ r.push([x.id, name(x)]); seen++; }
    return r.length ? r : [[-1, 'Niks te pakken']];
  }
  function phoenixCheck() {
    G.players.forEach(function (q, i) {
      var px = abCard(i, 'phoenix'); if (!px || q.hand.length < 15) return;
      hpSync(); var had = q.hand.length;
      q.ab.splice(q.ab.indexOf(px), 1); px.by = i; G.pile.splice(Math.max(0, G.pile.length - 1), 0, px);
      toBottom(i); for (var k = 0; k < 5; k++) { var c = drawOne(randomDeck()); if (c) q.hand.push(c); }
      if (G.hp) G.hpLast[i] = q.hand.length; q.knocked = false;
      say('🔥 PHOENIX — ' + q.name + ' zat op ' + had + ' kaarten: hand onder het maindeck en 5 nieuwe kaarten. Phoenix gaat op het speeldeck.');
    });
  }
  function eyeTop(pi) { if (!hasAb(pi, 'thiefeye')) return null; var d = G.decks[(G.eye && G.eye[pi]) || 0]; return d && d.length ? d[d.length - 1] : null; }
  function beginTurn() {
    czCheck();
    try { hsScan(); hsHeatCheck(); } catch (e) {}
    if (G && G.lastTurnPi !== G.cur) { netRestTick(G.cur); }
    if (G && G.lastTurnPi !== G.cur) { G.lastTurnPi = G.cur; G.turnsOf = G.turnsOf || {}; G.turnsOf[G.cur] = (G.turnsOf[G.cur] || 0) + 1; try { G.hsZ = { pi: G.cur, n: 0 }; if (G.phase === 'heat' && G.heat > 0) hs(G.cur, 'hTgt'); if (G.shTheft != null && G.shTheft !== G.cur) G.shTheft = null; } catch (e) {} } // telt de zetten (sets) per speler
    if (G.lock && G.heatBan == null && G.phase !== 'heat') G.heatBan = G.cur; else if (G.heatBan != null && G.cur !== G.heatBan && G.banPlayed) { G.heatBan = null; G.banPlayed = false; if (G.phase !== 'heat') G.lock = false; } // Ricky 14-12 — Heat Prohibition Window: het verbod blijft tot iemand een geldige kaart heeft gespeeld
    if (!G.heat && G.phase !== 'heat') G.x2done = false;
    if (G.p25slip && G.cur !== G.p25slip.by) G.p25slip = null;
    if (G.phase === 'heat' && G.heat > 0 && hasAb(G.cur, 'noheat') && !(G.lastHeat && G.lastHeat.by === G.cur) && !G.nhSkip) { G.nhSkip = true; say('No Heat: de Heat gaat over ' + P(G.cur).name + ' heen.'); var r0 = passTurn(1); G.nhSkip = false; return r0; }
    if (G.sc != null && G.cur !== G.sc) { G.sc = null; G.scPlays = 0; G.scHeat = null; if (G.multi) G.multi = null; } // Super Combo voorbij zodra iemand anders aan de beurt is
    zeroCheck(); // 25%: de slip geldt alleen voor de beurt direct na het goed raden // nieuwe Heat = 2X weer toegestaan
    if (!G.heat && G.phase !== 'heat' && G.winner == null) G.players.forEach(function (q, i) { // bots: Shine (of Animal als Shine) buiten de beurt om te winnen
      if (!q.bot || i === G.cur || isOut(i) || q.hand.length < 2) return; var sc = q.hand.find(function (x) { return isSp(x) && (x.k === 'shine' || x.k === 'animal'); }), rest = q.hand.length === 2 ? q.hand.find(function (x) { return x !== sc; }) : null;
      if (sc && !(rest && isNormal(rest)) && q.hand.length >= 2 && P(G.cur).hand.length === 1 && foeOf(i, G.cur) && lvl() !== 'easy' && Math.random() < (lvl() === 'legend' ? 0.8 : 0.4)) { var cu1 = G.cur; hooks.later(function () { if (G && G.cur === cu1 && G.cur !== i && G.phase === 'normal' && P(cu1).hand.length === 1) { say('✨ ' + q.name + ' steelt de beurt met Shine — ' + P(cu1).name + ' stond op het punt te winnen.'); shineOut(i, sc.id); } }, (G.opts.speed || 900) * 0.25); return; } // Shine Intelligence: Turn Stealing
      if (sc && rest && isNormal(rest) && Math.random() < 0.6) { var cu0 = G.cur, tu0 = G.turns; hooks.later(function () { if (G && G.cur === cu0 && G.cur !== i && (G.phase === 'normal' || G.phase === 'afterDraw')) shineOut(i, sc.id); }, (G.opts.speed || 900) * 0.3); } });
    if (G) G.turnT = Date.now();
    if (G && G.firstCur == null && G.phase !== 'start') G.firstCur = G.cur; // eerste speler die moest spelen
    if (G && G.postHeat != null && G.postHeat !== G.cur) G.postHeat = null;
    if (G && G.lhBy && G.lhBy.pi !== G.cur) G.lhBy = null; // Lucky Hand-beurt voorbij zodra een ander aan de beurt is
    if (G && G.turnSpBy !== G.cur) { G.turnSp = []; G.turnSpBy = G.cur; if (G.divine !== G.cur) G.divine = null; if (G.lhOP !== G.cur) G.lhOP = null; }
    if (G && G.expl && G.expl.target == null) explTarget();
    if (G && G.phase === 'heat' && G.lastHeat && G.lastHeat.by != null && G.lastHeat.by !== G.cur) G.sentTo = { by: G.lastHeat.by, to: G.cur };
    if (G && G.timeUp && G.winner == null && timeCheck()) return;
    if (G.okSetup != null && G.cur !== G.okSetup) G.okSetup = null;
    if (G.winner != null) return;
    if (G.golemSt === 'dormant' && G.decks.some(function (d) { return !d.length; })) { G.golemSt = 'active'; say('🗿 GOLEM ACTIVE — er is een maindeck leeg: Golem mag nu gespeeld worden (Structural Reset).'); }
    if (G.opts.teamMode && G.capt) teamBotSig();
    phoenixCheck();
    if (G.hp && hpCheck()) return;
    // Vortex: uitgeschakelde spelers slaan hun beurt over (ook in de Heat)
    if (G.koFsz) G.koFsz.turns++;
    var guard = 0;
    while (isPlaced(G.cur) && guard++ < G.players.length * 2) G.cur = nextIdx(G.cur);
    guard = 0;
    if (G.lastCollapse === G.cur && G.prevActor !== G.cur) G.lastCollapse = null;
    while (isOut(G.cur) && guard++ < G.players.length) {
      if (G.vxRd && G.vxRd[G.cur] && G.vortex[G.cur] > 0) { hs(G.cur, 'gemist'); say('🌀 ' + P(G.cur).name + ' zit in de Vortex en slaat over.'); } else if (G.vortex[G.cur] > 0) { hs(G.cur, 'gemist'); G.vortex[G.cur]--; say('🌀 ' + P(G.cur).name + ' zit in de Vortex en slaat over' + (G.vortex[G.cur] ? ' (nog ' + G.vortex[G.cur] + ')' : ' — daarna weer terug') + '.'); }
      G.cur = nextIdx(G.cur);
    }
    G.extraFor = null;
    if (G.ds && !G.ds.race && G.ds.w == null) { G.ds = null; }
    if (G.dzBP != null && G.cur !== G.dzBP) G.dzBP = null;
    if (G.setBy !== G.cur) { G.setBy = G.cur; G.setSp = 0; }
    if (G.noWinFor != null && G.noWinFor !== G.cur) G.noWinFor = null; // de Delete-beurt is voorbij
    if (G.loopBP != null && G.cur !== G.loopBP) G.loopBP = null;
    if (G.heaven && (G.heat > 0 || G.phase === 'heat')) { G.heat = 0; G.phase = 'normal'; G.heatQ = []; G.lastHeat = null; G.sniper = false; G.free = true; say('☁ Heaven State: hier bestaat geen Heat — de Heat vervalt (FSZ).'); }
    if (G.heaven && G.cur === G.heaven.by && ++G.heaven.turns > 2) { G.pile.splice(Math.max(0, G.pile.length - 1), 0, G.heaven.card); G.heaven = null; say('☁ Heaven Realm eindigt — terug naar de gewone states: Heat mag weer.'); }
    [['dz', 'Deathzone'], ['loop', 'Loop']].forEach(function (tz) {
      var T = G[tz[0]]; if (!T || G.cur !== T.by) return;
      T.turns++;
      if (T.turns > 3) {
        G.pile.push(T.card); G.top = T.card; G.free = true; G[tz[0]] = null;
        if (tz[0] === 'dz') { G.dzBP = G.cur; say('☠ BREAKING POINT — ' + P(G.cur).name + ' gooit Deathzone op het speeldeck (FSZ) en speelt nog een keer. Winnen = Deathzone Final Win (3 punten). Abilities werken weer.'); }
        else { G.loopBP = G.cur; say('🔁 BREAKING POINT — ' + P(G.cur).name + ' legt Loop op het speeldeck (FSZ) en speelt nog een keer. Winnen = Loop Final Win (3 punten). Abilities en Heat weer toegestaan.'); }
      }
    });
    if (G.poison && G.poison[G.cur] > 0 && G.heat === 0) { G.poison[G.cur]--; say('☠ Poison: ' + P(G.cur).name + ' pakt eerst 2 kaarten' + (G.poison[G.cur] ? ' (nog 1 beurt)' : ' — Poison is uitgewerkt') + '.'); give(G.cur, 2, 'Poison'); P(G.cur).knocked = false; }
    rtAll(G.cur);
    G.turns = (G.turns || 0) + 1;
    if (G.heat > 0 && G.phase === 'heat' && G.lastHeat && G.lastHeat.by != null && G.lastHeat.by !== G.cur) { var hk = G.heat + ':' + G.lastHeat.by + ':' + G.cur; if (G.sentHk !== hk) { G.sentHk = hk; sentTo(G.cur, G.lastHeat.by, '🔥 Heat ' + G.heat + ' (' + name(G.lastHeat.c) + ')', 'heat'); } }
    if (G.skipNext && G.skipNext[G.cur] && G.heat === 0) { G.skipNext[G.cur] = false; hs(G.cur, 'gemist'); say('⛔ ' + P(G.cur).name + ' slaat zijn beurt over (Heat Graven).'); G.prevActor = G.cur; G.cur = nextIdx(G.cur); return beginTurn(); }
    G.chaos = null; var noC = G.noChaosOnce; G.noChaosOnce = false;
    if (G.opts.dim === 'chaos' && !noC && G.heat === 0 && !G.react && !G.jump) { // Chaos Universe: elke beurt een willekeurige Chaos Regel
      var CR = [['open', 'speel met open hand'], ['extra', 'pak eerst 1 extra card'], ['skip', 'sla deze beurt over'], ['any', 'je mag op alles spelen'], ['double', 'je mag 2 kaarten spelen']];
      var cr = CR[Math.floor(Math.random() * CR.length)], cp = G.cur; G.chaosSkips = G.chaosSkips || 0;
      if (cr[0] === 'skip' && G.chaosSkips >= 2) cr = CR[3];
      say('🎲 CHAOS REGEL voor ' + P(cp).name + ': ' + cr[1] + '.');
      if (cr[0] === 'skip') { G.chaosSkips++; G.prevActor = cp; G.cur = nextIdx(cp); return beginTurn(); }
      G.chaosSkips = 0; G.chaos = { pi: cp, r: cr[0] };
      if (cr[0] === 'open') { G.shown = G.shown || {}; G.shown[cp] = P(cp).hand.map(function (x) { return x.id; }); }
      if (cr[0] === 'extra') give(cp, 1);
    }
    var p = P(G.cur);
    G.drew = false; G.drawn = null; G.graaf = 0; G.ck = 0; G.graafAt = 0; G.startHand = p.hand.length; G.lh = null; G.lhHidden = 0;
    G.phase = G.heat > 0 || G.mustHeat === G.cur ? 'heat' : 'normal';
    if (G.opts.infMode && G.opts.infMode.min && G.infPts && G.winner == null && Date.now() - G.t0 >= G.opts.infMode.min * 60000) return infFinish('tijd', G.infLast ? G.infLast.pi : null, null); // ♾️ tijd op: stand telt (pas na minstens één winst)
    if (G.opts.zeroStart && G.zs1 && G.turnsOf && G.players.every(function (q, i) { return (G.turnsOf[i] || 0) >= 1 || isOut(i); }) && (G.turnsOf[G.cur] || 0) >= 2) { G.zs1 = false; say('0️⃣ SPELERSRONDE 2 — iedereen heeft één keer gespeeld: vanaf nu mag iedereen winnen.'); }
    if (G.opts.zeroStart && !p.hand.length && G.zsForce == null) { var zc = drawOne(randomDeck()); // Zero Hand: met 0 kaarten aan de beurt = 1 kaart pakken, daarna spelen of houden
      if (zc) { p.hand.push(zc); p.knocked = false; G.startHand = 1; if (G.phase !== 'heat') { G.drewN = 1; G.drew = true; G.drawn = zc; G.phase = 'afterDraw'; } say('0️⃣ ZERO HAND — ' + p.name + ' heeft 0 kaarten en pakt 1 kaart' + (G.phase === 'heat' ? ' (de Heat loopt gewoon door).' : ': spelen of houden.')); } }
    G.seq++;
    hooks.render();
    if (G.players.some(function (q, i) { return q.bot && i !== G.cur && hasAb(i, 'blitz'); })) hooks.later(botBlitz.bind(null, G.seq), G.opts.speed * 0.3); // ook tijdens Heat (Ricky 29-12)
    if (G.phase === 'heat' && G.players.some(function (q, i) { return q.bot && q.hand.some(function (x) { return isSp(x) && x.k === 'stopheatx'; }); })) hooks.later(botStopX.bind(null, G.seq), G.opts.speed * 0.4);
    if (G.players.some(function (q, i) { return q.bot && i !== G.cur && q.hand.some(function (x) { return isSp(x) && (x.k === 'freeze' || x.k === 'freezep'); }) && (p.hand.length === 1 || (q.hand.length === 2 && nextIdx(G.cur) === i)); })) hooks.later(botFreeze.bind(null, G.seq), G.opts.speed * 0.2);
    if (G.heat === 0) hooks.later(botAbOut.bind(null, G.seq), G.opts.speed * 0.4);
    if (G.players.some(function (q, i) { return q.bot && hasAb(i, 'moon'); })) hooks.later(botMoon.bind(null, G.seq), G.opts.speed * 0.35);
    if (G.zsForce != null && G.cur === 0) hooks.later(zsOpen.bind(null, G.seq), G.opts.speed * 0.6);
    else if (p.bot) hooks.later(botAct.bind(null, G.seq), G.opts.speed);
  }
  function zsOpen(seq) { // Zero Start: de verplichte openingskaart van speler 1
    if (!G || seq !== G.seq || G.zsForce == null || G.cur !== 0) return; var id = G.zsForce, c = P(0).hand.find(function (x) { return x.id === id; }); G.zsForce = null;
    if (!c) return hooks.render(); say('0️⃣ OPENINGSBEURT — ' + P(0).name + ' speelt de gepakte kaart verplicht op het speeldeck.');
    var za = botChoice(0, c); if (isSp(c) && SPEC[c.k].ab) { var zo = offerOpts(c); if (zo.length) za = { how: zo[zo.length - 1] }; } // een ability gaat als kaart op het speeldeck (verplicht spelen), niet in je ability-zone
    return play(0, id, za);
  }
  // Bots activeren ability-kaarten ook buiten hun beurt (nooit tijdens de Heat)
  function botAbOut(seq) {
    if (!G || seq !== G.seq || G.winner != null || G.react || G.jump || G.heat > 0) return;
    G.players.forEach(function (q, i) {
      if (!q.bot || i === G.cur || G.heat > 0 || G.react) return;
      var c = q.hand.find(function (x) { return isSp(x) && SPEC[x.k].ab && funcOk(x, i); });
      if (c && q.hand.length > 1 && Math.random() < 0.5) activateOut(i, c.id, {});
    });
  }

  // Knock Pressure. Tijdens Heat: te laat kloppen = de Heat pakken + 2 kaarten + beurt voorbij (wint de volgende, dan slip jij)
  function checkKnocks(actor) {
    var heatHit = null;
    G.players.forEach(function (p, i) {
      if (i === actor || p.hand.length !== 1 || p.knocked || invis(i) || isOut(i)) return; // Vortex = tijdelijk uit de game: geen Heat, geen Knock Pressure
      if (G.heat > 0 && heatHit == null) { heatHit = i; return; }
      penalty(i, 2, 'niet geklopt op 1 kaart (Knock Pressure)');
    });
    if (heatHit == null) return false;
    var p = P(heatHit), n = G.heat; if (hasAb(heatHit, 'water') && n > 0) { say('💧 WATER — ' + p.name + ' pakt maar de helft van de Heat: ' + n + ' → ' + Math.floor(n / 2) + ' (+2 straf blijft).'); n = Math.floor(n / 2); }
    for (var k = 0; k < n + 2; k++) { var c = drawOne(randomDeck()); if (c) p.hand.push(c); }
    p.knocked = false; p.last = 'te laat geklopt';
    say(p.name + ' klopte te laat tijdens de Heat: pakt de Heat (' + n + ') + 2 kaarten, beurt voorbij.');
    G.heat = 0; G.lastHeat = null; G.insured = {}; G.shield = {}; G.sniper = false; G.lh = null; G.react = null; G.jump = null; G.heatQ = [];
    G.phase = 'normal'; G.lock = true; G.heatBan = heatHit; G.banPlayed = false; deckState();
    say('Heat op Heat verboden: ' + P(nextIdx(heatHit)).name + ' mag geen Heat starten (Bound/Free State geldt). Wint hij, dan slipt ' + p.name + '.');
    G.prevActor = heatHit; G.cur = nextIdx(heatHit); beginTurn();
    return true;
  }
  function knock(pi, sym) {
    var p = P(pi);
    if (p.hand.length !== 1) { if (!p.bot) { give(pi, 2, 'kloppen zonder op 1 kaart te staan is valse informatie'); if (pi === G.cur && G.winner == null && G.phase === 'heat' && G.heat > 0 && !G.react && !G.jump) { say('Klopregel: vals geklopt in de Heat — ' + p.name + ' pakt ook de Heat en de beurt is voorbij.'); loseHeat(pi); if (G.cur === pi && G.winner == null) passTurn(1); } else if (pi === G.cur && G.winner == null) passTurn(1); else hooks.render(); } return; }
    if (p.knocked) return;
    p.knocked = true; p.last = 'klop klop klop';
    say(p.name + ': *klop klop klop* — «Last Card!»');
    hooks.render();
  }
  // Bot-niveau: 'easy' (Makkelijk), 'normal' (Normaal), 'legend' (Legend — speelt met de Heataskills)
  function lvl() { return (G && G.opts && G.opts.lvl) || 'normal'; }
  function knockP() { return lvl() === 'easy' ? 0.75 : lvl() === 'legend' ? 1 : 0.92; }
  function botKnock(pi) { var p = P(pi); if (p.bot && p.hand.length === 1 && !p.knocked && !invis(pi) && Math.random() < knockP() * (styleOf(pi) === 'bluff' ? 0.88 : 1)) knock(pi); } // Onzichtbaar: hoeft niet te kloppen (Cold Win)

  // ---------- kaart spelen ----------
  // 🤖 Eigen bots (Ricky 15-12): elke bot met een eigen geheugen leert van wat hij ziet — van jou (gewicht 1) en van de andere spelers aan tafel (gewicht 0,5)
  function memRec(M, sit, c, w, ans) { M.p = M.p || {}; var o = M.p[sit] = M.p[sit] || { _n: 0 }, k = lKind(c); o._n += w; o[k] = (o[k] || 0) + w; M.n = (M.n || 0) + w; if (isSp(c) && ans && ans.how && ans.how !== 'func') M.sac = (M.sac || 0) + w; }
  function play(pi, cardId, ans) {
    var BM = G && G.opts.botMem, oc = BM && G.winner == null ? P(pi).hand.find(function (x) { return x.id === cardId; }) : null, osit = oc ? lSit(pi) : null;
    var r = play0(pi, cardId, ans);
    if (r && oc) { var hum = !P(pi).bot; G.memPlays = G.memPlays || []; if (G.memPlays.length < 600) G.memPlays.push({ pi: pi, sit: osit, k: oc, hum: hum });
      Object.keys(BM).forEach(function (j) { if (+j === pi || !BM[j]) return; var M = BM[j]; memRec(M, osit, oc, hum ? 1 : 0.5, ans); M.from = M.from || { me: 0, bots: 0 }; if (hum) M.from.me++; else M.from.bots++; }); }
    return r;
  }
  // na het potje: de zetten van de winnaar tellen extra mee voor elke bot (zo leren ze wat werkt)
  function memLearnWin() { var BM = G && G.opts.botMem; if (!BM || G.winner == null || G.memDone) return; G.memDone = 1; (G.memPlays || []).forEach(function (x) { if (x.pi !== G.winner) return; Object.keys(BM).forEach(function (j) { if (BM[j]) memRec(BM[j], x.sit, x.k, 1, null); }); }); }
  function play0(pi, cardId, ans) {
    if (G && G.hpq) return false; // wacht op de HP+-keuze
    if (G && (G.bingo || G.race || G.bix || G.guess25 || G.light || G.invisQ || G.awakeQ || G.crev || G.tswap || (G.ds && G.ds.race))) return false;
    if (G && !(ans && ans.hk === 'off') && G.hack && G.hack.by !== pi && pi === G.cur && G.winner == null) { var hf = P(pi).hand.find(function (x) { return x.id === cardId && isSp(x) && (x.k === 'shuffle' || x.k === 'op'); }); if (hf) { var hbf = G.hack.by; G.hack = null; say('💻 ' + name(hf) + ' schakelt alles uit — het Hacker-commando van ' + P(hbf).name + ' eindigt (Ricky 15-12: Shuffle en O.P mag je altijd gooien in Hacker).'); } }
    if (G && ans && ans.hk === 'off' && G.hack && G.hack.by !== pi && pi === G.cur && G.winner == null) { // Hacker Counter Protocol
      var hp0 = P(pi), hc0 = hp0.hand.find(function (x) { return x.id === cardId && isSp(x) && ['hacker', 'human', 'op', 'shuffle'].indexOf(x.k) >= 0; });
      if (hc0) { hp0.hand.splice(hp0.hand.indexOf(hc0), 1); hc0.by = pi; G.pile.splice(Math.max(0, G.pile.length - 1), 0, hc0); var hb0 = G.hack.by; G.hack = null;
        say('💻 HACKER SHUTDOWN — ' + hp0.name + ': «Hacker, ik schakel ' + (hc0.k === 'op' ? 'jou' : 'Hacker') + ' uit.» ' + name(hc0) + ' is opgeofferd. Het Hacker-commando van ' + P(hb0).name + ' eindigt — terug naar Normal State. Freeze State Zone: de volgende speler kan niet direct profiteren.');
        G.free = false; G.prevActor = pi; G.cur = nextIdx(pi); beginTurn(); return true; }
    }
    if (G && G.sentTo && pi !== G.sentTo.to) G.sentTo = null; // iemand anders kwam ertussen
    if (G && G.assistBy && pi !== G.assistBy.to) G.assistBy = null;
    if (G && G.expl && G.expl.target != null && pi !== G.expl.by) { G.expl = null; say('💥 ' + P(pi).name + ' verdedigt — de Explosion is uitgewerkt.'); }
    if (G.winner != null || G.jump || G.react) return false;
    var p = P(pi), c = p.hand.find(function (x) { return x.id === cardId; });
    if (!c || pi !== G.cur || G.phase === 'chooseSuit') return false;
    ans = ans || {}; G.skipLast[pi] = false; G.revLast[pi] = false;
    if (G.mustHeat === pi && isSp(c) && ans.how === 'A') ans.how = 'JK';
    G.mustHeat = null; G.srPrev = G.shiftRev || null; G.shiftRev = null;
    if (G.chaos && G.chaos.pi === pi) G.chaos.played = true;
    if (G.shineBy != null && G.shineBy !== pi) G.shineBy = null;
    if (G.sniper && G.phase === 'heat' && isSp(c)) { // tegen Sniper / 10 Sniper nooit Ace
      if (ans.how === 'A') ans.how = 'func';
      if (ans.mode === 'as') ans.mode = 'joker';
      if (c.k === 'op' && ans.f === 'as') ans.f = 'stopheat';
      if (c.k === 'overheat' && SNIPER_INTO.indexOf(ans.into) < 0) ans.into = 'stopheat';
    }
    if (G.explForce !== c.id && !legal(pi, c)) { say(p.name + ' speelt ' + name(c) + ' — mag niet. Kaart terug.'); penalty(pi, 2, 'verkeerde kaart gespeeld'); passTurn(1); return true; }
    if (p.hand.length === 1 && !p.knocked && !invis(pi)) { penalty(pi, 2, 'laatste kaart gespeeld zonder te kloppen'); passTurn(1); return true; }
    if (checkKnocks(pi)) return true;
    // balansdata: welke kaarten worden gespeeld, en door wie
    var sk = isSp(c) ? c.k : isNormal(c) ? 'N' : c.r; G.stat = G.stat || { pl: {}, pp: {}, off: {} };
    if (isSp(c) && (!ans || !ans.how || ans.how === 'func')) { if (G.turnSpBy !== pi) { G.turnSp = []; G.turnSpBy = pi; } G.turnSp.push(c.k); } // Win States: welke speciale kaarten gebruikte je deze beurt
    G.stat.pl[sk] = (G.stat.pl[sk] || 0) + 1; var spp = G.stat.pp[pi] = G.stat.pp[pi] || {}; spp[sk] = (spp[sk] || 0) + 1;
    try { hs(pi, 'zet'); if (!G.hsZ || G.hsZ.pi !== pi) G.hsZ = { pi: pi, n: 0 }; G.hsZ.n++; hsMax(pi, 'zetMax', G.hsZ.n); if (G.phase === 'heat' && G.heat > 0) { G.hsDef = G.hsDef || {}; G.hsDef[pi] = 1; hs(pi, 'hDef'); } } catch (e) {}
    if (isSp(c) && ans.how && ans.how !== 'func') G.stat.off[sk] = (G.stat.off[sk] || 0) + 1;
    if (isSp(c) && SPEC[c.k].ab && (!ans.how || ans.how === 'func') && funcOk(c)) {
      var ae = { pi: pi, c: c, ans: ans, abil: true };
      if (G.players.some(function (q, i) { return abReact(i, pi).length; })) return openReact(ae);
      return activate(pi, c, ans);
    }
    var func = isSp(c) && (!ans.how || ans.how === 'func'), xs = {};
    if (func && G.phase !== 'heat' && bk(c.k) === 'cloon') xs.src = cloneSrc();
    if (func && G.phase !== 'heat' && bk(c.k) === 'dief') xs.steal = stealSrc();
    hpSync(); p.hand.splice(p.hand.indexOf(c), 1); if (G.hp) G.hpLast[pi] = p.hand.length;
    G.glassPrev = { top: G.top, free: G.free, suit: G.suit };
    if (G.setBy !== pi) { G.setBy = pi; G.setSp = 0; }
    if (isSp(c) && !SPEC[c.k].ab) { G.setSp = (G.setSp || 0) + 1; if (G.setSp === 3) say('⛓️ MOPA CHAIN — ' + p.name + ' speelt 3 speciale kaarten achter elkaar: chaos voor de tafel, controle voor zichzelf.'); } // Lore #3
    c.by = pi; c.sacr = false; G.pile.push(c); G.top = c; G.free = false; if (!isSp(c) && c.s !== '★') G.suit = c.s;
    if (G.phase === 'heat' || isHeatBasic(c) || (isSp(c) && SPEC[c.k].heat)) G.heatCards.push(c);
    p.last = name(c); G.lh = null;
    if (p.hand.length === 1) p.knocked = false;
    botKnock(pi);
    var was = G.phase;
    say(p.name + ' speelt ' + name(c) + (isSp(c) ? ' ✦' : '') + '.');
    var eff = { pi: pi, c: c, ans: ans, was: was, startHand: G.startHand, src: xs.src, steal: xs.steal };
    if (canReact(pi, c, ans)) return openReact(eff);
    return resolve(eff);
  }

  // Ability activeren («Ik activeer»): kaart gaat voor je op tafel, je beurt gaat gewoon door
   var AB_TXT = { hpplus: '1x: verlies je een Heat, dan mag je HP+ gebruiken — je pakt niks en de Heat gaat naar je HP (Heat 10 = +10 HP).', divinehand: 'Eindig je met een functiekaart of speciale kaart (Fast Finish), dan pak je maar 1 kaart in plaats van 2.', water: 'Moet jij Heat pakken, dan pak je maar de helft (altijd naar beneden afgerond: 9 → 4).', abcancel: 'Vanaf nu mag je op je eigen beurt een Ability van een andere speler uitschakelen: wijs speler + Ability aan, beide kaarten gaan op het speeldeck en je beurt is voorbij.', explosion: 'In de Heat (of als je Heat start) gooi je al je Heat in één keer + Explosion (telt als Joker). Pakt het doelwit de Heat direct, dan is het speeldeck een Free State Zone voor jóu (1x).', phoenix: 'Zit je op 15 kaarten of meer, dan wordt je hand automatisch 5 nieuwe kaarten (1x).', thiefeye: 'Je ziet altijd de bovenste kaart van één maindeck naar keuze.', doubleedge: 'Verlies je de Heat, dan pakt wie jou aanviel de helft (2x).', sun: 'Verlies je de Heat, dan verdwijnt hij volledig en speel je nog een keer (1x).', moon: '3x extra Jump In op een normale kaart (zelfde cijfer + symbool), ook buiten het gewone Jump In-moment. Jump In kan alleen op normale kaarten.', poison: 'Kies een speler: hij moet 2 beurten lang eerst 2 kaarten pakken.', star: 'Laadt op bij elk Heat-moment; na 3 ladingen keert de volgende verloren Heat terug naar de afzender.', lucky: 'In de Heat 3 verborgen Lucky Hands (max 3, daarna uitgewerkt).', ladder: 'Mag de combo of het Symbool van een buurman doorbreken.', onzicht: 'Niet meer te targeten, kaartaantal verborgen, hoeft niet te kloppen.', blitz: 'Mag 1x buiten de beurt ingrijpen (niet bij de speler direct na hem).', plus1: '+1 punt bij winst.', ghost: 'Niemand kan van hem stelen, cancelen of klonen.', skip: 'Mag om de beurt zijn eigen beurt overslaan, ook in de Heat.', noheat: 'Immuun voor Heat van anderen.', life: 'Na zijn winst speelt hij door met 7 nieuwe kaarten.', net: 'Pakt bij een verloren Heat maar de helft (elke 2e Heatkaart weg).', muur: 'Beschermd tot 20 Heat.', jumpinx: 'Na een Jump In mag hij nog een kaart spelen.', aura2: '+2 punten bij winst.', healing: 'Na een verloren Heat van 25+ hand terug naar 7 (max 2x).', reverse: "Ace van anderen draaien de rotatie niet meer om.", mirror: 'Symbool-match wordt kleur-match (rood ♥♦, zwart ♠♣).', excuse: '3 charges: elke charge vangt een persoonlijke fout op.' };
  function activate(pi, c, ans) {
    var p = P(pi);
    if (c.k === 'opab') { var opts = Object.keys(SPEC).filter(function (x) { return SPEC[x].ab && x !== 'opab' && fase(x) <= G.maxF; }); c.as = ans && ans.as && opts.indexOf(ans.as) >= 0 ? ans.as : opts[Math.floor(Math.random() * opts.length)]; say('O.P Ability verandert in ' + SPEC[c.as].n + '.'); }
    var kk = c.as || c.k;
    if (kk === 'lucky') c.ch = 3; if (kk === 'excuse') c.ch = 3; if (kk === 'healing') c.ch = 2;
    p.hand.splice(p.hand.indexOf(c), 1); p.ab.push(c); p.last = 'activeert ' + SPEC[c.k].n;
    if (p.hand.length === 1) p.knocked = false;
    say('✨ ' + p.name + ': «Ik activeer ' + SPEC[c.k].n + '!» ' + (AB_TXT[kk] || ''));
    if (kk === 'poison') { var pt = ans && ans.target != null && ans.target !== pi && !invis(ans.target) ? ans.target : pickT(pi); G.poison = G.poison || {}; G.poison[pt] = 2; say('☠ POISON op ' + P(pt).name + ': 2 beurten lang eerst 2 kaarten pakken, dan pas spelen.'); }
    botKnock(pi);
    if (pi !== G.cur) { hooks.render(); return true; }
    G.seq++; hooks.render();
    if (p.bot || P(G.cur).bot) hooks.later(botAct.bind(null, G.seq), G.opts.speed * 0.6);
    return true;
  }
  // Ability activeren buiten je beurt (niet tijdens Heat)
  function activateOut(pi, cardId, ans) {
    if (!G || G.winner != null || G.react || G.jump || G.heat > 0 || pi === G.cur) return false;
    var c = P(pi).hand.find(function (x) { return x.id === cardId; });
    // Ricky 18-12 (Bible Bix): Deathzone activeer je als een ability — ook buiten je beurt (niet in de Heat), ook al is het een trapkaart.
    // De activator neemt de beurt over: iedereen naar 1 kaart, zijn Boer op het speeldeck, de speler vóór hem kiest het symbool, daarna is hij aan de beurt.
    if (c && isSp(c) && c.k === 'deathzone') { if (G.phase !== 'normal' || G.mustHeat || !funcOk(c, pi)) return false; say('☠ ' + P(pi).name + ': «Ik activeer Deathzone!» (buiten zijn beurt)'); G.cur = pi; G.prevActor = pi; G.drew = false; return play(pi, c.id, ans || {}); }
    if (!c || !isSp(c) || !SPEC[c.k].ab || !funcOk(c, pi)) return false;
    return activate(pi, c, ans || {});
  }
  function resolve(eff) {
    if (eff.reChain) return finishCancel(eff.reChain, eff.pi);
    if (eff.crev) return finishCancel(eff.crev, eff.pi); // niemand cancelde de Cancel: de Cancel blijft staan
    if (eff.exo) return exoFinish(eff.pi, eff.mini);
    if (eff.abil) return activate(eff.pi, eff.c, eff.ans);
    var pi = eff.pi, c = eff.c, p = P(pi), was = eff.was;
    // Laatste kaart weg?
    if (p.hand.length === 0) {
      if (G.noWinFor === pi) { G.noWinFor = null; say('Na Delete mag je niet direct winnen.'); give(pi, 2); }
      else if (isWin(c) && was !== 'heat' && !(isSp(c) && ((eff.ans.f && eff.ans.f !== 'win') || (eff.ans.how && eff.ans.how !== 'func')))) return win(pi, was, c);
      else if (isSp(c) && (c.k === 'stopheat' || c.k === 'op')) { say('DIVINE STAND — ' + name(c) + ' als laatste kaart overleeft: ' + p.name + ' pakt maar 1 kaart.'); give(pi, 1); G.divine = pi; hs(pi, 'divine'); }
      else if (hasAb(pi, 'divinehand')) { say('🙌 DIVINE HAND — ' + name(c) + ' is geen winkaart (Fast Finish), maar ' + p.name + ' heeft Divine Hand: hij pakt maar 1 kaart in plaats van 2 — een extra kans om alsnog te winnen.'); G.ff = G.ff || {}; G.ff[pi] = (G.ff[pi] || 0) + 1; rtAdd(pi, 'divinehand'); give(pi, 1); }
      else { say('🎭 FALSE FINISH — ' + name(c) + ' is geen winkaart. ' + p.name + ' pakt 2 kaarten en speelt door. Geen overtreding: een situatie of tactiek — lijkt hij nu kwetsbaar, of kan hij nog verdedigen en aanvallen?'); G.ff = G.ff || {}; G.ff[pi] = (G.ff[pi] || 0) + 1; give(pi, 2); }
    }
    if (isSp(c) && eff.ans.how && eff.ans.how !== 'func') {
      c.sacr = true; // Ricky 26-12: opgeofferde kaarten mag Net niet pakken
      var off = virtual(c, eff.ans.how, eff.ans.how === 'A' || eff.ans.how === 'JK' ? null : (G.suit || SUITS[0])); G.top = off; // Ricky 14-12: opgeofferd als Ace of Joker = zonder symbool — de A is er alleen voor dat moment
      say(p.name + ' offert ' + name(c) + ' op als ' + (eff.ans.how === 'JK' ? 'Joker' : "Ace") + '.'); sttSay(pi);
      if (c.k === 'op') say('💡 TIP: gooi O.P nooit als A of Joker — dat is de grootste verspilling in Heatabix (amateurzet).');
      var hw = hotWeight(c); if (hw) { G.hot = G.hot || {}; G.hot[pi] = (G.hot[pi] || 0) + hw; if (hw >= 2) say('🔥 ' + p.name + ' offert een sterke kaart op — of hij heeft geen keus, of hij heeft nog sterkere kaarten. ' + p.name + ' is HEET.'); }
      return basic(pi, off, was, {});
    }
    if (isSp(c)) return special(eff);
    return basic(pi, c, was, eff.ans);
  }
  // Cancel / Cancel+ op een ability-activatie (buren met Cancel, iedereen met God)
  function abReact(ri, from) {
    var o0 = abReact0(ri, from);
    if (ri !== from && !isOut(ri) && (ri === nbr(from, 1) || ri === nbr(from, -1))) { var dd = P(ri).hand.find(function (x) { return isSp(x) && x.k === 'opdestroy'; }); if (dd) o0 = o0.concat([['destroy', dd.id, 'O.P Destroy op de ability']]); }
    return o0;
  }
  function abReact0(ri, from) {
    if (ri === from || isOut(ri) || hasAb(from, 'ghost')) return [];
    var h = P(ri).hand, o = [], nb = ri === nbr(from, 1) || ri === nbr(from, -1);
    var cc = h.find(function (x) { return isSp(x) && x.k === 'cancel'; }), gg = h.find(function (x) { return isSp(x) && x.k === 'god'; });
    var dd = h.find(function (x) { return isSp(x) && x.k === 'dief'; }), dv = h.find(function (x) { return isSp(x) && x.k === 'devil'; });
    // Ricky 27-12: met Dief, Dief+ of Devil kan niemand een ability stelen — alleen Ability Dief kan dat. Ligt een ability-kaart zonder functie op het speeldeck, dan mag Dief hem wel pakken (stealSrc).
    // Ricky 14-12: normale Cancel kan geen ability cancelen — alleen speciale kaarten en Heat. Daarvoor bestaat de Ability Card «Ability Cancel».
    if (gg) o.push(['cancelplus', gg.id, 'God: Cancel+']);
    var cp = h.find(function (x) { return isSp(x) && x.k === 'cancelp'; }), dp = h.find(function (x) { return isSp(x) && x.k === 'diefp'; });
    if (cp) o.push(['cancelplus', cp.id, 'Cancel+']);
    return o;
  }

  // effect van normale kaarten en functiekaarten (ook voor Abyss/O.P-vormen)
  function basic(pi, c, was, ans) {
    var p = P(pi);
    lcdTag(pi, c, was);
    if (noHeatRules() && was !== 'heat' && (c.r === 'JK' || c.r === '2')) { G.lock = false; say(c.r === 'JK' ? 'Joker — geen Heat in deze mode: op een Joker mag alles.' : '2 — geen Heat in deze mode, gewoon een kaart.'); return afterPlay(pi, c, 1); }
    if (G.opts.blitz && ['A', '7', '8', 'K'].indexOf(c.r) >= 0) { G.lock = false; return afterPlay(pi, c, 1); } // Blitz Mode: functiekaarten verliezen hun functie (Boer niet)
    banClear(pi); // Ricky 13-12: Heat op Heat — de verliezer blijft onder het Heat-verbod zolang hij zelf speelt (ook bij extra beurten / 1 tegen 1)
    if (was === 'heat') {
      if (c.r === 'A') {
        shieldAce(pi);
        var sr = G.srPrev; G.srPrev = null;
        if (sr && sr.to === pi && sr.from !== pi && !isOut(sr.from) && (!ans || ans.rev !== 'time') && !revBlock(pi)) { // Shift Reversal: terug naar de afzender
          var ln = (sr.n || 0) + 1; G.shiftRev = { from: pi, to: sr.from, n: ln }; hs(pi, 'hloop');
          say("♾️ HEATLOOP — " + P(pi).name + " stuurt de Heat (" + G.heat + ') met Ace terug naar de afzender: ' + P(sr.from).name + '.' + (ln >= 2 ? ' HEATLOOP ' + ln + 'x — wie houdt het het langst vol?' : ''));
          G.prevActor = pi; G.cur = sr.from; beginTurn(); return true;
        }
        if (!revBlock(pi)) { G.dir *= -1; say((sr ? "🔒 Ace ROTATION LOCK — " : '') + "Ace — tijd terug, de Heat (" + G.heat + ') gaat de andere kant op' + (sr ? ', nooit mee met de Shift.' : '.')); } return passTurn(1);
      }
      G.heat += heatValue(c); G.lastHeat = { c: realTop(), v: heatValue(c), by: pi }; say('Heat staat op ' + G.heat + ' — ' + heatLv(G.heat).n + '.'); G.sniper = false; return passTurn(1);
    }
    if (c.r === 'JK' || c.r === '2') { G.heatStart = pi; G.heat = heatValue(c); G.lastHeat = { c: realTop(), v: heatValue(c), by: pi }; G.phase = 'heat'; if (G.opts.survival) { G.heat += 2; } say('HEAT! ' + G.heat + ' kaarten op het spel.' + (G.opts.survival ? ' (Survival: +2)' : '')); G.bersN = G.bersBy === pi ? (G.bersN || 0) + 1 : 1; G.bersBy = pi; if (G.bersN === 3) say('😤 HEAT BERSERKER STATE — ' + P(pi).name + ' start Heat na Heat zonder plan. Iedereen krijgt meer kaarten… en iemand anders wint vaak.'); G.heatStart = pi; sttSay(pi); return passTurn(1); }
    if ((c.r === 'A' || c.r === '8') && G.blitzBy === pi && !(G.heat > 0)) { say('⚡ Blitz verandert de beurt, niet de rotatie — de ' + (c.r === 'A' ? 'A draait niets om' : '8 slaat niemand over') + '.'); return afterPlay(pi, c, 1); } // Ricky 14-12
    if (c.r === 'A') { if (revBlock(pi)) return afterPlay(pi, c, 1); G.dir *= -1; say('Rotatie om — nu ' + (G.dir === 1 ? 'Heatflow' : 'HeatBack') + '.' + (G.players.length >= 3 && !G.lock ? ' 🔄 HEAT ROTATION SWITCH: ' + P(pi).name + ' verdedigt nu ' + P(nextIdx(pi)).name + ', ' + P(nextIdx(pi, 1, -G.dir)).name + ' verdedigt nu ' + P(pi).name + '.' : ''));
      if (c.virt && G.phase !== 'heat') { G.free = true; say('🔓 ACE SACRIFICE — ' + c.virt + ' is opgeofferd: symbool en cijfer zijn weg, dus het speeldeck is een Free State Zone — de volgende speler mag alles spelen (een normale A bindt wél aan symbool/cijfer).'); } // Ricky 29-12: opgeofferd = altijd vrijheid van spelen, ook direct na een Heat // Ricky 12-12: Ace Sacrifice — The Reverse Time Advantage
      if (duo()) { say('1 tegen 1 — Ace: ' + P(pi).name + ' mag nog een keer spelen.'); return afterPlay(pi, c, 2); } // Ricky 07-12: in een tiebreak (1 tegen 1) geven A en 8 een extra beurt
      return afterPlay(pi, c, 1); }
    if (c.r === '8') {
      var v8 = nextIdx(pi); hs(v8, 'gemist'); say(P(v8).name + ' slaat een beurt over.' + (duo() ? ' 1 tegen 1 — ' + P(pi).name + ' mag nog een keer spelen.' : '')); var r8 = afterPlay(pi, c, 2);
      if (G.winner == null && !G.jump && G.cur !== v8) { G.skip8 = { victim: v8, by: pi, cur: G.cur, turns: G.turns, seq: G.seq }; var s8 = G.seq;
        if (P(v8).bot && canShieldEscape(v8) && (P(v8).hand.length <= 3 || Math.random() < 0.25)) hooks.later(function () { if (G && G.seq === s8) shieldEscape(v8); }, (G.opts.speed || 900) * 0.4); }
      return r8;
    }
    if (c.r === 'J') {
      var s = ans && ans.suit ? ans.suit : p.bot ? botSuit(pi) : null;
      if (s) { G.suit = s; say('Nieuw symbool: ' + s + '.'); return afterPlay(pi, c, 1); }
      G.phase = 'chooseSuit'; hooks.render(); return true;
    }
    if (c.r === '7' || c.r === 'K') {
      G.ck = (G.ck || 0) + 1; // Ricky 21-12: elke 7 of K geeft recht op precies 1 extra card (graven)
      G.phase = 'combo'; G.free = false; G.seq++; hooks.render(); // Ricky 13-12: in een combo moet elke kaart op symbool en/of cijfer matchen (♥K-♠K-♠7-♥7), ook als je in een Free State begon
      if (G.players.some(function (q, i) { return i !== pi && q.bot && hasAb(i, 'ladder'); })) hooks.later(botLadder.bind(null, G.seq), G.opts.speed * 0.3);
      if (p.bot) hooks.later(botAct.bind(null, G.seq), G.opts.speed * 0.8);
      return true;
    }
    return afterPlay(pi, c, 1);
  }

  function revBlock() { return false; }
  // Reverse (ability): om de beurt het effect van een Ace gebruiken (ook in de Heat als hij al actief is)
  function canReverse(pi) { return !!G && pi === G.cur && hasAb(pi, 'reverse') && !G.revLast[pi] && !G.react && !G.jump && !G.lh && !G.drew && G.winner == null && G.mustHeat == null && (G.phase === 'normal' || G.phase === 'heat') && !G.sniper; }
  function reverseTurn(pi) {
    if (!canReverse(pi)) return false;
    G.revLast[pi] = true; G.dir *= -1;
    say('🔄 REVERSE: ' + P(pi).name + " gebruikt het Ace-effect — " + (G.heat ? 'tijd terug, de Heat (' + G.heat + ') gaat de andere kant op.' : 'de rotatie draait om.'));
    return passTurn(1);
  }
  function virtual(c, r, s) { return { r: r, s: s || '★', id: c.id, virt: SPEC[c.k].n }; }
  function extraTurn(pi, why) { say((why || 'Extra beurt') + ' — ' + P(pi).name + ' speelt nog een keer.'); G.free = true; G.cur = pi; G.prevActor = pi; beginTurn(); return true; }
  function fszPass(steps) { G.free = true; return passTurn(steps || 1); }
  function realTop() { return G.pile[G.pile.length - 1]; }
  function banClear(pi) { // een geldig gespeelde kaart (normaal, functie, speciaal, trap, multi, rare) breekt het Heat-verbod — maar de verliezer mag zelf niet meteen weer Heat
    if (!G.lock) return; if (G.heatBan == null || pi !== G.heatBan) { G.lock = false; G.heatBan = null; G.banPlayed = false; } else G.banPlayed = true;
  }
  function deckState() { // Ricky 13-12 — Played Deck States: na verloren Heat bepaalt de bovenste kaart Bound of Free State
    var rt = realTop(), bound = !!rt && !isSp(rt) && rt.r !== 'JK' && !rt.virt;
    G.free = !bound; if (bound) { G.top = rt; G.suit = rt.s; }
    say(bound ? '🔒 BOUND STATE — bovenop ligt ' + name(rt) + ': speel op ' + rt.s + ' of ' + rt.r + ', een Boer, een toegestane speciale kaart, of zeg «Can’t play».' : '🔓 FREE STATE — bovenop ligt ' + (rt ? name(rt) : '—') + ' (niet symboolgebonden): kies een toegestane kaart naar keuze.');
    return bound;
  }
  // Net (ability): na een Heat mag je 1 Heatkaart uit die Heat van het speeldeck pakken — om de ene Heat
  // O.P Destroy op de Heat: alle Heat-kaarten uit het spel (tot de ronde gewonnen is), Heat op 0, niemand pakt
  function destroyHeat(who, extra) {
    var hcs = G.heatCards.filter(function (x, ix, arr) { return arr.indexOf(x) === ix && G.pile.indexOf(x) >= 0 && !(isSp(x) && x.k === 'opdestroy'); });
    hcs.forEach(function (x) { G.pile.splice(G.pile.indexOf(x), 1); if ((G.destroyed || []).indexOf(x) < 0) G.destroyed = (G.destroyed || []).concat([x]); });
    G.heatCards = []; G.heatQ = [];
    var h = G.heat; G.heat = 0; endHeat('O.P Destroy'); G.phase = 'normal';
    var nn = hcs.length + (extra || 0); say('💥 De Heat' + (h ? ' (' + h + ')' : '') + ' is vernietigd: ' + nn + ' Heat-kaart' + (nn === 1 ? '' : 'en') + ' uit het spel, niemand pakt.');
    if (G.pile.length) G.top = G.pile[G.pile.length - 1];
  }
  function heatOver() {
    try { hsHeatEnd(); } catch (e) {}
    G.heatSeqN = (G.heatSeqN || 1) + 1;
    G.x2done = false; G.shAce = {}; G.heataChant = false;
    G.players.forEach(function (q) { (q.ab || []).forEach(function (x) { if (x.k === 'lucky') x.ch = 3; }); }); // Ricky 28-12: Lucky Hand weer 3x na elke Heat
    G.heatNo++;
    G.players.forEach(function (q, i) { var st = abCard(i, 'star'); if (st && (st.ch || 0) < 3) { st.ch = (st.ch || 0) + 1; if (st.ch === 3) say('⭐ Star van ' + q.name + ' is vol geladen (3/3): de volgende Heat die hij verliest keert terug.'); } });
    // NET (Ricky 26-12): je krijgt niet de hele Heat, alleen de kaart die je kiest — een 2, een Joker of een Speciale Heatkaart, behalve Overheat en behalve opgeofferde kaarten
    var pool = G.heatCards.filter(function (x, ix, arr) { return arr.indexOf(x) === ix && G.pile.indexOf(x) >= 0 && !x.virt && !x.sacr && (x.r === '2' || x.r === 'JK' || (isSp(x) && bCat(x) === 3 && x.k !== 'overheat')); });
    G.heatCards = [];
    G.players.forEach(function (q, i) {
      if (!hasAb(i, 'net') || !pool.length || (G.netRest && G.netRest[i]) || isOut(i)) return;
      pool.sort(function (x, y) { return heatValue(y) - heatValue(x); });
      if (!q.bot) { G.netOffer = G.netOffer || {}; G.netOffer[i] = { ids: pool.map(function (x) { return x.id; }), heatNo: G.heatNo }; say('🕸 NET: ' + q.name + ' mag zelf kiezen welke Heat-kaart hij uit deze Heat pakt — of niets.'); return; } // Ricky 06-12: zelf kiezen, ook niets pakken mag
      if (q.hand.length > 5) { say('🕸 NET: ' + q.name + ' pakt bewust niets uit deze Heat.'); return; }
      var x = pool.shift(); G.pile.splice(G.pile.indexOf(x), 1); q.hand.push(x); q.knocked = false; G.netLast[i] = G.heatNo; netUsed(i);
      say('🕸 NET: ' + q.name + ' pakt ' + name(x) + ' uit deze Heat van het speeldeck.');
    });
  }
  function endHeat(why) { G.expl = null; G.shiftRev = null; G.srPrev = null; if (G.heat || G.heatCards.length) heatOver(); G.mustHeat = null; G.lastHeat = null; if (G.heat) say(why + ' — de Heat (' + G.heat + ') vervalt, niemand pakt.' + (G.heatQ.length ? ' Ook de wachtende Heat van 10 Shift vervalt.' : '')); G.heat = 0; G.insured = {}; G.shield = {}; G.sniper = false; G.lock = false; G.heatQ = []; }

  function trapsOff(why) {
    if (G.loop) { G.pile.splice(Math.max(0, G.pile.length - 1), 0, G.loop.card); G.loop = null; say('🔁 Loop eindigt (' + why + ') — abilities en Heat weer toegestaan.'); }
    if (G.dz) { G.pile.splice(Math.max(0, G.pile.length - 1), 0, G.dz.card); G.dz = null; say('☠ Deathzone eindigt (' + why + ').'); }
    if (G.heaven) { G.pile.splice(Math.max(0, G.pile.length - 1), 0, G.heaven.card); G.heaven = null; say('☁ Heaven Realm eindigt (' + why + ') — Heat mag weer.'); } // Ricky 12-12: bij Shuffle werken alle trapkaarten uit
    if (G.blood) { bloodEnd(); say('🩸 Blood eindigt (' + why + ') — niemand is nog verbonden.'); }
    if (G.ds) { G.ds = null; }
  }
  function special(eff) {
    if (eff.ans && !eff.bunkChk) { eff.bunkChk = 1; var bk0 = eff.c.k, bt = [eff.ans.target, eff.ans.target2].find(function (t) { return t != null && t !== eff.pi && G.players[t] && hasAb(t, 'bunker'); });
      if (bt != null && (TARGETED.indexOf(bk0) >= 0 || HEAT_TARGET.indexOf(bk0) >= 0) && (!eff.ans.how || eff.ans.how === 'func')) { // 🛡 BUNKER (Ricky 18-12): niemand mag jou rechtstreeks targeten
        var bhv = SPEC[bk0] && SPEC[bk0].heat ? SPEC[bk0].heat : 0, bpn = 2 + bhv;
        say('🛡 BUNKER — ' + P(bt).name + ' zit in de Bunker en mag niet getarget worden! OVERTREDING: ' + P(eff.pi).name + ' pakt 2 kaarten' + (bhv ? ' + de Heat van de overtreding (' + bhv + ')' : '') + ' en is zijn beurt kwijt.');
        give(eff.pi, bpn); rtAdd(eff.pi, 'bunkerfout'); if (!(G.heat > 0)) G.free = true; return passTurn(1); } }
    var pi = eff.pi, c = eff.c, a = eff.ans, was = eff.was, k = eff.k || c.k, heat = was === 'heat';
    if (a && !eff.sentDone) { eff.sentDone = 1; [a.target, a.target2].forEach(function (t) { if (t != null && t !== pi && G.players[t]) sentTo(t, pi, name(c) + (a.f && SPEC[a.f] ? ' (' + SPEC[a.f].n + ')' : ''), k); }); if (a.srList && a.srList.length) a.srList.forEach(function (t) { if (t !== pi) sentTo(+t, pi, name(c) + ' — terug naar 7 kaarten', k); }); }
    if (!eff.lcd) { eff.lcd = 1; lcdTag(pi, c, was); }
    if (!heat && G.lock && !eff.banSeen) { eff.banSeen = 1; var lk0 = G.lock; banClear(pi); if (lk0 && !G.lock) eff.lockWas = 1; }
    if (G.heaven && (heavenHeat(k) || (a && a.f && heavenHeat(a.f)))) { say('☁ Heaven State: geen Heat — de Heat-functie van ' + name(c) + ' vervalt (FSZ).'); return fszPass(1); }
    function addHeat(v, who) { if (!heat) G.heatStart = pi; G.lastHeat = { c: c, v: v, by: pi }; G.heat = (heat ? G.heat : 0) + v; capHeat(); G.lock = false; G.phase = 'heat'; say((heat ? 'Heat staat op ' : 'HEAT! ') + G.heat + (heat ? '' : ' kaarten op het spel') + (G.heat < 30 ? ' — ' + heatLv(G.heat).n : '') + '.'); }
    // Onzichtbaar gekozen als doelwit = overtreding: functie vervalt, +2 kaarten, FSZ (Heat via de rotatie mag wel)
    var tg = [a.target, a.target2].filter(function (x) { return x != null && x !== pi && invis(x); });
    var targetsUsed = TARGETED.indexOf(k) >= 0 || ['weerkaats', 'magneet', 'demon'].indexOf(k) >= 0;
    if (tg.length && targetsUsed && !(k === 'devil' && ['onekaart', 'supersnitch'].indexOf(a.f) < 0)) {
      say('👻 ' + P(tg[0]).name + ' is Onzichtbaar — ' + SPEC[k].n + ' vervalt. ' + P(pi).name + ' pakt 2 kaarten (verkeerd targeten).');
      give(pi, 2);
      if (heat) { G.cur = pi; beginTurn(); return true; }
      return fszPass(1);
    }
    // Cancel+ / Dief+ / Cloon+ als losse kaart: zelfde functie, Cancel+ en Dief+ geven een extra beurt
    if (k === 'cancelp' && heat) { endHeat('CANCEL+'); return extraTurn(pi, 'Cancel+'); }
    if (k === 'diefp' && heat && G.lastHeat && guarded(G.lastHeat.c)) { say(name(G.lastHeat.c) + ' valt onder de O.P Absolute Law: niet te stelen — Dief+ mislukt.'); give(pi, 2, 'Function Failure'); return fszPass(1); }
    if (k === 'diefp' && heat && G.lastHeat) { var lp = G.lastHeat, ix = G.pile.indexOf(lp.c); if (ix >= 0) { G.pile.splice(ix, 1); P(pi).hand.push(lp.c); } G.heat -= lp.v; G.lastHeat = null; G.sniper = false; say('🖐 DIEF+ in de Heat: ' + P(pi).name + ' steelt ' + name(lp.c) + ' (−' + lp.v + ').'); if (G.heat <= 0) endHeat('Heat leeg'); return extraTurn(pi, 'Dief+'); }
    if (BASE[k]) { var plusK = k; k = BASE[k]; if (!heat) G.extraFor = plusK !== 'cloonp' ? pi : pi; }
    switch (k) {
      case 'abyss': {
        var form = a.form || 'JK', bnd = ['7', '8', 'K'].indexOf(form) >= 0, v = virtual(c, form, bnd ? (a.suit || G.suit || SUITS[0]) : (G.suit || SUITS[0])); // Ricky 13-12: K, 7, 8 symboolgebonden · 2, Joker, Boer, A niet
        G.top = v; if (bnd) G.suit = v.s;
        say('Abyss wordt ' + (form === 'JK' ? 'Joker' : form === 'J' ? 'Boer' : form + (bnd ? v.s : '')) + (bnd ? ' — symboolgebonden (' + v.s + ').' : ' — niet symboolgebonden.'));
        if (form === 'J') { if (!heat) { G.free = true; say('🔓 Abyss als Boer: niet symboolgebonden — Free State Zone voor ' + P(nextIdx(pi)).name + '.'); } return afterPlay(pi, v, 1); }
        return basic(pi, v, was, a);
      }
      case 'shift2': {
        addHeat(2); G.sniper = false;
        var t2s = a.target != null ? a.target : nextIdx(pi);
        say('2 Shift: de Heat gaat naar ' + P(t2s).name + '.');
        G.shiftRev = { from: pi, to: t2s, n: 0 };
        G.prevActor = pi; G.cur = t2s; beginTurn(); return true;
      }
      case 'jshift': {
        addHeat(5); G.sniper = false;
        var t = a.target != null ? a.target : nextIdx(pi);
        var adjJ = nbShift(pi, t);
        say('Joker Shift: de Heat gaat naar ' + P(t).name + '.' + (adjJ ? ' Direct naar links/rechts — telt als gewone Joker, geen Heatloop mogelijk.' : ''));
        G.shiftRev = adjJ ? null : { from: pi, to: t, n: 0 };
        G.prevActor = pi; G.cur = t; beginTurn(); return true;
      }
      case 'jas': {
        var m = a.mode || 'both';
        if (m !== 'as') addHeat(5);
        if (m !== 'joker' && heat && heatLoopSp(pi, a, "Joker Ace")) return true; // Ricky 11-12: Joker Ace mag in een Heatloop
        if (m !== 'joker') { G.dir *= -1; say("Joker Ace — tijd terug."); }
        if (!heat && m === 'as') return fszPass(1);
        G.sniper = false; return passTurn(1);
      }
      case 'symbool': {
        G.symSuit = a.suit || botSuit(pi); G.symPlayed = 0; G.phase = 'symbool';
        say('Symbool ' + G.symSuit + ': ' + P(pi).name + ' mag alle normale ' + G.symSuit + '-kaarten spelen.');
        G.seq++; hooks.render(); if (P(pi).bot) hooks.later(botAct.bind(null, G.seq), G.opts.speed * 0.7); return true;
      }
      case 'stopheat': case 'stopheatx':
        if (!heat) { say('Stop Heat zonder Heat — opgeofferd, geen functie.'); return fszPass(1); }
        hs(pi, 'stopOk'); endHeat('STOP HEAT'); if (G.sc === pi) G.scStopBy = pi; if (G.sc === pi && G.multi && G.multi.n > 0) { say('⚡ Stop Heat binnen Super Combo — de Heat op jezelf is weg (Free State Zone).'); G.free = true; return passTurn(1); } return extraTurn(pi, 'Stop Heat');
      case 'reset': {
        var t2 = a.target != null ? a.target : pi;
        toBottom(t2); for (var x = 0; x < 7; x++) { var d = drawOne(randomDeck()); if (d) P(t2).hand.push(d); }
        var bp2 = bloodPartner(t2); if (bp2 != null && !invis(bp2)) { toBottom(bp2); for (var xb = 0; xb < 7; xb++) { var db = drawOne(randomDeck()); if (db) P(bp2).hand.push(db); } say('🩸 Blood: ' + P(bp2).name + ' gaat ook terug naar 7 kaarten.'); }
        say('Reset: ' + P(t2).name + ' gaat terug naar 7 kaarten.');
        if (t2 === pi) return extraTurn(pi, 'Reset op jezelf');
        G.free = true; G.prevActor = pi; G.cur = t2; beginTurn(); return true;
      }
      case 'snitch': {
        var t3 = a.target != null ? a.target : nextIdx(pi);
        reveal(bloodAdd([t3], 'de Snitch'), pi);
        var af = G.lock ? 'niks' : (a.after || 'niks');
        if (af === 'as') { G.dir *= -1; say("Snitch + Ace — tijd terug."); return heat ? passTurn(1) : fszPass(1); }
        if (af === 'joker') { addHeat(5); return passTurn(1); }
        if (heat) { say('👁 Snitch in de Heat — de Heat (' + G.heat + ') gaat door naar de volgende speler.'); return passTurn(1); } // Ricky 14-12: Snitch mag ook in de Heat
        return fszPass(1);
      }
      case 'jverz': {
        if (a.mode === 'as' && heat) { G.dir *= -1; say("Ace Verzekering — tijd terug."); }
        else addHeat(5);
        G.insured[pi] = true; say(P(pi).name + ' is verzekerd: doet niet meer mee in deze Heat.');
        G.sniper = false; return passTurn(1);
      }
      case 'onekaart': {
        var t4 = a.target != null ? a.target : pi;
        toBottom(t4); var o = drawOne(randomDeck()); if (o) P(t4).hand.push(o);
        var bp4 = bloodPartner(t4); if (bp4 != null && !invis(bp4)) { toBottom(bp4); var ob = drawOne(randomDeck()); if (ob) P(bp4).hand.push(ob); botKnock(bp4); say('🩸 Blood: ' + P(bp4).name + ' gaat ook naar 1 kaart.'); }
        say('1 Kaart: ' + P(t4).name + ' gaat naar 1 kaart — kloppen verplicht! Geen extra beurt: ' + P(nextIdx(t4)).name + ' is aan de beurt.');
        botKnock(t4);
        G.free = true; G.prevActor = t4; G.cur = nextIdx(t4); G.okSetup = (G.cur === pi && t4 !== pi) ? pi : null;
        if (G.okSetup != null) say('⚡ ONE-CARD SETUP PLAY: ' + P(pi).name + ' heeft zijn verdediger ' + P(t4).name + ' gestopt en is direct weer aan de beurt — wint hij nu (ook via een combo), dan slipt ' + P(t4).name + '.');
        beginTurn(); return true;
      }
      case 'dief': {
        if (!heat && eff.steal) {
          var st = eff.steal, si = G.pile.indexOf(st);
          if (st.by === pi) G.selfSteal = pi;
          if (si >= 0) { if (st.by != null && st.by !== pi) hsC(st.by, cKey(st), 'o'); hsC(pi, 'dief', 'ok'); G.pile.splice(si, 1); P(pi).hand.push(st); P(pi).knocked = false; say('🖐 DIEF: ' + P(pi).name + ' steelt ' + name(st) + ' van het speeldeck.'); }
          G.top = c; return extraTurn(pi, 'Dief');
        }
        var lh = G.lastHeat; if (!heat || !lh) { say('Dief zonder doel — opgeofferd.'); return fszPass(1); }
        if (guarded(lh.c)) { say(name(lh.c) + ' valt onder de O.P Absolute Law: niet te stelen — Dief mislukt.'); give(pi, 2, 'Function Failure'); return fszPass(1); }
        var idx = G.pile.indexOf(lh.c); if (idx >= 0) { G.pile.splice(idx, 1); P(pi).hand.push(lh.c); } G.heat -= lh.v; G.lastHeat = null; G.sniper = false; if (lh.by != null && lh.by !== pi) hsC(lh.by, cKey(lh.c), 'o'); hsC(pi, 'dief', 'ok');
        var against = lh.by === nextIdx(pi, 1);
        say('🖐 DIEF in de Heat: ' + P(pi).name + ' steelt ' + name(lh.c) + ' (−' + lh.v + ').' + (against ? ' Tegen de tijd in — de tijd gaat terug.' : ''));
        if (against) G.dir *= -1;
        if (G.heat <= 0) { endHeat('Heat leeg'); return extraTurn(pi, 'Dief'); }
        say('Heat staat nog op ' + G.heat + ' — ' + P(pi).name + ' speelt nog een keer.');
        G.cur = pi; beginTurn(); return true;
      }
      case 'cloon': {
        if (!heat && eff.src) {
          var s0 = eff.src; if (s0 && s0.by != null && s0.by !== pi) hsC(s0.by, cKey(s0), 'o'); hsC(pi, 'cloon', 'ok');
          say('🪞 CLOON: ' + P(pi).name + ' kopieert ' + (s0.k ? SPEC[s0.k].n : s0.r === 'JK' ? 'Joker' : s0.r) + ' — daarna mag hij nog een keer.');
          G.extraFor = pi; // Ricky 11-12: Cloon kopieert precies de kaart en mag nog een keer
          var ct = G.pile[G.pile.length - 2]; if (ct && ct.by === pi) G.selfClone = pi;
          if (s0.k) return special({ pi: pi, c: c, k: s0.k, ans: a, was: was });
          var vc = virtual(c, s0.r, G.suit || SUITS[0]); G.top = vc; return basic(pi, vc, was, a);
        }
        var lc = G.lastHeat; if (!heat || !lc) { say('Cloon zonder doel — opgeofferd.'); return fszPass(1); }
        G.heat += lc.v; G.lastHeat = { c: c, v: lc.v, by: pi }; G.sniper = false;
        say('🪞 CLOON in de Heat: ' + P(pi).name + ' kopieert ' + name(lc.c) + ' (+' + lc.v + '). Heat staat op ' + G.heat + '.');
        return passTurn(1);
      }
      case 'sniper': {
        addHeat(5); G.sniper = true; var tsn = a.target != null ? a.target : pickT(pi, true);
        say('🎯 Sniper op ' + P(tsn).name + ': alleen Stop Heat, Cancel, Dief, Cloon, Verzekering, Shield, God of O.P mogen verdedigen. De rotatie blijft gelijk.');
        G.prevActor = pi; G.cur = tsn; beginTurn(); return true;
      }
      case 'jshield': if (a.smode === 'as') return shieldAs(pi, heat); addHeat(5); G.sniper = false; G.shield[pi] = 1; say(P(pi).name + ' heeft een Shield: komt de Heat terug, dan gaat hij 1 keer over hem heen.'); return passTurn(1);
      case 'cancel':
        if (heat) { endHeat('CANCEL'); return fszPass(1); }
        if (a.cx || cancelOpts(pi).length) {
          var cx = a.cx || cancelOpts(pi)[0][0];
          if (cx === 'hack') { G.hack = null; say('✋ CANCEL: het Hacker-commando is gestopt.'); }
          else if (cx.indexOf('vx') === 0) { var vi = +cx.slice(2); delete G.vortex[vi]; (G.vxR || []).forEach(function (V) { V.t = V.t.filter(function (x) { return x !== vi; }); }); say('✋ CANCEL: ' + P(vi).name + ' is uit de Vortex.'); }
          else if (cx === 'blood') { bloodEnd(); say('✋ CANCEL: Blood is uitgeschakeld.'); }
          else if (cx.indexOf('ab') === 0) { var aid = +cx.slice(2); G.players.forEach(function (q, qi) { q.ab.forEach(function (x) { if (x.id === aid) { q.ab.splice(q.ab.indexOf(x), 1); G.pile.splice(G.pile.length - 1, 0, x); say('✋ CANCEL: ' + SPEC[x.k].n + ' van ' + q.name + ' is uitgeschakeld.'); } }); }); }
          return fszPass(1);
        }
        say('Cancel zonder iets om te cancelen — opgeofferd.'); return fszPass(1);
      case 'god': {
        var f = a.f || (heat ? 'stopheat' : 'superreset');
        say('God — ' + ({ stopheat: 'Stop Heat', cancelplus: 'Cancel+', symbool: 'Symbool', superreset: 'Super Reset' })[f] + '!');
        if (f === 'stopheat' || f === 'cancelplus') { endHeat(f === 'stopheat' ? 'STOP HEAT' : 'CANCEL+'); return extraTurn(pi, 'God'); }
        if (f === 'symbool') return special({ pi: pi, c: { r: 'SP', k: 'symbool', id: c.id }, ans: { suit: a.suit }, was: was });
        if (awakeAsk(eff)) return true; return superReset(pi, a);
      }
      case 'devil': {
        var f2 = a.f || (heat ? 'verz10' : 'onekaart');
        if (f2 === 'verz10') { addHeat(10); G.insured[pi] = true; say('Devil — 10 Verzekering: ' + P(pi).name + ' is uit de Heat.'); G.sniper = false; return passTurn(1); }
        if (f2 === 'supersnitch') { reveal([a.target != null ? a.target : nextIdx(pi), a.target2 != null ? a.target2 : nextIdx(pi, 2)], pi, 2); if (heat) { say('👁 Devil — Super Snitch in de Heat: de Heat (' + G.heat + ') gaat door naar de volgende speler.'); return passTurn(1); } return extraTurn(pi, 'Devil'); }
        var t5 = a.target != null ? a.target : pi;
        toBottom(t5); var w = drawOne(randomDeck()); if (w) P(t5).hand.push(w); botKnock(t5);
        say('Devil — 1 Kaart: ' + P(t5).name + ' gaat naar 1 kaart — niemand speelt nog een keer, de beurt gaat naar de speler na ' + P(t5).name + '.');
        G.free = true; G.prevActor = t5; G.cur = nextIdx(t5); beginTurn(); return true;
      }
      // ---------- Fase 2 ----------
      case 'vortex': {
        var vo = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return !(G.vortex[x] > 0); }), v1 = a.target != null && !(G.vortex[a.target] > 0) ? a.target : vo[0], v2 = a.target2 != null && a.target2 !== v1 && !(G.vortex[a.target2] > 0) ? a.target2 : vo.filter(function (x) { return x !== v1; })[0]; // Ricky 12-12: je kunt niet 2 Vortexen op 1 persoon zetten
        var duoV = G.players.filter(function (q, i) { return !isPlaced(i); }).length === 2;
        var vT = []; [v1, v2].forEach(function (x) { if (x != null && x !== pi) { G.vortex[x] = duoV ? 3 : 2; vT.push(x); (G.vxBy = G.vxBy || {})[x] = pi; var bv = bloodPartner(x); if (bv != null && bv !== pi && !invis(bv) && !(G.vortex[bv] > 0)) { G.vortex[bv] = 2; vT.push(bv); say('🩸 Blood Link: ' + P(bv).name + ' is verbonden en gaat ook de Vortex in.'); } } });
        if (!duoV && vT.length) { G.vxRd = G.vxRd || {}; vT.forEach(function (x) { G.vxRd[x] = true; }); (G.vxR = G.vxR || []).push({ by: pi, t: vT, trk: rtNew(pi) }); } // Ricky 15-12: Vortex duurt 2 volledige spelersrondes (gerekend vanaf wie de Vortex speelde)
        if (v1 == null && v2 == null) say('🌀 Vortex — iedereen zit al in een Vortex: niemand kan er nog een krijgen (max 1 per speler).');
        say('🌀 VORTEX: ' + [v1, v2].filter(function (x) { return x != null && x !== pi; }).map(function (x) { return P(x).name; }).join(' en ') + ((v1 == null) !== (v2 == null) ? ' slaat' : ' slaan') + ' 2 volledige rondes over.' + (duoV ? ' 1 tegen 1: ' + P(pi).name + ' speelt 3x achter elkaar — Heat die hij nu gooit is voor hemzelf (de ander is tijdelijk uit de game).' : ''));
        return fszPass(1);
      }
      case 'deck': {
        var pk = G.pile.find(function (x) { return x.id === a.pick && x !== c && absorbOk(x); });
        if (!pk) { var cand = G.pile.filter(function (x) { return x !== c && absorbOk(x); }); pk = cand.filter(isSp).pop() || cand.pop(); }
        if (pk) { G.pile.splice(G.pile.indexOf(pk), 1); P(pi).hand.push(pk); P(pi).knocked = false; say('Deck: ' + P(pi).name + ' pakt ' + name(pk) + ' uit het speeldeck.'); }
        return extraTurn(pi, 'Deck');
      }
      case 'shuffle': {
        if (G.hack) { say('💻 Shuffle: ook het Hacker-commando van ' + P(G.hack.by).name + ' is uitgeschakeld.'); G.hack = null; }
        trapsOff('Shuffle');
        var all = G.pile.filter(function (x) { return x !== c && !x.virt; });
        G.decks.forEach(function (d) { all = all.concat(d); });
        G.players.forEach(function (q) { all = all.concat(q.ab); q.ab = []; });
        shuffle(all); G.decks = [[], [], [], [], [], [], []]; all.forEach(function (x, i) { G.decks[i % 7].push(x); });
        G.pile = [c]; G.round++; G.shufBonus++;
        say('🔀 SHUFFLE: alle decks geschud, alle abilities en alle trapkaarten uitgewerkt — Kaartenronde ' + G.round + ' + Shuffle-bonus.');
        return extraTurn(pi, 'Shuffle'); // Ricky 11-12: na Shuffle mag je nog een keer spelen
      }
      case 'hacker': return doHack(pi, a.cmd, a.hsuit);
      case 'graaf': return doGraaf(pi, a.deckI, a.n);
      case 'poort': {
        // Poort: de gekozen speler geeft zijn hand; jij bekijkt alles, pakt 1 kaart (nooit O.P), geeft de rest terug en speelt nog een keer
        var tp = a.target != null ? a.target : pickT(pi), th = P(tp).hand, can = th.filter(poortOk);
        say('👁 POORT: ' + P(tp).name + ' geeft zijn hand aan ' + P(pi).name + '.');
        if (!can.length) { say(P(tp).name + ' heeft geen kaart die gepakt mag worden (O.P, Overheat en O.P Ability blijven altijd).'); return extraTurn(pi, 'Poort'); }
        if (P(pi).bot) {
          var rank = function (x) { return isSp(x) ? (SPEC[x.k].heat ? 9 : 8) : x.r === 'JK' ? 7 : x.r === '2' ? 6 : x.r === 'A' ? 5 : x.r === 'J' ? 4 : isNormal(x) ? 3 : 2; };
          var best = can.slice().sort(function (x, y) { return rank(y) - rank(x); })[0];
          return poortTake(pi, best.id, tp);
        }
        G.poort = { by: pi, from: tp, seq: ++G.seq }; G.phase = 'poort'; hooks.render(); return true;
      }
      case 'switch': {
        var ok = everyone(pi).map(function (x) { return x[0]; }).filter(function (i) { return P(i).hand.length !== 1; });
        var s1 = a.target != null && ok.indexOf(a.target) >= 0 ? a.target : pi, s2 = a.target2 != null && ok.indexOf(a.target2) >= 0 && a.target2 !== s1 ? a.target2 : ok.filter(function (i) { return i !== s1; })[0];
        if (s2 == null || s1 === s2) { say('Switch zonder geldig doel — geen functie.'); return fszPass(1); }
        var hh = P(s1).hand; P(s1).hand = P(s2).hand; P(s2).hand = hh; P(s1).knocked = false; P(s2).knocked = false;
        say('🔁 SWITCH: ' + P(s1).name + ' en ' + P(s2).name + ' wisselen hun hand.');
        botKnock(s1); botKnock(s2);
        G.free = true; return extraTurn(pi, 'Switch'); // Ricky 18-12: na Switch mag je nog een keer spelen
      }
      case 'min10': return doMin10(pi, c, a.pick10);
      case 'weerkaats': {
        if (!heat) {
          var tr = a.target != null && a.target !== pi && !isOut(a.target) && !invis(a.target) ? +a.target : null; if (tr == null) return fszPass(1);
          say('↪ WEERKAATS — TURN REDIRECTION: ' + P(pi).name + ' stuurt de beurt naar ' + P(tr).name + ' (FSZ).'); // Ricky 14-12
          G.free = true; G.prevActor = pi; G.cur = tr; beginTurn(); return true; }
        var tw = a.target != null ? a.target : pickT(pi, true);
        say('↪ WEERKAATS: ' + P(pi).name + ' stuurt de Heat (' + G.heat + ') door naar ' + P(tw).name + '.');
        G.lock = false; G.prevActor = pi; G.cur = tw; beginTurn(); return true;
      }
      case 'j8as': {
        var m8 = a.mode || (heat ? 'jas' : 'full');
        var sr8 = G.srPrev; if (m8 !== 'joker' && m8 !== 'j8' && heat && sr8 && sr8.to === pi && sr8.from !== pi && !isOut(sr8.from) && (!a || a.rev !== 'time') && !revBlock(pi)) { if (m8 !== 'as') addHeat(5); if (heatLoopSp(pi, a, "Joker 8 Ace")) return true; } // Ricky 18-12: Joker 8 Ace heeft ook Heatloop (Ace-deel terug naar de Shift-afzender)
        if (m8 === 'as') { G.dir *= -1; say("Joker 8 Ace als Ace — tijd terug."); return heat ? passTurn(1) : fszPass(1); }
        addHeat(5); G.sniper = false;
        if (m8 === 'jas' || m8 === 'full') { G.dir *= -1; say('Tijd terug.'); }
        if (m8 === 'j8' || m8 === 'full') {
          say(P(nextIdx(pi)).name + ' wordt overgeslagen (8).');
          var st8 = 2; while (st8 < G.players.length && invis(nextIdx(pi, st8))) { say(P(nextIdx(pi, st8)).name + ' is Onzichtbaar — de 8-sprong kan hem niet raken.'); st8++; }
          if (nextIdx(pi, st8) !== pi) G.shiftRev = { from: pi, to: nextIdx(pi, st8), n: 0 }; // Ricky 11-12: Joker 8 Ace is ook een Heatloop-kaart
          return passTurn(st8);
        }
        return passTurn(1);
      }
      case 'j10': addHeat(10); G.sniper = false; say('JOKER 10 — Collapse Zone Creator.'); return passTurn(1);
      case 's10shift': {
        var first = 10, rest = 0, ts = a.target != null ? a.target : pickT(pi, true); // 10 Shift: altijd alle 10 naar 1 speler (Ricky 05-12)
        addHeat(first); G.sniper = false;
        if (rest > 0) { var ts2 = a.target2 != null ? a.target2 : pickT(pi, true); G.heatQ.push({ t: ts2, v: rest, c: c, by: pi }); say('10 Shift: ' + first + ' naar ' + P(ts).name + ', daarna ' + rest + ' naar ' + P(ts2).name + '.'); }
        else { var adjT = nbShift(pi, ts); say('10 Shift: de Heat gaat naar ' + P(ts).name + '.' + (adjT ? ' Direct naar links/rechts — telt als gewone 10, geen Heatloop mogelijk.' : '')); G.shiftRev = adjT ? null : { from: pi, to: ts, n: 0 }; }
        G.prevActor = pi; G.cur = ts; beginTurn(); return true;
      }
      case 's10verz':
        if (a.mode === 'as' && heat) { G.dir *= -1; say("Ace Verzekering — tijd terug."); } else addHeat(10);
        G.insured[pi] = true; say(P(pi).name + ' is verzekerd: doet niet meer mee in deze Heat.'); G.sniper = false; return passTurn(1);
      case 's10shield': if (a.smode === 'as') return shieldAs(pi, heat); addHeat(10); G.sniper = false; G.shield[pi] = 1; say(P(pi).name + ' heeft een 10 Shield: komt de Heat terug, dan gaat hij 1 keer over hem heen.'); return passTurn(1);
      case 's10as': {
        var ma = a.mode || 'both';
        if (ma !== 'as') addHeat(10);
        if (ma !== 'joker' && heat && heatLoopSp(pi, a, "10 Ace")) return true; // Ricky 11-12: 10 Ace mag in een Heatloop
        if (ma !== 'joker') { G.dir *= -1; say("10 Ace — tijd terug."); }
        if (!heat && ma === 'as') return fszPass(1);
        G.sniper = false; return passTurn(1);
      }
      case 's10sniper': return doSniper10(pi, c, a.target, heat);
      case 'magneet': return doMagneet(pi, c, a, heat);
      case 'angel': {
        var fa = a.f || (heat ? 's10shield' : 'min10');
        say('Angel — ' + ({ min10: '–10', s10shield: '10 Shield', cloonplus: 'Cloon+' })[fa] + '!');
        if (fa === 'min10') return doMin10(pi, c, a.pick10);
        if (fa === 'cloonplus' && heat && G.lastHeat) { var la = G.lastHeat; G.heat += la.v; G.lastHeat = { c: c, v: la.v, by: pi }; G.sniper = false; say('🪞 Cloon+ kopieert ' + name(la.c) + ' (+' + la.v + '). Heat staat op ' + G.heat + '.'); return passTurn(1); }
        addHeat(10); G.sniper = false; G.shield[pi] = 1; say(P(pi).name + ' heeft een schild.'); return passTurn(1);
      }
      case 'demon': {
        var fd = a.f || (heat && G.heatQ.length ? 'magneet' : 's10sniper');
        say('Demon — ' + ({ magneet: 'Magneet', s10shift: '10 Shift', s10sniper: '10 Sniper' })[fd] + '!');
        if (fd === 'magneet') return doMagneet(pi, c, a, heat);
        if (fd === 's10sniper') return doSniper10(pi, c, a.target, heat);
        var td = a.target != null ? a.target : pickT(pi, true); addHeat(10); G.sniper = false; say('De Heat gaat naar ' + P(td).name + '.');
        G.prevActor = pi; G.cur = td; beginTurn(); return true;
      }
      case 'light': { // iedereen (ook jij) toont 3 seconden (Ricky 06-12) zijn hand, achter elkaar met de rotatie mee
        var lo = []; for (var ls = 0; ls < G.players.length; ls++) { var li = nextIdx(pi, ls); if (lo.indexOf(li) < 0 && !isOut(li) && !(li !== pi && invis(li))) lo.push(li); }
        G.lightSeq = (G.lightSeq || 0) + 1;
        G.light = { by: pi, order: lo, start: Date.now(), dur: 3000, seq: G.lightSeq, cards: lo.map(function (i) { return P(i).hand.map(function (x) { return { id: x.id, r: x.r, s: x.s, k: x.k }; }); }) };
        say('💡 LIGHT — iedereen toont zijn kaarten, 3 seconden per speler, met de rotatie mee: ' + lo.map(function (i) { return P(i).name; }).join(' → ') + '.');
        lo.forEach(function (i) { say('💡 ' + P(i).name + ' toont: ' + (P(i).hand.map(name).join(', ') || 'niets') + '.'); });
        var lsq = G.lightSeq; hooks.render();
        hooks.later(function () { if (G && G.light && G.light.seq === lsq) { G.light = null; fszPass(1); hooks.render(); } }, lo.length * 3000 + 300);
        return true;
      }
      case 'potent': { // iedereen behalve jij legt al zijn Heat (2, Joker, Speciale Heatkaarten) onderaan het maindeck
        var pn = 0, pd = 0, pw = [];
        G.players.forEach(function (q, i) { if (i === pi || isOut(i)) return; var h = q.hand, k0 = 0;
          for (var x = h.length - 1; x >= 0; x--) { var hc = h[x]; if ((isHeatBasic(hc) || (isSp(hc) && bCat(hc) === 3)) && hc.k !== 'overheat') { G.decks[pd % G.decks.length].unshift(h.splice(x, 1)[0]); pd++; pn++; k0++; } }
          if (k0) { q.knocked = false; pw.push(q.name + ' ' + k0); } });
        say('💪 POTENT — ' + P(pi).name + ' laat iedereen zijn Heat inleveren: ' + pn + ' Heat-kaarten gaan onderaan het maindeck' + (pw.length ? ' (' + pw.join(' · ') + ')' : '') + '. Alleen ' + P(pi).name + ' houdt zijn Heat.');
        return fszPass(1);
      }
      case 'dark': { // 🌑 DARK STEAL (Ricky 25-12): trek blind 1 kaart uit de hand van een speler naar keuze en geef hem 1 kaart van jou terug
        var dt = a.target, dpo = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return !invis(x) && P(x).hand.length; });
        if (dt == null || dpo.indexOf(+dt) < 0) dt = dpo.length ? dpo[Math.floor(Math.random() * dpo.length)] : null;
        if (dt == null) { say('🌑 DARK STEAL — er is niemand met kaarten om van te stelen.'); return fszPass(1); }
        dt = +dt; var dh = P(dt).hand, dsx = dh.splice(Math.floor(Math.random() * dh.length), 1)[0], me2 = P(pi);
        var dgv = a.give != null ? me2.hand.find(function (x) { return x.id === a.give; }) : null;
        if (!dgv && me2.hand.length) dgv = me2.hand.slice().sort(function (x, y) { return (isWin(x) ? 1 : 0) - (isWin(y) ? 1 : 0); })[0];
        if (dgv) { me2.hand.splice(me2.hand.indexOf(dgv), 1); dh.push(dgv); }
        me2.hand.push(dsx); P(dt).knocked = false; me2.knocked = false;
        say('🌑 DARK STEAL — ' + me2.name + ' trekt blind 1 kaart uit de hand van ' + P(dt).name + (dgv ? ' en geeft hem 1 kaart terug.' : '. Hij heeft geen kaart om terug te geven.'));
        return fszPass(1);
      }
      case 'animal': {
        var fan = a.f || (heat ? 'joker20' : 'shine');
        if (G.heaven || G.loop || G.lock) fan = heat ? 'joker20' : 'shine';
        say('🐾 Animal — ' + (fan === 'joker20' ? 'Joker 20' : 'Shine') + '!');
        if (fan === 'joker20') { addHeat(20); G.sniper = false; say('JOKER 20 — 20 kaarten!'); return passTurn(1); }
        G.shineBy = pi; return extraTurn(pi, '✨ SHINE (Animal) — FSZ');
      }
      case 'human': {
        var fh = a.f || (G.hack ? 'graaf' : 'hacker');
        say('Human — ' + (fh === 'graaf' ? 'Graaf' : 'Hacker') + '!');
        if (fh === 'hacker') return doHack(pi, a.cmd, a.hsuit);
        return doGraaf(pi, a.deckI, a.n);
      }
      // ---------- Fase 3 ----------
      case 'trashcan': {
        var cat = a.cat || 'combo', ts = a.tsuit || SUITS[0];
        var fits = function (y) { if (isSp(y) && y.k === 'op') return false; if (cat === '8') return y.r === '8'; if (cat === 'combo') return y.r === '7' || y.r === 'K'; if (cat === 'heat') return isHeatBasic(y); if (cat === 'A') return y.r === 'A'; if (cat === 'J') return y.r === 'J'; if (cat === 'spheat') return isSp(y) && !!SPEC[y.k].heat; if (cat === 'spec1') return isSp(y); return y.s === ts; };
        say('🗑 TRASHCAN — commando: ' + TRASH.filter(function (t) { return t[0] === cat; })[0][1] + (cat === 'suit' ? ' ' + ts : '') + '. Functies gaan niet af.');
        G.players.forEach(function (q, i) {
          if (i === pi || invis(i) || isOut(i)) return;
          var xs = q.hand.filter(fits); if (cat === 'spec1') xs = xs.slice(0, 1);
          if (xs.length >= q.hand.length) xs = xs.slice(0, q.hand.length - 1); // voorstel: je houdt altijd minimaal 1 kaart
          xs.forEach(function (x) { q.hand.splice(q.hand.indexOf(x), 1); G.pile.splice(G.pile.length - 1, 0, x); });
          if (xs.length) { say(q.name + ' gooit ' + xs.length + ' kaart' + (xs.length === 1 ? '' : 'en') + ' weg.'); q.knocked = false; if (q.hand.length === 1) botKnock(i); }
        });
        return passTurn(1);
      }
      case 'lms': {
        if (invisAsk(eff, 'LMS')) return true;
        if (awakeAsk(eff)) return true;
        var order = []; for (var s1 = 0; s1 < G.players.length; s1++) order.push(nextIdx(pi, s1));
        var joins = order.filter(function (i) { return (!invis(i) || eff.ijoin[i]) && !isOut(i) && !(eff.exempt && eff.exempt.indexOf(i) >= 0); });
        joins = bloodAdd(joins, 'Last Man Standing', eff.exempt, true);
        if (eff.exempt) eff.exempt.forEach(function (i) { say(P(i).name + ' cancelde LMS voor zichzelf en doet niet mee.'); });
        joins.forEach(function (i) { var keepOP = awaken(i); toBottom(i); if (keepOP) P(i).hand.push(keepOP); });
        for (var r2 = 0; r2 < 2; r2++) joins.forEach(function (i) { var z = drawOne(randomDeck()); if (z) P(i).hand.push(z); });
        joins.forEach(function (i) { P(i).knocked = false; });
        say('☠ LAST MAN STANDING: iedereen (' + joins.length + ' spelers) legt zijn hand weg en pakt om de beurt 2 kaarten. ' + P(pi).name + ' begint.');
        return extraTurn(pi, 'LMS');
      }
      case 'superreset': if (awakeAsk(eff)) return true; return superReset(pi, a, eff.exempt);
      case 'supersnitch': reveal(bloodAdd([a.target != null ? a.target : pickT(pi), a.target2 != null ? a.target2 : nextIdx(pickT(pi))], 'de Super Snitch'), pi, 2); if (heat) { say('👁 Super Snitch in de Heat — de Heat (' + G.heat + ') gaat door naar de volgende speler.'); return passTurn(1); } return fszPass(1); // Ricky 14-12: ook in de Heat
      case 'blackhole': {
        if (invisAsk(eff, 'Black Hole')) return true;
        if (awakeAsk(eff)) return true;
        var joinB = []; for (var s2 = 0; s2 < G.players.length; s2++) { var ib = nextIdx(pi, s2); if ((!invis(ib) || eff.ijoin[ib]) && !isOut(ib) && !(eff.exempt && eff.exempt.indexOf(ib) >= 0)) joinB.push(ib); }
        joinB = bloodAdd(joinB, 'de Black Hole', eff.exempt, true);
        var pool = []; var kept = {};
        joinB.forEach(function (i) { var ko = awaken(i); if (ko) kept[i] = ko; pool = pool.concat(P(i).hand); P(i).hand = []; P(i).knocked = false; });
        shuffle(pool);
        var di2 = 0; while (pool.length) { var who = joinB[di2 % joinB.length]; P(who).hand.push(pool.pop()); di2++; }
        Object.keys(kept).forEach(function (i) { P(+i).hand.push(kept[i]); });
        joinB.forEach(function (i) { if (P(i).hand.length === 1) botKnock(i); });
        say('🕳 BLACK HOLE: alle handen samen, geschud en 1 voor 1 opnieuw uitgedeeld. ' + P(pi).name + ' is weer aan de beurt.');
        G.free = false; G.cur = pi; G.prevActor = pi; beginTurn(); return true;
      }
      case 'abdief': {
        var got = null;
        G.players.forEach(function (q, i) { if (got || i === pi || hasAb(i, 'ghost')) return; var x = q.ab.find(function (y) { return (a.abid == null || y.id === a.abid) && y.k !== 'opab'; }); if (x) { q.ab.splice(q.ab.indexOf(x), 1); P(pi).ab.push(x); got = [x, q]; } });
        if (got) say('🖐 ABILITY DIEF: ' + P(pi).name + ' steelt ' + SPEC[got[0].k].n + ' van ' + got[1].name + ' — nu actief voor ' + P(pi).name + '.');
        return fszPass(1);
      }
      // ---------- Fase 4 ----------
      case 'overheat': {
        var into = a.into || (heat ? 'jshift' : 'j10'); if (into === 'jk') into = 'jshift'; // Overheat: alleen Speciale Heatkaarten (geen Joker of 2)
        say('🔥 OVERHEAT verandert in ' + (into === 'jk' ? 'Joker' : SPEC[into].n) + '.');
        if (into === 'jk') { var vj = virtual(c, 'JK'); G.top = vj; return basic(pi, vj, was, a); }
        return special({ pi: pi, c: c, k: into, ans: a, was: was });
      }
      // ---------- Fase 5 ----------
      case 'opdestroy': if (heat) { destroyHeat(P(pi).name); say('💥 ' + P(pi).name + ' speelt O.P DESTROY in de Heat — Free State Zone: hij speelt nog een keer.'); return extraTurn(pi, 'O.P Destroy'); } return passTurn(1);
      case 'supercombo': G.multi = { pi: pi, n: 2 }; G.sc = pi; G.scPlays = 0; G.scHeat = null; G.scStopBy = null; say('⚡ SUPER COMBO: ' + P(pi).name + ' speelt 3x achter elkaar.'); return extraTurn(pi, 'Super Combo (1/3)');
      case 'shine': G.shineBy = pi; return extraTurn(pi, '✨ SHINE — FSZ');
      case 'absorb': {
        var da = a.deckI != null && G.decks[a.deckI] && G.decks[a.deckI].length ? +a.deckI : randomDeck(), dk = G.decks[da];
        var pkA = dk.find(function (x) { return x.id === a.pick && !(isSp(x) && x.k === 'op'); });
        if (pkA && !absorbOk(pkA)) pkA = null;
        if (!pkA) { var okA = dk.filter(absorbOk); pkA = okA.filter(isSp).pop() || okA.pop(); }
        if (pkA) { dk.splice(dk.indexOf(pkA), 1); P(pi).hand.push(pkA); P(pi).knocked = false; }
        shuffle(dk);
        say('🌀 ABSORB: ' + P(pi).name + ' bekijkt heel maindeck ' + (da + 1) + ', pakt 1 kaart en schudt het deck (20–40x).');
        return extraTurn(pi, 'Absorb');
      }
      case 'del': {
        var keepIds = []; for (var kq = 0; kq < 7; kq++) if (a['keep' + kq] != null && a['keep' + kq] !== 'klaar') keepIds.push(a['keep' + kq]);
        var me2 = P(pi), keepC = me2.hand.filter(function (x) { return keepIds.indexOf(x.id) >= 0; });
        if (!keepC.length) { keepC = me2.hand.filter(isSp).slice(0, 2).concat(me2.hand.filter(isNormal).slice(0, 2)); if (!keepC.length) keepC = me2.hand.slice(0, 1); }
        var gone = me2.hand.filter(function (x) { return keepC.indexOf(x) < 0; });
        gone.forEach(function (x, i) { G.decks[(i + pi) % 7].unshift(x); });
        me2.hand = keepC; me2.knocked = false; botKnock(pi);
        say('🗑 DELETE: ' + me2.name + ' houdt ' + keepC.length + ' kaart' + (keepC.length === 1 ? '' : 'en') + ', ' + gone.length + ' gaan onder het maindeck. Niet direct winnen.');
        G.noWinFor = pi; return extraTurn(pi, 'Delete (FSZ, niet direct winnen)');
      }
      case 'x2': G.x2done = true; G.heat *= 2; G.lastHeat = { c: c, v: G.heat / 2, by: pi }; G.lock = false; say('✖2 2X — snapshot: de Heat verdubbelt naar ' + G.heat + '. Een tweede 2X in deze Heat mag niet.'); return passTurn(1);
      case 'echo': { var ev = G.lastHeat ? G.lastHeat.v * 2 : 0; say('⚡ ECHO STRIKE — kopieert de laatste Heat (' + (G.lastHeat ? G.lastHeat.v : 0) + ') en verdubbelt: +' + ev + '.'); addHeat(ev); G.sniper = false; return passTurn(1); }
      case 'glass': { var gp = G.glassPrev || {}; G.top = gp.top || null; G.free = !!gp.free; G.suit = gp.suit != null ? gp.suit : G.suit; say('🪟 GLASS — de situatie blijft bevroren: ' + P(nextIdx(pi)).name + ' speelt alsof Glass er niet ligt.'); return passTurn(1); }
      case 'superboer': { var sb = a.suit || botSuit(pi); G.suit = sb; G.top = { r: 'J', s: sb, id: c.id, virt: true }; say('👑 SUPER BOER — nieuw symbool ' + sb + ' en ' + P(pi).name + ' speelt direct nog een kaart.'); return extraTurn(pi, 'Super Boer'); }
      case 'golem': {
        var burn = G.pile.filter(function (x) { return x !== c && !x.virt; }); G.burn = (G.burn || []).concat(burn); G.pile = [c]; G.top = c;
        say('🗿 GOLEM — History Eraser: ' + burn.length + ' kaarten onder Golem gaan naar de verborgen Burn Zone (pas na de winnaar onthuld). De beurt gaat direct door.');
        if (G.opts.structure) { var all = G.burn.concat([]); G.decks.forEach(function (d) { all = all.concat(d); }); G.burn = []; shuffle(all); G.decks = [[], [], [], [], [], [], []]; all.forEach(function (x, i) { G.decks[i % 7].push(x); }); G.golemSt = 'dormant'; say('🏗 STRUCTURAL RESET — Burn Zone en alle maindecks opnieuw gelijk verdeeld (' + all.length + ' kaarten, 7 decks). Golem is weer DORMANT.'); }
        return fszPass(1);
      }
      case 'royal10': { var r10 = { r: '10', s: (a.suit && SUITS.indexOf(a.suit) >= 0 ? a.suit : P(pi).bot ? botSuit(pi) : G.suit) || SUITS[0], id: c.id, virt: true }; G.suit = r10.s; G.top = r10; say('🔟 ROYAL 10 — telt als 10 (' + r10.s + ').'); return basic(pi, r10, eff.was, {}); }
      case 'royalq': { var rq = { r: 'Q', s: G.suit || SUITS[0], id: c.id, virt: true }; G.top = rq; say('👑 ROYAL QUEEN — telt als Vrouw (' + rq.s + ').'); return basic(pi, rq, eff.was, {}); }
      case 'omni': {
        var os = a.osuit || G.suit || SUITS[0], or = a.orank || 'Q', gp2 = G.glassPrev || {};
        var fits = !gp2.top || gp2.free || os === gp2.suit || or === gp2.top.r;
        if (!fits) { say('🔮 OMNI — «' + or + os + '» past niet: functie mislukt.'); give(pi, 2, 'Omni-fout'); return fszPass(1); }
        var om = { r: or, s: os, id: c.id, virt: true }; G.top = om; G.suit = os; say('🔮 OMNI wordt ' + or + os + '.'); return basic(pi, om, eff.was, {});
      }
      case 'p25': {
        var gs5 = a.suit && SUITS.indexOf(a.suit) >= 0 ? a.suit : SUITS[Math.floor(Math.random() * 4)];
        var gt = a.target != null && a.target !== pi ? a.target : (others(pi).filter(function (x) { return !invis(x[0]) && !isOut(x[0]); })[0] || [null])[0];
        if (gt == null) { say('🎲 25% — geen speler om te raden: de functie vervalt (FSZ).'); return fszPass(1); }
        G.guess25 = { by: pi, to: gt, suit: gs5, seq: (G.seq || 0) + 1 };
        say('🎲 25% — ' + P(pi).name + ' kiest stil een symbool. ' + P(gt).name + ' moet raden (♠ ♣ ♥ ♦). Goed = ' + P(pi).name + ' legt zijn hand onder het maindeck, pakt 2 nieuwe kaarten en is aan de beurt · fout = ' + P(pi).name + ' pakt 2 kaarten en ' + P(gt).name + ' is aan de beurt.');
        var gsq = G.guess25.seq;
        if (P(gt).bot) hooks.later(function () { if (G.guess25 && G.guess25.seq === gsq) guess25(gt, SUITS[Math.floor(Math.random() * 4)]); }, Math.max(500, (G.opts.speed || 900)));
        else hooks.later(function () { if (G.guess25 && G.guess25.seq === gsq) { say('⏱ ' + P(gt).name + ' raadt niet op tijd — er wordt willekeurig geraden.'); guess25(gt, SUITS[Math.floor(Math.random() * 4)]); } }, 12000);
        hooks.render(); return true;
      }
      case 'heaven': {
        G.pile.splice(G.pile.indexOf(c), 1); G.heaven = { by: pi, card: c, turns: 0 }; G.top = G.pile[G.pile.length - 1] || null; G.free = true;
        say('☁ «HEAVEN REALM» — HEAVEN STATE voor 2 spelersrondes (tot ' + P(pi).name + ' 2x aan de beurt is geweest): alle kaarten mogen, behalve Heat (2, Joker, Speciale Heatkaarten, Magneet). Niet opofferen. Jump In = Soft Jump In. Winnen in de Heaven State = 3 punten.');
        return fszPass(1);
      }
      case 'loop': {
        G.pile.splice(G.pile.indexOf(c), 1); G.loop = { by: pi, card: c, turns: 0 }; G.top = G.pile[G.pile.length - 1] || null; G.free = true;
        say('🔁 «LOOP ACTIVE» — 3 volledige rondes (tot ' + P(pi).name + ' 3x aan de beurt is geweest): alle abilities uit, geen Heat starten, Jump In wordt Soft Jump In (rotatie blijft). Winnen tijdens Loop = +1. Alleen Shuffle stopt Loop eerder.');
        return fszPass(1);
      }
      case 'deadly': return deadlySetup(pi, c); // Ricky 12-12: The Last-Card Showdown
      case 'deathzone': {
        var me = P(pi), bj = me.hand.find(function (x) { return x.r === 'J'; });
        if (!bj || pi !== G.cur) { say('☠ Deathzone mislukt — geen Boer in de hand.'); give(pi, 2, 'Deathzone zonder Boer'); return fszPass(1); }
        G.pile.splice(G.pile.indexOf(c), 1); me.hand.splice(me.hand.indexOf(bj), 1);
        G.dz = { by: pi, card: c, turns: 0 };
        for (var dzs = 0; dzs < G.players.length; dzs++) { var di = nextIdx(pi, dzs); toBottom(di); var dk = drawOne(randomDeck()); if (dk) P(di).hand.push(dk); P(di).knocked = true; }
        bj.by = pi; G.pile.push(bj); G.top = bj; G.free = false;
        var last = nextIdx(pi, 1, -G.dir);
        say('☠ «DEATHZONE ACTIVE» — alle abilities uit (3 rondes). Iedereen legt zijn hand weg, pakt 1 kaart en klopt. ' + P(pi).name + ' speelt zijn Boer; de rotatie gaat 1 stap terug: ' + P(last).name + ' kiest het symbool (Slip Setup).');
        G.prevActor = last; G.cur = last;
        if (P(last).bot) { G.suit = SUITS[Math.floor(Math.random() * 4)]; say(P(last).name + ' kiest ' + G.suit + '.'); G.cur = pi; beginTurn(); return true; }
        G.dzPick = last; G.phase = 'chooseSuit'; G.seq++; hooks.render(); return true;
      }
      case 'joker20': addHeat(20); G.sniper = false; say('JOKER 20 — 20 kaarten!'); return passTurn(1);
      case 'joker30': case 'joker40': case 'joker50': { var jv = SPEC[k].heat; addHeat(jv); G.sniper = false; say('🃏 ' + SPEC[k].n.toUpperCase() + ' — +' + jv + ' Heat!'); return passTurn(1); }
      case 's20verz': addHeat(20); G.insured[pi] = true; G.sniper = false; say('🛡 20 VERZEKERING — +20 Heat en ' + P(pi).name + ' is verzekerd: doet niet meer mee in deze Heat.'); return passTurn(1);
      case 'icecold': { var ic0 = G.heat; G.heat = Math.max(0, G.heat - 10); G.sniper = false; say('🧊 ICE COLD — negatieve Heat: −10. De Heat gaat van ' + ic0 + ' naar ' + G.heat + (G.heat ? '' : ' (0)') + ' — de Heat is níet voorbij.'); return passTurn(1); }
      case 'resetheat': {
        G.heat = 0; G.lastHeat = null; G.sniper = false; G.insured = {}; G.shield = {}; G.heatQ = [];
        say('♻ RESET HEAT: de Heat staat op 0 maar blijft actief — ' + P(pi).name + ' moet nu direct een nieuwe Heat starten (2, Joker, Speciale Heatkaart of opofferen als Joker; geen Ace).');
        G.mustHeat = pi; G.cur = pi; G.prevActor = pi; beginTurn(); return true;
      }
      case 'flow': {
        if (invisAsk(eff, 'Flow')) return true;
        if (awakeAsk(eff)) return true;
        var part = []; for (var s3 = 0; s3 < G.players.length; s3++) { var iq = nextIdx(pi, s3); if ((!invis(iq) || eff.ijoin[iq]) && !isOut(iq) && !(eff.exempt && eff.exempt.indexOf(iq) >= 0)) part.push(iq); }
        if (eff.exempt) eff.exempt.forEach(function (i) { say(P(i).name + ' cancelde Flow voor zichzelf en houdt zijn eigen hand (Side Position Rule).'); });
        var keptF = {}; part.forEach(function (i) { var ko = awaken(i); if (ko) keptF[i] = ko; }); // Ricky 13-12: O.P Awakening ook bij Flow — goed geraden = je O.P blijft bij jou
        var hands = part.map(function (i) { return P(i).hand; });
        part.forEach(function (i, n) { P(part[(n + 1) % part.length]).hand = hands[n]; });
        part.forEach(function (i) { if (keptF[i]) P(i).hand.push(keptF[i]); });
        part.forEach(function (i) { P(i).knocked = false; if (P(i).hand.length === 1) botKnock(i); });
        say('🌊 FLOW! Iedereen schuift zijn hand door met de rotatie mee' + (part.length + (eff.exempt || []).length < G.players.filter(function (q, i) { return !isOut(i); }).length ? ' (Onzichtbaar koos om niet mee te doen)' : '') + '. ' + P(pi).name + ' speelt nog een keer.');
        return extraTurn(pi, 'Flow');
      }
      case 'max8': { // Ricky 14-12 — Max 8: een 8 die twee spelers laat wachten
        var v8 = virtual(c, '8', G.suit || SUITS[0]); G.top = v8;
        if (duo()) { say('⏭⏭ MAX 8 — 1 tegen 1: ' + P(pi).name + ' speelt nog een keer.'); return afterPlay(pi, v8, 2); }
        var sk1 = nextIdx(pi), sk2 = nextIdx(pi, 2);
        say('⏭⏭ MAX 8 — ' + P(sk1).name + (sk2 !== pi && sk2 !== sk1 ? ' én ' + P(sk2).name : '') + ' worden overgeslagen. Normal 8 skips one player. Max 8 skips two.');
        return afterPlay(pi, v8, 3);
      }
      case 'blood': {
        if (a.pair && a.pair.length === 2 && a.pair[0] !== a.pair[1]) { a.target = a.pair[0]; a.target2 = a.pair[1]; }
        var b1 = a.target != null ? a.target : pi, b2 = a.target2 != null && a.target2 !== b1 ? a.target2 : G.players.map(function (q, i) { return i; }).filter(function (i) { return i !== b1 && !invis(i) && !isOut(i); })[0];
        if (b2 == null || b2 === b1) { say('🩸 Blood heeft 2 verschillende spelers nodig — de functie vervalt.'); return fszPass(1); }
        G.blood = [b1, b2];
        var bix = G.pile.lastIndexOf(c); if (bix >= 0) G.pile.splice(bix, 1); G.bloodCard = c; G.top = G.pile[G.pile.length - 1] || null; G.free = !G.top || isSp(G.top) || G.top.r === 'JK'; if (G.top && !G.free) G.suit = G.top.s; // Ricky 13-12: Blood activeer je net als een ability — kaart voor je op tafel, daarna speel je nog een keer (alleen op je eigen beurt)
        say('🩸 BLOOD: ' + P(b1).name + ' en ' + P(b2).name + ' zijn verbonden (Bond State): alle Heat en effecten van speciale kaarten gelden voor beiden. Persoonlijke fouten niet. Tot het einde van de Kaartenronde of Shuffle.');
        say('Blood — ' + P(pi).name + ' speelt nog een keer (zoals na het activeren van een ability).'); G.cur = pi; G.prevActor = pi; if (G.phase !== 'afterDraw' && G.phase !== 'combo') G.phase = 'normal'; G.seq++; hooks.render(); if (P(pi).bot) hooks.later(botAct.bind(null, G.seq), G.opts.speed * 0.6); return true;
      }
      case 'op': {
        if (a.f && String(a.f).indexOf('spec:') === 0) { a.into = String(a.f).slice(5); a.f = 'spec'; }
        var f3 = a.f || (heat ? 'stopheat' : P(pi).hand.length === 0 ? 'win' : '8'); if (f3 === 'win' && P(pi).hand.length > 0 && !G.heaven) f3 = '8'; // Ricky 12-12: O.P kan niet zomaar als normale kaart — alleen als laatste kaart
        if (f3 === 'hp40' && G.hp) { if (heat) { loseHeat(pi); } hpSync(); G.hp[pi] += 40; say('👑 O.P in Heatmode — ' + P(pi).name + ' kiest +40 HP (nu ' + G.hp[pi] + ' HP). De beurt eindigt direct.'); return G.winner != null ? true : passTurn(1); }
        if (f3 === 'stopheat') { endHeat('O.P als STOP HEAT'); return extraTurn(pi, 'O.P'); }
        if (f3 === 'spec' && a.into && SPEC[a.into] && opSpecs(pi, c).indexOf(a.into) >= 0) { say('👑 O.P verandert in ' + SPEC[a.into].n + '. De kaart blijft O.P: niet te stelen, cancelen of klonen.'); return special({ pi: pi, c: c, k: a.into, ans: a, was: was }); }
        if (f3 === 'spec') f3 = P(pi).hand.length > 0 && !G.heaven ? '8' : 'win';
        if (G.heaven && f3 !== 'win') f3 = 'win'; // Heaven State: O.P alleen als normale kaart of speciale kaart
        var r = f3 === 'joker' ? 'JK' : f3 === 'as' ? 'A' : f3 === 'win' ? 'Q' : f3;
        var vv = virtual(c, r, G.suit || SUITS[0]); if (f3 === 'win') { G.free = false; G.top = vv; say('O.P als winkaart.'); return afterPlay(pi, vv, 1); }
        G.top = vv; return basic(pi, vv, was, a);
      }
    }
    return passTurn(1);
  }

  // O.P Awakening (LMS, Black Hole, Super Reset): 25% kans dat je O.P niet meedoet
  // O.P Awakening: 1x per speler — noem een categorie, de bovenste kaart van een maindeck wordt open getoond. Goed geraden = je O.P doet niet mee.
  function catOf(x) { return isNormal(x) ? 'normaal' : !isSp(x) ? 'functie' : SPEC[x.k].heat ? 'spheat' : 'speciaal'; }
  var CATN = { normaal: 'Normale kaart', functie: 'Functiekaart', spheat: 'Speciale Heatkaart', speciaal: 'Speciale kaart' };
  // O.P Awakening-keuze (Ricky 18-12): wie een O.P heeft kiest zelf het maindeck + de categorie, óf «Meedoen» (geen gok).
  // Reageren met Cancel / Dief / Cloon / Freeze (+ upgrades) gebeurt in het reactiemoment vlak ervoor.
  function awakeAsk(eff) {
    if (eff.awq) return false; eff.awq = true; G.awakeCh = G.awakeCh || {}; var pend = [];
    G.players.forEach(function (q, i) { if (isOut(i) || (G.awoken && G.awoken[i]) || !q.hand.some(function (x) { return isSp(x) && x.k === 'op'; })) return;
      if (q.bot) { var r = Math.random(); G.awakeCh[i] = { deck: randomDeck(), cat: r < 0.8 ? 'normaal' : r < 0.9 ? 'functie' : 'speciaal' }; }
      else pend.push(i); });
    if (!pend.length) return false;
    G.awakeQ = { eff: eff, pend: pend, seq: (G.seq || 0) + 1, nm: SPEC[eff.c && eff.c.k] ? SPEC[eff.c.k].n : 'de functie' }; var sq = G.awakeQ.seq;
    say('👑 O.P AWAKENING — ' + pend.map(function (i) { return P(i).name; }).join(', ') + ' mag kiezen: gok op een maindeck en een kaartcategorie, of doe gewoon mee.');
    hooks.later(function () { if (G && G.awakeQ && G.awakeQ.seq === sq) G.awakeQ.pend.slice().forEach(function (i) { awakeAnswer(i, { deck: randomDeck(), cat: (G.awakeGuess && G.awakeGuess[i]) || 'normaal' }); }); }, 25000);
    hooks.render(); return true;
  }
  function awakeAnswer(pi, ch) {
    var aq = G && G.awakeQ; if (!aq || aq.pend.indexOf(pi) < 0) return false;
    G.awakeCh[pi] = ch && ch.join ? { join: true } : { deck: ch && ch.deck != null ? +ch.deck : randomDeck(), cat: ch && CATN[ch.cat] ? ch.cat : 'normaal' };
    aq.pend.splice(aq.pend.indexOf(pi), 1);
    if (aq.pend.length) { hooks.render(); return true; }
    G.awakeQ = null; special(aq.eff); hooks.render(); return true;
  }
  function awaken(i) {
    var op = P(i).hand.find(function (x) { return isSp(x) && x.k === 'op'; }); if (!op || G.awoken[i]) return null;
    G.awoken[i] = true;
    var ch = (G.awakeCh && G.awakeCh[i]) || null; if (G.awakeCh) delete G.awakeCh[i];
    if (ch && ch.join) { say('👑 O.P AWAKENING (' + P(i).name + '): kiest MEEDOEN — geen gok, zijn O.P gaat mee met de functie.'); return null; }
    var guess = (ch && ch.cat) || (G.awakeGuess && G.awakeGuess[i]) || 'normaal', di = ch && ch.deck != null && G.decks[ch.deck] && G.decks[ch.deck].length ? ch.deck : randomDeck(), top = G.decks[di][G.decks[di].length - 1];
    if (!top) return null;
    var hit = catOf(top) === guess;
    say('👑 O.P AWAKENING (' + P(i).name + '): «' + CATN[guess] + '» — de bovenste kaart van maindeck ' + (di + 1) + ' is ' + name(top) + ' (' + CATN[catOf(top)] + '). ' + (hit ? 'Goed geraden: zijn O.P doet niet mee.' : 'Fout: de O.P gaat mee.'));
    if (!hit) return null;
    P(i).hand.splice(P(i).hand.indexOf(op), 1); return op;
  }
  function bloodAdd(list, why, exempt, pullInvis) { // Ricky 13-12 — Blood Link: het effect van deze kaart geldt ook voor de Blood-partner
    if (!G.blood) return list; var add = [];
    list.slice().forEach(function (i) { var bp = bloodPartner(i); if (bp != null && list.indexOf(bp) < 0 && add.indexOf(bp) < 0 && (pullInvis || !invis(bp)) && !isOut(bp) && !(exempt && exempt.indexOf(bp) >= 0)) add.push(bp); });
    if (add.length) say('🩸 Blood Link: ' + add.map(function (i) { return P(i).name; }).join(', ') + ' is verbonden en ondergaat ook ' + why + '.');
    return list.concat(add);
  }
  function bloodEnd() { if (G.bloodCard) { G.pile.splice(Math.max(0, G.pile.length - 1), 0, G.bloodCard); G.bloodCard = null; } G.blood = null; }
  function bloodPartner(i) { if (!G.blood || G.blood.indexOf(i) < 0) return null; return G.blood[0] === i ? G.blood[1] : G.blood[0]; }
  function superReset(pi, a, exempt) {
    a = a || {}; var list = [];
    if (Array.isArray(a.srList) && a.srList.indexOf('all') >= 0) { a.srList = null; a.srAll = 'all'; for (var sa = 1; sa <= G.players.length; sa++) list.push(nextIdx(pi, sa)); } // knop «Iedereen tegelijk»
    else if (Array.isArray(a.srList) && a.srList.length) { a.srAll = 'pick'; a.srList.forEach(function (v) { v = +v; if (v >= 0 && v < G.players.length && list.indexOf(v) < 0) list.push(v); }); }
    else if (a.srAll === 'pick') { for (var j = 0; j < G.players.length; j++) { var v = a['sr' + j]; if (v == null || v === 'klaar') break; if (list.indexOf(v) < 0) list.push(v); } }
    if (!list.length) { for (var s = 1; s <= G.players.length; s++) list.push(nextIdx(pi, s)); }
    var skipInv = list.filter(function (i) { return invis(i) && i !== pi; });
    if (skipInv.length) say('👻 ' + skipInv.map(function (i) { return P(i).name; }).join(', ') + ' is Onzichtbaar — immuun voor Super Reset.');
    list = list.filter(function (i) { return !(invis(i) && i !== pi) && !(isOut(i) && i !== pi) && !(exempt && exempt.indexOf(i) >= 0); });
    list = bloodAdd(list, 'de Super Reset', exempt);
    list.forEach(function (i) { var q = P(i), ko = awaken(i); toBottom(i); for (var y = 0; y < 7; y++) { var z = drawOne(randomDeck()); if (z) q.hand.push(z); } if (ko) q.hand.push(ko); });
    say('Super Reset: ' + (list.length >= G.players.length - 1 && a.srAll !== 'pick' ? 'iedereen' : list.map(function (i) { return P(i).name; }).join(', ')) + ' terug naar 7 kaarten (Onzichtbaar immuun, Orde Regel).');
    if (list.indexOf(pi) >= 0) return extraTurn(pi, 'Super Reset op jezelf');
    var last = list[list.length - 1];
    if (a.srAll === 'pick' && last != null) { G.free = true; G.prevActor = pi; G.cur = last; beginTurn(); return true; }
    return fszPass(1);
  }
  function srBot(pi) { var r0 = srBot0(pi); if (selfDump(pi, null) && P(pi).hand.length <= 12) { var r1 = r0.filter(function (i) { return i !== pi; }); if (r1.length) return r1; } return r0; }
  function srBot0(pi) { // Super Reset Intelligence (Ricky 14-12): alleen jezelf, de gevaarlijke spelers of iedereen
    var me = P(pi).hand.length, opp = G.players.map(function (x, i) { return i; }).filter(function (i) { return i !== pi && !isOut(i) && !invis(i); });
    var danger = opp.filter(function (i) { return foeOf(pi, i) && (P(i).hand.length <= 3 || P(i).hand.filter(isSp).length >= 3 && P(i).hand.length <= 8); });
    var midT = opp.length && opp.every(function (i) { return P(i).hand.length >= 5 && P(i).hand.length <= 11; });
    var weak = P(pi).hand.filter(isNormal).length <= 1 || me >= 10;
    if (me >= 12 && opp.filter(function (i) { return P(i).hand.length <= 5; }).length * 2 >= opp.length) return opp.concat([pi]); // Full Reset: jij staat ver achter
    if (danger.length >= 2) return me >= 10 ? danger.concat([pi]) : danger; // Multiple Reset: meerdere gevaarlijke spelers
    if (midT && weak) return [pi]; // Self Reset: de tafel staat gelijk, jouw hand is slecht
    if (danger.length) return me >= 10 ? danger.concat([pi]) : danger;
    return me >= 8 ? [pi] : opp; }
  // Heet lezen: wie sterke kaarten opoffert als Joker of Ace is gevaarlijk (heet), los van zijn aantal kaarten
  var HOT3 = ['op', 'god', 'devil', 'angel', 'demon', 'human', 'animal', 'overheat', 'royalq', 'royal10', 'omni', 'echo'];
  var HOT2 = ['stopheat', 'symbool', 'min10', 'superreset', 'lms', 'blackhole', 'j10', 'joker20', 'cancelp', 'diefp', 'cloonp', 'onekaart', 'reset', 'supercombo', 'shine', 'absorb', 'resetheat', 'freeze', 'opdestroy'];
  function hotWeight(c) { return !isSp(c) ? 0 : HOT3.indexOf(c.k) >= 0 ? 3 : HOT2.indexOf(c.k) >= 0 ? 2 : 1; }
  function hotOf(i) { return (G.hot && G.hot[i]) || 0; }
  function isDefC(x) { return x.r === 'A' || x.r === 'JK' || x.r === '2' || (isSp(x) && (SPEC[x.k].heat || ['stopheat', 'stopheatx', 'cancel', 'cancelp', 'dief', 'diefp', 'god', 'devil', 'angel', 'op', 'overheat', 'cloon', 'weerkaats'].indexOf(x.k) >= 0)); }
  function memWeak(pi, x) { var m = G.mem && G.mem[pi] && G.mem[pi][x]; if (!m) return false; var h = P(x).hand; if (h.length > m.n + 2) return false; return !m.def.some(function (id) { return h.some(function (y) { return y.id === id; }); }); } // Legend: deze speler had geen verdediging toen de bot zijn hand zag
  function pickT(pi, heatT) { var csg = lvl() !== 'easy' ? (mateSig(pi, '🎯') || mateSig(pi, '🌡️')) : null; if (csg && csg.tg != null && !isOut(csg.tg) && !invis(csg.tg) && teamOf(csg.tg) !== teamOf(pi) && others(pi, heatT).some(function (x) { return x[0] === csg.tg; })) return csg.tg; // teamgenoot: «val … aan» / «… is heet»
    var o = others(pi, heatT).map(function (x) { return x[0]; }); var ov = o.filter(function (x) { return !invis(x) && !hasAb(x, 'bunker'); }); if (ov.length) o = ov; if (G.opts.teamMode && G.capt) { var oe = o.filter(function (x) { return teamOf(x) !== teamOf(pi); }); if (oe.length) o = oe; if (lvl() === 'legend') { var ec = G.capt[1 - teamOf(pi)]; if (o.indexOf(ec) >= 0) return ec; } }
    if (lvl() === 'easy') return o[Math.floor(Math.random() * o.length)];
    var mt = modeTarget(pi, o, heatT); if (mt != null) return mt;
    if (heatT && o.length > 1) { // Heat slim gebruiken (Ricky 06-12): weinig kaarten = afmaken (risico: hij kan goede kaarten hebben); veel kaarten = Heat laten verhogen
      var lo = o.slice().sort(function (x, y) { return P(x).hand.length - P(y).hand.length; }), hi = lo[lo.length - 1], mine = P(pi).hand.filter(function (x) { return isHeatBasic(x) || (isSp(x) && SPEC[x.k].heat) || x.r === 'A' || (isSp(x) && x.k === 'stopheat'); }).length;
      var chain = []; for (var ck = 1; ck < G.players.length; ck++) { var ci = nextIdx(pi, ck); if (ci === pi) break; if (isOut(ci)) continue; if (P(ci).hand.length === 1 && o.indexOf(ci) >= 0) chain.push(ci); else break; }
      if (chain.length >= 2) return chain[chain.length - 1]; // Save The Table: Attack from the Back — begin bij de verste speler met 1 kaart
      if (lvl() === 'legend') { var wk = o.filter(function (x) { return memWeak(pi, x); }).sort(function (x, y) { return P(x).hand.length - P(y).hand.length; }); if (wk.length && P(wk[0]).hand.length <= 8) return wk[0]; } // Legend: Heat naar wie (gezien via Snitch/Poort/Light) geen verdediging heeft
      if (P(lo[0]).hand.length <= 3 && Math.random() < 0.7) return lo[0];
      if (mine >= 2 && P(hi).hand.length >= P(pi).hand.length + 4 && Math.random() < 0.5) return hi;
    }
    o.sort(function (x, y) { return (P(x).hand.length - 2 * Math.min(hotOf(x), 6)) - (P(y).hand.length - 2 * Math.min(hotOf(y), 6)); }); return o[0]; }
  function modeTarget(pi, o, heatT) { // Mode-tactiek (25-12): bots spelen mee met de regels van de mode
    if (G.opts.noModeTac || o.length < 2) return null;
    if (G.dealers && G.dealers.length) { // HeataCino: tafel tegen de Dealers — de tafel valt de Dealers aan, de Dealers vallen de tafel aan (nooit elkaar)
      var amD = G.dealers.indexOf(pi) >= 0, side = o.filter(function (x) { return amD ? G.dealers.indexOf(x) < 0 : G.dealers.indexOf(x) >= 0; });
      if (side.length && Math.random() < (lvl() === 'legend' ? 0.85 : 0.65)) return side.sort(function (x, y) { return P(x).hand.length - P(y).hand.length; })[0];
    }
    if (G.opts.risingFlame && G.flame && heatT) { // Rising Flame: een hoge vlam is het grootste doelwit — Heat naar wie het hoogst staat (Flame Reset)
      var hf = o.slice().sort(function (x, y) { return (G.flame[y] - G.flame[x]) || (P(x).hand.length - P(y).hand.length); })[0];
      if (G.flame[hf] >= 3 && G.flame[hf] > G.flame[pi] && P(hf).hand.length <= 10 && Math.random() < 0.6) return hf;
    }
    if (G.opts.infMode && G.infPts) { // Infinity: stop wie het dichtst bij de puntenlimiet zit
      var lim = G.opts.infMode.pts || 20, ld = o.slice().sort(function (x, y) { return G.infPts[y] - G.infPts[x]; })[0];
      if (G.infPts[ld] >= lim * 0.6 && G.infPts[ld] > G.infPts[pi] && Math.random() < 0.6) return ld;
    }
    return null;
  }
  function addHeatTo(pi, c, v) { G.lastHeat = { c: c, v: v, by: pi }; var was = G.heat > 0; G.heat = (was ? G.heat : 0) + v; capHeat(); G.lock = false; G.phase = 'heat'; say((was ? 'Heat staat op ' : 'HEAT! ') + G.heat + (was ? '.' : ' kaarten op het spel.')); }
  function doSniper10(pi, c, t, heat) {
    if (!heat) G.heat = 0;
    addHeatTo(pi, c, 10); G.sniper = true;
    var tt = t != null ? t : pickT(pi, true);
    say('🎯 10 Sniper op ' + P(tt).name + ': alleen Stop Heat, Cancel, Dief, Cloon, Verzekering, Shield, God, Angel of O.P mogen verdedigen. De rotatie blijft gelijk.');
    G.prevActor = pi; G.cur = tt; beginTurn(); return true;
  }
  // Magneet: 2 spelers gooien al hun Jokers, 2's en Speciale Heatkaarten (geen Ace, Stop Heat, Reset Heat, Overheat) in de Magneet — functies uit — jij stuurt de totale Heat naar 1 speler
  function magVal(x) { if (x.r === 'JK') return 5; if (x.r === '2') return 2; if (isSp(x) && SPEC[x.k].heat && ['overheat', 'resetheat', 'stopheat'].indexOf(x.k) < 0) return SPEC[x.k].heat; return 0; }
  // ---------- DEADLY SETUP — The Last-Card Showdown (Ricky 12-12) ----------
  function dsFits(x) { var t = G.top; if (!x || !t) return false; if (isSp(x)) return funcOk(x); return x.s === G.suit || x.r === t.r || x.r === 'JK'; }
  function deadlySetup(pi, c) {
    var R0 = nextIdx(pi, 1, -G.dir), act = [];
    for (var k = 0; k < G.players.length; k++) { var i = nextIdx(pi, k); if (isOut(i) || isPlaced(i)) continue; act.push(i); }
    say('💀 DEADLY SETUP — ' + P(pi).name + ' activeert de Last-Card Showdown. Iedereen gaat naar 1 kaart en klopt. ' + P(R0).name + ' (vóór de activator) krijgt de verantwoordelijkheid.');
    act.forEach(function (i) { var h = P(i).hand; if (!h.length) { var d0 = drawOne(randomDeck()); if (d0) h.push(d0); } var nm = h.filter(isNormal), keep = (nm.length ? nm : h)[Math.floor(Math.random() * (nm.length || h.length))]; h.splice(h.indexOf(keep), 1); toBottom(i); P(i).hand = [keep]; P(i).knocked = true; });
    var db = null; for (var dd = 0; dd < 7 && !db; dd++) { var dx = G.decks[dd].findIndex(function (x) { return x.r === 'J'; }); if (dx >= 0) db = G.decks[dd].splice(dx, 1)[0]; }
    if (!db) { var px = -1; for (var pp = G.pile.length - 1; pp >= 0; pp--) if (G.pile[pp].r === 'J') { px = pp; break; } if (px >= 0) db = G.pile.splice(px, 1)[0]; }
    if (db) { db.by = R0; G.pile.push(db); say('🃏 ' + P(R0).name + ' pakt een Boer (' + name(db) + ') en legt hem op tafel.'); }
    var rc = null, back = []; for (var tr = 0; tr < 30 && !rc; tr++) { var x = drawOne(randomDeck()); if (!x) break; if (isSp(x)) back.push(x); else rc = x; } back.forEach(function (x) { G.decks[randomDeck()].unshift(x); });
    if (rc) { rc.by = R0; G.pile.push(rc); G.top = rc; G.suit = rc.r === 'JK' ? (db ? db.s : SUITS[0]) : rc.s; } else if (db) { G.top = db; G.suit = db.s; }
    G.free = false; G.lock = false; G.phase = 'normal'; G.heat = 0;
    say('🎴 ' + P(R0).name + ' pakt een willekeurige kaart en legt hem open: ' + (rc ? name(rc) : '—') + ' — het symbool is ' + G.suit + '. Alleen een normale kaart rondt de winst af.');
    say('⏱ 3… 2… 1… OPEN! Iedereen tegelijk — wie legt als eerste zijn laatste kaart?');
    var cands = act.filter(function (i) { return dsFits(P(i).hand[0]); }), times = {}, hum = {}, any = false;
    cands.forEach(function (i) { if (P(i).bot || G.opts.hotseat) { var base = lvl() === 'easy' ? 900 : lvl() === 'legend' ? 250 : 500; times[i] = base + Math.random() * 1100; } else { hum[i] = 1; any = true; } });
    G.ds = { by: pi, R: R0, w: null, race: { cands: cands, times: times, hum: hum, seq: ++G.seq, t0: Date.now(), slam: {}, cd: 1260 } };
    hooks.render();
    var sq = G.ds.race.seq; hooks.later(function () { if (G.ds && G.ds.race && G.ds.race.seq === sq) dsResolve(); }, any ? 1260 + (G.opts.online ? 3000 : 2200) : 900);
    return true;
  }
  function dsSlam(pi) { var r = G && G.ds && G.ds.race; if (!r || r.cands.indexOf(pi) < 0 || r.slam[pi] != null) return false; r.slam[pi] = Math.max(0, Date.now() - r.t0 - (r.cd || 0)); return dsResolve(); }
  function dsResolve() {
    var r = G.ds.race, order = []; G.ds.race = null;
    r.cands.forEach(function (i) { var t = r.times[i] != null ? r.times[i] : r.slam[i]; if (t != null) order.push({ i: i, t: t }); }); order.sort(function (a, b) { return a.t - b.t; });
    var tix = G.pile.findIndex(function (x) { return isSp(x) && x.k === 'deadly'; });
    if (!order.length) { if (tix >= 0) (G.burn = G.burn || []).push(G.pile.splice(tix, 1)[0]); say('💀 Niemand kon spelen — Deadly Setup valt uit het spel. Free State Zone voor ' + P(nextIdx(G.ds.by)).name + '.'); var nb = nextIdx(G.ds.by); G.ds = null; G.free = true; G.prevActor = null; G.cur = nb; beginTurn(); return true; }
    var f = order[0].i, fc = P(f).hand[0];
    say('💥 ' + P(f).name + ' is als eerste binnen met ' + name(fc) + '!');
    order.slice(1).forEach(function (o) { give(o.i, 5, 'Deadly Setup — te laat'); P(o.i).knocked = false; say('⏱ ' + P(o.i).name + ' was te laat: 5 kaarten pakken (No Mercy).'); });
    P(f).hand.splice(0, 1); fc.by = f; G.pile.push(fc); G.top = fc;
    if (isNormal(fc)) {
      var by = G.ds.by, R0 = G.ds.R; G.ds.w = f;
      var sl = f === R0 ? by : f === by ? R0 : R0; G.p25slip = { by: f, slip: sl === f ? null : sl };
      say('💀 SHOWDOWN — ' + P(f).name + ' wint met zijn laatste normale kaart.' + (f === by ? ' De activator zelf: +3 extra punten!' : ' Slip: ' + P(sl).name + (f === R0 ? ' (de verantwoordelijke wint — de activator slipt).' : ' (had de verantwoordelijkheid).')));
      G.cur = f; return win(f, 'normal', fc);
    }
    if (tix >= 0) (G.burn = G.burn || []).push(G.pile.splice(tix, 1)[0]);
    var steps = 1; if (fc.r === 'A') { G.dir *= -1; say('Rotatie om — nu ' + (G.dir === 1 ? 'Heatflow' : 'HeatBack') + '.'); } else if (fc.r === '8') { steps = 2; say(P(nextIdx(f)).name + ' wordt overgeslagen.'); }
    say('💀 ' + name(fc) + ' is geen normale kaart — Deadly Setup is voorbij en valt uit het spel. De rotatie gaat verder; Free State Zone voor de volgende speler.');
    if (!P(f).hand.length) { give(f, 2, 'geen kaarten zonder winst'); }
    G.ds = null; G.free = true; G.prevActor = f; G.cur = nextIdx(f, steps); beginTurn(); return true;
  }
  function doMagneet(pi, c, a, heat) {
    var srcs = [a.m1, a.m2].filter(function (x) { return x != null && x !== pi && !invis(x); });
    if (srcs.length < 2) { var cand = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return !invis(x) && srcs.indexOf(x) < 0; }); cand.sort(function (x, y) { return P(y).hand.length - P(x).hand.length; }); while (srcs.length < 2 && cand.length) srcs.push(cand.shift()); }
    var tot = 0;
    srcs.forEach(function (i) { var q = P(i), xs = q.hand.filter(function (x) { return magVal(x) > 0; }); if (xs.length >= q.hand.length) xs = xs.slice(0, q.hand.length - 1); xs.forEach(function (x) { tot += magVal(x); q.hand.splice(q.hand.indexOf(x), 1); G.pile.splice(G.pile.length - 1, 0, x); }); say('🧲 ' + q.name + ' gooit ' + xs.length + ' Heatkaart' + (xs.length === 1 ? '' : 'en') + ' in de Magneet.'); if (q.hand.length === 1) { q.knocked = false; botKnock(i); } });
    G.heatQ.forEach(function (q) { tot += q.v; }); G.heatQ = [];
    var tm = a.target != null ? a.target : pickT(pi, true);
    if (!tot && !heat) { say('Magneet: niemand had Heat — geen effect.'); return fszPass(1); }
    G.heat = (heat ? G.heat : 0) + tot; G.lock = false; G.phase = 'heat'; G.lastHeat = { c: c, v: tot, by: pi };
    say('🧲 MAGNEET: ' + tot + ' Heat gebundeld — de Heat (' + G.heat + ') gaat naar ' + P(tm).name + '.');
    G.prevActor = pi; G.cur = tm; beginTurn(); return true;
  }
  function doHack(pi, cmd, suit) {
    if (G.hack) say('De oude Hacker vervalt — nooit twee Hackers tegelijk.');
    G.hack = { cmd: cmd || 'nospec', suit: suit || botSuit(pi), on: false, by: pi, free: null, self: false, rounds: 0, trk: rtNew(pi) };
    say('💻 HACKER: ' + P(pi).name + ' — commando voor iedereen behalve zichzelf, 2 volledige rondes: ' + hackName() + '. Boer verboden. Onzichtbaar is immuun.' + (G.hack.cmd === 'onlysuit' ? ' Symbool uitgesproken: dit commando kan niet meer gecanceld of gestolen worden.' : ''));
    return fszPass(1); // Ricky 14-12: na Hacker speelt de volgende speler (geen extra beurt)
  }
  function doGraaf(pi, di, n) {
    var p = P(pi); di = di != null && G.decks[di] && G.decks[di].length ? +di : randomDeck(); n = Math.max(1, Math.min(10, +n || 1));
    var d = G.decks[di], got = 0, back = [];
    while (got < n && d.length) { var x = d.pop(); if (isSp(x) && x.k === 'op') { back.push(x); continue; } p.hand.push(x); got++; }
    back.forEach(function (x) { d.unshift(x); });
    p.knocked = false;
    say('⛏ GRAAF: ' + p.name + ' pakt ' + got + ' kaart' + (got === 1 ? '' : 'en') + ' van maindeck ' + (di + 1) + (back.length ? ' (O.P mag niet: terug onder het deck)' : '') + '.');
    return extraTurn(pi, 'Graaf');
  }
  // –10: max 10 normale kaarten (3,4,5,6,9,10,Q) weg, symbool en cijfer maakt niet uit. Te weinig = open aanvullen van het maindeck tot 10 acties; een niet-normale kaart gaat naar je hand en –10 stopt. Hand leeg = –10-winst (2 punten).
  function doMin10(pi, c, pick) {
    var p = P(pi), gone = 0, acts = 0, blind = false, fail10 = false, mlog = [];
    G.pile.splice(G.pile.indexOf(c), 1);
    var all = p.hand.filter(isNormal), nn = all.slice(0, 10);
    if (pick && pick.length) { var ch = all.filter(function (x) { return pick.indexOf(x.id) >= 0; }); if (ch.length && ch.length <= 10) nn = all.length > 10 ? ch.concat(all.filter(function (x) { return ch.indexOf(x) < 0; })).slice(0, 10) : all; }
    nn.forEach(function (x) { p.hand.splice(p.hand.indexOf(x), 1); x.by = pi; G.pile.push(x); gone++; acts++; });
    // Ricky 18-12: bij –10 kies je zelf uit welke maindecks je pakt (een mens kiest per kaart; een bot kiest zelf)
    if (acts < 10 && !p.bot && G.decks.some(function (d) { return d.length; })) {
      G.m10d = { pi: pi, c: c, gone: gone, acts: acts, had: nn.length, mlog: mlog, fail: false, blind: false };
      G.pile.push(c); G.phase = 'm10'; say('–10: ' + p.name + ' gooit ' + gone + ' normale kaarten weg en pakt nu zelf nog ' + (10 - acts) + ' kaart(en) — kies telkens een maindeck.'); hooks.render(); return true;
    }
    while (acts < 10) {
      var d = drawOne(randomDeck()); if (!d) break; blind = true; acts++;
      mlog.push({ r: d.r, s: d.s, k: d.k, ok: isNormal(d) });
      if (isNormal(d)) { d.by = pi; G.pile.push(d); gone++; say('Blind Draw (open): ' + name(d) + ' — normaal, weg (' + acts + '/10).'); }
      else { p.hand.push(d); fail10 = true; say('Blind Draw (open): ' + name(d) + ' — geen normale kaart: open in je hand, Min 10 Grave lukt niet meer, maar je trekt door (' + acts + '/10).'); }
    } // Min 10 Grave (Ricky 11-12): altijd de volledige trekfase afmaken
    return min10End(pi, c, gone, nn.length, mlog, blind, fail10);
  }
  function m10Draw(pi, deckIdx) {
    var m = G && G.m10d; if (!m || m.pi !== pi || G.winner != null) return false;
    var p = P(pi); if (deckIdx == null || !G.decks[deckIdx] || !G.decks[deckIdx].length) deckIdx = randomDeck();
    var d = drawOne(deckIdx); if (!d) { G.m10d = null; G.phase = 'normal'; return min10End(pi, m.c, m.gone, m.had, m.mlog, m.blind, m.fail); }
    m.blind = true; m.acts++; m.mlog.push({ r: d.r, s: d.s, k: d.k, ok: isNormal(d) });
    if (isNormal(d)) { d.by = pi; G.pile.push(d); m.gone++; say('Maindeck ' + (deckIdx + 1) + ' (open): ' + name(d) + ' — normaal, weg (' + m.acts + '/10).'); }
    else { p.hand.push(d); m.fail = true; say('Maindeck ' + (deckIdx + 1) + ' (open): ' + name(d) + ' — geen normale kaart: open in je hand, Min 10 Grave lukt niet meer, maar je trekt door (' + m.acts + '/10).'); }
    if (m.acts >= 10 || !G.decks.some(function (x) { return x.length; })) { G.m10d = null; G.phase = 'normal'; return min10End(pi, m.c, m.gone, m.had, m.mlog, m.blind, m.fail); }
    hooks.render(); return true;
  }
  function min10End(pi, c, gone, had, mlog, blind, fail10) {
    var p = P(pi), nn = { length: had };
    for (var ix = G.pile.length - 1; ix >= 0; ix--) if (G.pile[ix].id === c.id) G.pile.splice(ix, 1);
    // Ricky 01-01: alle weggegooide normale kaarten komen in willekeurige volgorde óp het speeldeck (–10 eronder) — er ligt dus altijd een symboolgebonden kaart bovenop
    var m10c = gone > 0 ? G.pile.splice(G.pile.length - gone, gone) : [];
    for (var si = m10c.length - 1; si > 0; si--) { var sj = Math.floor(Math.random() * (si + 1)), st = m10c[si]; m10c[si] = m10c[sj]; m10c[sj] = st; }
    G.pile.push(c); m10c.forEach(function (x) { G.pile.push(x); }); G.top = G.pile[G.pile.length - 1];
    say('–10: ' + p.name + ' gooit ' + gone + ' normale kaarten weg' + (blind ? ' (met Blind Draw)' : '') + '.' + (gone ? ' Bovenop ligt nu ' + name(G.top) + ' — volg die kaart.' : '') + (fail10 ? ' 🪦 Min 10 Grave mislukt — de trekfase is klaar, je mag je hand weer dichtdoen.' : ''));
    if (blind) G.m10 = { by: pi, seq: (G.m10 ? G.m10.seq : 0) + 1, had: nn.length, draws: mlog, won: p.hand.length === 0 }; // Ricky 14-12: Min 10 Grave-animatie
    if (p.hand.length === 0) return win(pi, blind ? 'miracle' : 'min10', c);
    if (p.hand.length === 1) p.knocked = false;
    botKnock(pi);
    return fszPass(1);
  }
  function poortOk(x) { return !(isSp(x) && (x.k === 'op' || x.k === 'overheat' || x.k === 'opab')); } // Poortkaart Intelligence: O.P, Overheat en O.P Ability mag je niet pakken
  function poortTake(pi, cardId, from) {
    var tp = from != null ? from : G.poort && G.poort.by === pi ? G.poort.from : null; if (tp == null) return false;
    var th = P(tp).hand, c = th.find(function (x) { return x.id === cardId && poortOk(x); }); if (!c) return false;
    th.splice(th.indexOf(c), 1); P(pi).hand.push(c); P(pi).knocked = false; if (th.length === 1) { P(tp).knocked = false; botKnock(tp); }
    G.poort = null; G.phase = 'normal';
    say('🚪 ' + P(pi).name + ' pakt 1 kaart uit de hand van ' + P(tp).name + (P(pi).bot ? '' : ' (' + name(c) + ')') + ' en geeft de rest terug.');
    return extraTurn(pi, 'Poort');
  }
  function reveal(list, by) {
    var pb = by != null ? by : G.cur; list = list.filter(function (x, k) { return list.indexOf(x) === k; });
    if (list.length === 1 && arguments[2] === 2) { for (var s = 1; s < G.players.length; s++) { var o = nextIdx(pb, s); if (o !== pb && o !== list[0] && !invis(o)) { list.push(o); break; } } } // Super Snitch: altijd 2 verschillende spelers
    G.revSeq = (G.revSeq || 0) + 1;
    G.reveal = { who: list, by: by != null ? by : G.cur, seq: G.revSeq, until: Date.now() + 6000, cards: list.map(function (i) { return P(i).hand.map(function (c) { return { id: c.id, r: c.r, s: c.s, k: c.k }; }); }) };
    var pbm = by != null ? by : G.cur; G.mem = G.mem || {}; G.mem[pbm] = G.mem[pbm] || {}; list.forEach(function (i) { if (i !== pbm) G.mem[pbm][i] = { n: P(i).hand.length, def: P(i).hand.filter(isDefC).map(function (x) { return x.id; }) }; }); // Legend-geheugen: wat de bot zag, onthoudt hij
    list.forEach(function (i) { say('👁 ' + P(i).name + ' toont: ' + (P(i).hand.map(name).join(', ') || 'niets') + '.'); });
  }

  function chooseSuit(pi, s) { if (G.phase !== 'chooseSuit' || pi !== G.cur) return;
    if (G.dzPick === pi && G.dz) { G.dzPick = null; G.suit = s; G.phase = 'normal'; say(P(pi).name + ' kiest ' + s + '.'); G.prevActor = pi; G.cur = G.dz.by; beginTurn(); return; } G.suit = s; G.phase = 'normal'; say('Nieuw symbool: ' + s + '.'); afterPlay(pi, G.top, 1); }

  function afterPlay(pi, c, steps) { G.phase = 'normal'; if (G.sc != null && G.sc !== pi) { G.sc = null; G.scPlays = 0; G.scHeat = null; } if (G.opts.jumpIn && isNormal(c) && !c.virt && G.sc !== pi) return offerJump(pi, c, steps); return passTurn(steps); } // Ricky 07-12: geen Jump In tijdens Super Combo

  // ---------- reacties: Cancel, Dief, Cloon (buren) · God = Cancel+, Devil = Dief+ (overal) ----------
  // Heat Reactivatie Regel: een kaart die de Heat beëindigt (Stop Heat, Cancel, Cancel+, God) mag zelf nog gecanceld of gestolen worden
  function isEnder(c) { return isSp(c) && ['stopheat', 'cancel', 'cancelp', 'god'].indexOf(c.k) >= 0; }
  function reWindow(c) { return isEnder(c) && (G.reWin || G.phase === 'heat'); }
  function reactable(c) { if (reWindow(c)) return true; if (G && isSp(c) && c.k === 'op' && !G.heat && G.players.some(function (q, i) { return i !== G.cur && hasAb(i, 'blitz'); })) return true; if (G && G.opts.opMode && isSp(c) && c.k === 'op') return true; if ((isSp(c) ? c.k !== 'opdestroy' : (c.r === 'JK' || c.r === '2' || G.phase === 'heat')) && G && [nextIdx(G.cur, 1), nextIdx(G.cur, -1)].some(function (i) { return P(i).hand.some(function (x) { return isSp(x) && x.k === 'opdestroy'; }); })) return true; if (isSp(c)) return ['op', 'royalq', 'royal10', 'omni', 'echo', 'overheat', 'stopheat', 'cancel', 'dief', 'cloon', 'cancelp', 'diefp', 'cloonp', 'weerkaats', 'resetheat'].indexOf(c.k) < 0 && !SPEC[c.k].ab; return FUNC_R.indexOf(c.r) >= 0; }
  function targetsMe(ri, c, ans) {
    if (isSp(c) && c.k === 'superreset') return !!ans && (!ans.how || ans.how === 'func') && Array.isArray(ans.srList) && ans.srList.indexOf('all') < 0 && ans.srList.map(Number).indexOf(ri) >= 0; // Ricky 01-01: Weerkaats ook tegen Super Reset (als jij gekozen bent)
    if (!isSp(c) || !ans || (ans.how && ans.how !== 'func') || TARGETED.indexOf(c.k) < 0) return false;
    if (c.k === 'devil' && ['onekaart', 'supersnitch'].indexOf(ans.f) < 0) return false;
    if (c.k === 'demon' && ['s10shift', 's10sniper'].indexOf(ans.f) < 0) return false;
    if (c.k === 'human' && ans.f !== 'hacker') return false;
    return ans.target === ri || ans.target2 === ri;
  }
  function reactOptions(ri, from, c, ans) {
    var o = reactOptions0(ri, from, c, ans);
    if (reWindow(c)) { var rw = o.filter(function (x) { return (G.crevWin ? ['cancel', 'cancelplus'] : ['cancel', 'cancelplus', 'dief', 'diefplus']).indexOf(x[0]) >= 0; });
      if (isSp(c) && c.k === 'stopheat' && !G.crevWin && G.heat > 0) rw.filter(function (x) { return x[0] === 'dief' || x[0] === 'diefplus'; }).forEach(function (x) { rw.push([x[0] + 'sh', x[1], '🖐⛔ ' + x[2] + ': steel de Stop Heat en gebruik hem zelf (Stopheat Theft)']); }); // Ricky 25-12: Stopheat Theft Win
      return rw; }
    var hc = !isSp(c) && (c.r === 'JK' || c.r === '2' || G.phase === 'heat');
    if (ri !== from && !isOut(ri) && ((isSp(c) && c.k !== 'opdestroy') || hc) && (ri === nbr(from, 1) || ri === nbr(from, -1) || targetsMe(ri, c, ans))) {
      var dd = P(ri).hand.find(function (x) { return isSp(x) && x.k === 'opdestroy'; });
      var heatHit = G.phase === 'heat' || hc || (isSp(c) && !!SPEC[c.k].heat);
      if (dd) o = o.concat([['destroy', dd.id, heatHit ? 'O.P Destroy: vernietig ' + name(c) + ' en de hele Heat' : 'O.P Destroy: vernietig ' + name(c)]]);
    }
    return o;
  }
  function reactOptions0(ri, from, c, ans) {
    if (ri === from || isOut(ri)) return [];
    if (hasAb(from, 'ghost')) return []; // Ghost: niemand kan van hem stelen, cancelen of klonen
    var nb = ri === nbr(from, 1) || ri === nbr(from, -1) || targetsMe(ri, c, ans), out = [] /* Ricky 15-12: plekgebonden = op jezelf of je buren links/rechts — wie het doelwit is mag dus altijd reageren */, h = P(ri).hand;
    function has(k) { return h.find(function (x) { return isSp(x) && x.k === k; }); }
    var func = !isSp(c), fnc = func && !isHeatBasic(c); // functiekaart (A, 7, 8, J, K)
    var big = isSp(c) && ['lms', 'blackhole', 'superreset', 'flow'].indexOf(c.k) >= 0; // Side Position Rule (Ricky 01-01): LMS, Super Reset, Flow, Black Hole — buren: volledige tegenactie · op afstand: Cancel alleen voor jezelf, Cancel+/Dief+ volledig
    var noClone = isSp(c) && ['flow', 'blackhole', 'lms'].indexOf(c.k) >= 0; // Ricky 01-01: Cloon mag je niet gebruiken op Flow, Black Hole en LMS
    if (G.opts.opMode && isSp(c) && c.k === 'op') { var myOp = has('op'); return myOp ? [['cancelplus', myOp.id, 'Jouw O.P als Cancel+ (O.P Mode)'], ['diefplus', myOp.id, 'Jouw O.P als Dief+ — steel de O.P (O.P Mode)'], ['cloonplus', myOp.id, 'Jouw O.P als Cloon+ — kopieer de O.P (O.P Mode)']].concat(G.heat > 0 ? [] : [['freeze', myOp.id, 'Jouw O.P als Freeze (O.P Mode)']]) : []; } // Ricky 18-12 (aantallen Cancel 5, Dief 5, Cloon 4 = Lore #21): in O.P Mode mag O.P een O.P cancelen, stelen, klonen en freezen // O.P kan alleen door een andere O.P gestopt worden
    if (isSp(c) && c.k === 'op' && hasAb(ri, 'blitz') && !G.heat) return [['blitzop', abCard(ri, 'blitz').id, '⚡ BLITZ! — onderschep de O.P vóór de aankondiging']]; // Ricky 11-12: Blitz Split-Second Intercept
    if (guarded(c)) return []; // O.P, Overheat en Rare Cards: niet te stelen, cancelen, klonen of freezen
    var heatNow = G.heat > 0 && G.phase === 'heat';
    var clonable = !(isSp(c) && (SPEC[c.k].trap || SPEC[c.k].ab || c.k === 'overheat' || c.k === 'op' || ['flow', 'blackhole', 'lms'].indexOf(c.k) >= 0)); // Ricky 18-12: Cloon/Cloon+ op functiekaarten, speciale (Heat)kaarten en multifunctionele kaarten — ook tijdens Heat; niet op trapcards, abilities, Overheat en O.P
    if (nb && has('cancel') && !fnc) out.push(['cancel', has('cancel').id, big ? 'Cancel — volledige functie uitschakelen (je zit ernaast)' : 'Cancel']);
    if (!nb && has('cancel') && big) out.push(['cancelself', has('cancel').id, 'Cancel (op afstand: alleen voor jezelf)']);
    if (nb && has('dief')) out.push(['dief', has('dief').id, 'Dief']);
    if (nb && has('cloon') && clonable) out.push(['cloon', has('cloon').id, 'Cloon']);
    if (has('god') && !fnc) out.push(['cancelplus', has('god').id, 'God: Cancel+']);
    if (has('cancelp') && !fnc) out.push(['cancelplus', has('cancelp').id, 'Cancel+']);
    if (has('devil')) out.push(['diefplus', has('devil').id, 'Devil: Dief+']);
    if (has('diefp')) out.push(['diefplus', has('diefp').id, 'Dief+']);
    if (has('freeze') && !(isSp(c) && c.k === 'supercombo') && !heatNow && !hc0(c)) out.push(['freeze', has('freeze').id, 'Freeze']); // Ricky 18-12: Freeze op alles behalve Heat (ook functiekaarten), niet op O.P en Overheat // Ricky 07-12: Freeze op beide momenten (vóór én midden in de actie); bij Super Combo pas als er al een kaart op ligt
    if (has('cloonp') && clonable) out.push(['cloonplus', has('cloonp').id, 'Cloon+']);
    if (has('op') && !G.opts.opMode) { var opc = has('op'); if (!fnc) out.push(['cancelplus', opc.id, 'O.P als Cancel+']); out.push(['diefplus', opc.id, 'O.P als Dief+']); if (clonable) out.push(['cloonplus', opc.id, 'O.P als Cloon+']); } // Ricky 11-12: O.P vanuit elke kant (sinds de Plus-kaarten)
    if (has('angel') && clonable) out.push(['cloonplus', has('angel').id, 'Angel: Cloon+']);
    if (has('weerkaats') && targetsMe(ri, c, ans)) {
      var ht = HEAT_TARGET.indexOf(c.k) >= 0;
      var srIn = isSp(c) && c.k === 'superreset' && ans && Array.isArray(ans.srList) ? ans.srList.map(Number) : null;
      others(ri, ht).forEach(function (x) { if (x[0] !== ri && !invis(x[0]) && !(srIn && srIn.indexOf(x[0]) >= 0)) out.push(['weerkaats', has('weerkaats').id, 'Weerkaats → ' + P(x[0]).name, x[0]]); });
    }
    return out;
  }
  function hc0(c) { return isHeatBasic(c) || (isSp(c) && !!SPEC[c.k].heat); }
  function canReact(pi, c, ans) { if (!reactable(c)) return false; return G.players.some(function (p, i) { return reactOptions(i, pi, c, ans).length > 0; }); }
  function openReact(eff) {
    var humans = {}, anyH = false;
    G.players.forEach(function (q, i) { if (q.bot || G.opts.hotseat) return; var o = eff.exo ? exoReact(i, eff.pi) : eff.abil ? abReact(i, eff.pi) : reactOptions(i, eff.pi, eff.c, eff.ans); if (o.length) { humans[i] = o; anyH = true; } });
    G.react = { eff: eff, human: humans[0] || [], humans: humans, seq: ++G.seq };
    hooks.render();
    var s = G.react.seq, bot = null;
    G.players.forEach(function (p, i) {
      if (!p.bot || bot) return;
      var opts = eff.exo ? exoReact(i, eff.pi) : eff.abil ? abReact(i, eff.pi) : reactOptions(i, eff.pi, eff.c, eff.ans); if (!opts.length) return;
      var dz0 = opts.find(function (o) { return o[0] === 'destroy'; });
      if (dz0 && isSp(eff.c) && (eff.c.k === 'op' || SPEC[eff.c.k].multi || ['god', 'devil', 'angel', 'demon', 'human', 'lms', 'blackhole', 'superreset', 'joker20', 'j10'].indexOf(eff.c.k) >= 0 || Math.random() < 0.3)) { bot = { i: i, o: dz0 }; return; }
      var shO = opts.find(function (o) { return /^dief(plus)?sh$/.test(o[0]); });
      if (shO && lvl() !== 'easy') { var dcard = P(i).hand.find(function (x) { return x.id === shO[1]; }), restH = P(i).hand.filter(function (x) { return x !== dcard; }); // Stopheat Theft Intelligence: loer op Stop Heat als je daarna kunt kloppen en uitgaan
        if (restH.length === 1 && isWin(restH[0]) && Math.random() < (lvl() === 'legend' ? 0.97 : 0.75)) { bot = { i: i, o: shO }; return; }
        if (restH.length <= 3 && Math.random() < 0.35) { bot = { i: i, o: shO }; return; } }
      var wk = opts.filter(function (o) { return o[0] === 'weerkaats'; });
      if (wk.length && Math.random() < 0.8) { bot = { i: i, o: wk.sort(function (x, y) { return P(x[3]).hand.length - P(y[3]).hand.length; })[0] }; return; }
      var big = G.heat + heatValue(eff.c) >= 10 || (isSp(eff.c) && ['reset', 'onekaart', 'symbool', 'god', 'devil', 'jshift', 'sniper'].indexOf(eff.c.k) >= 0);
      var o = opts[Math.floor(Math.random() * opts.length)];
      if (/^dief(plus)?$/.test(o[0]) && lvl() !== 'easy' && P(i).hand.length <= 5) { var oSh = opts.find(function (x) { return x[0] === o[0] + 'sh'; }); if (oSh) o = oSh; } // met weinig kaarten: Stopheat Theft i.p.v. gewone Dief
      var rp = lvl() === 'easy' ? (big ? 0.15 : 0.04) : lvl() === 'legend' ? (big ? 0.8 : 0.22) : (big ? 0.45 : 0.12);
      if (lvl() === 'legend' && P(eff.pi).hand.length <= 2) rp = 0.95; // Legend: stop altijd iemand die bijna wint
      if (/^dief/.test(o[0]) && lvl() !== 'easy') { var ek = eff.c, ekS = isSp(ek) ? ek.k : null; // Dief Intelligence (Ricky 14-12): steel wat voordeel geeft
        if (ekS && (SPEC[ekS].multi || ['god', 'devil', 'angel', 'demon', 'human', 'animal'].indexOf(ekS) >= 0)) rp = Math.max(rp, lvl() === 'legend' ? 0.95 : 0.7);
        else if (ekS && ['stopheat', 'stopheatx', 'switch', 'poort'].indexOf(ekS) >= 0) rp = Math.max(rp, lvl() === 'legend' ? 0.75 : 0.5);
        else if (!ekS && (['2', 'A', '8'].indexOf(ek.r) >= 0 || (ek.r === 'J' && !duo()))) rp *= 0.1; }
      var fzO = opts.find(function (x) { return x[0] === 'freeze'; }), ek2 = isSp(eff.c) ? eff.c.k : '';
      if (fzO && lvl() !== 'easy' && foeOf(i, eff.pi) && (P(eff.pi).hand.length <= 2 || (['min10', 'supercombo', 'shine', 'lms', 'superreset', 'symbool', 'hacker'].indexOf(ek2) >= 0 && P(eff.pi).hand.length <= 6)) && Math.random() < (lvl() === 'legend' ? 0.9 : 0.6)) { bot = { i: i, o: fzO }; return; } // Freeze Intelligence (Ricky 14-12): onderbreek wie bijna wint
      var bzO = opts.find(function (x) { return x[0] === 'blitzop'; }); if (bzO && lvl() !== 'easy' && foeOf(i, eff.pi)) { o = bzO; rp = Math.max(rp, lvl() === 'legend' ? 0.9 : 0.55); } // ontdekte skill (Ricky 15-12): Blitz om O.P tegen te houden
      if (eff.crev && lvl() !== 'easy') { var ow = eff.crev.orig.pi; rp = ow === i || (G.opts.teamMode && teamOf(ow) === teamOf(i)) ? 0.85 : 0.05; } // Cancel Reversal: help je eigen kaart (of teamgenoot) terug
      if (Math.random() < rp) bot = { i: i, o: o };
    });
    var wait = anyH ? slowW(G.opts.online ? 6000 : 4000) : 0;
    hooks.later(function () {
      if (!G.react || G.react.seq !== s) return;
      if (bot) return doReact(bot.i, bot.o[0], bot.o[3]);
      var e = G.react.eff; G.react = null; resolve(e);
    }, bot ? Math.min(wait || 700, 700 + Math.random() * 900) : wait);
    return true;
  }
  function finishCancel(ch, ri) {
    G.reWin = false; G.crevWin = false;
    endHeat(ch.kind === 'cancel' ? 'Cancel' : 'Cancel+');
    if (ch.against) { G.dir *= -1; say('Tegen de tijd in — de tijd gaat terug.'); }
    if (ch.kind === 'cancelplus') return extraTurn(ri, 'Cancel+');
    G.free = true; G.prevActor = ri; G.cur = nextIdx(ri); beginTurn(); return true;
  }
  // Cancel Reversal (Ricky 14-12): een Cancel op een Cancel — de oorspronkelijke kaart mag alsnog, maar alleen binnen het activatievenster: de oorspronkelijke speler moet sneller zijn dan de volgende speler
  function cancelReversal(eff, ri, kind, card) {
    G.reWin = false; G.crevWin = false; G.pile.push(card); G.top = card;
    var o = eff.crev.orig, op = o.pi, nx = nextIdx(ri);
    say('🔁 CANCEL REVERSAL: ' + P(ri).name + (kind === 'cancel' ? ' cancelt' : ' cancelt met Cancel+') + ' de Cancel van ' + P(eff.pi).name + ' — ' + P(op).name + ' mag ' + name(o.c) + ' alsnog uitvoeren, als hij sneller is dan ' + P(nx).name + '!');
    if (nx === op || isOut(nx)) { say('⚡ ' + P(op).name + ' is direct aan zet: ' + name(o.c) + ' gaat alsnog door.'); return resolve(o); }
    var hO = !P(op).bot && !G.opts.hotseat, hN = !P(nx).bot && !G.opts.hotseat, L = lvl();
    var tb = function () { return (L === 'legend' ? 250 : L === 'easy' ? 900 : 450) + Math.random() * 900; };
    G.crev = { orig: o, by: op, nx: nx, seq: ++G.seq, hO: hO, hN: hN, t0: Date.now() }; var s = G.crev.seq;
    hooks.render();
    if (!hO) hooks.later(function () { crevGo(op, s); }, tb());
    if (!hN) hooks.later(function () { crevLate(nx, s); }, tb() + (hO ? 1100 : 0));
    hooks.later(function () { if (G && G.crev && G.crev.seq === s) { if (hO && !hN) crevLate(nx, s); else if (hN && !hO) crevGo(op, s); else crevLate(nx, s); } }, 4500);
    return true;
  }
  function crevGo(pi, s) { if (!G || !G.crev || (s != null && G.crev.seq !== s) || G.crev.by !== pi) return false; var o = G.crev.orig; G.crev = null; G.seq++; say('⚡ ' + P(pi).name + ' legt zijn kaart op tijd neer: ' + name(o.c) + ' wordt alsnog uitgevoerd.'); return resolve(o); }
  function crevLate(pi, s) { if (!G || !G.crev || (s != null && G.crev.seq !== s) || G.crev.nx !== pi) return false; var o = G.crev.orig; G.crev = null; G.seq++; say('⏱ Te laat — ' + P(pi).name + ' speelt eerst: het activatievenster van ' + name(o.c) + ' is voorbij.'); G.free = true; G.phase = 'normal'; G.prevActor = pi; G.cur = pi; beginTurn(); return true; }
  // Heat Reactivatie: het beëindigen van de Heat wordt gecanceld of gestolen → de Heat is direct weer actief
  function reactivate(eff, ri, kind, card) {
    G.reWin = false; var r = P(ri), steal = /^dief/.test(kind), theft = /sh$/.test(kind);
    G.pile.push(card); G.top = card;
    if (steal) { var ix = G.pile.lastIndexOf(eff.c); if (ix >= 0) G.pile.splice(ix, 1); var hx = G.heatCards.indexOf(eff.c); if (hx >= 0) G.heatCards.splice(hx, 1); eff.c.by = ri; r.hand.push(eff.c); r.knocked = false; }
    say('🔥 HEAT REACTIVATIE: ' + r.name + (steal ? ' steelt ' : ' cancelt ') + name(eff.c) + ' van ' + P(eff.pi).name + ' — de Heat is weer actief!');
    if (eff.reChain) { var o = eff.reChain.orig; return resolve(o); } // de gecancelde Heat-kaart gaat alsnog door
    G.phase = 'heat'; G.free = false; G.cur = eff.pi; G.mustHeat = null;
    if (theft && steal) { // 🖐⛔ Stopheat Theft (Ricky 25-12): de dief gebruikt de gestolen Stop Heat direct zelf op dezelfde Heat
      G.cur = ri; G.shTheft = ri; hs(ri, 'shTheft'); say('🖐⛔ STOPHEAT THEFT: ' + r.name + ' gebruikt de gestolen Stop Heat direct zelf op dezelfde Heat!');
      if (play(ri, eff.c.id)) return true;
      G.cur = eff.pi; G.shTheft = null;
    }
    say('Heat staat op ' + G.heat + ' — ' + P(eff.pi).name + ' moet opnieuw verdedigen of de Heat pakken.');
    beginTurn(); return true;
  }
  // 📨 Wie stuurde wat naar wie (Ricky 15-12): voor de tekst «Van X naar jou»
  function sentTo(to, from, what, k) { if (!G || to == null || from == null || to === from) return; G.sent = G.sent || []; G.sentN = (G.sentN || 0) + 1; G.sent.push({ n: G.sentN, to: to, from: from, what: what, k: k || null, turn: G.turns || 0 }); if (G.sent.length > 40) G.sent.shift(); }
  function doReact(ri, kind, tgt, ans2) {
    if (!G.react) return false;
    var eff = G.react.eff, opt = (eff.exo ? exoReact(ri, eff.pi) : eff.abil ? abReact(ri, eff.pi) : reactOptions(ri, eff.pi, eff.c, eff.ans)).find(function (o) { return o[0] === kind && (kind !== 'weerkaats' || tgt == null || o[3] === +tgt); });
    if (!opt) return false;
    G.react = null; try { sentTo(eff.pi, ri, String(opt[2] || kind).replace(/ —.*$/, '') + ' op jouw ' + name(eff.c), kind); } catch (e) {}
    if (kind === 'blitzop') { var rb = P(ri), bc = abCard(ri, 'blitz'); rb.ab.splice(rb.ab.indexOf(bc), 1); bc.by = ri; G.pile.push(bc); G.top = bc; G.free = true; G.phase = 'normal'; G.blitzN = ri; G.blitzBreak = ri;
      say('⚡ «BLITZ!» — ' + rb.name + ' onderschept de O.P van ' + P(eff.pi).name + ' in de fractie van een seconde, vóór de aankondiging: de O.P-functie gaat niet af. Blitz is opgeofferd — ' + rb.name + ' speelt nu een normale kaart.');
      G.prevActor = eff.pi; G.cur = ri; beginTurn(); return true; }
    if (G.turnSpBy !== ri) { G.turnSp = []; G.turnSpBy = ri; } G.turnSp.push(kind.replace('plus', '').replace('self', ''));
    var r = P(ri), card = r.hand.find(function (x) { return x.id === opt[1]; }); card.by = ri;
    try { var hb = kind.replace('plus', '').replace('self', '').replace(/sh$/, ''), ek = eff.c ? cKey(eff.c) : null; hs(ri, 'r_' + hb); hsC(ri, cKey(card), 'ok');
      if (ek && eff.pi !== ri) { if (hb === 'dief' || hb === 'cloon') hsC(eff.pi, ek, 'o'); else if (hb === 'cancel' || hb === 'freeze' || hb === 'destroy') hsC(eff.pi, ek, 'b'); } } catch (e) {}
    if (eff.exo) { r.hand.splice(r.hand.indexOf(card), 1); return exoBlocked(eff, ri, kind, card); }
    r.hand.splice(r.hand.indexOf(card), 1); r.knocked = r.hand.length === 1 ? r.knocked : false;
    var against = ri === nbr(eff.pi, -1); // speler vóór de actor = tegen de tijd in
    if (checkKnocks(ri)) { r.hand.push(card); return true; }
    if (kind === 'destroy') {
      var dix = G.pile.lastIndexOf(eff.c); if (dix >= 0) G.pile.splice(dix, 1); else { var dh = P(eff.pi).hand.indexOf(eff.c); if (dh >= 0) P(eff.pi).hand.splice(dh, 1); }
      G.destroyed = (G.destroyed || []).concat([eff.c]);
      var heatHit2 = eff.was === 'heat' || G.phase === 'heat' || isHeatBasic(eff.c) || (isSp(eff.c) && !!SPEC[eff.c.k].heat);
      if (heatHit2) destroyHeat(r.name, (isHeatBasic(eff.c) || (isSp(eff.c) && !!SPEC[eff.c.k].heat)) ? 1 : 0);
      G.pile.push(card); G.top = card;
      say('💥 ' + r.name + ' speelt O.P DESTROY: de functie van ' + name(eff.c) + ' (' + P(eff.pi).name + ') gaat weg' + (heatHit2 ? ' en de hele Heat is uitgeschakeld' : '') + ' — vernietigde kaarten zijn uit het spel tot de ronde gewonnen is. Free State Zone voor ' + r.name + ': hij speelt nog een keer.');
      G.free = true; G.prevActor = eff.pi; G.cur = ri; beginTurn(); return true;
    }
    if (kind === 'weerkaats') {
      G.pile.splice(G.pile.length - 1, 0, card);
      var nt = opt[3];
      if (isSp(eff.c) && eff.c.k === 'superreset' && Array.isArray(eff.ans.srList)) eff.ans.srList = eff.ans.srList.map(function (v) { return +v === ri ? nt : v; });
      else if (eff.ans.target === ri) eff.ans.target = nt; else eff.ans.target2 = nt;
      say('↪ ' + r.name + ' speelt WEERKAATS: het effect van ' + name(eff.c) + ' gaat naar ' + P(nt).name + '.');
      return resolve(eff);
    }
    if (kind === 'cloonplus') G.extraFor = null;
    G.cloneAns = (kind === 'cloon' || kind === 'cloonplus') && ans2 && typeof ans2 === 'object' ? ans2 : null;
    if (eff.abil) {
      var ap = P(eff.pi); ap.hand.splice(ap.hand.indexOf(eff.c), 1);
      if (kind === 'dief' || kind === 'diefplus') {
        r.hand.push(eff.c); card.by = ri; G.pile.push(card); G.top = card;
        say('🖐 ' + r.name + (kind === 'dief' ? ' speelt DIEF' : ' speelt ' + (card ? name(card) : 'Devil') + (card && card.k === 'diefp' ? '' : ' als DIEF+')) + ' en steelt de ability ' + SPEC[eff.c.k].n + ' bij de activatie.');
        if (against) { G.dir *= -1; say('Tegen de tijd in — de tijd gaat terug.'); }
        G.free = true; G.prevActor = eff.pi; G.cur = ri; beginTurn(); return true;
      }
      G.pile.push(eff.c);
    }
    if (kind === 'freeze') {
      G.pile.push(card); G.top = card;
      if (against) G.dir *= -1; var fb = nextIdx(ri); if (fb === eff.pi && G.players.length > 2) fb = nextIdx(fb); // Ricky 06-12: Freeze werkt als een 8 die je van overal mag gooien — de beurt gaat naar de speler ná de Freezer; de Freezer zelf speelt nooit nog een keer
      say('❄ ' + r.name + ' speelt FREEZE op ' + name(eff.c) + ' — de functie stopt' + (against ? ', tegen de tijd in: tijd terug' : ', de rotatie blijft gelijk') + ': de beurt gaat door vanaf ' + r.name + ' → ' + P(fb).name + ' is aan de beurt (FSZ).');
      G.free = true; G.prevActor = ri; G.cur = fb; beginTurn(); return true;
    }
    if (eff.crev && (kind === 'cancel' || kind === 'cancelplus')) return cancelReversal(eff, ri, kind, card);
    if (/sh$/.test(kind) && !(eff.reChain || (eff.was === 'heat' && isEnder(eff.c)))) kind = kind.replace(/sh$/, '');
    if ((eff.reChain || (eff.was === 'heat' && isEnder(eff.c))) && ['cancel', 'cancelplus', 'dief', 'diefplus', 'diefsh', 'diefplussh'].indexOf(kind) >= 0) return reactivate(eff, ri, kind, card);
    if (kind === 'cancelself') {
      G.pile.splice(G.pile.length - 1, 0, card);
      eff.exempt = (eff.exempt || []).concat([ri]);
      say('✋ ' + r.name + ' (overkant) speelt Cancel op ' + name(eff.c) + ' — alleen voor zichzelf.');
      return resolve(eff);
    }
    if ((kind === 'cancel' || kind === 'cancelplus') && !eff.reChain && (eff.was === 'heat' || isHeatBasic(eff.c) || (isSp(eff.c) && !!SPEC[eff.c.k].heat))) {
      G.pile.push(card); G.top = card;
      say('✋ ' + r.name + (kind === 'cancel' ? ' speelt CANCEL' : ' speelt CANCEL+') + ' op ' + name(eff.c) + ' — de Heat is gecanceld (nog niet officieel afgesloten).');
      var ce = { pi: ri, c: card, ans: {}, was: 'heat', reChain: { orig: eff, kind: kind, against: against } };
      G.reWin = true; var cr = canReact(ri, card, {}); G.reWin = false;
      if (cr) { G.reWin = true; return openReact(ce); }
      return finishCancel(ce.reChain, ri);
    }
    if (kind === 'cancel' || kind === 'cancelplus') {
      G.pile.push(card); G.top = card;
      say('✋ ' + r.name + (kind === 'cancel' ? ' speelt CANCEL' : ' speelt ' + (card ? name(card) : 'God') + ' als CANCEL+') + ' op ' + name(eff.c) + '.');
      if (!eff.abil && !eff.exo && !eff.crev && isSp(eff.c) && eff.was !== 'heat' && G.phase !== 'heat') { // Ricky 14-12 — Cancel Reversal: de Cancel kan zelf ook gecanceld worden
        var cre = { pi: ri, c: card, ans: {}, was: 'normal', crev: { orig: eff, kind: kind, against: against } };
        G.reWin = true; G.crevWin = true; var crr = canReact(ri, card, {}); G.reWin = false; G.crevWin = false;
        if (crr) { G.reWin = true; G.crevWin = true; return openReact(cre); }
      }
      endHeat(kind === 'cancel' ? 'Cancel' : 'Cancel+');
      var sideNb = ri === nbr(eff.pi, 1) || ri === nbr(eff.pi, -1);
      if (kind === 'cancelplus') { G.counterBy = { by: eff.pi, card: name(eff.c), target: ri, react: 'Cancel+' }; return extraTurn(ri, 'Cancel+'); }
      // Counter Slip Rule (Ricky 01-01): de speler die de kaart speelde blijft verantwoordelijk voor een slip; cancelt het doelwit op afstand, dan blijft de rotatie gewoon doorlopen vanaf de initiator
      G.counterBy = { by: eff.pi, card: name(eff.c), target: ri, react: 'Cancel', keep: !sideNb };
      if (!sideNb) { say('🔁 ROTATIE BLIJFT — ' + r.name + ' verdedigde zich alleen: de beurt gaat door na ' + P(eff.pi).name + ' → ' + P(nextIdx(eff.pi)).name + '. Wint die speler, dan slipt ' + P(eff.pi).name + ' (Counter Slip Rule).'); G.free = true; G.prevActor = eff.pi; G.cur = nextIdx(eff.pi); beginTurn(); return true; }
      if (against) { G.dir *= -1; say('Tegen de tijd in — de tijd gaat terug.'); }
      G.free = true; G.prevActor = eff.pi; G.cur = nextIdx(ri); beginTurn(); return true;
    }
    if (kind === 'dief' || kind === 'diefplus') {
      G.pile.pop(); G.top = G.pile[G.pile.length - 1] || null; G.pile.push(card); G.top = card;
      if (eff.was === 'heat' && heatValue(eff.c)) say('Heat blijft op ' + G.heat + '.');
      r.hand.push(eff.c);
      say('🖐 ' + r.name + (kind === 'dief' ? ' speelt DIEF' : ' speelt ' + (card ? name(card) : 'Devil') + (card && card.k === 'diefp' ? '' : ' als DIEF+')) + ' en steelt ' + name(eff.c) + '.');
      if (G.opts.teamMode && G.capt && eff.pi !== ri && teamOf(eff.pi) === teamOf(ri)) G.assistBy = { by: eff.pi, to: ri, how: (kind === 'dief' ? 'Dief' : 'Dief+') + ' op ' + name(eff.c) };
      if (against) { G.dir *= -1; say('Tegen de tijd in — de tijd gaat terug.'); }
      G.free = G.heat === 0; G.prevActor = eff.pi; G.cur = ri; beginTurn(); return true;
    }
    if (kind === 'cloon' || kind === 'cloonplus') {
      G.pile.push(card);
      say('🪞 ' + r.name + (kind === 'cloon' ? ' speelt CLOON' : ' speelt ' + (card ? name(card) : 'Angel') + (card && card.k === 'cloonp' ? '' : ' als CLOON+')) + ' op ' + name(eff.c) + ' — ' + P(eff.pi).name + ' verliest zijn beurt, ' + r.name + ' krijgt de functie' + (eff.c.r === '7' || eff.c.r === 'K' ? ' + nog een keer spelen (7/Heer).' : '.'));
      G.extraFor = eff.c.r === '7' || eff.c.r === 'K' ? ri : null; // Ricky 18-12: Cloon/Cloon+ — alleen nog een keer spelen als je hem op een 7 of Heer gebruikt
      if (against) { G.dir *= -1; say('Tegen de tijd in — de tijd gaat terug.'); }
      G.top = eff.c; G.cur = ri; G.prevActor = eff.pi; // de cloner krijgt de functie vanaf zijn eigen plek (ook bij 7/K-combo, 8, A, J)
      var ans = r.bot ? botChoice(ri, eff.c, eff.was) : (G.cloneAns || eff.ans || {}); G.cloneAns = null; // Ricky 11-12: de cloner kiest zelf de functie (multi = meer keuze)
      if (ans.target === ri) ans.target = invis(eff.pi) ? pickT(ri) : eff.pi;
      if (ans.target != null && ans.target === ri) ans.target = nextIdx(ri);
      if (isSp(eff.c) && eff.ans && eff.ans.how && eff.ans.how !== 'func') return basic(ri, virtual(eff.c, eff.ans.how, G.suit || SUITS[0]), eff.was, {});
      return isSp(eff.c) ? special({ pi: ri, c: eff.c, ans: ans, was: eff.was }) : basic(ri, eff.c, eff.was, ans);
    }
    return false;
  }

  // ---------- Jump In ----------
  // Jump In: exact dezelfde kaart buiten je beurt — ook op jezelf (meerdere gelijke kaarten lozen). Wie het snelst is, wint.
  function setNoJump(pi, off) { if (!G || pi == null) return false; G.noJump = G.noJump || {}; G.noJump[pi] = !!off; say('🦘 ' + P(pi).name + ' zet Jump In ' + (off ? 'UIT — hij doet niet meer mee aan Jump In-momenten.' : 'weer AAN.')); hooks.render(); return true; } // Ricky 15-12: Jump In als knop, per speler uit te zetten
  function offerJump(pi, c, steps, blocked) {
    var cands = [];
    G.players.forEach(function (p, i) { if ((p.hand.length < 2 && !(p.hand.length === 1 && hasAb(i, 'jumpinx') && p.knocked)) || isOut(i) || i === blocked || (G.noJump && G.noJump[i])) return; /* Ricky 14-12: Jump In op jezelf mag weer — daarna is gewoon de speler na jou aan de beurt (geen combo) */ var m = p.hand.find(function (x) { return x.r === c.r && (x.s === c.s || (hasAb(i, 'mirror') && !isSp(x) && color(x.s) && color(x.s) === color(c.s))); }) || (hasAb(i, 'mirror') ? p.hand.find(function (x) { return !isSp(x) && x.r === c.r && color(x.s) && color(x.s) === color(c.s); }) : null); /* Ricky 18-12: Jump In met speciale kaarten (Royal Queen / Royal 10) mag niet meer — buiten je beurt ingrijpen met een special kan alleen via Blitz */ if (!m && !isSp(c) && !c.virt) m = p.hand.find(function (x) { return isSp(x) && x.k === 'omni'; }); /* Ricky 29-12: Jump In mag ook met Omni — Omni wordt die kaart */ if (m) cands.push({ i: i, card: m, self: i === pi }); }); // Mirror: Jump In op kleur (rood ♥♦ / zwart ♠♣)
    if (!cands.length) return passTurn(steps);
    var human = cands.find(function (x) { return x.i === 0 && !P(0).bot; }), fast = null, jh = {}, anyJ = false;
    if (G.opts.hotseat) human = null;
    cands.forEach(function (x) { if (!P(x.i).bot && !G.opts.hotseat) { jh[x.i] = { id: x.card.id, self: x.self }; anyJ = true; } });
    cands.forEach(function (x) { if (!P(x.i).bot) return; if (isSp(x.card) && x.card.k === 'omni' && P(x.i).hand.length > 3) return; /* bots bewaren Omni tot het einde */ if (lvl() !== 'easy' && deadAfter(x.i, x.card)) return; /* Dead End Awareness */ if (lvl() !== 'easy' && P(nextIdx(x.i)).hand.length === 1 && !(G.opts.teamMode && G.capt && teamOf(nextIdx(x.i)) === teamOf(x.i))) return; /* Skill #17 Jump-In Timing: nooit Jump In als de speler direct na jou 1 kaart heeft */ if (Math.random() >= (lvl() === 'easy' ? (x.self ? 0.4 : 0.2) : lvl() === 'legend' ? 0.97 : (x.self ? 0.85 : 0.55))) return; x.t = 500 + Math.random() * 1000; if (!fast || x.t < fast.t) fast = x; });
    G.jump = { from: pi, card: c, steps: steps, human: human ? human.card.id : null, self: !!(human && human.self), humans: jh, seq: ++G.seq };
    hooks.render();
    var s = G.jump.seq, wait = anyJ ? slowW(G.opts.online ? 3500 : 1800) : 0;
    hooks.later(function () { if (!G.jump || G.jump.seq !== s) return; if (fast) return doJump(fast.i, fast.card.id); G.jump = null; passTurn(steps); }, fast ? Math.min(wait || 9999, fast.t) : wait);
    return true;
  }
  function doJump(pi, cardId) {
    if (!G.jump || (G.noJump && G.noJump[pi])) return false;
    var p = P(pi), c = p.hand.find(function (x) { return x.id === cardId; });
    var rqJ = !!(c && isSp(c) && ((c.k === 'royalq' && G.jump.card.r === 'Q') || (c.k === 'royal10' && G.jump.card.r === '10') || c.k === 'omni') && !isSp(G.jump.card)), omJ = !!(c && isSp(c) && c.k === 'omni' && rqJ), jcs = G.jump.card.s, jcr = G.jump.card.r; // Royal Queen: Jump In op een Vrouw (Q)
    if (!c || (!rqJ && c.r !== G.jump.card.r) || (!rqJ && c.s !== G.jump.card.s && !(hasAb(pi, 'mirror') && color(c.s) && color(c.s) === color(G.jump.card.s))) || (p.hand.length < 2 && !(p.hand.length === 1 && hasAb(pi, 'jumpinx') && p.knocked))) { if (!p.bot) { give(pi, 2, 'verkeerde Jump In'); hooks.render(); } return false; }
    G.jump_from = G.jump.from; var jSteps = G.jump.steps; if (checkKnocks(pi)) return true; G.jump = null;
    if (G.loop || G.heaven || ((G.opts.shadow || G.opts.softJump) && !G.heat && G.phase !== 'heat')) {
      p.hand.splice(p.hand.indexOf(c), 1); c.by = pi; G.pile.push(c); G.top = rqJ ? { r: jcr, s: jcs, id: c.id, virt: true } : c; G.suit = rqJ ? jcs : c.s; p.last = 'Soft Jump In ' + name(c); botKnock(pi);
      say((G.loop ? '🔁 SOFT JUMP IN (Loop): ' : G.heaven ? '☁ SOFT JUMP IN (Heaven Realm): ' : G.opts.shadow ? '🌑 SOFT JUMP IN (Shadow Mode): ' : '🌑 SOFT JUMP IN: ') + p.name + ' legt ook ' + name(c) + ' — de rotatie verandert niet.');
      G.cur = G.jump_from; G.free = false; G.phase = 'normal'; return passTurn(jSteps || 1);
    }
    p.hand.splice(p.hand.indexOf(c), 1); c.by = pi; G.pile.push(c); G.top = rqJ ? { r: jcr, s: jcs, id: c.id, virt: true } : c; G.suit = rqJ ? jcs : c.s; G.lock = false; p.last = 'Jump In ' + name(c);
    botKnock(pi);
    var selfJ = pi === G.jump_from; rtAdd(pi, 'jump'); hs(pi, 'jump'); rtAll(pi);
    if (!p.hand.length) { G.jStorm = pi; say('🌪 JUMP-IN STORM — ' + p.name + ' wint met een Jump In als laatste kaart (Jump In X).'); return win(pi, 'normal', c); } // Ricky 11-12
    if (omJ) say('🔮 OMNI JUMP IN — Omni wordt ' + jcr + jcs + '.');
    say('JUMP IN! ' + p.name + ' speelt ook ' + name(c) + (selfJ ? ' — op zichzelf.' : ' — de rotatie gaat verder vanaf ' + p.name + '.'));
    if (!selfJ) say(P(G.jump_from).name + ' is onderschept en mag zijn Jump In niet meer doen.');
    G.cur = pi; G.free = false; G.phase = 'normal';
    if (hasAb(pi, 'jumpinx') && p.hand.length) { say('Jump In X — ' + p.name + ' mag nog een kaart op symbool spelen (geen Heat).'); G.prevActor = pi; beginTurn(); G.jumpX = pi; return true; }
    return offerJump(pi, rqJ ? G.top : c, 1, selfJ ? null : G.jump_from);
  }

  // ---------- Moon (Select Mode-ability): 3x Jump In met elke kaart, van waar je wilt, wanneer je wilt ----------
  function moonCards(pi) { if (G && G.sc != null) return []; // geen Jump In tijdens Super Combo
    if (!G || G.winner != null || G.react || G.jump || G.phase === 'poort' || G.m10d || G.phase === 'chooseSuit' || isOut(pi) || !hasAb(pi, 'moon')) return [];
    var t = G.pile[G.pile.length - 1]; if (!t || t.virt || t.by == null || t.by === pi && G.cur === pi || G.moonTop === t.id) return [];
    var h = P(pi).hand; if (h.length < 2) return [];
    if (isSp(t) || !isNormal(t)) return []; // Ricky 06-12: Jump In kan alleen op normale kaarten (ook met Moon)
    return h.filter(function (x) { return !isSp(x) && x.r === t.r && x.s === t.s; });
  }
  function moonJump(pi, cardId, ans) {
    var c = moonCards(pi).find(function (x) { return x.id === cardId; }); if (!c) return false;
    var mo = abCard(pi, 'moon'), keep = { cur: G.cur, free: G.free, drew: G.drew, phase: G.phase };
    G.cur = pi; G.drew = false; if (G.phase !== 'heat') { G.phase = 'normal'; G.free = true; }
    if (!legal(pi, c)) { G.cur = keep.cur; G.free = keep.free; G.drew = keep.drew; G.phase = keep.phase; return false; }
    if (checkKnocks(pi)) return true;
    mo.ch = (mo.ch == null ? 3 : mo.ch) - 1; G.moonTop = c.id;
    say('🌙 MOON JUMP IN — ' + P(pi).name + ' springt in met ' + name(c) + (mo.ch > 0 ? ' (nog ' + mo.ch + 'x)' : ' — Moon is op en gaat op het speeldeck.'));
    if (mo.ch <= 0) { P(pi).ab.splice(P(pi).ab.indexOf(mo), 1); G.pile.splice(Math.max(0, G.pile.length - 1), 0, mo); }
    G.prevActor = keep.cur; G.seq++;
    return play(pi, c.id, ans || (P(pi).bot ? botChoice(pi, c) : {}));
  }
  function botMoon(seq) {
    if (!G || seq !== G.seq || G.winner != null) return;
    for (var i = 0; i < G.players.length; i++) { if (!P(i).bot) continue; var mc = moonCards(i); if (mc.length && Math.random() < 0.45) return moonJump(i, mc[0].id); }
  }

  // ---------- Ladder (ability): combo van een ander op 7/K doorbreken met een passende kaart ----------
  function ladderCards(pi) {
    if (!G || (G.phase !== 'combo' && G.phase !== 'symbool') || pi === G.cur || (pi !== nbr(G.cur, 1) && pi !== nbr(G.cur, -1)) || !hasAb(pi, 'ladder') || isOut(pi) || G.react || G.jump || G.winner != null || !G.top) return [];
    return P(pi).hand.filter(function (c) { return !isSp(c) && c.r !== 'JK' && !(isHeatBasic(c) && (G.lock || G.heaven || G.loop)) && (c.s === G.suit || c.r === G.top.r) && !hacked(pi, c); });
  }
  function ladder(pi, cardId, ans) {
    var c = ladderCards(pi).find(function (x) { return x.id === cardId; }); if (!c) return false;
    var back = pi === nbr(G.cur, -1);
    say('🪜 LADDER! ' + P(pi).name + ' doorbreekt ' + (G.phase === 'symbool' ? 'het Symbool' : 'de combo') + ' van ' + P(G.cur).name + (back ? ' — van achteren: tijd terug.' : '.'));
    if (back) G.dir *= -1;
    G.cur = pi; G.phase = 'normal'; G.free = false; G.drew = false; G.graaf = 0; G.ck = 0; G.graafAt = 0; G.startHand = P(pi).hand.length; G.seq++;
    return play(pi, cardId, ans || (P(pi).bot ? botChoice(pi, c) : {}));
  }
  function botLadder(s) {
    if (!G || G.seq !== s || (G.phase !== 'combo' && G.phase !== 'symbool')) return;
    for (var i = 0; i < G.players.length; i++) { if (!P(i).bot) continue; var lc = ladderCards(i); if (lc.length && Math.random() < 0.5) return ladder(i, lc[0].id); }
  }

  // ---------- Blitz (ability): 1x buiten de beurt ingrijpen, niet bij de speler direct na jou ----------
  function blitzCards(pi) {
    var inHeat = G && G.heat > 0 && G.phase === 'heat'; // Ricky 29-12: Blitz mag ook tijdens Heat
    if (!G || !hasAb(pi, 'blitz') || G.winner != null || G.react || G.jump || (G.phase !== 'normal' && !inHeat) || (G.heat > 0 && !inHeat) || G.drew || G.lh || pi === G.cur || G.cur === nextIdx(pi) || isOut(pi)) return [];
    if (inHeat) return P(pi).hand.filter(function (c) { return !isSp(c) && !hacked(pi, c) && heatLegal(c); });
    return P(pi).hand.filter(function (c) { if (isSp(c) || hacked(pi, c)) return false; if ((G.lock || G.heaven) && isHeatBasic(c)) return false; if (G.free || !G.top || c.r === 'J' || c.r === 'JK') return true; return c.s === G.suit || c.r === G.top.r; });
  }
  function blitz(pi, cardId, ans) {
    var c = blitzCards(pi).find(function (x) { return x.id === cardId; }); if (!c) return false;
    say('⚡ «BLITZ!» ' + P(pi).name + ' grijpt in vóór ' + P(G.cur).name + '.');
    if (G.opts.teamMode && G.capt && G.shineBy != null && G.shineBy !== pi && teamOf(G.shineBy) === teamOf(pi)) G.assistBy = { by: G.shineBy, to: pi, how: 'Shine + Blitz' };
    G.blitzBy = pi; G.blitzDir = G.dir;
    var hb = G.heat > 0 && G.phase === 'heat'; if (hb) say('⚡ Blitz tijdens de Heat: ' + P(pi).name + ' verdedigt in plaats van ' + P(G.cur).name + '.');
    G.cur = pi; G.phase = hb ? 'heat' : 'normal'; G.drew = false; G.startHand = P(pi).hand.length; G.seq++;
    return play(pi, cardId, ans || (P(pi).bot ? botChoice(pi, c, hb ? 'heat' : undefined) : {}));
  }
  function botBlitz(s) {
    if (!G || G.seq !== s) return;
    for (var i = 0; i < G.players.length; i++) { if (!P(i).bot) continue; var bc = blitzCards(i); if (bc.length && (P(i).hand.length <= 3 || Math.random() < 0.2)) return blitz(i, bc[0].id); }
  }
  // ---------- Skip (ability): om de beurt je eigen beurt overslaan, ook in de Heat ----------
  function canSkip(pi) { return !!G && pi === G.cur && hasAb(pi, 'skip') && !G.skipLast[pi] && !G.drew && !G.lhHidden && G.mustHeat == null && !G.react && !G.jump && !G.lh && G.winner == null && (G.phase === 'normal' || G.phase === 'heat'); }
  function skipTurn(pi) {
    if (!canSkip(pi)) return false;
    G.skipLast[pi] = true;
    say('⏭ SKIP: ' + P(pi).name + ' slaat zijn beurt over' + (G.heat ? ' — de Heat (' + G.heat + ') gaat door naar de volgende.' : '.'));
    return passTurn(1);
  }
  // ---------- Freeze: bevries de speler die aan de beurt is vóór zijn zet — tijd terug, FSZ voor de speler vóór hem ----------
  // Shield Break Escape (Heataskills Joker Shield / 10 Shield): word je overgeslagen door een 8, dan mag je met Joker Shield of 10 Shield de 8 onderbreken en direct spelen
  // Onzichtbaar mag zelf kiezen of hij meedoet met LMS, Black Hole en Flow (Ricky 06-12)
  function invisAsk(eff, nm) {
    if (eff.ijoin) return false;
    eff.ijoin = {}; var pend = [];
    G.players.forEach(function (q, i) { if (!invis(i) || isOut(i)) return;
      if (q.bot) { var h = q.hand.length; eff.ijoin[i] = nm === 'LMS' ? h > 2 : nm === 'Black Hole' ? h > 7 : h >= 6; say('👻 ' + q.name + ' (Onzichtbaar) ' + (eff.ijoin[i] ? 'doet mee' : 'doet niet mee') + ' met ' + nm + '.'); }
      else pend.push(i); });
    if (!pend.length) return false;
    G.invisQ = { eff: eff, nm: nm, pend: pend, seq: (G.seq || 0) + 1 }; var sq = G.invisQ.seq;
    say('👻 ' + pend.map(function (i) { return P(i).name; }).join(', ') + ' (Onzichtbaar) mag kiezen: meedoen met ' + nm + ' of niet?');
    hooks.later(function () { if (G && G.invisQ && G.invisQ.seq === sq) G.invisQ.pend.slice().forEach(function (i) { invisAnswer(i, false); }); }, 12000);
    hooks.render(); return true;
  }
  function invisAnswer(pi, yes) {
    var iq = G && G.invisQ; if (!iq || iq.pend.indexOf(pi) < 0) return false;
    iq.eff.ijoin[pi] = !!yes; iq.pend.splice(iq.pend.indexOf(pi), 1);
    say('👻 ' + P(pi).name + ' (Onzichtbaar) ' + (yes ? 'doet mee' : 'doet niet mee') + ' met ' + iq.nm + '.');
    if (iq.pend.length) { hooks.render(); return true; }
    G.invisQ = null; special(iq.eff); hooks.render(); return true;
  }
  // Net rust (Ricky 27-12, zoals Skip — tegen snowballing): na Net is je eerstvolgende eigen beurt een rustbeurt; pas daarna werkt Net weer.
  function netRestTick(cur) { G.netRest = G.netRest || {}; Object.keys(G.netRest).forEach(function (k) { var i = +k; if (G.netRest[i] === 2 && i !== cur) { delete G.netRest[i]; if (G.players[i]) say('🕸 NET van ' + G.players[i].name + ' is weer actief.'); } else if (G.netRest[i] === 1 && i === cur) G.netRest[i] = 2; }); }
  function netUsed(i) { G.netRest = G.netRest || {}; G.netRest[i] = 1; }
  function netPick(pi, id) { // Net: de speler kiest zelf welke Heat-kaart (of niets)
    var o = G && G.netOffer && G.netOffer[pi]; if (!o) return false;
    delete G.netOffer[pi];
    if (id == null) { say('🕸 NET: ' + P(pi).name + ' pakt niets uit deze Heat.'); hooks.render(); return true; }
    var x = G.pile.find(function (c) { return c.id === id; });
    if (!x || o.ids.indexOf(id) < 0) { say('🕸 NET: die kaart ligt niet meer op het speeldeck.'); hooks.render(); return true; }
    G.pile.splice(G.pile.indexOf(x), 1); P(pi).hand.push(x); P(pi).knocked = false; G.netLast[pi] = o.heatNo; netUsed(pi);
    if (G.top === x) G.top = G.pile[G.pile.length - 1];
    say('🕸 NET: ' + P(pi).name + ' pakt ' + name(x) + ' uit deze Heat van het speeldeck.'); hooks.render(); return true;
  }
  function netCards(pi) { var o = G && G.netOffer && G.netOffer[pi]; if (!o) return null; return G.pile.filter(function (c) { return o.ids.indexOf(c.id) >= 0; }); }
  function shieldAs(pi, heat) { // Heataskills: Joker Shield / 10 Shield als Ace — tijd terug, Shield automatisch actief
    G.dir *= -1; G.shield[pi] = 1; G.sniper = false;
    say('🛡 ' + P(pi).name + ' speelt het Shield als Ace — tijd terug' + (heat ? ', er komt geen Heat bij' : '') + '. Shield is automatisch actief.');
    return heat ? passTurn(1) : fszPass(1);
  }
  function noHeatFoul(pi) { // Ricky 07-12: No Heat verliezen + 2 kaarten + Heat pakken; de beurt valt terug bij wie aan de beurt was, in een FSZ met No Heat bovenop
    var ab = abCard(pi, 'noheat') || P(pi).ab.find(function (c) { return c.k === 'noheat'; }), was = G.cur === pi ? nextIdx(pi) : G.cur, hv = G.heat;
    say('🧊 OVERTREDING — ' + P(pi).name + ' pakt kaarten tijdens de Heat terwijl No Heat actief is: No Heat kwijt, +2 kaarten en hij pakt de Heat (' + hv + ').');
    if (ab) P(pi).ab.splice(P(pi).ab.indexOf(ab), 1);
    give(pi, 2, 'No Heat-overtreding'); give(pi, hv, 'Heat (No Heat-overtreding)'); rtAdd(pi, 'heat');
    heatOver(); G.heat = 0; G.lastHeat = null; G.insured = {}; G.shield = {}; G.sniper = false; G.heatQ = []; G.phase = 'normal'; G.lock = false; G.lh = null; G.lhHidden = 0;
    if (ab) { ab.by = pi; G.pile.push(ab); G.top = ab; }
    G.free = true; G.cur = was; G.prevActor = pi; G.seq++; beginTurn(); return true;
  }
  function duo() { return G.players.filter(function (q, i) { return !isOut(i) && !(G.placed && G.placed[i] != null) && !(G.hp && G.hp[i] <= 0); }).length === 2; }
  function shieldCard(pi) { var h = P(pi).hand; return h.find(function (x) { return isSp(x) && (x.k === 'jshield' || x.k === 's10shield'); }) || h.find(function (x) { return isSp(x) && x.k === 'angel'; }); } // Ricky 11-12: Angel heeft 10 Shield → ook Shield Win
  function canShieldEscape(pi) { var k = G && G.skip8; return !!k && k.victim === pi && G.cur === k.cur && G.turns === k.turns && G.winner == null && !G.react && !G.jump && !G.drew && G.phase === 'normal' && !G.heat && !G.heaven && !isOut(pi) && !!shieldCard(pi); }
  function shieldEscape(pi) {
    if (!canShieldEscape(pi)) return false;
    var p = P(pi), c = shieldCard(pi), by = G.skip8.by; G.skip8 = null;
    p.hand.splice(p.hand.indexOf(c), 1); c.by = pi; G.pile.splice(Math.max(0, G.pile.length - 1), 0, c); // de 8 blijft bovenop: jij speelt gewoon verder op de 8
    say('🛡 «SHIELD!» — ' + p.name + ' onderbreekt de 8 met ' + (c.k === 'angel' ? 'Angel (als 10 Shield)' : SPEC[c.k].n) + ' en speelt direct nog een keer (vrij spelen). Winnen nu = Shield Win.');
    G.turnSp = ['jshield']; G.turnSpBy = pi; G.seq++;
    G.free = true; G.phase = 'normal'; G.cur = pi; G.prevActor = by; beginTurn(); G.free = true; G.turnSp = ['jshield']; G.turnSpBy = pi; return true; // Ricky 07-12: na «Shield» mag je vrij spelen (♦8 → ♣9 mag)
  }
  function canFreeze(pi) { return !!G && G.winner == null && !(G.heat > 0 || G.phase === 'heat') && !G.react && !G.jump && pi !== G.cur && !(G.sc === G.cur && !G.scPlays) && !G.drew && !isOut(pi) && P(pi).hand.some(function (x) { return isSp(x) && (x.k === 'freeze' || x.k === 'freezep'); }); }
  function freezeOut(pi) {
    if (!canFreeze(pi)) return false;
    var c = P(pi).hand.find(function (x) { return isSp(x) && x.k === 'freezep'; }) || P(pi).hand.find(function (x) { return isSp(x) && x.k === 'freeze'; }), t = G.cur, fzp = c.k === 'freezep';
    P(pi).hand.splice(P(pi).hand.indexOf(c), 1); c.by = pi; G.pile.push(c);
    sentTo(t, pi, (fzp ? 'Freeze+' : 'Freeze') + ' — je beurt is bevroren', 'freeze'); var fz = freezeNext(pi, t), back = fzp ? pi : fz.back; if (fzp) fz.rev = false; // Freeze+ (Ricky 18-12): jij speelt nog een keer if (fz.rev) { G.dir *= -1; say('❄ Freeze tegen de tijd in: ' + P(pi).name + ' neemt de tijd mee — nu ' + (G.dir === 1 ? 'Heatflow' : 'HeatBack') + '.'); } // Ricky 11-12: verder vanaf de Freezer; tegen de tijd in = rotatie om
    say('❄ «FREEZE!» ' + P(pi).name + ' bevriest ' + P(t).name + (['symbool', 'combo', 'afterDraw'].indexOf(G.phase) >= 0 || G.sc != null || G.min10 ? ' midden in zijn actie' : ' vóór zijn zet') + ' — de beurt gaat door vanaf ' + P(pi).name + ': ' + P(back).name + ' is aan de beurt (FSZ).');
    if (G.heat === 0) G.free = true;
    if (G.sc != null) { say('❄ De Super Combo van ' + P(G.sc).name + ' is midden in de actie gestopt.'); G.multi = null; G.sc = null; G.scPlays = 0; G.scHeat = null; }
    G.prevActor = pi; G.cur = back; beginTurn(); return true;
  }
  // Freeze-rotatie (Ricky 11-12): de beurt gaat verder vanaf de Freezer. Zit de Freezer vóór de bevroren speler in de rotatie (tegen de tijd in), dan draait de rotatie om.
  function freezeNext(pi, t) {
    var f = 0, b = 0, x = pi; while (x !== t && f < 40) { x = nextIdx(x, 1, G.dir); f++; } x = pi; while (x !== t && b < 40) { x = nextIdx(x, 1, -G.dir); b++; }
    var rev = G.players.length > 2 && f < b, dir = rev ? -G.dir : G.dir, back = nextIdx(pi, 1, dir); if (back === t && G.players.length > 2) back = nextIdx(back, 1, dir);
    if (G.players.filter(function (q, i) { return !isOut(i); }).length === 2) back = pi; // Ricky 18-12: bij Freeze 1 tegen 1 mag je nog een keer spelen
    if (nextIdx(t, 1, G.dir) === pi) { back = pi; rev = false; } // Freeze Win (Ricky 18-12): bevries je de speler direct vóór jou, dan komt de beurt bij jou
    return { back: back, rev: rev };
  }
  function botStopX(s) { // bots met Stop Heat X grijpen in vanuit iedere positie
    if (!G || G.seq !== s || !(G.heat > 0) || lvl() === 'easy') return;
    for (var i = 0; i < G.players.length; i++) { if (!P(i).bot || !canStopX(i)) continue;
      var me = i === G.cur, mate = G.opts.teamMode && i !== G.cur && teamOf(i) === teamOf(G.cur), nextUp = nextIdx(G.cur) === i;
      if ((me && G.heat >= 8 && !legalCards(i).some(function (c) { return isHeatBasic(c) || (isSp(c) && c.k === 'stopheat'); })) || (mate && G.heat >= 10) || (nextUp && G.heat >= 15 && Math.random() < 0.5)) return stopHeatX(i);
    }
  }
  function botFreeze(s) {
    if (!G || G.seq !== s) return;
    var t = G.cur;
    if (lvl() !== 'easy') for (var w = 0; w < G.players.length; w++) { // ❄ FREEZE WIN (Ricky 18-12): bevries de speler direct vóór jou, de beurt komt bij jou en je speelt je laatste normale kaart
      var q = P(w); if (!q.bot || nextIdx(t) !== w || q.hand.length !== 2 || !canFreeze(w)) continue; var last = q.hand.find(function (x) { return isNormal(x); });
      if (last && q.hand.some(function (x) { return isSp(x) && (x.k === 'freeze' || x.k === 'freezep'); }) && Math.random() < (lvl() === 'legend' ? 0.95 : 0.6)) { say('❄🏆 ' + q.name + ' ziet de FREEZE WIN!'); return freezeOut(w); }
    }
    if (P(t).hand.length > 1) return;
    for (var i = 0; i < G.players.length; i++) if (P(i).bot && canFreeze(i) && P(freezeNext(i, t).back).hand.length > 1 && Math.random() < 0.7) return freezeOut(i); // let op: wie na de Freezer komt mag geen 1 kaart hebben
  }

  // ---------- Heat Exodia Ritueel ----------
  // Exodia: aankondigen (eigen beurt, nooit in Heat) → Stop Heat → Human → Demon → Devil → Angel → God → kloppen + «Last Card» → O.P = 8 punten.
  // Mini Exodia: zonder Stop Heat = 6 punten. Alleen bij de eerste kaart mag geblokkeerd worden; vanaf de 2e kaart is het onstopbaar.
  var EXO = ['stopheat', 'human', 'demon', 'devil', 'angel', 'god', 'op'];
  function exoSet(mini) { return mini ? EXO.slice(1) : EXO; }
  function canExodia(pi, mini) {
    if (G && G.opts.beginner) return false; // Beginner Mode: geen Exodia
    if (!G || pi !== G.cur || G.winner != null || G.react || G.jump || G.heat > 0 || G.phase !== 'normal' || G.drew) return false;
    var h = P(pi).hand, need = exoSet(mini);
    if (h.length !== need.length) return false;
    return need.every(function (k) { return h.some(function (x) { return isSp(x) && x.k === k; }); });
  }
  function exodia(pi, mini) {
    if (!canExodia(pi, mini)) return false;
    var p = P(pi), first = p.hand.find(function (x) { return isSp(x) && x.k === exoSet(mini)[0]; }); hs(pi, mini ? 'miniTry' : 'exoTry');
    say('🌟 ' + p.name + ': «' + (mini ? 'MINI EXODIA' : 'EXODIA') + '!» — ' + (mini ? 'Human' : 'Stop Heat') + ' ligt: dit is het enige moment om te blokkeren.');
    var eff = { exo: true, mini: mini, pi: pi, c: first };
    var anyReact = G.players.some(function (q, i) { return exoReact(i, pi).length; });
    if (anyReact) return openReact(eff);
    return exoFinish(pi, mini);
  }
  function exoReact(ri, from) {
    if (ri === from || isOut(ri)) return [];
    var h = P(ri).hand, o = [], nb = ri === nbr(from, 1) || ri === nbr(from, -1);
    function has(k) { return h.find(function (x) { return isSp(x) && x.k === k; }); }
    if (nb && has('cancel')) o.push(['cancel', has('cancel').id, 'Cancel op Exodia']);
    if (nb && has('dief')) o.push(['dief', has('dief').id, 'Dief op Exodia']);
    if (has('freeze')) o.push(['freeze', has('freeze').id, 'Freeze op Exodia']);
    if (has('cancelp')) o.push(['cancelplus', has('cancelp').id, 'Cancel+ op Exodia']);
    if (has('god')) o.push(['cancelplus', has('god').id, 'God: Cancel+ op Exodia']);
    if (has('diefp')) o.push(['diefplus', has('diefp').id, 'Dief+ op Exodia']);
    if (has('devil')) o.push(['diefplus', has('devil').id, 'Devil: Dief+ op Exodia']);
    if (nb && has('opdestroy')) o.push(['destroy', has('opdestroy').id, 'O.P Destroy op Exodia']);
    return o;
  }
  function exoFinish(pi, mini) {
    var p = P(pi); hs(pi, mini ? 'miniOk' : 'exoOk');
    exoSet(mini).forEach(function (k, n) {
      var x = p.hand.find(function (y) { return isSp(y) && y.k === k; }); if (!x) return;
      if (k === 'op') say('*klop klop klop* — «Last Card!»');
      p.hand.splice(p.hand.indexOf(x), 1); x.by = pi; G.pile.push(x); G.top = x;
      say((n + 1) + '. ' + SPEC[k].n + (k === 'demon' ? ' — ACTIVATIEPUNT, niemand kan nog stoppen' : ''));
    });
    return win(pi, mini ? 'miniexodia' : 'exodia', G.top);
  }
  function exoBlocked(eff, ri, kind, card) {
    var p = P(eff.pi), r = P(ri); hs(eff.pi, 'exoFail'); hs(ri, 'exoStop');
    p.hand.splice(p.hand.indexOf(eff.c), 1); card.by = ri;
    if (kind === 'destroy') { G.destroyed = (G.destroyed || []).concat([eff.c]); G.pile.push(card); }
    else if (kind === 'dief' || kind === 'diefplus') { r.hand.push(eff.c); G.pile.push(card); }
    else { eff.c.by = eff.pi; G.pile.push(eff.c); G.pile.push(card); }
    G.top = card;
    say('✋ ' + r.name + ' blokkeert met ' + SPEC[card.k].n + ' — de ' + (eff.mini ? 'Mini ' : '') + 'Exodia vervalt.');
    give(eff.pi, 2, (eff.mini ? 'Mini ' : '') + 'Exodia mislukt');
    G.free = true; G.cur = eff.pi; return passTurn(1);
  }

  // ---------- Shine buiten de beurt ----------
  function shineOut(pi, cardId) {
    if (!G || G.winner != null || G.react || G.jump || G.heat > 0 || pi === G.cur || isOut(pi)) return false;
    if (G.phase === 'heat') return false;
    var c = P(pi).hand.find(function (x) { return x.id === cardId && isSp(x) && (x.k === 'shine' || x.k === 'animal'); }); if (!c || P(pi).hand.length < 2) return false;
    P(pi).hand.splice(P(pi).hand.indexOf(c), 1); c.by = pi; G.pile.push(c); G.top = c;
    say('✨ «SHINE!» ' + P(pi).name + ' speelt ' + (c.k === 'animal' ? 'Animal als Shine' : 'Shine') + ' buiten zijn beurt.');
    G.shineBy = pi; G.seq++; return extraTurn(pi, 'SHINE — FSZ');
  }

  // ---------- pakken ----------
  function graafOk() { return G.graaf < 5 && (G.ck || 0) > (G.graafAt || 0); } // Ricky 21-12: 1 extra card per 7/K, max 5 per beurt
  function drawExtra(pi, deckIdx) {
    if (G && G.m10d) return G.m10d.pi === pi ? m10Draw(pi, deckIdx) : false; // –10 (Ricky 18-12): zelf uit de maindecks pakken
    if (G && G.hpq) return false; // wacht op de HP+-keuze
    if (G && (G.bingo || G.race || G.bix || G.guess25 || G.light || G.invisQ || G.awakeQ || G.tswap)) return false;
    if (G.phase === 'heat' && G.heat > 0 && G.winner == null && hasAb(pi, 'noheat') && !(G.lastHeat && G.lastHeat.by === pi)) return noHeatFoul(pi); // No Heat: kaarten pakken tijdens de Heat = overtreding
    if (pi !== G.cur || G.winner != null || G.jump || G.react) return;
    var p = P(pi);
    if (G.phase === 'heat') { if (G.lh) return; if (G.hp) { G.heatSeqN = G.heatSeqN || 1; if (!G.lhTrack || G.lhTrack.seq !== G.heatSeqN) G.lhTrack = { seq: G.heatSeqN, hp: {}, n: {} }; if (G.lhTrack.hp[pi] == null) { hpSync(); G.lhTrack.hp[pi] = G.hp[pi]; G.lhTrack.n[pi] = P(pi).hand.length; } } return luckyHand(pi, deckIdx); }
    if (G.phase === 'combo') {
      if (G.graaf >= 5) { if (!p.bot) say('Graaf-limiet: maximaal 5x graven per beurt.'); return; }
      if (!graafOk()) { if (!p.bot) say('Graven: per 7 of K mag je maar 1 extra card pakken. Speel eerst weer een 7 of K.'); return; }
      if (G.sc === pi && G.scPlays >= 1) { give(pi, 2, 'Super Combo graaf'); say('⚠ OVERTREDING — graven mag bij Super Combo alleen in set 1. ' + p.name + ' pakt +2, Super Combo deactiveert, beurt voorbij.'); G.multi = null; G.sc = null; G.scPlays = 0; G.scHeat = null; G.phase = 'normal'; G.free = false; G.prevActor = pi; G.cur = nextIdx(pi); beginTurn(); return true; } // Heataskills Super Combo F5 #1
      checkKnocks(pi); var g = drawOne(deckIdx); if (g) p.hand.push(g); G.graaf++; G.graafAt = G.ck || 0; p.knocked = false;
      hs(pi, 'graaf'); say(p.name + ' graaft (' + G.graaf + '/5).'); hooks.render(); return;
    }
    var ddOk = hasAb(pi, 'doubledraw') && G.drew && G.phase === 'afterDraw' && (G.drewN || 1) < 2; // Double Draw (Ricky 18-12): max 2 extra carden per beurt
    if ((G.drew || G.phase !== 'normal') && !ddOk) return;
    if (lhUsed(pi) && G.postHeat !== pi) { if (!p.bot) say('Je hebt deze beurt al Lucky Hand gepakt — 1x Lucky Hand óf 1x Extra Card per beurt.'); return; }
    if (G.postHeat === pi) { G.postHeat = null; say('🃏 ' + p.name + ' pakt na de Heat nog een Extra Card (mag altijd na het pakken van de Heat).'); } // Ricky 14-12
    checkKnocks(pi);
    var c = drawOne(deckIdx); if (!c) return;
    p.hand.push(c); p.knocked = false; G.drewN = ddOk ? 2 : 1; G.drew = true; G.drawn = c; G.phase = 'afterDraw'; if (ddOk) say('🃏🃏 Double Draw — ' + p.name + ' pakt een 2e extra card.');
    say(p.name + ' pakt een Extra Card van maindeck ' + (deckIdx + 1) + (G.hack && hackHits(pi) ? ' en toont hem (Hacker): ' + name(c) : '') + '.');
    hooks.render();
  }
  function lhUsed(pi) { return !!(G && G.lhBy && G.lhBy.pi === pi); } // 1x Lucky Hand óf 1x Extra Card per beurt (Ricky 05-12)
  function luckyHand(pi, deckIdx) {
    var p = P(pi); if (checkKnocks(pi)) return;
    G.lhBy = { pi: pi, t: G.turns };
    if (G.lhHidden > 0 && !hasAb(pi, 'lucky')) return loseHeat(pi); // max 3 Lucky Hands: daarna verdedigen of de Heat pakken
    var la0 = abCard(pi, 'lucky'); if (la0 && la0.ch != null && la0.ch <= 0) return loseHeat(pi); // Ricky 28-12: 3x per Heat; de 4e keer niets = Heat pakken
    var c = drawOne(deckIdx); if (!c) return;
    var la = abCard(pi, 'lucky');
    if (la) {
      p.hand.push(c); p.knocked = false; G.lhHidden++; la.ch = (la.ch == null ? 3 : la.ch) - 1;
      say('🍀 ' + p.name + ' pakt een verborgen Lucky Hand (' + (3 - la.ch) + '/3) — niet getoond.');
      if (la.ch <= 0) say('Lucky Hand is voor deze Heat op (3/3). ' + p.name + ' houdt de ability: na de Heat weer 3x.'); // Ricky 28-12: Lucky Hand blijft tot Shuffle of een nieuwe Kaartenronde
      G.seq++; hooks.render();
      if (p.bot) hooks.later(botAct.bind(null, G.seq), G.opts.speed * 0.5);
      return;
    }
    p.hand.push(c); p.knocked = false;
    say(p.name + ' pakt Lucky Hand (maindeck ' + (deckIdx + 1) + ') en toont: ' + name(c) + '.'); if (isSp(c) && c.k === 'op') G.lhOP = pi;
    if (heatLegal(c) && !hacked(pi, c)) {
      say('Raak! ' + p.name + ' moet hem direct spelen.');
      G.lhStreak = G.lhStreak || {}; var gs = G.lhStreak[pi] = (G.lhStreak[pi] || 0) + 1; // God Hand (Ricky 15-12): 2x achter elkaar een passende Lucky Hand, zonder te slippen
      if (gs >= 2) { G.godHand = G.godHand || {}; var gh = G.godHand[pi] = G.godHand[pi] || { n: 0, clutch: 0, best: 0 }; gh.n++; if (gs > gh.best) gh.best = gs; var cl = p.hand.length - 1 <= 3; if (cl) gh.clutch++; rtAdd(pi, 'godhand'); say('🙏 GOD HAND — ' + p.name + ' pakt ' + gs + 'x achter elkaar een passende Lucky Hand' + (cl ? ' met maar ' + (p.hand.length - 1) + ' kaart(en): overleven op zijn best!' : '!')); }
      G.lh = c;
      if (p.bot) return play(pi, c.id, botChoice(pi, c, 'heat'));
      hooks.render(); return;
    }
    if (hasAb(pi, 'muur') && G.heat <= 20) {
      if (G.hp) { G.hpMuur = G.hpMuur || {}; G.hpMuur[pi] = true; hpSync(); } // Muur: 1 kaart = 1 HP (de enige uitzondering op minimaal 2)
      say('🧱 MUUR: de Heat is ' + G.heat + ' (max 20) — ' + p.name + ' pakt alleen deze ene Lucky Hand. De Heat is voorbij, ' + p.name + ' is aan de beurt.');
      heatOver(); G.heat = 0; G.lastHeat = null; G.insured = {}; G.shield = {}; G.sniper = false; G.heatQ = []; G.phase = 'normal'; G.lock = true; G.heatBan = pi; G.banPlayed = false; deckState();
      G.prevActor = pi; G.cur = pi; beginTurn(); return true;
    }
    if (G.lhStreak) G.lhStreak[pi] = 0;
    G.lhHidden = (G.lhHidden || 0) + 1; // Ricky 28-12: de Lucky Hand-kaart telt mee in de Heat (Heat 60 = 60 kaarten, niet 61); daarna mag je zelf nog een Extra Card pakken uit het maindeck dat je kiest
    return loseHeat(pi);
  }
  // Heat Graven Verbod (Lore #29): met 10+ kaarten eerst verdedigen. Heat Expose: bij 20+ kaarten mag de tafel het controleren
  function hasDefense(pi) { return P(pi).hand.some(function (c) { return (c.r === 'JK' || c.r === '2' || c.r === 'A' || (isSp(c) && SPEC[c.k].heat)) && heatLegal(c); }); }
  function exposeGuess(ci, guess) {
    var f = G.flip; if (!f || G.winner != null || ci === f.pi || Date.now() > f.until) return false; G.flip = null;
    var c = P(ci), t = P(f.pi), still = t.hand.some(function (x) { return x.id === f.id; });
    if (guess === f.nm) { if (still) { G.known = G.known || {}; (G.known[f.pi] = G.known[f.pi] || []).push(f.id); } say('👁 EXPOSE — ' + c.name + ' raadt ' + guess + ': GOED! De tafel weet nu dat ' + t.name + ' ' + f.nm + ' heeft.'); }
    else say('👁 EXPOSE — ' + c.name + ' raadt ' + guess + ': fout. Geen straf, de situatie eindigt.');
    hooks.render(); return true;
  }
  function knownOf(i) { if (!G.known || !G.known[i]) return []; var h = P(i).hand; G.known[i] = G.known[i].filter(function (id) { return h.some(function (x) { return x.id === id; }); }); return G.known[i].map(function (id) { return name(h.find(function (x) { return x.id === id; })); }); }
  function sttSay(pi) { // Save The Table: ingrijpen terwijl een ander op 1 kaart staat
    hs(pi, 'stt');
    var t = G.players.map(function (q, i) { return i; }).filter(function (i) { return i !== pi && !isOut(i) && P(i).hand.length === 1; });
    if (t.length && G.sttLast !== G.turns + '/' + pi) { G.sttLast = G.turns + '/' + pi; G.stt = G.stt || {}; G.stt[pi] = (G.stt[pi] || 0) + 1; if (G.opts.teamMode && G.capt && t.some(function (i) { return teamOf(i) !== teamOf(pi); })) assist(pi, 'save');
      say('🛡 SAVE THE TABLE — ' + P(pi).name + ' grijpt in: ' + t.map(function (i) { return P(i).name; }).join(' & ') + ' stond op 1 kaart.'); }
  }
  // ===== EXPLOSION (ability, 1x — idee Ricky): al je Heat in één keer gooien; alleen de bovenste kaart gebruikt zijn functie =====
  function explosionCards(pi) { return P(pi).hand.filter(function (c) { return heatValue(c) > 0 && (isHeatBasic(c) || (isSp(c) && SPEC[c.k].heat)); }); }
  function canExplode(pi) {
    if (!G || G.winner != null || pi !== G.cur || G.react || G.jump || G.jumpX === pi || G.sniper || noHeatRules() || G.heaven || !hasAb(pi, 'explosion')) return false;
    if (G.phase === 'heat') return true;
    return G.phase === 'normal' && !G.heat && !G.lock && !G.drew && P(pi).hand.length >= 1;
  }
  function explosion(pi, topId, ans) {
    if (!canExplode(pi)) return false;
    var p = P(pi), hc = explosionCards(pi); if (!hc.length) return false;
    var top = hc.find(function (c) { return c.id === topId; }) || hc[hc.length - 1], rest = hc.filter(function (c) { return c !== top; });
    var ex = abCard(pi, 'explosion'); p.ab.splice(p.ab.indexOf(ex), 1);
    var add = 5 + rest.reduce(function (s, c) { return s + heatValue(c); }, 0); // Explosion telt als Joker (+5)
    rest.forEach(function (c) { p.hand.splice(p.hand.indexOf(c), 1); c.by = pi; G.pile.push(c); });
    // Ricky 18-12 (Bible Bix): bij Explosion telt ALLES — ook de functies van de andere kaarten. Bescherming en verzekering gaan voor jou af,
    // Ace-functies draaien de tijd terug. Doel en richting (Shift, Sniper) bepaalt de bovenste kaart, want de Heat kan maar naar één speler (voorstel).
    var fx = [];
    rest.forEach(function (c) { if (!isSp(c)) return; var k = c.k, nm = SPEC[k] ? SPEC[k].n : k;
      if (k === 'jshield' || k === 's10shield') { G.shield[pi] = 1; fx.push(nm + ': Shield'); }
      else if (k === 'jverz' || k === 's10verz' || k === 's20verz') { G.insured[pi] = true; fx.push(nm + ': verzekerd'); }
      else if (/Ace/.test(nm)) { G.dir *= -1; fx.push(nm + ': tijd terug'); } });
    if (fx.length) say('💥 Explosion — ook deze functies tellen: ' + fx.join(' · ') + '.');
    if (G.phase !== 'heat') { G.phase = 'heat'; G.heat = 0; }
    G.heat += add; G.lastHeat = { c: top, v: add, by: pi }; G.lock = false;
    say('💥 EXPLOSION — ' + p.name + ' gooit ' + (rest.length + 1) + ' Heat-kaarten tegelijk + Explosion (als Joker): +' + add + ' → ' + name(top) + ' bovenop bepaalt doel en richting.');
    ex.by = pi; G.pile.push(ex); G.expl = { by: pi, id: ex.id };
    G.explForce = top.id; var ok = play(pi, top.id, ans || botChoice(pi, top, 'heat')); G.explForce = null; // de bovenste Explosion-kaart is altijd geldig (hij hoort bij de Explosion)
    explTarget();
    return ok;
  }
  function explTarget() { // doelwit pas vastleggen als de Heat echt bij iemand anders ligt (na een eventueel Cancel/Dief-venster)
    var e = G.expl; if (!e || e.target != null || G.react || G.cur === e.by || G.phase !== 'heat') return;
    e.target = G.cur; say('💥 De Heat (' + G.heat + ') staat op ' + P(e.target).name + '. Pakt hij hem direct, dan is het speeldeck een Free State Zone voor ' + P(e.by).name + '.');
  }
  function explosionResolve(pi) { // na loseHeat van het doelwit: lukt de Explosion?
    var e = G.expl; G.expl = null; if (!e || e.target !== pi || G.winner != null) return false;
    var xi = G.pile.findIndex(function (c) { return c.id === e.id; }), xc = xi >= 0 ? G.pile.splice(xi, 1)[0] : null; if (xc) { G.pile.push(xc); G.top = xc; } G.free = true; G.lock = false; G.phase = 'normal'; G.drew = false;
    say('💥 EXPLOSION RAAK! ' + P(pi).name + ' pakt de Heat — de beurt gaat terug naar ' + P(e.by).name + '. Explosion ligt op het speeldeck: FREE STATE ZONE, speel wat je wil.');
    G.prevActor = pi; G.cur = e.by; beginTurn(); return true;
  }
  function rotReact(pi, auto) {
    var r = G.race; if (!r || G.winner != null || (pi !== r.a && pi !== r.b)) return false;
    G.race = null; G.phase = 'normal'; G.dir = pi === r.a ? 1 : -1;
    say((auto ? '⏱ Niemand reageerde — ' : '⚡ ') + P(pi).name + (auto ? ' is aan de beurt' : ' reageert als eerste') + ': de rotatie wordt ' + (G.dir === 1 ? 'Heatflow ↺' : 'HeatBack ↻') + '.');
    G.prevActor = r.from; G.cur = pi; beginTurn(); return true;
  }
  // --- Crowd Vote (Universal Crowd Vote System): 1 stem per speler, geen invloed op het spel
  function vote(pi, t) { if (!G || G.winner != null || t == null || !P(t) || t === pi) return false; G.votes = G.votes || {}; if (G.votes[pi] != null) return false; G.votes[pi] = t; hooks.render(); return true; }
  function supporters(i) { if (!G.votes) return 0; var n = 0; Object.keys(G.votes).forEach(function (k) { if (G.votes[k] === i) n++; }); return n; }
  // --- Captain Mode assists
  function assist(pi, k) { if (!G.opts.teamMode || pi == null) return; G.assists = G.assists || {}; var a = G.assists[pi] = G.assists[pi] || { slip: 0, heat: 0, save: 0, combo: 0 }; a[k]++; }
  // --- Time Mode: Time Resolution Phase
  function cardPrio(c) { // lager = sterker
    if (isSp(c) && c.k === 'op') return 0;
    if (!isSp(c)) { var nv = { '3': 3, '4': 4, '5': 5, '6': 6, '9': 9, '10': 10, 'Q': 12 }; if (nv[c.r] != null) return 100 + nv[c.r]; if (c.r === 'JK' || c.r === '2') return 500 + heatValue(c); return 300; }
    var s = SPEC[c.k] || {}; if (c.k === 'abyss' || s.multi || s.tag === 'MULTI') return 400; if (s.trap) return 900; if (s.ab) return 800; if (s.heat) return 500 + s.heat; return 450;
  }
  function timeUp() { if (!G || G.winner != null || !G.opts.timeMin) return false; if (!G.timeUp) { G.timeUp = true; say('⏰ DE TIJD IS OP! Actieve Heat en effecten worden eerst afgerond — daarna de Time Resolution Phase.'); } return timeCheck(); }
  function timeCheck() {
    if (!G.timeUp || G.winner != null || G.heat > 0 || G.react || G.jump || G.race || G.phase === 'heat' || G.phase === 'poort' || G.phase === 'chooseSuit') return false;
    var act = G.players.map(function (q, i) { return i; }).filter(function (i) { return !isOut(i); }), min = Math.min.apply(null, act.map(function (i) { return P(i).hand.length; }));
    var cand = act.filter(function (i) { return P(i).hand.length === min; }), why = 'minste kaarten (' + min + ')';
    if (cand.length > 1) { var best = function (i) { return Math.min.apply(null, P(i).hand.map(cardPrio).concat([9999])); }, bm = Math.min.apply(null, cand.map(best)); cand = cand.filter(function (i) { return best(i) === bm; }); why += ' → Kaart Prioriteit'; }
    var fr = 0; while (cand.length > 1 && fr++ < 30) { var dr = cand.map(function (i) { return { i: i, c: drawOne(randomDeck()) }; }); say('🔥 FINAL HEAT DECISION ' + fr + ': ' + dr.map(function (x) { return P(x.i).name + ' ' + (x.c ? name(x.c) : '—'); }).join(' vs ')); var bm2 = Math.min.apply(null, dr.map(function (x) { return x.c ? cardPrio(x.c) : 9999; })); cand = dr.filter(function (x) { return (x.c ? cardPrio(x.c) : 9999) === bm2; }).map(function (x) { return x.i; }); dr.forEach(function (x) { if (x.c) G.decks[randomDeck()].unshift(x.c); }); why = 'Final Heat Decision'; }
    var w = cand[0], pts = 1 + (G.round - 1); P(w).score += pts; G.winner = w;
    var places = act.map(function (i) { return { i: i, n: P(i).hand.length }; }).sort(function (a, b) { return (b.i === w) - (a.i === w) || a.n - b.n; }); places.forEach(function (x, k) { x.place = k + 1; });
    G.result = { pts: pts, kind: '⏰ Time Mode — ' + P(w).name + ' wint op ' + why, slip: null, round: G.round, places: places, ms: Date.now() - G.t0, turns: G.turns };
    say('🏆 TIME RESOLUTION — ' + P(w).name + ' wint op ' + why + ': +' + pts + '.'); hooks.render(); return true;
  }
  // Speed Heat Mode: te laat = straf (voorstel: in de Heat pak je de Heat, anders +1 kaart en de beurt gaat door)
  function speedTimeout(pi) {
    if (!G || !G.opts.speedHeat || G.winner != null || pi !== G.cur || G.react || G.jump || G.race || G.bingo) return false;
    if (G.scOpen) { startChoice(pi, 'keep'); G.turnT = Date.now(); return true; }
    var p = P(pi); if (p.bot) return false;
    if (G.phase === 'heat') { say('⚡ SPEED HEAT — ' + p.name + ' was te laat in de Heat.'); return loseHeat(pi); }
    if (G.phase === 'normal' || G.phase === 'afterDraw') { say('⚡ SPEED HEAT — ' + p.name + ' was te laat: +1 kaart, de beurt gaat door.'); var c = drawOne(randomDeck()); if (c) p.hand.push(c); p.knocked = false; return passTurn(1); }
    return false;
  }
  // Offline vs Online: online tijdslimiet. Te laat normaal = +2 en beurt voorbij; te laat in Heat = Heat pakken + 2 en beurt voorbij
  function onlineTimeout(pi) {
    if (!G || G.winner != null || pi !== G.cur || G.react || G.jump || G.race || G.bingo || P(pi).bot) return false;
    if (G.scOpen) { startChoice(pi, 'keep'); G.turnT = Date.now(); return true; }
    var p = P(pi);
    if (G.phase === 'heat') { say('⏱ TIJD VERLOPEN in de Heat — ' + p.name + ' pakt de Heat + 2 extra, beurt voorbij.'); loseHeat(pi); if (G.winner != null) return true; give(pi, 2); if (G.cur === pi) { G.free = false; passTurn(1); } return true; }
    if (G.phase === 'normal' || G.phase === 'afterDraw') { say('⏱ TIJD VERLOPEN — ' + p.name + ' pakt 2 kaarten, beurt voorbij.'); give(pi, 2); p.knocked = false; return passTurn(1); }
    return false;
  }
  function heatExpose(ci) {
    var ex = G.exposeWin; if (!ex || G.winner != null || ci === ex.pi || isOut(ci) || Date.now() > ex.until) return false; G.exposeWin = null;
    var c = P(ci), t = P(ex.pi);
    if (ex.ok) { say('🚨 HEAT EXPOSE door ' + c.name + ' — CORRECT! ' + t.name + ' heeft 30+ kaarten en had wel Heat (' + ex.def + ') maar at de Heat. Graven naar Exodia mag niet: ' + t.name + ' pakt +2 voor overtreding.'); give(ex.pi, 2); }
    else { say('🚨 HEAT EXPOSE door ' + c.name + ' — FOUT! ' + t.name + ' had echt geen Heat. ' + c.name + ' eet de Heat (' + ex.n + ') + 2 kaarten voor overtreding.'); give(ci, 2 + ex.n); }
    hooks.render(); return true;
  }
  function hpPlusDo(pi, use) {
    if (!G || G.winner != null) return false; var q = G.hpq; if (q && q.pi !== pi) return false; G.hpq = null;
    if (!use) { G.hpqSkip = G.heatSeqN + ':' + pi; say(P(pi).name + ' bewaart HP+ en pakt de Heat.'); return loseHeat(pi); }
    var hc = abCard(pi, 'hpplus'); if (!hc) return loseHeat(pi); var n = G.heat;
    P(pi).ab.splice(P(pi).ab.indexOf(hc), 1); hc.by = pi; G.pile.splice(Math.max(0, G.pile.length - 1), 0, hc);
    hpSync(); var tr = G.lhTrack && G.lhTrack.seq === G.heatSeqN && G.lhTrack.hp[pi] != null ? G.lhTrack : null; if (tr) G.hp[pi] = tr.hp[pi]; // je pakt niks: ook de Lucky Hands van deze Heat kosten geen HP
    G.hp[pi] += n; G.hpLast[pi] = P(pi).hand.length; rtAdd(pi, 'hpplus');
    say('❤ HP+ — ' + P(pi).name + ' pakt niks: de Heat (' + n + ') gaat naar zijn HP → ' + G.hp[pi] + ' HP. (1x gebruikt)');
    G.lostEv = { pi: pi, n: 0, heat: n, by: G.lastHeat && G.lastHeat.by != null ? G.lastHeat.by : null, card: 'HP+ (+' + n + ' HP)', seq: (G.lostSeq = (G.lostSeq || 0) + 1), turn: G.turns || 0 };
    G.lhHidden = 0; G.lh = null; heatOver(); G.heat = 0; G.lastHeat = null; G.insured = {}; G.shield = {}; G.sniper = false; G.heatQ = []; G.phase = 'normal'; G.lock = false;
    G.free = true; G.prevActor = pi; G.cur = pi; G.postHeat = pi; beginTurn(); return true;
  }
  function loseHeat(pi) {
    G.heatSeqN = G.heatSeqN || 1;
    G.postHeat = pi; // Ricky 14-12: na het pakken van de Heat mag je nog een Extra Card pakken
    if (G.sentTo && G.sentTo.to === pi) G.sentTo = null;
    // Heat Graven Verbod (Ricky 05-12): vanaf 30+ kaarten MOET je Heat spelen als je het hebt (verdedigen of aanvallen). Handhaving = HEAT EXPOSE door de tafel.
    var dp = P(pi), dig = dp.hand.length >= 30 && hasDefense(pi), hn0 = G.heat;
    G.eatMax = G.eatMax || {}; if (hn0 > (G.eatMax[pi] || 0)) G.eatMax[pi] = hn0; rtAdd(pi, 'heat');
    if (dig) { G.dig = G.dig || {}; G.dig[pi] = (G.dig[pi] || 0) + 1; }
    if (dp.hand.length >= 30) { // Heat Expose-moment voor de tafel
      var defc = dp.hand.filter(function (c) { return (c.r === 'JK' || c.r === '2' || c.r === 'A' || (isSp(c) && SPEC[c.k].heat)) && heatLegal(c); });
      G.exposeWin = { pi: pi, ok: dig, n: hn0, def: defc.slice(0, 3).map(name).join(', '), until: Date.now() + 6000, seq: (G.exposeSeq = (G.exposeSeq || 0) + 1) };
      var es = G.exposeWin.seq;
      G.players.forEach(function (q, i) { if (!q.bot || i === pi || lvl() === 'easy') return; if (Math.random() < (lvl() === 'legend' ? (dig ? 0.7 : 0.15) : 0.25)) hooks.later(function () { if (G.exposeWin && G.exposeWin.seq === es) heatExpose(i); }, 1200 + Math.random() * 2500); });
    }
    var st0 = abCard(pi, 'star');
    if (st0 && st0.ch >= 3 && G.lastHeat && G.lastHeat.by != null && G.lastHeat.by !== pi) { st0.ch = 0; var bb = G.lastHeat.by; say('⭐ STAR — Bounce Back: de Heat (' + G.heat + ') keert terug naar ' + P(bb).name + '.'); G.lhHidden = 0; G.lh = null; return loseHeat(bb); }
    var nhc = abCard(pi, 'noheat'); // Ricky 18-12: start jij met No Heat een Heat en verlies je hem, dan verlies je No Heat — Free State Zone en jij speelt
    if (nhc && G.heat > 0 && G.heatStart === pi) { P(pi).ab.splice(P(pi).ab.indexOf(nhc), 1); nhc.by = pi; G.pile.splice(Math.max(0, G.pile.length - 1), 0, nhc);
      say('🚫 NO HEAT VERBROKEN — ' + P(pi).name + ' startte deze Heat met No Heat en verliest hem: No Heat gaat naar het speeldeck (kwijt), het is een Free State Zone en ' + P(pi).name + ' speelt.');
      G.lostEv = { pi: pi, n: 0, heat: G.heat, by: G.lastHeat && G.lastHeat.by, card: 'No Heat kwijt', seq: (G.lostSeq = (G.lostSeq || 0) + 1), turn: G.turns || 0 }; rtAdd(pi, 'noheatlost');
      G.lhHidden = 0; G.lh = null; heatOver(); G.heat = 0; G.lastHeat = null; G.insured = {}; G.shield = {}; G.sniper = false; G.heatQ = []; G.phase = 'normal'; G.lock = false;
      G.free = true; G.prevActor = pi; G.cur = pi; G.postHeat = pi; beginTurn(); return true; }
    var mur = abCard(pi, 'muur'); // Ricky 18-12: verlies je met Muur een Heat van 21+, dan verlies je Muur — Free State Zone voor jou (je pakt de Heat wel)
    if (mur && G.heat > 20) { P(pi).ab.splice(P(pi).ab.indexOf(mur), 1); mur.by = pi; G.pile.splice(Math.max(0, G.pile.length - 1), 0, mur); G.muurBroke = pi; say('🧱 MUUR KAPOT — de Heat (' + G.heat + ') is meer dan 20: ' + P(pi).name + ' verliest Muur. Na het pakken is het een Free State Zone voor hem.'); }
    var hpc = G.hp ? abCard(pi, 'hpplus') : null; // ❤ HP+ (Ricky 15-12): 1x — de Heat gaat naar je HP in plaats van kaarten
    if (hpc && G.heat > 0 && G.hpqSkip !== G.heatSeqN + ':' + pi) {
      var hn = G.heat;
      if (P(pi).bot) { if (hn >= 6 || G.hp[pi] <= hn + 10) return hpPlusDo(pi, true); G.hpqSkip = G.heatSeqN + ':' + pi; }
      else { G.hpq = { pi: pi, n: hn }; say('❤ HP+ — ' + P(pi).name + ' verliest de Heat (' + hn + '). HP+ gebruiken? Dan pak je niks en gaat ' + hn + ' naar je HP.'); hooks.render(); return true; }
    }
    var sun = abCard(pi, 'sun');
    if (sun && G.heat > 0) {
      P(pi).ab.splice(P(pi).ab.indexOf(sun), 1);
      say('☀ SUN — ' + P(pi).name + ' verliest de Heat (' + G.heat + '), maar Sun laat hem volledig verdwijnen. Sun gaat op het speeldeck (FSZ) en ' + P(pi).name + ' speelt nog een keer.');
      G.lhHidden = 0; G.lh = null; heatOver(); G.heat = 0; G.lastHeat = null; G.insured = {}; G.shield = {}; G.sniper = false; G.heatQ = []; G.phase = 'normal'; G.lock = false;
      sun.by = pi; G.pile.push(sun); G.top = sun; G.free = true; G.prevActor = pi; G.cur = pi; beginTurn(); return true;
    }
    var p = P(pi), n = G.heat, deBy = G.lastHeat ? G.lastHeat.by : null;
    try { hsHeatCheck(); G.hsLoser = pi; hs(pi, 'hLost'); hs(pi, 'hCards', G.heat); hsMax(pi, 'takeMax', G.heat); if (deBy != null && deBy !== pi) { var hr = hsR(pi); hr.from = hr.from || {}; hr.from[deBy] = (hr.from[deBy] || 0) + 1; } } catch (e) {}
    heatAssist(pi, deBy);
    if (G.lhHidden > 0) { n = Math.max(0, n - G.lhHidden); say((G.lhHidden === 1 ? 'De Lucky Hand telt mee' : 'De ' + G.lhHidden + ' Lucky Hands tellen mee') + ': ' + p.name + ' pakt nog ' + n + ' (samen ' + (n + G.lhHidden) + '). Daarna mag hij zelf nog een Extra Card pakken.'); }
    var mu = abCard(pi, 'muur'); if (mu && G.heat > 20) { p.ab.splice(p.ab.indexOf(mu), 1); G.pile.splice(Math.max(0, G.pile.length - 1), 0, mu); say('🧱 De Muur van ' + p.name + ' breekt (Heat boven 20).'); }
    heatOver();
    var de = abCard(pi, 'doubleedge');
    if (de && deBy != null && deBy !== pi && n >= 2) {
      var half = Math.floor(n / 2); n -= half; de.ch = (de.ch == null ? 2 : de.ch) - 1;
      for (var kd = 0; kd < half; kd++) { var cd = drawOne(randomDeck()); if (cd) P(deBy).hand.push(cd); } P(deBy).knocked = false;
      say('⚔ DOUBLE EDGE — ' + P(deBy).name + ' viel aan en pakt de helft: ' + half + ' kaarten.' + (de.ch > 0 ? ' (nog ' + de.ch + 'x)' : ' Double Edge is op en gaat op het speeldeck (FSZ).'));
      if (de.ch <= 0) { p.ab.splice(p.ab.indexOf(de), 1); de.by = pi; G.pile.push(de); G.top = de; }
    }
    var nPre = n; if (hasAb(pi, 'water') && hn0 > 0) { var wTot = Math.floor(hn0 / 2), wlh = hn0 - n, wn = Math.max(0, wTot - wlh); say('💧 WATER — ' + p.name + ' pakt maar de helft van de Heat: ' + hn0 + ' → ' + wTot + ' kaarten' + (wlh > 0 ? ' (waarvan ' + wlh + ' al via Lucky Hand, nog ' + wn + ')' : '') + '. Water does not stop the Heat. Water reduces its impact.'); n = wn; }
    // Ricky 18-12 (Bible Bix): Blood in HeatMode — de Bond-partners verdelen de Heat (en dus de HP-schade): jij de bovenste helft, je partner de onderste
    var bSplit = null; if (G.hp && G.blood && G.blood.indexOf(pi) >= 0 && !isOut(G.blood[0] === pi ? G.blood[1] : G.blood[0]) && n >= 2) { bSplit = Math.floor(n / 2); n -= bSplit; }
    for (var k = 0; k < n; k++) { var c = drawOne(randomDeck()); if (c) p.hand.push(c); }
    if (G.blood && G.blood.indexOf(pi) >= 0 && !isOut(G.blood[0] === pi ? G.blood[1] : G.blood[0])) { var bp = G.blood[0] === pi ? G.blood[1] : G.blood[0], nB = bSplit != null ? bSplit : hasAb(bp, 'water') ? Math.floor(nPre / 2) : nPre; for (var kb = 0; kb < nB; kb++) { var cb = drawOne(randomDeck()); if (cb) P(bp).hand.push(cb); } P(bp).knocked = false; say('🩸 Blood: ' + P(bp).name + ' is verbonden en pakt ' + (bSplit != null ? 'de helft: ' : 'ook ') + nB + ' kaarten' + (nB !== nPre ? ' (💧 Water: de helft)' : '') + '.'); }
    var hl = abCard(pi, 'healing');
    if (hl && n >= 25) { hl.ch = (hl.ch == null ? 2 : hl.ch) - 1; toBottom(pi); for (var kh = 0; kh < 7; kh++) { var ch = drawOne(randomDeck()); if (ch) p.hand.push(ch); } say('💚 HEALING: ' + p.name + ' verloor 25+ Heat — hand terug naar 7 kaarten (nog ' + hl.ch + 'x).'); if (hl.ch <= 0) { p.ab.splice(p.ab.indexOf(hl), 1); G.decks[randomDeck()].unshift(hl); } }
    p.knocked = false; p.last = 'pakt ' + n;
    if (G.hp && n === 1 && hasAb(pi, 'water')) { G.hpMuur = G.hpMuur || {}; G.hpMuur[pi] = true; } // Water mag ook 1 kaart = 1 HP (Ricky 15-12)
    G.lostEv = { pi: pi, n: n, heat: hn0, by: G.lastHeat && G.lastHeat.by != null ? G.lastHeat.by : null, card: G.lastHeat && G.lastHeat.c ? name(G.lastHeat.c) : '', seq: (G.lostSeq = (G.lostSeq || 0) + 1), turn: G.turns || 0 }; // Ricky 15-12: duidelijk tonen wie de Heat verliest
    if (G.lostEv.by != null && G.lostEv.by !== pi) sentTo(pi, G.lostEv.by, '💥 je verloor de Heat — ' + n + ' kaarten gepakt', 'lost');
    say(p.name + ': «Can’t play» — kan niet verdedigen en pakt de Heat: ' + n + ' kaarten.' + (n >= 20 ? ' (Deck Split Rule)' : '') + ' 💥 HEAT COLLAPSE.' + (czLevel(n) ? ' [' + czName(czLevel(n)) + ' LVL ' + czLevel(n) + ']' : '') + (n > CZ_REC ? ' 🏆 NIEUW RECORD: meer dan ' + CZ_REC + ' kaarten!' : '') + (n >= 30 ? ' 🧠 EINSTEIN STATE — ' + p.name + ' heeft nu ' + p.hand.length + ' kaarten: meer kaarten = meer controle, niet meer chaos. Kies drie doelen.' : '')); G.lastCollapse = pi; G.collapseBy = G.collapseBy || {}; G.collapseBy[pi] = G.lastHeat ? G.lastHeat.by : null; if (G.opts.teamMode && G.capt && G.heatStart != null && teamOf(G.heatStart) !== teamOf(pi)) assist(G.heatStart, 'heat');
    if (n >= 4 && p.hand.length && Math.random() < 0.15) { // Expose Regel: tijdens het pakken van de Heat valt soms een kaart open (kans = voorstel)
      var fc = p.hand[p.hand.length - 1 - Math.floor(Math.random() * Math.min(n, p.hand.length))], pool = [name(fc)];
      for (var gi = 0; gi < 40 && pool.length < 4; gi++) { var dc = G.decks[gi % 7][Math.floor(Math.random() * Math.max(1, G.decks[gi % 7].length))]; if (dc && pool.indexOf(name(dc)) < 0) pool.push(name(dc)); }
      pool.sort(function () { return Math.random() - 0.5; });
      G.flip = { pi: pi, id: fc.id, nm: name(fc), opts: pool, until: Date.now() + 7000, seq: (G.flipSeq = (G.flipSeq || 0) + 1) };
      say('🃏 Er valt een kaart open bij ' + p.name + '! Wie zag hem? Roep EXPOSE en raad welke kaart het was.');
      var fs = G.flip.seq; G.players.forEach(function (q, i) { if (q.bot && i !== pi && Math.random() < 0.35) hooks.later(function () { if (G.flip && G.flip.seq === fs) exposeGuess(i, Math.random() < 0.55 ? G.flip.nm : G.flip.opts[Math.floor(Math.random() * 4)]); }, 1500 + Math.random() * 3000); });
    }
    G.heat = 0; G.lastHeat = null; G.insured = {}; G.shield = {}; G.sniper = false; G.phase = 'normal'; G.lock = true; G.heatBan = pi; G.banPlayed = false; deckState();
    if (G.expl && !G.heatQ.length && explosionResolve(pi)) return true;
    if (G.opts.storm && !G.heatQ.length && Math.floor(n / 2) >= 2 && G.winner == null) { // HeatStorm: de Heat stopt niet na pakken (voorstel: gaat door met de helft)
      var sv = Math.floor(n / 2); G.heat = sv; G.lastHeat = { c: realTop(), v: sv, by: pi }; G.phase = 'heat'; G.lock = false; G.free = false;
      say('🌪️ HEATSTORM — de Heat stopt niet! ' + sv + ' Heat (de helft) waait door naar ' + P(nextIdx(pi)).name + '.');
      G.prevActor = pi; G.cur = nextIdx(pi); beginTurn(); return true;
    }
    if (G.heatQ.length) {
      var q = G.heatQ.shift(); G.heat = q.v; G.lastHeat = { c: q.c, v: q.v, by: q.by }; G.lock = false; G.free = false;
      say('10 Shift — deel 2: ' + P(q.t).name + ' krijgt nu ' + q.v + ' Heat.');
      G.prevActor = pi; G.cur = q.t; beginTurn(); return true;
    }
    if (G.muurBroke === pi) { G.muurBroke = null; G.free = true; say('🟢 Free State Zone voor ' + p.name + ' (Muur kapot).'); }
    say(p.name + ' mag nog een keer spelen — met Heat op Heat verbod: alles behalve Heat.');
    G.prevActor = pi; G.cur = pi; beginTurn(); return true;
  }
  // Surrender (alleen casual): op je eigen beurt, niet in de Heat. De speler na jou wint. Geen slip, wel een verlies.

  // ================= BINGO X PISI PISI (Toernooi Mode #9) — categorieën, geen Heat, iedereen tegelijk =================
  var BCAT = ['', 'Normale Kaarten', 'Functiekaarten', 'Speciale Heatkaarten', 'Speciale Kaarten', 'Ability Kaarten', 'Trapkaarten', 'Multi Special', 'O.P'];
  var BNORM = ['3', '4', '5', '6', '9', '10', 'Q'];
  function bCat(c) {
    if (!c) return 0; if (c.r !== 'SP') return BNORM.indexOf(c.r) >= 0 ? 1 : 2;
    var s = SPEC[c.k] || {}; if (c.k === 'op') return 8; if (s.trap) return 6; if (s.multi || s.tag === 'MULTI') return 7; if (s.ab) return 5; if (s.heat || ['stopheat', 'stopheatx', 'resetheat', 'x2', 'magneet', 'overheat'].indexOf(c.k) >= 0) return 3; return 4; // Speciale Heatkaarten (Kaartuitleg): ook 2X, Magneet en Overheat
  }
  var BWIN = 4000, BCALL = 3500, BMAX = 28; // VOORSTEL: reactievenster 4 sec, 3,5 sec om HEATABIX te roepen, max 28 openingen
  function bingoStart() {
    G.phase = 'bingo'; G.heat = 0; G.free = false;
    G.bingo = { st: Date.now(), open: null, opened: 0, max: G.opts.bingoMax || BMAX, played: G.players.map(function () { return 0; }), call: null, start: true, seq: 0, casino: !!G.opts.casino };
    say('🎱 BINGO X PISI PISI — Where Categories Decide Fate. Geen symbolen, geen Heat: alleen categorieën en snelheid. Iedereen heeft 7 kaarten.');
    say('⏱ Startmoment: O.P en Multi Special-kaarten mag je nu direct open neerleggen.');
    var sq = ++G.bingo.seq;
    G.players.forEach(function (p, i) { if (!p.bot) return; p.hand.filter(function (c) { var k = bCat(c); return k === 7 || k === 8; }).forEach(function (c, n) { hooks.later(function () { if (G.bingo && G.bingo.start) bingoPlay(i, c.id); }, 400 + n * 300 + Math.random() * 800); }); });
    hooks.later(function () { if (G.bingo && G.bingo.seq === sq && G.bingo.start) { G.bingo.start = false; say('▶ ' + P(G.cur).name + ' kiest als eerste een maindeck.'); bingoTurn(); } }, 4500);
    hooks.render(); return G;
  }
  function bingoTurn() {
    if (G.winner != null || !G.bingo) return;
    var bg = G.bingo, pi = G.cur, sq = ++bg.seq; bg.pickUntil = Date.now() + 9000;
    if (P(pi).bot) hooks.later(function () { if (bg.seq === sq && !bg.open) bingoPick(pi, bestDeck()); }, 700 + Math.random() * 700);
    else hooks.later(function () { if (bg.seq === sq && !bg.open && G.winner == null) { say('⏰ ' + P(pi).name + ' kiest niet op tijd — de dealer kiest een maindeck.'); bingoPick(pi, bestDeck()); } }, 9000);
    hooks.render();
  }
  function bestDeck() { var b = 0; G.decks.forEach(function (d, i) { if (d.length > G.decks[b].length) b = i; }); return G.decks[b].length ? Math.floor(Math.random() * 7) : b; }
  function bingoPick(pi, d) {
    var bg = G.bingo; if (!bg || bg.start || bg.open || bg.call || pi !== G.cur || G.winner != null) return false;
    var c = drawOne(d); if (!c) return bingoEnd('leeg');
    bg.opened++; var cat = bCat(c), sq = ++bg.seq;
    bg.open = { c: c, cat: cat, until: Date.now() + BWIN, who: {} }; G.top = c; G.pile.push(c);
    say('🎱 ' + P(pi).name + ' kiest maindeck ' + (d + 1) + ' — de dealer opent ' + name(c) + ': ' + BCAT[cat].toUpperCase() + '! (' + bg.opened + '/' + bg.max + ')');
    G.players.forEach(function (p, i) {
      if (!p.bot) return; var m = p.hand.filter(function (x) { return bCat(x) === cat; }); if (!m.length) return;
      var L = lvl(), sp = L === 'legend' ? 500 : L === 'easy' ? 2200 : 1200;
      if (L === 'easy' && Math.random() < 0.3) return; // makkelijke bots missen soms een kans
      var pick = m[0]; hooks.later(function () { if (bg.open && bg.seq === sq) bingoPlay(i, pick.id); }, sp * (0.5 + Math.random()));
    });
    hooks.later(function () { if (bg.open && bg.seq === sq) bingoClose(); }, BWIN);
    hooks.render(); return true;
  }
  function bingoPlay(pi, id) {
    var bg = G.bingo; if (!bg || G.winner != null || bg.call) return false;
    var p = P(pi), c = p.hand.find(function (x) { return x.id === id; }); if (!c) return false; var k = bCat(c);
    if (bg.start) { if (k !== 7 && k !== 8) return false; }
    else { if (!bg.open || k !== bg.open.cat || bg.open.who[pi] || Date.now() > bg.open.until + 300) return false; bg.open.who[pi] = 1; }
    p.hand.splice(p.hand.indexOf(c), 1); c.by = pi; G.pile.push(c); bg.played[pi]++; p.last = name(c);
    say((bg.start ? '⚡ ' : '✅ ') + p.name + ' legt ' + name(c) + (bg.start ? ' direct bij de start neer' : '') + ' (' + p.hand.length + ' over).');
    if (!p.hand.length) { // laatste kaart: nu HEATABIX roepen!
      var sq = ++bg.seq; bg.call = { pi: pi, until: Date.now() + BCALL };
      say('📣 ' + p.name + ' heeft geen kaarten meer — roep HEATABIX!');
      if (p.bot) { var miss = lvl() === 'easy' ? 0.25 : lvl() === 'legend' ? 0 : 0.08; if (Math.random() >= miss) hooks.later(function () { if (bg.call && bg.seq === sq) bingoCall(pi); }, 400 + Math.random() * 900); }
      hooks.later(function () { if (bg.call && bg.seq === sq) { bg.call = null; give(pi, 2, 'HEATABIX niet geroepen'); say('😬 ' + p.name + ' vergat HEATABIX te roepen — pakt 2 kaarten.'); if (bg.open) bingoClose(); else if (!bg.start) bingoTurn(); } }, BCALL);
    }
    hooks.render(); return true;
  }
  function bingoCall(pi) {
    var bg = G.bingo; if (!bg || !bg.call || bg.call.pi !== pi || G.winner != null) return false;
    bg.call = null; bg.seq++; say('🔥 «HEATABIX!» — ' + P(pi).name + ' speelde alle kaarten weg.'); return bingoEnd('win', pi);
  }
  function bingoClose() {
    var bg = G.bingo; if (!bg || !bg.open) return; var n = Object.keys(bg.open.who).length; bg.open = null;
    if (!n) say('… niemand had een kaart uit die categorie.');
    if (bg.call) return; if (bg.opened >= bg.max) return bingoEnd('max');
    G.prevActor = G.cur; G.cur = nextIdx(G.cur); bingoTurn();
  }
  function bingoEnd(why, wi) {
    var bg = G.bingo, N = G.players.length, places, kind, pts;
    var tot = G.players.map(function (p, i) { return bg.played[i]; }), sum = tot.reduce(function (a, b) { return a + b; }, 0) || 1;
    if (why === 'win') {
      G.winner = wi; pts = 3; kind = '🎱 Bingo X Pisi Pisi — Volledige Win (HEATABIX!)'; P(wi).score += pts;
    } else {
      var best = 0; tot.forEach(function (t, i) { if (t > tot[best] || (t === tot[best] && P(i).hand.length < P(best).hand.length)) best = i; }); G.winner = best; pts = 0;
      kind = '🎱 Bingo X Pisi Pisi — Gedeelde Winst (' + (why === 'max' ? bg.max + ' openingen' : 'maindecks leeg') + ')';
    }
    var share = G.players.map(function (p, i) { return why === 'win' ? (i === wi ? 3 : 0) : Math.round(Math.min(7, tot[i]) / 7 * 2 * 10) / 10; }); // VOORSTEL: volledige win 3 pt; gedeelde winst = gespeeld/7 × 2 (max 2)
    G.players.forEach(function (p, i) { if (!(why === 'win' && i === wi)) p.score += share[i]; });
    var pot = G.players.map(function (p, i) { return Math.round(tot[i] / sum * 100); });
    places = G.players.map(function (p, i) { return { i: i, n: p.hand.length }; }).sort(function (a, b) { return (b.i === G.winner) - (a.i === G.winner) || a.n - b.n; });
    places.forEach(function (x, k) { x.place = k + 1; });
    G.result = { pts: why === 'win' ? 3 : share[G.winner], kind: kind, slip: null, round: G.round, places: places, ms: Date.now() - G.t0, turns: bg.opened, bingo: { share: share, played: tot, pot: bg.casino ? pot : null } };
    say('🏁 ' + kind + ' · ' + G.players.map(function (p, i) { return p.name + ' ' + tot[i] + '/7 (+' + share[i] + (bg.casino ? ', 🎰 ' + pot[i] + '%' : '') + ')'; }).join(' · '));
    bg.open = null; bg.call = null; bg.seq++; hooks.render(); return true;
  }
  var OP_NO = ['op', 'opab', 'opdestroy', 'royalq', 'royal10', 'omni', 'echo'];
  function opSpecs(pi, c) { return Object.keys(SPEC).filter(function (k) { var s0 = SPEC[k]; if (OP_NO.indexOf(k) >= 0 || s0.out || s0.ab || s0.trap || s0.rare) return false; try { return funcOk({ r: 'SP', k: k, id: c ? c.id : 0, s: '★' }, pi); } catch (e) { return false; } }); }
  // 🗣 Heatanees-zinnen (Ricky 28-12): vaste zinnen online; de game weet de waarheid — een feitelijke zin die niet klopt = Valse Informatie (+2)
  var TALK = { noheat: 'No Heat', noace: 'No Ace', nostop: 'No Stop Heat', cant: 'Can’t play', nospec: 'No special cards' };
  function talkTrue(pi, key) {
    var h = P(pi).hand;
    if (key === 'noheat') return !h.some(function (c) { return isHeatBasic(c) || (isSp(c) && !!SPEC[c.k].heat); });
    if (key === 'noace') return !h.some(function (c) { return c.r === 'A'; });
    if (key === 'nostop') return !h.some(function (c) { return isSp(c) && (c.k === 'stopheat' || c.k === 'stopheatx'); });
    if (key === 'nospec') return !h.some(function (c) { return isSp(c); });
    if (key === 'cant') return G.cur !== pi ? true : !legalCards(pi).length; // alleen op je eigen beurt te controleren
    return true;
  }
  function talk(pi, key) {
    if (!G || G.winner != null || !P(pi) || !TALK[key] || isOut(pi)) return null;
    var ok = talkTrue(pi, key);
    if (!ok) { penalty(pi, 2, 'Valse Informatie'); say('🤥 VALSE INFORMATIE — ' + P(pi).name + ' zei «' + TALK[key] + '», maar dat klopt niet: +2 kaarten (wet 7).'); G.seq++; hooks.render(); }
    return ok;
  }
  function placementFail(pi) { // Living Deck Principle: Incorrect Placement tijdens een Jump In — een ander was correct sneller: 2 kaarten
    if (!G || G.winner != null || !P(pi) || !G.jump) return false; G.ldpN = G.ldpN || {}; var key = G.seq + ':' + pi; if (G.ldpN[key]) return false; G.ldpN[key] = 1;
    give(pi, 2, 'Incorrect Placement'); say('🃏 LIVING DECK PRINCIPLE — ' + P(pi).name + ': Incorrect Placement (kaart lag niet goed) tijdens de Jump In: 2 kaarten, de kaart gaat terug in de hand.'); hooks.render(); return true; }
  function heavenHeat(k) { return k === 'magneet' || k === 'verz10' || k === 'explosion' || k === 'joker' || k === '2' || (SPEC[k] && bCat({ r: 'SP', k: k }) === 3); }
  function heavenOk(c) { if (!isSp(c)) return !isHeatBasic(c); if (heavenHeat(c.k)) return false; if (['god', 'devil', 'angel', 'demon', 'human', 'animal'].indexOf(c.k) >= 0) { var fq = questions0(G.cur, c).find(function (x) { return x.k === 'f'; }); return !fq || fq.o.some(function (o) { return !heavenHeat(o[0]); }); } return true; } // Ricky 06-12: alles mag, behalve Heat (2, Joker, Speciale Heatkaarten, Magneet)
  function guess25(gi, suit) { // 25% (v2, Ricky 06-12): de gekozen speler raadt het symbool dat de speler stil koos
    var g = G && G.guess25; if (!g || gi !== g.to || SUITS.indexOf(suit) < 0 || G.winner != null) return false;
    G.guess25 = null; var p = P(g.by);
    say('🎲 ' + P(gi).name + ' raadt ' + suit + ' — het gekozen symbool was ' + g.suit + '.');
    if (suit === g.suit) {
      toBottom(g.by); for (var k = 0; k < 2; k++) { var d = drawOne(randomDeck()); if (d) p.hand.push(d); }
      say('✅ GOED GERADEN — ' + p.name + ' legt zijn hand onder het maindeck, pakt 2 nieuwe kaarten en is aan de beurt. Wint hij nu, dan is ' + P(gi).name + ' geslipt.');
      G.p25slip = { by: g.by, slip: gi };
      G.free = true; G.cur = g.by; G.prevActor = gi; beginTurn(); return true;
    }
    give(g.by, 2, '25% fout geraden'); say('❌ FOUT GERADEN — ' + p.name + ' pakt 2 kaarten. ' + P(gi).name + ' is aan de beurt.');
    G.free = true; G.cur = gi; G.prevActor = g.by; beginTurn(); return true;
  }
  function zeroCheck() { // Ricky 06-12: je kunt geen 0 kaarten hebben zonder te winnen — dan pak je altijd 2 kaarten
    if (!G || G.winner != null || G.bix || G.bingo || G.race || G.opts.zeroStart) return; // Zero Start: 0 kaarten mag, je pakt pas in je eigen beurt (Zero Hand)
    G.players.forEach(function (q, i) {
      if (q.hand.length || isPlaced(i)) return;
      for (var k = 0; k < 2; k++) { var d = drawOne(randomDeck()); if (d) q.hand.push(d); }
      q.knocked = false; say('🃏 0 KAARTEN — ' + q.name + ' heeft geen kaarten meer maar heeft niet gewonnen: hij pakt 2 kaarten.');
    });
  }
  // 💥 COLLAPSE ZONE (Ricky 14-12): Lvl 1 = 30+ · 2 = 40+ · 3 = 50+ · 4 = 60+ · 5 = 70+ · 6 = 80+ (Ultimate Collapse Zone) · 7 = 90+ · 8 = 100+ · 9 = 110+ (record van de game developers: 110) · 10+ = nieuw record
  var CZ_REC = 110;
  function czLevel(h) { return h >= 80 ? Math.floor((h - 80) / 10) + 1 : 0; } // Ricky 18-12 (Bible Bix): Collapse Zone vanaf 80+ · Lvl 1 = 80+ · 2 = 90+ · 3 = 100+ · 4 = 110+ (record)
  function czName(l) { return l >= 5 ? 'NIEUW RECORD' : l === 4 ? 'RECORD ZONE' : l === 1 ? 'ULTIMATE COLLAPSE ZONE' : 'COLLAPSE ZONE'; }
  function czCheck() {
    if (!G) return; if (!(G.heat > 0)) { G.czLvl = 0; return; } var l = czLevel(G.heat); G.czLvl = G.czLvl || 0;
    if (l > G.czLvl) { G.czLvl = l; G.czMax = Math.max(G.czMax || 0, l); G.czSeq = (G.czSeq || 0) + 1;
      say('💥 ' + czName(l) + ' — LVL ' + l + ' (' + G.heat + ' Heat)' + (l === 1 ? ' · de Ultimate Collapse Zone!' : '') + (G.heat > CZ_REC ? ' · 🏆 boven het record van ' + CZ_REC + ' kaarten!' : l === 4 ? ' · het record ooit is ' + CZ_REC + ' kaarten' : '')); }
  }
  function capHeat() { czCheck(); var cu = G.opts.custom; if (cu && cu.heatCap && G.heat > cu.heatCap) { G.heat = +cu.heatCap; say('🛠 Huisregel: Heat-limiet ' + cu.heatCap + ' — de Heat blijft op ' + cu.heatCap + '.'); } }
  function customTxt(cu) { var t = []; t.push((cu.hand || 7) + ' startkaarten'); if (cu.heatCap) t.push('Heat max ' + cu.heatCap); if (cu.noAb) t.push('geen abilities'); if (cu.noTrap) t.push('geen trapkaarten'); if (cu.noRare) t.push('geen Rare Cards'); if (cu.noHeatSp) t.push('geen Speciale Heatkaarten'); if (cu.off && cu.off.length) t.push(cu.off.length + ' kaart(en) uit'); if (cu.rule) t.push('huisregel: «' + String(cu.rule).slice(0, 80) + '»'); return t.join(' · '); }
  // ---------- Team Mode: kaarten tonen bij de start, daarna max 5 emoji's (Ricky 05-12) ----------
  var TSIG = ['🏁', '👍', '👎', '🎴', '🔥', '🌋', '🧯', '🛡', '🛑', '🔄', '♻️', '🌡️', '🎯', '🔍', '💪', '🤔', '✋', '🖐', '🧬', '👑', '⚡', '🃏', '1️⃣', '2️⃣', '3️⃣', '🆘', '✅', '❌', '⏳', '🤝', '🤷', '🙅', '👆', '♠️', '♣️', '❤️', '♦️'];
  var TSIG_T = { '🏁': 'ik kan winnen', '👍': 'ik heb goede kaarten', '👎': 'ik heb slechte kaarten', '🎴': 'ik heb veel speciale kaarten', '🧯': 'gooi geen Heat', '🔄': 'reset mij', '♻️': 'reset mij of zet me op 1 kaart', '🌡️': '… is heet', '🔍': 'heb je O.P?', '💪': 'heb je sterke kaarten?', '🤔': 'kan je winnen?', '🔥': 'ik heb Heat', '🌋': 'gooi Heat', '🛡': 'ik kan verdedigen', '🛑': 'ik heb Stop Heat', '✋': 'Cancel / wacht', '🖐': 'Dief', '🧬': 'Cloon', '👑': 'O.P / sterke kaart', '⚡': 'combo / Blitz', '🃏': 'special', '1️⃣': '1 kaart', '2️⃣': '2 kaarten', '3️⃣': '3 kaarten', '🆘': 'help mij', '✅': 'ja / oké', '❌': 'nee', '⏳': 'wacht nog', '🎯': 'val … aan', '🤝': 'Slip Assist', '🤷': 'ik weet het niet', '🙅': 'can’t play', '👆': 'mag ik spelen?', '♠️': 'schoppen', '♣️': 'klaveren', '❤️': 'harten', '♦️': 'ruiten' };
  // Team Mode (Ricky 14-12): voordat de game begint mag je kaarten wisselen met je teamgenoot — en niemand mag winnen in zijn eerste zet
  function firstSet(pi) { var n = (G.turnsOf && G.turnsOf[pi]) || 0; return n === 0 || (n === 1 && G.cur === pi); }
  var TSWAP_MAX = 3; // VOORSTEL: max 3 wissels per speler
  function mates(pi) { return G.players.map(function (q, i) { return i; }).filter(function (i) { return i !== pi && teamOf(i) === teamOf(pi); }); }
  function tswapStart() {
    if (!G.opts.teamMode || !G.capt || G.opts.noTeamSwap) return false;
    G.tswap = { ready: {}, n: {}, seq: (G.seq || 0) + 1 };
    say('🔁 TEAMWISSEL — voordat de game begint mag je kaarten wisselen met je teamgenoot (max ' + TSWAP_MAX + ' wissels, voorstel). Let op: niemand mag winnen in zijn eerste zet, pas vanaf je 2e zet.');
    G.players.forEach(function (q, i) { if (q.bot) { botTeamSwap(i); G.tswap.ready[i] = true; } });
    if (tswapDone()) { G.tswap = null; return false; }
    G.phase = 'teamswap'; var sq = G.tswap.seq; hooks.later(function () { if (G && G.tswap && G.tswap.seq === sq) { say('⏱ Teamwissel-tijd voorbij.'); G.players.forEach(function (q, i) { G.tswap.ready[i] = true; }); tswapGo(); } }, G.opts.online ? 45000 : 120000);
    hooks.render(); return true;
  }
  function tswapDone() { return G.players.every(function (q, i) { return G.tswap.ready[i]; }); }
  function tswapGo() { if (!G.tswap || !tswapDone()) return false; G.tswap = null; G.phase = 'normal'; say('✅ Teamwissel klaar — ' + P(G.cur).name + ' begint.'); beginTurn(); return true; }
  function teamSwap(pi, myId, mateId) {
    if (!G || !G.tswap || G.tswap.ready[pi]) return false; if ((G.tswap.n[pi] || 0) >= TSWAP_MAX) return false;
    var a = P(pi).hand.find(function (x) { return x.id === myId; }); if (!a) return false;
    var mi = mates(pi).find(function (j) { return P(j).hand.some(function (x) { return x.id === mateId; }); }); if (mi == null) return false;
    var b = P(mi).hand.find(function (x) { return x.id === mateId; });
    P(pi).hand.splice(P(pi).hand.indexOf(a), 1, b); P(mi).hand.splice(P(mi).hand.indexOf(b), 1, a);
    G.tswap.n[pi] = (G.tswap.n[pi] || 0) + 1; say('🔁 ' + P(pi).name + ' wisselt een kaart met teamgenoot ' + P(mi).name + ' (' + G.tswap.n[pi] + '/' + TSWAP_MAX + ').'); hooks.render(); return true;
  }
  function teamSwapReady(pi) { if (!G || !G.tswap) return false; G.tswap.ready[pi] = true; say('👍 ' + P(pi).name + ' is klaar met wisselen.'); if (!tswapGo()) hooks.render(); return true; }
  function botTeamSwap(i) { // bots wisselen alleen met bot-teamgenoten: geef je teamgenoot een kaart van zijn sterkste symbool, neem een kaart van jouw sterkste symbool
    var ms = mates(i).filter(function (j) { return P(j).bot; }); if (!ms.length || lvl() === 'easy') return; var j = ms[0];
    for (var k = 0; k < 2; k++) { var si = botSuit(i), sj = botSuit(j); if (si === sj) break;
      var give1 = P(i).hand.find(function (x) { return isNormal(x) && x.s === sj; }), take1 = P(j).hand.find(function (x) { return isNormal(x) && x.s === si; });
      if (!give1 || !take1) break; teamSwap(i, give1.id, take1.id); }
  }
  function teamReveal() { return !!(G && G.opts.teamMode && G.capt && !G.pile.length && G.winner == null); } // Pre Start: teamgenoten zien elkaars kaarten
  function sigSplit(str) { var out = [], a = Array.from(String(str || '')); for (var i = 0; i < a.length; i++) { var ch = a[i]; if (a[i + 1] === '️') { ch += a[++i]; } if (a[i + 1] === '⃣') { ch += a[++i]; } if (ch.trim()) out.push(ch); } return out; }
  var TSIG_TG = ['🌡️', '🎯']; // signalen met een speler erbij: «… is heet», «val … aan»
  function sigText(x) { var tn = x.tg != null && P(x.tg) ? P(x.tg).name : '…'; return sigSplit(x.e).map(function (e) { return (TSIG_T[e] || '').replace('…', tn); }).filter(Boolean).join(', '); }
  function teamSignal(pi, str, tg) {
    if (!G || !G.opts.teamMode || !G.capt || G.winner != null || !P(pi)) return false;
    var em = sigSplit(str).filter(function (x) { return TSIG.indexOf(x) >= 0; }); if (!em.length || em.length > 5) return false; // max 5 emoji's
    tg = tg != null && tg !== '' && P(+tg) && +tg !== pi ? +tg : null; if (tg == null && em.some(function (x) { return TSIG_TG.indexOf(x) >= 0; })) return false; // «… is heet» en «val … aan» hebben een speler nodig
    G.tsig = (G.tsig || []).concat([{ pi: pi, t: teamOf(pi), e: em.join(''), tg: tg, n: (G.tsigN = (G.tsigN || 0) + 1), at: G.turns }]).slice(-30);
    G.players.forEach(function (q, i) { if (i !== pi && teamOf(i) === teamOf(pi)) sentTo(i, pi, '🤝 teamsignaal ' + em.join('') + (tg != null ? ' → ' + P(tg).name : ''), 'sig'); });
    if (!P(pi).bot) { say('🤝 ' + P(pi).name + ' geeft een teamsignaal (alleen zichtbaar voor team ' + (teamOf(pi) + 1) + ').'); botSigReply(pi, em.join('')); } hooks.render(); return true;
  }
  // 🤝 Bots sturen teamsignalen (Ricky 14-12): wat ze hebben, wat ze nodig hebben en wat de teamgenoot moet doen — max 5 emoji's
  var SUIT_E = { '♠': '♠️', '♣': '♣️', '♥': '❤️', '♦': '♦️' }, E_SUIT = { '♠️': '♠', '♣️': '♣', '❤️': '♥', '♦️': '♦' };
  function botSig(i) {
    var h = P(i).hand, e = [], has = function (ks) { return h.some(function (c) { return isSp(c) && ks.indexOf(c.k) >= 0; }); };
    var hh = h.some(function (c) { return isHeatBasic(c) || (isSp(c) && SPEC[c.k].heat); }), df = has(['stopheat', 'stopheatx', 'cancel', 'cancelp', 'jverz', 'jshield', 's10verz', 's10shield', 'resetheat', 'god']) || h.some(function (c) { return c.r === 'A'; });
    var foeLow = G.players.some(function (q, j) { return j !== i && !isOut(j) && teamOf(j) !== teamOf(i) && q.hand.length <= 2; });
    if (h.length <= 3) e.push(['1️⃣', '2️⃣', '3️⃣'][h.length - 1]);
    if (foeLow && !hh) e.push('🌋'); // tegenstander bijna uit en ik heb geen Heat: gooi jij Heat
    if (foeLow && hotFoe(i) != null) e.push(hh ? '🌡️' : '🎯'); // «… is heet» / «val … aan»
    if (h.length <= 3) { var wn = h.find(function (c) { return isNormal(c); }); if (wn && SUIT_E[wn.s]) e.push(SUIT_E[wn.s]); } // dit symbool heb ik nodig
    if (has(['stopheat', 'stopheatx'])) e.push('🛑');
    if (has(['op'])) e.push('👑');
    if (hh) e.push('🔥'); if (df) e.push('🛡');
    if (has(['cancel', 'cancelp'])) e.push('✋'); if (has(['dief', 'diefp'])) e.push('🖐'); if (has(['cloon', 'cloonp'])) e.push('🧬');
    if (hasAb(i, 'blitz') || has(['shine', 'supercombo'])) e.push('⚡');
    if (!hh && !df && h.length >= 6) e.push('🆘');
    var nsp = h.filter(isSp).length, canW = h.length === 1 ? isWin(h[0]) : !!winChain(i); if (canW) e.splice(0, 0, '🏁');
    if (nsp >= 3) e.push('🎴'); if (h.length >= 10) e.push('🔄'); else if (!hh && !df && h.length >= 7) e.push('♻️');
    e.push(nsp >= 2 || (hh && df) ? '👍' : (!hh && !df ? '👎' : ''));
    var mt = mates(i).filter(function (j) { return !isOut(j); })[0]; if (mt != null && !df && nextIdx(mt) === i && !hh) e.push('🧯'); // mijn teamgenoot zit vóór mij: gooi geen Heat
    return e.filter(Boolean).filter(function (x, k) { return e.indexOf(x) === k; }).slice(0, 5).join('');
  }
  function hotFoe(i) { var f = G.players.map(function (q, j) { return j; }).filter(function (j) { return !isOut(j) && !invis(j) && teamOf(j) !== teamOf(i); }).sort(function (a, b) { return P(a).hand.length - P(b).hand.length; }); return f.length && P(f[0]).hand.length <= 3 ? f[0] : null; }
  function mateSig(pi, e, turns) { if (!G.opts.teamMode || !G.tsig) return null; var r = null; G.tsig.forEach(function (x) { if (x.pi !== pi && x.t === teamOf(pi) && x.at >= (G.turns || 0) - (turns || 4) && x.e.indexOf(e) >= 0) r = x; }); return r; } // laatste signaal van een teamgenoot met deze emoji
  function sigMates(i) { return G.players.some(function (q, j) { return j !== i && !isOut(j) && teamOf(j) === teamOf(i) && (!q.bot || G.opts.allBots); }); }
  function teamBotSig() { // elke bot met een teamgenoot: stuurt een signaal als zijn situatie verandert (of elke ronde opnieuw), urgente signalen direct
    if (!G || !G.capt || G.winner != null || G.pile.length === 0) return; G.sigLast = G.sigLast || {}; G.sigTxt = G.sigTxt || {};
    G.players.forEach(function (p, i) { if (!p.bot || isOut(i) || !sigMates(i)) return; var sg = botSig(i); if (!sg) return;
      var urgent = /🌋|1️⃣|🆘/.test(sg) && sg !== G.sigTxt[i], since = G.sigLast[i] == null ? 99 : G.turns - G.sigLast[i];
      if (since < 2 || (!urgent && (sg === G.sigTxt[i] ? since < G.players.length * 2 : since < G.players.length))) return;
      if (lvl() === 'easy' && Math.random() < 0.5) return;
      var tgx = null; if (/🌡️|🎯/.test(sg)) tgx = hotFoe(i); G.sigLast[i] = G.turns; G.sigTxt[i] = sg; teamSignal(i, tgx == null ? sg.replace(/🌡️|🎯/g, '') : sg, tgx); });
  }
  function botSigReply(pi, em) { // bot-teamgenoten antwoorden op 🆘 en 👆 van een mens
    if (!/🆘|👆|🔍|💪|🤔/.test(em)) return; var t = teamOf(pi);
    G.players.forEach(function (p, i) { if (!p.bot || i === pi || isOut(i) || teamOf(i) !== t) return; hooks.later(function () { if (!G || G.winner != null) return;
      var h = p.hand, df = h.some(function (c) { return c.r === 'A' || (isSp(c) && ['stopheat', 'stopheatx', 'cancel', 'cancelp', 'god'].indexOf(c.k) >= 0); }), hh = h.some(function (c) { return isHeatBasic(c) || (isSp(c) && SPEC[c.k].heat); });
      var r = /👆/.test(em) ? (P(i).hand.length <= 2 && G.cur === i ? '❌⏳' : '✅') : /🆘/.test(em) ? (df ? '✅🛡' : hh ? '✅🔥' : '🤷') : '';
      if (/🔍/.test(em)) r += h.some(function (c) { return isSp(c) && c.k === 'op'; }) ? '✅👑' : '❌';
      if (/💪/.test(em)) r += h.filter(isSp).length >= 2 || df ? '👍' : '👎';
      if (/🤔/.test(em)) r += (h.length === 1 ? isWin(h[0]) : !!winChain(i)) ? '🏁' : '❌';
      teamSignal(i, sigSplit(r).slice(0, 5).join('')); }, 600 + Math.random() * 900); });
  }
  function mateSuit(pi) { if (!G.opts.teamMode || !G.tsig) return null; var m = null; G.tsig.forEach(function (x) { if (x.pi === pi || x.t !== teamOf(pi) || x.at < (G.turns || 0) - 6 || P(x.pi).hand.length > 3) return; sigSplit(x.e).forEach(function (y) { if (E_SUIT[y]) m = E_SUIT[y]; }); }); return m; } // het symbool dat je teamgenoot nodig heeft
  // ---------- 🎯 BIX HUNT MODE — Collector Mode zonder Heat (Bible Bix MOD-033) ----------
  var BIXP = 4, BIXMAX = 120; // VOORSTEL: Volledige Bix = 4 punten · na 120 beurten eindigt het potje
  function bixKey(c) { var k = bCat(c); return k <= 2 ? k + c.s : k >= 3 && k <= 5 ? k + 'F' + fase(c.k) : String(k); } // VOORSTEL: Normale/Functie per symbool, Speciale/Heat/Ability per fase — zo zijn alle categorieën ongeveer even groot
  function bixKeyName(key) { var k = +key[0], r = key.slice(1); return BCAT[k] + (r ? (r[0] === 'F' ? ' (Fase ' + r.slice(1) + ')' : ' ' + r) : ''); }
  function bixGroups(pi) { var g = {}; P(pi).hand.forEach(function (c) { var k = bixKey(c); (g[k] = g[k] || []).push(c); }); return g; }
  function bixBest(pi) { var g = bixGroups(pi), b = null; Object.keys(g).forEach(function (k) { if (!b || g[k].length > g[b].length) b = k; }); return b ? { key: b, n: g[b].length } : { key: null, n: 0 }; }
  function bixStart() {
    G.phase = 'bix'; G.heat = 0; G.free = true;
    G.bix = { step: 'draw', half: {}, seq: 0, turns: 0, trap: null };
    say('🎯 BIX HUNT MODE — geen Heat. Verzamel als eerste 5 kaarten van dezelfde categorie (Normale en Functiekaarten per symbool, Speciale, Heat- en Abilitykaarten per fase). Elke beurt: pak 1 kaart (maindeck of de bovenste van de stapel) en leg er 1 weg.');
    say('📣 Halve Bix = 3 van een categorie: aankondigen mag (geeft de helft van de punten als een ander wint). 🪤 Trapkaart weggelegd? Dan verliest de volgende speler 1 willekeurige kaart.');
    var dealt = G.players.findIndex(function (p, i) { return bixBest(i).n >= 5; }); if (dealt >= 0) return bixWin(dealt, true);
    bixTurn(); return G;
  }
  function bixTurn() {
    var bx = G.bix; if (!bx || G.winner != null) return; var pi = G.cur, sq = ++bx.seq; bx.step = 'draw';
    if (bx.trap === pi) { bx.trap = null; var h = P(pi).hand; if (h.length) { var lc = h.splice(Math.floor(Math.random() * h.length), 1)[0]; G.pile.push(lc); G.top = lc; say('🪤 TRAP — ' + P(pi).name + ' verliest ' + name(lc) + '.'); } }
    if (P(pi).bot) hooks.later(function () { if (bx.seq === sq && G.winner == null) bixBot(pi); }, Math.max(400, (G.opts.speed || 900) * 0.8));
    hooks.render();
  }
  function bixDraw(pi, d) {
    var bx = G.bix; if (!bx || G.winner != null || pi !== G.cur || bx.step !== 'draw') return false;
    var c = drawOne(d == null ? randomDeck() : d); if (!c) return bixEnd(); P(pi).hand.push(c); G.drawn = c.id; bx.step = 'discard';
    say(P(pi).name + ' pakt een kaart van maindeck ' + ((d == null ? 0 : d) + 1) + '.'); return bixCheck(pi);
  }
  function bixTake(pi) {
    var bx = G.bix; if (!bx || G.winner != null || pi !== G.cur || bx.step !== 'draw' || !G.pile.length) return false;
    var c = G.pile[G.pile.length - 1]; if (c.by === pi) return false; G.pile.pop(); G.top = G.pile[G.pile.length - 1] || null; P(pi).hand.push(c); G.drawn = c.id; bx.step = 'discard';
    say(P(pi).name + ' pakt ' + name(c) + ' van de stapel (' + bixKeyName(bixKey(c)) + ').'); return bixCheck(pi);
  }
  function bixCheck(pi) { if (bixBest(pi).n >= 5) return bixWin(pi); hooks.render(); if (P(pi).bot) { var sq = G.bix.seq; hooks.later(function () { if (G.bix && G.bix.seq === sq && G.bix.step === 'discard') bixBot(pi); }, 500); } return true; }
  function bixDiscard(pi, id) {
    var bx = G.bix; if (!bx || G.winner != null || pi !== G.cur || bx.step !== 'discard') return false;
    var p = P(pi), c = p.hand.find(function (x) { return x.id === id; }); if (!c) return false;
    p.hand.splice(p.hand.indexOf(c), 1); c.by = pi; G.pile.push(c); G.top = c; p.last = name(c); bx.turns++; G.turns++;
    var trap = c.r === 'SP' && SPEC[c.k] && SPEC[c.k].trap; say(p.name + ' legt ' + name(c) + ' weg' + (trap ? ' — 🪤 TRAPKAART!' : '') + '.');
    if (bx.half[pi] && bixBest(pi).n < 3) { delete bx.half[pi]; say('📣 ' + p.name + ' heeft geen Halve Bix meer.'); }
    G.prevActor = pi; G.cur = nextIdx(pi); if (trap) bx.trap = G.cur;
    if (bx.turns >= BIXMAX) return bixEnd(); bixTurn(); return true;
  }
  function bixHalf(pi) {
    var bx = G.bix; if (!bx || G.winner != null || bx.half[pi]) return false; var b = bixBest(pi); if (b.n < 3) return false;
    bx.half[pi] = b.key; say('📣 HALVE BIX — ' + P(pi).name + ' kondigt aan: 3 ' + bixKeyName(b.key) + '. Wint een ander, dan krijgt ' + P(pi).name + ' de helft van de punten.'); hooks.render(); return true;
  }
  function bixBot(pi) {
    var bx = G.bix; if (!bx || G.cur !== pi || G.winner != null) return;
    var g = bixGroups(pi), best = bixBest(pi);
    if (bx.step === 'draw') {
      var top = G.pile[G.pile.length - 1], tk = top && top.by !== pi ? bixKey(top) : null;
      if (best.n >= 3 && !bx.half[pi] && Math.random() < 0.5) bixHalf(pi);
      if (tk && g[tk] && g[tk].length >= 2 && (tk === best.key || g[tk].length >= best.n)) return bixTake(pi);
      return bixDraw(pi, randomDeck());
    }
    var keys = Object.keys(g).sort(function (a, b) { return g[a].length - g[b].length; }), worst = keys.filter(function (k) { return k !== best.key; });
    var pool = worst.length ? g[worst[0]] : g[keys[0]]; var tr = P(pi).hand.find(function (c) { return c.r === 'SP' && SPEC[c.k] && SPEC[c.k].trap && bixKey(c) !== best.key; });
    var out = tr || pool.find(function (c) { return c.id !== G.drawn; }) || pool[0]; return bixDiscard(pi, out.id);
  }
  function bixWin(wi, dealt) {
    var bx = G.bix, b = bixBest(wi); G.winner = wi; P(wi).score += BIXP;
    var share = G.players.map(function (p, i) { return i === wi ? BIXP : bx.half[i] ? BIXP / 2 : 0; });
    G.players.forEach(function (p, i) { if (i !== wi) p.score += share[i]; });
    var places = G.players.map(function (p, i) { return { i: i, n: 5 - bixBest(i).n }; }).sort(function (a, c) { return (c.i === wi) - (a.i === wi) || a.n - c.n; }); places.forEach(function (x, k) { x.place = k + 1; });
    G.result = { pts: BIXP, kind: '🎯 Bix Hunt — VOLLEDIGE BIX (' + bixKeyName(b.key) + ')' + (dealt ? ' — al bij het delen!' : ''), slip: null, round: G.round, places: places, ms: Date.now() - G.t0, turns: bx.turns, bix: { share: share } };
    say('🏆 BIX! ' + P(wi).name + ' heeft 5 ' + bixKeyName(b.key) + ' en wint (+' + BIXP + ').' + (Object.keys(bx.half).filter(function (i) { return +i !== wi; }).length ? ' Halve Bix: ' + Object.keys(bx.half).filter(function (i) { return +i !== wi; }).map(function (i) { return P(+i).name + ' +' + BIXP / 2; }).join(', ') + '.' : ''));
    bx.seq++; hooks.render(); return true;
  }
  function bixEnd() { var best = 0; G.players.forEach(function (p, i) { if (bixBest(i).n > bixBest(best).n) best = i; }); var bx = G.bix; G.winner = best; var places = G.players.map(function (p, i) { return { i: i, n: 5 - bixBest(i).n }; }).sort(function (a, c) { return a.n - c.n; }); places.forEach(function (x, k) { x.place = k + 1; }); G.result = { pts: 0, kind: '🎯 Bix Hunt — geen Bix (beurtlimiet)', slip: null, round: G.round, places: places, ms: Date.now() - G.t0, turns: bx.turns, bix: { share: G.players.map(function () { return 0; }) } }; say('🏁 Niemand haalde een Volledige Bix. ' + P(best).name + ' kwam het dichtst bij.'); bx.seq++; hooks.render(); return true; }
  // Startprotocol stap 5: de Swashi-winnaar kiest vóór zijn eerste kaart: hand behouden, Reset of Switch
  function startChoice(pi, kind, t) {
    if (!G || !G.scOpen || pi !== G.cur || G.pile.length || G.drew || G.winner != null) return false;
    G.scOpen = false; var p = P(pi);
    if (kind === 'reset') { var d = randomDeck(); p.hand.forEach(function (c) { G.decks[d].unshift(c); }); p.hand = []; for (var k = 0; k < 7; k++) { var c = drawOne(k); if (c) p.hand.push(c); } say('🔄 S-R-H — ' + p.name + ' kiest R (RESET): hand terug in maindeck ' + (d + 1) + ', 7 nieuwe kaarten.'); }
    else if (kind === 'switch' && t != null && t !== pi && P(t)) { var h = p.hand; p.hand = P(t).hand; P(t).hand = h; say('🔀 S-R-H — ' + p.name + ' kiest S (SWITCH) en ruilt zijn volledige hand met ' + P(t).name + '.'); }
    else say('✋ S-R-H — ' + p.name + ' kiest H (HOLD) en behoudt zijn hand.');
    hooks.render(); return true;
  }
  function surrender(pi) {
    if (!G || G.winner != null || pi !== G.cur || G.phase === 'heat' || G.react || G.jump || G.opts.hp) return false;
    var w = nextIdx(pi), p = P(pi); G.winner = w;
    P(w).score += 1; p.score -= 3;
    var rest = G.players.map(function (q, i) { return { i: i, n: q.hand.length }; }).filter(function (x) { return x.i !== w; }).sort(function (a, b) { return (a.i === pi) - (b.i === pi) || a.n - b.n; });
    var places = [{ i: w, n: P(w).hand.length, place: 1 }]; rest.forEach(function (x, k) { x.place = k + 2; places.push(x); });
    G.result = { pts: 1, kind: '🏳 Overgave — ' + p.name + ' geeft op (−3)', slip: null, surrender: pi, round: G.round, places: places, ms: Date.now() - G.t0, turns: G.turns };
    say('🏳 ' + p.name + ' legt zijn kaarten neer: «Ik geef op.» ' + P(w).name + ' (de speler na hem) wint. Geen slip — wel een verlies (−3).');
    hooks.render(); return true;
  }
  // Kaarten vrijwillig tonen (psychologie): de tafel ziet ze tot je ze speelt
  function showCards(pi, ids) {
    if (!G || G.winner != null) return false; var p = P(pi); G.shown = G.shown || {};
    var cs = (ids || []).map(function (id) { return p.hand.find(function (c) { return c.id === +id; }); }).filter(Boolean);
    if (!cs.length) return false;
    var cur = G.shown[pi] || []; cs.forEach(function (c) { if (cur.indexOf(c.id) < 0) cur.push(c.id); }); G.shown[pi] = cur;
    var strong = cs.filter(function (c) { return hotWeight(c) >= 2; }).length;
    if (strong) { G.hot = G.hot || {}; G.hot[pi] = (G.hot[pi] || 0) + strong; }
    say('👁 ' + p.name + ' laat ' + cs.length + ' kaart' + (cs.length === 1 ? '' : 'en') + ' zien aan de hele tafel: ' + cs.map(name).join(', ') + '.' + (strong >= 2 ? ' «Kijk — jullie hebben al verloren.»' : ''));
    hooks.render(); return true;
  }
  function shownOf(pi) { if (!G || !G.shown || !G.shown[pi]) return []; var h = P(pi).hand; G.shown[pi] = G.shown[pi].filter(function (id) { return h.some(function (c) { return c.id === id; }); }); return G.shown[pi].map(function (id) { return h.find(function (c) { return c.id === id; }); }); }
  function cannot(pi) {
    if (G && G.hpq) return false; // wacht op de HP+-keuze
    if (pi !== G.cur || G.winner != null || G.jump || G.react) return;
    var p = P(pi);
    if (G.phase === 'heat') { if (G.lhHidden > 0 && !G.lh) return loseHeat(pi); return; }
    if (G.phase === 'combo') {
      say(p.name + ' stopt de combo en mag nog één passende kaart spelen.'); G.phase = 'afterDraw'; G.drew = true; G.seq++; hooks.render();
      if (p.bot) hooks.later(botAct.bind(null, G.seq), G.opts.speed * 0.5);
      return true;
    }
    if (G.phase === 'symbool') { say(p.name + ' stopt met Symbool.'); G.free = true; return passTurn(1); }
    if (!G.drew && !lhUsed(pi)) { say(p.name + ': «Can’t play» — zonder eerst te pakken (Actieregel).'); penalty(pi, 2, 'Actieregel overtreden'); return passTurn(1); }
    say(p.name + ': «Can’t play.»'); p.last = 'can’t play';
    return passTurn(1);
  }

  function passTurn(steps) {
    if (G.heat >= 30 && !G.heataChant) { G.heataChant = true; say('♫ Heata la Heat, Heata la Heat, Heata la Heat! ♫ — de Heat staat op ' + G.heat + '.'); } // Lore #2: het gezang bij grote Heat
    G.selfSteal = null; G.selfClone = null; G.blitzN = null; G.blitzBreak = null;
    G.jumpX = null;
    G.scOpen = false;
    if (G.winner != null) return true;
    if (G.chaos && G.chaos.r === 'double' && G.chaos.pi === G.cur && G.chaos.played && !G.chaos.used && G.heat === 0) { G.chaos.used = true; var cdp = G.cur, keepC = G.chaos; G.noChaosOnce = true; var rr = extraTurn(cdp, '🎲 Chaos: 2e kaart'); if (G.cur === cdp) G.chaos = keepC; return rr; }
    if (G.extraFor != null && G.heat === 0) { var ef = G.extraFor; G.extraFor = null; return extraTurn(ef, 'Extra beurt'); }
    if (G.blitzBy != null) { var bz = abCard(G.blitzBy, 'blitz'); if (bz) { P(G.blitzBy).ab.splice(P(G.blitzBy).ab.indexOf(bz), 1); bz.by = G.blitzBy; if (G.heat === 0) { G.pile.push(bz); G.top = bz; } else G.pile.splice(Math.max(0, G.pile.length - 1), 0, bz); } say('⚡ Blitz is gebruikt (maar 1x): de Blitz gaat op het speeldeck' + (G.heat === 0 ? ' — Free State Zone voor ' + P(nextIdx(G.blitzBy)).name + '.' : ' (onder de Heat).')); if (G.heat === 0) { if (G.blitzDir && G.dir !== G.blitzDir) { G.dir = G.blitzDir; say('⚡ Blitz verandert de rotatie niet — de richting blijft zoals hij was.'); } if ((steps || 1) !== 1) say('⚡ Na Blitz is altijd de speler ná de Blitz-speler aan de beurt.'); steps = 1; G.cur = G.blitzBy; } G.blitzBy = null; G.blitzDir = null; if (G.heat === 0) G.free = true; } // Ricky 14-12: Blitz verandert de beurt, niet de rotatie — daarna FSZ voor de speler ná de Blitz-speler
    if (G.sc != null && G.sc === G.cur) { if (!G.scPlays) G.scHeat = G.heat > 0; G.scPlays = (G.scPlays || 0) + 1; } // Super Combo: tel de zetten, eerste zet bepaalt Heat-reeks
    if (G.multi && G.multi.pi === G.cur && G.multi.n > 0) { G.multi.n--; var mp = G.multi.pi; if (!G.multi.n) G.multi = null; say('Super Combo — set ' + (G.scPlays + 1) + ' van 3: ' + P(mp).name + ' speelt nog een keer' + (G.heat > 0 ? ' (de Heat staat op ' + G.heat + ' — op zichzelf)' : '') + (G.scPlays === 2 ? '. Alleen in deze 3e set telt een winst.' : '.')); G.cur = mp; G.prevActor = mp; beginTurn(); return true; }
    G.multi = null; G.sc = null; G.scPlays = 0; G.scHeat = null;
    G.prevActor = G.cur;
    var frNow = G.opts.firstReact && !G.rotSet; if (frNow) G.rotSet = true; // Ricky 06-12: alleen ná de eerste zet van de eerste speler — daarna nooit meer in dit potje
    if (frNow && G.cur === G.firstCur && G.heat === 0 && (steps || 1) === 1 && G.phase === 'normal' && G.players.length >= 3) { // Eerste Reactieregel (Pre-Game Psychology)
      var fr = G.cur, na = nbr(fr, 1, 1), nb = nbr(fr, 1, -1), rs = (G.raceSeq = (G.raceSeq || 0) + 1);
      G.race = { from: fr, a: na, b: nb, until: Date.now() + 2500, seq: rs }; G.phase = 'race';
      say('⚡ EERSTE REACTIEREGEL — ' + P(na).name + ' en ' + P(nb).name + ': wie het eerst reageert, bepaalt de rotatie!');
      [na, nb].forEach(function (x) { if (P(x).bot) hooks.later(function () { if (G.race && G.race.seq === rs) rotReact(x); }, 300 + Math.random() * 1700); });
      hooks.later(function () { if (G.race && G.race.seq === rs) rotReact(Math.random() < 0.5 ? na : nb, true); }, 2600);
      hooks.render(); return true;
    }
    // Spelersronde: alle actieve spelers één beurt, zonder onderbroken rotatie (Ace, Reverse, Skip breken hem)
    // Spelersronde-teller: zie rtAll (Ricky 15-12)
    var n = nextIdx(G.cur, steps), guard = 0;
    // Verzekering / Shield: de Heat gaat over beschermde spelers heen
    var allProt = G.heat > 0;
    while (G.heat > 0 && guard++ < G.players.length) {
      if (G.insured[n]) { say('De Heat gaat over ' + P(n).name + ' heen (verzekerd).'); n = nextIdx(n, 1); continue; }
      if (G.shield[n]) { delete G.shield[n]; say('Shield van ' + P(n).name + ' vangt de Heat op en breekt.'); n = nextIdx(n, 1); continue; }
      if (hasAb(n, 'noheat') && !(G.lastHeat && G.lastHeat.by === n)) { say('No Heat: de Heat gaat over ' + P(n).name + ' heen.'); n = nextIdx(n, 1); continue; }
      allProt = false; break;
    }
    if (allProt && G.heat > 0) { endHeat('Iedereen is beschermd'); } // fix 11-12: bij 2 spelers viel de Heat ten onrechte weg na een Shield
    G.cur = n;
    beginTurn();
    return true;
  }

  // in symbool-fase: speler speelt meerdere kaarten
  function playSym(pi, c) {
    var p = P(pi);
    checkKnocks(pi);
    p.hand.splice(p.hand.indexOf(c), 1); c.by = pi; G.pile.push(c); G.top = c; G.suit = c.s; G.symPlayed++; p.last = 'Symbool ' + name(c);
    if (p.hand.length === 1) p.knocked = false;
    botKnock(pi);
    say(p.name + ' speelt ' + name(c) + ' (Symbool).');
    if (p.hand.length === 0) return win(pi, 'symbool', c);
    G.seq++; hooks.render();
    if (G.players.some(function (q, i) { return i !== pi && q.bot && hasAb(i, 'ladder'); })) hooks.later(botLadder.bind(null, G.seq), G.opts.speed * 0.3);
    if (p.bot) hooks.later(botAct.bind(null, G.seq), G.opts.speed * 0.5);
    return true;
  }

  function win(pi, was, c) {
    var p = P(pi), kind, base;
    G.scWinOk = G.sc === pi && (G.scPlays || 0) >= 2 ? pi : null;
    if (G.sc === pi && (G.scPlays || 0) < 2) { // Ricky 15-12: bij Super Combo telt een winst alleen in de 3e set
      say('⚠ OVERTREDING — ' + p.name + ' gaat uit in set ' + ((G.scPlays || 0) + 1) + ' van Super Combo. Winnen mag alleen in de 3e set: de winst telt niet, +2 kaarten en de beurt is voorbij.');
      give(pi, 2); p.knocked = false; G.multi = null; G.sc = null; G.scPlays = 0; G.scHeat = null; rtAdd(pi, 'scfout'); G.free = true; return passTurn(1);
    }
    if (G.opts.zeroStart && G.zs1) { say('0️⃣ ZERO START — spelersronde 1: niemand kan winnen. ' + p.name + ' gaat naar 0 kaarten maar wint niet en pakt in zijn volgende beurt 1 kaart (Zero Hand).'); p.knocked = false; G.free = !G.top; G.cur = pi; return passTurn(1); }
    if (G.opts.teamMode && G.capt && firstSet(pi)) { say('🚫 EERSTE ZET — in Team Mode mag niemand winnen in zijn eerste zet, pas vanaf je 2e zet. ' + p.name + ' pakt 2 kaarten en de beurt gaat door.'); give(pi, 2); p.knocked = false; G.free = true; return passTurn(1); } // Ricky 14-12
    if (G.noWinFor === pi) { G.noWinFor = null; say('Na Delete mag je niet direct winnen — ' + p.name + ' pakt 2 kaarten en de beurt gaat door.'); give(pi, 2); G.free = true; return passTurn(1); }
    if (G.hp) {
      hpSync();
      var prevH = nextIdx(pi, 1, -G.dir), wop = isSp(c) && c.k === 'op';
      G.hp[pi] += 25; G.hp[prevH] -= 20; // HeatMode-document (definitief): Last Card Heal = +25 HP
      say('💚 LAST CARD HEAL — ' + p.name + ' speelt zijn laatste kaart' + (wop ? ' (O.P)' : '') + ': +25 HP. Heal Damage: ' + P(prevH).name + ' (speler vóór de healer) −20 HP.');
      if (G.destroyed && G.destroyed.length) { G.destroyed.forEach(function (x) { G.decks[randomDeck()].unshift(x); }); say('Vernietigde kaarten gaan terug in de maindecks.'); G.destroyed = []; }
      for (var hk = 0; hk < 7; hk++) { var hc = drawOne(randomDeck()); if (hc) p.hand.push(hc); }
      G.hpLast[pi] = p.hand.length; p.knocked = false; G.shineBy = null;
      say(p.name + ' pakt 7 nieuwe kaarten (telt niet als schade) en het spel gaat door.');
      if (hpCheck()) return true;
      G.free = true; G.prevActor = pi; G.cur = nextIdx(pi); beginTurn(); return true;
    }
    if (was === 'exodia') { kind = '🌟 EXODIA'; base = 8; }
    else if (was === 'miniexodia') { kind = '🌟 MINI EXODIA'; base = 6; }
    else if (isSp(c) && c.k === 'op') { kind = 'O.P-winst'; base = 5; }
    else if (G.blitzBreak === pi) { kind = '⚡ Blitzbreak — O.P onderschept'; base = 2; }
    else if (G.jStorm === pi || (G.jumpX === pi && c && !isSp(c) && G.pile.length > 1 && G.pile[G.pile.length - 2].r === c.r && G.pile[G.pile.length - 2].s === c.s)) { kind = '🌪 Jump-In Storm Win'; base = 2; }
    else if (G.ds && G.ds.w === pi) { kind = pi === G.ds.by ? '💀 Deadly Setup Win (activator, +3 extra)' : '💀 Deadly Setup Showdown Win'; base = pi === G.ds.by ? 4 : 1; }
    else if (G.dzBP === pi) { kind = '💀 Breaking Point Win (Deathzone)'; base = 3; }
    else if (G.loopBP === pi) { kind = '💀 Breaking Point Win (Loop)'; base = 3; }
    else if (G.heaven) { kind = '☁ Heaven Win (in de Heaven State)'; base = 3; } // Ricky 06-12: winnen in de Heaven State = 3 punten
    else if (isSp(c) && c.k === 'royalq') { kind = 'Royal Queen-winst'; base = 3; }
    else if (isSp(c) && c.k === 'royal10') { kind = 'Royal 10-winst'; base = 3; }
    else if (isSp(c) && c.k === 'omni') { kind = 'Omni-winst'; base = 2; }
    else if (was === 'miracle') { kind = '🪦 Min 10 Grave (–10 met Blind Draw)'; base = 2; }
    else if (was === 'min10') { kind = '–10-winst'; base = 2; }
    else if (was === 'symbool') { kind = '♣ Symbol Dominance Win (Symbool)'; base = 2; }
    else if (G.shineBy === pi) { kind = 'Shine Win'; base = 2; }
    else if (G.okSetup === pi) { kind = '⚡ One-Card Setup Play (1 Kaart Win)'; base = 2; }
    else if (G.shTheft === pi) { var shOne = G.startHand === 1 && was !== 'combo'; kind = '🖐⛔ Stopheat Theft Win (' + (shOne ? 'winst met één kaart' : 'normale combo') + ')'; base = shOne ? 2 : 1; } // Ricky 25-12: punten hangen af van hoe je eindigt — 1 kaart = 2, normale combo = 1
    else if (G.startHand === 1 && was !== 'combo') { kind = 'Winst met één kaart'; base = 2; }
    else { kind = 'Normale combo-winst'; base = 1; }
    // 28 officiële Win States (Legendary States doc): label + vaste punten waar het document die geeft
    var ts = G.turnSpBy === pi ? (G.turnSp || []) : [], has = function (k) { return ts.indexOf(k) >= 0; }, wsTag = null, wsPts = null;
    if (G.divine === pi && G.lhOP === pi) { wsTag = '🌟 O.P LAST MIRACLE (Mythic)'; wsPts = 2; }
    else if (G.divine === pi) { wsTag = '🌟 DIVINE STAND (Mythic)'; wsPts = 2; }
    else if (has('jshield')) { wsTag = '💀 Shield Win (Legendary)'; wsPts = was === 'combo' || /combo/i.test(kind) ? 1 : 2; } // Heataskills: na een Shield Interrupt winnen met een normale kaart = 2, via combo = 1
    else if (has('lms')) { wsTag = '🔥 LMS Win (Epic)'; wsPts = 2; }
    else if (G.blitzBy === pi) wsTag = '🔥 Blitz Win (Epic)';
    else if (has('hacker') || (G.hack && G.hack.by === pi)) wsTag = '🔥 Hacker Win (Epic)';
    else if (hasAb(pi, 'onzicht') && !P(pi).knocked) wsTag = '🔥 Cold Win — Onzichtbaar (Epic)';
    else if (has('jumpinx')) { wsTag = '⚡ Jump-In X Win'; wsPts = 2; }
    else if (has('mirror')) { wsTag = '⚡ Mirror Win'; wsPts = 2; }
    if (G.scStopBy === pi && G.scWinOk === pi) { wsTag = '👑 LEGENDARISCHE Stop Heat Win uit Super Combo'; wsPts = 3; }
    else if (has('stopheat')) wsTag = '⚡ StopHeat Win';
    else if (has('poort')) wsTag = '⚡ Poortkaart Win';
    else if (has('dief')) wsTag = '⚡ Dief Win';
    else if (has('cancel')) wsTag = '⚡ Cancel Win';
    else if (has('cloon')) wsTag = '⚡ Cloon Win';
    else if (has('absorb')) wsTag = '⚡ Absorb Win';
    else if (has('flow')) wsTag = '⚡ Flow Win';
    else if (has('deck')) wsTag = '⚡ Deck Win';
    else if (has('shuffle')) wsTag = '⚡ Shuffle Win';
    else if (has('supercombo')) { wsTag = '⚡ Super Combo Win'; wsPts = 1; }
    else if (has('abyss')) { wsTag = '⚡ Abyss Win'; wsPts = 1; }
    if (wsTag && base <= 2 && !/EXODIA|O\.P-winst|Breaking/.test(kind)) { if (wsPts != null) base = wsPts; kind = wsTag + ' · ' + kind; }
    if (G.setBy === pi && G.setSp >= 2 && base < 3) { kind = '✨ Special Combo Winst (' + G.setSp + ' speciale kaarten — Mopa)'; base = 3; }
    var bonus = (hasAb(pi, 'plus1') ? 1 : 0) + (hasAb(pi, 'aura2') ? 2 : 0) + (G.dz || G.loop ? 1 : 0);
    if (G.dz) kind += ' (in de Deathzone +1)'; else if (G.loop) kind += ' (in de Loop +1)';
    if (G.burn && G.burn.length) say('🗿 Burn Zone onthuld: ' + G.burn.length + ' verbrande kaarten.');
    var pts = base + (G.round - 1) + G.shufBonus + bonus;
    var hasOv = !!(G.p25slip && G.p25slip.by === pi), slipIdx = hasOv ? G.p25slip.slip : G.prevActor != null && G.prevActor !== pi ? G.prevActor : null; G.p25slip = null;
    if (slipIdx == null && !hasOv) { for (var sk = 1; sk < G.players.length; sk++) { var sb = nextIdx(pi, sk, -G.dir); if (sb !== pi && !isPlaced(sb)) { slipIdx = sb; break; } } } // Ricky 12-12: er is altijd een slip — de speler die vóór de winnaar aan de beurt was (of wie de winst veroorzaakte)
    if (slipIdx != null && G.lastCollapse === slipIdx) kind += ' · ☄️ HEAT SLIPPING (' + P(slipIdx).name + ' slipt door de Heat)';
    if (slipIdx != null && slipIdx !== pi) { // Slipclassificatie (Ricky 18-12): Zijkant Slip (direct naast je) of Overkant Slip — hoe meer spelers ertussen, hoe erger
      var sdA = 0, sx = slipIdx; while (sx !== pi && sdA < 40) { sx = nextIdx(sx, 1, 1); if (!isOut(sx) || sx === pi) sdA++; } var sdB = 0; sx = slipIdx; while (sx !== pi && sdB < 40) { sx = nextIdx(sx, 1, -1); if (!isOut(sx) || sx === pi) sdB++; }
      var betw = Math.min(sdA, sdB) - 1, heatSl = G.lastCollapse === slipIdx || G.phase === 'heat';
      G.slipCls = { who: slipIdx, on: pi, between: betw, kind: betw <= 0 ? 'zijkant' : 'overkant', heat: heatSl };
      var slTxt = betw <= 0 ? '↔ ZIJKANT SLIP — ' + P(slipIdx).name + ' slipt op zijn buurman ' + p.name : '😱 OVERKANT SLIP Lvl ' + betw + ' — ' + P(slipIdx).name + ' slipt op ' + p.name + ', met ' + betw + (betw === 1 ? ' speler' : ' spelers') + ' ertussen!' + (betw >= 3 ? ' Een beruchte blunder voor de geschiedenis van de tafel.' : '');
      say(slTxt + (heatSl ? ' (tijdens/door de Heat)' : '')); kind += ' · ' + (betw <= 0 ? 'Zijkant Slip' : 'Overkant Slip Lvl ' + betw); rtAdd(slipIdx, betw <= 0 ? 'slipzij' : 'slipover');
    }
    if (G.opts.risingFlame && G.flame) { var flL = G.flame[pi] || 1; if (flL > 1) pts *= flL; kind += ' · 🔥 ' + FLAME_N[flL] + ' ×' + flL; } // 🔥 Rising Flame: winpunten × je huidige Flame Level
    p.score += pts; if (slipIdx != null && !(G.opts.teamMode && G.capt && teamOf(slipIdx) === teamOf(pi) && ((G.sentTo && slipIdx === G.sentTo.by && G.sentTo.to === pi) || (G.assistBy && slipIdx === G.assistBy.by && G.assistBy.to === pi)))) P(slipIdx).score -= pts + (hasAb(pi, 'plus1') ? 1 : 0); // een Slip Assist is geen echte slip
    var slipAs = null, slipHow = '';
    if (G.opts.teamMode && G.capt && G.sentTo && G.sentTo.to === pi && G.sentTo.by !== pi && teamOf(G.sentTo.by) === teamOf(pi)) { slipAs = G.sentTo.by; slipHow = 'Heat bewust naar teamgenoot gestuurd, gestopt en gewonnen'; } // Slip Assist #1 (Ricky)
    else if (G.opts.teamMode && G.capt && G.assistBy && G.assistBy.to === pi && G.assistBy.by !== pi && teamOf(G.assistBy.by) === teamOf(pi)) { slipAs = G.assistBy.by; slipHow = G.assistBy.how; } // #2 Shine + Blitz, #3 Dief(+) op combo
    if (slipAs != null) { G.sentTo = { by: slipAs, to: pi }; assist(slipAs, 'slip'); kind += ' · 🤝 SLIP ASSIST door ' + P(slipAs).name; say('🤝 SLIP ASSIST (' + slipHow + ') — ' + P(slipAs).name + ' gaf teamgenoot ' + p.name + ' de winst. Winnen door je teamgenoot!'); }
    if (slipAs != null && slipAs === slipIdx) slipIdx = null; // een Slip Assist is geen slip
    try { G.slipAs = slipAs; G.hsWinCard = cKey(c); hsScan(); if (slipIdx != null) hs(pi, 'slipCaused'); if (G.round > 1) hs(pi, 'lateWin'); } catch (e) {}
    if (G.opts.teamMode && G.capt && slipIdx != null && slipAs == null && teamOf(slipIdx) === teamOf(pi)) assist(slipIdx, 'combo');
    if (G.opts.teamMode && G.capt) { // Team Mode: het hele team scoort; alleen een Captain-winst beëindigt het potje
      var tm = teamOf(pi), isCap = G.capt[tm] === pi, isCo = G.cocapt[tm] === pi, tp = pts + (isCo ? 2 : 0);
      G.teamPts[tm] += tp; G.players.forEach(function (q, i) { if (teamOf(i) === tm && i !== pi) q.score += pts; });
      if (isCo) p.score += 2;
      if (isCo) { G.coWon = G.coWon || {}; G.coWon[tm] = true; }
      if (isCap && G.coWon && G.coWon[tm]) { G.players.forEach(function (q, i) { if (teamOf(i) === tm) q.score += 2; }); G.teamPts[tm] += 2; say('👯 HEAT TWINNING — Captain én Co-Captain van team ' + (tm + 1) + ' wonnen in dezelfde Gameronde: +2 voor iedereen in het team (voorstel).'); }
      if (isCo) { // Ricky 14-12: de Co-Captain gaat uit het spel tot zijn Captain wint — zo kan het team meerdere keren punten pakken in 1 potje
        G.coOut = G.coOut || {}; G.coOut[pi] = true; p.knocked = false; G.shineBy = null; G.okSetup = null;
        say('🏆 ' + p.name + ' (' + TEAMICON[tm] + ' Co-Captain van team ' + (tm + 1) + ') wint — ' + kind + ': +' + tp + ' voor het hele team' + (slipIdx != null ? ' · slip: ' + P(slipIdx).name : '') + '. ' + p.name + ' is nu uit het spel tot de Captain (' + (G.capt[tm] != null ? P(G.capt[tm]).name : '—') + ') wint.');
        if (G.destroyed && G.destroyed.length) { G.destroyed.forEach(function (x) { G.decks[randomDeck()].unshift(x); }); G.destroyed = []; }
        var nxC = nextIdx(pi); for (var gc = 0; isOut(nxC) && gc < G.players.length; gc++) nxC = nextIdx(nxC);
        G.free = true; G.prevActor = pi; G.cur = nxC; beginTurn(); return true;
      }
      if (!isCap) {
        say('🏆 ' + p.name + ' (' + TEAMICON[tm] + ' team ' + (tm + 1) + (isCo ? ', Co-Captain' : '') + ') wint een ronde — ' + kind + ': +' + tp + ' voor het hele team' + (slipIdx != null ? ' · slip: ' + P(slipIdx).name : '') + '. Het potje gaat door tot een Captain wint. ' + p.name + ' pakt 7 nieuwe kaarten.');
        if (G.destroyed && G.destroyed.length) { G.destroyed.forEach(function (x) { G.decks[randomDeck()].unshift(x); }); G.destroyed = []; }
        for (var tk = 0; tk < 7; tk++) { var tc = drawOne(randomDeck()); if (tc) p.hand.push(tc); }
        p.knocked = false; G.shineBy = null; G.okSetup = null;
        G.free = true; G.prevActor = pi; G.cur = nextIdx(pi); beginTurn(); return true;
      }
      kind = '👑 Captain-winst — team ' + (tm + 1) + ' wint het potje (' + kind + ')' + (G.coWon && G.coWon[tm] ? ' · 👯 Heat Twinning' : '');
    }
    if (G.opts.heatacino && G.dealers) { // 🎰 HeataCino: win jij vóór een Dealer, dan cash je uit en stop je tot de volgende ronde · wint een Dealer, dan stopt het spel direct
      G.casPlace = G.casPlace || {}; var isD = G.dealers.indexOf(pi) >= 0, tableN = G.players.length - G.dealers.length;
      if (isD) { G.casDealer = pi; kind = '🎩 DEALER WINT — ' + kind + ' · alle ' + tableN + ' tafelspelers verliezen hun inzet'; }
      else { var nC = Object.keys(G.casPlace).length; G.casPlace[pi] = { n: nC + 1, kind: kind, one: G.startHand === 1 && was !== 'combo' };
        if (false && nC + 1 < tableN) { // Ricky 29-12: het potje stopt bij de eerste winnaar (speler of Dealer); de rest wordt vergeleken met de kaarten van de Dealer var abC = (p.ab || []).splice(0); abC.forEach(function (a) { G.pile.push(a); }); p.hand = []; p.knocked = false;
          say('💰 ' + p.name + ' CASHT UIT (' + (nC + 1) + '/' + tableN + ') — wint vóór de Dealers · ' + kind + (slipIdx != null ? ' · slip: ' + P(slipIdx).name : '') + '. Free State Zone.');
          G.free = true; G.lock = false; G.heat = 0; G.phase = 'normal'; G.okSetup = null; G.shineBy = null; G.koFsz = { by: pi, turns: 0 }; G.prevActor = pi; G.cur = nextIdx(pi); beginTurn(); return true; }
        kind = '💰 ' + p.name + ' WINT vóór de Dealers — inzet ×2 · de rest: minder kaarten dan de Dealer = inzet terug, meer = inzet kwijt · ' + kind; }
    }
    if (G.opts.knockout) { // Knockout Mode: winnaars gaan door en verlaten de ronde; het potje gaat door tot genoeg spelers geplaatst zijn
      G.placed = G.placed || {}; var nPl = Object.keys(G.placed).length, need = Math.min(typeof G.opts.knockout === 'number' ? G.opts.knockout : Math.ceil(G.players.length / 2), G.players.length - 1);
      var clean = G.koFsz != null && G.koFsz.by !== pi && G.koFsz.turns <= 1 && slipIdx === G.koFsz.by; // gewonnen op de FSZ van de vorige winnaar
      if (clean) { P(slipIdx).score += pts; G.koChain = (G.koChain || 0) + 1; } else G.koChain = 0;
      G.placed[pi] = nPl + 1;
      var tag = clean ? (G.koChain >= 3 ? '🌪️ KNOCKOUT CASCADE (' + G.koChain + 'x)' : G.koChain === 2 ? '⚡ CLEAN ADVANCE CHAIN' : '🏆 CLEAN ADVANCE') + ' — geen slip' : '';
      if (nPl + 1 < need) {
        var ab = (p.ab || []).splice(0); ab.forEach(function (a) { G.pile.push(a); }); p.hand = []; p.knocked = false;
        say('✅ ' + p.name + ' GAAT DOOR (' + (nPl + 1) + '/' + need + ') — ' + kind + ': +' + pts + (tag ? ' · ' + tag : slipIdx != null ? ' · slip: ' + P(slipIdx).name : '') + '.' + (ab.length ? ' Zijn abilities gaan naar het speeldeck → Free State Zone.' : ' Free State Zone.'));
        G.free = true; G.lock = false; G.heat = 0; G.phase = 'normal'; G.okSetup = null; G.shineBy = null;
        G.koFsz = { by: pi, turns: 0 }; G.prevActor = pi; G.cur = nextIdx(pi); beginTurn(); return true;
      }
      kind = '🥊 Knockout — ' + p.name + ' plaatst zich als laatste (' + need + '/' + need + ') · ' + kind + (tag ? ' · ' + tag : '');
    }
    if (G.opts.infinity && G.round > 1) { pts += G.round - 1; kind += ' · ♾️ Infinity (rondepunten ×2)'; }
    if (G.opts.casinoMult) { var cm = 1 + Math.floor(Math.random() * 3); if (cm > 1) { pts *= cm; kind += ' · 🎰 Casino ×' + cm; } }
    if (G.opts.legend) { var LGP = { 1: 2, 2: 3, 3: 5, 5: 7, 6: 9, 8: 12 }; pts = LGP[pts] || Math.ceil(pts * 1.5); kind += ' · ⚜ Legend'; }
    if (G.opts.infMode) { // ♾️ INFINITY MODE (MOD-039): het spel stopt niet na een winst — de winnaar pakt 7 nieuwe kaarten en speelt door · einde bij de puntenlimiet of de tijdslimiet, wat het eerst komt
      var IM = G.opts.infMode; G.infPts = G.infPts || G.players.map(function () { return 0; }); G.infWins = G.infWins || G.players.map(function () { return 0; });
      G.infPts[pi] += pts; G.infWins[pi]++; if (slipIdx != null && slipIdx !== pi) G.infPts[slipIdx] -= pts;
      var tUp = IM.min && Date.now() - G.t0 >= IM.min * 60000;
      if (G.infPts[pi] < (IM.pts || 20) && !tUp) {
        var abI = (p.ab || []).splice(0); abI.forEach(function (a) { G.pile.push(a); }); p.hand = [];
        for (var ik = 0; ik < 7; ik++) { var ic = drawOne(randomDeck()); if (ic) p.hand.push(ic); }
        say('♾️ ' + p.name + ' WINT — ' + kind + ': +' + pts + (slipIdx != null ? ' · slip: ' + P(slipIdx).name + ' −' + pts : '') + '. INFINITY: het spel gaat door — ' + p.name + ' pakt 7 nieuwe kaarten (' + G.infPts[pi] + '/' + (IM.pts || 20) + ' punten). Free State Zone.');
        G.infLast = { pi: pi, kind: kind, pts: pts }; p.knocked = false; G.free = true; G.lock = false; G.heat = 0; G.phase = 'normal'; G.okSetup = null; G.shineBy = null; G.lastHeat = null; G.heatQ = [];
        G.prevActor = pi; G.cur = nextIdx(pi); beginTurn(); return true;
      }
      return infFinish(tUp && G.infPts[pi] < (IM.pts || 20) ? 'tijd' : 'punten', pi, slipIdx);
    }
    if (G.opts.risingFlame && G.flame) flameAfterWin(pi, slipIdx);
    var lf = G.opts.knockout ? null : abCard(pi, 'life'); // Knockout: wie zich plaatst verlaat de ronde — Life laat hem niet doorspelen (Ricky 18-12)
    if (lf) {
      p.ab.splice(p.ab.indexOf(lf), 1); G.pile.splice(G.pile.length - 1, 0, lf);
      say('🏆 ' + p.name + ' WINT — ' + kind + ': +' + pts + (bonus ? ' (incl. ability-bonus)' : '') + (slipIdx != null ? ' · slip: ' + P(slipIdx).name : '') + '. ❤ LIFE: het spel gaat door — ' + p.name + ' pakt 7 kaarten, Life gaat op het speeldeck en hij speelt nog 1x (FSZ).');
      for (var lk = 0; lk < 7; lk++) { var lc = drawOne(randomDeck()); if (lc) p.hand.push(lc); }
      p.knocked = false; G.shineBy = null; return extraTurn(pi, 'Life — FSZ');
    }
    G.winner = pi;
    var rest = G.players.map(function (q, i) { return { i: i, n: q.hand.length }; }).filter(function (x) { return x.i !== pi; }).sort(function (a, b) { return a.n - b.n; });
    var places = [{ i: pi, n: 0, place: 1 }];
    rest.forEach(function (x, k) { x.place = k > 0 && rest[k - 1].n === x.n ? rest[k - 1].place : k + 2; places.push(x); });
    G.rating = rating(pi, kind, slipIdx, slipAs);
    G.result = { pts: pts, kind: kind, slip: slipIdx, rating: G.rating, round: G.round, places: places, ms: Date.now() - G.t0, turns: G.turns, teamPts: G.teamPts ? G.teamPts.slice() : null };
    if (bonus) kind += ' + ' + bonus + ' ability-bonus';
    say('🏆 ' + p.name + ' WINT — ' + kind + ': +' + pts + (slipIdx != null ? ' · slip: ' + P(slipIdx).name + ' −' + pts : '') + '.');
    hooks.render();
    return true;
  }

  // 🔥 RISING FLAME MODE (#13, Ricky 12-12): Spark ×1 · Ember ×2 · Blaze ×3 · Inferno ×4 · Wildfire ×5 · Eternal Flame ×6 — blijft over de potjes heen staan
  var FLAME_N = ['', 'Spark', 'Ember', 'Blaze', 'Inferno', 'Wildfire', 'Eternal Flame'];
  function flameAfterWin(pi, slipIdx) {
    var F = G.flame, t = [], old = F[pi]; F[pi] = Math.min(6, F[pi] + 1); t.push(P(pi).name + ' ' + FLAME_N[old] + ' → ' + FLAME_N[F[pi]]);
    if (slipIdx != null && slipIdx !== pi) {
      var hb = G.lastCollapse === slipIdx && G.lostEv && G.lostEv.pi === slipIdx ? G.lostEv.by : G.slipCls && G.slipCls.heat && G.lastHeat ? G.lastHeat.by : null, by = hb != null && hb !== slipIdx ? hb : null; // door de Heat van een ander geslipt = Flame Reset (voorstel)
      if (by != null) { var o2 = F[slipIdx]; F[slipIdx] = 1; t.push('FLAME RESET: ' + P(slipIdx).name + ' ' + FLAME_N[o2] + ' → Spark (geslipt door de Heat van ' + P(by).name + ')'); if (by !== pi) { var o3 = F[by]; F[by] = Math.min(6, F[by] + 1); t.push(P(by).name + ' ' + FLAME_N[o3] + ' → ' + FLAME_N[F[by]]); } }
      else { var o4 = F[slipIdx]; F[slipIdx] = Math.max(1, F[slipIdx] - 1); t.push(P(slipIdx).name + ' slipt zelf: ' + FLAME_N[o4] + ' → ' + FLAME_N[F[slipIdx]]); }
    }
    say('🔥 RISING FLAME — ' + t.join(' · ') + '.');
  }
  function infFinish(why, lastPi, slipIdx) { // ♾️ Infinity: eindstand op punten (de laatste winst telt al mee)
    var IM = G.opts.infMode, ord = G.players.map(function (q, i) { return i; }).sort(function (a, b) { return (G.infPts[b] - G.infPts[a]) || (G.infWins[b] - G.infWins[a]) || (a === lastPi ? -1 : b === lastPi ? 1 : 0); });
    var w = ord[0], tot = G.infWins.reduce(function (s, x) { return s + x; }, 0), min = Math.max(1, Math.round((Date.now() - G.t0) / 60000));
    var kind = '♾️ INFINITY — ' + (why === 'tijd' ? 'tijdslimiet (' + IM.min + ' min) bereikt' : 'puntenlimiet (' + (IM.pts || 20) + ') bereikt') + ' · ' + P(w).name + ' wint met ' + G.infPts[w] + ' punten uit ' + G.infWins[w] + ' winst(en) · ' + tot + ' winsten in totaal · One Winner. Endless Battle.';
    kind += ' · Stand: ' + ord.map(function (i) { return P(i).name + ' ' + G.infPts[i]; }).join(' · ');
    G.winner = w; var places = ord.map(function (i, k) { return { i: i, n: P(i).hand.length, place: k > 0 && G.infPts[ord[k - 1]] === G.infPts[i] ? null : k + 1, inf: G.infPts[i] }; });
    places.forEach(function (x, k) { if (x.place == null) x.place = places[k - 1].place; });
    G.rating = rating(w, kind, w === lastPi ? slipIdx : null, null);
    G.result = { pts: G.infPts[w], kind: kind, slip: w === lastPi ? slipIdx : null, rating: G.rating, round: G.round, places: places, ms: Date.now() - G.t0, turns: G.turns, inf: { pts: G.infPts.slice(), wins: G.infWins.slice(), why: why } };
    say('🏆 ' + kind + '.');
    hooks.render(); return true;
  }
  // ---------- Player Rating System (document Ricky 06-12): 1.0–10.0, start 5.0 ----------
  // Heat Assist (Ricky 11-12): wie vóór de laatste afzender Heat naar de verliezer stuurde (Joker → Joker → verliest: de eerste Joker heeft de assist)
  function heatAssist(pi, last) {
    var hc = G.heatCards.filter(function (x) { return x && x.by != null && x.by !== pi && G.pile.indexOf(x) >= 0; }); if (last == null && hc.length) last = hc[hc.length - 1].by; if (last == null) return null;
    for (var k = hc.length - 1; k >= 0; k--) if (hc[k].by !== last) { var a = hc[k].by; rtAdd(a, 'hassist'); G.hAssist = G.hAssist || {}; G.hAssist[a] = (G.hAssist[a] || 0) + 1; say('🤝 HEAT ASSIST — ' + P(a).name + ' (Heat-afzender vóór ' + P(last).name + ').'); return a; }
    return null;
  }
  function rtAdd(pi, k) { if (!G || pi == null) return; G.rt = G.rt || {}; var r = G.rt[pi] = G.rt[pi] || {}; r[k] = (r[k] || 0) + 1; }
  // ---------- 📈 HNS-statistieken (Ricky 18-12: alle Heatabix-stats in het prototype) — per speler per potje in G.hs ----------
  function hsR(pi) { G.hs = G.hs || {}; return G.hs[pi] = G.hs[pi] || { c: {} }; }
  function hs(pi, k, n) { if (!G || pi == null || pi < 0 || !G.players[pi]) return; var r = hsR(pi); r[k] = (r[k] || 0) + (n == null ? 1 : n); }
  function hsMax(pi, k, v) { if (!G || pi == null || pi < 0 || !G.players[pi]) return; var r = hsR(pi); if (v > (r[k] || 0)) r[k] = v; }
  function cKey(c) { return !c ? '?' : isSp(c) ? c.k : isNormal(c) ? 'N' : c.r; }
  function hsC(pi, key, f) { if (!G || pi == null || pi < 0 || !G.players[pi] || !key) return; var r = hsR(pi), o = r.c[key] = r.c[key] || {}; o[f] = (o[f] || 0) + 1; }
  function hsScan() { // gepakt / ontvangen = elke kaart die nieuw in je hand komt (trekken, Heat, stelen, ruilen, delen)
    if (!G || !G.players) return; G.hsPrev = G.hsPrev || {};
    G.players.forEach(function (q, i) { var prev = G.hsPrev[i] || {}, now = {}; q.hand.concat(q.ab || []).forEach(function (c) { now[c.id] = 1; if (!prev[c.id]) hsC(i, cKey(c), 'g'); }); G.hsPrev[i] = now; });
  }
  function hsHeatCheck() { if (G && G.phase === 'heat' && G.heat > 0 && !G.hsHeatOn) { G.hsHeatOn = true; G.hsHeatBy = G.heatStart; hs(G.heatStart, 'hStart'); } }
  function hsHeatEnd() { // in heatOver: wie verdedigde deze Heat en overleefde hem
    if (!G) return; var v = G.heat || 0, lo = G.hsLoser, by = G.hsHeatBy;
    if (G.hsHeatOn) { Object.keys(G.hsDef || {}).forEach(function (k) { var i = +k; if (i === lo) return; hs(i, 'hSurv'); if (v >= 20) hs(i, 'surv20'); if (v >= 50) hs(i, 'surv50'); if (v >= 80) hs(i, 'surv80'); hsMax(i, 'survMax', v); });
      if (lo != null && by != null && by !== lo) hs(by, 'hWon'); }
    G.hsDef = {}; G.hsLoser = null; G.hsHeatOn = false; G.hsHeatBy = null;
  }
  function rating(wi, kind, slip, slipAs) {
    var out = G.players.map(function (q, i) {
      var r = (G.rt && G.rt[i]) || {}, v = 5, why = [];
      function add(x, t) { v += x; why.push((x > 0 ? '+' : '') + x.toFixed(1) + ' ' + t); }
      if (i === wi) {
        if (/EXODIA/.test(kind)) add(3.5, 'Exodia-winst');
        else if (/DIVINE STAND/.test(kind)) add(3, 'Divine Stand');
        else if (/één kaart|1 Kaart|Symbool|StopHeat|combo|Combo/.test(kind)) add(2.5, 'winst (1 kaart / Stop Heat / Symbool / Combo)');
        else add(2, 'winst');
        var nab = (q.ab || []).length; if (nab) add(0.3 * nab, nab + ' actieve ability');
        if (G.round > 1) add(0.5 * (G.round - 1), (G.round - 1) + 'e extra ronde');
      }
      if (slipAs === i) add(1.5, 'Slip Assist');
      if (slip === i) add(-1.5, 'slip');
      if (!r.pen) add(3, 'hele game geen fouten'); else add(-0.3 * r.pen, r.pen + 'x fout/straf');
      if (r.heat) add(-0.2 * r.heat, r.heat + 'x Heat verloren');
      if (r.jump) add(Math.min(1.5, 0.5 * r.jump), r.jump + 'x Jump In');
      if (r.hassist) add(Math.min(1, 0.3 * r.hassist), r.hassist + 'x Heat Assist'); // voorstel: +0,3 per assist (max +1)
      if (G.eatMax && G.eatMax[i] >= 80) add(2, 'overleefde 80+ Heat'); else if (G.eatMax && G.eatMax[i] >= 60) add(1.5, 'overleefde 60+ Heat'); else if (G.eatMax && G.eatMax[i] >= 40) add(1, 'overleefde 40+ Heat');
      v = Math.max(1, Math.min(10, Math.round(v * 10) / 10));
      return { i: i, v: v, why: why, pen: r.pen || 0 };
    });
    var mvp = out.slice().sort(function (a, b) { return b.v - a.v || (b.i === wi) - (a.i === wi) || a.pen - b.pen; })[0];
    say('⭐ PLAYER RATING — MVP: ' + P(mvp.i).name + ' (' + mvp.v.toFixed(1) + ') · ' + out.map(function (x) { return P(x.i).name + ' ' + x.v.toFixed(1); }).join(' · '));
    return { list: out, mvp: mvp.i };
  }

  // ---------- bots ----------
  function botSuit(pi) {
    var ms = mateSuit(pi); if (ms && lvl() !== 'easy') return ms; // teamgenoot vroeg dit symbool
    var cnt = {}; P(pi).hand.forEach(function (c) { if (SUITS.indexOf(c.s) >= 0) cnt[c.s] = (cnt[c.s] || 0) + 1; });
    var best = SUITS[0], n = -1; SUITS.forEach(function (s) { if ((cnt[s] || 0) > n) { n = cnt[s] || 0; best = s; } });
    return best;
  }
  function threat(pi) { var best = null, n = 99; G.players.forEach(function (p, i) { if (i !== pi && p.hand.length < n) { n = p.hand.length; best = i; } }); return best; }
  // Ricky 30-12: bots offeren NOOIT op als Ace als de speler die daarna aan de beurt komt 1 kaart heeft — opoffering = Free State Zone = 90% van de slips
  function liveNb(pi, d) { var n = G.players.length; for (var k = 1; k < n; k++) { var j = nextIdx(pi, k, d); if (!isOut(j)) return j; } return pi; }
  function sacFoeOne(pi) { if (P(pi).hand.length <= 1 || G.phase === 'heat' || G.heat > 0) return false; return [1, -1].some(function (d) { var j = liveNb(pi, d); return j !== pi && P(j).hand.length === 1 && !(G.opts.teamMode && teamOf(j) === teamOf(pi)); }); }
  function sacOnlyBad(pi, c) { if (!isSp(c) || !sacFoeOne(pi) || funcOk(c)) return false; var oo = offerOpts(c); return oo.length > 0 && oo.indexOf('JK') < 0; }
  function botChoice(pi, c, was) { var bc = botChoice0(pi, c, was); if (bc && bc.how === 'A' && isSp(c) && sacFoeOne(pi)) { var oo2 = offerOpts(c); if (oo2.indexOf('JK') >= 0) bc.how = 'JK'; else if (funcOk(c)) bc.how = 'func'; } return bc; }
  function botChoice0(pi, c, was) {
    var heat = (was || G.phase) === 'heat', a = {}, me = P(pi), t = pickT(pi);
    if (heat && lvl() === 'legend' && G.srPrev && G.srPrev.to === pi && !isOut(G.srPrev.from) && (c.r === 'A' || isSp(c))) { // Legend: Heatloop terug of tijd terug — stuur de Heat naar wie er het slechtst voor staat
      var snd = G.srPrev.from, tb = nextIdx(pi, 1, -G.dir), sv = function (x) { return (foeOf(pi, x) ? 0 : 50) + P(x).hand.length; };
      a.rev = sv(tb) < sv(snd) ? 'time' : 'sender'; }
    if (!isSp(c)) { if (c.r === 'J') a.suit = botSuit(pi); return a; }
    var fo = funcOk(c), oo = offerOpts(c), danger = G.players.some(function (q, i) { return i !== pi && q.hand.length === 1; });
    var noHeat = !me.hand.some(function (x) { return x !== c && (isHeatBasic(x) || x.r === 'A'); });
    if (!fo || (danger && noHeat && c.k !== 'op' && ['cancel', 'dief', 'cloon', 'god', 'devil', 'stopheat', 'angel', 'demon', 'weerkaats', 'magneet'].indexOf(c.k) < 0 && !SPEC[c.k].heat)) {
      if (c.k === 'op' && fo) { /* O.P nooit opofferen */ } else if (oo.length) { a.how = oo.indexOf('JK') >= 0 && (heat || danger) ? 'JK' : oo[oo.length - 1]; return a; }
    }
    switch (c.k) {
      case 'abyss': a.form = heat ? (Math.random() < 0.5 ? 'A' : 'JK') : (!G.lock && G.players.some(function (q, i) { return i !== pi && !isOut(i) && q.hand.length <= 3; }) && Math.random() < 0.6 ? 'JK' : (['7', 'K', '7', 'K', 'A'])[Math.floor(Math.random() * 5)]); // Abyss Intelligence: liefst Joker, A, 7 of K — nooit zomaar Boer of 2 if (['7', '8', 'K'].indexOf(a.form) >= 0) a.suit = botSuit(pi); break;
      case 'jshift': case 'shift2': a.target = pickT(pi, true); if (c.k === 'jshift') a.target = legendShift(pi, a.target); break;
      case 'jas': a.mode = G.lock && !heat ? 'as' : 'both'; break;
      case 'symbool': a.suit = botSuit(pi); break;
      case 'reset': { // Reset Intelligence (Ricky 14-12): meestal op jezelf; op een ander alleen om de tafel te redden
        var rth = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return !invis(x) && P(x).hand.length <= 2 && !(G.opts.teamMode && teamOf(x) === teamOf(pi)); }).sort(function (x, y) { return P(x).hand.length - P(y).hand.length; });
        a.target = me.hand.length > 7 ? pi : rth.length ? rth[0] : me.hand.length >= 5 ? pi : t; var rsm = mateSig(pi, '🔄', 6) || mateSig(pi, '♻️', 6); if (rsm && !isOut(rsm.pi) && !invis(rsm.pi) && lvl() !== 'easy') a.target = rsm.pi; if (a.target === pi && selfDump(pi, c) && me.hand.length <= 12) a.target = rth.length ? rth[0] : t; break; }
      case 'snitch': (function () { var sc = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return !invis(x) && !isOut(x); }); var mid = sc.filter(function (x) { return P(x).hand.length >= 3 && P(x).hand.length <= 7; }); t = mid.length ? mid[Math.floor(Math.random() * mid.length)] : t; })(); a.target = t; a.after = P(t).hand.length <= 2 && !G.lock ? 'joker' : 'niks'; break;
      case 'jverz': a.mode = 'joker'; break;
      case 'onekaart': var okm = mateSig(pi, '♻️', 6); if (okm && !isOut(okm.pi) && !invis(okm.pi) && lvl() !== 'easy') { a.target = okm.pi; break; } a.target = me.hand.length > 6 && !selfDump(pi, c) ? pi : t; if (a.target === pi && (P(nextIdx(pi)).hand.length <= 2 || P(nextIdx(pi, 1, -G.dir)).hand.length === 1)) a.target = t; var pv1 = nextIdx(pi, -1); if (me.hand.length <= 3 && pv1 !== pi && !invis(pv1) && nextIdx(pv1) === pi) a.target = pv1; break;
      case 'god': a.f = heat ? (Math.random() < 0.5 ? 'stopheat' : 'cancelplus') : (me.hand.length > 8 && !selfDump(pi, c) ? 'superreset' : 'symbool'); a.suit = botSuit(pi); a.srList = srBot(pi); break;
      case 'devil': a.f = heat ? 'verz10' : (me.hand.length > 6 || G.lock ? 'onekaart' : 'verz10'); a.target = me.hand.length > 6 && !selfDump(pi, c) ? pi : pickT(pi); break;
      case 'op': if (G.heaven) { a.f = 'win'; break; } if (G.hp && !heat && me.hand.length > 1 && G.hp[pi] < 35 && Math.random() < 0.6) { a.f = 'hp40'; break; } a.f = heat ? 'stopheat' : (me.hand.length === 1 ? 'win' : '8'); if (me.hand.length === 1 && !heat) a.f = 'win'; else if (!heat && G.free) { var ops = opSpecs(pi, c).filter(function (k) { return ['supercombo', 'shine', 'superreset', 'lms', 'jshift', 'j10', 'blackhole', 'poort', 'graaf', 'del'].indexOf(k) >= 0; }); if (ops.length) { var ik = ops[Math.floor(Math.random() * ops.length)]; a = Object.assign(botChoice(pi, { r: 'SP', k: ik, id: c.id, s: '★' }), { f: 'spec', into: ik }); delete a.how; } } break;
      case 'deadly': break;
      case 'p25': { a.suit = SUITS[Math.floor(Math.random() * 4)]; var big = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return !invis(x); }); a.target = big[Math.floor(Math.random() * big.length)]; break; }
      case 'vortex': var vo = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return !invis(x) && !(G.vortex[x] > 0); }).sort(function (x, y) { return P(x).hand.length - P(y).hand.length; }); a.target = vo[0]; a.target2 = vo[1]; break;
      case 'deck': (function () { // Deck Intelligence (Ricky 14-12): pak de kaart die je winstcombinatie compleet maakt, anders de sterkste — nooit O.P
        var po = pileOpts().map(function (o) { return G.pile.find(function (y) { return y.id === o[0]; }); }).filter(Boolean), rh = me.hand.filter(function (x) { return x !== c; });
        var win1 = po.find(function (x) { return !isSp(x) && freeChain(rh.concat([x])); }); if (win1) { a.pick = win1.id; return; }
        var rk = function (x) { return isSp(x) ? (['god', 'devil', 'angel', 'demon', 'human', 'animal'].indexOf(x.k) >= 0 ? 9 : SPEC[x.k].heat ? 7 : 8) : x.r === 'JK' ? 6 : x.r === '2' ? 5 : x.r === 'A' ? 4 : (x.r === '7' || x.r === 'K') && x.s === botSuit(pi) ? 3 : 1; };
        var pk = po.slice().sort(function (x, y) { return rk(y) - rk(x); })[0]; if (pk) a.pick = pk.id; })(); break;
      case 'hacker': (function () { // Hacker Intelligence (Ricky 14-12): Symbol Command is het sterkst; Only Special Cards nooit
        var rh = me.hand.filter(function (x) { return x !== c; }), fc = freeChain(rh); if (fc) { a.cmd = 'onlysuit'; a.hsuit = fc[fc.length - 1].s; return; }
        var nrm = rh.filter(isNormal).length, thr = G.players.some(function (q, i) { return foeOf(pi, i) && q.hand.length <= 3; });
        if (thr || lvl() === 'legend') { a.cmd = 'onlysuit'; a.hsuit = botSuit(pi); return; }
        a.cmd = nrm >= 3 ? 'onlynormal' : 'nospec'; a.hsuit = botSuit(pi); })(); break;
      case 'sniper': a.target = pickT(pi, true); break;
      case 'trashcan': a.cat = ['combo', 'heat', '8', 'A'][Math.floor(Math.random() * 4)]; break;
      case 'overheat': a.into = heat ? (G.sniper ? 'stopheat' : 'jshift') : (G.lock ? null : 'j10'); if (!a.into) return { how: 'A' }; if (heat && Math.random() < 0.4) a.into = 'stopheat'; break;
      case 'magneet': a.target = pickT(pi, true); break;
      case 'superreset': a.srList = srBot(pi); break;
      case 'supersnitch': a.target = pickT(pi); a.target2 = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return x !== a.target && !invis(x); })[0]; break;
      case 'abdief': (function () { var best = null, bv = -1; G.players.forEach(function (q, i) { if (i === pi || hasAb(i, 'ghost')) return; q.ab.forEach(function (x) { if (x.k === 'opab') return; var v = (AB_RANK[x.k] || 3) + (foeOf(pi, i) ? 1 : -5); if (v > bv) { bv = v; best = x; } }); }); if (best) a.abid = best.id; })(); break; // Ability Dief Intelligence: steel de waardevolste

      case 'absorb': a.deckI = randomDeck(); break;
      case 'blood': a.target = pickT(pi); a.target2 = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return x !== a.target && !invis(x); })[0]; break;
      case 'del': var keepB = me.hand.filter(function (x) { return x !== c && (isSp(x) || isNormal(x)); }).slice(0, 3); keepB.forEach(function (x, i) { a['keep' + i] = x.id; }); a['keep' + keepB.length] = 'klaar'; break;
      case 'cloon': if (!heat) { var cs = cloneSrc(); if (cs && cs.k) { var sub = botChoice(pi, { r: 'SP', k: cs.k, id: c.id }, was); delete sub.how; Object.keys(sub).forEach(function (x) { a[x] = sub[x]; }); } else if (cs && cs.r === 'J') a.suit = botSuit(pi); } break;
      case 'cancel': if (!heat) { var co = cancelOpts(pi); if (co.length) a.cx = (co.find(function (x) { return x[0] === 'hack'; }) || co[0])[0]; } break;
      case 'graaf': (function () { a.deckI = randomDeck(); var nrm = me.hand.filter(isNormal).length, rh = me.hand.length - 1; // Graaf Intelligence (Ricky 14-12): weinig normale kaarten = meer graven
        a.n = rh <= 1 ? 1 : nrm === 0 ? 4 + Math.floor(Math.random() * 3) : nrm <= 1 ? 3 : 1 + Math.floor(Math.random() * 2); })(); break;
      case 'dark': (function () { // Dark Steal: steel bij wie bijna wint en geef een kaart terug waarmee hij niet kan winnen
        var dc = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return !invis(x) && P(x).hand.length; });
        if (dc.length) a.target = dc.sort(function (x, y) { return (P(x).hand.length - P(y).hand.length) + (foeOf(pi, x) ? 0 : 50) - (foeOf(pi, y) ? 0 : 50); })[0];
        var gv = me.hand.filter(function (x) { return x.id !== c.id && x.k !== 'op'; }).sort(function (x, y) { return (isWin(x) ? 1 : 0) - (isWin(y) ? 1 : 0); })[0]; if (gv) a.give = gv.id; })(); break;
      case 'poort': (function () { // Poortkaart Intelligence (Ricky 14-12): ideaal doelwit 3–10 kaarten, voorzichtig bij 20+
        var po = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return !invis(x) && P(x).hand.some(poortOk); });
        var w = function (x) { var n = P(x).hand.length; return (n >= 3 && n <= 10 ? 30 : n < 3 ? 12 : n < 20 ? 14 : n <= 30 ? 6 : 2) + (foeOf(pi, x) ? 5 : -20) + Math.random() * 4; };
        a.target = po.length ? po.sort(function (x, y) { return w(y) - w(x); })[0] : t; })(); break;
      case 'switch': {
        if (lvl() !== 'easy' && me.hand.length <= 4) { // Switch Intelligence — Tactical Switch (Ricky 14-12): wissel je grote verdediger met een speler met weinig kaarten (nooit met 1 kaart)
          var dfd = nextIdx(pi), lowS = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return x !== dfd && !invis(x) && P(x).hand.length >= 2 && P(x).hand.length <= 5; }).sort(function (x, y) { return P(x).hand.length - P(y).hand.length; });
          if (P(dfd).hand.length >= 12 && !invis(dfd) && lowS.length) { a.target = dfd; a.target2 = lowS[0]; say('🔁 ' + me.name + ' doet een Tactical Switch: ' + P(lowS[0]).name + ' moet nu verdedigen.'); break; }
        }
        var sw = everyone(pi).map(function (x) { return x[0]; }).filter(function (i) { return i !== pi && P(i).hand.length !== 1 && !invis(i); }).sort(function (x, y) { return P(x).hand.length - P(y).hand.length; });
        if (sw.length && P(sw[0]).hand.length + 1 < me.hand.length - 1) { a.target = pi; a.target2 = sw[0]; }
        else if (oo.length) return { how: oo[oo.length - 1] };
        break;
      }
      case 'weerkaats': if (heat) { a.target = pickT(pi, true); break; } (function () { var wo = others(pi).map(function (x) { return x[0]; }).filter(function (x) { return !invis(x) && P(x).hand.length !== 1; }).sort(function (x, y) { return P(y).hand.length - P(x).hand.length; }); a.target = wo.length ? wo[0] : t; })(); break; // Turn Redirection: sla de gevaarlijke speler over — geef de beurt aan wie de meeste kaarten heeft
      case 'j8as': a.mode = G.lock && !heat ? 'as' : heat ? 'jas' : 'full'; break;
      case 's10shift': a.target = legendShift(pi, pickT(pi, true)); break;
      case 's10verz': a.mode = 'joker'; break;
      case 's10as': a.mode = G.lock && !heat ? 'as' : 'both'; break;
      case 's10sniper': case 'magneet': a.target = pickT(pi, true); break;
      case 'angel': a.f = heat ? 's10shield' : (me.hand.filter(isNormal).length >= 5 || G.lock ? 'min10' : 's10shield'); break;
      case 'demon': a.f = Math.random() < 0.3 ? 'magneet' : (Math.random() < 0.5 ? 's10sniper' : 's10shift'); a.target = pickT(pi, true); break;
      case 'animal': a.f = heat ? 'joker20' : (me.hand.length <= 4 || G.lock || G.loop || G.heaven ? 'shine' : (Math.random() < 0.5 ? 'joker20' : 'shine')); break;
      case 'human': a.f = 'hacker'; a.cmd = 'nospec'; a.deckI = randomDeck(); a.n = 1; break;
      case 'omni': if (G.free || !G.top) { a.osuit = botSuit(pi); a.orank = 'Q'; } else { a.osuit = G.suit || SUITS[0]; a.orank = isNormal(G.top) ? G.top.r : 'Q'; } break;
      case 'superboer': a.suit = botSuit(pi); break;
      case 'poison': a.target = pickT(pi); break;
    }
    if (SPEC[c.k].ab) a.how = 'func';
    return a;
  }
  // ⚡ SUPER COMBO INTELLIGENCE (Ricky 15-12): Super Combo is ook een prullenbak — set 1 en 2 lozen (A, 8, Boer, 7/K-reeksen, Heat), set 3 winnen.
  // Heat op jezelf stapelen (Joker-Joker-Joker → 15 naar de volgende, Joker-Joker-A → 10 naar de vorige), Joker-Stop Heat-laatste kaart = legendarische Stop Heat Win.
  function scHeatish(x) { return isHeatBasic(x) || x.r === 'A' || (isSp(x) && (x.k === 'stopheat' || (SPEC[x.k].heat && bCat(x) === 3))); }
  function scPlanScore(pi) { // is Super Combo nu slim?
    var h = P(pi).hand.filter(function (x) { return !(isSp(x) && x.k === 'supercombo'); }), n = h.length, nrm = h.filter(isNormal).length, trash = n - nrm;
    var nx = nextIdx(pi), foeLow = foeOf(pi, nx) && P(nx).hand.length <= 3, heats = h.filter(scHeatish).length, stop = h.some(function (x) { return isSp(x) && x.k === 'stopheat'; });
    if (n >= 3 && n <= 7 && nrm >= 1 && trash >= 2) return 70 + (lvl() === 'legend' ? 15 : 0); // winplan: 2 sets lozen, set 3 winnen
    if (stop && h.some(isHeatBasic) && nrm >= 1 && n <= 4) return 85; // legendarisch: Joker - Stop Heat - laatste kaart
    if (heats >= 3 && foeLow) return 65; // Heat-stapel naar wie bijna wint
    return n <= 4 ? 40 : 6;
  }
  function scBotScore(pi, c, left) {
    var set = (G.scPlays || 0) + 1, h = P(pi).hand, nrm = h.filter(isNormal).length, nx = nextIdx(pi);
    if (G.heat > 0) { // Heat op jezelf
      if (isSp(c) && c.k === 'stopheat') return set < 3 && nrm >= 1 && left - 1 <= 1 + (set === 1 ? 1 : 0) ? 120 : set === 3 ? (foeOf(pi, nx) ? -30 : 60) : 30;
      if (set < 3) return isHeatBasic(c) ? 60 + heatValue(c) : c.r === 'A' ? 35 : 20;
      var prv = nextIdx(pi, 1, -G.dir); // set 3: de Heat gaat weg — kies de kant met de gevaarlijkste tegenstander
      if (c.r === 'A') return foeOf(pi, prv) && P(prv).hand.length < P(nx).hand.length ? 80 : 25;
      return isHeatBasic(c) ? (foeOf(pi, nx) ? 70 : 10) + heatValue(c) : 30;
    }
    if (set < 3) {
      if (isNormal(c) && nrm <= 1) return -80; // bewaar je laatste normale kaart voor de winst in set 3
      if (c.r === 'A' || c.r === '8' || c.r === 'J') return 75; // prullenbak
      if (c.r === '7' || c.r === 'K') return 70;
      if (scHeatish(c) && isHeatBasic(c) && h.filter(scHeatish).length >= 3 - (set - 1)) return 55;
      if (isSp(c) && SPEC[c.k].ab) return 45;
      if (isNormal(c)) return 30 + h.filter(function (x) { return x.s === c.s; }).length * 3;
      return isSp(c) ? 40 : 20;
    }
    if (left === 1) return isWin(c) ? 150 : 1;
    if (c.r === '8') return 55; // set 3: de 8 slaat de volgende over
    return null;
  }
  // Bot-bescherming (Ricky 18-12, onderzoek 'speciale kaarten verdwijnen zonder functie'): een bot zet zijn eigen hand niet weg (Reset / 1 Kaart / Super Reset op zichzelf) als hij nog waardevolle speciale kaarten heeft — die zouden zonder functie verdwijnen
  function selfDump(pi, c) { var sp = P(pi).hand.filter(function (x) { return x !== c && isSp(x); }); if (sp.some(function (x) { return x.k === 'op' || (PWV(x) >= 80); })) return true; return sp.filter(function (x) { return PWV(x) >= 68; }).length >= 2; }
  function PWV(x) { var t = { op: 100, god: 97, angel: 95, devil: 93, demon: 91, human: 89, stopheatx: 88, stopheat: 87, overheat: 86, cancelp: 85, supercombo: 84, opdestroy: 84, lms: 82, blackhole: 81, superreset: 80, shine: 80, flow: 79, diefp: 79, blitz: 78, freeze: 78, freezep: 81, joker50: 86, joker40: 82, joker30: 79 }; return t[x.k] || 60; }
  // Dead End Awareness (Ricky 25-12): kies wat handig is, niet alleen wat mag — speel geen kaart als je daarna alleen een kaart overhoudt waarmee je niet kunt eindigen (bijv. ♠K + ♥Q op ♥: niet de Q gooien)
  // 🧪 Bot-tactieken die met A/B-tests (sims) gemeten worden — TAC = wat standaard aan staat
  var TAC = { cheapHeat: false, dumpFirst: false, suitKeep: false };
  function tac(pi, k) { var t = G.opts.tacOn; if (t) return !!(t[pi] && t[pi][k]); return !!TAC[k]; }
  function deadAfter(pi, c) { if (G.opts.abOff && G.opts.abOff[pi]) return false; /* alleen voor A/B-tests */ var rest = P(pi).hand.filter(function (x) { return x !== c; }); return rest.length === 1 && !isWin(rest[0]); }
  function abSacOpts(pi) { if (!G || G.winner != null || G.cur !== pi) return []; var p = P(pi), out = []; p.ab.slice().forEach(function (c) { p.ab.splice(p.ab.indexOf(c), 1); p.hand.push(c); c._abSac = true; var how = []; try { if (legal(pi, c)) how = offerOpts(c).filter(function (h) { return h === 'JK' || h === 'A'; }); } catch (e) {} delete c._abSac; p.hand.splice(p.hand.indexOf(c), 1); p.ab.push(c); if (how.length) out.push({ id: c.id, k: c.k, n: SPEC[c.k].n, how: how }); }); return out; }
  function abSac(pi, abid, how) { if (!G || G.winner != null || (how !== 'JK' && how !== 'A')) return false; var p = P(pi), c = p.ab.find(function (x) { return x.id === abid; }); if (!c) return false; p.ab.splice(p.ab.indexOf(c), 1); p.hand.push(c); c._abSac = true; var ok = false; try { ok = play(pi, c.id, { how: how }); } catch (e) { ok = false; } delete c._abSac; if (!ok) { var hi = p.hand.indexOf(c); if (hi >= 0) { p.hand.splice(hi, 1); p.ab.push(c); } } else say('⚔ ABILITY SACRIFICE — ' + p.name + ' offert zijn geactiveerde ' + SPEC[c.k].n + ' op als ' + (how === 'JK' ? 'Joker' : 'Ace') + '. De Ability is weg.'); hooks.render(); return !!ok; }
  // 🤖 Bots offeren een geactiveerde Ability op als ze anders de Heat moeten pakken (v107, voorstel: vanaf 5 Heat; Aggressor/Bluffer eerder als Joker, de rest als Ace)
  function botAbSac(pi) { if (lvl() === 'easy' || !G.heat || G.heat < 5) return false; var L = abSacOpts(pi); if (!L.length) return false; var it = L[0], st = styleOf(pi), how = (st === 'aggro' || st === 'bluff') && it.how.indexOf('JK') >= 0 ? 'JK' : it.how.indexOf('A') >= 0 ? 'A' : it.how[0]; if (how === 'A' && sacFoeOne(pi)) { if (it.how.indexOf('JK') >= 0) how = 'JK'; else return false; } return abSac(pi, it.id, how); }
  // 🧠 Bot-speelstijlen (v105, Ricky 01-01 — voorstel): elke bot heeft een vaste stijl die je kunt leren herkennen
  var STYLE_FIX = { Yeto: 'bluff', Mopa: 'greedy', Vekk: 'aggro', Boesko: 'careful', Busko: 'careful', Jerra: 'aggro', Foega: 'careful' }, STYLES = ['aggro', 'careful', 'greedy', 'bluff'];
  function styleOf(pi) { var p = P(pi); if (!p || !p.bot) return null; if (p.style) return p.style; var n = String(p.name).replace(/^\S*🎩\s*/, '').trim(); if (STYLE_FIX[n]) return (p.style = STYLE_FIX[n]); var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0; return (p.style = STYLES[h % 4]); }
  var DEF_K = ['stopheat', 'stopheatx', 'cancel', 'cancelp', 'jverz', 'jshield', 's10verz', 's10shield', 'weerkaats'];
  function score(pi, c) { var s = score0(pi, c); if (Math.abs(s) >= 100 || lvl() === 'easy') return s; var st = styleOf(pi), left = P(pi).hand.length;
    if (st === 'aggro') { if (isHeatBasic(c) || (isSp(c) && SPEC[c.k] && SPEC[c.k].heat)) s += 18; } // Aanvaller: start graag Heat
    else if (st === 'careful') { if (!G.heat && isHeatBasic(c)) s -= 12; if (c.r === 'A' || (isSp(c) && DEF_K.indexOf(c.k) >= 0)) s -= 12; } // Voorzichtig: bewaart zijn verdediging
    else if (st === 'greedy') { if (isSp(c) && left > 3) s -= 18; } // Gierig: houdt speciale kaarten vast
    else if (st === 'bluff') { if (left <= 3 && !isSp(c)) s += 6; } // Bluffer: rent op het einde af
    return s; }
  function score0(pi, c) {
    var p = P(pi), nxt = P(nextIdx(pi)), left = p.hand.length, s = 0;
    if (G.sc === pi && (G.scPlays || 0) < 2 && left === 1) return -500; // Super Combo: niet uitgaan vóór set 3 (overtreding)
    if (left === 1) return isWin(c) ? 100 : 1;
    if (left === 2 && lvl() !== 'easy' && G.sc !== pi && deadAfter(pi, c)) return -120; // liever een extra card pakken dan vastlopen op 1 kaart waarmee je niet uit kunt
    if (left === 3 && lvl() !== 'easy' && p.hand.filter(function (x) { return x !== c; }).every(function (x) { return !isWin(x); })) s -= 40; // houd minstens één eindkaart
    if (left === 2 && isWin(c)) s -= 5;
    if (G.sc === pi && lvl() !== 'easy') { var scS = scBotScore(pi, c, left); if (scS != null) return scS; }
    if (isSp(c) && G.players.some(function (q, i) { return i !== pi && q.hand.length === 1; }) && !p.hand.some(function (x) { return isHeatBasic(x) || x.r === 'A'; })) s += 60;
    if (isSp(c)) {
      if (c.k === 'op') return left === 1 ? 100 : -50;
      if (SPEC[c.k].ab) return left > 2 ? 70 : 3;
      var oth = G.players.map(function (q, i) { return i; }).filter(function (i) { return i !== pi && !isOut(i); }), lowN = oth.filter(function (i) { return P(i).hand.length <= 4; }).length;
      if (c.k === 'lms') return left >= 7 && lowN * 2 >= oth.length ? 70 : left > 9 ? 45 : -20; // LMS Intelligence (Ricky 14-12): gok als jij veel kaarten hebt en de rest weinig — met een sterke hand: opofferen
      if (c.k === 'blackhole') return p.hand.some(function (x) { return isSp(x) && x.k === 'op'; }) ? -60 : left >= 9 ? 65 : left >= 7 && lowN >= 2 ? 45 : -20; // Black Hole Intelligence: nooit met O.P of een goede hand
      if (c.k === 'superreset') return left > 9 || oth.filter(function (i) { return foeOf(pi, i) && P(i).hand.length <= 3; }).length >= 2 ? 58 : -5;
      if (c.k === 'flow') { var fs = flowSrc(pi), fsn = fs != null ? P(fs).hand.length : left; return fsn === 1 ? 75 : fsn + 2 < left && nxt.hand.length < left ? 45 : fsn >= left ? -25 : 5; } // Flow Intelligence: lees de hele tafel
      if (c.k === 'abdief') return P(nextIdx(pi)).hand.length <= 3 ? -25 : 40; // Ability Dief: na Ability Dief krijgt de volgende speler een FSZ
      if (c.k === 'shuffle' && (G.loop || G.dz || G.heaven || G.blood || G.ds || oth.filter(function (i) { return P(i).ab.length; }).length * 2 >= oth.length)) return 55; // Shuffle Intelligence: veel abilities of een actieve trap
      if (c.k === 'weerkaats' && !(G.heat > 0)) return nxt.hand.length === 1 && !p.hand.some(function (x) { return x !== c && (isHeatBasic(x) || x.r === '8'); }) ? 80 : -10; // Turn Redirection: sla de speler met 1 kaart over
      if (c.k === 'del') return left > 5 ? 50 : -5;
      if (c.k === 'supercombo') return lvl() !== 'easy' ? scPlanScore(pi) : left <= 4 ? 60 : 8;
      if (c.k === 'shine') return left <= 4 ? 60 : 8;
      if (c.k === 'min10') { var nrm10 = p.hand.filter(isNormal).length; return nrm10 >= 9 || nrm10 === left - 1 ? 95 : nrm10 >= 6 ? 60 : 15; } // Min 10 Grave is een gok: hoe meer normale kaarten, hoe beter
      if (c.k === 'angel' && left >= 11) return 95;
      if (c.k === 'symbool' || c.k === 'god') { var cnt = p.hand.filter(function (x) { return isNormal(x) && x.s === botSuit(pi); }).length; s += cnt >= left - 2 ? 80 : 5; }
      else if (c.k === 'cancel' || c.k === 'devil') s -= 20;
      else if (c.k === 'reset') s += left > 9 ? 50 : 6;
      else if (c.k === 'onekaart') s += left > 6 ? 45 : 10;
      else if (c.k === 'shuffle' || c.k === 'deck' || c.k === 'graaf' || c.k === 'human') s += 2;
      else if (c.k === 'switch') s += left > 6 ? 40 : 3;
      else s += nxt.hand.length <= 2 ? 40 : 12;
    }
    if (c.r === '7' || c.r === 'K') s += 30;
    if (tac(pi, 'dumpFirst') && left > 3 && !isWin(c) && !(isSp(c) && ['op', 'god', 'angel', 'devil', 'demon', 'human', 'stopheat', 'stopheatx', 'cancel', 'cancelp', 'dief', 'diefp'].indexOf(c.k) >= 0)) s += 15; // eerst kwijtraken wat niet kan eindigen
    if (tac(pi, 'suitKeep') && isNormal(c)) { var nS = p.hand.filter(function (x) { return x !== c && isNormal(x) && x.s === c.s; }).length; s += nS * 4; } // speel het symbool waar je er meer van hebt: houdt je hand flexibel
    if (lvl() === 'legend') {
      var nxt1 = nxt.hand.length <= 1, hotN = (G.hot && G.hot[nextIdx(pi)]) || 0;
      if ((isHeatBasic(c) || c.r === '8' || (isSp(c) && SPEC[c.k].heat)) && (nxt1 || hotN >= 3)) s += 45; // druk op wie bijna wint of heet is
      if (isSp(c) && ['op', 'god', 'devil', 'angel', 'demon', 'human', 'stopheat', 'overheat'].indexOf(c.k) >= 0 && left > 2 && !G.players.some(function (q, i) { return i !== pi && q.hand.length === 1; })) s -= 25; // bewaar sterke kaarten
      if (isNormal(c)) { var same = p.hand.filter(function (x) { return isNormal(x) && x.s === c.s; }).length; s += same * 2; } // Jump In uitlokken
      var dang2 = G.players.some(function (q, i) { return foeOf(pi, i) && q.hand.length <= 2; });
      if (dang2 && isNormal(c) && (c.r === 'Q' || c.r === '10') && left > 1) s -= 8; // Heatabix-kennis (Ricky 14-12): de meeste Jump Ins vallen op Q en 10 — geef een speler met 1–2 kaarten die kans niet
      if (!(G.heat > 0) && !dang2 && left > 2 && (c.r === 'A' || (isSp(c) && ['cancel', 'dief', 'freeze', 'weerkaats'].indexOf(c.k) >= 0))) s -= 14; // Legend: bewaar je verdediging (Ace, Cancel, Dief, Freeze) voor de Heat
      if (!(G.heat > 0) && isSp(c) && FSZ_PASS.indexOf(c.k) >= 0 && nxt.hand.length <= 2 && foeOf(pi, nextIdx(pi))) s -= 60; // Legend: geef geen Free State Zone aan een speler met 1–2 kaarten (slip-gevaar)
      if (G.heat > 0 && c.r === 'A' && nxt.hand.length >= 8 && p.hand.some(function (x) { return x.r === 'JK' || x.r === '2'; })) s -= 10; // Legend: in de Heat liever opbouwen tegen een volle hand dan de tijd terugdraaien
    }
    if (isHeatBasic(c)) s += nxt.hand.length <= 2 ? 40 : 8;
    if (!(G.heat > 0) && (isHeatBasic(c) || (isSp(c) && SPEC[c.k].heat))) s += heatTiming(pi); // Heat Intelligence: wanneer gooi je (geen) Heat
    if (c.r === 'JK' && !(G.heat > 0)) { var hc = p.hand.filter(function (x) { return isHeatBasic(x) || (isSp(x) && SPEC[x.k].heat) || x.r === 'A'; }).length; if (hc <= 1) s -= 30; } // Heatabix-gezegde: gooi nooit een Joker alleen — 7 van de 10 keer komt hij met een A terug (Ricky 06-12)
    if (c.r === '8') s += nxt.hand.length <= 2 ? 35 : 10;
    if (c.r === '8') { // Heatabix-kennis (Ricky 18-12): speel nooit een 8 als de speler NA de overgeslagene 1 kaart heeft — grote blufmove, ~50% slip.
      var a8 = nextIdx(pi), b8 = nextIdx(a8); // Alleen als óók de speler direct na jou 1 kaart heeft, kies je bewust wie van de twee eerder mag.
      if (b8 !== pi && b8 !== a8 && P(b8).hand.length === 1 && foeOf(pi, b8)) { if (P(a8).hand.length === 1 && foeOf(pi, a8)) s += (G.hot && G.hot[b8] || 0) > (G.hot && G.hot[a8] || 0) ? 5 : -5; else s -= G.heat > 0 ? 40 : 90; }
    }
    if (c.r === 'J') s += 2;
    if (c.r === 'A') { s += 9; if (nxt.hand.length === 1) s += P(nextIdx(pi, 1, -G.dir)).hand.length > 1 ? 25 : -20; } // Reverse Defense: alleen als de nieuwe volgende speler geen 1 kaart heeft
    if (c.r === 'J' && nxt.hand.length === 1) s += 6; // Boer Setup Play = last resort
    if (isNormal(c)) {
      s += 15;
      // Jump In uitlokken (tactiek Ricky): speel het symbool waarvan je de meeste normale kaarten hebt
      if (G.opts.jumpIn) { var same = p.hand.filter(function (x) { return x !== c && isNormal(x) && x.s === c.s; }).length; s += Math.min(same, 5) * 3; if (same === 0) s -= 4; }
    }
    if ((isHeatBasic(c) || (isSp(c) && SPEC[c.k].heat)) && heatCalled(pi)) s += 40;
    if ((isHeatBasic(c) || (isSp(c) && SPEC[c.k].heat)) && mateSig(pi, '🧯') && !G.heat) s -= 45; // teamgenoot: «gooi geen Heat»
    if (isSp(c) && ['reset', 'onekaart', 'superreset'].indexOf(c.k) >= 0 && (mateSig(pi, '🔄', 6) || mateSig(pi, '♻️', 6))) s += 35; // teamgenoot: «reset mij»
    if (isNormal(c) && lvl() !== 'easy' && mateSuit(pi) === c.s && !(G.heat > 0)) s += 12; // help je teamgenoot met het symbool dat hij vroeg // Teamsignaal 🌋 «gooi Heat» van een teamgenoot (Ricky 14-12)
    s += learnBias(pi, c); // 🧠 speel zoals Ricky in deze situatie
    return s + Math.random() * 6;
  }
  // ---------- Deck Engineering (Skill #12): winnende combo-ketting zoeken, bijv. ♥K - ♥7 - ♥3 ----------
  function chainFits(a, b) { return a.s === b.s || a.r === b.r; }
  // Ricky 14-12 — winnen vanuit een Free State Zone (na Deck, Shuffle, Graaf, Flow, Hacker…): eerste kaart vrij, daarna 7/K-ketting, laatste = normale kaart
  function freeChain(cards) {
    if (!cards.length || cards.length > 7 || cards.some(isSp)) return null;
    if (cards.length === 1) return isNormal(cards[0]) ? cards.slice() : null;
    var best = null;
    (function dfs(path, left) {
      if (best) return; if (!left.length) { if (isNormal(path[path.length - 1])) best = path.slice(); return; }
      left.forEach(function (c, ix) { if (best) return; var prev = path[path.length - 1];
        if (prev && !chainFits(prev, c)) return; if (left.length > 1 && !(c.r === '7' || c.r === 'K')) return;
        var l2 = left.slice(); l2.splice(ix, 1); path.push(c); dfs(path, l2); path.pop(); });
    })([], cards.slice());
    return best;
  }
  function foeOf(pi, i) { return i !== pi && !isOut(i) && !(G.opts.teamMode && teamOf(i) === teamOf(pi)) && !(G.dealers && !G.opts.noModeTac && G.dealers.indexOf(pi) >= 0 && G.dealers.indexOf(i) >= 0); } // HeataCino: Dealers werken samen
  function flowSrc(pi) { var src = null; for (var s = 1; s < G.players.length; s++) { var i = nextIdx(pi, s); if (!invis(i) && !isOut(i)) src = i; } return src; } // Flow: jij krijgt de hand van de laatste deelnemer in de rotatie (de speler achter jou)
  // 🧠 Leren van jou (Ricky 14-12): de bots onthouden welke soort kaart jij speelt in welke situatie en spelen die stijl na
  // Team Mode (Ricky 14-12): wint de Captain, dan is het potje direct voorbij — wint de Co-Captain, dan gaat het door. Snel en minder punten, of lang en veel punten.
  // Legend-Captain kiest «lang»: staat zijn Co-Captain er dichtbij en is de tafel veilig, dan wacht hij (Extra Card + «Can’t play») tot de Co-Captain gewonnen heeft — maximaal 2x per potje
  function capWait(pi) {
    if (!G.opts.teamMode || !G.capt || lvl() !== 'legend' || G.phase !== 'normal' || G.heat > 0 || G.drew || G.lock) return false;
    var tm = teamOf(pi), co = G.cocapt[tm]; if (G.capt[tm] !== pi || co == null || isOut(co) || (G.coWon && G.coWon[tm])) return false;
    var me = P(pi).hand.length; var h1 = P(pi).hand[0]; if (me > 2 || !(winChain(pi) || (me === 1 && isWin(h1) && legal(pi, h1)))) return false; // ik kan nu winnen
    if (P(co).hand.length > 2) return false; // mijn Co-Captain staat er dichtbij
    var safe = !G.players.some(function (q, i) { return teamOf(i) !== tm && !isOut(i) && q.hand.length <= 3; }); if (!safe) return false; // niemand van een ander team kan snel winnen
    G.capWaitN = G.capWaitN || {}; if ((G.capWaitN[pi] || 0) >= 2) return false; G.capWaitN[pi] = (G.capWaitN[pi] || 0) + 1;
    say('⏳ ' + P(pi).name + ' (Captain) speelt op lang en veel punten: eerst de Co-Captain laten winnen.');
    drawExtra(pi, randomDeck()); if (G.cur === pi && G.winner == null && G.drew && G.phase === 'afterDraw') { cannot(pi); return true; }
    if (G.winner == null && G.cur === pi && !G.react && !G.jump) { G.seq++; var sw = G.seq; hooks.later(function () { botAct(sw); }, (G.opts.speed || 900) * 0.6); } return true;
  }
  function heatCalled(pi) { return !!(G.opts.teamMode && G.tsig && G.tsig.some(function (x) { return x.pi !== pi && x.t === teamOf(pi) && x.at >= (G.turns || 0) - 4 && x.e.indexOf('🌋') >= 0; })); }
  function lKind(c) { return isSp(c) ? c.k : isNormal(c) ? 'N' : c.r; }
  function lSit(pi) { var nx = P(nextIdx(pi)).hand.length, h = P(pi).hand.length; return (G.heat > 0 ? 'H' : 'N') + (nx <= 2 ? 'd' : 'n') + (h <= 2 ? 'e' : h <= 6 ? 'm' : 'b'); }
  function learnRec(sit, c, ans) { var L = G.opts.learn; if (!L) return; L.p = L.p || {}; var o = L.p[sit] = L.p[sit] || { _n: 0 }, k = lKind(c); o._n++; o[k] = (o[k] || 0) + 1; L.n = (L.n || 0) + 1; if (isSp(c)) { if (ans && ans.how && ans.how !== 'func') L.sac = (L.sac || 0) + 1; else L.fn = (L.fn || 0) + 1; } }
  function learnBias(pi, c) { var L = (G.opts.botMem && G.opts.botMem[pi]) || G.opts.learn; if (!L || !L.p || lvl() === 'easy') return 0; var o = L.p[lSit(pi)]; if (!o || o._n < 4) return 0; return (lvl() === 'legend' ? 22 : 14) * ((o[lKind(c)] || 0) / o._n); }
  var FSZ_PASS = ['snitch', 'supersnitch', 'vortex', 'potent', 'dark', 'abdief', 'golem', 'hacker', 'light', 'trashcan'];
  var AB_RANK = { blitz: 10, jumpinx: 9, mirror: 8, muur: 8, ghost: 8, noheat: 9, onzicht: 9, lucky: 7, explosion: 7, skip: 7, sun: 7, water: 6, net: 6, ladder: 6, star: 5, moon: 5, phoenix: 5, life: 6, aura2: 6, plus1: 4, healing: 5, doubleedge: 5, poison: 4, thiefeye: 4, reverse: 4, excuse: 5, abcancel: 6 };
  // Ricky 14-12 — bots plannen een winst via een Special Card met FSZ (Shuffle Win, Deck Win, Hacker Win, Graaf Win, Flow Win)
  function fszPlan(pi, cards) {
    var me = P(pi), L = lvl(); if (L === 'easy' || G.phase !== 'normal' || G.heat > 0 || G.hack && G.hack.by !== pi) return null;
    var has = function (k) { return cards.find(function (c) { return isSp(c) && c.k === k && funcOk(c, pi); }); };
    var rest = function (c) { return me.hand.filter(function (x) { return x !== c; }); };
    var sh = has('shuffle'); if (sh && freeChain(rest(sh))) { say('🔀 ' + me.name + ' ziet een Shuffle Win…'); return [sh, { how: 'func' }]; }
    var dk = has('deck'); if (dk) { var po = G.pile.filter(function (x) { return x !== dk && !isSp(x) && !x.virt && (isNormal(x) || x.r === '7' || x.r === 'K'); });
      for (var j = po.length - 1; j >= 0; j--) if (freeChain(rest(dk).concat([po[j]]))) { say('🃏 ' + me.name + ' zoekt in het Played Deck naar ' + name(po[j]) + '… (Deck Win)'); return [dk, { how: 'func', pick: po[j].id }]; } }
    var fl = has('flow'), src = fl ? flowSrc(pi) : null; if (fl && src != null && P(src).hand.length === 1 && foeOf(pi, src) && Math.random() < (L === 'legend' ? 0.9 : 0.6)) { say('🌊 ' + me.name + ' gaat voor een Flow Win…'); return [fl, { how: 'func' }]; }
    var gf = has('graaf'), gr = gf ? rest(gf) : null; if (gf && gr.length === 1 && isNormal(gr[0]) && Math.random() < (L === 'legend' ? 0.7 : 0.45)) { say('⛏ ' + me.name + ' waagt een Graaf Win (Graaf 1)…'); return [gf, { how: 'func', deckI: randomDeck(), n: 1 }]; }
    return null;
  }
  function winChain(pi) { // hele hand in één beurt kwijt: eerste kaart mag nu, daarna alleen 7/K (combo), laatste = normale kaart
    var h = P(pi).hand; if (h.length < 2 || h.length > 7 || h.some(isSp) || G.phase === 'heat' || G.heat > 0) return null;
    var best = null;
    (function dfs(path, left) {
      if (best) return; if (!left.length) { if (path.length && isNormal(path[path.length - 1])) best = path.slice(); return; }
      left.forEach(function (c, ix) { var prev = path[path.length - 1];
        if (!prev) { if (!legal(pi, c) || !(c.r === '7' || c.r === 'K')) return; } else { if (!(prev.r === '7' || prev.r === 'K') || !chainFits(prev, c)) return; if (left.length > 1 && !(c.r === '7' || c.r === 'K')) return; }
        var l2 = left.slice(); l2.splice(ix, 1); path.push(c); dfs(path, l2); path.pop(); });
    })([], h.slice());
    return best;
  }
  // 💰 Double Down in HeataCino (Ricky 29-12): 1x per potje je inzet verdubbelen, op je eigen beurt, buiten de Heat, met 2+ kaarten
  function casDblOk(pi) { return !!(G && G.opts.heatacino && G.dealers && G.dealers.indexOf(pi) < 0 && G.winner == null && !(G.casDbl && G.casDbl[pi]) && G.cur === pi && G.phase === 'normal' && !G.heat && P(pi).hand.length >= 2 && !isOut(pi)); }
  function casDouble(pi) { if (!casDblOk(pi)) return false; G.casDbl = G.casDbl || {}; G.casDbl[pi] = 1; say('💰 DOUBLE DOWN — ' + P(pi).name + ' VERDUBBELT zijn inzet. Wint hij, dan telt de dubbele inzet; verliest hij, dan is hij het dubbele kwijt.'); hooks.render(); return true; }
  function botAct(seq) {
    if (!G || seq !== G.seq || G.winner != null || G.jump || G.react || G.crev || G.tswap || G.bingo || G.race || G.bix || G.guess25 || G.light || G.invisQ || G.awakeQ || (G.ds && G.ds.race)) return;
    var pi = G.cur, p = P(pi);
    if (!p.bot) return;
    if (casDblOk(pi) && p.hand.length <= 3 && Math.random() < (lvl() === 'legend' ? 0.6 : 0.3)) casDouble(pi); // bots verdubbelen als ze dicht bij winnen zitten
    if (lvl() !== 'easy' && G.phase === 'normal' && !(G.shown && G.shown[pi] && G.shown[pi].length) && Math.random() < (styleOf(pi) === 'bluff' ? 0.22 : 0.08)) { var stg = p.hand.filter(function (c) { return hotWeight(c) >= 2; }); if (stg.length >= 3) showCards(pi, stg.slice(0, 2).map(function (c) { return c.id; })); } // Legend-psychologie: sterke kaarten laten zien, maar niet allemaal
    if (canDivine(pi).length && p.hand.length <= 6 && Math.random() < 0.5) return divine(pi, canDivine(pi)[0]);
    if (abCancelOpts(pi).length && abCancelBot(pi)) return true;
    if (canExodia(pi, false)) return exodia(pi, false);
    if (canExodia(pi, true)) return exodia(pi, true);
    if (p.hand.length === 1 && !p.knocked && !invis(pi) && Math.random() < knockP()) knock(pi);
    var cards = legalCards(pi).filter(function (c) { return !sacOnlyBad(pi, c); }).filter(function (c) { return !(isSp(c) && c.k === 'op' && (!funcOk(c) || !(G.heat > 0 || P(pi).hand.length === 1 || (G.free && opSpecs(pi, c).length)))); }); // Ricky 12-12: O.P nooit zomaar op het speeldeck // Ricky 11-12: gooi O.P nooit als A of Joker — de grootste verspilling
    if (lvl() === 'easy' && cards.length && G.phase !== 'symbool') { // Makkelijk: speelt een willekeurige kaart die mag (wint wel als het kan)
      var wc = p.hand.length === 1 && cards.find(isWin); var rc = wc || cards[Math.floor(Math.random() * cards.length)];
      if (G.phase === 'heat' && Math.random() < 0.35) return luckyHand(pi, Math.floor(Math.random() * 7));
      return play(pi, rc.id, botChoice(pi, rc, G.phase === 'heat' ? 'heat' : undefined));
    }
    if (G.phase === 'symbool') { if (cards.length) return playSym(pi, cards[0]); return cannot(pi); }
    if (G.phase === 'normal' && !G.heat && lvl() !== 'easy' && p.hand.length <= 3 && p.hand.length >= 2) { // False Finish (Ricky 14-12): houd één Defense Heat (A of Joker) achter de hand
      var defH = p.hand.filter(function (c) { return c.r === 'A' || c.r === 'JK'; });
      if (defH.length === 1) { var rest0 = cards.filter(function (c) { return c !== defH[0]; }); if (rest0.length) cards = rest0; }
    }
    if (G.phase === 'normal' && !G.heat && !G.lock && lvl() !== 'easy' && p.hand.length === 2) { // Sniper Setup Play (Ricky 14-12): Sniper op de speler vóór je — de rotatie verandert niet, dus jij komt daarna terug met je laatste normale kaart
      var snp = cards.find(function (c) { return isSp(c) && c.k === 'sniper'; }), lastN = p.hand.find(function (c) { return c !== snp && isNormal(c); }), bef = nextIdx(pi, 1, -G.dir);
      if (snp && lastN && bef !== pi && !invis(bef) && !isOut(bef) && !(G.opts.teamMode && teamOf(bef) === teamOf(pi)) && Math.random() < (lvl() === 'legend' ? 0.9 : 0.5)) { say('🎯 ' + p.name + ' zet een Sniper Setup Play op ' + P(bef).name + '.'); return play(pi, snp.id, Object.assign(botChoice(pi, snp), { how: 'func', target: bef })); }
    }
    if (capWait(pi)) return true; // Team Mode-tactiek: lang en veel punten
    var fzp = fszPlan(pi, cards); if (fzp) return play(pi, fzp[0].id, Object.assign(botChoice(pi, fzp[0]), fzp[1]));
    var m8 = cards.find(function (c) { return isSp(c) && c.k === 'max8'; });
    if (m8 && G.phase === 'normal' && !G.heat && lvl() !== 'easy') { var d1 = nextIdx(pi), d2 = nextIdx(pi, 2); if (P(d1).hand.length <= 2 && P(d2).hand.length <= 2 && d2 !== pi) return play(pi, m8.id, botChoice(pi, m8)); } // Max 8: twee gevaarlijke spelers na elkaar
    if ((G.phase === 'normal' || G.phase === 'combo') && !G.heat) { // Deck Engineering: zie de winnende ketting en speel hem af (♥K → ♥7 → ♥3)
      var wch = G.phase === 'combo' ? (function () { var h0 = p.hand; if (h0.some(isSp)) return null; var hold = G.free; var r0 = null; (function dfs(path, left) { if (r0) return; if (!left.length) { if (path.length && isNormal(path[path.length - 1])) r0 = path.slice(); return; } left.forEach(function (c, ix) { var prev = path[path.length - 1]; if (!prev) { if (!legal(pi, c)) return; if (left.length > 1 && !(c.r === '7' || c.r === 'K')) return; } else { if (!(prev.r === '7' || prev.r === 'K') || !chainFits(prev, c)) return; if (left.length > 1 && !(c.r === '7' || c.r === 'K')) return; } var l2 = left.slice(); l2.splice(ix, 1); path.push(c); dfs(path, l2); path.pop(); }); })([], h0.slice()); return r0; })() : winChain(pi);
      if (wch && wch.length && lvl() !== 'easy' && cards.indexOf(wch[0]) >= 0) { if (G.phase === 'normal' && wch.length >= 3) say('🔗 ' + p.name + ' ziet een win-combo…'); return play(pi, wch[0].id, botChoice(pi, wch[0])); }
      if (G.phase === 'normal' && p.hand.length === 2 && lvl() !== 'easy') { // Skill #6 False Finish: bewaar je normale kaart voor het laatst
        var nrm = p.hand.filter(isNormal), fnc = cards.filter(function (c) { return !isNormal(c) && !isSp(c) && !isHeatBasic(c); });
        if (nrm.length === 1 && fnc.length && fnc[0] !== nrm[0] && chainFits(fnc[0], nrm[0]) && (fnc[0].r === '7' || fnc[0].r === 'K')) return play(pi, fnc[0].id, botChoice(pi, fnc[0]));
      }
    }
    if (G.phase === 'normal' && !G.heat && !G.lock && p.hand.length > 2 && !noHeatRules()) { // Heataskill #3 Save The Table Law: iemand op 1 kaart? Niet wachten — ingrijpen
      // Save The Table Intelligence (Ricky 14-12): weet wanneer je de tafel redt — en wanneer niet
      var foe = function (i) { return i !== pi && !isOut(i) && !(G.opts.teamMode && teamOf(i) === teamOf(pi)); };
      var ovd = p.hand.length >= 50 && lvl() !== 'easy'; // Heat Overdrive (Ricky 14-12): met 50+ kaarten ben jij de Save the Table-speler — let op iedereen met 1–3 kaarten
      var thrs = G.players.map(function (q, i) { return i; }).filter(function (i) { return foe(i) && P(i).hand.length >= 1 && P(i).hand.length <= (ovd ? 3 : 1); });
      var allLow = G.players.every(function (q, i) { return isOut(i) || q.hand.length <= 3; });
      var defI = nextIdx(pi), ownOne = G.opts.teamMode && teamOf(defI) === teamOf(pi) && P(defI).hand.length === 1;
      var skipSave = lvl() !== 'easy' && ((allLow && p.hand.length <= 3) || ownOne); // C: iedereen weinig (ook jij) → speel voor je eigen winst · A: je eigen speler (teamgenoot) is de verdediger
      if (thrs.length && !skipSave && (ovd || Math.random() < (lvl() === 'legend' ? 0.95 : 0.6))) {
        var shifts = legalCards(pi).filter(function (c) { return isSp(c) && ['jshift', 'shift2', 's10shift', 'magneet'].indexOf(c.k) >= 0 && funcOk(c, pi); });
        var onlyDef = thrs.length === 1 && thrs[0] === defI; // B: alleen je verdediger heeft 1 kaart → gewone Heat op hem
        if (!onlyDef && shifts.length && lvl() !== 'easy') { var tS = pickT(pi, true); return play(pi, shifts[0].id, Object.assign(botChoice(pi, shifts[0]), { how: 'func', target: tS })); } // meerdere bedreigingen: begin bij de verste
        var lc0 = legalCards(pi), hb = lc0.filter(isHeatBasic)[0] || lc0.filter(function (c) { return isSp(c) && c.k !== 'op' && offerOpts(c).indexOf('JK') >= 0; })[0];
        if (hb && (onlyDef || thrs.indexOf(defI) >= 0 || lvl() === 'easy' || Math.random() < 0.5)) return play(pi, hb.id, isSp(hb) ? Object.assign(botChoice(pi, hb), { how: 'JK' }) : botChoice(pi, hb));
      }
    }
    if (G.opts.teamMode && G.capt && lvl() !== 'easy' && G.phase === 'normal' && !G.heat) { // Slip Assist #2: Shine zetten voor een teamgenoot met Blitz op 1 kaart (niet naast elkaar!)
      var tmB = G.players.findIndex(function (q, i) { return i !== pi && !isOut(i) && teamOf(i) === teamOf(pi) && q.hand.length === 1 && hasAb(i, 'blitz') && nextIdx(i) !== pi && nextIdx(pi) !== i; });
      var shc = tmB >= 0 && p.hand.length >= 2 && cards.find(function (c) { return isSp(c) && c.k === 'shine'; });
      if (shc && Math.random() < 0.85) { say('🔐 ' + P(tmB).name + ' geeft een teamcode aan ' + p.name + '…'); return play(pi, shc.id, botChoice(pi, shc)); }
    }
    if (G.opts.teamMode && G.capt && lvl() !== 'easy' && (G.phase === 'normal' || G.phase === 'heat') && !G.lock) { // Slip Assist-tactiek: teamgenoot geeft via een code aan dat hij met Stop Heat kan winnen
      var tmA = G.players.findIndex(function (q, i) { return i !== pi && !isOut(i) && teamOf(i) === teamOf(pi) && q.hand.length === 2 && q.hand.some(function (c) { return isSp(c) && c.k === 'stopheat'; }); });
      var js = tmA >= 0 && cards.find(function (c) { return isSp(c) && ['jshift', 'shift2', 's10shift'].indexOf(c.k) >= 0 && legal(pi, c); });
      if (js && Math.random() < 0.85) { say('🔐 ' + P(tmA).name + ' geeft een teamcode aan ' + p.name + '…'); return play(pi, js.id, Object.assign(botChoice(pi, js, G.phase), { how: 'func', target: tmA })); }
    }
    if (hasAb(pi, 'explosion') && canExplode(pi) && lvl() !== 'easy') { // bot-Explosion: in de Heat of als iemand dichtbij winnen is
      var xc = explosionCards(pi), low = G.players.some(function (q, i) { return i !== pi && !isOut(i) && q.hand.length <= 3; });
      if (xc.length >= 2 && (G.phase === 'heat' ? G.heat >= 5 || low : low) && Math.random() < (lvl() === 'legend' ? 0.9 : 0.6)) {
        var tp = xc.find(function (c) { return isSp(c) && (c.k === 'jshift' || c.k === 's10shift'); }) || xc.find(function (c) { return c.r === 'JK'; }) || xc[0];
        var xa = Object.assign(botChoice(pi, tp, 'heat'), isSp(tp) ? { how: 'func' } : {});
        if (isSp(tp) && (tp.k === 'jshift' || tp.k === 's10shift')) { var wk = -1; G.players.forEach(function (q, i) { if (i !== pi && !isOut(i) && (wk < 0 || q.hand.length < P(wk).hand.length)) wk = i; }); if (wk >= 0) xa.target = wk; } // richten op wie de minste kaarten heeft: die kan het minst verdedigen
        return explosion(pi, tp.id, xa);
      }
    }
    if (G.phase === 'heat') {
      if (G.lh) return play(pi, G.lh.id, botChoice(pi, G.lh, 'heat'));
      var nx1 = nextIdx(pi), oneDanger = lvl() !== 'easy' && P(nx1).hand.length === 1 && !isOut(nx1) && !(G.opts.teamMode && teamOf(nx1) === teamOf(pi)); // Cancel Trap (Ricky 14-12): normale Cancel nooit als de speler na jou 1 kaart heeft
      var pref = function (c) { if (oneDanger && isSp(c) && c.k === 'cancel') return -1; if (isHeatBasic(c)) return 10 - heatValue(c); if (c.r === 'A') return 6; if (isSp(c)) return { stopheat: G.heat >= 8 ? 20 : 2, stopheatx: G.heat >= 8 ? 19 : 2, jverz: 12, jshield: 11, jshift: 9, jas: 9, sniper: 8, abyss: 7, cancel: G.heat >= 10 ? 15 : 1, dief: G.heat >= 6 ? 14 : 3, cloon: 7, god: G.heat >= 12 ? 16 : 0, devil: G.heat >= 12 ? 14 : 0, op: G.heat >= 15 ? 13 : -1, j8as: 10, j10: 9, overheat: 10, joker20: 9, resetheat: G.heat >= 8 ? 19 : 3, cancelp: G.heat >= 10 ? 16 : 2, diefp: 14, s10shift: 9, s10verz: 13, s10shield: 12, s10as: 10, s10sniper: 9, magneet: 8, weerkaats: 12, angel: G.heat >= 12 ? 15 : 0, demon: G.heat >= 12 ? 14 : 0 }[c.k] || 0; return 0; };
      cards.sort(function (x, y) { return pref(y) - pref(x); });
      if (tac(pi, 'cheapHeat') && cards.length && G.heat <= 4 && p.hand.length >= 3 && isSp(cards[0]) && ['stopheat', 'stopheatx', 'cancel', 'cancelp', 'god', 'devil', 'diefp', 'op', 'jverz', 'jshield'].indexOf(cards[0].k) >= 0 && !cards.some(function (c) { return isHeatBasic(c) || c.r === 'A'; })) return luckyHand(pi, Math.floor(Math.random() * 7)); // kleine Heat: pak hem liever dan een topkaart te verspillen
      if (cards.length && pref(cards[0]) >= 0 && (pref(cards[0]) > 0 || !hasAb(pi, 'lucky') || (abCard(pi, 'lucky').ch != null && abCard(pi, 'lucky').ch <= 0))) return play(pi, cards[0].id, botChoice(pi, cards[0], 'heat'));
      if (botAbSac(pi)) return true;
      if (canSkip(pi) && G.heat >= 6) return skipTurn(pi);
      return luckyHand(pi, Math.floor(Math.random() * 7));
    }
    if (G.phase === 'combo') {
      var combo = cards.filter(function (c) { return c.r === '7' || c.r === 'K'; });
      if (p.hand.length === 1 && cards.length && isWin(cards[0])) return play(pi, cards[0].id, botChoice(pi, cards[0]));
      if (combo.length && p.hand.length > 1) return play(pi, combo[0].id);
      var fin = cards.filter(isNormal);
      if (lvl() !== 'easy' && fin.length) { var finOk = fin.filter(function (c) { return !deadAfter(pi, c); }); if (finOk.length) fin = finOk; else if (graafOk() && !(G.sc === pi && G.scPlays >= 1)) { drawExtra(pi, Math.floor(Math.random() * 7)); G.seq++; var sD = G.seq; return hooks.later(function () { botAct(sD); }, G.opts.speed * 0.6); } else if (p.hand.length === 2) return cannot(pi); } // Dead End Awareness in de combo
      if (fin.length) return play(pi, fin[0].id);
      if (G.graaf < 2 && graafOk() && !(G.sc === pi && G.scPlays >= 1) && Math.random() < 0.6) { drawExtra(pi, Math.floor(Math.random() * 7)); G.seq++; var s2 = G.seq; return hooks.later(function () { botAct(s2); }, G.opts.speed * 0.6); }
      if (cards.length) return play(pi, cards[0].id, botChoice(pi, cards[0]));
      return cannot(pi);
    }
    if (G.phase === 'afterDraw') { if (cards.length && lvl() !== 'easy') { cards.sort(function (x, y) { return score(pi, y) - score(pi, x); }); if (score(pi, cards[0]) <= -10) return cannot(pi); } if (cards.length) return play(pi, cards[0].id, botChoice(pi, cards[0])); return cannot(pi); }
    if (cards.length) {
      cards.sort(function (x, y) { return score(pi, y) - score(pi, x); });
      // 🧪 Ontdekken (Ricky 15-12): Heatabix is diep — bots proberen soms bewust een andere zet om nieuwe skills te vinden (nooit als iemand bijna wint)
      if (lvl() !== 'easy' && cards.length >= 2 && !(G.opts.noExplore) && !G.players.some(function (q, i) { return foeOf(pi, i) && q.hand.length <= 2; }) && Math.random() < (lvl() === 'legend' ? 0.05 : 0.08)) {
        var alt = cards.slice(1, 4).filter(function (x) { return score(pi, x) > -10 && !(isSp(x) && ['op', 'god', 'angel', 'devil', 'demon', 'human'].indexOf(x.k) >= 0); });
        if (alt.length) { var ex = alt[Math.floor(Math.random() * alt.length)]; G.explN = (G.explN || 0) + 1; say('🧪 ' + P(pi).name + ' test een nieuwe zet: ' + name(ex) + ' in plaats van ' + name(cards[0]) + '.'); rtAdd(pi, 'explore'); return play(pi, ex.id, botChoice(pi, ex)); }
      }
      if (score(pi, cards[0]) > -10) return play(pi, cards[0].id, botChoice(pi, cards[0]));
    }
    if (lhUsed(pi)) return cannot(pi); // al Lucky Hand gepakt deze beurt: geen Extra Card meer
    var ed = (G.eye && G.eye[pi]) || 0, et = eyeTop(pi);
    drawExtra(pi, et && legal(pi, et) ? ed : Math.floor(Math.random() * 7));
    G.seq++; var s3 = G.seq;
    hooks.later(function () { botAct(s3); }, G.opts.speed * 0.6);
  }

  function playHuman(pi, cardId, ans) {
    if (G && G.opts.blitz && pi !== G.cur && G.winner == null && !G.react && !G.jump && G.phase === 'normal' && G.heat === 0) { // Blitz Mode: geen beurten — wie kan spelen, speelt
      var bc = P(pi).hand.find(function (x) { return x.id === cardId; });
      if (bc && legal(pi, bc)) { say('⚡ ' + P(pi).name + ' is sneller en speelt direct!'); G.cur = pi; G.free = false; G.seq++; G.startHand = P(pi).hand.length; G.drew = false; }
    }
    if (G.phase === 'symbool' && pi === G.cur) { var c = P(pi).hand.find(function (x) { return x.id === cardId; }); if (c && legal(pi, c)) { if (P(pi).hand.length === 1 && !P(pi).knocked) { give(pi, 2, 'laatste kaart gespeeld zonder te kloppen'); G.free = true; return passTurn(1); } return playSym(pi, c); } return false; }
    var lc = G && G.opts.learn && !P(pi).bot ? P(pi).hand.find(function (x) { return x.id === cardId; }) : null, lsit = lc ? lSit(pi) : null;
    var pr = play(pi, cardId, ans); if (pr && lc) learnRec(lsit, lc, ans); return pr;
  }

  return {
    styleOf: function (i) { return G ? styleOf(i) : null; }, SPEC: SPEC,
    // ⚔ Ability Sacrifice (v106, Ricky 01-01): een geactiveerde Ability mag je altijd opofferen als Joker of Ace (als dat op dat moment mag)
    abSacOpts: function (pi) { return abSacOpts(pi); },
    abSac: function (pi, abid, how) { return abSac(pi, abid, how); },
    talk: talk, TALK: TALK, casDouble: casDouble, casDblOk: casDblOk,
    abText: AB_TXT, rename: function (i, n) { if (!G || !G.players[i]) return false; n = String(n || '').trim().slice(0, 14); if (!n) return false; var old = G.players[i].name; G.players[i].name = n; if (G.opts.names) G.opts.names[i] = n; say(old + ' heet nu ' + n + '.'); hooks.render(); return true; },
    setEye: function (pi, d) { if (!G || d < 0 || d > 6) return false; G.eye = G.eye || {}; G.eye[pi] = +d; hooks.render(); return true; }, eyeTop: function (pi) { return G ? eyeTop(pi) : null; },
    load: function (s) { G = s; },
    resume: function (s) { // hervat een bewaard potje: open momenten afronden en de bots weer laten spelen
      G = s; if (!G || G.winner != null) return false;
      G.t0 = Date.now() - (G.playedMs || 0);
      if (G.react) { var e = G.react.eff; G.react = null; return resolve(e); }
      if (G.jump) { var st = G.jump.steps || 1; G.jump = null; return passTurn(st); }
      if (G.bingo) { if (!G.bingo.start && !G.bingo.open && !G.bingo.call) bingoTurn(); hooks.render(); return true; }
      if (G.bix) { bixTurn(); hooks.render(); return true; }
      G.seq++; var p = P(G.cur);
      if (p && p.bot) hooks.later(botAct.bind(null, G.seq), G.opts.speed);
      hooks.render(); return true;
    }, teamOf: function (i) { return teamOf(i); }, TEAMICON: TEAMICON, TEAMCOL: TEAMCOL, onlineTimeout: onlineTimeout, speedTimeout: speedTimeout, rotReact: rotReact, vote: vote, supporters: supporters, timeUp: timeUp, cardPrio: cardPrio, explosion: explosion, canExplode: canExplode, explosionCards: explosionCards, bingoPick: bingoPick, bingoPlay: bingoPlay, bingoCall: bingoCall, bCat: bCat, BCAT: BCAT, exposeGuess: exposeGuess, knownOf: knownOf, heatExpose: heatExpose, startChoice: startChoice, surrender: surrender, showCards: showCards, shownOf: shownOf, poortTake: function (pi, id) { return poortTake(pi, id); }, newGame: newGame, play: playHuman, drawExtra: drawExtra, cannot: cannot, knock: knock, chooseSuit: chooseSuit, doJump: doJump, doReact: doReact,
    cloneQs: function (ri) { if (!G || !G.react || !G.react.eff) return []; var e = G.react.eff; if (!isSp(e.c) || e.exo || e.abil) return []; try { return specQuestions(ri, { r: 'SP', k: e.c.k, id: e.c.id }, e.was === 'heat').filter(function (q) { return q.k !== 'how'; }); } catch (x) { return []; } },
    FLAME_N: FLAME_N, legal: legal, legalCards: legalCards, questions: questions, name: name, isWin: isWin, SUITS: SUITS, SPEC: SPEC, fase: fase, ONE: ONE,
    exodia: exodia, canExodia: canExodia, awakeAnswer: awakeAnswer, setAwake: function (i, c) { if (G) { G.awakeGuess = G.awakeGuess || {}; G.awakeGuess[i] = c; } },
    m10Draw: m10Draw, moonJump: moonJump, dsSlam: dsSlam, moonCards: moonCards, blitz: blitz, blitzCards: blitzCards, skipTurn: skipTurn, canSkip: canSkip, shineOut: shineOut, abCard: abCard, freezeOut: freezeOut, canFreeze: canFreeze, memLearnWin: memLearnWin, hpPlus: hpPlusDo, heatLv: heatLv, setNoJump: setNoJump, rtNew: rtNew, rtStep: rtStep, canDivine: canDivine, winChain: winChain, canStopX: canStopX, stopHeatX: stopHeatX, _botAct: botAct, abCancelOpts: abCancelOpts, abCancel: abCancel, botChoice: botChoice, crevGo: crevGo, crevLate: crevLate, freeChain: freeChain, divine: divine, DIV: DIV, reverseTurn: reverseTurn, canReverse: canReverse,
    hackName: function () { return G && G.hack ? hackName() : ''; }, ladder: ladder, ladderCards: ladderCards, hasAb: hasAb, invis: invis, HACK: HACK, activateOut: activateOut, funcOk: funcOk, hackHits: hackHits,
    czLevel: czLevel, czName: czName, CZ_REC: CZ_REC, teamSignal: teamSignal, sigText: sigText, TSIG_TG: TSIG_TG, teamReveal: teamReveal, teamSwap: teamSwap, teamSwapReady: teamSwapReady, TSWAP_MAX: TSWAP_MAX, TSIG: TSIG, TSIG_T: TSIG_T, bixDraw: bixDraw, bixTake: bixTake, bixDiscard: bixDiscard, bixHalf: bixHalf, bixBest: bixBest, bixKey: bixKey, bixKeyName: bixKeyName, BIXP: BIXP,
    lhUsed: function (pi) { return lhUsed(pi); }, canShieldEscape: function (pi) { return canShieldEscape(pi); }, shieldEscape: shieldEscape, invisAnswer: invisAnswer, netPick: netPick, netCards: function (pi) { return netCards(pi); }, placementFail: placementFail, guess25: guess25,
    state: function () { return G; }, hooks: hooks
  };
})();
if (typeof module !== 'undefined') module.exports = HX;
