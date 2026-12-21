/** Kumpulan data yang disimpan di server. Dipakai bersama oleh aplikasi dan server. */
export const KOLEKSI = [
  "ternak", "catatan", "barang", "mutasi", "tugas", "biaya", "tawaran", "pesanan", "proses", "label",
  "penyaluran", "penjualan", "laporan", "ulasan", "notif", "peringatan", "sengketa", "angkur", "kebersihan", "poin",
] as const;

export type Koleksi = (typeof KOLEKSI)[number];

/** Kunci setiap baris. Proses RPH dikenali dari ternaknya, poin dari pemiliknya. */
export const kunciBaris = (k: Koleksi, x: Record<string, unknown>) => String(k === "proses" ? x.ternakId : x.id);

/** Huruf acak untuk kode unik yang tetap mudah dibaca (tanpa O, 0, I, 1). */
export function kodeAcak(n = 6) {
  const huruf = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const buf = new Uint8Array(n);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => huruf[b % huruf.length]).join("");
}
