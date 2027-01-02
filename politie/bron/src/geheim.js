// Versleuteling. Elke speler heeft een sleutel om te tekenen (niemand kan zich voordoen als een ander)
// en een sleutel om te ontvangen (een geheime kaart is alleen te lezen door wie hem krijgt).
const te = new TextEncoder(), td = new TextDecoder(), S = () => crypto.subtle;
export const b64 = (b) => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const on64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
export const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // zonder O, 0, I en 1
export const nieuweCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (x) => LETTERS[x % 32]).join('');
export const schoneCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
const AES = { name: 'AES-GCM', length: 256 }, EC = { name: 'ECDH', namedCurve: 'P-256' }, DS = { name: 'ECDSA', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', hash: 'SHA-256' };

export async function kamerSleutel(code) {
  const b = await S().importKey('raw', te.encode('bordspel/' + code), 'PBKDF2', false, ['deriveBits']);
  const h = new Uint8Array(await S().deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('politie-criminelen/1'), iterations: 60000 }, b, 384));
  return { topic: 'volgensplan1/' + b64(h.slice(32, 44)), k: await S().importKey('raw', h.slice(0, 32), AES, false, ['encrypt', 'decrypt']) };
}
/** vul: maakt alle geheime berichten even lang, zodat de lengte niets verraadt */
export async function dicht(k, o, vul = 0) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(iv) + '.' + b64(await S().encrypt({ name: 'AES-GCM', iv }, k, te.encode(JSON.stringify(o).padEnd(vul)))); }
export async function open(k, s) { const [iv, d] = s.split('.'); return JSON.parse(td.decode(await S().decrypt({ name: 'AES-GCM', iv: on64(iv) }, k, on64(d)))); }
export async function nieuwIk() {
  const s = await S().generateKey(DS, true, ['sign', 'verify']), b = await S().generateKey(EC, true, ['deriveKey']);
  return { s: await S().exportKey('jwk', s.privateKey), b: await S().exportKey('jwk', b.privateKey), sp: b64(await S().exportKey('raw', s.publicKey)), bp: b64(await S().exportKey('raw', b.publicKey)) };
}
export const idVan = async (sp, bp) => b64(await S().digest('SHA-256', te.encode(sp + '|' + bp))).slice(0, 12);
export class Ik {
  static async laad(j) {
    const i = new Ik(); i.j = j; i.sp = j.sp; i.bp = j.bp; i.id = await idVan(j.sp, j.bp); i.paar = new Map();
    i.sk = await S().importKey('jwk', j.s, DS, false, ['sign']); i.bk = await S().importKey('jwk', j.b, EC, false, ['deriveKey']); return i;
  }
  /** alleen de ontvangstsleutel van een stoel, voor wie hem overneemt */
  static async stoel(p, b) { const i = new Ik(); i.bp = p.bp; i.id = p.id; i.paar = new Map(); i.bk = await S().importKey('jwk', b, EC, false, ['deriveKey']); return i; }
  async teken(s) { return b64(await S().sign(SIG, this.sk, te.encode(s))); }
  gedeeld(bp) { if (!this.paar.has(bp)) this.paar.set(bp, S().importKey('raw', on64(bp), EC, false, []).then((p) => S().deriveKey({ name: 'ECDH', public: p }, this.bk, AES, false, ['encrypt', 'decrypt']))); return this.paar.get(bp); }
  async voor(bp, o) { return dicht(await this.gedeeld(bp), o, 220); }
  async lees(bp, s) { return open(await this.gedeeld(bp), s); }
}
const vk = new Map();
export async function klopt(sp, s, sig) {
  try { if (!vk.has(sp)) vk.set(sp, S().importKey('raw', on64(sp), DS, false, ['verify'])); return await S().verify(SIG, await vk.get(sp), on64(sig), te.encode(s)); } catch { return false; }
}
// Bestemming in een kluis: de speler zelf heeft de sleutel. Als reserve is die in tweeën gedeeld: de helft
// bij de agenten, de helft bij de andere criminelen. Zo kan het spel door als iemand zijn telefoon weglegt,
// maar kan niemand er in zijn eentje bij.
const xor = (a, b) => a.map((x, i) => x ^ b[i]), sleutel = (r) => S().importKey('raw', r, AES, false, ['encrypt', 'decrypt']);
export async function kluis(ik, o, agenten, anderen) {
  const k = crypto.getRandomValues(new Uint8Array(32)), s1 = crypto.getRandomValues(new Uint8Array(32)), s2 = xor(k, s1), e = { c: await dicht(await sleutel(k), o, 60), a: {}, b: {} };
  for (const p of agenten) e.a[p.id] = await ik.voor(p.bp, b64(s1));
  for (const p of anderen) e.b[p.id] = await ik.voor(p.bp, b64(s2));
  return { e, k: b64(k) };
}
export async function openKluis(e, k) { return open(await sleutel(on64(k)), e.c); }
export const samen = (s1, s2) => b64(xor(on64(s1), on64(s2)));
