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
- **Daftar** (`/daftar`): pilih Peternakan, Rumah Potong, Penjual daging, atau Pembeli. Usaha mengisi data usaha, lalu akun Pemilik atau Admin, lalu kode verifikasi email (prototype: `246810`). Setelah itu langsung diarahkan ke halaman masuk perannya.
- **Tim usaha** (`/akun/tim`): Pemilik atau Admin menambah anggota dan memilih perannya. Kata sandi sementara dibuat otomatis untuk dibagikan.
- **Peran**: Peternakan (Pemilik, Manajer, Anak Kandang), RPH (Admin, Manajer RPH, Juru Sembelih, Petugas Timbang), Penjual (Admin, Manajer, Kasir), Pembeli.
- **Tampilan**: dashboard dengan menu samping di laptop, menu ikon di tablet, dan menu bawah di HP.

Akun contoh, semua dengan kata sandi `ternaqin123`:

| Usaha | Pemilik atau Admin | Manajer | Pekerja |
|---|---|---|---|
| Peternakan Sumber Rejeki | darto@sumberrejeki.id | rina@sumberrejeki.id | joko@sumberrejeki.id |
| RPH Sentosa Semarang | slamet@rphsentosa.id | wulan@rphsentosa.id | hasan@rphsentosa.id |
| Toko Daging Barokah | ratna@barokah.id | bayu@barokah.id | dewi@barokah.id |

Pembeli: andi@contoh.id. Tim TernaQin: sinta@ternaqin.id.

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
