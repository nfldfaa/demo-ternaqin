# TernaQin Demo

Demo MVP TernaQin: ternak tercatat dari kandang sampai meja.

## Masuk dan daftar

- **Daftar** (`/daftar`): pilih Peternakan, Rumah Potong, Penjual daging, atau Pembeli. Usaha mengisi data usaha, lalu akun Admin, lalu kode verifikasi email (demo: `246810`). Setelah itu masuk lewat `/masuk`.
- **Tim usaha** (`/akun/tim`): Admin menambah anggota dan memilih perannya. Kata sandi sementara dibuat otomatis untuk dibagikan.
- **Peran**: Peternakan (Admin, Manajer, Anak Kandang), RPH (Admin, Manajer RPH, Juru Sembelih, Petugas Timbang), Penjual (Admin, Manajer, Kasir), Pembeli.

Akun demo, semua dengan kata sandi `demo1234`:

| Usaha | Admin | Manajer | Pekerja |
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
