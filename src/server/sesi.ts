import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { lihat, transaksi } from "./basis";
import { cookies, headers } from "next/headers";
import type { Persona } from "@/lib/types";
import type { Basis, Pengguna } from "./basis";

const NAMA_KUKI = "tq_sesi";
const UMUR_SESI = 30 * 24 * 3600; // 30 hari

let kunciCache: Buffer | null = null;

/** Kunci tanda tangan sesi: dari SESSION_SECRET, atau dibuat sekali lalu disimpan di penyimpanan server. */
async function kunciSesi() {
  if (kunciCache) return kunciCache;
  let rahasia = process.env.SESSION_SECRET;
  if (!rahasia) {
    rahasia = (await lihat()).rahasia;
    if (!rahasia) {
      rahasia = await transaksi((b) => (b.rahasia ??= randomBytes(32).toString("base64")));
    }
  }
  kunciCache = createHash("sha256").update(`ternaqin-sesi:${rahasia}`).digest();
  return kunciCache;
}

// ===== Kata sandi =====
const scryptAsync = (sandi: string, garam: Buffer) =>
  new Promise<Buffer>((ok, gagal) => scrypt(sandi.normalize("NFKC"), garam, 64, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? gagal(e) : ok(k))));

export async function buatHash(sandi: string) {
  const garam = randomBytes(16);
  const hash = await scryptAsync(sandi, garam);
  return { hash: hash.toString("base64"), garam: garam.toString("base64") };
}

export async function cocokSandi(sandi: string, p: Pick<Pengguna, "hash" | "garam">) {
  const hash = await scryptAsync(sandi, Buffer.from(p.garam, "base64"));
  const simpan = Buffer.from(p.hash, "base64");
  return simpan.length === hash.length && timingSafeEqual(simpan, hash);
}

/** Kata sandi sementara untuk anggota baru atau setelah diatur ulang. */
export function sandiSementara() {
  const huruf = "abcdefghjkmnpqrstuvwxyz23456789";
  const b = randomBytes(10);
  return "tq-" + Array.from(b, (x) => huruf[x % huruf.length]).join("");
}

export const syaratSandi = (s: string) => typeof s === "string" && s.length >= 8 && s.length <= 128;

// ===== Sesi (kuki bertanda tangan) =====
interface IsiSesi {
  uid: string;
  v: number;
  exp: number;
}

async function tandatangan(isi: string) {
  return createHmac("sha256", await kunciSesi()).update(isi).digest("base64url");
}

export async function pasangSesi(p: Pengguna) {
  const isi = Buffer.from(JSON.stringify({ uid: p.id, v: p.versiSesi, exp: Date.now() + UMUR_SESI * 1000 } satisfies IsiSesi)).toString("base64url");
  const jar = await cookies();
  const tanda = await tandatangan(isi);
  jar.set(NAMA_KUKI, `${isi}.${tanda}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: UMUR_SESI,
  });
}

export async function hapusSesi() {
  (await cookies()).delete(NAMA_KUKI);
}

export async function bacaSesi(): Promise<IsiSesi | null> {
  const nilai = (await cookies()).get(NAMA_KUKI)?.value;
  if (!nilai) return null;
  const [isi, tanda] = nilai.split(".");
  if (!isi || !tanda) return null;
  const harus = Buffer.from(await tandatangan(isi));
  const ada = Buffer.from(tanda);
  if (harus.length !== ada.length || !timingSafeEqual(harus, ada)) return null;
  try {
    const s = JSON.parse(Buffer.from(isi, "base64url").toString()) as IsiSesi;
    return s.exp > Date.now() ? s : null;
  } catch {
    return null;
  }
}

/** Pengguna yang sedang masuk, atau null bila sesi tidak sah, kedaluwarsa, atau akunnya dinonaktifkan. */
export async function penggunaSesi(b: Basis) {
  const s = await bacaSesi();
  if (!s) return null;
  const p = b.pengguna.find((x) => x.id === s.uid);
  if (!p || !p.aktif || p.versiSesi !== s.v) return null;
  return p;
}

/** Tolak permintaan tulis yang datang dari situs lain. */
export async function cekAsal() {
  const h = await headers();
  const asal = h.get("origin");
  if (!asal) return true;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  try {
    return new URL(asal).host === host;
  } catch {
    return false;
  }
}

/** Data akun yang aman dikirim ke aplikasi (tanpa hash kata sandi). */
export function keluarkanPersona(p: Pengguna): Persona & { gantiSandi?: boolean } {
  return {
    id: p.id, nama: p.nama, peran: p.peran, lapis: p.lapis, usahaId: p.usahaId, avatar: p.avatar,
    email: p.email, sandi: "", telepon: p.telepon, tugas: p.tugas, aktif: p.aktif, dibuat: p.dibuat, gantiSandi: p.gantiSandi,
  };
}

export const normalEmail = (e: unknown) => (typeof e === "string" ? e.trim().toLowerCase() : "");
export const emailSah = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 200;

export function teks(x: unknown, maks = 200) {
  return typeof x === "string" ? x.trim().slice(0, maks) : "";
}
