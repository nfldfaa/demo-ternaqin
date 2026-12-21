import { kodeAcak } from "@/lib/koleksi";
import { lihat, transaksi, type Basis } from "@/server/basis";
import { hitungLingkup } from "@/server/akses";
import { aman, badan, Galat, ok } from "@/server/jawab";
import { bacaSesi, teks } from "@/server/sesi";


const nilai = (b: Basis, k: keyof Basis["entitas"], f: (d: Record<string, unknown>) => boolean) =>
  Object.values(b.entitas[k]).map((r) => r.data).filter(f);

/** Riwayat publik satu label atau ternak, untuk pembeli yang memindai QR tanpa akun. */
export const GET = aman(async (_req: Request, ctx: { params: Promise<{ kode: string }> }) => {
  const kode = decodeURIComponent((await ctx.params).kode).toUpperCase();
  const b = await lihat();
  const label = b.entitas.label[kode]?.data;
  const tid = String(label?.ternakId ?? kode);
  if (!label && !b.entitas.ternak[tid]) return ok({ ada: false });
  const lids = nilai(b, "label", (d) => d.ternakId === tid).map((d) => d.id);
  return ok({
    ada: true,
    data: {
      label: nilai(b, "label", (d) => d.ternakId === tid),
      ternak: nilai(b, "ternak", (d) => d.id === tid),
      catatan: nilai(b, "catatan", (d) => d.ternakId === tid && (d.status === "disetujui" || d.status === "disetujui_sendiri")),
      proses: nilai(b, "proses", (d) => d.ternakId === tid),
      penyaluran: nilai(b, "penyaluran", (d) => lids.includes(d.labelId)),
      ulasan: nilai(b, "ulasan", (d) => lids.includes(d.labelId)),
      pesanan: nilai(b, "pesanan", (d) => d.ternakId === tid && d.status === "selesai").map((d) => ({
        id: d.id, ternakId: d.ternakId, status: d.status, penjualId: d.penjualId, pembeliUsahaId: d.pembeliUsahaId,
        pembeliNama: d.pembeliNama, harga: 0, biayaRawat: 0, total: 0, biayaLayanan: 0, danaDitahan: 0, danaDilepas: 0,
        pembeliPersonaId: "", dibuat: d.dibuat, log: [],
      })),
      angkur: nilai(b, "angkur", () => true),
    },
    usaha: b.usaha,
  });
}, false);

/** Laporan atau ulasan dari halaman QR. Boleh tanpa akun. */
export const POST = aman(async (req: Request, ctx: { params: Promise<{ kode: string }> }) => {
  const kode = decodeURIComponent((await ctx.params).kode).toUpperCase();
  const d = await badan(req);
  const sesi = await bacaSesi();
  await transaksi((b) => {
    const label = b.entitas.label[kode];
    if (!label) throw new Galat(404, "Label tidak ditemukan.");
    const id = `${d.aksi === "lapor" ? "L" : "U"}-${kodeAcak(8)}`;
    const pengguna = sesi ? b.pengguna.find((x) => x.id === sesi.uid) : undefined;
    let data: Record<string, unknown>;
    if (d.aksi === "lapor") {
      const alasan = teks(d.alasan, 500);
      if (alasan.length < 3) throw new Galat(400, "Tulis alasan laporan.");
      data = { id, labelId: kode, pihak: teks(d.pihak, 40) || "Penjual", alasan, pelapor: pengguna?.nama ?? "Pembeli tanpa akun", status: "baru", waktu: Date.now() };
    } else if (d.aksi === "ulas") {
      const bintang = Number(d.bintang);
      const isi = teks(d.teks, 500);
      if (!(bintang >= 1 && bintang <= 5) || !isi) throw new Galat(400, "Ulasan belum lengkap.");
      const usahaId = teks(d.usahaId, 40) || String(label.data.rphId);
      data = { id, labelId: kode, usahaId, bintang: Math.round(bintang), teks: isi, personaId: pengguna?.id ?? "tamu", waktu: Date.now() };
    } else throw new Galat(400, "Aksi tidak dikenal.");
    const k = d.aksi === "lapor" ? "laporan" : "ulasan";
    b.entitas[k][id] = { data, ...hitungLingkup(b, k, id, data), diubah: Date.now(), oleh: pengguna?.id };
    if (k === "laporan") {
      const nid = `N-${kodeAcak(8)}`;
      const n = { id: nid, untuk: "tim", teks: `Laporan baru untuk label ${kode}: ${data.alasan}`, link: "/tim", waktu: Date.now(), dibaca: false };
      b.entitas.notif[nid] = { data: n, ...hitungLingkup(b, "notif", nid, n), diubah: Date.now() };
    }
  });
  return ok();
});
