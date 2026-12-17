import type { Data } from "./seed";
import { stokPenjual } from "./store";
import { HARI, kisaran, tgl } from "./util";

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
        out.push({ id: `stok-${b.id}`, tingkat: "penting", judul: `Stok ${b.nama} di bawah minimum`, isi: `Tinggal ${b.stok} ${b.satuan}, batas minimum ${b.minimum} ${b.satuan}. Saran: pesan ulang minggu ini.`, link: "/peternakan/inventaris", aksi: "Lihat inventaris" });
      for (const bt of b.batch)
        if (bt.kedaluwarsa && bt.kedaluwarsa - now < 30 * HARI && bt.kedaluwarsa > now)
          out.push({ id: `exp-${b.id}-${bt.kode}`, tingkat: "perhatian", judul: `${b.nama} batch ${bt.kode} segera kedaluwarsa`, isi: `Kedaluwarsa ${tgl(bt.kedaluwarsa)}. Pakai batch ini lebih dulu.`, link: "/peternakan/inventaris" });
    }
    const ternak = st.ternak.filter((t) => t.pemegangId === usahaId && ["aktif", "siap_jual", "titipan", "dalam_proses"].includes(t.status));
    const menunggu = st.catatan.filter((c) => c.usahaId === usahaId && c.status === "menunggu").length;
    if (menunggu) out.push({ id: "setuju", tingkat: "perhatian", judul: `${menunggu} catatan menunggu persetujuan`, isi: "Catatan dari Anak Kandang belum tampil di halaman QR sampai disetujui.", link: "/peternakan/catatan", aksi: "Tinjau catatan" });
    const belumPakan = ternak.filter((t) => !st.catatan.some((c) => c.ternakId === t.id && c.jenis === "pakan" && c.waktu >= hariIni.getTime()));
    if (belumPakan.length)
      out.push({ id: "pakan", tingkat: belumPakan.some((t) => t.status === "titipan") ? "penting" : "info", judul: `Pakan hari ini belum tercatat untuk ${belumPakan.length} ternak`, isi: `${belumPakan.slice(0, 4).map((t) => t.nama).join(", ")}${belumPakan.length > 4 ? ", dan lainnya" : ""}.${belumPakan.some((t) => t.status === "titipan") ? " Ada ternak titipan: hari tanpa catatan wajib mengurangi dana jaminan." : ""}`, link: "/peternakan/catatan", aksi: "Catat pakan" });
    for (const t of ternak) {
      if (now - t.tanggalTimbang > 10 * HARI)
        out.push({ id: `timbang-${t.id}`, tingkat: "info", judul: `${t.nama} belum ditimbang ${Math.floor((now - t.tanggalTimbang) / HARI)} hari`, isi: "Timbang rutin membantu memantau pertumbuhan dan jadi pembanding di gerbang RPH.", link: `/peternakan/ternak/${t.id}` });
      if (t.masaHentiSampai && t.masaHentiSampai > now)
        out.push({ id: `henti-${t.id}`, tingkat: "info", judul: `${t.nama} dalam masa henti obat`, isi: `Belum boleh dijual atau dikirim ke Rumah Potong sampai ${tgl(t.masaHentiSampai)}.${t.kelamin === "Betina" && t.betinaProduktif ? " Susu hasil perah selama masa ini dibuang." : ""}`, link: `/peternakan/ternak/${t.id}` });
    }
    const tawar = st.tawaran.filter((w) => w.status === "terbuka" && st.ternak.find((t) => t.id === w.ternakId)?.pemegangId === usahaId).length;
    if (tawar) out.push({ id: "tawar", tingkat: "perhatian", judul: `${tawar} tawaran menunggu jawaban`, isi: "Tidak ada batas waktu, tetapi pembeli menunggu kabar.", link: "/peternakan/penjualan", aksi: "Jawab tawaran" });
    const kirim = st.pesanan.filter((p) => p.penjualId === usahaId && p.status === "dibayar").length;
    if (kirim) out.push({ id: "kirim", tingkat: "penting", judul: `${kirim} pesanan sudah dibayar, siap dikirim`, isi: "Dana ditahan di DOKU dan dilepas setelah pembeli memindai QR di gerbang.", link: "/peternakan/penjualan", aksi: "Kirim ternak" });
  }
  if (u.jenis === "rph") {
    const datang = st.ternak.filter((t) => t.status === "dikirim" && t.tujuanRphId === usahaId).length;
    if (datang) out.push({ id: "datang", tingkat: "perhatian", judul: `${datang} ternak sedang menuju RPH`, isi: "Pindai QR di gerbang saat tiba. Sistem memeriksa lima syarat penerimaan.", link: "/rph", aksi: "Buka antrean" });
    const bersih = st.kebersihan.some((k) => k.rphId === usahaId && k.tanggal >= hariIni.getTime());
    if (!bersih) out.push({ id: "bersih", tingkat: "penting", judul: "Daftar kebersihan giliran ini belum diisi", isi: "Pemotongan tetap bisa dicatat, tetapi diberi tanda \"kebersihan belum dicatat\" dan masuk rekam jejak.", link: "/rph", aksi: "Isi sekarang" });
    for (const p of st.proses.filter((x) => x.rphId === usahaId && x.diLuarKisaran)) {
      const t = st.ternak.find((x) => x.id === p.ternakId)!;
      const [a, b] = kisaran(t.jenis, t.ras);
      out.push({ id: `karkas-${t.id}`, tingkat: "info", judul: `Hasil karkas ${t.nama} ${p.hasilKarkas}% di luar kisaran ${a}–${b}%`, isi: "Keterangan sudah ditulis. Bila berulang dari Peternakan yang sama, Tim TernaQin menerima peringatan." });
    }
  }
  if (u.jenis === "penjual") {
    const stok = stokPenjual(st, usahaId);
    for (const r of stok.filter((x) => x.sisa > 0)) {
      if (r.batasSimpan < now)
        out.push({ id: `lewat-${r.labelId}-${r.bagian}`, tingkat: "penting", judul: `${r.bagian} (${r.labelId}) lewat batas simpan`, isi: "Turunkan QR label ini dari tempat jualan dan catat sebagai dibuang.", link: "/penjual" });
      else if (r.batasSimpan - now < 2 * HARI)
        out.push({ id: `segera-${r.labelId}-${r.bagian}`, tingkat: "perhatian", judul: `Jual segera: ${r.bagian} ${r.sisa} kg`, isi: `Batas simpan ${tgl(r.batasSimpan)}. Saran: beri harga khusus hari ini.`, link: "/penjual/kasir", aksi: "Buka kasir" });
    }
    const datang = st.penyaluran.filter((p) => p.penerimaUsahaId === usahaId && p.status === "dikirim").length;
    if (datang) out.push({ id: "terima", tingkat: "perhatian", judul: `${datang} kiriman daging menunggu diterima`, isi: "Pindai QR label induk, timbang, dan catat suhunya.", link: "/penjual", aksi: "Terima" });
    for (const b of st.barang.filter((x) => x.usahaId === usahaId && x.stok < x.minimum))
      out.push({ id: `stok-${b.id}`, tingkat: "info", judul: `Stok ${b.nama} di bawah minimum`, isi: `Tinggal ${b.stok} ${b.satuan}.` });
  }
  const urut = { penting: 0, perhatian: 1, info: 2 };
  return out.sort((a, b) => urut[a.tingkat] - urut[b.tingkat]);
}
