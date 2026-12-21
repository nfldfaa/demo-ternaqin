import type {
  Angkur, Barang, Biaya, Catatan, LabelInduk, Laporan, Mutasi, Notif, Penjualan, Penyaluran,
  Peringatan, Persona, Pesanan, ProsesRph, Tawaran, Ternak, Tugas, Ulasan, Usaha, Kebersihan, Sengketa, Undangan,
} from "./types";
import { HARI, biayaLayanan, sidik, tx } from "./util";

export interface Data {
  usaha: Usaha[];
  persona: Persona[];
  ternak: Ternak[];
  catatan: Catatan[];
  barang: Barang[];
  mutasi: Mutasi[];
  tugas: Tugas[];
  biaya: Biaya[];
  tawaran: Tawaran[];
  pesanan: Pesanan[];
  proses: ProsesRph[];
  label: LabelInduk[];
  penyaluran: Penyaluran[];
  penjualan: Penjualan[];
  laporan: Laporan[];
  ulasan: Ulasan[];
  notif: Notif[];
  peringatan: Peringatan[];
  sengketa: Sengketa[];
  angkur: Angkur[];
  kebersihan: Kebersihan[];
  undangan: Undangan[];
  poin: Record<string, number>;
  seq: number;
}

export const USAHA: Usaha[] = [
  { id: "u-sr", nama: "Peternakan Sumber Rejeki", jenis: "peternakan", kota: "Boyolali", alamat: "Desa Mojosongo, Boyolali, Jawa Tengah", lat: -7.5306, lng: 110.6, grup: "g-darto", rekamJejak: 92 },
  { id: "u-sk", nama: "Sumber Rejeki Kambing Perah", jenis: "peternakan", kota: "Klaten", alamat: "Kec. Jatinom, Klaten, Jawa Tengah", lat: -7.6, lng: 110.6, grup: "g-darto", rekamJejak: 90 },
  { id: "u-lm", nama: "Peternakan Lembu Makmur", jenis: "peternakan", kota: "Salatiga", alamat: "Kec. Tingkir, Salatiga, Jawa Tengah", lat: -7.3405, lng: 110.508, grup: "g-yusuf", rekamJejak: 81 },
  { id: "u-rph", nama: "RPH Sentosa Semarang", jenis: "rph", kota: "Semarang", alamat: "Jl. Industri Raya, Semarang, Jawa Tengah", lat: -7.0051, lng: 110.4381, grup: "g-wulan", halal: true, rekamJejak: 95 },
  { id: "u-tdb", nama: "Toko Daging Barokah", jenis: "penjual", kota: "Semarang", alamat: "Jl. Pandanaran, Semarang", lat: -6.9844, lng: 110.4153, grup: "g-bayu", jenisTempat: "Toko daging", rekamJejak: 88 },
];

export const SANDI_CONTOH = "ternaqin123";

export const PERSONA: Persona[] = [
  { id: "p-darto", nama: "Pak Darto", peran: "Pemilik", lapis: "pemilik", usahaId: "u-sr", avatar: "🧑🏽‍🌾", email: "darto@sumberrejeki.id", sandi: SANDI_CONTOH, telepon: "0812 2700 1101" },
  { id: "p-rina", nama: "Rina", peran: "Manajer Kandang", lapis: "pengelola", usahaId: "u-sr", avatar: "👩🏽‍💼", email: "rina@sumberrejeki.id", sandi: SANDI_CONTOH, telepon: "0812 2700 1102" },
  { id: "p-joko", nama: "Joko", peran: "Anak Kandang", lapis: "pekerja", usahaId: "u-sr", avatar: "👨🏽‍🔧", email: "joko@sumberrejeki.id", sandi: SANDI_CONTOH, telepon: "0812 2700 1103" },
  { id: "p-yusuf", nama: "Pak Yusuf", peran: "Pemilik", lapis: "pemilik", usahaId: "u-lm", avatar: "👨🏽‍🌾", email: "yusuf@lembumakmur.id", sandi: SANDI_CONTOH },
  { id: "p-slamet", nama: "Pak Slamet", peran: "Pemilik", lapis: "pemilik", usahaId: "u-rph", avatar: "👨🏽‍💼", email: "slamet@rphsentosa.id", sandi: SANDI_CONTOH },
  { id: "p-wulan", nama: "Bu Wulan", peran: "Manajer RPH", lapis: "pengelola", usahaId: "u-rph", avatar: "👩🏽‍⚕️", email: "wulan@rphsentosa.id", sandi: SANDI_CONTOH },
  { id: "p-hasan", nama: "Pak Hasan", peran: "Juru Sembelih", lapis: "pekerja", usahaId: "u-rph", avatar: "🧔🏽", email: "hasan@rphsentosa.id", sandi: SANDI_CONTOH },
  { id: "p-ratna", nama: "Bu Ratna", peran: "Pemilik", lapis: "pemilik", usahaId: "u-tdb", avatar: "👩🏽‍💼", email: "ratna@barokah.id", sandi: SANDI_CONTOH },
  { id: "p-bayu", nama: "Mas Bayu", peran: "Manajer", lapis: "pengelola", usahaId: "u-tdb", avatar: "🧑🏽‍🍳", email: "bayu@barokah.id", sandi: SANDI_CONTOH },
  { id: "p-dewi", nama: "Dewi", peran: "Karyawan Pelayanan", tugas: "Pelayanan", lapis: "pekerja", usahaId: "u-tdb", avatar: "👩🏽", email: "dewi@barokah.id", sandi: SANDI_CONTOH },
  { id: "p-andi", nama: "Andi Pratama", peran: "Pembeli", lapis: "pembeli", avatar: "🙋🏽‍♂️", email: "andi@contoh.id", sandi: SANDI_CONTOH },
  { id: "p-tim", nama: "Sinta", peran: "Admin panel", lapis: "tim", avatar: "🛡️", email: "sinta@ternaqin.id", sandi: SANDI_CONTOH },
];

/** Peran yang bisa dipilih saat admin menambah anggota tim, per jenis usaha. */
export const PERAN_TIM: Record<string, { peran: string; lapis: "pemilik" | "pengelola" | "pekerja" | "dokter"; ket: string }[]> = {
  peternakan: [
    { peran: "Pemilik", lapis: "pemilik", ket: "Pemilik usaha: akses penuh, keuangan, kelola tim" },
    { peran: "Manajer Kandang", lapis: "pengelola", ket: "Setujui catatan, atur tugas, stok, dan penjualan" },
    { peran: "Anak Kandang", lapis: "pekerja", ket: "Catat pakan, timbang, kesehatan. Ternak baru menunggu persetujuan" },
    { peran: "Dokter Hewan", lapis: "dokter", ket: "Usulan dokumen: kesehatan, obat, vaksin, dan peringatan wabah saja" },
  ],
  rph: [
    { peran: "Pemilik", lapis: "pemilik", ket: "Akses penuh, kelola semua anggota, rekening" },
    { peran: "Manajer RPH", lapis: "pengelola", ket: "Periksa sebelum potong, terbitkan label induk, beli ternak" },
    { peran: "Juru Sembelih", lapis: "pekerja", ket: "Terima ternak, sembelih, dan catat potongan" },
    { peran: "Dokter Hewan", lapis: "dokter", ket: "Usulan dokumen: periksa sebelum dan sesudah potong" },
  ],
  penjual: [
    { peran: "Pemilik", lapis: "pemilik", ket: "Akses penuh, kelola semua anggota, rekening" },
    { peran: "Manajer", lapis: "pengelola", ket: "Terima stok, kasir, laporan, beli ternak" },
    { peran: "Karyawan Gudang", lapis: "pekerja", ket: "Terima kiriman dan urus stok" },
    { peran: "Karyawan Pelayanan", lapis: "pekerja", ket: "Melayani pembeli di kasir" },
    { peran: "Karyawan Pengiriman", lapis: "pekerja", ket: "Terima kiriman dan antar pesanan" },
  ],
};

export function buatSeed(now = Date.now()): Data {
  const d0 = new Date(now);
  d0.setHours(0, 0, 0, 0);
  const hari0 = d0.getTime();
  const lalu = (h: number, jamKe = 8) => hari0 - h * HARI + jamKe * 3600_000;

  const t = (p: Partial<Ternak> & Pick<Ternak, "id" | "nama" | "jenis" | "ras" | "kelamin" | "bobot" | "kandang" | "warna">): Ternak => ({
    lahir: lalu(700),
    pemegangId: "u-sr",
    pemilikId: "u-sr",
    pemilikNama: "Peternakan Sumber Rejeki",
    status: "aktif",
    tanggalTimbang: lalu(3),
    dibuat: lalu(120),
    ...p,
  });

  const ternak: Ternak[] = [
    t({ id: "TQ-SR-0001", nama: "Gagah", jenis: "Sapi", ras: "Limousin", kelamin: "Jantan", bobot: 482, kandang: "Kandang A", warna: "#b45309", lahir: lalu(760), status: "siap_jual", harga: 24_500_000, bolehTitip: true, tarifRawat: 50_000 }),
    t({ id: "TQ-SR-0002", nama: "Bima", jenis: "Sapi", ras: "Simental", kelamin: "Jantan", bobot: 455, kandang: "Kandang A", warna: "#92400e", lahir: lalu(690) }),
    t({ id: "TQ-SR-0003", nama: "Melati", jenis: "Sapi", ras: "PO", kelamin: "Betina", betinaProduktif: true, bobot: 381, kandang: "Kandang B", warna: "#d6d3d1", lahir: lalu(1100) }),
    t({ id: "TQ-SR-0004", nama: "Jalu", jenis: "Sapi", ras: "Bali", kelamin: "Jantan", bobot: 348, kandang: "Kandang B", warna: "#7c2d12", masaHentiSampai: hari0 + 5 * HARI }),
    t({ id: "TQ-SR-0005", nama: "Kencana", jenis: "Kambing", ras: "Etawa", kelamin: "Betina", betinaProduktif: true, bobot: 52, kandang: "Kandang Perah", warna: "#f5f5f4", lahir: lalu(900) }),
    t({ id: "TQ-SR-0006", nama: "Sekar", jenis: "Kambing", ras: "Etawa", kelamin: "Betina", betinaProduktif: true, bobot: 48, kandang: "Kandang Perah", warna: "#e7e5e4", lahir: lalu(800) }),
    t({ id: "TQ-SR-0007", nama: "Bagus", jenis: "Domba", ras: "Garut", kelamin: "Jantan", bobot: 43, kandang: "Kandang C", warna: "#fafaf9", lahir: lalu(420), status: "siap_jual", harga: 3_200_000, bolehTitip: true, gratisRawat: true, tarifRawat: 15_000 }),
    t({ id: "TQ-SR-0008", nama: "Arjuna", jenis: "Sapi", ras: "Limousin", kelamin: "Jantan", bobot: 471, kandang: "Kandang A", warna: "#a16207", lahir: lalu(740), status: "dikirim", tujuanRphId: "u-rph", tanggalTimbang: lalu(1) }),
    t({ id: "TQ-SR-0009", nama: "Perkasa", jenis: "Sapi", ras: "Simental", kelamin: "Jantan", bobot: 512, kandang: "Kandang A", warna: "#78350f", lahir: lalu(800), status: "dipotong", pemegangId: "u-rph", pemilikId: "u-rph", pemilikNama: "RPH Sentosa Semarang", tanggalTimbang: lalu(4) }),
    t({ id: "TQ-SR-0010", nama: "Wira", jenis: "Kambing", ras: "Kacang", kelamin: "Jantan", bobot: 31, kandang: "Kandang C", warna: "#57534e", lahir: lalu(400), status: "siap_jual", harga: 2_400_000, bolehTitip: false }),
    t({ id: "TQ-SR-0011", nama: "Gembul", jenis: "Domba", ras: "Garut", kelamin: "Jantan", bobot: 45, kandang: "Kandang C", warna: "#e7e5e4", lahir: lalu(450), status: "titipan", pemilikId: "p-andi", pemilikNama: "Andi Pratama", tarifRawat: 15_000 }),
    t({ id: "TQ-SK-0001", nama: "Lestari", jenis: "Kambing", ras: "Saanen", kelamin: "Betina", betinaProduktif: true, bobot: 58, kandang: "Kandang Perah 1", warna: "#fafaf9", lahir: lalu(950), pemegangId: "u-sk", pemilikId: "u-sk", pemilikNama: "Sumber Rejeki Kambing Perah" }),
    t({ id: "TQ-SK-0002", nama: "Ayu", jenis: "Kambing", ras: "Etawa", kelamin: "Betina", betinaProduktif: true, bobot: 49, kandang: "Kandang Perah 1", warna: "#e7e5e4", lahir: lalu(870), pemegangId: "u-sk", pemilikId: "u-sk", pemilikNama: "Sumber Rejeki Kambing Perah", masaHentiSampai: hari0 + 3 * HARI }),
    t({ id: "TQ-SK-0003", nama: "Dewi", jenis: "Kambing", ras: "Sapera", kelamin: "Betina", betinaProduktif: true, bobot: 54, kandang: "Kandang Perah 2", warna: "#f5f5f4", lahir: lalu(1010), pemegangId: "u-sk", pemilikId: "u-sk", pemilikNama: "Sumber Rejeki Kambing Perah" }),
    t({ id: "TQ-SK-0004", nama: "Jago", jenis: "Kambing", ras: "Etawa", kelamin: "Jantan", bobot: 66, kandang: "Kandang Pejantan", warna: "#57534e", lahir: lalu(1200), pemegangId: "u-sk", pemilikId: "u-sk", pemilikNama: "Sumber Rejeki Kambing Perah" }),
    t({ id: "TQ-LM-0001", nama: "Raja", jenis: "Sapi", ras: "PO", kelamin: "Jantan", bobot: 410, kandang: "Kandang 1", warna: "#a8a29e", pemegangId: "u-rph", pemilikId: "u-rph", pemilikNama: "RPH Sentosa Semarang", status: "dipotong", tanggalTimbang: lalu(9) }),
    t({ id: "TQ-LM-0002", nama: "Kliwon", jenis: "Sapi", ras: "Madura", kelamin: "Jantan", bobot: 330, kandang: "Kandang 1", warna: "#b45309", pemegangId: "u-lm", pemilikId: "u-lm", pemilikNama: "Peternakan Lembu Makmur", status: "siap_jual", harga: 17_800_000, bolehTitip: false }),
  ];

  // Catatan harian 14 hari terakhir
  const catatan: Catatan[] = [];
  let n = 0;
  const tambah = (c: Omit<Catatan, "id" | "hash" | "perangkat" | "diterimaServer"> & { perangkat?: string }) => {
    n++;
    const id = `C-${String(n).padStart(4, "0")}`;
    catatan.push({ perangkat: "Android · HP Joko", diterimaServer: c.waktu + 40_000, ...c, id, hash: sidik(`${id}|${c.ternakId}|${c.jenis}|${c.ringkas}`) });
  };
  const aktif = ternak.filter((x) => x.pemegangId === "u-sr" || x.id === "TQ-SR-0009");
  for (let h = 14; h >= 1; h--) {
    for (const x of aktif) {
      if (x.id === "TQ-SR-0009" && h < 5) continue;
      const pakanKg = x.jenis === "Sapi" ? 28 : 4;
      tambah({ ternakId: x.id, usahaId: "u-sr", jenis: "pakan", ringkas: `Pakan: rumput gajah ${pakanKg} kg + konsentrat ${x.jenis === "Sapi" ? 3 : 0.5} kg`, nilai: pakanKg, pelaksanaId: "p-joko", pencatatId: "p-joko", waktu: lalu(h, 6.5), status: "disetujui", disetujuiOleh: "p-rina" });
      if (x.jenis === "Kambing" && x.betinaProduktif) {
        tambah({ ternakId: x.id, usahaId: "u-sr", jenis: "perah", ringkas: `Perah pagi: ${(1.1 + (h % 3) * 0.1).toFixed(1)} liter`, nilai: 1.1 + (h % 3) * 0.1, pelaksanaId: "p-joko", pencatatId: "p-joko", waktu: lalu(h, 5.5), status: "disetujui", disetujuiOleh: "p-rina" });
      }
      if (h % 7 === 3) {
        tambah({ ternakId: x.id, usahaId: "u-sr", jenis: "timbang", ringkas: `Timbang: ${x.bobot - 4} kg`, nilai: x.bobot - 4, pelaksanaId: "p-rina", pencatatId: "p-rina", waktu: lalu(h, 9), status: "disetujui", perangkat: "Android · HP Rina" });
      }
    }
  }
  tambah({ ternakId: "TQ-SR-0004", usahaId: "u-sr", jenis: "kesehatan", ringkas: "Pincang kaki belakang kiri, nafsu makan turun", pelaksanaId: "p-joko", pencatatId: "p-joko", waktu: lalu(4, 7), status: "disetujui", disetujuiOleh: "p-rina" });
  tambah({ ternakId: "TQ-SR-0004", usahaId: "u-sr", jenis: "obat", ringkas: "Suntik antibiotik (drh. Fajar). Masa henti obat 9 hari", nilai: 9, pelaksanaId: "p-rina", pencatatId: "p-rina", waktu: lalu(4, 10), status: "disetujui", perangkat: "Android · HP Rina" });
  tambah({ ternakId: "TQ-SR-0001", usahaId: "u-sr", jenis: "vaksin", ringkas: "Vaksin SE (Septicaemia Epizootica)", pelaksanaId: "p-rina", pencatatId: "p-rina", waktu: lalu(30, 9), status: "disetujui", perangkat: "Android · HP Rina" });
  for (let h = 6; h >= 1; h--) {
    for (const [tid, l] of [["TQ-SK-0001", 1.8], ["TQ-SK-0002", 1.4], ["TQ-SK-0003", 1.6]] as const) {
      const buang = tid === "TQ-SK-0002" && h <= 2;
      tambah({ ternakId: tid, usahaId: "u-sk", jenis: "perah", ringkas: `Perah pagi: ${(l + (h % 3) * 0.1).toFixed(1).replace(".", ",")} liter${buang ? " (dibuang, masa henti obat)" : ""}`, nilai: buang ? 0 : l + (h % 3) * 0.1, pelaksanaId: "p-darto", pencatatId: "p-darto", waktu: lalu(h, 5.5), status: "disetujui_sendiri", perangkat: "Android · HP Darto" });
    }
  }
  tambah({ ternakId: "TQ-SK-0002", usahaId: "u-sk", jenis: "obat", ringkas: "Obat mastitis (drh. Fajar). Masa henti obat 5 hari, susu dibuang", nilai: 5, pelaksanaId: "p-darto", pencatatId: "p-darto", waktu: lalu(2, 9), status: "disetujui_sendiri", perangkat: "Android · HP Darto" });
  tambah({ ternakId: "TQ-SR-0011", usahaId: "u-sr", jenis: "masuk", ringkas: "Dibeli Andi Pratama, dititipkan sampai 30 hari", pelaksanaId: "p-rina", pencatatId: "p-rina", waktu: lalu(6, 13), status: "disetujui", perangkat: "Android · HP Rina" });
  // catatan hari ini menunggu persetujuan
  for (const id of ["TQ-SR-0001", "TQ-SR-0002", "TQ-SR-0003"]) {
    tambah({ ternakId: id, usahaId: "u-sr", jenis: "pakan", ringkas: "Pakan: rumput gajah 28 kg + konsentrat 3 kg", nilai: 28, pelaksanaId: "p-joko", pencatatId: "p-joko", waktu: lalu(0, 6.5), status: "menunggu" });
  }
  tambah({ ternakId: "TQ-SR-0005", usahaId: "u-sr", jenis: "perah", ringkas: "Perah pagi: 1,2 liter", nilai: 1.2, pelaksanaId: "p-joko", pencatatId: "p-joko", waktu: lalu(0, 5.5), status: "menunggu" });

  const label: LabelInduk[] = [
    {
      id: "LI-0001", ternakId: "TQ-SR-0009", rphId: "u-rph", terbit: lalu(3, 10), juruSembelih: "Pak Hasan (juru sembelih halal)", kebersihanOk: true, status: "aktif",
      bagian: [
        { nama: "Has dalam", berat: 6 }, { nama: "Has luar", berat: 10 }, { nama: "Daging paha", berat: 62 },
        { nama: "Sandung lamur", berat: 18 }, { nama: "Daging iga", berat: 24 }, { nama: "Sengkel", berat: 16 },
        { nama: "Tetelan", berat: 20 }, { nama: "Tulang", berat: 52 }, { nama: "Lemak", berat: 14 },
        { nama: "Jeroan", berat: 32 }, { nama: "Kepala", berat: 18 }, { nama: "Kaki dan buntut", berat: 14 }, { nama: "Kulit", berat: 38 },
      ],
      total: 324, hash: sidik("LI-0001|TQ-SR-0009|u-rph"), tx: tx("angkur-w1"), blok: 66_214_903, diangkurPada: lalu(1, 2),
    },
    {
      id: "LI-0002", ternakId: "TQ-LM-0001", rphId: "u-rph", terbit: lalu(8, 10), juruSembelih: "Pak Hasan (juru sembelih halal)", kebersihanOk: true, status: "aktif",
      bagian: [
        { nama: "Has luar", berat: 8 }, { nama: "Daging paha", berat: 48 }, { nama: "Daging iga", berat: 18 }, { nama: "Tetelan", berat: 16 },
        { nama: "Tulang", berat: 40 }, { nama: "Jeroan", berat: 26 }, { nama: "Kulit", berat: 30 },
      ],
      total: 186, hash: sidik("LI-0002|TQ-LM-0001|u-rph"), tx: tx("angkur-w2"), blok: 65_998_112, diangkurPada: lalu(8, 2),
    },
  ];

  const proses: ProsesRph[] = [
    { ternakId: "TQ-SR-0009", rphId: "u-rph", tahap: "selesai", beratTerima: 508, selisihPersen: -0.8, hasilPeriksa: "lolos", waktuSembelih: lalu(3, 8), juruSembelihId: "p-hasan", beratKarkas: 286, hasilKarkas: 56.3, kelayakan: "layak", labelId: "LI-0001", mulai: lalu(4, 15) },
    { ternakId: "TQ-LM-0001", rphId: "u-rph", tahap: "selesai", beratTerima: 402, selisihPersen: -1.9, hasilPeriksa: "lolos", waktuSembelih: lalu(8, 8), juruSembelihId: "p-hasan", beratKarkas: 178, hasilKarkas: 44.3, diLuarKisaran: true, keteranganKarkas: "Ternak tampak kurus saat datang, isi perut banyak.", kelayakan: "layak", labelId: "LI-0002", mulai: lalu(9, 15) },
  ];

  const penyaluran: Penyaluran[] = [
    { id: "S-0001", labelId: "LI-0001", dariUsahaId: "u-rph", penerimaUsahaId: "u-tdb", penerimaNama: "Toko Daging Barokah", jenisTempat: "Toko daging", lokasi: "Jl. Pandanaran, Semarang", bagian: "Has dalam", berat: 6, caraSimpan: "Dingin 0–4°C", batasSimpan: lalu(-4), status: "diterima", beratDiterima: 6, suhu: 3, waktu: lalu(3, 13) },
    { id: "S-0002", labelId: "LI-0001", dariUsahaId: "u-rph", penerimaUsahaId: "u-tdb", penerimaNama: "Toko Daging Barokah", jenisTempat: "Toko daging", lokasi: "Jl. Pandanaran, Semarang", bagian: "Has luar", berat: 10, caraSimpan: "Dingin 0–4°C", batasSimpan: lalu(-4), status: "diterima", beratDiterima: 9.9, suhu: 3, waktu: lalu(3, 13) },
    { id: "S-0003", labelId: "LI-0001", dariUsahaId: "u-rph", penerimaUsahaId: "u-tdb", penerimaNama: "Toko Daging Barokah", jenisTempat: "Toko daging", lokasi: "Jl. Pandanaran, Semarang", bagian: "Daging paha", berat: 40, caraSimpan: "Dingin 0–4°C", batasSimpan: lalu(-4), status: "diterima", beratDiterima: 39.8, suhu: 4, waktu: lalu(3, 13) },
    { id: "S-0004", labelId: "LI-0001", dariUsahaId: "u-rph", penerimaUsahaId: "u-tdb", penerimaNama: "Toko Daging Barokah", jenisTempat: "Toko daging", lokasi: "Jl. Pandanaran, Semarang", bagian: "Daging iga", berat: 24, caraSimpan: "Beku −18°C", batasSimpan: lalu(-60), status: "diterima", beratDiterima: 24, suhu: -17, waktu: lalu(3, 13) },
    { id: "S-0005", labelId: "LI-0001", dariUsahaId: "u-rph", penerimaNama: "Lapak Bu Sri", jenisTempat: "Pasar", lokasi: "Pasar Johar, Semarang", bagian: "Daging paha", berat: 22, caraSimpan: "Suhu ruang, jual hari itu", batasSimpan: lalu(2), status: "belum_dikonfirmasi", waktu: lalu(3, 14) },
    { id: "S-0006", labelId: "LI-0001", dariUsahaId: "u-rph", penerimaNama: "Lapak Bu Sri", jenisTempat: "Pasar", lokasi: "Pasar Johar, Semarang", bagian: "Sengkel", berat: 16, caraSimpan: "Suhu ruang, jual hari itu", batasSimpan: lalu(2), status: "belum_dikonfirmasi", waktu: lalu(3, 14) },
    { id: "S-0007", labelId: "LI-0001", dariUsahaId: "u-rph", penerimaNama: "Warung Soto Pak Min", jenisTempat: "Rumah makan", lokasi: "Jl. Gajahmada, Semarang", bagian: "Jeroan", berat: 32, caraSimpan: "Dingin 0–4°C", batasSimpan: lalu(1), status: "belum_dikonfirmasi", waktu: lalu(3, 15) },
    { id: "S-0008", labelId: "LI-0001", dariUsahaId: "u-rph", penerimaNama: "UD Kulit Jaya", jenisTempat: "Lainnya (pengrajin kulit)", lokasi: "Kab. Magelang", bagian: "Kulit", berat: 38, caraSimpan: "Garam kering", batasSimpan: lalu(-90), status: "belum_dikonfirmasi", waktu: lalu(3, 15) },
    { id: "S-0009", labelId: "LI-0002", dariUsahaId: "u-rph", penerimaUsahaId: "u-tdb", penerimaNama: "Toko Daging Barokah", jenisTempat: "Toko daging", lokasi: "Jl. Pandanaran, Semarang", bagian: "Daging paha", berat: 30, caraSimpan: "Dingin 0–4°C", batasSimpan: hari0 + 1 * HARI, status: "diterima", beratDiterima: 29.6, suhu: 4, waktu: lalu(8, 13) },
    { id: "S-0010", labelId: "LI-0002", dariUsahaId: "u-rph", penerimaUsahaId: "u-tdb", penerimaNama: "Toko Daging Barokah", jenisTempat: "Toko daging", lokasi: "Jl. Pandanaran, Semarang", bagian: "Has luar", berat: 8, caraSimpan: "Dingin 0–4°C", batasSimpan: hari0 + 1 * HARI, status: "diterima", beratDiterima: 8, suhu: 4, waktu: lalu(8, 13) },
    { id: "S-0011", labelId: "LI-0001", dariUsahaId: "u-rph", penerimaUsahaId: "u-tdb", penerimaNama: "Toko Daging Barokah", jenisTempat: "Toko daging", lokasi: "Jl. Pandanaran, Semarang", bagian: "Sandung lamur", berat: 18, caraSimpan: "Dingin 0–4°C", batasSimpan: lalu(-4), status: "dikirim", waktu: lalu(0, 7) },
  ];

  const penjualan: Penjualan[] = [
    { id: "J-0001", usahaId: "u-tdb", kasirId: "p-dewi", metode: "QRIS toko", waktu: lalu(2, 10), total: 280_000, items: [{ labelId: "LI-0001", bagian: "Daging paha", berat: 2, hargaKg: 140_000 }] },
    { id: "J-0002", usahaId: "u-tdb", kasirId: "p-dewi", metode: "Tunai", waktu: lalu(2, 15), total: 330_000, items: [{ labelId: "LI-0001", bagian: "Has dalam", berat: 1.5, hargaKg: 220_000 }] },
    { id: "J-0003", usahaId: "u-tdb", kasirId: "p-dewi", metode: "Transfer", waktu: lalu(1, 11), total: 1_120_000, items: [{ labelId: "LI-0001", bagian: "Daging paha", berat: 8, hargaKg: 140_000 }] },
    { id: "J-0004", usahaId: "u-tdb", kasirId: "p-dewi", metode: "Tunai", waktu: lalu(1, 16), total: 2_100_000, items: [{ labelId: "LI-0002", bagian: "Daging paha", berat: 15, hargaKg: 140_000 }] },
    { id: "J-0005", usahaId: "u-tdb", kasirId: "p-bayu", metode: "QRIS toko", waktu: lalu(0, 9), total: 360_000, items: [{ labelId: "LI-0001", bagian: "Daging iga", berat: 3, hargaKg: 120_000 }] },
  ];

  const hargaTitip = 3_200_000;
  const rawatTitip = 0; // gratis rawat
  const pesanan: Pesanan[] = [
    {
      id: "P-0001", ternakId: "TQ-SR-0008", penjualId: "u-sr", pembeliPersonaId: "p-wulan", pembeliUsahaId: "u-rph", pembeliNama: "RPH Sentosa Semarang",
      harga: 23_800_000, biayaRawat: 0, total: 23_800_000, biayaLayanan: biayaLayanan(23_800_000), status: "dikirim", va: "8808 1203 4471 0001", bank: "BCA",
      danaDitahan: 23_800_000, danaDilepas: 0, dibuat: lalu(1, 9),
      log: [
        { waktu: lalu(1, 9), teks: "RPH Sentosa Semarang membeli dengan harga pasang" },
        { waktu: lalu(1, 9.2), teks: "Pembeli menyetujui S&K TernaQin" },
        { waktu: lalu(1, 10), teks: "Dibayar lewat VA BCA (PIN dikonfirmasi). Dana ditahan di DOKU" },
        { waktu: lalu(0, 7), teks: "Penjual mengirim ternak ke RPH Sentosa Semarang" },
      ],
    },
    {
      id: "P-0002", ternakId: "TQ-SR-0011", penjualId: "u-sr", pembeliPersonaId: "p-andi", pembeliNama: "Andi Pratama",
      harga: hargaTitip, titipHari: 30, biayaRawat: rawatTitip, total: hargaTitip, biayaLayanan: biayaLayanan(hargaTitip), status: "titip_berjalan", va: "8808 1203 4471 0002", bank: "Mandiri",
      danaDitahan: Math.round(hargaTitip * 0.1) + rawatTitip, danaDilepas: Math.round(hargaTitip * 0.9) - biayaLayanan(hargaTitip), tanggalAmbil: lalu(-24), dibuat: lalu(6, 12),
      log: [
        { waktu: lalu(6, 12), teks: "Andi Pratama membeli dengan titip 30 hari (gratis rawat)" },
        { waktu: lalu(6, 12.2), teks: "Pembeli menyetujui S&K TernaQin" },
        { waktu: lalu(6, 13), teks: "Dibayar lewat VA Mandiri. 90% harga dilepas ke penjual, dana jaminan ditahan" },
      ],
    },
    {
      id: "P-0003", ternakId: "TQ-SR-0009", penjualId: "u-sr", pembeliPersonaId: "p-wulan", pembeliUsahaId: "u-rph", pembeliNama: "RPH Sentosa Semarang",
      harga: 26_000_000, biayaRawat: 0, total: 26_000_000, biayaLayanan: 100_000, status: "selesai", va: "8808 1203 4471 0003", bank: "BCA",
      danaDitahan: 0, danaDilepas: 25_900_000, dibuat: lalu(5, 9),
      log: [
        { waktu: lalu(5, 9), teks: "Tawaran RPH Sentosa Semarang Rp26.000.000 diterima" },
        { waktu: lalu(5, 10), teks: "Dibayar lewat VA BCA. Dana ditahan" },
        { waktu: lalu(4, 15), teks: "Diterima di gerbang RPH. Dana Rp25.900.000 dilepas ke penjual" },
      ],
    },
  ];

  const tawaran: Tawaran[] = [
    { id: "T-0001", ternakId: "TQ-SR-0001", pembeliId: "p-andi", harga: 23_000_000, titipHari: 20, status: "terbuka", waktu: lalu(0, 7) },
    { id: "T-0002", ternakId: "TQ-SR-0001", pembeliId: "p-yusuf", harga: 23_600_000, status: "terbuka", waktu: lalu(1, 19) },
  ];

  const barang: Barang[] = [
    { id: "B-001", usahaId: "u-sr", nama: "Konsentrat sapi", kategori: "Pakan", satuan: "sak", stok: 12, minimum: 20, batch: [{ kode: "KS-2611", jumlah: 12, kedaluwarsa: lalu(-75) }] },
    { id: "B-002", usahaId: "u-sr", nama: "Rumput gajah", kategori: "Pakan", satuan: "kg", stok: 850, minimum: 300, batch: [{ kode: "RG-1215", jumlah: 850 }] },
    { id: "B-003", usahaId: "u-sr", nama: "Obat cacing Albendazole", kategori: "Obat", satuan: "botol", stok: 18, minimum: 5, batch: [{ kode: "ALB-A12", jumlah: 10, kedaluwarsa: lalu(-20) }, { kode: "ALB-B03", jumlah: 8, kedaluwarsa: lalu(-200) }] },
    { id: "B-004", usahaId: "u-sr", nama: "Vitamin B kompleks", kategori: "Obat", satuan: "botol", stok: 6, minimum: 4, batch: [{ kode: "VB-0921", jumlah: 6, kedaluwarsa: lalu(-150) }] },
    { id: "B-005", usahaId: "u-sr", nama: "Vaksin SE", kategori: "Vaksin", satuan: "dosis", stok: 4, minimum: 10, batch: [{ kode: "SE-551", jumlah: 4, kedaluwarsa: lalu(-40) }] },
    { id: "B-006", usahaId: "u-sr", nama: "Timbangan ternak digital", kategori: "Alat", satuan: "unit", stok: 1, minimum: 1, batch: [] },
    { id: "B-007", usahaId: "u-tdb", nama: "Plastik vakum 25×35", kategori: "Kemasan", satuan: "lembar", stok: 320, minimum: 200, batch: [{ kode: "PV-77", jumlah: 320 }] },
    { id: "B-008", usahaId: "u-tdb", nama: "Stiker QR 5×5 cm", kategori: "Kemasan", satuan: "lembar", stok: 90, minimum: 100, batch: [{ kode: "ST-12", jumlah: 90 }] },
  ];

  const mutasi: Mutasi[] = [
    { id: "M-001", barangId: "B-001", jenis: "masuk", jumlah: 40, oleh: "p-rina", waktu: lalu(20, 10), catatan: "Batch KS-2611" },
    { id: "M-002", barangId: "B-001", jenis: "pakai", jumlah: 28, oleh: "p-joko", waktu: lalu(1, 7) },
    { id: "M-003", barangId: "B-003", jenis: "hitung_ulang", jumlah: 18, oleh: "p-rina", waktu: lalu(7, 16), catatan: "Cocok dengan catatan" },
  ];

  const tugas: Tugas[] = [
    { id: "K-01", usahaId: "u-sr", judul: "Perah kambing pagi", petugasId: "p-joko", jam: "05.30", rutin: true, jenis: "rutin", selesaiPada: lalu(0, 5.6) },
    { id: "K-02", usahaId: "u-sr", judul: "Beri pakan pagi semua kandang", petugasId: "p-joko", jam: "06.30", rutin: true, jenis: "rutin", selesaiPada: lalu(0, 6.7) },
    { id: "K-03", usahaId: "u-sr", judul: "Bersihkan Kandang A dan B", petugasId: "p-joko", jam: "08.00", rutin: true, jenis: "rutin" },
    { id: "K-04", usahaId: "u-sr", judul: "Beri pakan sore semua kandang", petugasId: "p-joko", jam: "16.00", rutin: true, jenis: "rutin" },
    { id: "K-05", usahaId: "u-sr", judul: "Timbang mingguan sapi", petugasId: "p-rina", jam: "09.00", rutin: true, jenis: "rutin" },
    { id: "K-06", usahaId: "u-sr", judul: "Ganti selang air Kandang B", petugasId: "p-joko", jam: "13.00", rutin: false, jenis: "perawatan" },
    { id: "K-07", usahaId: "u-sr", judul: "Mesin pencacah rumput macet", petugasId: "p-rina", jam: "—", rutin: false, jenis: "alat_rusak" },
  ];

  const biaya: Biaya[] = [
    { id: "BY-1", usahaId: "u-sr", kategori: "Pakan", jumlah: 8_400_000, waktu: lalu(20), keterangan: "Konsentrat 40 sak" },
    { id: "BY-2", usahaId: "u-sr", kategori: "Gaji", jumlah: 4_500_000, waktu: lalu(16), keterangan: "Gaji Anak Kandang" },
    { id: "BY-3", usahaId: "u-sr", kategori: "Kesehatan", jumlah: 350_000, waktu: lalu(4), keterangan: "Dokter hewan, Jalu" },
    { id: "BY-4", usahaId: "u-sr", kategori: "Listrik dan air", jumlah: 620_000, waktu: lalu(10), keterangan: "Tagihan bulan ini" },
    { id: "BY-5", usahaId: "u-sr", kategori: "Perawatan", jumlah: 180_000, waktu: lalu(2), keterangan: "Sekop dan sikat kandang" },
  ];

  const angkur: Angkur[] = [
    { id: "A-04", waktu: lalu(22, 2), jumlah: 412, tx: tx("angkur-w4"), blok: 65_550_310, jenis: "mingguan" },
    { id: "A-03", waktu: lalu(15, 2), jumlah: 398, tx: tx("angkur-w3"), blok: 65_771_008, jenis: "mingguan" },
    { id: "A-02", waktu: lalu(8, 2), jumlah: 405, tx: tx("angkur-w2"), blok: 65_998_112, jenis: "mingguan" },
    { id: "A-01", waktu: lalu(1, 2), jumlah: 389, tx: tx("angkur-w1"), blok: 66_214_903, jenis: "mingguan" },
  ];

  const notif: Notif[] = [
    { id: "N-1", untuk: "u-sr", teks: "Andi Pratama menawar Gagah Rp23.000.000 dengan titip 20 hari", link: "/peternakan/penjualan", waktu: lalu(0, 7), dibaca: false },
    { id: "N-2", untuk: "u-sr", teks: "4 catatan harian dari Joko menunggu persetujuan", link: "/peternakan/catatan", waktu: lalu(0, 7), dibaca: false },
    { id: "N-3", untuk: "u-rph", teks: "Arjuna (TQ-SR-0008) sedang dikirim Peternakan Sumber Rejeki ke RPH Anda", link: "/rph", waktu: lalu(0, 7), dibaca: false },
    { id: "N-4", untuk: "u-tdb", teks: "RPH Sentosa Semarang mengirim Sandung lamur 18 kg dari label LI-0001", link: "/penjual", waktu: lalu(0, 7), dibaca: false },
    { id: "N-5", untuk: "p-andi", teks: "Gembul ditimbang hari ini: 45 kg", link: "/pesanan/P-0002", waktu: lalu(1, 9), dibaca: false },
  ];

  const peringatan: Peringatan[] = [
    { id: "W-1", judul: "Hasil karkas di luar kisaran", isi: "Raja (TQ-LM-0001, Sapi PO) dari Peternakan Lembu Makmur menghasilkan karkas 44,3%, di bawah kisaran wajar 45–52%. Manajer RPH sudah menulis keterangan.", usahaIds: ["u-lm", "u-rph"], status: "terbuka", waktu: lalu(8, 11) },
  ];

  const laporan: Laporan[] = [
    { id: "L-1", labelId: "LI-0002", pihak: "Penjual", alasan: "Lapak Daging Pak Ujang memasang QR ini, tetapi tidak ada di daftar penyaluran", pelapor: "Pembeli tanpa akun", status: "baru", waktu: lalu(2, 18) },
  ];

  const ulasan: Ulasan[] = [
    { id: "U-1", labelId: "LI-0001", usahaId: "u-tdb", bintang: 5, teks: "Dagingnya segar, ditimbang di depan saya.", personaId: "p-andi", waktu: lalu(2, 12) },
    { id: "U-2", labelId: "LI-0001", usahaId: "u-sr", bintang: 5, teks: "Senang bisa lihat catatan pakannya.", personaId: "p-andi", waktu: lalu(2, 12) },
  ];

  return {
    usaha: USAHA, persona: PERSONA, ternak, catatan, barang, mutasi, tugas, biaya, tawaran, pesanan, proses, label,
    penyaluran, penjualan, laporan, ulasan, notif, peringatan, sengketa: [], angkur,
    kebersihan: [{ id: "KB-1", rphId: "u-rph", tanggal: lalu(1), suhu: 2, oleh: "p-wulan" }],
    undangan: [],
    poin: { "p-andi": 120 }, seq: 100,
  };
}
