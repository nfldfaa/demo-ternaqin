export type JenisUsaha = "peternakan" | "rph" | "penjual";
export type Lapis = "pemilik" | "pengelola" | "pekerja" | "dokter" | "pembeli" | "tim";

export interface Usaha {
  id: string;
  nama: string;
  jenis: JenisUsaha;
  kota: string;
  alamat: string;
  lat: number;
  lng: number;
  grup: string;
  halal?: boolean;
  jenisTempat?: string;
  rekamJejak: number;
}

export interface Persona {
  id: string;
  nama: string;
  peran: string;
  lapis: Lapis;
  usahaId?: string;
  tugas?: string;
  avatar: string;
  email: string;
  /** Hash PBKDF2 untuk akun yang didaftarkan di browser. Akun contoh bawaan memakai teks biasa. */
  sandi: string;
  /** Kata sandi sementara dari admin usaha, wajib diganti saat pertama masuk. */
  gantiSandi?: boolean;
  telepon?: string;
  aktif?: boolean;
  dibuat?: number;
}

export type StatusTernak =
  | "aktif"
  | "siap_jual"
  | "dalam_proses"
  | "dikirim"
  | "di_rph"
  | "dipotong"
  | "di_luar"
  | "titipan"
  | "ditolak_rph";

export interface Ternak {
  id: string;
  nama: string;
  jenis: "Sapi" | "Kambing" | "Domba";
  ras: string;
  kelamin: "Jantan" | "Betina";
  betinaProduktif?: boolean;
  lahir: number;
  pemegangId: string;
  pemilikId: string;
  pemilikNama: string;
  status: StatusTernak;
  /** Didaftarkan pekerja lapangan, menunggu persetujuan Pengelola atau Pemilik. */
  menungguSetuju?: boolean;
  kandang: string;
  bobot: number;
  tanggalTimbang: number;
  masaHentiSampai?: number;
  karantina?: boolean;
  hilang?: boolean;
  harga?: number;
  bolehTitip?: boolean;
  tarifRawat?: number;
  gratisRawat?: boolean;
  tujuanRphId?: string;
  jasaPotong?: boolean;
  warna: string;
  dibuat: number;
}

export type JenisCatatan =
  | "pakan"
  | "timbang"
  | "kesehatan"
  | "obat"
  | "vaksin"
  | "perah"
  | "kebersihan"
  | "pindah_kandang"
  | "masuk"
  | "keluar";

export interface Catatan {
  id: string;
  ternakId: string;
  usahaId: string;
  jenis: JenisCatatan;
  ringkas: string;
  nilai?: number;
  pelaksanaId: string;
  pencatatId: string;
  waktu: number;
  diterimaServer?: number;
  perangkat: string;
  status: "menunggu" | "disetujui" | "disetujui_sendiri" | "antre_offline";
  disetujuiOleh?: string;
  hash: string;
}

export interface Batch {
  kode: string;
  jumlah: number;
  kedaluwarsa?: number;
}

export interface Barang {
  id: string;
  usahaId: string;
  nama: string;
  kategori: "Pakan" | "Obat" | "Vaksin" | "Alat" | "Kemasan";
  satuan: string;
  stok: number;
  minimum: number;
  batch: Batch[];
}

export interface Mutasi {
  id: string;
  barangId: string;
  jenis: "masuk" | "pakai" | "hitung_ulang";
  jumlah: number;
  oleh: string;
  waktu: number;
  catatan?: string;
}

export interface Tugas {
  id: string;
  usahaId: string;
  judul: string;
  petugasId: string;
  jam: string;
  rutin: boolean;
  selesaiPada?: number;
  jenis: "rutin" | "perawatan" | "alat_rusak";
}

export interface Biaya {
  id: string;
  usahaId: string;
  kategori: string;
  jumlah: number;
  waktu: number;
  keterangan: string;
}

export interface Tawaran {
  id: string;
  ternakId: string;
  pembeliId: string;
  /** Disimpan saat menawar, karena penjual tidak bisa melihat akun pembeli. */
  pembeliUsahaId?: string;
  pembeliNama?: string;
  harga: number;
  titipHari?: number;
  status: "terbuka" | "diterima" | "ditolak" | "ditarik";
  waktu: number;
}

export type StatusPesanan =
  | "menunggu_persetujuan"
  | "menunggu_bayar"
  | "dibayar"
  | "titip_berjalan"
  | "dikirim"
  | "selesai"
  | "batal"
  | "sengketa";

export interface LogPesanan {
  waktu: number;
  teks: string;
}

export interface Pesanan {
  id: string;
  ternakId: string;
  penjualId: string;
  pembeliPersonaId: string;
  pembeliUsahaId?: string;
  pembeliNama: string;
  harga: number;
  titipHari?: number;
  biayaRawat: number;
  total: number;
  biayaLayanan: number;
  status: StatusPesanan;
  va?: string;
  bank?: string;
  batasBayar?: number;
  danaDitahan: number;
  danaDilepas: number;
  tanggalAmbil?: number;
  log: LogPesanan[];
  dibuat: number;
}

export interface ProsesRph {
  ternakId: string;
  rphId: string;
  tahap: "gerbang" | "timbang" | "periksa" | "potong" | "label" | "selesai" | "ditolak";
  cekGerbang?: Record<string, boolean>;
  beratTerima?: number;
  selisihPersen?: number;
  ditahanSelisih?: boolean;
  hasilPeriksa?: "lolos" | "tunda" | "tolak";
  catatanPeriksa?: string;
  waktuSembelih?: number;
  juruSembelihId?: string;
  beratKarkas?: number;
  hasilKarkas?: number;
  diLuarKisaran?: boolean;
  keteranganKarkas?: string;
  kelayakan?: "layak" | "sebagian" | "buang";
  labelId?: string;
  mulai: number;
}

export interface Bagian {
  nama: string;
  berat: number;
}

export interface LabelInduk {
  id: string;
  ternakId: string;
  rphId: string;
  terbit: number;
  bagian: Bagian[];
  total: number;
  tanda?: string;
  kebersihanOk: boolean;
  hash: string;
  tx?: string;
  blok?: number;
  diangkurPada?: number;
  status: "aktif" | "ditinjau";
  juruSembelih: string;
}

export interface Penyaluran {
  id: string;
  labelId: string;
  dariUsahaId: string;
  penerimaUsahaId?: string;
  penerimaNama: string;
  jenisTempat: string;
  lokasi: string;
  bagian: string;
  berat: number;
  caraSimpan: string;
  batasSimpan: number;
  status: "dikirim" | "diterima" | "belum_dikonfirmasi" | "dibatalkan";
  beratDiterima?: number;
  suhu?: number;
  waktu: number;
}

export interface Penjualan {
  id: string;
  usahaId: string;
  items: { labelId: string; bagian: string; berat: number; hargaKg: number }[];
  total: number;
  metode: string;
  waktu: number;
  kasirId: string;
  retur?: boolean;
}

export interface Laporan {
  id: string;
  labelId: string;
  pihak: string;
  alasan: string;
  pelapor: string;
  status: "baru" | "ditinjau" | "selesai";
  waktu: number;
}

export interface Ulasan {
  id: string;
  labelId: string;
  usahaId: string;
  bintang: number;
  teks: string;
  personaId: string;
  waktu: number;
}

export interface Notif {
  id: string;
  untuk: string;
  teks: string;
  link?: string;
  waktu: number;
  dibaca: boolean;
}

export interface Peringatan {
  id: string;
  judul: string;
  isi: string;
  usahaIds: string[];
  status: "terbuka" | "selesai";
  waktu: number;
  tindakan?: string;
}

export interface Sengketa {
  id: string;
  pesananId: string;
  pembukaId: string;
  alasan: string;
  status: "terbuka" | "diputus";
  putusan?: string;
  petugas?: string;
  waktu: number;
}

export interface Angkur {
  id: string;
  waktu: number;
  jumlah: number;
  tx: string;
  blok: number;
  jenis: "mingguan" | "mendesak";
}

export interface Kebersihan {
  id: string;
  rphId: string;
  tanggal: number;
  suhu: number;
  oleh: string;
}

/**
 * Undangan anggota tim (dokumen: Pemilik mengundang Manajer, Manajer mengundang pekerja,
 * lewat link atau QR, sekali pakai, berlaku 7 hari, diterima dengan email atau nomor HP yang sama).
 */
export interface Undangan {
  id: string;
  kode: string;
  usahaId: string;
  peran: string;
  lapis: Lapis;
  /** Email atau nomor HP orang yang diundang. */
  tujuan: string;
  jenisTujuan: "email" | "hp";
  dibuatOleh: string;
  dibuat: number;
  kedaluwarsa: number;
  dipakai?: number;
  dipakaiOleh?: string;
  dibatalkan?: number;
}

export type StatusUndangan = "aktif" | "dipakai" | "kedaluwarsa" | "dibatalkan";
