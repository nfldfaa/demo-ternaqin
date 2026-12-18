import type { Data } from "./seed";
import { stokPenjual } from "./store";
import { HARI, kg, kisaran, tgl } from "./util";

export interface Saran {
  id: string;
  tingkat: "info" | "perhatian" | "penting";
  judul: string;
  isi: string;
  link?: string;
  aksi?: string;
}

/** Sistem Cerdas: hanya memberi peringatan dan saran, tidak pernah mengubah data sendiri. */
export function saranUntuk(st: Data, usahaId: string, now = Date.now()): Saran[] {
  const u = st.usaha.find((x) => x.id === usahaId);
  if (!u) return [];
  const out: Saran[] = [];
  const hariIni = new Date(now); hariIni.setHours(0, 0, 0, 0);
  if (u.jenis === "peternakan") {
    for (const b of st.barang.filter((x) => x.usahaId === usahaId)) {
      if (b.stok < b.minimum)
        out.push({ id: `stok-${b.id}`, tingkat: "penting", judul: `Stok ${b.nama} menipis`, isi: `Sisa ${b.stok} dari minimum ${b.minimum} ${b.satuan}`, link: "/peternakan/inventaris", aksi: "Pesan" });
      for (const bt of b.batch)
        if (bt.kedaluwarsa && bt.kedaluwarsa - now < 30 * HARI && bt.kedaluwarsa > now)
          out.push({ id: `exp-${b.id}-${bt.kode}`, tingkat: "perhatian", judul: `${b.nama} hampir kedaluwarsa`, isi: `Batch ${bt.kode} · ${tgl(bt.kedaluwarsa)}`, link: "/peternakan/inventaris", aksi: "Lihat" });
    }
    const ternak = st.ternak.filter((t) => t.pemegangId === usahaId && ["aktif", "siap_jual", "titipan", "dalam_proses"].includes(t.status));
    const menunggu = st.catatan.filter((c) => c.usahaId === usahaId && c.status === "menunggu").length;
    if (menunggu) out.push({ id: "setuju", tingkat: "perhatian", judul: `${menunggu} catatan perlu disetujui`, isi: "Dari anak kandang", link: "/peternakan/catatan", aksi: "Tinjau" });
    const belumPakan = ternak.filter((t) => !st.catatan.some((c) => c.ternakId === t.id && c.jenis === "pakan" && c.waktu >= hariIni.getTime()));
    if (belumPakan.length)
      out.push({ id: "pakan", tingkat: belumPakan.some((t) => t.status === "titipan") ? "penting" : "info", judul: `${belumPakan.length} ternak belum dicatat pakannya`, isi: belumPakan.some((t) => t.status === "titipan") ? "Termasuk titipan, wajib dicatat" : `${belumPakan.slice(0, 2).map((t) => t.nama).join(", ")}${belumPakan.length > 2 ? ", dll." : ""}`, link: "/peternakan/catatan", aksi: "Catat" });
    for (const t of ternak) {
      if (now - t.tanggalTimbang > 10 * HARI)
        out.push({ id: `timbang-${t.id}`, tingkat: "info", judul: `${t.nama} perlu ditimbang`, isi: `Terakhir ${Math.floor((now - t.tanggalTimbang) / HARI)} hari lalu`, link: `/peternakan/ternak/${t.id}`, aksi: "Timbang" });
      if (t.masaHentiSampai && t.masaHentiSampai > now)
        out.push({ id: `henti-${t.id}`, tingkat: "info", judul: `${t.nama} masa henti obat`, isi: `Jangan dijual sampai ${tgl(t.masaHentiSampai)}`, link: `/peternakan/ternak/${t.id}`, aksi: "Lihat" });
    }
    const tawar = st.tawaran.filter((w) => w.status === "terbuka" && st.ternak.find((t) => t.id === w.ternakId)?.pemegangId === usahaId).length;
    if (tawar) out.push({ id: "tawar", tingkat: "perhatian", judul: `${tawar} tawaran belum dijawab`, isi: "Pembeli menunggu kabar", link: "/peternakan/penjualan", aksi: "Jawab" });
    const kirim = st.pesanan.filter((p) => p.penjualId === usahaId && p.status === "dibayar").length;
    if (kirim) out.push({ id: "kirim", tingkat: "penting", judul: `${kirim} pesanan siap dikirim`, isi: "Sudah dibayar", link: "/peternakan/penjualan", aksi: "Kirim" });
  }
  if (u.jenis === "rph") {
    const datang = st.ternak.filter((t) => t.status === "dikirim" && t.tujuanRphId === usahaId).length;
    if (datang) out.push({ id: "datang", tingkat: "perhatian", judul: `${datang} ternak dalam perjalanan`, isi: "Pindai QR saat tiba di gerbang", link: "/rph?pindai=1", aksi: "Pindai" });
    const bersih = st.kebersihan.some((k) => k.rphId === usahaId && k.tanggal >= hariIni.getTime());
    if (!bersih) out.push({ id: "bersih", tingkat: "penting", judul: "Cek kebersihan belum diisi", isi: "Giliran hari ini", link: "/rph?bersih=1", aksi: "Isi" });
    for (const p of st.proses.filter((x) => x.rphId === usahaId && x.diLuarKisaran)) {
      const t = st.ternak.find((x) => x.id === p.ternakId)!;
      const [a, b] = kisaran(t.jenis, t.ras);
      out.push({ id: `karkas-${t.id}`, tingkat: "info", judul: `Karkas ${t.nama} di luar kisaran`, isi: `${p.hasilKarkas}% (normal ${a}–${b}%)` });
    }
  }
  if (u.jenis === "penjual") {
    const stok = stokPenjual(st, usahaId);
    for (const r of stok.filter((x) => x.sisa > 0)) {
      if (r.batasSimpan < now)
        out.push({ id: `lewat-${r.labelId}-${r.bagian}`, tingkat: "penting", judul: `${r.bagian} lewat batas simpan`, isi: `Label ${r.labelId} · tarik dari etalase`, link: "/penjual", aksi: "Lihat" });
      else if (r.batasSimpan - now < 2 * HARI)
        out.push({ id: `segera-${r.labelId}-${r.bagian}`, tingkat: "perhatian", judul: `Jual segera: ${r.bagian}`, isi: `${kg(r.sisa)} · batas ${tgl(r.batasSimpan)}`, link: "/penjual/kasir", aksi: "Jual" });
    }
    const datang = st.penyaluran.filter((p) => p.penerimaUsahaId === usahaId && p.status === "dikirim").length;
    if (datang) out.push({ id: "terima", tingkat: "perhatian", judul: `${datang} kiriman daging tiba`, isi: "Pindai label, timbang, cek suhu", link: "/penjual", aksi: "Terima" });
    for (const b of st.barang.filter((x) => x.usahaId === usahaId && x.stok < x.minimum))
      out.push({ id: `stok-${b.id}`, tingkat: "info", judul: `Stok ${b.nama} menipis`, isi: `Sisa ${b.stok} ${b.satuan}` });
  }
  const urut = { penting: 0, perhatian: 1, info: 2 };
  return out.sort((a, b) => urut[a.tingkat] - urut[b.tingkat]);
}
