import type { JenisUsaha, Persona } from "./types";

/**
 * Kontrol akses berbasis peran (RBAC) TernaQin, mengikuti TernaQin Documentation
 * > PRD > Jenis Usaha dan Peran > Hak akses per peran.
 *
 * Satu tabel ini menjadi sumber kebenaran untuk menu, penjaga halaman, tombol, dan setiap aksi data.
 * Aturan dokumen: tiga lapis peran (Pemilik, Pengelola, Pekerja lapangan) yang sama di ketiga jenis usaha,
 * peran di atas boleh mengerjakan tugas peran di bawahnya, dan tidak sebaliknya.
 */
export const IZIN = {
  // Baris tabel "Hak akses per peran" di dokumen
  "anggota.kelola": "Mengelola semua anggota",
  "anggota.kelola.pekerja": "Mengelola anggota pekerja lapangan",
  "rekening.atur": "Mengatur rekening penerimaan uang",
  "ternak.daftar": "Mendaftarkan ternak",
  "ternak.usul": "Mendaftarkan ternak, menunggu persetujuan",
  "catatan.isi": "Mengisi catatan harian",
  "catatan.setujui": "Menyetujui catatan",
  "tugas.atur": "Mengatur jadwal tugas",
  "gerbang.terima": "Menerima barang di gerbang",
  "rph.periksa": "Memeriksa sebelum potong",
  "rph.sembelih": "Penyembelihan",
  "rph.label": "Menerbitkan label induk",
  "jual.tandai": "Menandai ternak siap jual dan mengurus penjualannya",
  beli: "Pembelian",
  "pesanan.setujui": "Menyetujui pesanan",
  kasir: "Menjual di kasir",
  "pesanan.antar": "Mengantar pesanan",
  "sengketa.buka": "Membuka sengketa",
  "peringatan.tindak": "Menindaklanjuti peringatan",
  "keuangan.lihat": "Melihat laporan keuangan usaha",
  "barang.masuk": "Mencatat barang masuk",
  "barang.pakai": "Mencatat pemakaian barang",
  "stok.hitung": "Menghitung ulang stok",
  "stok.hitung.bersyarat": "Menghitung ulang stok, bila bukan pencatat pemakaian",
  "alat.lapor": "Melaporkan alat rusak",
  "biaya.lihat": "Melihat biaya operasional",
  // Pelengkap di aplikasi (tidak tertulis sebagai baris di dokumen)
  "ternak.lihat": "Melihat ternak usaha",
  "inventaris.lihat": "Melihat stok pakan, obat, dan alat",
  "tugas.kerjakan": "Melihat dan menyelesaikan tugas",
  "biaya.catat": "Mencatat biaya operasional",
  "rph.lihat": "Melihat beranda dan label RPH",
  "rph.timbang": "Menimbang ternak dan karkas",
  "rph.kebersihan": "Mengisi cek kebersihan harian",
  "penjual.lihat": "Melihat stok daging per label",
  "penjual.stok": "Membuang stok yang lewat batas simpan",
  "pasar.lihat": "Melihat pasar ternak",
  "pesanan.lihat": "Melihat pesanan jual beli",
  "tim.lihat": "Melihat anggota tim usaha",
  "data.cadangan": "Mencadangkan, memulihkan, dan mereset data",
  "admin.panel": "Panel Tim TernaQin: laporan label, sengketa, angkur",
} as const;

export type Izin = keyof typeof IZIN;

/** Izin yang hanya tercantum sebagai baris di dokumen, untuk halaman matriks. */
export const IZIN_DOKUMEN: Izin[] = [
  "anggota.kelola", "rekening.atur", "ternak.daftar", "catatan.isi", "catatan.setujui", "tugas.atur", "gerbang.terima",
  "rph.periksa", "rph.sembelih", "rph.label", "jual.tandai", "beli", "pesanan.setujui", "kasir", "pesanan.antar",
  "sengketa.buka", "peringatan.tindak", "keuangan.lihat", "barang.masuk", "barang.pakai", "stok.hitung", "alat.lapor", "biaya.lihat",
];

type Kunci = `${JenisUsaha}:${string}` | "pembeli" | "tim";

// ===== Peternakan =====
const ANAK_KANDANG: Izin[] = [
  "ternak.lihat", "ternak.usul", "catatan.isi", "gerbang.terima", "barang.pakai", "stok.hitung.bersyarat", "alat.lapor",
  "inventaris.lihat", "tugas.kerjakan",
];
const MANAJER_KANDANG: Izin[] = [
  ...ANAK_KANDANG, "ternak.daftar", "catatan.setujui", "tugas.atur", "jual.tandai", "beli", "pesanan.setujui", "sengketa.buka",
  "peringatan.tindak", "keuangan.lihat", "barang.masuk", "stok.hitung", "biaya.lihat", "biaya.catat", "pasar.lihat", "pesanan.lihat",
  "tim.lihat", "anggota.kelola.pekerja",
];

// ===== Rumah Potong =====
const JURU_SEMBELIH: Izin[] = ["rph.lihat", "gerbang.terima", "rph.sembelih", "rph.timbang", "rph.kebersihan", "alat.lapor"];
const MANAJER_RPH: Izin[] = [
  ...JURU_SEMBELIH, "rph.periksa", "rph.label", "beli", "pesanan.setujui", "sengketa.buka", "peringatan.tindak", "keuangan.lihat",
  "biaya.lihat", "pasar.lihat", "pesanan.lihat", "tim.lihat", "anggota.kelola.pekerja",
];

// ===== Penjual Daging: Karyawan dengan tugas Gudang, Pelayanan, atau Pengiriman =====
const KARYAWAN: Izin[] = ["penjual.lihat", "gerbang.terima", "alat.lapor"];
const MANAJER_TOKO: Izin[] = [
  ...KARYAWAN, "kasir", "pesanan.antar", "penjual.stok", "beli", "pesanan.setujui", "sengketa.buka", "peringatan.tindak",
  "keuangan.lihat", "biaya.lihat", "pasar.lihat", "pesanan.lihat", "tim.lihat", "anggota.kelola.pekerja",
];

const KHUSUS_PEMILIK: Izin[] = ["anggota.kelola", "rekening.atur", "data.cadangan"];

export const PERAN_IZIN: Record<Kunci, Izin[]> = {
  "peternakan:Pemilik": [...MANAJER_KANDANG, ...KHUSUS_PEMILIK],
  "peternakan:Manajer Kandang": MANAJER_KANDANG,
  "peternakan:Anak Kandang": ANAK_KANDANG,
  "rph:Pemilik": [...MANAJER_RPH, ...KHUSUS_PEMILIK],
  "rph:Manajer RPH": MANAJER_RPH,
  "rph:Juru Sembelih": JURU_SEMBELIH,
  "penjual:Pemilik": [...MANAJER_TOKO, ...KHUSUS_PEMILIK],
  "penjual:Manajer": MANAJER_TOKO,
  "penjual:Karyawan Gudang": [...KARYAWAN, "penjual.stok"],
  "penjual:Karyawan Pelayanan": [...KARYAWAN, "kasir"],
  "penjual:Karyawan Pengiriman": [...KARYAWAN, "pesanan.antar"],
  pembeli: ["beli", "pesanan.setujui", "gerbang.terima", "sengketa.buka", "pasar.lihat", "pesanan.lihat"],
  // Dokumen: Tim TernaQin tidak memegang ternak dan tidak bisa menambah atau mengoreksi catatan ternak.
  tim: ["admin.panel", "peringatan.tindak", "pasar.lihat", "pesanan.lihat"],
};

/** Nama peran lama di data yang sudah tersimpan, dipetakan ke nama di dokumen. */
const ALIAS: Record<string, string> = {
  "peternakan:Manajer": "peternakan:Manajer Kandang",
  "rph:Admin": "rph:Pemilik",
  "rph:Petugas Timbang": "rph:Juru Sembelih",
  "penjual:Admin": "penjual:Pemilik",
  "penjual:Kasir": "penjual:Karyawan Pelayanan",
};

/** Peran yang tidak dikenal memakai izin terendah di lapisannya. */
const CADANGAN_LAPIS: Record<string, Record<string, Kunci>> = {
  peternakan: { pemilik: "peternakan:Pemilik", pengelola: "peternakan:Manajer Kandang", pekerja: "peternakan:Anak Kandang" },
  rph: { pemilik: "rph:Pemilik", pengelola: "rph:Manajer RPH", pekerja: "rph:Juru Sembelih" },
  penjual: { pemilik: "penjual:Pemilik", pengelola: "penjual:Manajer", pekerja: "penjual:Karyawan Gudang" },
};

export function kunciPeran(p: Persona, jenis?: string): Kunci | null {
  if (p.lapis === "tim") return "tim";
  if (p.lapis === "pembeli") return "pembeli";
  if (!jenis) return null;
  let k = `${jenis}:${p.peran}`;
  k = ALIAS[k] ?? k;
  if (k in PERAN_IZIN) {
    // Lapis tetap menjadi batas atas: nama peran tidak bisa menaikkan hak.
    const cadangan = CADANGAN_LAPIS[jenis]?.[p.lapis];
    if (cadangan && PERAN_IZIN[k as Kunci].length > PERAN_IZIN[cadangan].length) return cadangan;
    return k as Kunci;
  }
  return CADANGAN_LAPIS[jenis]?.[p.lapis] ?? null;
}

export function izinPeran(p: Persona | undefined, jenis?: string): Set<Izin> {
  if (!p || p.aktif === false) return new Set();
  const k = kunciPeran(p, jenis);
  return new Set(k ? PERAN_IZIN[k] : []);
}

export function boleh(p: Persona | undefined, jenis: string | undefined, izin: Izin | Izin[]) {
  const punya = izinPeran(p, jenis);
  return (Array.isArray(izin) ? izin : [izin]).some((i) => punya.has(i));
}

/** Izin yang dibutuhkan setiap halaman. Yang lebih spesifik ditulis lebih dulu. */
const HALAMAN: { awal: string; izin: Izin[] }[] = [
  { awal: "/peternakan/penjualan", izin: ["jual.tandai"] },
  { awal: "/peternakan/operasional", izin: ["tugas.kerjakan", "tugas.atur"] },
  { awal: "/peternakan/inventaris", izin: ["inventaris.lihat"] },
  { awal: "/peternakan/catatan", izin: ["catatan.isi"] },
  { awal: "/peternakan", izin: ["ternak.lihat"] },
  { awal: "/rph/proses", izin: ["gerbang.terima", "rph.periksa", "rph.sembelih", "rph.label"] },
  { awal: "/rph", izin: ["rph.lihat"] },
  { awal: "/penjual/kasir", izin: ["kasir"] },
  { awal: "/penjual/laporan", izin: ["keuangan.lihat"] },
  { awal: "/penjual", izin: ["penjual.lihat"] },
  { awal: "/pasar", izin: ["pasar.lihat"] },
  { awal: "/pesanan", izin: ["pesanan.lihat"] },
  { awal: "/akun/tim", izin: ["tim.lihat"] },
  { awal: "/tim", izin: ["admin.panel"] },
];

export function izinHalaman(path: string): Izin[] | null {
  const r = HALAMAN.find((h) => path === h.awal || path.startsWith(h.awal + "/"));
  return r ? r.izin : null;
}

export function bolehHalaman(p: Persona | undefined, jenis: string | undefined, path: string) {
  const perlu = izinHalaman(path);
  return !perlu || boleh(p, jenis, perlu);
}

/** Izin untuk setiap aksi data. Cukup salah satu izin yang tercantum. Aksi yang tidak tercantum terbuka untuk semua yang masuk. */
export const AKSI_IZIN: Record<string, Izin[]> = {
  tambahTernak: ["ternak.daftar", "ternak.usul"],
  catat: ["catatan.isi"],
  setujui: ["catatan.setujui"],
  tandaiSiapJual: ["jual.tandai"],
  batalJual: ["jual.tandai"],
  jawabTawaran: ["jual.tandai"],
  kirimTernak: ["jual.tandai"],
  akhiriTitip: ["jual.tandai"],
  kirimJasaPotong: ["jual.tandai"],
  ajukanTawaran: ["beli"],
  tarikTawaran: ["beli"],
  beliLangsung: ["beli"],
  bayar: ["beli"],
  setujuiPesanan: ["pesanan.setujui"],
  terimaDiGerbang: ["gerbang.terima"],
  batalkanPesanan: ["beli", "jual.tandai"],
  bukaSengketa: ["sengketa.buka"],
  putusSengketa: ["admin.panel"],
  tindakLaporan: ["admin.panel"],
  angkurMendesak: ["admin.panel"],
  tindakPeringatan: ["peringatan.tindak"],
  mulaiGerbang: ["gerbang.terima"],
  timbangRph: ["rph.timbang"],
  lanjutSelisih: ["rph.periksa"],
  periksa: ["rph.periksa"],
  potong: ["rph.sembelih"],
  terbitkanLabel: ["rph.label"],
  salurkan: ["rph.label"],
  batalPenyaluran: ["rph.label"],
  catatKebersihan: ["rph.kebersihan"],
  terimaPenyaluran: ["gerbang.terima"],
  jual: ["kasir", "penjual.stok"],
  barangMasuk: ["barang.masuk"],
  hitungUlang: ["stok.hitung", "stok.hitung.bersyarat"],
  barangPakai: ["barang.pakai"],
  selesaikanTugas: ["tugas.kerjakan"],
  laporAlatRusak: ["alat.lapor"],
  tambahBiaya: ["biaya.catat"],
  tambahAnggota: ["anggota.kelola", "anggota.kelola.pekerja"],
  ubahAnggota: ["anggota.kelola", "anggota.kelola.pekerja"],
  aturUlangSandi: ["anggota.kelola", "anggota.kelola.pekerja"],
};

/** Pengelola hanya boleh mengelola pekerja lapangan (dokumen: "Pekerja lapangan saja"). */
export function bolehKelolaAnggota(p: Persona | undefined, jenis: string | undefined, lapisTarget: string) {
  if (boleh(p, jenis, "anggota.kelola")) return true;
  return lapisTarget === "pekerja" && boleh(p, jenis, "anggota.kelola.pekerja");
}

export const DAFTAR_PERAN: { kunci: Kunci; jenis: string; peran: string }[] = (Object.keys(PERAN_IZIN) as Kunci[]).map((k) => {
  if (k === "tim") return { kunci: k, jenis: "TernaQin", peran: "Tim TernaQin" };
  if (k === "pembeli") return { kunci: k, jenis: "Perorangan", peran: "Pembeli" };
  const [jenis, peran] = k.split(":");
  return { kunci: k, jenis: { peternakan: "Peternakan", rph: "Rumah Potong", penjual: "Penjual Daging" }[jenis] ?? jenis, peran };
});
