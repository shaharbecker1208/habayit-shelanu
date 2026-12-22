/* Called by the database (supabase/3-reminders-team.sql) with one message and the phones it goes to. Keeps nothing.
   It holds no secrets: the sender's keys come with each call, and a phone only accepts messages signed with the key it subscribed to. */
import {encrypt, vapid, allowed} from './_webpush.mjs';
const json = (o, status = 200) => new Response(JSON.stringify(o), {status, headers: {'content-type': 'application/json', 'cache-control': 'no-store'}});
export async function POST(req) {
  let b; try { b = await req.json(); } catch { return json({error: 'bad request'}, 400); }
  const m = b?.message, subs = Array.isArray(b?.subs) ? b.subs.slice(0, 10) : [];
  if (!m || typeof m.title !== 'string' || typeof m.body !== 'string' || !b.publicKey || !b.privateKey) return json({error: 'bad request'}, 400);
  const text = JSON.stringify({title: m.title.slice(0, 120), body: m.body.slice(0, 500), tag: String(m.tag || '').slice(0, 60)}), gone = [], status = [];
  await Promise.all(subs.map(async s => {
    if (!allowed(s.endpoint)) return status.push('refused');
    try {
      const r = await fetch(s.endpoint, {method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000), body: await encrypt(text, s.p256dh, s.auth),
        headers: {Authorization: await vapid(s.endpoint, String(b.subject), b.publicKey, b.privateKey), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high'}});
      status.push(r.status); if (r.status === 404 || r.status === 410) gone.push(s.id);
    } catch { status.push('failed'); }
  }));
  return json({gone, status});
}
