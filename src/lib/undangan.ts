import type { StatusUndangan, Undangan } from "./types";

/** Undangan berlaku 7 hari sejak dibuat (dokumen: Jenis Usaha dan Peran > Undangan). */
export const MASA_UNDANGAN = 7 * 24 * 3600_000;

export const normalHp = (x: string) => {
  const d = x.replace(/\D/g, "");
  return d.startsWith("62") ? "0" + d.slice(2) : d;
};

/** Mengenali apakah tujuan undangan berupa email atau nomor HP, lalu menormalkannya. */
export function bacaTujuan(x: string): { jenis: "email" | "hp"; nilai: string } | null {
  const t = x.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return { jenis: "email", nilai: t.toLowerCase() };
  const hp = normalHp(t);
  if (/^0\d{8,13}$/.test(hp)) return { jenis: "hp", nilai: hp };
  return null;
}

export function statusUndangan(u: Pick<Undangan, "dipakai" | "dibatalkan" | "kedaluwarsa">, now = Date.now()): StatusUndangan {
  if (u.dibatalkan) return "dibatalkan";
  if (u.dipakai) return "dipakai";
  if (u.kedaluwarsa <= now) return "kedaluwarsa";
  return "aktif";
}

/** Tujuan yang disamarkan untuk halaman publik, agar link yang tersebar tidak membuka data orang. */
export function samarkan(jenis: "email" | "hp", nilai: string) {
  if (jenis === "hp") return nilai.slice(0, 4) + "•".repeat(Math.max(0, nilai.length - 6)) + nilai.slice(-2);
  const [a, b] = nilai.split("@");
  return `${a.slice(0, 2)}${"•".repeat(Math.max(1, a.length - 2))}@${b}`;
}

/** Cocokkan isian penerima dengan tujuan undangan. */
export function cocokTujuan(u: Pick<Undangan, "jenisTujuan" | "tujuan">, email: string, hp: string) {
  return u.jenisTujuan === "email" ? email.trim().toLowerCase() === u.tujuan : normalHp(hp) === u.tujuan;
}

export const PESAN_STATUS: Record<Exclude<StatusUndangan, "aktif">, string> = {
  dipakai: "Undangan ini sudah dipakai. Satu undangan hanya untuk satu orang.",
  kedaluwarsa: "Undangan ini sudah lewat 7 hari. Minta undangan baru ke pengurus usaha.",
  dibatalkan: "Undangan ini sudah dibatalkan oleh pengurus usaha.",
};
