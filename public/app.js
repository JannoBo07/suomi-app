/* Finnisch für Johanna – Lernlogik.
   Fortschritt liegt im Browser (localStorage, gespiegelt in IndexedDB). Inhalte stehen in data.js. */
(function () {
'use strict';
const UNITS = window.UNITS, PRON = window.PRON, PAIRS = window.PAIRS;
const $ = (s, r) => (r || document).querySelector(s);

/* ---------- Helfer ---------- */
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else if (k === 'hidden' || k === 'disabled') e[k] = true;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return e;
}
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg'), u = document.createElementNS(ns, 'use');
  s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true');
  u.setAttribute('href', '#i-' + name); s.append(u);
  return s;
}
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
const dateOf = n => { const d = new Date(n * 864e5); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const pct = (a, b) => (b > 0 ? Math.max(0, Math.min(100, Math.round(100 * a / b))) : 0) + '%';
const FI_DAYS = ['Sunnuntai', 'Maanantai', 'Tiistai', 'Keskiviikko', 'Torstai', 'Perjantai', 'Lauantai'];
const FI_SHORT = ['su', 'ma', 'ti', 'ke', 'to', 'pe', 'la'];

/* ---------- Inhalte indexieren ---------- */
const ITEM = {}, WORDS = [], SENTS = [];
UNITS.forEach((u, ui) => {
  u.w.forEach(([fi, de]) => { const it = { id: 'w|' + fi, k: 'w', fi, de, u: ui }; ITEM[it.id] = it; WORDS.push(it); });
  u.s.forEach(([fi, de]) => { const it = { id: 's|' + fi, k: 's', fi, de, u: ui }; if (!ITEM[it.id]) { ITEM[it.id] = it; SENTS.push(it); } });
});
/* Johannas Dialogsätze können ins Fehler-Training wandern, zählen aber nicht als Tagesziel */
UNITS.forEach((u, ui) => u.d.l.forEach(([who, fi, de]) => {
  const id = 's|' + fi;
  if (who === 'j' && !ITEM[id]) ITEM[id] = { id, k: 's', fi, de, u: ui, x: true };
}));

/* ---------- Zustand und Speicher ---------- */
const KEY = 'suomi-johanna-v1';
const INT = [0, 1, 2, 4, 7, 14, 30];          // Tage bis zur nächsten Wiederholung je Stufe
const fresh = () => ({ v: 1, goal: 10, slow: false, items: {}, days: {}, checks: [], start: null, lastCheck: null, dlg: {}, st: {}, pron: 0, noMic: false, ts: 0 });
let S = fresh();
let idb = null;

function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) { /* ohne Speicher weiter */ }
}
function save() {
  S.ts = Date.now();
  const raw = JSON.stringify(S);
  try { localStorage.setItem(KEY, raw); } catch (e) { /* voll oder gesperrt */ }
  idbPut(raw);
}
function idbOpen() {
  return new Promise(res => {
    try {
      const r = indexedDB.open('suomi-johanna', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result);
      r.onerror = r.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
}
function idbPut(raw) { if (!idb) return; try { idb.transaction('kv', 'readwrite').objectStore('kv').put(raw, 'state'); } catch (e) { /* egal */ } }
function idbGet() {
  return new Promise(res => {
    if (!idb) return res(null);
    try { const q = idb.transaction('kv').objectStore('kv').get('state'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }
    catch (e) { res(null); }
  });
}
const day = () => S.days[today()] || (S.days[today()] = { w: 0, s: 0, r: 0 });
const dayGet = n => S.days[n] || { w: 0, s: 0, r: 0 };
const known = k => Object.keys(S.items).filter(id => ITEM[id] && (!k || ITEM[id].k === k)).length;
const dueItems = () => Object.keys(S.items).filter(id => ITEM[id] && S.items[id].d <= today()).map(id => ITEM[id]);
const weakItems = () => Object.keys(S.items).filter(id => ITEM[id] && S.items[id].f > 0).sort((a, b) => S.items[b].f - S.items[a].f).map(id => ITEM[id]);
const unlearned = list => list.filter(it => !S.items[it.id]);

function streak() {
  const act = n => { const D = S.days[n]; return D && (D.w + D.s + D.r) > 0; };
  let n = 0, d = today();
  if (!act(d)) d--;
  while (act(d)) { n++; d--; }
  return n;
}
function learn(it) {
  if (S.items[it.id]) return;
  S.items[it.id] = { b: 1, d: today() + 1, e: 0, f: 0, n: 0 };
  if (S.start == null) S.start = today();
  if (!it.x) { if (it.k === 'w') day().w++; else day().s++; }
  save();
}
/* res: 2 gewusst, 1 fast, 0 falsch. Falsches rutscht auf Stufe 1 und sammelt Fehlerpunkte (f). */
function grade(it, res, ex) {
  ex = ex || {};
  const r = S.items[it.id] || (S.items[it.id] = { b: 1, d: today() + 1, e: 0, f: 0, n: 0 });
  r.n++;
  if (res === 0) { r.b = 1; r.d = today() + 1; r.e++; r.f = Math.min(r.f + 2, 6); }
  else if (res === 1) { r.f = Math.min(r.f + 1, 6); if (!ex.fresh && !ex.retry) r.d = today() + 1; }
  else if (!ex.fresh && !ex.retry) { r.b = Math.min(r.b + 1, 6); r.d = today() + INT[r.b]; r.f = Math.max(r.f - 1, 0); }
  if (S.start == null) S.start = today();
  day().r++;
  save();
}
function checkState() {
  const base = S.lastCheck != null ? S.lastCheck : S.start;
  if (base == null) return { due: false, inDays: null };
  const inDays = base + 3 - today();
  return { due: inDays <= 0 && known('w') >= 8, inDays: Math.max(inDays, 0) };
}

/* ---------- Vorlesen (Sprachausgabe des Geräts) ---------- */
const TTS = (function () {
  const syn = window.speechSynthesis;
  let voice = null, voices = [], tok = 0, keep = [], listeners = [];
  function pick() {
    try { voices = syn.getVoices() || []; } catch (e) { voices = []; }
    const fi = voices.filter(v => /^fi([-_]|$)/i.test(v.lang || ''));
    const score = v => (/premium/i.test(v.name) ? 4 : 0) + (/enhanced|erweitert/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
    fi.sort((a, b) => score(b) - score(a));
    voice = fi[0] || null;
    listeners.forEach(f => f());
  }
  if (syn) {
    pick();
    try { syn.addEventListener('voiceschanged', pick); } catch (e) { syn.onvoiceschanged = pick; }
    setTimeout(pick, 700); setTimeout(pick, 2500);
  }
  function mk(text, o) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fi-FI';
    if (voice) u.voice = voice;
    u.rate = o.slow ? 0.6 : (S.slow ? 0.75 : 0.92);
    if (o.pitch) u.pitch = o.pitch;
    return u;
  }
  const est = (text, rate) => Math.max(1600, text.length * 110 / rate + 1400);
  function stop() { tok++; keep = []; try { if (syn && (syn.speaking || syn.pending)) syn.cancel(); } catch (e) { /* egal */ } }
  /* Muss direkt aus einem Klick heraus aufgerufen werden, sonst bleibt das iPhone stumm. */
  function say(text, o) {
    o = o || {};
    if (!syn) { o.onend && o.onend(); return; }
    stop();
    const my = tok, u = mk(text, o);
    let done = false;
    const fin = () => { if (done || my !== tok) return; done = true; o.onend && o.onend(); };
    u.onend = fin; u.onerror = fin; keep = [u];
    try { syn.speak(u); } catch (e) { fin(); }
    setTimeout(fin, est(text, u.rate));
  }
  /* Mehrere Zeilen: alle sofort in die Warteschlange, damit der eine Klick für alles reicht. */
  function seq(lines, o) {
    o = o || {};
    if (!syn) { o.onend && o.onend(); return; }
    stop();
    const my = tok;
    let done = false, total = 0;
    const fin = () => { if (done || my !== tok) return; done = true; o.onend && o.onend(); };
    lines.forEach((l, i) => {
      const u = mk(l.text, { slow: o.slow, pitch: l.pitch });
      total += est(l.text, u.rate);
      u.onstart = () => { if (my === tok) o.online && o.online(i); };
      u.onend = () => { if (i === lines.length - 1) fin(); };
      u.onerror = u.onend;
      keep.push(u);
      try { syn.speak(u); } catch (e) { /* egal */ }
    });
    setTimeout(fin, total);
  }
  return {
    say, seq, stop,
    onChange: f => listeners.push(f),
    status: () => !syn ? 'none' : voice ? 'ok' : voices.length ? 'novoice' : 'unknown',
    voiceName: () => voice ? voice.name : ''
  };
})();

/* ---------- Mikrofon: nur wenn die Seite direkt im Browser läuft, nicht eingebettet ---------- */
const SR = (function () { try { return window.self === window.top && (window.SpeechRecognition || window.webkitSpeechRecognition) || null; } catch (e) { return null; } })();
let micNow = null;
function stopMic() { try { micNow && micNow.abort(); } catch (e) { /* egal */ } micNow = null; }
function norm(t) { return t.toLowerCase().replace(/[^a-zäöåA-ZÄÖÅ0-9 ]/g, '').replace(/\s+/g, ' ').trim(); }
function similar(a, b) {
  a = norm(a); b = norm(b);
  if (!a.length || !b.length) return 0;
  const m = []; for (let i = 0; i <= a.length; i++) m[i] = [i];
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - m[a.length][b.length] / Math.max(a.length, b.length);
}
function micBtn(expected, out, after) {
  if (!SR || S.noMic) return null;
  const b = h('button', { class: 'btn ghost', text: 'Mikro' });
  b.addEventListener('click', () => {
    stopMic(); TTS.stop();
    let got = false;
    const end = msg => { if (got) return; got = true; b.disabled = false; b.textContent = 'Mikro'; out.hidden = false; out.textContent = msg; after && after(); };
    try {
      const r = micNow = new SR();
      r.lang = 'fi-FI'; r.interimResults = false; r.maxAlternatives = 3;
      r.onresult = e => {
        const alts = []; for (let i = 0; i < e.results[0].length; i++) alts.push(e.results[0][i].transcript);
        const best = alts.map(a => [similar(a, expected), a]).sort((x, y) => y[0] - x[0])[0];
        end('Verstanden: „' + best[1] + '“ · ' + Math.round(best[0] * 100) + ' % Treffer');
      };
      r.onerror = e => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { S.noMic = true; save(); b.hidden = true; end('Das Mikro ist hier nicht erlaubt. Bewerte dich einfach selbst.'); }
        else end('Nichts verstanden. Versuch es noch einmal oder löse auf.');
      };
      r.onend = () => { if (!got) { got = true; b.disabled = false; b.textContent = 'Mikro'; } };
      b.disabled = true; b.textContent = 'Ich höre zu …';
      r.start();
    } catch (e) { S.noMic = true; b.hidden = true; }
  });
  return b;
}

/* ---------- Vollbild-Ebene für Lernrunde, Dialog, Geschichte ---------- */
const ov = $('#run'), ovBody = $('#runBody'), ovFoot = $('#runFoot');
let R = null;                                  // laufende Lernrunde
function openOv(title) { $('#runTitle').textContent = title; ov.hidden = false; setBar(0); }
function closeOv() { TTS.stop(); stopMic(); R = null; ov.hidden = true; renderAll(); }
function setBar(p) { $('#runBar').style.width = Math.round(Math.max(0, Math.min(1, p)) * 100) + '%'; }
function body(...kids) { ovBody.replaceChildren(...kids.flat(Infinity).filter(Boolean)); ovBody.scrollTop = 0; }
function foot(...kids) { ovFoot.replaceChildren(...kids.flat(Infinity).filter(Boolean)); }
$('#runClose').addEventListener('click', closeOv);

const eyebrow = t => h('p', { class: 'eyebrow', text: t });
const nextBtn = (fn, t) => h('button', { class: 'btn', text: t || 'Weiter', onclick: fn });
function audioRow(text, o) {
  return h('div', { class: 'audio' },
    h('button', { class: 'play', 'aria-label': 'Anhören', onclick: () => TTS.say(text, o) }, icon('speaker')),
    h('button', { class: 'pill', text: 'Langsam', onclick: () => TTS.say(text, Object.assign({}, o, { slow: true })) }));
}
function mask(fi) {
  const w = fi.split(/\s+/);
  if (w.length > 1) return 'Fängt an mit „' + w[0] + ' …“ · ' + w.length + ' Wörter';
  return 'Fängt an mit „' + fi.slice(0, Math.max(1, Math.min(2, fi.length - 2))) + '…“ · ' + fi.length + ' Buchstaben';
}
const PROPER = /^(Johanna|Aino|Suom|Saksa|Helsin)/;
function tokens(fi) {
  const t = fi.replace(/[.,!?:;„“”"]/g, '').split(/\s+/).filter(Boolean);
  if (t.length && !PROPER.test(t[0])) t[0] = t[0].charAt(0).toLowerCase() + t[0].slice(1);
  return t;
}
function options(it) {
  const all = (it.k === 'w' ? WORDS : SENTS).filter(o => o.id !== it.id && o.de !== it.de);
  const near = shuffle(all.filter(o => o.u === it.u));
  const far = shuffle(all.filter(o => o.u !== it.u && S.items[o.id]));
  const picks = [];
  for (const o of near.slice(0, 2).concat(far.slice(0, 1), near.slice(2), far.slice(1), shuffle(all))) {
    if (picks.length >= 3) break;
    if (!picks.some(p => p.de === o.de)) picks.push(o);
  }
  return shuffle(picks.concat([it]));
}

/* ---------- Lernrunde ---------- */
function exFor(it) {
  const n = S.items[it.id] ? S.items[it.id].n : 0;
  if (it.k === 'w') return { t: n % 2 ? 'S' : 'L', it };
  const long = tokens(it.fi).length >= 3;
  return { t: n % 3 === 0 ? 'L' : (n % 3 === 1 && long ? 'T' : 'S'), it };
}
function nextSentences(n, newW) {
  let maxU = 0;
  WORDS.forEach(it => { if (S.items[it.id] || newW.indexOf(it) >= 0) maxU = Math.max(maxU, it.u); });
  const open = unlearned(SENTS);
  return open.filter(it => it.u <= maxU).concat(open.filter(it => it.u > maxU)).slice(0, n);
}
function buildDaily(extra) {
  const q = [], D = dayGet(today());
  dueItems().sort((a, b) => (S.items[b.id].f - S.items[a.id].f) || (S.items[a.id].d - S.items[b.id].d)).slice(0, 24).forEach(it => q.push(exFor(it)));
  const newW = unlearned(WORDS).slice(0, Math.max(0, S.goal - D.w) + (extra || 0));
  for (let i = 0; i < newW.length; i += 5) {
    const batch = newW.slice(i, i + 5);
    batch.forEach(it => q.push({ t: 'intro', it }));
    shuffle(batch).forEach(it => q.push({ t: 'L', it, fresh: true }));
    shuffle(batch).forEach(it => q.push({ t: 'S', it, fresh: true }));
  }
  const newS = nextSentences(Math.max(0, 3 - D.s), newW);
  newS.forEach(it => q.push({ t: 'intro', it }));
  shuffle(newS).forEach(it => q.push({ t: 'L', it, fresh: true }));
  shuffle(newS).forEach(it => q.push({ t: tokens(it.fi).length >= 3 ? 'T' : 'S', it, fresh: true }));
  return q;
}
function buildFree() { return shuffle(Object.keys(S.items).filter(id => ITEM[id]).map(id => ITEM[id])).slice(0, 12).map(exFor); }
function buildWeak() {
  const w = weakItems().slice(0, 10);
  return w.map(it => ({ t: 'L', it })).concat(shuffle(w).map(it => ({ t: it.k === 's' && tokens(it.fi).length >= 3 ? 'T' : 'S', it })));
}
function buildCheck() {
  const lw = shuffle(WORDS.filter(it => S.items[it.id])), ls = shuffle(SENTS.filter(it => S.items[it.id]));
  const q = [];
  lw.slice(0, 6).forEach(it => q.push({ t: 'L', it }));
  lw.slice(6, 10).forEach(it => q.push({ t: 'S', it }));
  ls.slice(0, 2).forEach(it => q.push({ t: 'L', it }));
  return shuffle(q);
}
function startRun(q, mode, title) {
  if (!q.length) return;
  R = { q, i: 0, mode, ok: 0, total: 0 };
  openOv(title);
  step();
}
function step() {
  if (!R) return;
  if (R.i >= R.q.length) return finish();
  setBar(R.i / R.q.length);
  const ex = R.q[R.i];
  ({ intro: exIntro, L: exListen, S: exSpeak, T: exTiles })[ex.t](ex);
}
function next() { if (!R) return; R.i++; step(); }
function record(ex, res) {
  R.total++; if (res === 2) R.ok++;
  grade(ex.it, res, ex);
  const tries = (ex.tries || 0) + 1;
  if (res !== 0 || R.mode === 'check' || tries > 2) return false;
  R.q.splice(Math.min(R.i + 4, R.q.length), 0, { t: ex.t, it: ex.it, retry: true, tries });
  return true;
}

function exIntro(ex) {
  const it = ex.it, isW = it.k === 'w';
  learn(it);
  body(eyebrow((isW ? 'Neues Wort' : 'Neuer Satz') + ' · ' + UNITS[it.u].de),
    h('div', { class: 'card focus' },
      h('p', { class: 'fi ' + (isW ? 'big' : 'mid'), lang: 'fi', text: it.fi }),
      h('p', { class: 'de', text: it.de }),
      audioRow(it.fi)),
    h('p', { class: 'hint', text: 'Hör zu und sprich es zwei-, dreimal laut nach.' }));
  foot(nextBtn(next));
  TTS.say(it.fi);
}
function exListen(ex) {
  const it = ex.it;
  let done = false, right = null;
  const shown = h('p', { class: 'fi mid ghosted', lang: 'fi', text: '· · ·' });
  const verdict = h('p', { class: 'verdict', 'aria-live': 'polite' });
  const list = h('div', { class: 'opts' }, options(it).map(o => {
    const b = h('button', { class: 'opt', text: o.de });
    if (o === it) right = b;
    b.addEventListener('click', () => {
      if (done) return; done = true;
      const ok = o === it;
      Array.from(list.children).forEach(x => { x.disabled = true; });
      b.classList.add(ok ? 'ok' : 'no'); right.classList.add('ok');
      shown.textContent = it.fi; shown.classList.remove('ghosted');
      verdict.className = 'verdict ' + (ok ? 'ok' : 'no');
      const again = record(ex, ok ? 2 : 0);
      verdict.textContent = ok ? 'Richtig!' : again ? 'Nicht ganz. Das kommt gleich noch einmal.' : 'Nicht ganz. Das üben wir morgen wieder.';
      foot(nextBtn(next));
    });
    return b;
  }));
  body(eyebrow('Hören · Was bedeutet das?'), h('div', { class: 'card focus' }, audioRow(it.fi), shown), list, verdict);
  foot();
  TTS.say(it.fi);
}
function exSpeak(ex) {
  const it = ex.it;
  let open = false;
  const tip = h('p', { class: 'hint', hidden: true, text: mask(it.fi) });
  const heard = h('p', { class: 'hint', hidden: true });
  const ans = h('div', { class: 'answer', hidden: true }, h('p', { class: 'fi ' + (it.k === 'w' ? 'big' : 'mid'), lang: 'fi', text: it.fi }), audioRow(it.fi));
  const rate = (t, c, res) => h('button', { class: 'btn ' + c, text: t, onclick: () => { record(ex, res); next(); } });
  function show() {
    if (open) return; open = true;
    stopMic(); tip.hidden = true; ans.hidden = false;
    foot(h('div', { class: 'rate' }, rate('Nicht gewusst', 'bad', 0), rate('Fast', 'warn', 1), rate('Gewusst', 'good', 2)));
  }
  body(eyebrow('Sprechen · Sag es laut auf Finnisch'),
    h('div', { class: 'card focus' }, h('p', { class: 'de big', text: it.de }), tip, heard, ans),
    h('p', { class: 'hint', text: 'Erst laut sagen, dann auflösen und ehrlich bewerten.' }));
  foot(h('button', { class: 'btn ghost', text: 'Tipp', onclick: () => { tip.hidden = false; } }),
    micBtn(it.fi, heard, show),
    h('button', { class: 'btn', text: 'Auflösen', onclick: () => { show(); TTS.say(it.fi); } }));
}
function exTiles(ex) {
  const it = ex.it, want = tokens(it.fi);
  let pool = want.map((t, i) => ({ t, i })), placed = [], locked = false;
  for (let k = 0; k < 6; k++) { pool = shuffle(pool); if (pool.map(p => p.t).join(' ') !== want.join(' ')) break; }
  const line = h('div', { class: 'tiles line', 'aria-label': 'Dein Satz' }), bank = h('div', { class: 'tiles' });
  const verdict = h('p', { class: 'verdict', 'aria-live': 'polite' });
  const sol = h('div', { class: 'answer', hidden: true }, h('p', { class: 'fi mid', lang: 'fi', text: it.fi }), audioRow(it.fi));
  const check = h('button', { class: 'btn', text: 'Prüfen', disabled: true });
  const tile = (p, inLine) => h('button', { class: 'tile', lang: 'fi', text: p.t, onclick: () => {
    if (locked) return;
    if (inLine) placed = placed.filter(x => x !== p); else placed.push(p);
    draw();
  } });
  function draw() {
    line.replaceChildren(...placed.map(p => tile(p, true)));
    bank.replaceChildren(...pool.filter(p => placed.indexOf(p) < 0).map(p => tile(p, false)));
    check.disabled = placed.length !== want.length;
  }
  check.addEventListener('click', () => {
    if (locked) return; locked = true;
    const ok = placed.map(p => p.t).join(' ') === want.join(' ');
    line.classList.add(ok ? 'ok' : 'no'); sol.hidden = false;
    verdict.className = 'verdict ' + (ok ? 'ok' : 'no');
    verdict.textContent = ok ? 'Richtig! Sprich den Satz einmal laut nach.' : 'Nicht ganz. So ist es richtig:';
    record(ex, ok ? 2 : 0);
    TTS.say(it.fi);
    foot(nextBtn(next));
  });
  body(eyebrow('Satz bauen · Tippe die Wörter in die richtige Reihenfolge'),
    h('div', { class: 'card focus' }, h('p', { class: 'de mid', text: it.de }), line, verdict, sol), bank);
  foot(check);
  draw();
}
function statTile(value, label) { return h('div', { class: 'card stat' }, h('b', { text: String(value) }), h('span', { class: 'small', text: label })); }
function finish() {
  setBar(1); TTS.stop();
  const D = dayGet(today()), share = R.total ? Math.round(100 * R.ok / R.total) : 100, mode = R.mode;
  if (mode === 'check') {
    const prev = S.checks[S.checks.length - 1];
    const c = { d: today(), p: share, n: R.total, w: known('w'), s: known('s') };
    S.checks.push(c); S.lastCheck = today(); save();
    let cmp = 'Das ist dein erster Messpunkt. In drei Tagen siehst du den Vergleich.';
    if (prev) {
      const dp = c.p - prev.p, dw = c.w - prev.w;
      cmp = (dp > 0 ? dp + ' Prozentpunkte mehr als' : dp < 0 ? -dp + ' Prozentpunkte weniger als' : 'Gleich viel wie') + ' beim letzten Check' + (dw > 0 ? ' und ' + dw + ' Wörter mehr im Kopf.' : '.');
    }
    body(eyebrow('Fortschritts-Check'), h('h1', { text: share + ' % richtig' }),
      h('p', { class: 'lead', text: R.ok + ' von ' + R.total + ' Fragen. Du kennst jetzt ' + c.w + ' Wörter und ' + c.s + ' Sätze.' }),
      h('div', { class: 'card' }, h('p', { class: 'lead', text: cmp })));
  } else {
    const cu = curUnit();
    body(eyebrow('Hyvää työtä · Gute Arbeit'), h('h1', { text: mode === 'weak' ? 'Fehler trainiert' : 'Runde geschafft' }),
      h('div', { class: 'stats' },
        statTile(D.w + ' / ' + S.goal, 'neue Wörter heute'),
        statTile(D.s + ' / 3', 'neue Sätze heute'),
        statTile(share + ' %', 'in dieser Runde richtig'),
        statTile(weakItems().length, 'Wörter und Sätze mit Fehlern')),
      checkState().due ? h('button', { class: 'note call', onclick: startCheck }, h('span', { text: 'Dein Fortschritts-Check ist dran' }), icon('arrow')) : null,
      h('p', { class: 'hint', text: 'Jetzt das Gelernte im Gespräch benutzen:' }),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', text: 'Dialog üben', onclick: () => { R = null; openDialog(pickUnit(S.dlg, cu)); } }),
        h('button', { class: 'btn ghost', text: 'Geschichte hören', onclick: () => { R = null; openStory(pickUnit(S.st, cu)); } })));
  }
  foot(nextBtn(closeOv, 'Fertig'));
}
function startCheck() { startRun(buildCheck(), 'check', 'Fortschritts-Check'); }

/* ---------- Dialoge: zuhören oder Johannas Rolle sprechen ---------- */
function bubble(who, fi, de) {
  return h('button', { class: 'bub ' + (who === 'j' ? 'me' : 'them'), onclick: () => TTS.say(fi, { pitch: who === 'j' ? 1.12 : 0.92 }) },
    h('span', { class: 'fi', lang: 'fi', text: fi }), h('span', { class: 'de', text: de }));
}
function openDialog(ui, startMode) {
  const u = UNITS[ui], d = u.d;
  R = null; openOv('Dialog · ' + u.de);
  const seg = mode => h('div', { class: 'seg' },
    h('button', { class: mode === 'listen' ? 'on' : '', text: 'Zuhören', onclick: listenMode }),
    h('button', { class: mode === 'talk' ? 'on' : '', text: 'Mitsprechen', onclick: talkMode }));

  function listenMode() {
    TTS.stop(); stopMic(); setBar(0);
    let playing = false;
    const bubs = d.l.map(l => bubble(l[0], l[1], l[2]));
    const chat = h('div', { class: 'chat' }, bubs);
    const playBtn = h('button', { class: 'btn' });
    const setPlay = p => { playing = p; playBtn.textContent = p ? 'Stopp' : 'Ganzen Dialog anhören'; if (!p) bubs.forEach(b => b.classList.remove('now')); };
    bubs.forEach(b => b.addEventListener('click', () => setPlay(false)));
    playBtn.addEventListener('click', () => {
      if (playing) { TTS.stop(); setPlay(false); return; }
      setPlay(true);
      TTS.seq(d.l.map(l => ({ text: l[1], pitch: l[0] === 'j' ? 1.12 : 0.92 })), {
        online: i => { bubs.forEach((b, j) => b.classList.toggle('now', j === i)); bubs[i].scrollIntoView({ block: 'nearest' }); setBar((i + 1) / d.l.length); },
        onend: () => setPlay(false)
      });
    });
    const deBtn = h('button', { class: 'pill on', text: 'Deutsch: an', onclick: () => {
      const off = chat.classList.toggle('node');
      deBtn.classList.toggle('on', !off); deBtn.textContent = 'Deutsch: ' + (off ? 'aus' : 'an');
    } });
    setPlay(false);
    body(seg('listen'), h('p', { class: 'hint', text: d.de + ' Tippe einen Satz an, um nur ihn zu hören.' }), h('div', { class: 'row center' }, deBtn), chat);
    foot(playBtn);
  }

  function talkMode() {
    TTS.stop(); setBar(0);
    let i = 0, mine = 0, ok = 0;
    const chat = h('div', { class: 'chat' });
    const prompt = h('div', { class: 'card focus', hidden: true });
    const add = l => { const b = bubble(l[0], l[1], l[2]); chat.append(b); b.scrollIntoView({ block: 'nearest' }); };
    body(seg('talk'), h('p', { class: 'hint', text: d.de + ' Du sprichst Johannas Sätze.' }), chat, prompt);
    function turn() {
      stopMic(); setBar(i / d.l.length);
      if (i >= d.l.length) return end();
      const l = d.l[i], fi = l[1], de = l[2];
      if (l[0] === 'p') {
        prompt.hidden = true; add(l);
        TTS.say(fi, { pitch: 0.92 });
        foot(h('button', { class: 'btn ghost', text: 'Nochmal hören', onclick: () => TTS.say(fi, { pitch: 0.92 }) }), nextBtn(() => { i++; turn(); }));
        return;
      }
      mine++;
      const tip = h('p', { class: 'hint', hidden: true, text: mask(fi) }), heard = h('p', { class: 'hint', hidden: true });
      prompt.replaceChildren(eyebrow('Du bist dran · Sag auf Finnisch'), h('p', { class: 'de mid', text: de }), tip, heard);
      prompt.hidden = false; prompt.scrollIntoView({ block: 'nearest' });
      let open = false;
      const rate = res => {
        const it = ITEM['s|' + fi];
        if (res === 2) ok++;
        if (it && (res === 0 || S.items[it.id])) grade(it, res, { retry: res === 2 });
        i++; turn();
      };
      const show = () => {
        if (open) return; open = true;
        prompt.hidden = true; add(l);
        foot(h('button', { class: 'btn bad', text: 'Nochmal üben', onclick: () => rate(0) }), h('button', { class: 'btn good', text: 'Konnte ich', onclick: () => rate(2) }));
      };
      foot(h('button', { class: 'btn ghost', text: 'Tipp', onclick: () => { tip.hidden = false; } }), micBtn(fi, heard, show),
        h('button', { class: 'btn', text: 'Auflösen', onclick: () => { show(); TTS.say(fi, { pitch: 1.12 }); } }));
    }
    function end() {
      S.dlg[u.id] = (S.dlg[u.id] || 0) + 1; save();
      prompt.replaceChildren(eyebrow('Dialog geschafft'), h('p', { class: 'de mid', text: ok + ' von ' + mine + ' Sätzen gekonnt' }),
        h('p', { class: 'hint', text: ok < mine ? 'Die anderen Sätze landen in deinem Fehler-Training.' : 'Stark. Alle Sätze saßen.' }));
      prompt.hidden = false; prompt.scrollIntoView({ block: 'nearest' });
      foot(h('button', { class: 'btn ghost', text: 'Nochmal', onclick: talkMode }), nextBtn(closeOv, 'Fertig'));
    }
    turn();
  }
  if (startMode === 'talk') talkMode(); else listenMode();
}

/* ---------- Hörgeschichten mit Aufgaben ---------- */
function openStory(ui) {
  const u = UNITS[ui], s = u.st;
  R = null; openOv('Hören · ' + s.de);

  function listenPart() {
    setBar(0);
    let playing = false, slow = false;
    const lines = s.l.map((l, i) => h('button', { class: 'line', onclick: () => { setPlay(false); TTS.say(l[0], { slow }); } },
      h('span', { class: 'num', text: String(i + 1) }),
      h('span', { class: 'txt' }, h('span', { class: 'fi', lang: 'fi', text: l[0] }), h('span', { class: 'de', text: l[1] }))));
    const list = h('div', { class: 'lines hide' }, lines);
    const status = h('p', { class: 'hint', text: 'Hör erst zu, ohne mitzulesen.' });
    const play = h('button', { class: 'play xl', 'aria-label': 'Geschichte abspielen' }, icon('speaker'));
    const setPlay = p => {
      playing = p; play.classList.toggle('on', p);
      if (!p) { lines.forEach(b => b.classList.remove('now')); status.textContent = 'Tippe zum Abspielen. Einzelne Sätze kannst du unten antippen.'; }
    };
    play.addEventListener('click', () => {
      if (playing) { TTS.stop(); setPlay(false); return; }
      setPlay(true); status.textContent = 'Läuft …';
      TTS.seq(s.l.map(l => ({ text: l[0] })), {
        slow,
        online: i => { lines.forEach((b, j) => b.classList.toggle('now', j === i)); status.textContent = 'Satz ' + (i + 1) + ' von ' + s.l.length; },
        onend: () => setPlay(false)
      });
    });
    const textBtn = h('button', { class: 'pill', text: 'Text zeigen', onclick: () => {
      const hid = list.classList.toggle('hide');
      textBtn.classList.toggle('on', !hid); textBtn.textContent = hid ? 'Text zeigen' : 'Text verbergen';
    } });
    const slowBtn = h('button', { class: 'pill', text: 'Langsam: aus', onclick: () => {
      slow = !slow; slowBtn.classList.toggle('on', slow); slowBtn.textContent = 'Langsam: ' + (slow ? 'an' : 'aus');
      if (playing) { TTS.stop(); setPlay(false); }
    } });
    body(h('div', { class: 'card focus' },
        h('p', { class: 'fi mid', lang: 'fi', text: s.fi }), h('p', { class: 'de', text: s.de }), play, status,
        h('div', { class: 'row center' }, textBtn, slowBtn)),
      list);
    foot(nextBtn(() => { TTS.stop(); ask(0, 0); }, 'Zu den ' + s.q.length + ' Fragen'));
  }
  function ask(qi, score) {
    if (qi >= s.q.length) return result(score);
    setBar(qi / s.q.length);
    const q = s.q[qi], ref = s.l[q[2]];
    let done = false, right = null;
    const proof = h('div', { class: 'card', hidden: true }, eyebrow('Das steht in der Geschichte'),
      h('p', { class: 'fi mid', lang: 'fi', text: ref[0] }), h('p', { class: 'de', text: ref[1] }), audioRow(ref[0]));
    const list = h('div', { class: 'opts' }, shuffle(q[1].map((t, i) => ({ t, ok: i === 0 }))).map(o => {
      const b = h('button', { class: 'opt', text: o.t });
      if (o.ok) right = b;
      b.addEventListener('click', () => {
        if (done) return; done = true;
        Array.from(list.children).forEach(x => { x.disabled = true; });
        b.classList.add(o.ok ? 'ok' : 'no'); right.classList.add('ok');
        proof.hidden = false;
        foot(nextBtn(() => ask(qi + 1, score + (o.ok ? 1 : 0))));
      });
      return b;
    }));
    body(eyebrow('Frage ' + (qi + 1) + ' von ' + s.q.length), h('h2', { class: 'q', text: q[0] }), list, proof);
    foot();
  }
  function result(score) {
    setBar(1);
    const r = S.st[u.id] || { b: 0, n: 0 };
    S.st[u.id] = { b: Math.max(r.b, score), n: r.n + 1 }; save();
    body(eyebrow('Hörgeschichte · ' + s.de), h('h1', { text: score + ' von ' + s.q.length + ' richtig' }),
      h('p', { class: 'lead', text: score === s.q.length ? 'Alles verstanden. Hör die Geschichte morgen noch einmal ohne Text.' : 'Hör noch einmal zu und lies diesmal mit. Danach klappt es.' }));
    foot(h('button', { class: 'btn ghost', text: 'Nochmal hören', onclick: listenPart }), nextBtn(closeOv, 'Fertig'));
  }
  listenPart();
}

/* ---------- Hörtraining mit Minimalpaaren ---------- */
function openPairs() {
  R = null; openOv('Hörtraining');
  const N = 10;
  let n = 0, ok = 0, last = -1;
  function round() {
    if (n >= N) return end();
    setBar(n / N);
    let si; do { si = Math.floor(Math.random() * PAIRS.length); } while (si === last);
    last = si;
    const set = PAIRS[si], target = set[Math.floor(Math.random() * set.length)];
    let done = false, right = null;
    const verdict = h('p', { class: 'verdict', 'aria-live': 'polite' });
    const list = h('div', { class: 'opts' }, set.map(w => {
      const b = h('button', { class: 'opt' }, h('span', { class: 'fi', lang: 'fi', text: w[0] }), h('span', { class: 'de small', text: w[1] }));
      if (w === target) right = b;
      b.addEventListener('click', () => {
        if (done) return; done = true;
        const good = w === target;
        Array.from(list.children).forEach(x => { x.disabled = true; });
        b.classList.add(good ? 'ok' : 'no'); right.classList.add('ok');
        if (good) ok++;
        verdict.className = 'verdict ' + (good ? 'ok' : 'no');
        verdict.textContent = good ? 'Richtig gehört!' : 'Es war „' + target[0] + '“. Achte auf die Länge.';
        n++;
        foot(h('button', { class: 'btn ghost', text: 'Nochmal hören', onclick: () => TTS.say(target[0]) }), nextBtn(round));
      });
      return b;
    }));
    body(eyebrow('Runde ' + (n + 1) + ' von ' + N + ' · Welches Wort hörst du?'), h('div', { class: 'card focus' }, audioRow(target[0])), list, verdict);
    foot();
    TTS.say(target[0]);
  }
  function end() {
    setBar(1);
    S.pron = Math.max(S.pron || 0, ok); save();
    body(eyebrow('Hörtraining'), h('h1', { text: ok + ' von ' + N + ' richtig' }),
      h('p', { class: 'lead', text: 'Kurze und lange Laute auseinanderzuhalten ist der halbe Weg zur guten Aussprache.' }));
    foot(h('button', { class: 'btn ghost', text: 'Nochmal', onclick: () => { n = 0; ok = 0; round(); } }), nextBtn(closeOv, 'Fertig'));
  }
  round();
}

/* ---------- Ansichten ---------- */
function curUnit() { const nx = WORDS.find(it => !S.items[it.id]); return nx ? nx.u : UNITS.length - 1; }
function timesDone(store, ui) { const r = store[UNITS[ui].id]; return !r ? 0 : typeof r === 'number' ? r : r.n; }
function pickUnit(store, cu) {
  let best = 0, bestN = Infinity;
  for (let i = 0; i <= cu; i++) { const n = timesDone(store, i); if (n < bestN) { bestN = n; best = i; } }
  return best;
}
function renderHeute() {
  const t = today(), D = dayGet(t), due = dueItems().length, leftW = unlearned(WORDS).length, leftS = unlearned(SENTS).length;
  const d = dateOf(t), cu = curUnit(), u = UNITS[cu], ck = checkState();
  $('#dateLine').textContent = FI_DAYS[d.getDay()] + ' · ' + d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const n = streak();
  $('#streak').textContent = n > 0 ? n + (n === 1 ? ' Tag' : ' Tage') + ' in Folge' : 'Päivä 1';
  $('#mW').textContent = D.w + ' / ' + S.goal; $('#mWb').style.width = pct(D.w, S.goal);
  $('#mS').textContent = D.s + ' / 3'; $('#mSb').style.width = pct(D.s, 3);
  $('#mR').textContent = due ? due + ' fällig' : (D.r ? 'erledigt' : 'nichts fällig'); $('#mRb').style.width = due ? pct(D.r, D.r + due) : (D.r ? '100%' : '0%');
  const open = due > 0 || (D.w < S.goal && leftW > 0) || (D.s < 3 && leftS > 0);
  $('#goBtn').hidden = !open;
  $('#goBtn').textContent = (D.w + D.s + D.r) > 0 ? 'Weiter lernen' : 'Lernen starten';
  $('#doneLine').hidden = open;
  $('#extraRow').hidden = open;
  $('#moreBtn').hidden = leftW === 0;
  $('#checkCall').hidden = !ck.due;
  const di = pickUnit(S.dlg, cu), si = pickUnit(S.st, cu);
  $('#dlgCard').dataset.u = di; $('#dlgFi').textContent = UNITS[di].fi; $('#dlgDe').textContent = UNITS[di].d.de;
  $('#stCard').dataset.u = si; $('#stFi').textContent = UNITS[si].st.fi; $('#stDe').textContent = UNITS[si].st.de;
  const inU = u.w.filter(w => S.items['w|' + w[0]]).length;
  $('#uEye').textContent = 'Thema ' + (cu + 1) + ' von ' + UNITS.length;
  $('#uFi').textContent = u.fi; $('#uDe').textContent = u.de;
  $('#uBar').style.width = pct(inU, u.w.length); $('#uCnt').textContent = inU + ' von ' + u.w.length + ' Wörtern';
  $('#howCard').hidden = S.start != null;
  renderVoice();
}
function renderVoice() {
  const st = TTS.status(), w = $('#voiceWarn');
  w.hidden = st === 'ok' || st === 'unknown';
  if (st === 'none') w.textContent = 'Dieser Browser kann nicht vorlesen. Öffne die Seite in Safari oder Chrome.';
  if (st === 'novoice') w.textContent = 'Auf diesem Gerät fehlt eine finnische Stimme. iPhone und iPad: in den Einstellungen unter Bedienungshilfen bei den Vorlese-Stimmen Finnisch laden.';
  const line = $('#voiceLine');
  if (line) line.textContent = st === 'ok' ? 'Stimme: ' + TTS.voiceName() : st === 'none' ? 'Vorlesen wird hier nicht unterstützt.' : st === 'novoice' ? 'Keine finnische Stimme gefunden.' : 'Stimme: Standard des Geräts';
}
function listRow(n, fi, de, badge, fn) {
  return h('button', { class: 'item', onclick: fn }, h('span', { class: 'n', text: String(n) }),
    h('span', { class: 'tx' }, h('span', { class: 'fi', lang: 'fi', text: fi }), h('span', { class: 'de', text: de })), badge);
}
function renderDialoge() {
  const cu = curUnit();
  $('#dlgList').replaceChildren(...UNITS.map((u, i) => {
    const n = timesDone(S.dlg, i);
    const badge = n ? h('span', { class: 'badge', text: n + '× geübt' }) : i <= cu ? h('span', { class: 'badge todo', text: 'passt jetzt' }) : null;
    return listRow(i + 1, u.fi, u.d.de, badge, () => openDialog(i));
  }));
}
function renderHoeren() {
  const cu = curUnit();
  $('#stList').replaceChildren(...UNITS.map((u, i) => {
    const r = S.st[u.id];
    const badge = r ? h('span', { class: 'badge', text: r.b + ' von ' + u.st.q.length }) : i <= cu ? h('span', { class: 'badge todo', text: 'passt jetzt' }) : null;
    return listRow(i + 1, u.st.fi, u.st.de, badge, () => openStory(i));
  }));
}
function renderAussprache() {
  $('#pairBest').textContent = S.pron ? 'Dein Bestwert: ' + S.pron + ' von 10' : '10 Runden · Du hörst ein Wort und tippst das richtige an.';
  const box = $('#pronList');
  if (box.children.length) return;
  box.replaceChildren(...PRON.map((p, i) => h('details', { class: 'card rule', open: i === 0 },
    h('summary', null, h('span', { class: 'n', text: String(i + 1) }), h('span', { text: p.t })),
    h('p', { class: 'lead', text: p.x }),
    h('div', { class: 'chips' }, p.ex.map(w => h('button', { class: 'word', onclick: () => TTS.say(w[0]) },
      h('span', { class: 'fi', lang: 'fi', text: w[0] }), h('span', { class: 'de', text: w[1] })))))));
}
function renderFortschritt() {
  const t = today(), ck = checkState(), weak = weakItems(), solid = Object.keys(S.items).filter(id => ITEM[id] && S.items[id].b >= 4).length;
  const kids = [];
  kids.push(h('p', { class: 'eyebrow', text: 'Edistyminen · Fortschritt' }), h('h1', { text: 'So weit bist du' }));
  kids.push(h('div', { class: 'stats' },
    statTile(known('w'), 'von ' + WORDS.length + ' Wörtern gelernt'),
    statTile(known('s'), 'Sätze gelernt'),
    statTile(solid, 'sitzen schon sicher'),
    statTile(streak(), 'Tage in Folge')));

  /* Fortschritts-Check alle 3 Tage */
  const cc = h('div', { class: 'card' }, h('h2', { text: 'Fortschritts-Check alle 3 Tage' }));
  if (S.checks.length) {
    const last = S.checks.slice(-8);
    cc.append(h('div', { class: 'chart', role: 'img', 'aria-label': 'Ergebnisse der letzten Checks in Prozent' }, last.map(c => {
      const dd = dateOf(c.d);
      return h('div', { class: 'col' }, h('b', { text: c.p + ' %' }), h('i', { style: 'height:' + Math.max(4, c.p * 0.7) + '%' }), h('span', { text: dd.getDate() + '.' + (dd.getMonth() + 1) + '.' }));
    })));
    const a = S.checks[S.checks.length - 1];
    cc.append(h('p', { class: 'small', text: 'Letzter Check: ' + a.p + ' % richtig bei ' + a.w + ' gelernten Wörtern.' }));
  } else cc.append(h('p', { class: 'lead', text: 'Noch kein Messpunkt. Der erste Check kommt nach drei Tagen und dauert etwa drei Minuten.' }));
  if (ck.due) cc.append(h('button', { class: 'btn', text: 'Check jetzt machen', onclick: startCheck }));
  else if (ck.inDays != null) cc.append(h('p', { class: 'small', text: ck.inDays > 0 ? 'Nächster Check in ' + ck.inDays + (ck.inDays === 1 ? ' Tag.' : ' Tagen.') : 'Der Check startet, sobald du 8 Wörter gelernt hast.' }));
  kids.push(cc);

  /* Letzte 7 Tage */
  const max = Math.max(S.goal, ...[0, 1, 2, 3, 4, 5, 6].map(i => dayGet(t - i).w));
  kids.push(h('div', { class: 'card' }, h('h2', { text: 'Neue Wörter, letzte 7 Tage' }),
    h('div', { class: 'chart low', role: 'img', 'aria-label': 'Neue Wörter pro Tag' }, [6, 5, 4, 3, 2, 1, 0].map(i => {
      const w = dayGet(t - i).w;
      return h('div', { class: 'col' }, h('b', { text: String(w) }), h('i', { class: w >= S.goal ? 'hit' : '', style: 'height:' + Math.max(3, 70 * w / max) + '%' }), h('span', { text: FI_SHORT[dateOf(t - i).getDay()] }));
    })),
    h('p', { class: 'small', text: 'Tagesziel: ' + S.goal + ' Wörter und 3 Sätze. Die Kürzel sind die finnischen Wochentage.' })));

  /* Persönliche Fehler */
  const wc = h('div', { class: 'card' }, h('h2', { text: 'Deine Fehler' }));
  if (weak.length) {
    wc.append(h('p', { class: 'small', text: 'Diese Wörter und Sätze kommen öfter dran, bis sie sitzen. Antippen zum Anhören.' }),
      h('div', { class: 'list' }, weak.slice(0, 12).map(it => h('button', { class: 'item', onclick: () => TTS.say(it.fi) },
        h('span', { class: 'tx' }, h('span', { class: 'fi', lang: 'fi', text: it.fi }), h('span', { class: 'de', text: it.de })),
        h('span', { class: 'badge err', text: S.items[it.id].e + '× falsch' })))),
      h('button', { class: 'btn', text: 'Fehler trainieren (' + Math.min(10, weak.length) + ')', onclick: () => startRun(buildWeak(), 'weak', 'Fehler-Training') }));
  } else wc.append(h('p', { class: 'lead', text: known() ? 'Gerade keine offenen Fehler. Stark.' : 'Hier sammelt sich, was du falsch hattest. Das üben wir dann gezielt.' }));
  kids.push(wc);

  /* Themen */
  kids.push(h('div', { class: 'card' }, h('h2', { text: 'Themen' }), h('div', { class: 'list' }, UNITS.map((u, i) => {
    const n = u.w.filter(w => S.items['w|' + w[0]]).length;
    return h('div', { class: 'topic' }, h('span', { class: 'n', text: String(i + 1) }),
      h('span', { class: 'tx' }, h('span', { class: 'fi', lang: 'fi', text: u.fi }), h('span', { class: 'de', text: u.de }),
        h('span', { class: 'track' }, h('i', { style: 'width:' + pct(n, u.w.length) }))),
      h('span', { class: 'small', text: n + '/' + u.w.length }));
  }))));

  /* Einstellungen */
  const goalSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Neue Wörter pro Tag' }, [5, 10, 15, 20].map(g =>
    h('button', { class: S.goal === g ? 'on' : '', text: String(g), onclick: () => { S.goal = g; save(); renderAll(); } })));
  const slowBtn = h('button', { class: 'pill' + (S.slow ? ' on' : ''), text: 'Langsamer vorlesen: ' + (S.slow ? 'an' : 'aus'), onclick: () => { S.slow = !S.slow; save(); renderAll(); } });
  const out = h('textarea', { id: 'backupOut', readonly: true, 'aria-label': 'Dein Sicherungscode', hidden: true });
  const inp = h('textarea', { id: 'backupIn', 'aria-label': 'Sicherungscode einfügen', placeholder: 'Code vom anderen Gerät hier einfügen' });
  const msg = h('p', { class: 'small', 'aria-live': 'polite' });
  const resetRow = h('div', { class: 'row' });
  const askReset = () => resetRow.replaceChildren(
    h('button', { class: 'btn bad', text: 'Ja, alles löschen', onclick: () => { S = fresh(); save(); renderAll(); } }),
    h('button', { class: 'btn ghost', text: 'Abbrechen', onclick: () => resetRow.replaceChildren(resetBtn) }));
  const resetBtn = h('button', { class: 'btn ghost', text: 'Fortschritt zurücksetzen', onclick: askReset });
  resetRow.append(resetBtn);
  kids.push(h('div', { class: 'card' }, h('h2', { text: 'Einstellungen' }),
    h('p', { class: 'small', text: 'Neue Wörter pro Tag' }), goalSeg,
    h('div', { class: 'row' }, slowBtn, h('button', { class: 'pill', text: 'Ton testen', onclick: testSound })),
    h('p', { class: 'small', id: 'voiceLine' }),
    h('details', { class: 'more' }, h('summary', { text: 'Fortschritt sichern oder auf ein anderes Gerät mitnehmen' }),
      h('p', { class: 'small', text: 'Dein Fortschritt liegt nur in diesem Browser auf diesem Gerät. Mit dem Code holst du ihn aufs iPad oder rettest ihn, falls der Browser ihn vergisst.' }),
      h('button', { class: 'btn ghost', text: 'Code erzeugen und kopieren', onclick: () => {
        out.value = exportCode(); out.hidden = false; out.focus(); out.select();
        const done = () => { msg.textContent = 'Code kopiert. Füge ihn auf dem anderen Gerät unten ein.'; };
        const manual = () => { msg.textContent = 'Markiere den Code und kopiere ihn.'; };
        try { navigator.clipboard.writeText(out.value).then(done, manual); } catch (e) { manual(); }
      } }), out, inp,
      h('button', { class: 'btn ghost', text: 'Code einspielen', onclick: () => {
        if (importCode(inp.value)) renderAll(); else msg.textContent = 'Das ist kein gültiger Code. Kopiere ihn noch einmal vollständig.';
      } }), msg),
    resetRow));
  $('#v-fortschritt').replaceChildren(...kids);
  renderVoice();
}
function exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importCode(str) {
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(String(str).replace(/\s+/g, '')))));
    if (!o || typeof o !== 'object' || typeof o.items !== 'object') return false;
    S = Object.assign(fresh(), o); save();
    return true;
  } catch (e) { return false; }
}
function testSound() { TTS.say('Tervetuloa! Hauska tutustua.'); }
function renderAll() { renderHeute(); renderDialoge(); renderHoeren(); renderAussprache(); renderFortschritt(); }

/* ---------- Navigation ---------- */
const VIEWS = ['heute', 'dialoge', 'hoeren', 'aussprache', 'fortschritt'];
function route() {
  let v = (location.hash || '').slice(1);
  if (VIEWS.indexOf(v) < 0) v = 'heute';
  VIEWS.forEach(n => { $('#v-' + n).hidden = n !== v; });
  document.querySelectorAll('.tabs a').forEach(a => { const on = a.dataset.v === v; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('#main').scrollTop = 0;
}
addEventListener('hashchange', route);

$('#goBtn').addEventListener('click', () => startRun(buildDaily(0), 'daily', 'Heute'));
$('#moreBtn').addEventListener('click', () => startRun(buildDaily(5), 'daily', 'Extra-Wörter'));
$('#freeBtn').addEventListener('click', () => startRun(buildFree(), 'free', 'Wiederholen'));
$('#checkCall').addEventListener('click', startCheck);
$('#dlgCard').addEventListener('click', e => openDialog(+e.currentTarget.dataset.u || 0, 'talk'));
$('#stCard').addEventListener('click', e => openStory(+e.currentTarget.dataset.u || 0));
$('#testBtn').addEventListener('click', testSound);
$('#pairBtn').addEventListener('click', openPairs);
TTS.onChange(renderVoice);

/* ---------- Start ---------- */
let started = false;
function start(d) {
  if (started) return; started = true;
  load();
  if (d && typeof d.items === 'object' && (d.ts || 0) > (S.ts || 0)) S = Object.assign(fresh(), d);
  route(); renderAll();
  idbOpen().then(db => { idb = db; return idbGet(); }).then(raw => {
    if (raw) {
      try {
        const o = JSON.parse(raw);
        if ((o.ts || 0) > (S.ts || 0) && !R) { S = Object.assign(fresh(), o); try { localStorage.setItem(KEY, raw); } catch (e) { /* egal */ } renderAll(); }
      } catch (e) { /* egal */ }
    }
    if (S.ts) idbPut(JSON.stringify(S));
  });
}
const hot = window.claude && window.claude.hot;
try { if (hot && hot.snapshot) hot.snapshot(() => S); } catch (e) { /* egal */ }
if (hot && hot.ready) { try { hot.ready(start); } catch (e) { start({}); } setTimeout(() => start({}), 1200); }
else start((hot && hot.data) || {});
})();
