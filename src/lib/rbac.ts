import type { Persona } from "./types";
import { MATRIKS, MATRIKS_PANEL, type BarisIzin, type SelMatriks } from "./izin-dokumen";

/**
 * Kontrol akses berbasis peran (RBAC) TernaQin.
 *
 * Sumber kebenaran: TernaQin Documentation > PRD > 21. Hak Akses per Peran (RBAC), disalin ke
 * src/lib/izin-dokumen.ts. Menu, penjaga halaman, tombol, dan setiap aksi data membaca kunci izin yang sama.
 */
export type Izin = string;
/** Kolom matriks dokumen. */
export type Kolom = keyof SelMatriks;
/** penuh = boleh, ajukan = hasilnya menunggu persetujuan, sendiri = hanya data miliknya, terbatas = ada syarat di catatan dokumen. */
export type Tingkat = "penuh" | "ajukan" | "sendiri" | "terbatas";

const BARIS = new Map(MATRIKS.map((b) => [b.kunci, b]));
const PANEL = new Map(MATRIKS_PANEL.map((b) => [b.kunci, b]));
export const NAMA_JENIS: Record<string, string> = { peternakan: "Peternakan", rph: "Rumah Potong", penjual: "Penjual Daging" };
export const TUGAS_KARYAWAN = ["Gudang", "Pelayanan", "Pengiriman"] as const;

/** Peran Panel Tim TernaQin. Satu petugas boleh memegang lebih dari satu, dipisah koma di nama perannya. */
export const PERAN_PANEL = { "Peninjau kasus": "reviewer", "Penengah sengketa": "mediator", "Petugas keuangan": "finance", "Admin panel": "admin" } as const;
type KodePanel = (typeof PERAN_PANEL)[keyof typeof PERAN_PANEL];

function kodePanel(p: Persona): KodePanel[] {
  const kode = p.peran.split(",").map((x) => PERAN_PANEL[x.trim() as keyof typeof PERAN_PANEL]).filter(Boolean);
  // Akun tim lama bernama "Tim TernaQin" dianggap Admin panel.
  return kode.length ? kode : ["admin"];
}

/** Tugas Karyawan Penjual Daging. Dokumen (usulan): satu Karyawan boleh memegang beberapa tugas. */
export function tugasPersona(p: Persona): string[] {
  const dari = p.tugas ? p.tugas.split(",").map((x) => x.trim()) : [];
  const peran = TUGAS_KARYAWAN.filter((t) => p.peran === `Karyawan ${t}`);
  return [...new Set([...dari, ...peran])].filter((t) => (TUGAS_KARYAWAN as readonly string[]).includes(t));
}

/** Kolom matriks untuk orang ini di ruang kerja yang sedang dibuka. */
export function kolomPersona(p: Persona | undefined, jenis?: string): Kolom | null {
  if (!p) return null;
  if (p.lapis === "pembeli" || !jenis) return p.lapis === "tim" ? null : "pembeli";
  return ({ pemilik: "pemilik", pengelola: "pengelola", pekerja: "pekerja", dokter: "dokter" } as const)[p.lapis as "pemilik"] ?? null;
}

function baca(nilai: string, p: Persona): Tingkat | null {
  const v = nilai.trim();
  if (!v) return null;
  if (v === "✓") return "penuh";
  if (v === "Ajukan") return "ajukan";
  if (v === "Sendiri") return "sendiri";
  const tugas = v.split(",").map((x) => x.trim());
  if (tugas.every((t) => (TUGAS_KARYAWAN as readonly string[]).includes(t))) return tugas.some((t) => tugasPersona(p).includes(t)) ? "penuh" : null;
  return "terbatas";
}

function cocokJenis(b: BarisIzin, jenis?: string) {
  if (b.jenis === "-" || b.jenis === "Semua") return true;
  return !!jenis && b.jenis.split(",").map((x) => x.trim()).includes(NAMA_JENIS[jenis] ?? "");
}

/** Tingkat izin satu kunci untuk orang ini, atau null bila tidak boleh. */
export function tingkat(p: Persona | undefined, jenis: string | undefined, kunci: Izin): Tingkat | null {
  if (!p || p.aktif === false) return null;
  if (p.lapis === "tim") {
    const pn = PANEL.get(kunci);
    if (pn) {
      const nilai = kodePanel(p).map((k) => pn.sel[k]).find((x) => x);
      return nilai ? (nilai === "✓" ? "penuh" : "terbatas") : null;
    }
    // Petugas tidak masuk ruang kerja usaha. Izin akun pribadi mengikuti kolom Pembeli.
    const b = BARIS.get(kunci);
    return b && b.jenis === "-" ? baca(b.sel.pembeli, p) : null;
  }
  const b = BARIS.get(kunci);
  if (!b) return null;
  const kolom = kolomPersona(p, jenis);
  if (!kolom) return null;
  if (kolom !== "pembeli" && !cocokJenis(b, jenis)) return null;
  return baca(b.sel[kolom], p);
}

export function boleh(p: Persona | undefined, jenis: string | undefined, izin: Izin | Izin[]) {
  return (Array.isArray(izin) ? izin : [izin]).some((i) => tingkat(p, jenis, i) !== null);
}

/** Kunci tambahan yang hanya ada di prototype (tidak tercantum di dokumen). */
const EKSTRA: Record<string, (p: Persona) => boolean> = {
  "prototype.data.backup": (p) => p.lapis === "pemilik" || p.lapis === "tim",
};
export function bolehEkstra(p: Persona | undefined, kunci: keyof typeof EKSTRA) {
  return !!p && p.aktif !== false && EKSTRA[kunci](p);
}

/** Izin tampil tiap halaman prototype. Yang lebih spesifik ditulis lebih dulu. */
const HALAMAN: { awal: string; izin: Izin[] }[] = [
  { awal: "/peternakan/penjualan", izin: ["trade.listing.manage"] },
  { awal: "/peternakan/operasional", izin: ["task.view"] },
  { awal: "/peternakan/inventaris", izin: ["inventory.view", "inventory.use"] },
  { awal: "/peternakan/catatan", izin: ["daily_log.create", "livestock.activity.create"] },
  { awal: "/peternakan/ternak", izin: ["livestock.view"] },
  { awal: "/peternakan", izin: ["dashboard.view"] },
  { awal: "/rph/proses", izin: ["slaughter.receive", "slaughter.queue.view", "slaughter.antemortem"] },
  { awal: "/rph/label", izin: ["label.issue"] },
  { awal: "/rph", izin: ["dashboard.view"] },
  { awal: "/penjual/kasir", izin: ["pos.sell"] },
  { awal: "/penjual/laporan", izin: ["sales.daily_report.view"] },
  { awal: "/penjual", izin: ["dashboard.view"] },
  { awal: "/pasar", izin: ["trade.offer.create"] },
  { awal: "/pesanan", izin: ["transaction.view", "trade.offer.respond"] },
  { awal: "/akun/tim", izin: ["member.view"] },
  { awal: "/tim", izin: ["panel.dashboard.view"] },
];

export function izinHalaman(path: string): Izin[] | null {
  const r = HALAMAN.find((h) => path === h.awal || path.startsWith(h.awal + "/"));
  return r ? r.izin : null;
}

/** Ruang kerja usaha yang memiliki setiap kelompok halaman. */
function jenisHalaman(path: string) {
  const awal = path.split("/")[1];
  return awal === "peternakan" || awal === "rph" || awal === "penjual" ? awal : undefined;
}

export function bolehHalaman(p: Persona | undefined, jenis: string | undefined, path: string) {
  const perlu = izinHalaman(path);
  const milik = jenisHalaman(path);
  if (milik && milik !== jenis) return false;
  return !perlu || boleh(p, jenis, perlu);
}

/** Kunci izin setiap aksi data di prototype. Cukup salah satu kunci yang tercantum. */
export const AKSI_IZIN: Record<string, Izin[]> = {
  tambahTernak: ["livestock.register"],
  catat: ["daily_log.create", "livestock.activity.create"],
  setujui: ["record.approve"],
  tandaiSiapJual: ["trade.listing.manage"],
  batalJual: ["trade.listing.manage"],
  jawabTawaran: ["trade.offer.respond"],
  kirimTernak: ["trade.shipment.create"],
  kirimJasaPotong: ["trade.shipment.create"],
  akhiriTitip: ["trade.order.approve"],
  ajukanTawaran: ["trade.offer.create"],
  tarikTawaran: ["trade.offer.create"],
  beliLangsung: ["trade.offer.create"],
  bayar: ["trade.pay"],
  setujuiPesanan: ["trade.order.approve"],
  terimaDiGerbang: ["gate.handover"],
  batalkanPesanan: ["trade.offer.create", "trade.listing.manage"],
  bukaSengketa: ["dispute.open"],
  putusSengketa: ["dispute.decide"],
  tindakLaporan: ["label_report.review"],
  angkurMendesak: ["blockchain.key.rotate"],
  tindakPeringatan: ["insight.act"],
  mulaiGerbang: ["slaughter.receive"],
  timbangRph: ["slaughter.receive"],
  lanjutSelisih: ["slaughter.hold.decide"],
  periksa: ["slaughter.antemortem"],
  potong: ["slaughter.kill.record"],
  terbitkanLabel: ["label.issue"],
  salurkan: ["distribution.create"],
  batalPenyaluran: ["distribution.create"],
  catatKebersihan: ["slaughter.hygiene.record"],
  terimaPenyaluran: ["distribution.receive"],
  jual: ["pos.sell", "stock.expiry.handle"],
  barangMasuk: ["inventory.stock_in"],
  hitungUlang: ["inventory.count"],
  barangPakai: ["inventory.use"],
  selesaikanTugas: ["task.complete"],
  laporAlatRusak: ["equipment.report_damage"],
  tambahBiaya: ["expense.create"],
  tambahAnggota: ["member.invite"],
  ubahAnggota: ["member.role.change", "member.remove"],
  aturUlangSandi: ["member.device.revoke"],
  laporkan: ["label.report"],
  beriUlasan: ["review.create"],
};

/** Mengundang anggota: Pemilik semua peran, Pengelola hanya pekerja lapangan (member.invite). */
export function bolehKelolaAnggota(p: Persona | undefined, jenis: string | undefined, lapisTarget: string, kunci: Izin = "member.invite") {
  const t = tingkat(p, jenis, kunci);
  return t === "penuh" || (t === "terbatas" && lapisTarget === "pekerja");
}

/** Semua kunci yang benar-benar dipakai prototype, untuk menandai mana yang belum dibangun. */
export const KUNCI_DIPAKAI = new Set<string>([
  ...HALAMAN.flatMap((h) => h.izin), ...Object.values(AKSI_IZIN).flat(),
  "auth.register", "auth.login", "account.security.manage", "account.profile.manage", "business.create", "workspace.switch",
  "notification.view", "qr.page.view", "health.view", "inventory.view", "expense.summary.view", "balance.view", "business.report.view",
  "stock.view", "member.view", "points.view",
]);

/** Kunci di dokumen yang dirujuk prototype tetapi tidak ada di salinan dokumen (seharusnya kosong). */
export const KUNCI_TAK_DIKENAL = [...KUNCI_DIPAKAI].filter((k) => !BARIS.has(k) && !PANEL.has(k));
