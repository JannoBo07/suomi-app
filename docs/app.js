/* Finnisch für Johanna – Lernlogik.
   Fortschritt liegt im Browser (localStorage, gespiegelt in IndexedDB). Inhalte stehen in data.js.
   Läuft als installierte Web-App (eigene Domain) und eingebettet (dann ohne Mikro, Push und Offline). */
(function () {
'use strict';
const UNITS = window.UNITS, PRON = window.PRON, PAIRS = window.PAIRS;
const $ = (s, r) => (r || document).querySelector(s);
const EMBED = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);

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
const isoDay = () => { const d = new Date(), p = n => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const pct = (a, b) => (b > 0 ? Math.max(0, Math.min(100, Math.round(100 * a / b))) : 0) + '%';
const days = n => n + (n === 1 ? ' Tag' : ' Tage');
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
const fresh = () => ({ v: 2, goal: 10, slow: false, sound: true, items: {}, days: {}, frozen: {}, checks: [], start: null, lastCheck: null,
  dlg: {}, st: {}, pron: 0, xp: 0, freeze: 1, fzAt: null, fzNote: null, push: null, pinged: null, noMic: false, ts: 0 });
let S = fresh();
let idb = null;

function adopt(o) { S = Object.assign(fresh(), o); if (!S.frozen) S.frozen = {}; if (typeof S.xp !== 'number') S.xp = 0; if (typeof S.freeze !== 'number') S.freeze = 1; }
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) adopt(JSON.parse(raw)); } catch (e) { /* ohne Speicher weiter */ }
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
const active = n => { const D = S.days[n]; return !!(D && (D.w + D.s + D.r) > 0); };
const known = k => Object.keys(S.items).filter(id => ITEM[id] && (!k || ITEM[id].k === k)).length;
const dueItems = () => Object.keys(S.items).filter(id => ITEM[id] && S.items[id].d <= today()).map(id => ITEM[id]);
const weakItems = () => Object.keys(S.items).filter(id => ITEM[id] && S.items[id].f > 0).sort((a, b) => S.items[b].f - S.items[a].f).map(id => ITEM[id]);
const unlearned = list => list.filter(it => !S.items[it.id]);
/* Fertig gelernt ist ein Eintrag erst, wenn nach dem Vorstellen auch die beiden ersten Übungen gemacht sind.
   Wer eine Lektion mittendrin abbricht, bekommt den Rest beim nächsten Mal von vorn. */
const fin = it => { const r = S.items[it.id]; return !!r && r.n >= 2; };
const unfinished = list => list.filter(it => S.items[it.id] && S.items[it.id].n < 2);
const reviewDue = () => dueItems().filter(it => it.x || fin(it));

/* Serie: aktive Tage zählen, eingefrorene Tage halten sie am Leben */
function streak() {
  const on = n => active(n) || !!S.frozen[n];
  let n = 0, d = today();
  if (!on(d)) d--;
  while (on(d)) { n++; d--; }
  return n;
}
/* Verpasste Tage mit Streak-Freezes überbrücken, wenn genug da sind */
function applyFreezes() {
  const t = today();
  let last = null;
  for (let n = t - 1; n >= t - 8; n--) if (active(n) || S.frozen[n]) { last = n; break; }
  if (last == null) return;
  const missed = t - 1 - last;
  if (missed <= 0 || missed > S.freeze) return;
  for (let n = last + 1; n < t; n++) S.frozen[n] = 1;
  S.freeze -= missed; S.fzNote = { n: missed, day: t };
  save();
}
/* Nach jeder Lernaktion: Freeze verdienen (alle 5 Tage), Server Bescheid geben, App-Symbol aufräumen */
function afterActivity() {
  const n = streak();
  if (n > 0 && n % 5 === 0 && S.fzAt !== today()) { S.fzAt = today(); if (S.freeze < 2) { S.freeze++; OV.gotFreeze = true; } }
  pingDone(); badge();
}
function learn(it) {
  if (S.items[it.id]) return false;
  S.items[it.id] = { b: 1, d: today() + 1, e: 0, f: 0, n: 0 };
  if (S.start == null) S.start = today();
  if (!it.x) { if (it.k === 'w') day().w++; else day().s++; }
  afterActivity(); save();
  return true;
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
  afterActivity(); save();
}
function checkState() {
  const base = S.lastCheck != null ? S.lastCheck : S.start;
  if (base == null) return { due: false, inDays: null };
  const inDays = base + 3 - today();
  return { due: inDays <= 0 && known('w') >= 8, inDays: Math.max(inDays, 0) };
}

/* ---------- XP und Level ---------- */
const LEVELS = [['Turisti', 'Touristin'], ['Vieras', 'Gast'], ['Opiskelija', 'Lernende'], ['Kaveri', 'Kumpel'], ['Naapuri', 'Nachbarin'],
  ['Saunoja', 'Saunagängerin'], ['Mökkeilijä', 'Hüttenurlauberin'], ['Paikallinen', 'Einheimische'], ['Sisukas', 'Eine mit Sisu'],
  ['Melkein suomalainen', 'Fast schon Finnin'], ['Suomalainen', 'Finnin ehrenhalber']];
const xpNeed = n => 40 * n * (n - 1);          // XP, ab denen Level n erreicht ist
function levelOf(xp) {
  let n = 1;
  while (xp >= xpNeed(n + 1)) n++;
  const name = LEVELS[Math.min(n, LEVELS.length) - 1];
  return { n, fi: name[0], de: name[1], into: xp - xpNeed(n), span: xpNeed(n + 1) - xpNeed(n) };
}
let OV = { xp: 0, lvl: 1, gotFreeze: false };   // was in der gerade offenen Runde passiert ist
function addXP(n) {
  if (!n) return;
  S.xp += n; OV.xp += n;
  const D = day(); D.xp = (D.xp || 0) + n;
  const chip = $('#runXp'); chip.textContent = '+' + OV.xp + ' XP'; chip.hidden = false;
  save();
}

/* ---------- Töne (leise, aus der Seite erzeugt) ---------- */
const SFX = (function () {
  let ctx = null;
  function ac() {
    if (!S.sound) return null;
    try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = ctx || new C(); if (ctx.state !== 'running') ctx.resume(); return ctx; }
    catch (e) { return null; }
  }
  function tone(f, at, dur, vol, type) {
    const c = ac(); if (!c) return;
    try {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
      o.type = type || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.07, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
    } catch (e) { /* egal */ }
  }
  return {
    ok() { tone(660, 0, 0.12); tone(990, 0.09, 0.18); },
    no() { tone(233, 0, 0.16, 0.06, 'triangle'); tone(196, 0.11, 0.22, 0.05, 'triangle'); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.24)); },
    level() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.085, 0.28)); }
  };
})();

/* ---------- Konfetti ---------- */
function confetti() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#fx'), g = cv.getContext && cv.getContext('2d');
  if (!g) return;
  const W = cv.width = window.innerWidth, H = cv.height = window.innerHeight;
  const cols = ['#0a4fa8', '#78b0ff', '#ffffff', '#f2c14e', '#52c993'];
  const ps = []; for (let i = 0; i < 90; i++) ps.push({ x: W / 2 + (Math.random() - 0.5) * W * 0.5, y: H * 0.28, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 9 - 3, s: 5 + Math.random() * 6, r: Math.random() * 6, c: cols[i % cols.length] });
  const t0 = performance.now();
  cv.hidden = false;
  (function frame(t) {
    const k = (t - t0) / 1900;
    g.clearRect(0, 0, W, H);
    if (k >= 1) { cv.hidden = true; return; }
    g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ps.forEach(p => { p.vy += 0.28; p.x += p.vx; p.y += p.vy; p.r += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.62); g.restore(); });
    requestAnimationFrame(frame);
  })(t0);
}

/* ---------- Maskottchen Norppa (Saimaa-Ringelrobbe), eigene Zeichnung ---------- */
function mascot(mood, size) {
  const eyes = mood === 'cheer'
    ? '<path d="M39 59q6-8 12 0M69 59q6-8 12 0" fill="none" stroke="#14202e" stroke-width="3" stroke-linecap="round"/>'
    : mood === 'sleep'
      ? '<path d="M39 58h12M69 58h12" fill="none" stroke="#14202e" stroke-width="3" stroke-linecap="round"/>'
      : '<circle cx="45" cy="57" r="6.5" fill="#14202e"/><circle cx="75" cy="57" r="6.5" fill="#14202e"/><circle cx="47.2" cy="54.8" r="2.1" fill="#fff"/><circle cx="77.2" cy="54.8" r="2.1" fill="#fff"/>';
  const fl = mood === 'cheer'
    ? '<ellipse cx="17" cy="58" rx="14" ry="7.5" transform="rotate(-62 17 58)" fill="var(--seal-d)"/><ellipse cx="103" cy="58" rx="14" ry="7.5" transform="rotate(62 103 58)" fill="var(--seal-d)"/>'
    : '<ellipse cx="21" cy="86" rx="14" ry="7.5" transform="rotate(-30 21 86)" fill="var(--seal-d)"/><ellipse cx="99" cy="86" rx="14" ry="7.5" transform="rotate(30 99 86)" fill="var(--seal-d)"/>';
  const mouth = mood === 'cheer'
    ? '<path d="M53 73q7 9 14 0z" fill="#14202e"/>'
    : '<path d="M60 72.5q-4 5-8 2M60 72.5q4 5 8 2" fill="none" stroke="#14202e" stroke-width="1.8" stroke-linecap="round"/>';
  const box = h('span', { class: 'norppa' + (mood === 'cheer' ? ' hop' : ''), role: 'img', 'aria-label': 'Norppa, die Robbe' });
  box.style.width = box.style.height = (size || 84) + 'px';
  box.innerHTML = '<svg viewBox="0 0 120 112" aria-hidden="true">' + fl +
    '<ellipse cx="60" cy="66" rx="42" ry="40" fill="var(--seal)"/><ellipse cx="60" cy="82" rx="27" ry="21" fill="var(--seal-l)"/>' +
    '<g fill="none" stroke="var(--seal-l)" stroke-width="2.2" opacity=".75"><circle cx="35" cy="43" r="5"/><circle cx="85" cy="41" r="4"/><circle cx="60" cy="33" r="3.4"/></g>' +
    eyes + '<ellipse cx="60" cy="72" rx="13" ry="9" fill="#fff"/><path d="M55.5 67.5h9l-4.5 5z" fill="#14202e"/>' + mouth +
    '<path d="M46 71l-12-3M46 75l-12 1M74 71l12-3M74 75l12 1" stroke="#14202e" stroke-width="1.2" stroke-linecap="round" opacity=".55"/></svg>';
  return box;
}

/* ---------- Vorlesen (Sprachausgabe des Geräts) ---------- */
const TTS = (function () {
  const syn = window.speechSynthesis;
  let voice = null, voices = [], hasFi = false, tok = 0, keep = [], listeners = [];
  function pick() {
    try { voices = syn.getVoices() || []; } catch (e) { voices = []; }
    const fi = voices.filter(v => /^fi([-_]|$)/i.test(v.lang || ''));
    /* Apple listet für Finnisch auch Spaßstimmen (Eddy, Flo, Grandma …), die blechern klingen. Satu ist die richtige. */
    const score = v => (/^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox)\b/i.test(v.name) ? -20 : 0) +
      (/satu|noora|harri|heidi|selma/i.test(v.name) ? 6 : 0) + (/premium/i.test(v.name) ? 4 : 0) + (/enhanced|erweitert|verbessert|natural/i.test(v.name) ? 2 : 0) + (/google/i.test(v.name) ? 1 : 0) + (v.localService ? 1 : 0);
    fi.sort((a, b) => score(b) - score(a));
    hasFi = fi.length > 0;
    voice = fi[0] && score(fi[0]) >= 0 ? fi[0] : null;   // sonst entscheidet das Gerät über die Sprache fi-FI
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
    status: () => !syn ? 'none' : voice ? 'ok' : (voices.length && !hasFi) ? 'novoice' : 'unknown',
    voiceName: () => voice ? voice.name : ''
  };
})();

/* ---------- Aufnahme: sich selbst aufnehmen und mit dem Original vergleichen ---------- */
const PLAYER = (function () { try { return new Audio(); } catch (e) { return null; } })();
const REC = (function () {
  const ok = !EMBED && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && PLAYER);
  let rec = null, stream = null, chunks = [], timer = null, url = null;
  function release() { clearTimeout(timer); if (stream) { try { stream.getTracks().forEach(t => t.stop()); } catch (e) { /* egal */ } } stream = null; rec = null; }
  function stop() { try { if (rec && rec.state !== 'inactive') rec.stop(); else release(); } catch (e) { release(); } }
  function abort() { if (rec) rec.onstop = null; stop(); release(); }
  /* Das Mikro wird nur während der Aufnahme gehalten. Sonst spielt das iPhone danach alles leise ab. */
  function start(maxMs, onStop) {
    abort();
    return navigator.mediaDevices.getUserMedia({ audio: true }).then(st => {
      stream = st; chunks = [];
      const r = rec = new MediaRecorder(st);
      r.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      r.onstop = () => {
        const blob = new Blob(chunks, { type: r.mimeType || 'audio/mp4' });
        release();
        if (url) { try { URL.revokeObjectURL(url); } catch (e) { /* egal */ } }
        url = URL.createObjectURL(blob);
        onStop(url);
      };
      r.start();
      timer = setTimeout(stop, maxMs);
    });
  }
  return { ok, start, stop, abort };
})();
function recordRow(maxMs, onDone) {
  if (!REC.ok || S.noMic) return null;
  let live = false, url = null;
  const label = h('span', { text: 'Aufnehmen' });
  const recBtn = h('button', { class: 'pill recb' }, icon('mic'), label);
  const mine = h('button', { class: 'pill', hidden: true }, icon('speaker'), h('span', { text: 'Meine Aufnahme' }));
  const msg = h('p', { class: 'small', 'aria-live': 'polite' });
  const set = on => { live = on; recBtn.classList.toggle('live', on); label.textContent = on ? 'Stopp' : (url ? 'Neu aufnehmen' : 'Aufnehmen'); };
  recBtn.addEventListener('click', () => {
    if (live) { REC.stop(); return; }
    TTS.stop(); try { PLAYER.pause(); } catch (e) { /* egal */ }
    msg.textContent = '';
    REC.start(maxMs, u => { url = u; set(false); mine.hidden = false; msg.textContent = 'Hör dich an und vergleiche mit dem Original.'; onDone && onDone(); })
      .then(() => set(true))
      .catch(err => {
        set(false);
        const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
        msg.textContent = denied ? 'Das Mikro ist für diese App nicht erlaubt. Erlaube es in den Einstellungen und versuch es noch einmal.' : 'Die Aufnahme hat nicht geklappt.';
      });
  });
  mine.addEventListener('click', () => {
    if (!url) return;
    TTS.stop();
    try { PLAYER.src = url; PLAYER.currentTime = 0; const p = PLAYER.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* egal */ }
  });
  return h('div', { class: 'rec' }, h('div', { class: 'row center' }, recBtn, mine), msg);
}

/* ---------- Vollbild-Ebene für Lernrunde, Dialog, Geschichte ---------- */
const ov = $('#run'), ovBody = $('#runBody'), ovFoot = $('#runFoot');
let R = null;                                  // laufende Lernrunde
function openOv(title) {
  ov.setAttribute('aria-label', title); ov.hidden = false; setBar(0);
  OV = { xp: 0, lvl: levelOf(S.xp).n, gotFreeze: false };
  $('#runXp').hidden = true; $('#toast').hidden = true; $('#quit').hidden = true;
}
function closeOv() { TTS.stop(); REC.abort(); R = null; $('#quit').hidden = true; ov.hidden = true; renderAll(); }
function setBar(p) { $('#runBar').style.width = Math.round(Math.max(0, Math.min(1, p)) * 100) + '%'; }
function body(...kids) { ovBody.replaceChildren(...kids.flat(Infinity).filter(Boolean)); ovBody.scrollTop = 0; }
function foot(...kids) { ovFoot.replaceChildren(...kids.flat(Infinity).filter(Boolean)); }
function fill(el, ...kids) { el.replaceChildren(...kids.flat(Infinity).filter(Boolean)); }
/* Dialog, Geschichte und Hörtraining zählen auch als Lerntag */
function countDay() { if (S.start == null) S.start = today(); day().r++; afterActivity(); save(); }
/* Mitten in einer Lernrunde erst nachfragen, damit ein versehentlicher Tipp nichts abbricht */
$('#runClose').addEventListener('click', () => { if (R && R.i > 0 && R.i < R.q.length) $('#quit').hidden = false; else closeOv(); });
$('#quitNo').addEventListener('click', () => { $('#quit').hidden = true; });
$('#quitYes').addEventListener('click', closeOv);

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
/* Was am Ende einer Runde gefeiert wird: XP, Level-Aufstieg, verdienter Freeze */
function rewards() {
  const lv = levelOf(S.xp), up = lv.n > OV.lvl, out = [];
  if (OV.xp) out.push(h('p', { class: 'xpline' }, h('b', { text: '+' + OV.xp + ' XP' }), ' · Level ' + lv.n + ' ', h('span', { class: 'fi', lang: 'fi', text: lv.fi })));
  if (up) out.push(h('div', { class: 'card levelup' }, eyebrow('Neues Level'), h('p', { class: 'fi mid', lang: 'fi', text: lv.n + ' · ' + lv.fi }), h('p', { class: 'de', text: lv.de })));
  if (OV.gotFreeze) out.push(h('p', { class: 'note', text: 'Fünf Tage am Stück: Du hast einen Streak-Freeze verdient. Er rettet deine Serie, wenn du mal einen Tag verpasst.' }));
  if (up) { SFX.level(); confetti(); }
  return out;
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
/* Neue Einträge: erst vorstellen, dann hören, dann selbst sagen */
function lesson(items) {
  const q = [];
  for (let i = 0; i < items.length; i += 5) {
    const batch = items.slice(i, i + 5);
    batch.forEach(it => q.push({ t: 'intro', it }));
    shuffle(batch).forEach(it => q.push({ t: 'L', it, fresh: true }));
    shuffle(batch).forEach(it => q.push({ t: it.k === 's' && tokens(it.fi).length >= 3 ? 'T' : 'S', it, fresh: true }));
  }
  return q;
}
function buildDaily(extra) {
  const D = dayGet(today());
  const q = reviewDue().sort((a, b) => (S.items[b.id].f - S.items[a.id].f) || (S.items[a.id].d - S.items[b.id].d)).slice(0, 24).map(exFor);
  const newW = unlearned(WORDS).slice(0, Math.max(0, S.goal - D.w) + (extra || 0));
  /* Angefangenes zuerst zu Ende bringen, dann Neues */
  return q.concat(lesson(unfinished(WORDS)), lesson(unfinished(SENTS)), lesson(newW), lesson(nextSentences(Math.max(0, 3 - D.s), newW)));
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
  openOv(title);
  R = { q, i: 0, mode, ok: 0, total: 0 };
  step();
}
function step() {
  if (!R) return;
  REC.abort();
  if (R.i >= R.q.length) return finish();
  setBar(R.i / R.q.length);
  const ex = R.q[R.i];
  ({ intro: exIntro, L: exListen, S: exSpeak, T: exTiles })[ex.t](ex);
}
function next() { if (!R) return; R.i++; step(); }
function record(ex, res) {
  R.total++; if (res === 2) R.ok++;
  grade(ex.it, res, ex);
  addXP(ex.retry ? (res === 2 ? 2 : 1) : res === 2 ? (ex.t === 'L' ? 5 : 8) : res === 1 ? 3 : 1);
  const tries = (ex.tries || 0) + 1;
  if (res !== 0 || R.mode === 'check' || tries > 2) return false;
  R.q.splice(Math.min(R.i + 4, R.q.length), 0, { t: ex.t, it: ex.it, retry: true, tries });
  return true;
}

function exIntro(ex) {
  const it = ex.it, isW = it.k === 'w';
  if (learn(it)) addXP(2);
  body(eyebrow((isW ? 'Neues Wort' : 'Neuer Satz') + ' · ' + UNITS[it.u].de),
    h('div', { class: 'card focus' },
      h('p', { class: 'fi ' + (isW ? 'big' : 'mid'), lang: 'fi', text: it.fi }),
      h('p', { class: 'de', text: it.de }),
      audioRow(it.fi),
      recordRow(isW ? 4000 : 8000)),
    h('p', { class: 'hint', text: 'Hör zu und sprich es zwei-, dreimal laut nach.' }),
    IOS && known('w') <= 10 ? h('p', { class: 'note warn', text: 'Kein Ton? Schalte am iPhone den Lautlos-Modus aus. Auf lautlos bleibt die Stimme stumm, auch wenn die Lautstärke oben ist.' }) : null);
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
      if (ok) SFX.ok(); else SFX.no();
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
  const ans = h('div', { class: 'answer', hidden: true }, h('p', { class: 'fi ' + (it.k === 'w' ? 'big' : 'mid'), lang: 'fi', text: it.fi }), audioRow(it.fi));
  const rate = (t, c, res) => h('button', { class: 'btn ' + c, text: t, onclick: () => { if (res === 2) SFX.ok(); record(ex, res); next(); } });
  function show() {
    if (open) return; open = true;
    tip.hidden = true; ans.hidden = false;
    foot(h('div', { class: 'rate' }, rate('Nicht gewusst', 'bad', 0), rate('Fast', 'warn', 1), rate('Gewusst', 'good', 2)));
  }
  body(eyebrow('Sprechen · Sag es laut auf Finnisch'),
    h('div', { class: 'card focus' }, h('p', { class: 'de big', text: it.de }), tip, recordRow(it.k === 'w' ? 4000 : 8000, show), ans),
    h('p', { class: 'hint', text: 'Erst laut sagen, dann auflösen und ehrlich bewerten.' }));
  foot(h('button', { class: 'btn ghost', text: 'Tipp', onclick: () => { tip.hidden = false; } }),
    h('button', { class: 'btn', text: 'Auflösen', onclick: () => { REC.abort(); show(); TTS.say(it.fi); } }));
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
  const share = R.total ? Math.round(100 * R.ok / R.total) : 100, mode = R.mode;
  if (mode === 'check') {
    addXP(20);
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
      h('div', { class: 'card' }, h('p', { class: 'lead', text: cmp })), rewards());
    SFX.win();
  } else {
    const D = day(), cu = curUnit();
    const goalNow = D.w >= S.goal && D.s >= 3 && !D.bonus;
    if (goalNow) { D.bonus = 1; addXP(20); }
    const head = goalNow ? 'Tagesziel geschafft!' : mode === 'weak' ? 'Fehler trainiert' : 'Runde geschafft';
    body(h('div', { class: 'cheer' }, mascot('cheer', 96)),
      eyebrow('Hyvää työtä · Gute Arbeit'), h('h1', { text: head }), rewards(),
      h('div', { class: 'stats' },
        statTile(D.w + ' / ' + S.goal, 'neue Wörter heute'),
        statTile(D.s + ' / 3', 'neue Sätze heute'),
        statTile(share + ' %', 'in dieser Runde richtig'),
        statTile(days(streak()), 'in Folge')),
      checkState().due ? h('button', { class: 'note call', onclick: startCheck }, h('span', { text: 'Dein Fortschritts-Check ist dran' }), icon('arrow')) : null,
      h('p', { class: 'hint', text: 'Jetzt das Gelernte im Gespräch benutzen:' }),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', text: 'Dialog üben', onclick: () => { R = null; openDialog(pickUnit(S.dlg, cu), 'talk'); } }),
        h('button', { class: 'btn ghost', text: 'Geschichte hören', onclick: () => { R = null; openStory(pickUnit(S.st, cu)); } })));
    SFX.win();
    if (goalNow) confetti();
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
    TTS.stop(); REC.abort(); setBar(0);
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
    TTS.stop(); REC.abort(); setBar(0);
    let i = 0, mine = 0, ok = 0;
    const chat = h('div', { class: 'chat' });
    const prompt = h('div', { class: 'card focus', hidden: true });
    const add = l => { const b = bubble(l[0], l[1], l[2]); chat.append(b); b.scrollIntoView({ block: 'nearest' }); };
    body(seg('talk'), h('p', { class: 'hint', text: d.de + ' Du sprichst Johannas Sätze.' }), chat, prompt);
    function turn() {
      REC.abort(); setBar(i / d.l.length);
      if (i >= d.l.length) return end();
      const l = d.l[i], fi = l[1], de = l[2];
      if (l[0] === 'p') {
        prompt.hidden = true; add(l);
        TTS.say(fi, { pitch: 0.92 });
        foot(h('button', { class: 'btn ghost', text: 'Nochmal hören', onclick: () => TTS.say(fi, { pitch: 0.92 }) }), nextBtn(() => { i++; turn(); }));
        return;
      }
      mine++;
      let open = false;
      const tip = h('p', { class: 'hint', hidden: true, text: mask(fi) });
      const ans = h('div', { class: 'answer', hidden: true }, h('p', { class: 'fi mid', lang: 'fi', text: fi }), audioRow(fi, { pitch: 1.12 }));
      const rate = res => {
        const it = ITEM['s|' + fi];
        if (res === 2) { ok++; SFX.ok(); }
        if (it && (res === 0 || S.items[it.id])) grade(it, res, { retry: res === 2 });
        addXP(res === 2 ? 4 : 1);
        prompt.hidden = true; add(l);
        i++; turn();
      };
      const show = () => {
        if (open) return; open = true;
        tip.hidden = true; ans.hidden = false;
        foot(h('button', { class: 'btn bad', text: 'Nochmal üben', onclick: () => rate(0) }), h('button', { class: 'btn good', text: 'Konnte ich', onclick: () => rate(2) }));
      };
      fill(prompt, eyebrow('Du bist dran · Sag auf Finnisch'), h('p', { class: 'de mid', text: de }), tip, recordRow(8000, show), ans);
      prompt.hidden = false; prompt.scrollIntoView({ block: 'nearest' });
      foot(h('button', { class: 'btn ghost', text: 'Tipp', onclick: () => { tip.hidden = false; } }),
        h('button', { class: 'btn', text: 'Auflösen', onclick: () => { REC.abort(); show(); TTS.say(fi, { pitch: 1.12 }); } }));
    }
    function end() {
      S.dlg[u.id] = (S.dlg[u.id] || 0) + 1; addXP(10); countDay();
      fill(prompt, mascot('cheer', 72), eyebrow('Dialog geschafft'), h('p', { class: 'de mid', text: ok + ' von ' + mine + ' Sätzen gekonnt' }),
        h('p', { class: 'hint', text: ok < mine ? 'Die anderen Sätze landen in deinem Fehler-Training.' : 'Stark. Alle Sätze saßen.' }), rewards());
      prompt.hidden = false; prompt.scrollIntoView({ block: 'nearest' });
      SFX.win();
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
        if (o.ok) { SFX.ok(); addXP(5); } else SFX.no();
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
    S.st[u.id] = { b: Math.max(r.b, score), n: r.n + 1 }; addXP(5); countDay();
    body(h('div', { class: 'cheer' }, mascot(score === s.q.length ? 'cheer' : 'happy', 88)),
      eyebrow('Hörgeschichte · ' + s.de), h('h1', { text: score + ' von ' + s.q.length + ' richtig' }),
      h('p', { class: 'lead', text: score === s.q.length ? 'Alles verstanden. Hör die Geschichte morgen noch einmal ohne Text.' : 'Hör noch einmal zu und lies diesmal mit. Danach klappt es.' }), rewards());
    SFX.win();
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
        if (good) { ok++; SFX.ok(); addXP(2); } else SFX.no();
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
    S.pron = Math.max(S.pron || 0, ok); countDay();
    body(eyebrow('Hörtraining'), h('h1', { text: ok + ' von ' + N + ' richtig' }),
      h('p', { class: 'lead', text: 'Kurze und lange Laute auseinanderzuhalten ist der halbe Weg zur guten Aussprache.' }), rewards());
    SFX.win();
    foot(h('button', { class: 'btn ghost', text: 'Nochmal', onclick: () => { n = 0; ok = 0; round(); } }), nextBtn(closeOv, 'Fertig'));
  }
  round();
}

/* ---------- Lernpfad: jede Station ist ein Häppchen des Themas ---------- */
function curUnit() { const nx = WORDS.find(it => !fin(it)); return nx ? nx.u : UNITS.length - 1; }
function timesDone(store, ui) { const r = store[UNITS[ui].id]; return !r ? 0 : typeof r === 'number' ? r : r.n; }
function pickUnit(store, cu) {
  let best = 0, bestN = Infinity;
  for (let i = 0; i <= cu; i++) { const n = timesDone(store, i); if (n < bestN) { bestN = n; best = i; } }
  return best;
}
function stationsOf(ui) {
  const W = WORDS.filter(it => it.u === ui), X = SENTS.filter(it => it.u === ui), out = [];
  const k = Math.max(1, Math.round(W.length / 5)), half = Math.ceil(X.length / 2);
  for (let i = 0; i < k; i++) out.push({ type: 'w', icon: 'abc', label: 'Wörter ' + (i + 1), items: W.slice(Math.floor(i * W.length / k), Math.floor((i + 1) * W.length / k)) });
  out.push({ type: 's', icon: 'lines', label: 'Sätze 1', items: X.slice(0, half) });
  out.push({ type: 'd', icon: 'chat', label: 'Dialog' });
  if (X.length > half) out.push({ type: 's', icon: 'lines', label: 'Sätze 2', items: X.slice(half) });
  out.push({ type: 'h', icon: 'ear', label: 'Geschichte' });
  out.forEach(s => { s.ui = ui; s.done = s.type === 'd' ? timesDone(S.dlg, ui) > 0 : s.type === 'h' ? timesDone(S.st, ui) > 0 : s.items.every(fin); });
  return out;
}
function startStation(st) {
  if (st.type === 'd') return openDialog(st.ui, 'talk');
  if (st.type === 'h') return openStory(st.ui);
  /* Offene Station: alles, was noch nicht fertig ist. Fertige Station: die ganze Lektion noch einmal von vorn. */
  const open = st.items.filter(it => !fin(it));
  startRun(lesson(open.length ? open : st.items), 'path', UNITS[st.ui].de);
}
const SHIFT = [0, 46, 66, 46, 0, -46, -66, -46];
function renderPfad() {
  const cu = curUnit(), kids = [];
  let idx = 0, nowSet = false;
  UNITS.forEach((u, ui) => {
    const sts = stationsOf(ui), locked = ui > cu, doneN = sts.filter(s => s.done).length;
    kids.push(h('div', { class: 'unitHead' + (locked ? ' locked' : '') },
      h('span', { class: 'n', text: String(ui + 1) }),
      h('span', { class: 'tx' }, h('span', { class: 'fi', lang: 'fi', text: u.fi }), h('span', { class: 'de', text: u.de })),
      locked ? icon('lock') : h('span', { class: 'badge' + (doneN === sts.length ? '' : ' todo'), text: doneN + ' / ' + sts.length })));
    kids.push(h('div', { class: 'stations' }, sts.map(st => {
      const now = !locked && !st.done && !nowSet;
      if (now) nowSet = true;
      const b = h('button', { class: 'station' + (st.done ? ' done' : '') + (now ? ' now' : '') + (locked ? ' locked' : ''), 'aria-label': st.label + ', ' + u.de + (st.done ? ', erledigt' : locked ? ', gesperrt' : '') },
        now ? h('span', { class: 'go', text: 'Start' }) : null,
        h('span', { class: 'dot' }, icon(locked ? 'lock' : st.done ? 'check' : st.icon)),
        h('span', { class: 'lab', text: st.label }));
      b.style.setProperty('--dx', SHIFT[idx++ % SHIFT.length] + 'px');
      b.addEventListener('click', () => { if (locked) toast('Erst Thema ' + (cu + 1) + ' abschließen: alle Wörter-Stationen.'); else startStation(st); });
      return b;
    })));
  });
  $('#path').replaceChildren(...kids);
}
let toastT = null;
function toast(text) { const t = $('#toast'); t.textContent = text; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600); }

/* ---------- Ansichten ---------- */
function renderHeader() {
  const n = streak(), lv = levelOf(S.xp);
  $('#streakN').textContent = String(n);
  $('#streak').classList.toggle('on', active(today()));
  $('#streak').setAttribute('aria-label', days(n) + ' in Folge');
  $('#lvl').textContent = 'Lv ' + lv.n;
}
function renderHeute() {
  const t = today(), D = dayGet(t), due = reviewDue().length, leftW = unlearned(WORDS).length, leftS = unlearned(SENTS).length;
  const half = unfinished(WORDS).length + unfinished(SENTS).length;
  const d = dateOf(t), cu = curUnit(), u = UNITS[cu], ck = checkState(), n = streak(), lv = levelOf(S.xp);
  $('#dateLine').textContent = FI_DAYS[d.getDay()] + ' · ' + d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#mW').textContent = D.w + ' / ' + S.goal; $('#mWb').style.width = pct(D.w, S.goal);
  $('#mS').textContent = D.s + ' / 3'; $('#mSb').style.width = pct(D.s, 3);
  $('#mR').textContent = due ? due + ' fällig' : (D.r ? 'erledigt' : 'nichts fällig'); $('#mRb').style.width = due ? pct(D.r, D.r + due) : (D.r ? '100%' : '0%');
  const open = due > 0 || half > 0 || (D.w < S.goal && leftW > 0) || (D.s < 3 && leftS > 0);
  const started = (D.w + D.s + D.r) > 0;
  $('#goBtn').hidden = !open;
  $('#goBtn').textContent = started ? 'Weiter lernen' : 'Lernen starten';
  $('#doneLine').hidden = open;
  $('#extraRow').hidden = open;
  $('#moreBtn').hidden = leftW === 0;
  $('#checkCall').hidden = !ck.due;

  /* Norppa und ihr Satz des Tages */
  let mood = 'happy', say;
  if (S.start == null) say = 'Moi! Ich bin Norppa, eine Robbe vom Saimaa-See. Wir lernen zusammen Finnisch.';
  else if (S.fzNote && S.fzNote.day === t) say = 'Ein Streak-Freeze hat deine Serie gerettet. Heute geht es weiter.';
  else if (!open) { mood = 'cheer'; say = 'Tagesziel geschafft. Hyvä! Wir sehen uns morgen.'; }
  else if (half) say = 'Eine Lektion ist noch offen. Machen wir sie zusammen fertig?';
  else if (started) say = D.w < S.goal ? 'Weiter so. Dir fehlen noch ' + (S.goal - D.w) + ' Wörter bis zum Tagesziel.' : 'Fast geschafft. Nur noch ein bisschen.';
  else if (n > 0) say = days(n) + ' in Folge. Heute kommt Tag ' + (n + 1) + '.';
  else if (due) { mood = 'sleep'; say = 'Da bist du ja wieder. ' + due + ' Wiederholungen warten, ganz entspannt.'; }
  else say = 'Kurz fünf Minuten? Dann startet heute deine Serie.';
  $('#mascot').replaceChildren(mascot(mood, 84));
  $('#say').textContent = say;

  /* Wochenleiste */
  const dow = (d.getDay() + 6) % 7;             // Montag = 0
  $('#week').replaceChildren(...[0, 1, 2, 3, 4, 5, 6].map(i => {
    const nn = t - dow + i, on = active(nn), ice = !on && !!S.frozen[nn];
    return h('span', { class: 'wd' + (on ? ' on' : ice ? ' ice' : '') + (nn === t ? ' today' : '') },
      h('i', null, on ? icon('check') : ice ? icon('snow') : null), FI_SHORT[(i + 1) % 7]);
  }));
  $('#streakLine').textContent = (n ? days(n) + ' in Folge' : 'Noch keine Serie') + ' · ' + S.freeze + (S.freeze === 1 ? ' Streak-Freeze' : ' Streak-Freezes');

  $('#lvName').textContent = 'Level ' + lv.n + ' · ' + lv.fi; $('#lvDe').textContent = lv.de;
  $('#lvBar').style.width = pct(lv.into, lv.span); $('#lvXp').textContent = lv.into + ' / ' + lv.span + ' XP';

  const di = pickUnit(S.dlg, cu), si = pickUnit(S.st, cu);
  $('#dlgCard').dataset.u = di; $('#dlgFi').textContent = UNITS[di].fi; $('#dlgDe').textContent = UNITS[di].d.de;
  $('#stCard').dataset.u = si; $('#stFi').textContent = UNITS[si].st.fi; $('#stDe').textContent = UNITS[si].st.de;
  const inU = u.w.filter(w => fin(ITEM['w|' + w[0]])).length;
  $('#uEye').textContent = 'Lernpfad · Thema ' + (cu + 1) + ' von ' + UNITS.length;
  $('#uFi').textContent = u.fi; $('#uDe').textContent = u.de;
  $('#uBar').style.width = pct(inU, u.w.length); $('#uCnt').textContent = inU + ' von ' + u.w.length + ' Wörtern';
  $('#howCard').hidden = S.start != null;
  renderSetup(); renderVoice();
}
function renderVoice() {
  const st = TTS.status(), w = $('#voiceWarn');
  w.hidden = st === 'ok' || st === 'unknown';
  if (st === 'none') w.textContent = 'Dieser Browser kann nicht vorlesen. Öffne die Seite in Safari oder Chrome.';
  if (st === 'novoice') w.textContent = 'Auf diesem Gerät fehlt eine finnische Stimme. iPhone und iPad: in den Einstellungen unter Bedienungshilfen bei den Vorlese-Stimmen Finnisch laden.';
  const line = $('#voiceLine');
  if (line) line.textContent = (st === 'ok' ? 'Stimme: ' + TTS.voiceName() : st === 'none' ? 'Vorlesen wird hier nicht unterstützt.' : st === 'novoice' ? 'Keine finnische Stimme gefunden.' : 'Stimme: Standard des Geräts') + ' · Hörst du nichts? Lautstärke hoch und Lautlos-Modus aus: Auf lautlos bleibt die Stimme am iPhone stumm.';
}
function listRow(n, fi, de, badge, fn) {
  return h('button', { class: 'item', onclick: fn }, h('span', { class: 'n', text: String(n) }),
    h('span', { class: 'tx' }, h('span', { class: 'fi', lang: 'fi', text: fi }), h('span', { class: 'de', text: de })), badge);
}
let uebenTab = 'dlg';
function renderUeben() {
  const cu = curUnit();
  $('#segDlg').classList.toggle('on', uebenTab === 'dlg'); $('#segSt').classList.toggle('on', uebenTab === 'st');
  $('#dlgList').hidden = uebenTab !== 'dlg'; $('#stList').hidden = uebenTab !== 'st';
  $('#uebenLead').textContent = uebenTab === 'dlg' ? 'Erst zuhören, dann übernimmst du Johannas Rolle und sprichst ihre Sätze laut.' : 'Hör zu, lies bei Bedarf mit und beantworte danach drei Fragen.';
  $('#dlgList').replaceChildren(...UNITS.map((u, i) => {
    const n = timesDone(S.dlg, i);
    const badge = n ? h('span', { class: 'badge', text: n + '× geübt' }) : i <= cu ? h('span', { class: 'badge todo', text: 'passt jetzt' }) : null;
    return listRow(i + 1, u.fi, u.d.de, badge, () => openDialog(i));
  }));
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
  const t = today(), ck = checkState(), weak = weakItems(), lv = levelOf(S.xp), solid = Object.keys(S.items).filter(id => ITEM[id] && S.items[id].b >= 4).length;
  const kids = [];
  kids.push(h('p', { class: 'eyebrow', text: 'Edistyminen · Fortschritt' }), h('h1', { text: 'So weit bist du' }));
  kids.push(h('div', { class: 'stats' },
    statTile(known('w'), 'von ' + WORDS.length + ' Wörtern gelernt'),
    statTile(known('s'), 'Sätze gelernt'),
    statTile(solid, 'sitzen schon sicher'),
    statTile(streak(), 'Tage in Folge'),
    statTile(S.xp, 'XP · Level ' + lv.n + ' ' + lv.fi),
    statTile(S.freeze, S.freeze === 1 ? 'Streak-Freeze bereit' : 'Streak-Freezes bereit')));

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

  /* Einstellungen */
  const goalSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Neue Wörter pro Tag' }, [5, 10, 15, 20].map(g =>
    h('button', { class: S.goal === g ? 'on' : '', text: String(g), onclick: () => { S.goal = g; save(); renderAll(); } })));
  const slowBtn = h('button', { class: 'pill' + (S.slow ? ' on' : ''), text: 'Langsamer vorlesen: ' + (S.slow ? 'an' : 'aus'), onclick: () => { S.slow = !S.slow; save(); renderAll(); } });
  const sndBtn = h('button', { class: 'pill' + (S.sound ? ' on' : ''), text: 'Töne: ' + (S.sound ? 'an' : 'aus'), onclick: () => { S.sound = !S.sound; save(); renderAll(); if (S.sound) SFX.ok(); } });
  const out = h('textarea', { id: 'backupOut', readonly: true, 'aria-label': 'Dein Sicherungscode', hidden: true });
  const inp = h('textarea', { id: 'backupIn', 'aria-label': 'Sicherungscode einfügen', placeholder: 'Code vom anderen Gerät hier einfügen' });
  const msg = h('p', { class: 'small', 'aria-live': 'polite' });
  const resetRow = h('div', { class: 'row' });
  const askReset = () => resetRow.replaceChildren(
    h('button', { class: 'btn bad', text: 'Ja, alles löschen', onclick: () => { const p = S.push; S = fresh(); S.push = p; save(); renderAll(); } }),
    h('button', { class: 'btn ghost', text: 'Abbrechen', onclick: () => resetRow.replaceChildren(resetBtn) }));
  const resetBtn = h('button', { class: 'btn ghost', text: 'Fortschritt zurücksetzen', onclick: askReset });
  resetRow.append(resetBtn);
  kids.push(h('div', { class: 'card' }, h('h2', { text: 'Einstellungen' }),
    h('p', { class: 'small', text: 'Neue Wörter pro Tag' }), goalSeg,
    h('div', { class: 'row' }, slowBtn, sndBtn, h('button', { class: 'pill', text: 'Ton testen', onclick: testSound })),
    h('p', { class: 'small', id: 'voiceLine' }),
    pushSettings(),
    h('details', { class: 'more' }, h('summary', { text: 'Fortschritt sichern oder auf ein anderes Gerät mitnehmen' }),
      h('p', { class: 'small', text: 'Dein Fortschritt liegt nur in dieser App auf diesem Gerät. Mit dem Code holst du ihn aufs iPad oder sicherst ihn.' }),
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
function exportCode() { const o = Object.assign({}, S); delete o.push; delete o.pinged; return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
function importCode(str) {
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(String(str).replace(/\s+/g, '')))));
    if (!o || typeof o !== 'object' || typeof o.items !== 'object') return false;
    const p = S.push; adopt(o); S.push = p; save();
    return true;
  } catch (e) { return false; }
}
function testSound() { SFX.ok(); TTS.say('Tervetuloa! Hauska tutustua.'); }
function renderAll() { renderHeader(); renderHeute(); renderPfad(); renderUeben(); renderAussprache(); renderFortschritt(); }

/* ---------- Installieren und Push-Erinnerungen ---------- */
/* Die App liegt auf GitHub Pages, der kleine Erinnerungs-Server auf Netlify. */
const API = 'https://meek-liger-668c09.netlify.app/api/push';
let backend = null;                            // null = noch nicht geprüft
const SECURE = location.protocol === 'https:' || location.hostname === 'localhost';
const PUSH_OK = !EMBED && SECURE && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
let installEvt = null;
function hourSelect(id, val) {
  const s = h('select', { id, 'aria-label': 'Uhrzeit der Erinnerung' });
  for (let i = 6; i <= 22; i++) s.append(h('option', { value: String(i), selected: i === val, text: (i < 10 ? '0' : '') + i + ':00 Uhr' }));
  return s;
}
function b64ToBytes(b64) {
  const pad = '='.repeat((4 - b64.length % 4) % 4), raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
/* text/plain hält die Anfrage „einfach“, der Browser fragt dann nicht erst per OPTIONS nach */
const post = (op, data) => fetch(API + '?op=' + op, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(data) }).then(r => r.json().then(j => { if (!r.ok) { const e = new Error(j.error || j.detail || ('Fehler ' + r.status)); e.status = r.status; e.info = j; throw e; } return j; }));
/* Muss direkt aus einem Tipp heraus starten: Die Erlaubnis-Frage kommt zuerst. */
function enablePush(hour) {
  return Promise.resolve(Notification.requestPermission()).then(perm => {
    if (perm !== 'granted') { const e = new Error('denied'); e.denied = true; throw e; }
    return Promise.all([navigator.serviceWorker.ready, fetch(API + '?op=key').then(r => r.json())]);
  }).then(([reg, k]) => {
    const opts = { userVisibleOnly: true, applicationServerKey: b64ToBytes(k.key) };
    return reg.pushManager.subscribe(opts).catch(() => reg.pushManager.getSubscription().then(old => (old ? old.unsubscribe() : null)).then(() => reg.pushManager.subscribe(opts)));
  }).then(sub => post('subscribe', { sub: sub.toJSON(), tz: Intl.DateTimeFormat().resolvedOptions().timeZone, hour, today: isoDay(), done: active(today()) }))
    .then(j => { S.push = { id: j.id, hour: j.hour, on: true }; if (active(today())) S.pinged = isoDay(); save(); return j; });
}
/* Ist der Erinnerungs-Server erreichbar? Erst dann werden Erinnerungen angeboten. */
function probeBackend() {
  if (!PUSH_OK || (IOS && !STANDALONE)) return;
  const ctl = window.AbortController ? new AbortController() : null;
  const timer = setTimeout(() => { if (ctl) ctl.abort(); }, 7000);
  fetch(API + '?op=key', ctl ? { signal: ctl.signal } : undefined).then(r => (r.ok ? r.json() : null)).then(j => !!(j && j.key)).catch(() => false)
    .then(ok => { clearTimeout(timer); if (ok !== backend) { backend = ok; if (started && ov.hidden) renderAll(); } });
}
function disablePush() {
  const id = S.push && S.push.id;
  S.push = null; save();
  const a = id ? post('off', { id }).catch(() => {}) : Promise.resolve();
  const b = 'serviceWorker' in navigator ? navigator.serviceWorker.ready.then(reg => reg.pushManager.getSubscription()).then(s => (s ? s.unsubscribe() : null)).catch(() => {}) : Promise.resolve();
  return Promise.all([a, b]);
}
function pingDone() {
  if (!PUSH_OK || !S.push || !S.push.id || S.pinged === isoDay() || !active(today())) return;
  const dayStr = isoDay();
  post('done', { id: S.push.id, day: dayStr }).then(() => { S.pinged = dayStr; save(); }).catch(e => { if (e && e.status === 404) { S.push = null; save(); } });
}
function badge() {
  try { if (!EMBED && navigator.setAppBadge) { if (active(today())) navigator.clearAppBadge(); else navigator.setAppBadge(1); } } catch (e) { /* egal */ }
}
function pushError(e) {
  if (e && e.denied) return 'Mitteilungen sind für Suomi ausgeschaltet. iPhone: Einstellungen › Mitteilungen › Suomi › erlauben.';
  return 'Das hat nicht geklappt' + (e && e.message ? ' (' + e.message + ')' : '') + '. Bist du online? Versuch es gleich noch einmal.';
}
/* Karten auf der Startseite: erst installieren, dann Erinnerungen einschalten */
function renderSetup() {
  const inst = $('#installCard'), pc = $('#pushCard');
  inst.hidden = EMBED || STANDALONE || !(IOS || installEvt);
  $('#installIos').hidden = !IOS; $('#installBtn').hidden = IOS || !installEvt;
  $('#installTitle').textContent = IOS ? 'Als App aufs iPhone holen' : 'Als App installieren';
  pc.hidden = !PUSH_OK || backend !== true || (IOS && !STANDALONE) || !!(S.push && S.push.on) || S.start == null;
}
function pushSettings() {
  const box = h('div', { class: 'pushset' }, h('p', { class: 'small', text: 'Erinnerungen' }));
  const msg = h('p', { class: 'small', 'aria-live': 'polite' });
  if (EMBED) { box.append(h('p', { class: 'small', text: 'Erinnerungen gibt es in der installierten App.' })); return box; }
  if (!PUSH_OK || (IOS && !STANDALONE)) { box.append(h('p', { class: 'small', text: IOS && !STANDALONE ? 'Installiere die App zuerst auf dem Home-Bildschirm. Danach kannst du hier Erinnerungen einschalten.' : 'Dieses Gerät unterstützt hier keine Mitteilungen.' })); return box; }
  if (backend !== true && !(S.push && S.push.on)) { box.append(h('p', { class: 'small', text: 'Die Erinnerungen werden gerade noch eingerichtet. Sobald sie bereit sind, tauchen sie hier und auf der Startseite von selbst auf.' })); return box; }
  const sel = hourSelect('pushHour', (S.push && S.push.hour) || 18);
  if (S.push && S.push.on) {
    sel.addEventListener('change', () => { enablePush(+sel.value).then(j => { msg.textContent = 'Gespeichert: täglich um ' + j.hour + ':00 Uhr, falls du noch nicht gelernt hast.'; }).catch(e => { msg.textContent = pushError(e); }); });
    box.append(h('div', { class: 'row' }, sel,
      h('button', { class: 'pill', text: 'Test-Nachricht', onclick: () => { msg.textContent = 'Wird gesendet …'; post('test', { id: S.push.id }).then(() => { msg.textContent = 'Gesendet. Sie sollte in ein paar Sekunden erscheinen.'; }).catch(e => { msg.textContent = 'Der Test ging nicht durch' + (e.info && e.info.status ? ' (Antwort ' + e.info.status + ')' : '') + '. Schalte die Erinnerungen einmal aus und wieder ein.'; }); } }),
      h('button', { class: 'pill', text: 'Ausschalten', onclick: () => disablePush().then(renderAll) })),
      h('p', { class: 'small', text: 'Du bekommst eine Erinnerung zur gewählten Zeit und abends eine zweite, wenn die Serie auf dem Spiel steht. Hast du schon gelernt, bleibt es still.' }), msg);
  } else {
    box.append(h('div', { class: 'row' }, sel, h('button', { class: 'pill on', text: 'Einschalten', onclick: () => { enablePush(+sel.value).then(renderAll).catch(e => { msg.textContent = pushError(e); }); } })), msg);
  }
  return box;
}

/* ---------- Navigation ---------- */
const VIEWS = ['heute', 'pfad', 'ueben', 'aussprache', 'fortschritt'];
function route() {
  let v = (location.hash || '').slice(1);
  if (VIEWS.indexOf(v) < 0) v = 'heute';
  VIEWS.forEach(n => { $('#v-' + n).hidden = n !== v; });
  document.querySelectorAll('.tabs a').forEach(a => { const on = a.dataset.v === v; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('#main').scrollTop = 0;
  if (v === 'pfad') { const now = $('#path .station.now'); if (now) now.scrollIntoView({ block: 'center' }); }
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
$('#segDlg').addEventListener('click', () => { uebenTab = 'dlg'; renderUeben(); });
$('#segSt').addEventListener('click', () => { uebenTab = 'st'; renderUeben(); });
$('#pushGo').addEventListener('click', () => {
  const msg = $('#pushMsg'); msg.textContent = '';
  enablePush(+$('#pushHourHome').value).then(() => { renderAll(); toast('Erinnerungen sind an.'); }).catch(e => { msg.textContent = pushError(e); });
});
$('#installBtn').addEventListener('click', () => { if (installEvt) { installEvt.prompt(); installEvt = null; renderSetup(); } });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderSetup(); });
TTS.onChange(renderVoice);

/* ---------- Start ---------- */
let started = false, lastDay = today();
function start(d) {
  if (started) return; started = true;
  load();
  if (d && typeof d.items === 'object' && (d.ts || 0) > (S.ts || 0)) adopt(d);
  applyFreezes();
  $('#pushHourSlot').replaceChildren(hourSelect('pushHourHome', 18));
  route(); renderAll(); badge();
  idbOpen().then(db => { idb = db; return idbGet(); }).then(raw => {
    if (raw) {
      try {
        const o = JSON.parse(raw);
        if ((o.ts || 0) > (S.ts || 0) && ov.hidden) { adopt(o); try { localStorage.setItem(KEY, raw); } catch (e) { /* egal */ } applyFreezes(); renderAll(); }
      } catch (e) { /* egal */ }
    }
    if (S.ts) idbPut(JSON.stringify(S));
    pingDone();
  });
  if (!EMBED && SECURE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  try { if (!EMBED && navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* egal */ }
  probeBackend();
}
/* Neuer Tag, während die App offen war: Serie und Anzeige auffrischen */
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !started) return;
  if (today() !== lastDay) { lastDay = today(); applyFreezes(); if (ov.hidden) renderAll(); }
  badge(); pingDone();
  if (backend !== true) probeBackend();
});
const hot = window.claude && window.claude.hot;
try { if (hot && hot.snapshot) hot.snapshot(() => S); } catch (e) { /* egal */ }
if (hot && hot.ready) { try { hot.ready(start); } catch (e) { start({}); } setTimeout(() => start({}), 1200); }
else start((hot && hot.data) || {});
})();
