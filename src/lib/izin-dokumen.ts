/**
 * Salinan tab "21. Hak Akses per Peran (RBAC)" di TernaQin Documentation, dibuat otomatis dari dokumen
 * (rev 3, 21 Des 2026). Jangan diubah tangan: ubah dokumennya, lalu salin ulang.
 */
export type SelMatriks = { pemilik: string; pengelola: string; pekerja: string; dokter: string; pembeli: string; tamu: string };
export interface BarisIzin { kunci: string; kegiatan: string; fitur: string; jenis: string; sel: SelMatriks; catatan: string; bagian: string }
export interface BarisPanel { kunci: string; kegiatan: string; sel: { reviewer: string; mediator: string; finance: string; admin: string }; dua: boolean | string; catatan: string }

export const MATRIKS: BarisIzin[] = [
 {
  "kunci": "auth.register",
  "kegiatan": "Mendaftar akun dan menyetujui S&K",
  "fitur": "F-1.01, F-1.13",
  "jenis": "-",
  "sel": {
   "pemilik": "",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": "✓"
  },
  "catatan": "Pekerja tanpa email mendaftar lewat undangan (F-2.07)",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "auth.login",
  "kegiatan": "Masuk, lupa kata sandi atau PIN, dan keluar",
  "fitur": "F-1.02, F-1.04, F-1.10",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Pembukaan akun yang terkunci mengikuti TRD > Aturan Masuk Akun",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "account.profile.manage",
  "kegiatan": "Mengubah profil, email, nomor HP, dan rekening pengembalian uang",
  "fitur": "F-1.08",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "Email dan nomor HP baru dikonfirmasi dengan kode OTP",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "account.security.manage",
  "kegiatan": "Mengubah kata sandi, PIN, sidik jari, mengelola perangkat sendiri, ganti ponsel, dan melihat riwayat masuk",
  "fitur": "F-1.03, F-1.05, F-1.12, F-1.15",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "account.terms.accept",
  "kegiatan": "Menyetujui S&K versi baru",
  "fitur": "F-1.13",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "Akun tidak bisa dipakai sebelum menyetujui versi terbaru",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "account.identity.verify",
  "kegiatan": "Verifikasi KTP dengan foto selfie",
  "fitur": "F-1.07",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Hanya bagi yang menjual dan menerima uang atas nama usaha. Pekerja lapangan, dokter hewan, dan pembeli tidak diminta KTP",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "account.social.link",
  "kegiatan": "Menautkan akun media sosial",
  "fitur": "F-1.14",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "account.data.export",
  "kegiatan": "Mengunduh data pribadi",
  "fitur": "F-1.16",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "Dikonfirmasi dengan PIN",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "account.delete",
  "kegiatan": "Menghapus akun",
  "fitur": "F-1.11",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "Pemilik usaha harus memindahkan kepemilikan atau menutup usahanya lebih dulu (Flow Fitur, alur 11.11)",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "account.display.manage",
  "kegiatan": "Mengatur ukuran huruf dan bahasa tampilan",
  "fitur": "F-18.14, F-18.16",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "Bahasa Inggris setelah MVP",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "account.notification.manage",
  "kegiatan": "Memilih saluran pemberitahuan yang tidak wajib",
  "fitur": "F-11.06, F-11.02",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "Pemberitahuan wajib dan pemberitahuan di aplikasi tidak bisa dimatikan",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "workspace.switch",
  "kegiatan": "Berpindah antarusaha",
  "fitur": "F-1.09",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Hanya untuk anggota lebih dari satu usaha",
  "bagian": "Akun dan masuk"
 },
 {
  "kunci": "business.create",
  "kegiatan": "Membuat usaha baru",
  "fitur": "F-2.01",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Pembuatnya otomatis menjadi Pemilik usaha baru itu",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.profile.view",
  "kegiatan": "Melihat profil umum dan rekam jejak usaha",
  "fitur": "F-2.11, F-12.01, F-2.04",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": "✓"
  },
  "catatan": "Alamat lengkap usaha perorangan tidak tampil untuk umum",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.profile.edit",
  "kegiatan": "Mengubah data usaha, profil umum, dan legalitas (NIB)",
  "fitur": "F-2.02, F-2.04, F-2.11",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Lencana dihitung otomatis dan tidak bisa diisi manual",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.location.manage",
  "kegiatan": "Menambah dan mengubah tempat usaha atau cabang",
  "fitur": "F-2.06",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Lokasi tambahan termasuk paket Usaha",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.certificate.manage",
  "kegiatan": "Mengunggah dan memperbarui sertifikat",
  "fitur": "F-2.10",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.hours.manage",
  "kegiatan": "Mengatur jam operasional",
  "fitur": "F-2.09",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.payout_account.manage",
  "kegiatan": "Menambah dan mengganti rekening penerimaan uang",
  "fitur": "F-2.03",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Dikonfirmasi dengan PIN dan kode OTP. Rekening baru ditahan 24 jam (usulan)",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.group.manage",
  "kegiatan": "Menggabungkan usaha dalam grup",
  "fitur": "F-2.05",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Dikonfirmasi dengan PIN",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.report.view",
  "kegiatan": "Melihat dan mengunduh laporan usaha bulanan sebagai PDF",
  "fitur": "F-2.12",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.report.export_excel",
  "kegiatan": "Mengekspor laporan dan daftar ke Excel",
  "fitur": "F-2.12, F-18.05",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Paket Usaha ke atas (usulan)",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.transfer_ownership",
  "kegiatan": "Memindahkan kepemilikan usaha",
  "fitur": "F-2.14",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Penerima menyetujui dari akunnya sendiri. PIN dan kode OTP",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.close",
  "kegiatan": "Menutup usaha",
  "fitur": "F-2.15",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Dikonfirmasi dengan PIN",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "business.leave",
  "kegiatan": "Keluar dari usaha",
  "fitur": "F-2.13",
  "jenis": "Semua",
  "sel": {
   "pemilik": "",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Pemilik memakai pindah kepemilikan atau tutup usaha",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "member.view",
  "kegiatan": "Melihat daftar anggota dan perannya",
  "fitur": "F-2.07, F-2.08",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "member.invite",
  "kegiatan": "Mengundang anggota dan membatalkan undangan",
  "fitur": "F-2.07",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "Pekerja lapangan saja",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Pemilik boleh mengundang semua peran, termasuk Pengelola dan dokter hewan usaha",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "member.role.change",
  "kegiatan": "Mengubah peran dan tugas anggota",
  "fitur": "F-2.08",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Pemilik tidak bisa mengubah perannya sendiri",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "member.remove",
  "kegiatan": "Mengeluarkan anggota",
  "fitur": "F-2.07, F-2.13",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Dikonfirmasi dengan PIN",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "member.device.revoke",
  "kegiatan": "Mengeluarkan perangkat anggota",
  "fitur": "F-1.06",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "Pekerja lapangan saja",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "member.schedule.manage",
  "kegiatan": "Mengatur jadwal kerja pekerja",
  "fitur": "F-5.01",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "attendance.setting.manage",
  "kegiatan": "Menyalakan atau mematikan daftar hadir",
  "fitur": "F-5.08",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "attendance.checkin",
  "kegiatan": "Mencatat hadir dengan memindai QR di awal giliran",
  "fitur": "F-5.08",
  "jenis": "Semua",
  "sel": {
   "pemilik": "",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Hanya bila usaha menyalakan daftar hadir",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "audit.view",
  "kegiatan": "Melihat catatan audit usaha",
  "fitur": "F-12.05, F-12.04",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Catatan audit tidak bisa diubah atau dihapus siapa pun",
  "bagian": "Usaha dan tim"
 },
 {
  "kunci": "dashboard.view",
  "kegiatan": "Membuka beranda usaha sesuai peran",
  "fitur": "F-3.16, F-6.14, F-7.20",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Isi beranda berbeda per peran",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "livestock.view",
  "kegiatan": "Melihat daftar dan kartu ternak",
  "fitur": "F-3.23",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "livestock.register",
  "kegiatan": "Mendaftarkan ternak baru",
  "fitur": "F-3.01, F-3.02",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Ajukan",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Pendaftaran oleh pekerja lapangan aktif setelah disetujui Pengelola. Ternak di atas batas paket menunggu naik paket",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "livestock.import",
  "kegiatan": "Mengimpor ternak dari Excel",
  "fitur": "F-3.24",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "livestock.qr.print",
  "kegiatan": "Mengunduh, mencetak, dan mencetak ulang QR ternak",
  "fitur": "F-3.02, F-3.25",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Cetak ulang memakai QR yang sama dan alasannya dicatat",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "zone.manage",
  "kegiatan": "Mengatur zona dan denah kandang",
  "fitur": "F-3.03, F-3.17",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Denah kandang termasuk paket Peternak",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "care_plan.manage",
  "kegiatan": "Membuat dan mengubah rencana pemeliharaan dari templat",
  "fitur": "F-3.04, F-3.18",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Rencana dengan sistem cerdas termasuk paket Peternak",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "care_plan.compare.view",
  "kegiatan": "Melihat pencocokan catatan dengan rencana",
  "fitur": "F-3.19",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "daily_log.create",
  "kegiatan": "Mengisi catatan harian per zona",
  "fitur": "F-3.05, F-3.15",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Catatan pekerja lapangan menunggu pengesahan",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "livestock.activity.create",
  "kegiatan": "Mencatat kegiatan per ekor: timbang, vitamin, obat cacing",
  "fitur": "F-3.06",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "health.view",
  "kegiatan": "Melihat catatan kesehatan, pengobatan, dan vaksin",
  "fitur": "F-3.07, F-3.20",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "treatment.order",
  "kegiatan": "Memberi perintah pengobatan",
  "fitur": "F-3.07",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Obat kedaluwarsa tidak bisa dipilih",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "treatment.give",
  "kegiatan": "Mencatat pemberian obat sesuai perintah",
  "fitur": "F-3.07",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "vaccination.create",
  "kegiatan": "Mencatat vaksinasi",
  "fitur": "F-3.20",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "incident.report",
  "kegiatan": "Melaporkan kejadian: sakit, luka, mati, hilang, QR lepas",
  "fitur": "F-3.08",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Wajib foto, dan video untuk ternak mati",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "incident.confirm",
  "kegiatan": "Memastikan laporan kejadian dan mengubah status ternak",
  "fitur": "F-3.08",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "record.approve",
  "kegiatan": "Mengesahkan catatan pekerja lapangan",
  "fitur": "F-3.09",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Tidak boleh mengesahkan catatan sendiri bila ada anggota lain",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "record.correct",
  "kegiatan": "Mengoreksi catatan",
  "fitur": "F-3.10",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Ajukan",
   "dokter": "Ajukan",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Catatan lama tidak pernah dihapus",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "record.correct.presale_approve",
  "kegiatan": "Menyetujui koreksi berat dalam 7 hari sebelum ternak dijual",
  "fitur": "F-3.10",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "breeding.create",
  "kegiatan": "Mencatat birahi, kawin, IB, bunting, dan kelahiran",
  "fitur": "F-3.11",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "milking.session.manage",
  "kegiatan": "Membuka dan menutup sesi perah, lalu menerbitkan label induk susu",
  "fitur": "F-3.12, F-7.03",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "milking.record",
  "kegiatan": "Mencatat liter susu per ternak",
  "fitur": "F-3.12",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "quarantine.release",
  "kegiatan": "Mengeluarkan ternak dari karantina",
  "fitur": "F-3.21",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "outbreak.close",
  "kegiatan": "Menutup peringatan dugaan wabah",
  "fitur": "F-3.22, F-16.09",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Wajib hasil pemeriksaan",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "livestock.exit",
  "kegiatan": "Mencatat ternak keluar, termasuk ternak mati",
  "fitur": "F-3.13",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Ternak mati wajib dicatat cara penanganan bangkainya",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "pen.rest.manage",
  "kegiatan": "Memulai dan mengakhiri pengosongan serta istirahat kandang",
  "fitur": "F-14.04",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Ternak dan pemeliharaan"
 },
 {
  "kunci": "biosecurity.zone.manage",
  "kegiatan": "Mengatur tiga zona dan aturan masuknya",
  "fitur": "F-14.01",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Kebersihan dan biosekuriti"
 },
 {
  "kunci": "biosecurity.entry.check",
  "kegiatan": "Mengisi daftar periksa sebelum masuk zona bersih",
  "fitur": "F-14.10",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Kebersihan dan biosekuriti"
 },
 {
  "kunci": "guestbook.create",
  "kegiatan": "Mencatat tamu dan kendaraan",
  "fitur": "F-14.02",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": "✓"
  },
  "catatan": "Tamu tanpa akun bisa mengisi sendiri lewat QR di gerbang (usulan)",
  "bagian": "Kebersihan dan biosekuriti"
 },
 {
  "kunci": "cleaning.schedule.manage",
  "kegiatan": "Mengatur jadwal kebersihan kandang, ternak, hama, kotoran, dan air minum",
  "fitur": "F-14.03, F-14.05, F-14.06, F-14.08, F-14.09",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Kebersihan dan biosekuriti"
 },
 {
  "kunci": "cleaning.task.complete",
  "kegiatan": "Mengerjakan dan memotret tugas kebersihan",
  "fitur": "F-14.03, F-14.04, F-14.05, F-14.06, F-14.09, F-14.10",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Kebersihan dan biosekuriti"
 },
 {
  "kunci": "waste.record",
  "kegiatan": "Mencatat pengolahan kotoran dan limbah",
  "fitur": "F-14.08",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Pemasukan dari penjualan kotoran hanya dicatat Pemilik atau Pengelola",
  "bagian": "Kebersihan dan biosekuriti"
 },
 {
  "kunci": "carcass_disposal.record",
  "kegiatan": "Mencatat penanganan bangkai",
  "fitur": "F-14.07",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Wajib lokasi dan foto",
  "bagian": "Kebersihan dan biosekuriti"
 },
 {
  "kunci": "hygiene_score.view",
  "kegiatan": "Melihat nilai kebersihan rinci",
  "fitur": "F-14.11",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Ringkasannya tampil untuk umum di halaman QR",
  "bagian": "Kebersihan dan biosekuriti"
 },
 {
  "kunci": "slaughter.hygiene.record",
  "kegiatan": "Mengisi daftar kebersihan awal giliran dan suhu ruang pendingin",
  "fitur": "F-6.12, F-14.12",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Kebersihan dan biosekuriti"
 },
 {
  "kunci": "store.hygiene.record",
  "kegiatan": "Mencatat kebersihan tempat jualan dan suhu lemari pendingin",
  "fitur": "F-14.13",
  "jenis": "Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Gudang, Pelayanan",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Kebersihan dan biosekuriti"
 },
 {
  "kunci": "inventory.view",
  "kegiatan": "Melihat barang, kartu barang, dan jumlah stok",
  "fitur": "F-4.01, F-4.02",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Pekerja lapangan memilih barang saat mencatat pemakaian tanpa melihat jumlah stok",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "inventory.item.manage",
  "kegiatan": "Mengatur jenis barang, lokasi simpan dan QR-nya, serta stok minimum",
  "fitur": "F-4.01, F-4.03, F-4.06",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "inventory.stock_in",
  "kegiatan": "Mencatat barang masuk",
  "fitur": "F-4.04",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "inventory.use",
  "kegiatan": "Mencatat pemakaian barang",
  "fitur": "F-4.05",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Dokter hewan hanya untuk obat dan vaksin",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "inventory.waste",
  "kegiatan": "Mencatat barang rusak, tumpah, atau kedaluwarsa yang dibuang",
  "fitur": "F-4.05, F-4.08",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Wajib alasan dan foto",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "inventory.count",
  "kegiatan": "Menghitung ulang stok",
  "fitur": "F-4.09",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Bila ditunjuk",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Penghitung harus berbeda dari pencatat pemakaian dan tidak melihat jumlah tercatat",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "inventory.move",
  "kegiatan": "Memindahkan barang antarlokasi",
  "fitur": "F-4.10",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "inventory.purchase_plan.manage",
  "kegiatan": "Menyusun rencana pembelian",
  "fitur": "F-4.07",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "inventory.cost.view",
  "kegiatan": "Melihat biaya barang per ternak per hari",
  "fitur": "F-4.11",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Laporan biaya per ekor termasuk paket Peternak",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "vaccine_fridge.record",
  "kegiatan": "Mencatat suhu kulkas vaksin",
  "fitur": "F-4.12",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "vaccine_fridge.decide",
  "kegiatan": "Memutuskan vaksin yang ditandai perlu dicek",
  "fitur": "F-4.12",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "task.view",
  "kegiatan": "Melihat daftar tugas hari ini",
  "fitur": "F-11.04, F-5.01",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Tugas hanya muncul pada hari kerja yang dijadwalkan",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "task.manage",
  "kegiatan": "Membuat tugas rutin dan tugas perawatan kandang",
  "fitur": "F-5.02, F-5.04",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "task.complete",
  "kegiatan": "Menyelesaikan tugas dengan memindai QR kandang atau QR alat",
  "fitur": "F-5.02, F-5.04",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "equipment.manage",
  "kegiatan": "Menambah alat, jadwal servis, cek timbangan, dan mencatat perbaikan",
  "fitur": "F-5.03",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "equipment.report_damage",
  "kegiatan": "Melaporkan alat rusak",
  "fitur": "F-5.03",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "equipment.borrow",
  "kegiatan": "Meminjam dan mengembalikan alat",
  "fitur": "F-5.07",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "expense.create",
  "kegiatan": "Mencatat biaya operasional",
  "fitur": "F-5.05",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "expense.summary.view",
  "kegiatan": "Melihat ringkasan operasional dan biaya per ekor",
  "fitur": "F-5.06, F-4.11",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Inventaris dan operasional"
 },
 {
  "kunci": "slaughter.receive",
  "kegiatan": "Menerima dan memindai ternak yang datang",
  "fitur": "F-6.01",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "slaughter.hold.decide",
  "kegiatan": "Memutuskan ternak yang ditahan: diterima atau dikembalikan",
  "fitur": "F-6.02",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "slaughter.antemortem",
  "kegiatan": "Memeriksa ternak sebelum potong",
  "fitur": "F-6.03",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Juru Sembelih tidak bisa meloloskan pemeriksaan",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "slaughter.queue.view",
  "kegiatan": "Melihat antrean potong",
  "fitur": "F-6.15",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "slaughter.queue.manage",
  "kegiatan": "Mengubah urutan antrean dan membagi ruang potong",
  "fitur": "F-6.15",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "slaughter.kill.record",
  "kegiatan": "Mencatat penyembelihan dengan foto",
  "fitur": "F-6.04",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Sertifikat juru sembelih halal yang masih berlaku menentukan tanda halal",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "slaughter.postmortem",
  "kegiatan": "Memeriksa karkas dan mencatat bagian tidak layak",
  "fitur": "F-6.05, F-6.13",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "✓",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "slaughter.yield.view",
  "kegiatan": "Melihat hasil karkas",
  "fitur": "F-6.06",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Pemilik ternak asal juga bisa melihat hasil karkas ternaknya",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "slaughter.cut.record",
  "kegiatan": "Mencatat pemotongan per bagian dan memotret bagian",
  "fitur": "F-6.07, F-6.08",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "label.issue",
  "kegiatan": "Mengesahkan hasil potong dan menerbitkan label induk",
  "fitur": "F-6.08, F-7.16",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Label induk susu diterbitkan lewat milking.session.manage",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "label.reprint",
  "kegiatan": "Mengunduh dan mencetak ulang file QR label induk",
  "fitur": "F-7.16, F-7.08",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Cetak ulang tidak membuat nomor baru",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "distribution.create",
  "kegiatan": "Mencatat penyaluran dan penyaluran lanjutan",
  "fitur": "F-6.09, F-7.13",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Penyaluran yang salah catat bisa dibatalkan sebelum penerima memindainya",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "toll_slaughter.manage",
  "kegiatan": "Melayani jasa potong",
  "fitur": "F-6.10",
  "jenis": "Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Rumah Potong"
 },
 {
  "kunci": "distribution.receive",
  "kegiatan": "Menerima penyaluran",
  "fitur": "F-7.05",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Gudang",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Di Peternakan dan Rumah Potong, penyaluran diterima Pemilik atau Pengelola",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "stock.view",
  "kegiatan": "Melihat stok per label induk",
  "fitur": "F-7.07, F-7.04",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Gudang, Pelayanan",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "stock.untracked.create",
  "kegiatan": "Mencatat stok dari pemasok di luar TernaQin",
  "fitur": "F-7.06",
  "jenis": "Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Gudang",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Ditandai asal tidak terlacak",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "stock.count",
  "kegiatan": "Menghitung ulang stok daging",
  "fitur": "F-7.07, F-4.09",
  "jenis": "Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Gudang",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "stock.expiry.handle",
  "kegiatan": "Menangani produk yang mendekati batas simpan",
  "fitur": "F-7.07, F-7.04",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Gudang",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "pos.sell",
  "kegiatan": "Mencatat penjualan di kasir dan membuat struk",
  "fitur": "F-7.10, F-7.11, F-6.11, F-7.09, F-7.19",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Pelayanan",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Di Rumah Potong, kasir dipakai Pemilik dan Manajer RPH",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "pos.return.record",
  "kegiatan": "Mencatat barang kembali",
  "fitur": "F-7.12",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Pelayanan",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "pos.return.decide",
  "kegiatan": "Memutuskan barang kembali masuk stok atau dibuang",
  "fitur": "F-7.12",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "delivery.handover",
  "kegiatan": "Mengantar dan mencatat serah terima pengiriman",
  "fitur": "F-7.13",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Pengiriman",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "sales.daily_report.view",
  "kegiatan": "Melihat laporan penjualan harian",
  "fitur": "F-7.21",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Ekspor Excel memakai business.report.export_excel",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "recall.start",
  "kegiatan": "Memulai penarikan produk",
  "fitur": "F-7.15",
  "jenis": "Peternakan, Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Hanya usaha penerbit label induk",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "recall.approve",
  "kegiatan": "Menyetujui penarikan sebagai orang kedua",
  "fitur": "F-7.15",
  "jenis": "Peternakan, Rumah Potong",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Penyetuju harus orang lain dari pemulai. Bila Pemilik satu-satunya anggota, penarikan langsung berlaku dan ditandai disetujui sendiri (usulan)",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "recall.respond",
  "kegiatan": "Menghentikan penjualan produk yang ditarik",
  "fitur": "F-7.15",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Gudang, Pelayanan",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Kasir menolak produk yang ditarik secara otomatis",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "review.reply",
  "kegiatan": "Membalas ulasan dan melaporkan ulasan",
  "fitur": "F-15.03",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Pihak yang diulas tidak bisa menghapus ulasan",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "fraud_signal.view",
  "kegiatan": "Melihat tanda kecurangan label dan laporan pembeli tentang usahanya",
  "fitur": "F-7.17, F-7.18, F-12.02",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Produk dan penjualan"
 },
 {
  "kunci": "trade.listing.manage",
  "kegiatan": "Menandai ternak siap jual, memasang harga, dan biaya rawat titip",
  "fitur": "F-8.01, F-8.06",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "trade.offer.respond",
  "kegiatan": "Menerima atau menolak tawaran",
  "fitur": "F-8.02",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "trade.offer.create",
  "kegiatan": "Menawar atau membeli langsung",
  "fitur": "F-8.02, F-8.04",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Pembeli perorangan hanya membeli putus tanpa titip",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "trade.order.approve",
  "kegiatan": "Menyetujui ringkasan pesanan dan S&K, termasuk pilihan titip",
  "fitur": "F-8.03, F-8.05, F-8.07",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Titip hanya untuk pembeli usaha",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "trade.pay",
  "kegiatan": "Membayar lewat Virtual Account",
  "fitur": "F-9.01, F-9.02, F-9.03",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "gate.handover",
  "kegiatan": "Menyerahkan dan menerima di gerbang dengan memindai QR",
  "fitur": "F-8.08, F-8.10",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Butuh sinyal internet",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "trade.shipment.create",
  "kegiatan": "Mengirim ternak ke Rumah Potong dan mengunggah SKKH",
  "fitur": "F-8.09, F-8.13",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Pindai muat",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "trade.offplatform.record",
  "kegiatan": "Mencatat ternak yang dibayar di luar TernaQin",
  "fitur": "F-8.12, F-17.11",
  "jenis": "Peternakan",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Pembeli mengonfirmasi dari akunnya sendiri",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "boarding.view",
  "kegiatan": "Melihat catatan harian ternak titipan milik sendiri",
  "fitur": "F-8.05",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Untuk pembeli usaha yang menitipkan ternak",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "dispute.open",
  "kegiatan": "Membuka sengketa dan mengirim bukti",
  "fitur": "F-8.11",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Tidak berlaku untuk transaksi yang dibayar di luar TernaQin",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "transaction.view",
  "kegiatan": "Melihat riwayat transaksi dan mengunduh invoice",
  "fitur": "F-8.14, F-9.07",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "balance.view",
  "kegiatan": "Melihat saldo dan uang yang masuk",
  "fitur": "F-9.04, F-9.03",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "balance.withdraw",
  "kegiatan": "Menarik saldo ke rekening",
  "fitur": "F-9.05",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Dikonfirmasi dengan PIN",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "refund.view",
  "kegiatan": "Melihat status pengembalian uang",
  "fitur": "F-9.06",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "chat.use",
  "kegiatan": "Mengobrol dengan pihak dalam pesanan atau tawaran yang sama",
  "fitur": "F-11.08",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Setelah MVP",
  "bagian": "Jual beli ternak dan pembayaran"
 },
 {
  "kunci": "subscription.view",
  "kegiatan": "Melihat paket, batas, dan sisa kuota",
  "fitur": "F-17.01, F-17.02, F-17.06, F-17.11",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Langganan, pemberitahuan, dan sistem cerdas"
 },
 {
  "kunci": "subscription.manage",
  "kegiatan": "Berlangganan, naik paket, memperpanjang, turun paket, dan berhenti",
  "fitur": "F-17.03, F-17.04, F-17.05, F-17.07, F-17.09, F-17.10",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Langganan, pemberitahuan, dan sistem cerdas"
 },
 {
  "kunci": "subscription.invoice.download",
  "kegiatan": "Mengunduh invoice langganan",
  "fitur": "F-17.08",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Langganan, pemberitahuan, dan sistem cerdas"
 },
 {
  "kunci": "notification.view",
  "kegiatan": "Menerima dan membuka pemberitahuan",
  "fitur": "F-11.01, F-11.03, F-11.07",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Pemberitahuan yang belum dibuka sampai akhir jam kerja diteruskan ke atasan",
  "bagian": "Langganan, pemberitahuan, dan sistem cerdas"
 },
 {
  "kunci": "notification.recipient.manage",
  "kegiatan": "Menambahkan diri sebagai penerima jenis kejadian",
  "fitur": "F-11.05",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Penerima wajib tidak bisa dihapus",
  "bagian": "Langganan, pemberitahuan, dan sistem cerdas"
 },
 {
  "kunci": "insight.view",
  "kegiatan": "Melihat kartu temuan dan ringkasan mingguan",
  "fitur": "F-16.02, F-16.03, F-16.04, F-16.05, F-16.06, F-16.07, F-16.08, F-16.10, F-16.11, F-16.12, F-16.13",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "Kesehatan saja",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Pekerja lapangan hanya menerima tugas dari temuan. Ringkasan mingguan termasuk paket Peternak",
  "bagian": "Langganan, pemberitahuan, dan sistem cerdas"
 },
 {
  "kunci": "insight.act",
  "kegiatan": "Menindaklanjuti temuan: Buat tugas, Sudah ditangani, Bukan masalah",
  "fitur": "F-16.12",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Temuan yang menyangkut uang atau penjualan diputuskan Pemilik",
  "bagian": "Langganan, pemberitahuan, dan sistem cerdas"
 },
 {
  "kunci": "insight.threshold.propose",
  "kegiatan": "Mengusulkan batas peringatan baru",
  "fitur": "F-16.14",
  "jenis": "Semua",
  "sel": {
   "pemilik": "",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Langganan, pemberitahuan, dan sistem cerdas"
 },
 {
  "kunci": "insight.threshold.approve",
  "kegiatan": "Menetapkan batas peringatan usaha",
  "fitur": "F-16.14",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Hanya dalam rentang yang diizinkan sistem",
  "bagian": "Langganan, pemberitahuan, dan sistem cerdas"
 },
 {
  "kunci": "insight.forecast.view",
  "kegiatan": "Melihat perkiraan",
  "fitur": "F-16.16",
  "jenis": "Semua",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Setelah MVP",
  "bagian": "Langganan, pemberitahuan, dan sistem cerdas"
 },
 {
  "kunci": "qr.page.view",
  "kegiatan": "Membuka halaman QR ternak dan label induk",
  "fitur": "F-3.14, F-7.02, F-12.08, F-14.11, F-6.09",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": "✓"
  },
  "catatan": "Tampilan umum tidak menampilkan nama pekerja",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "qr.verify",
  "kegiatan": "Menjalankan tombol Periksa",
  "fitur": "F-12.07, F-12.06",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": "✓"
  },
  "catatan": "",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "label.report",
  "kegiatan": "Melaporkan label yang mencurigakan",
  "fitur": "F-7.14",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Wajib akun, foto, dan lokasi pindaian",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "review.create",
  "kegiatan": "Menulis ulasan setelah memindai label",
  "fitur": "F-15.01, F-15.02",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Wajib nomor HP terverifikasi. Akun yang terhubung ke usaha di label itu tidak bisa mengulas",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "review.share_social",
  "kegiatan": "Membagikan ulasan di media sosial",
  "fitur": "F-15.04",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "points.view",
  "kegiatan": "Melihat saldo dan riwayat poin",
  "fitur": "F-15.05, F-15.06",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "raffle.join",
  "kegiatan": "Ikut undian dan mengklaim hadiah",
  "fitur": "F-15.07, F-15.08",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "Aktif setelah izin undian dari Kementerian Sosial terbit",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "recall.notice.receive",
  "kegiatan": "Menerima pemberitahuan penarikan produk yang pernah dipindai atau dibeli",
  "fitur": "F-7.15",
  "jenis": "-",
  "sel": {
   "pemilik": "Sendiri",
   "pengelola": "Sendiri",
   "pekerja": "Sendiri",
   "dokter": "Sendiri",
   "pembeli": "Sendiri",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "app.search",
  "kegiatan": "Mencari dan menyaring daftar",
  "fitur": "F-18.04, F-18.05",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Hasil hanya berisi data yang boleh dilihat peran itu",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "app.share",
  "kegiatan": "Mencetak dan membagikan",
  "fitur": "F-18.06",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": "✓"
  },
  "catatan": "Tautan yang dibagikan hanya membuka data yang boleh dilihat umum",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "help.view",
  "kegiatan": "Membuka pusat bantuan",
  "fitur": "F-18.10, F-18.03",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "support.contact",
  "kegiatan": "Menghubungi dukungan dan melaporkan masalah aplikasi",
  "fitur": "F-18.11, F-18.12",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Pembeli, halaman QR, ulasan, dan bantuan"
 },
 {
  "kunci": "shop.open",
  "kegiatan": "Membuka toko online",
  "fitur": "F-10.01, F-10.02",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "Hanya usaha terverifikasi dengan rekening valid",
  "bagian": "Marketplace Produk (setelah MVP)"
 },
 {
  "kunci": "shop.settings.manage",
  "kegiatan": "Mengatur jam buka, area antar, minimal pesanan, dan tutup sementara",
  "fitur": "F-10.03, F-10.04, F-10.05, F-10.06",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Marketplace Produk (setelah MVP)"
 },
 {
  "kunci": "shop.catalog.manage",
  "kegiatan": "Mengatur etalase",
  "fitur": "F-10.08",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Marketplace Produk (setelah MVP)"
 },
 {
  "kunci": "shop.order.confirm",
  "kegiatan": "Menerima atau menolak pesanan dan mengganti kemasan",
  "fitur": "F-10.12, F-10.13",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Pelayanan",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Marketplace Produk (setelah MVP)"
 },
 {
  "kunci": "shop.delivery",
  "kegiatan": "Mengantar dan menyerahkan pesanan",
  "fitur": "F-10.14, F-10.15",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "Pengiriman",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Marketplace Produk (setelah MVP)"
 },
 {
  "kunci": "shop.complaint.respond",
  "kegiatan": "Menanggapi keluhan",
  "fitur": "F-10.18",
  "jenis": "Rumah Potong, Penjual Daging",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "",
   "tamu": ""
  },
  "catatan": "",
  "bagian": "Marketplace Produk (setelah MVP)"
 },
 {
  "kunci": "shop.browse",
  "kegiatan": "Mencari toko dan membuka halaman produk",
  "fitur": "F-10.09, F-10.10",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "✓",
   "dokter": "✓",
   "pembeli": "✓",
   "tamu": "✓"
  },
  "catatan": "",
  "bagian": "Marketplace Produk (setelah MVP)"
 },
 {
  "kunci": "shop.order.create",
  "kegiatan": "Memesan, membatalkan, mengeluh, dan mengulas",
  "fitur": "F-10.11, F-10.16, F-10.17, F-10.18, F-10.19",
  "jenis": "-",
  "sel": {
   "pemilik": "✓",
   "pengelola": "✓",
   "pekerja": "",
   "dokter": "",
   "pembeli": "✓",
   "tamu": ""
  },
  "catatan": "Pesanan pembeli usaha dibuat Pemilik atau Pengelola",
  "bagian": "Marketplace Produk (setelah MVP)"
 }
];

export const MATRIKS_PANEL: BarisPanel[] = [
 {
  "kunci": "panel.dashboard.view",
  "kegiatan": "Membuka dasbor panel",
  "sel": {
   "reviewer": "✓",
   "mediator": "✓",
   "finance": "✓",
   "admin": "✓"
  },
  "dua": false,
  "catatan": "Isi dasbor sesuai peran petugas"
 },
 {
  "kunci": "case.review",
  "kegiatan": "Meninjau kasus dari peringatan",
  "sel": {
   "reviewer": "✓",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": ""
 },
 {
  "kunci": "label_report.review",
  "kegiatan": "Meninjau laporan label dan menelusuri asal masalah",
  "sel": {
   "reviewer": "✓",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": ""
 },
 {
  "kunci": "dispute.decide",
  "kegiatan": "Memutus sengketa",
  "sel": {
   "reviewer": "",
   "mediator": "✓",
   "finance": "",
   "admin": "✓"
  },
  "dua": true,
  "catatan": ""
 },
 {
  "kunci": "recall.agency.start",
  "kegiatan": "Menarik produk atas nama dinas",
  "sel": {
   "reviewer": "✓",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": true,
  "catatan": ""
 },
 {
  "kunci": "payout.manual_release",
  "kegiatan": "Melepas uang secara manual",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "✓",
   "admin": ""
  },
  "dua": true,
  "catatan": "Hanya untuk uang yang tertahan karena gangguan sistem atau bank"
 },
 {
  "kunci": "payment.monitor",
  "kegiatan": "Memantau pencocokan harian, pembayaran, dan langganan",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "✓",
   "admin": "✓"
  },
  "dua": false,
  "catatan": "Petugas tidak bisa mengubah nominal tagihan atau saldo"
 },
 {
  "kunci": "review.moderate",
  "kegiatan": "Meninjau ulasan dan unggahan media sosial",
  "sel": {
   "reviewer": "✓",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": ""
 },
 {
  "kunci": "buyer.name.change",
  "kegiatan": "Mengubah nama pembeli yang sudah terkunci",
  "sel": {
   "reviewer": "✓",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": ""
 },
 {
  "kunci": "account.suspend",
  "kegiatan": "Menangguhkan dan mencabut penangguhan akun atau usaha",
  "sel": {
   "reviewer": "✓",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": true,
  "catatan": ""
 },
 {
  "kunci": "support.ticket.handle",
  "kegiatan": "Menjawab permintaan bantuan",
  "sel": {
   "reviewer": "✓",
   "mediator": "✓",
   "finance": "✓",
   "admin": "✓"
  },
  "dua": false,
  "catatan": ""
 },
 {
  "kunci": "raffle.manage",
  "kegiatan": "Mengelola undian",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": ""
 },
 {
  "kunci": "rule.threshold.change",
  "kegiatan": "Mengubah angka batas aturan",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": true,
  "catatan": ""
 },
 {
  "kunci": "blockchain.key.rotate",
  "kegiatan": "Mengganti kunci blockchain",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": true,
  "catatan": ""
 },
 {
  "kunci": "staff.manage",
  "kegiatan": "Mengatur petugas dan peran panel",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": "Admin terakhir tidak bisa menonaktifkan dirinya sendiri"
 },
 {
  "kunci": "content.manage",
  "kegiatan": "Mengelola konten bantuan, pengumuman, dan S&K",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": "S&K saja",
  "catatan": ""
 },
 {
  "kunci": "masterdata.manage",
  "kegiatan": "Mengelola data induk",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": ""
 },
 {
  "kunci": "panel.audit.view",
  "kegiatan": "Melihat catatan audit seluruh sistem",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": ""
 },
 {
  "kunci": "shop.suspension.review",
  "kegiatan": "Meninjau penangguhan toko",
  "sel": {
   "reviewer": "✓",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": "Setelah MVP"
 },
 {
  "kunci": "outbreak_area.manage",
  "kegiatan": "Memasukkan status wabah daerah dari dinas",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": "Setelah MVP"
 },
 {
  "kunci": "insight.learning.review",
  "kegiatan": "Meninjau perubahan batas dari belajar tanggapan",
  "sel": {
   "reviewer": "",
   "mediator": "",
   "finance": "",
   "admin": "✓"
  },
  "dua": false,
  "catatan": "Setelah MVP"
 }
];
