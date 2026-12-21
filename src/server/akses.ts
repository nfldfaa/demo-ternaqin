import type { Koleksi } from "@/lib/koleksi";
import type { Basis, Baris, Pengguna } from "./basis";

type Data = Record<string, unknown>;
const s = (x: unknown) => (typeof x === "string" && x ? x : undefined);
const ada = <T,>(xs: (T | undefined)[]) => xs.filter((x): x is T => x !== undefined);

/**
 * Siapa saja yang boleh melihat dan mengubah sebuah baris, dihitung di server dari isi datanya.
 * Isinya berupa id usaha dan id akun. Aplikasi tidak bisa mengaturnya sendiri.
 */
export function hitungLingkup(b: Basis, k: Koleksi, id: string, d: Data): { lingkup: string[]; publik: boolean } {
  const baris = (kol: Koleksi, kid: unknown) => (typeof kid === "string" ? b.entitas[kol][kid] : undefined);
  switch (k) {
    case "ternak":
      return { lingkup: ada([s(d.pemegangId), s(d.pemilikId), s(d.tujuanRphId)]), publik: d.status === "siap_jual" };
    case "catatan":
    case "barang":
    case "tugas":
    case "biaya":
    case "penjualan":
      return { lingkup: ada([s(d.usahaId)]), publik: false };
    case "mutasi":
      return { lingkup: [...(baris("barang", d.barangId)?.lingkup ?? [])], publik: false };
    case "kebersihan":
      return { lingkup: ada([s(d.rphId)]), publik: false };
    case "tawaran":
      return { lingkup: [...(baris("ternak", d.ternakId)?.lingkup ?? []), ...ada([s(d.pembeliId)])], publik: false };
    case "pesanan":
      return { lingkup: ada([s(d.penjualId), s(d.pembeliPersonaId), s(d.pembeliUsahaId)]), publik: false };
    case "proses":
      return { lingkup: ada([s(baris("ternak", d.ternakId)?.data.pemilikId), s(d.rphId)]), publik: false };
    case "label":
      return { lingkup: ada([s(d.rphId)]), publik: true };
    case "penyaluran":
      return { lingkup: ada([s(d.dariUsahaId), s(d.penerimaUsahaId)]), publik: false };
    case "laporan":
      return { lingkup: ada([s(baris("label", d.labelId)?.data.rphId)]), publik: false };
    case "ulasan":
      return { lingkup: ada([s(d.usahaId), s(d.personaId)]), publik: true };
    case "notif":
      return { lingkup: ada([s(d.untuk)]), publik: false };
    case "peringatan":
      return { lingkup: Array.isArray(d.usahaIds) ? ada(d.usahaIds.map(s)) : [], publik: false };
    case "sengketa":
      return { lingkup: [...(baris("pesanan", d.pesananId)?.lingkup ?? [])], publik: false };
    case "angkur":
      return { lingkup: [], publik: true };
    case "poin":
      return { lingkup: [id], publik: false };
  }
}

export const lingkupSaya = (p: Pengguna) => (p.aktif ? ada([p.id, p.usahaId]) : []);
const tim = (p: Pengguna) => p.aktif && p.lapis === "tim";
const irisan = (a: string[], b: string[]) => a.some((x) => b.includes(x));

export function bolehBaca(p: Pengguna, r: Baris) {
  return tim(p) || r.publik || irisan(r.lingkup, lingkupSaya(p));
}

/**
 * Aturan tulis. Pembeli boleh mengubah ternak yang sedang dijual saat membeli,
 * dan siapa pun yang masuk boleh mengirim notifikasi atau laporan label.
 * Pemeriksaan transaksi uang akan pindah sepenuhnya ke server pada tahap integrasi pembayaran.
 */
export function bolehTulis(p: Pengguna, k: Koleksi, lama: Baris | undefined, baru: { lingkup: string[] } | null) {
  if (tim(p)) return true;
  const saya = lingkupSaya(p);
  if (!saya.length) return false;
  if (!lama) return !!baru && (irisan(baru.lingkup, saya) || k === "notif" || k === "laporan");
  const bisaLama = irisan(lama.lingkup, saya) || (lama.publik && k === "ternak");
  if (!baru) return irisan(lama.lingkup, saya);
  return bisaLama && (irisan(baru.lingkup, saya) || k === "ternak");
}

/** Anggota yang boleh dilihat: diri sendiri dan rekan satu usaha. Tim TernaQin melihat semua. */
export function bolehLihatAkun(p: Pengguna, x: Pengguna) {
  return tim(p) || x.id === p.id || (!!p.usahaId && x.usahaId === p.usahaId);
}

export const pengurus = (p: Pengguna, usahaId?: string) =>
  p.aktif && (p.lapis === "tim" || (!!usahaId && p.usahaId === usahaId && (p.lapis === "pemilik" || p.lapis === "pengelola")));
