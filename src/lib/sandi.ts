/**
 * Kata sandi akun yang disimpan di browser: hanya hash PBKDF2-SHA256 dengan garam acak, bukan teks asli.
 * Format: pbkdf2$<iterasi>$<garam base64>$<hash base64>. Akun contoh bawaan memakai sandi teks biasa.
 */
const ITERASI = 120_000;
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const dariB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function turunkan(sandi: string, garam: Uint8Array, iterasi: number) {
  const kunci = await crypto.subtle.importKey("raw", new TextEncoder().encode(sandi.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
  const bit = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: garam as BufferSource, iterations: iterasi }, kunci, 256);
  return new Uint8Array(bit);
}

export async function hashSandi(sandi: string) {
  const garam = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITERASI}$${b64(garam)}$${b64(await turunkan(sandi, garam, ITERASI))}`;
}

export async function cocokSandi(sandi: string, tersimpan: string) {
  if (!tersimpan.startsWith("pbkdf2$")) return sandi === tersimpan;
  const [, n, garam, hash] = tersimpan.split("$");
  const hasil = await turunkan(sandi, dariB64(garam), Number(n));
  const harus = dariB64(hash);
  if (hasil.length !== harus.length) return false;
  let beda = 0;
  for (let i = 0; i < hasil.length; i++) beda |= hasil[i] ^ harus[i];
  return beda === 0;
}

export function sandiSementara() {
  const huruf = "abcdefghjkmnpqrstuvwxyz23456789";
  return "tq-" + Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => huruf[x % huruf.length]).join("");
}
