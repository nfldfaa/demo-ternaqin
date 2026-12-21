import { promises as fs } from "node:fs";
import path from "node:path";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import type { Lapis, Undangan, Usaha } from "@/lib/types";
import { KOLEKSI, type Koleksi } from "@/lib/koleksi";

/** Akun pengguna yang tersimpan di server. Kata sandi hanya disimpan sebagai hash scrypt. */
export interface Pengguna {
  id: string;
  email: string;
  hash: string;
  garam: string;
  nama: string;
  telepon?: string;
  avatar: string;
  usahaId?: string;
  lapis: Lapis;
  peran: string;
  /** Tugas Karyawan Penjual Daging, dipisah koma. */
  tugas?: string;
  aktif: boolean;
  /** Wajib ganti kata sandi sementara saat pertama masuk. */
  gantiSandi?: boolean;
  /** Naik setiap kata sandi berubah, agar sesi lama tidak berlaku lagi. */
  versiSesi: number;
  gagal?: number;
  kunciSampai?: number;
  dibuat: number;
}

export interface Baris {
  data: Record<string, unknown>;
  lingkup: string[];
  publik: boolean;
  diubah: number;
  oleh?: string;
}

export interface Basis {
  versi: 1;
  /** Kunci tanda tangan sesi, dibuat otomatis bila SESSION_SECRET tidak diatur. */
  rahasia?: string;
  pengguna: Pengguna[];
  usaha: Usaha[];
  /** Undangan anggota tim. Kode hanya berlaku sekali dan selama 7 hari. */
  undangan?: Undangan[];
  entitas: Record<Koleksi, Record<string, Baris>>;
}

export function basisKosong(): Basis {
  const entitas = {} as Basis["entitas"];
  for (const k of KOLEKSI) entitas[k] = {};
  return { versi: 1, pengguna: [], usaha: [], entitas };
}

function rapikan(b: Basis): Basis {
  for (const k of KOLEKSI) b.entitas[k] ??= {};
  return b;
}

const NAMA_BLOB = "ternaqin/basis.json";
const BERKAS_LOKAL = path.join(process.cwd(), ".data", "basis.json");

export class PenyimpananBelumSiap extends Error {}
class Bentrok extends Error {}

const pakaiBlob = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

/** Di Vercel wajib memakai Blob, karena berkas lokal hilang setiap fungsi dijalankan ulang. */
function cekSiap() {
  if (!pakaiBlob() && process.env.VERCEL) throw new PenyimpananBelumSiap("Penyimpanan belum disambungkan");
}

let cache: { basis: Basis; etag: string } | null = null;

async function baca(): Promise<{ basis: Basis; etag: string | null }> {
  cekSiap();
  if (pakaiBlob()) {
    const r = await get(NAMA_BLOB, { access: "private", useCache: false, ifNoneMatch: cache?.etag });
    if (!r) return { basis: basisKosong(), etag: null };
    if (r.statusCode === 304 && cache) return { basis: structuredClone(cache.basis), etag: cache.etag };
    const teks = await new Response(r.stream).text();
    const basis = rapikan(JSON.parse(teks) as Basis);
    cache = { basis, etag: r.blob.etag };
    return { basis: structuredClone(basis), etag: r.blob.etag };
  }
  try {
    const teks = await fs.readFile(BERKAS_LOKAL, "utf8");
    const stat = await fs.stat(BERKAS_LOKAL);
    return { basis: rapikan(JSON.parse(teks) as Basis), etag: String(stat.mtimeMs) };
  } catch {
    return { basis: basisKosong(), etag: null };
  }
}

async function tulis(basis: Basis, etag: string | null) {
  const isi = JSON.stringify(basis);
  if (pakaiBlob()) {
    try {
      const r = await put(NAMA_BLOB, isi, {
        access: "private",
        contentType: "application/json",
        addRandomSuffix: false,
        allowOverwrite: etag !== null,
        ifMatch: etag ?? undefined,
        cacheControlMaxAge: 60,
      });
      cache = { basis: structuredClone(basis), etag: r.etag };
    } catch (e) {
      if (e instanceof BlobPreconditionFailedError) throw new Bentrok();
      if (etag === null && e instanceof Error && /exist/i.test(e.message)) throw new Bentrok();
      throw e;
    }
    return;
  }
  await fs.mkdir(path.dirname(BERKAS_LOKAL), { recursive: true });
  const sementara = `${BERKAS_LOKAL}.${process.pid}.tmp`;
  await fs.writeFile(sementara, isi);
  await fs.rename(sementara, BERKAS_LOKAL);
}

/** Baca saja, tanpa mengubah. */
export async function lihat(): Promise<Basis> {
  return (await baca()).basis;
}

/**
 * Ubah basis secara aman: bila ada perubahan lain di saat bersamaan, baca ulang lalu ulangi.
 * Fungsi `ubah` harus aman dijalankan lebih dari sekali.
 */
export async function transaksi<T>(ubah: (b: Basis) => T | Promise<T>): Promise<T> {
  for (let coba = 0; coba < 5; coba++) {
    const { basis, etag } = await baca();
    const sebelum = JSON.stringify(basis);
    const hasil = await ubah(basis);
    if (JSON.stringify(basis) === sebelum) return hasil;
    try {
      await tulis(basis, etag);
      return hasil;
    } catch (e) {
      if (!(e instanceof Bentrok)) throw e;
      cache = null;
      await new Promise((r) => setTimeout(r, 80 * (coba + 1) + Math.random() * 120));
    }
  }
  throw new Error("Server sedang sibuk, coba lagi sebentar");
}
