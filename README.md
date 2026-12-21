# TernaQin Prototype

Prototype TernaQin: ternak tercatat dari kandang sampai meja. Disiapkan sebagai dasar menuju versi production.

## Masuk dan daftar

- **Masuk per peran** (`/masuk`): pilih halaman masuk sesuai peran. Akun yang salah halaman akan diarahkan ke halaman yang benar.
  - Pemilik Peternakan: `/masuk/pemilik`
  - Manajer Peternakan: `/masuk/manajer`
  - Anak Kandang: `/masuk/anak-kandang`
  - Rumah Potong (RPH): `/masuk/rph`
  - Admin internal TernaQin: `/masuk/admin`
  - Lainnya: Penjual daging `/masuk/penjual`, Pembeli `/masuk/pembeli`
- **Daftar** (`/daftar`): pilih Peternakan, Rumah Potong, Penjual daging, atau Pembeli. Usaha mengisi data usaha, lalu akun Pemilik atau Admin. Akun langsung dibuat di server dan masuk ke berandanya.
- **Tim usaha** (`/akun/tim`): Pemilik atau Admin menambah anggota dan memilih perannya. Kata sandi sementara dibuat server untuk dibagikan, lalu wajib diganti anggota.
- **Peran**: Peternakan (Pemilik, Manajer, Anak Kandang), RPH (Admin, Manajer RPH, Juru Sembelih, Petugas Timbang), Penjual (Admin, Manajer, Kasir), Pembeli.
- **Tampilan**: dashboard dengan menu samping di laptop, menu ikon di tablet, dan menu bawah di HP.

Akun contoh (data di browser saja), semua dengan kata sandi `ternaqin123`:

| Usaha | Pemilik atau Admin | Manajer | Pekerja |
|---|---|---|---|
| Peternakan Sumber Rejeki | darto@sumberrejeki.id | rina@sumberrejeki.id | joko@sumberrejeki.id |
| RPH Sentosa Semarang | slamet@rphsentosa.id | wulan@rphsentosa.id | hasan@rphsentosa.id |
| Toko Daging Barokah | ratna@barokah.id | bayu@barokah.id | dewi@barokah.id |

Pembeli: andi@contoh.id. Tim TernaQin: sinta@ternaqin.id.

## Server dan data (tahap 1)

TernaQin menjalankan servernya sendiri di dalam aplikasi Next.js (folder `src/app/api` dan `src/server`), tanpa layanan pihak lain. Yang dipakai hanya Vercel dan GitHub.

- **Akun sungguhan**: daftar dan masuk lewat server. Kata sandi disimpan sebagai hash scrypt, sesi memakai kuki `httpOnly` bertanda tangan HMAC, akun dikunci 15 menit setelah 5 kali salah sandi, dan permintaan dari situs lain ditolak.
- **Tim usaha**: pemilik atau manajer menambah anggota. Server membuat kata sandi sementara yang wajib diganti anggota saat pertama masuk. Pengurus bisa menonaktifkan anggota atau mengatur ulang kata sandinya.
- **Aturan akses**: setiap baris data dihitung lingkupnya di server (usaha dan akun yang boleh melihat atau mengubah). Usaha lain tidak bisa melihat atau mengubah data usaha Anda. Tim TernaQin melihat semua.
- **Halaman QR publik** (`/q/<kode>`) membaca dari server tanpa akun. Laporan dan ulasan tanpa akun juga diterima.
- **Akun contoh** (kata sandi `ternaqin123`) tetap berjalan di browser saja, terpisah dari akun sungguhan.
- **Penyimpanan**: Vercel Blob (privat) di production, berkas `.data/basis.json` saat pengembangan lokal. Semua akses lewat `src/server/basis.ts`, jadi nanti bisa diganti ke database tanpa mengubah aplikasi.

### Menyalakan di Vercel

1. Di dashboard Vercel, buka proyek ini, lalu **Storage > Create > Blob**. Pilih akses **Private** dan wilayah terdekat (Singapura bila tersedia), lalu sambungkan ke proyek. Vercel otomatis menambah `BLOB_READ_WRITE_TOKEN`.
2. Opsional: tambah `TERNAQIN_ADMIN_EMAILS` (email dipisah koma). Email ini otomatis menjadi akun Tim TernaQin saat mendaftar.
3. Opsional: tambah `SESSION_SECRET` (teks acak panjang). Bila kosong, server membuat kuncinya sendiri dan menyimpannya di penyimpanan.
4. Deploy ulang.

Sebelum langkah 1, akun contoh tetap jalan, tetapi daftar dan masuk akun sungguhan menampilkan pesan bahwa server belum tersambung ke penyimpanan.

### Batas tahap 1

- Penyimpanan berupa satu dokumen data dengan penulisan bergiliran (ETag). Cocok untuk uji coba dan pilot dengan sedikit usaha. Paket gratis Vercel membatasi jumlah operasi Blob per bulan, jadi untuk banyak pengguna perlu pindah ke database.
- Belum ada verifikasi email dan lupa kata sandi lewat email, karena butuh layanan pengirim email.
- Pembeli masih bisa mengubah status ternak yang sedang dijual saat membeli. Pemeriksaan transaksi pindah sepenuhnya ke server saat integrasi pembayaran.
- Pembayaran DOKU, e-KYC, WhatsApp, dan Polygon masih disimulasikan.

## Alur yang bisa dicoba

1. **Peternakan** (Pak Darto, Rina, Joko): daftar ternak dengan QR, catatan harian (termasuk mode offline), persetujuan catatan, inventaris, tugas, biaya.
2. **Jual beli ternak**: tandai siap jual, pembeli menawar atau beli langsung, setujui S&K, bayar lewat VA (simulasi DOKU), dana ditahan sampai ternak dipindai di gerbang. Ada opsi titip rawat.
3. **Rumah Potong** (Bu Wulan, Pak Hasan): pindai di gerbang, timbang (selisih di atas 5% ditahan), periksa, potong dengan cek kisaran karkas, terbitkan label induk, salurkan ke penjual.
4. **Penjual daging** (Mas Bayu, Dewi): terima kiriman, stok per label, kasir, retur, laporan.
5. **Pembeli** (Andi): pindai QR di `/q/LI-0001` untuk melihat riwayat, verifikasi Polygon, ulasan, dan lapor label.
6. **Tim TernaQin** (Sinta): peringatan, laporan label, sengketa, angkur Polygon.

Pilih peran di halaman awal. Data disimpan di localStorage browser dan bisa dikembalikan ke awal dari menu Akun.

## Yang disimulasikan

DOKU VA, e-KYC, WhatsApp, kamera pemindai, dan Polygon. Fitur setelah MVP ada di `/segera`.

## Tampilan

Token mengikuti Exium Design System (Plus Jakarta Sans, skala netral, lapisan canvas/body/panel, radius komponen dan kontainer) dengan aksen hijau TernaQin. Mode terang dan gelap bisa diganti dari tombol bulan/matahari.

## Menjalankan

```bash
npm install
npm run dev
```

Stack: Next.js 16, React 19, Tailwind CSS 4, Zustand.
