import type { Persona } from "./types";

export type PortalId = "pemilik" | "manajer" | "anak-kandang" | "rph" | "admin" | "penjual" | "pembeli";

export type Portal = {
  id: PortalId;
  judul: string;
  singkat: string;
  ket: string;
  fitur: string[];
  contoh: string[];
  utama: boolean;
  internal?: boolean;
  cocok: (p: Persona, jenis?: string) => boolean;
};

export const PORTAL: Portal[] = [
  {
    id: "pemilik",
    judul: "Pemilik Peternakan",
    singkat: "Pemilik",
    ket: "Pantau seluruh peternakan, keuangan, penjualan, dan tim.",
    fitur: ["Ringkasan biaya dan dana penjualan", "Jual ternak dan terima tawaran", "Tambah dan atur tim kandang"],
    contoh: ["p-darto"],
    utama: true,
    cocok: (p, j) => j === "peternakan" && p.lapis === "pemilik",
  },
  {
    id: "manajer",
    judul: "Manajer Kandang",
    singkat: "Manajer Kandang",
    ket: "Setujui catatan harian, atur tugas kandang, dan jaga stok pakan.",
    fitur: ["Setujui catatan anak kandang", "Bagi tugas harian", "Pantau stok pakan dan obat"],
    contoh: ["p-rina"],
    utama: true,
    cocok: (p, j) => j === "peternakan" && (p.lapis === "pengelola" || p.lapis === "dokter"),
  },
  {
    id: "anak-kandang",
    judul: "Anak Kandang",
    singkat: "Anak Kandang",
    ket: "Catat pakan, timbang, dan kesehatan ternak langsung dari kandang.",
    fitur: ["Daftar tugas hari ini", "Catat lewat pindai QR ternak", "Tetap bisa mencatat saat sinyal hilang"],
    contoh: ["p-joko"],
    utama: true,
    cocok: (p, j) => j === "peternakan" && p.lapis === "pekerja",
  },
  {
    id: "rph",
    judul: "Rumah Potong Hewan",
    singkat: "RPH",
    ket: "Terima ternak, proses potong, dan terbitkan label induk untuk daging.",
    fitur: ["Pemilik, Manajer RPH, Juru Sembelih", "Pemeriksaan sebelum dan sesudah potong", "Label induk dan QR kemasan"],
    contoh: ["p-slamet", "p-wulan", "p-hasan"],
    utama: true,
    cocok: (_p, j) => j === "rph",
  },
  {
    id: "admin",
    judul: "Admin TernaQin",
    singkat: "Admin internal",
    ket: "Khusus tim internal TernaQin untuk mengawasi data, laporan, dan sengketa.",
    fitur: ["Peringatan data janggal", "Tinjau laporan label dan sengketa", "Angkur sidik data ke Polygon"],
    contoh: ["p-tim"],
    utama: true,
    internal: true,
    cocok: (p) => p.lapis === "tim",
  },
  {
    id: "penjual",
    judul: "Penjual Daging",
    singkat: "Penjual",
    ket: "Kelola stok per label, kasir, dan laporan penjualan.",
    fitur: ["Stok per label induk", "Kasir dan struk dengan QR", "Laporan dan ulasan pembeli"],
    contoh: ["p-ratna", "p-bayu", "p-dewi"],
    utama: false,
    cocok: (_p, j) => j === "penjual",
  },
  {
    id: "pembeli",
    judul: "Pembeli",
    singkat: "Pembeli",
    ket: "Beli ternak dari peternakan terdaftar dan pantau pesanan Anda.",
    fitur: ["Pasar ternak", "Pembayaran ditahan sampai diterima", "Pantau ternak titipan"],
    contoh: ["p-andi"],
    utama: false,
    cocok: (p) => p.lapis === "pembeli",
  },
];

export const portalById = (id: string) => PORTAL.find((p) => p.id === id);

export function portalUntuk(p: Persona, jenis?: string) {
  return PORTAL.find((x) => x.cocok(p, jenis));
}

/** Halaman masuk yang cocok untuk jenis akun yang baru didaftarkan. */
export function portalDaftar(jenis: string): PortalId {
  if (jenis === "peternakan") return "pemilik";
  if (jenis === "rph") return "rph";
  if (jenis === "penjual") return "penjual";
  return "pembeli";
}
