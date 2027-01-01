/* /api/push?op=key|subscribe|done|off|test */
import { vapid, saveSub, getSub, putSub, dropSub, send } from '../lib/core.mjs';

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async req => {
  const op = new URL(req.url).searchParams.get('op');
  try {
    if (req.method === 'GET') {
      if (op === 'key') return json({ key: (await vapid()).publicKey });
      return json({ ok: true });
    }
    if (req.method !== 'POST') return json({ error: 'Nur GET und POST' }, 405);
    let b = {};
    try { b = await req.json(); } catch (e) { return json({ error: 'Kein JSON' }, 400); }

    if (op === 'subscribe') return json(Object.assign({ ok: true }, await saveSub(b)));

    const rec = await getSub(b.id);
    if (!rec) return json({ error: 'Abo unbekannt' }, 404);

    if (op === 'done') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(b.day || '')) return json({ error: 'Datum fehlt' }, 400);
      rec.doneDay = b.day; await putSub(b.id, rec);
      return json({ ok: true });
    }
    if (op === 'off') { await dropSub(b.id); return json({ ok: true }); }
    if (op === 'test') {
      try { await send(rec, { t: 'test' }); return json({ ok: true }); }
      catch (e) {
        if (e && (e.statusCode === 404 || e.statusCode === 410)) await dropSub(b.id);
        return json({ ok: false, status: (e && e.statusCode) || 0, detail: String((e && (e.body || e.message)) || '').slice(0, 200) }, 502);
      }
    }
    return json({ error: 'Unbekannte Aktion' }, 400);
  } catch (e) {
    return json({ error: String((e && e.message) || e).slice(0, 200) }, 500);
  }
};

export const config = { path: '/api/push' };
