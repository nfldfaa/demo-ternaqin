import type { StateStorage } from "zustand/middleware";

/**
 * Penyimpanan data aplikasi di IndexedDB browser.
 * Lebih lega daripada localStorage (tidak dibatasi sekitar 5 MB) dan tidak memblokir tampilan saat menyimpan.
 */
const NAMA_DB = "ternaqin";
const TOKO = "data";

let db: Promise<IDBDatabase> | null = null;

function buka(): Promise<IDBDatabase> {
  db ??= new Promise((ok, gagal) => {
    const r = indexedDB.open(NAMA_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(TOKO);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => gagal(r.error);
    r.onblocked = () => gagal(new Error("IndexedDB sedang dipakai tab lain"));
  });
  return db;
}

function jalankan<T>(mode: IDBTransactionMode, kerja: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return buka().then(
    (d) =>
      new Promise<T>((ok, gagal) => {
        const tx = d.transaction(TOKO, mode);
        const r = kerja(tx.objectStore(TOKO));
        tx.oncomplete = () => ok(r.result);
        tx.onerror = () => gagal(tx.error);
        tx.onabort = () => gagal(tx.error);
      }),
  );
}

const adaIDB = () => typeof indexedDB !== "undefined";

export const penyimpananIDB: StateStorage = {
  async getItem(nama) {
    if (!adaIDB()) return localStorage.getItem(nama);
    try {
      const nilai = await jalankan<string | undefined>("readonly", (s) => s.get(nama) as IDBRequest<string | undefined>);
      if (nilai !== undefined) return nilai;
      // Pindahkan data lama dari localStorage sekali saja.
      const lama = localStorage.getItem(nama);
      if (lama !== null) {
        await jalankan("readwrite", (s) => s.put(lama, nama));
        localStorage.removeItem(nama);
      }
      return lama;
    } catch {
      return localStorage.getItem(nama);
    }
  },
  async setItem(nama, nilai) {
    if (!adaIDB()) return localStorage.setItem(nama, nilai);
    try {
      await jalankan("readwrite", (s) => s.put(nilai, nama));
    } catch {
      localStorage.setItem(nama, nilai);
    }
  },
  async removeItem(nama) {
    if (adaIDB()) await jalankan("readwrite", (s) => s.delete(nama)).catch(() => undefined);
    localStorage.removeItem(nama);
  },
};
