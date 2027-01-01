/* Service Worker: hält die App offline verfügbar und zeigt die Push-Erinnerungen an.
   Bei jeder neuen Version VERSION hochzählen, dann holt sich das Handy die neuen Dateien. */
const VERSION = 'suomi-v2-4';
/* Relative Pfade: Die App darf in einem Unterordner liegen (GitHub Pages). */
const SHELL = ['./', 'index.html', 'app.js', 'data.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'apple-touch-icon.png'];
const here = file => new URL(file, self.registration.scope).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.indexOf('suomi-') === 0 && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Eigene Dateien: erst Netz (damit Updates ankommen), nach 3,5 s oder offline der gespeicherte Stand. */
function fresh(req) {
  return new Promise(resolve => {
    let settled = false;
    const fallback = () => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match(here('index.html')));
    const timer = setTimeout(() => { if (!settled) { settled = true; resolve(fallback()); } }, 3500);
    fetch(req.url, { cache: 'no-cache' }).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      clearTimeout(timer);
      if (!settled) { settled = true; resolve(res); }
    }).catch(() => { clearTimeout(timer); if (!settled) { settled = true; resolve(fallback()); } });
  });
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin) {
    if (u.pathname.indexOf('/api/') >= 0 || u.pathname.indexOf('/.netlify/') >= 0) return;
    if (u.href.indexOf(self.registration.scope) !== 0) return;
    e.respondWith(fresh(req));
  } else if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res;
    })));
  }
});

/* ---------- Push ---------- */
function readState() {
  return new Promise(resolve => {
    try {
      const open = indexedDB.open('suomi-johanna', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('kv');
      open.onerror = () => resolve(null);
      open.onsuccess = () => {
        try {
          const q = open.result.transaction('kv').objectStore('kv').get('state');
          q.onsuccess = () => { try { resolve(q.result ? JSON.parse(q.result) : null); } catch (e) { resolve(null); } };
          q.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
      };
    } catch (e) { resolve(null); }
  });
}
function facts(S) {
  if (!S || !S.days) return null;
  const d = new Date(), today = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
  const act = n => { const D = S.days[n]; return (D && (D.w + D.s + D.r) > 0) || (S.frozen && S.frozen[n]); };
  let streak = 0, n = act(today) ? today : today - 1;
  while (act(n)) { streak++; n--; }
  let due = 0;
  for (const id in (S.items || {})) if (S.items[id].d <= today) due++;
  return { done: !!act(today), streak, due, goal: S.goal || 10, freeze: S.freeze || 0 };
}
function wording(type, f) {
  if (type === 'test') return ['Push funktioniert', 'Ab jetzt erinnert dich Norppa ans Lernen.'];
  if (f && f.done) return ['Hyvä! Heute zählt schon', 'Dein Streak steht bei ' + f.streak + (f.streak === 1 ? ' Tag.' : ' Tagen.') + ' Bis morgen.'];
  const day = new Date().getDate();
  if (type === 'streak') {
    if (f && f.streak > 0) return [f.streak + (f.streak === 1 ? ' Tag' : ' Tage') + ' in Folge', f.freeze > 0 ? 'Fünf Minuten reichen, dann bleibt dein Freeze im Schrank.' : 'Fünf Minuten reichen, damit die Serie hält.'];
    return ['Noch fünf Minuten Finnisch?', 'Dann beginnt heute deine Serie.'];
  }
  const lines = [
    ['Moi! Zeit für Finnisch', f && f.due ? f.due + ' Wiederholungen und ' + f.goal + ' neue Wörter warten.' : (f ? f.goal : 10) + ' neue Wörter warten auf dich.'],
    ['Norppa fragt: Mitä kuuluu?', 'Ein Dialog und ein paar Wörter, mehr braucht es heute nicht.'],
    ['Päivän suomi', f && f.streak > 0 ? 'Tag ' + (f.streak + 1) + ' deiner Serie wartet.' : 'Heute ist ein guter Tag zum Anfangen.']
  ];
  return lines[day % lines.length];
}
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = {}; }
  e.waitUntil(readState().then(S => {
    const f = facts(S), w = wording(d.t || 'remind', f);
    try { if (self.navigator.setAppBadge) { if (f && f.done) self.navigator.clearAppBadge(); else self.navigator.setAppBadge(1); } } catch (err) { /* egal */ }
    return self.registration.showNotification(w[0], { body: w[1], icon: here('icons/icon-192.png'), badge: here('icons/icon-192.png'), tag: 'suomi', renotify: true });
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow(self.registration.scope);
  }));
});
