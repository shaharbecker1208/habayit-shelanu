/* Web Push with nothing but standard web crypto: message encryption (RFC 8291, 8188) and the sender's signature (RFC 8292) */
const te = new TextEncoder();
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const un64 = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const jwk = (pub, d) => { const p = un64(pub); return {kty: 'EC', crv: 'P-256', x: b64(p.slice(1, 33)), y: b64(p.slice(33, 65)), ...(d ? {d} : {})}; };
const hkdf = async (salt, key, info, n) => new Uint8Array(await crypto.subtle.deriveBits({name: 'HKDF', hash: 'SHA-256', salt, info}, await crypto.subtle.importKey('raw', key, 'HKDF', false, ['deriveBits']), n * 8));

/* `fixed` is only for the test, which repeats the example printed in the RFC */
export async function encrypt(text, p256dh, auth, fixed) {
  const ecdh = {name: 'ECDH', namedCurve: 'P-256'}, ua = un64(p256dh), salt = fixed ? un64(fixed.salt) : crypto.getRandomValues(new Uint8Array(16));
  const pair = fixed ? null : await crypto.subtle.generateKey(ecdh, true, ['deriveBits']);
  const priv = fixed ? await crypto.subtle.importKey('jwk', jwk(fixed.pub, fixed.priv), ecdh, false, ['deriveBits']) : pair.privateKey, as = fixed ? un64(fixed.pub) : new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const secret = new Uint8Array(await crypto.subtle.deriveBits({name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, ecdh, false, [])}, priv, 256));
  const ikm = await hkdf(un64(auth), secret, join(te.encode('WebPush: info\0'), ua, as), 32);
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const body = await crypto.subtle.encrypt({name: 'AES-GCM', iv: nonce}, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), join(te.encode(text), Uint8Array.of(2)));
  return join(salt, Uint8Array.of(0, 0, 16, 0, as.length), as, new Uint8Array(body));
}
export async function vapid(endpoint, subject, pub, priv) {
  const alg = {name: 'ECDSA', namedCurve: 'P-256'}, part = o => b64(te.encode(JSON.stringify(o)));
  const head = `${part({typ: 'JWT', alg: 'ES256'})}.${part({aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject})}`;
  const sig = await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, await crypto.subtle.importKey('jwk', jwk(pub, priv), alg, false, ['sign']), te.encode(head));
  return `vapid t=${head}.${b64(sig)}, k=${pub}`;
}
/* only real push services, so this can't be used to call anything else */
export const allowed = u => { try { const x = new URL(u); return x.protocol === 'https:' && !x.port && !x.username && /^(fcm\.googleapis\.com|[a-z0-9.-]+\.(push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com))$/.test(x.hostname); } catch { return false; } };
