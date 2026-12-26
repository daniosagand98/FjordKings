// FjordKings: funkcja „powiadomienia” (Supabase > Edge Functions, bez sprawdzania JWT).
// Woła ją tylko zegar z bazy, z hasłem z tabeli push_klucze. Klucze do wysyłki tworzy sobie sama.
const te = new TextEncoder(), S = crypto.subtle, EC = { name: 'ECDH', namedCurve: 'P-256' }, SG = { name: 'ECDSA', namedCurve: 'P-256' };
export const b64 = (a: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(a as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const unb = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const cat = (...L: Uint8Array[]) => { const o = new Uint8Array(L.reduce((n, a) => n + a.length, 0)); let i = 0; for (const a of L) { o.set(a, i); i += a.length; } return o; };
const hkdf = async (salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, n: number) => new Uint8Array(await S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await S.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));

// szyfrowanie treści dla jednego telefonu (RFC 8291)
export async function encrypt(p256dh: string, auth: string, text: string) {
  const ua = unb(p256dh), me = await S.generateKey(EC, true, ['deriveBits']) as CryptoKeyPair, pub = new Uint8Array(await S.exportKey('raw', me.publicKey));
  const sh = new Uint8Array(await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', ua, EC, false, []) }, me.privateKey, 256));
  const ikm = await hkdf(unb(auth), sh, cat(te.encode('WebPush: info\0'), ua, pub), 32), salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), iv = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const c = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, await S.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), pub, c);
}
// podpis serwera gry (RFC 8292)
export async function vapid(adres: string, pub: string, priv: JsonWebKey) {
  const j = (o: unknown) => b64(te.encode(JSON.stringify(o))), h = j({ typ: 'JWT', alg: 'ES256' }) + '.' + j({ aud: new URL(adres).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://fjordkings.com' });
  const k = await S.importKey('jwk', priv, SG, false, ['sign']);
  return `vapid t=${h}.${b64(await S.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(h)))}, k=${pub}`;
}
export async function nowe() {
  const k = await S.generateKey(SG, true, ['sign', 'verify']) as CryptoKeyPair;
  return { publiczny: b64(await S.exportKey('raw', k.publicKey)), prywatny: await S.exportKey('jwk', k.privateKey) };
}

export async function handle(q: Request, URL_: string, KEY: string) {
  const db = async (m: string, p: string, b?: unknown) => {
    const r = await fetch(URL_ + '/rest/v1/' + p, { method: m, headers: { apikey: KEY, ...(KEY.startsWith('sb_') ? {} : { authorization: 'Bearer ' + KEY }), 'content-type': 'application/json' }, body: b === undefined ? undefined : JSON.stringify(b) });
    if (!r.ok) throw Error(p.split('?')[0] + ' ' + r.status); const t = await r.text(); return t ? JSON.parse(t) : null;
  };
  let [K] = await db('GET', 'push_klucze?id=eq.1&select=haslo,publiczny,prywatny');
  if (!K || q.headers.get('x-haslo') !== K.haslo) return new Response('nie', { status: 401 });
  if (!K.publiczny) { await db('PATCH', 'push_klucze?id=eq.1&publiczny=is.null', await nowe()); [K] = await db('GET', 'push_klucze?id=eq.1&select=haslo,publiczny,prywatny'); }
  const L = await db('POST', 'rpc/push_wez', {}), wynik: number[] = [];
  await Promise.all(L.map(async (x: Record<string, string>) => {
    try {
      const r = await fetch(x.adres, { method: 'POST', redirect: 'manual', headers: { authorization: await vapid(x.adres, K.publiczny, K.prywatny), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '21600', urgency: 'normal' }, body: await encrypt(x.p256dh, x.auth, JSON.stringify({ k: x.k, t: x.t, b: x.b })) });
      wynik.push(r.status);
      if (r.status === 404 || r.status === 410) await db('DELETE', 'push_adresy?id=eq.' + x.id);
      else if (r.status >= 300) console.warn('wysylka', new URL(x.adres).host, r.status, (await r.text()).slice(0, 200));
    } catch (e) { wynik.push(0); console.warn('wysylka', String(e).slice(0, 200)); }
  }));
  return Response.json({ wynik });
}
// deno-lint-ignore no-explicit-any
const D = (globalThis as any).Deno;
if (D?.serve) D.serve((q: Request) => handle(q, D.env.get('SUPABASE_URL')!, D.env.get('SUPABASE_SERVICE_ROLE_KEY') || Object.values(JSON.parse(D.env.get('SUPABASE_SECRET_KEYS') || '{}'))[0] as string).catch((e: unknown) => { console.error(String(e)); return new Response('blad', { status: 500 }); }));
