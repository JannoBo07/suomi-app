/* Push-Erinnerungen: Abos liegen in Netlify Blobs, der Schlüssel (VAPID) wird beim ersten Aufruf erzeugt.
   Es gibt keine Konten: Ein Abo wird nur über die Kennung gefunden, die das Gerät selbst bekommt. */
import webpush from 'web-push';
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';

export const store = () => getStore({ name: 'suomi', consistency: 'strong' });
export const subId = endpoint => createHash('sha256').update(String(endpoint)).digest('hex').slice(0, 32);
const key = id => 'sub/' + id;

export async function vapid() {
  const s = store();
  let k = await s.get('vapid', { type: 'json' });
  if (!k) {
    k = webpush.generateVAPIDKeys();
    await s.setJSON('vapid', k);
    k = (await s.get('vapid', { type: 'json' })) || k;
  }
  return k;
}

/* Ortszeit des Geräts: Datum und volle Stunde */
export function localTime(tz, now = new Date()) {
  let parts;
  try {
    parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  } catch (e) {
    parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  }
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  return { date: p.year + '-' + p.month + '-' + p.day, hour: Number(p.hour) % 24 };
}

/* Welche Nachricht ist jetzt dran? remind = zur Wunschzeit, streak = später am Abend, sonst nichts. */
export function dueType(rec, now = new Date()) {
  const { date, hour } = localTime(rec.tz, now);
  if (rec.on === false || rec.doneDay === date) return null;
  const late = rec.hour <= 18 ? 21 : rec.hour <= 20 ? 22 : null;
  if (hour >= rec.hour && hour <= rec.hour + 1 && rec.sentRemind !== date) return { type: 'remind', date };
  if (late != null && hour === late && rec.sentLate !== date && rec.sentRemind === date) return { type: 'streak', date };
  return null;
}

export async function send(rec, payload) {
  const k = await vapid();
  const subject = process.env.URL && /^https:\/\//.test(process.env.URL) ? process.env.URL : 'https://suomi-app.netlify.app';
  return webpush.sendNotification(rec.sub, JSON.stringify(payload), {
    vapidDetails: { subject, publicKey: k.publicKey, privateKey: k.privateKey },
    TTL: 3 * 3600,
    urgency: 'high'
  });
}

export async function saveSub(body) {
  const sub = body && body.sub;
  if (!sub || typeof sub.endpoint !== 'string' || !/^https:\/\//.test(sub.endpoint) || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) throw new Error('Abo unvollständig');
  if (JSON.stringify(sub).length > 4000) throw new Error('Abo zu groß');
  const id = subId(sub.endpoint), s = store();
  const old = (await s.get(key(id), { type: 'json' })) || {};
  const hour = Math.min(22, Math.max(6, parseInt(body.hour, 10) || 18));
  const rec = Object.assign({}, old, {
    sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } },
    tz: typeof body.tz === 'string' && body.tz.length < 64 ? body.tz : 'Europe/Berlin',
    hour, on: true, updated: Date.now()
  });
  if (!rec.created) rec.created = Date.now();
  if (body.done && /^\d{4}-\d{2}-\d{2}$/.test(body.today || '')) rec.doneDay = body.today;
  await s.setJSON(key(id), rec);
  return { id, hour };
}

export async function getSub(id) {
  if (!/^[a-f0-9]{32}$/.test(String(id))) return null;
  return store().get(key(id), { type: 'json' });
}
export async function putSub(id, rec) { await store().setJSON(key(id), rec); }
export async function dropSub(id) { if (/^[a-f0-9]{32}$/.test(String(id))) await store().delete(key(id)); }

/* Läuft jede Stunde: schickt fällige Erinnerungen und räumt abgelaufene Abos weg. */
export async function runReminders(now = new Date()) {
  const s = store();
  const { blobs } = await s.list({ prefix: 'sub/' });
  const out = { total: blobs.length, sent: 0, removed: 0, failed: 0 };
  for (const b of blobs) {
    const rec = await s.get(b.key, { type: 'json' });
    if (!rec || !rec.sub) continue;
    const due = dueType(rec, now);
    if (!due) continue;
    try {
      await send(rec, { t: due.type });
      if (due.type === 'remind') rec.sentRemind = due.date; else rec.sentLate = due.date;
      await s.setJSON(b.key, rec);
      out.sent++;
    } catch (e) {
      if (e && (e.statusCode === 404 || e.statusCode === 410)) { await s.delete(b.key); out.removed++; }
      else { out.failed++; console.log('Push fehlgeschlagen', e && e.statusCode, e && e.body); }
    }
  }
  return out;
}
