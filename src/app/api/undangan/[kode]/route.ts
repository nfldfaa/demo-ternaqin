import { randomUUID } from "node:crypto";
import { MASA_UNDANGAN, PESAN_STATUS, cocokTujuan, samarkan, statusUndangan } from "@/lib/undangan";
import { lihat, transaksi, type Basis } from "@/server/basis";
import { aman, badan, Galat, ok } from "@/server/jawab";
import { buatHash, emailSah, keluarkanPersona, normalEmail, pasangSesi, syaratSandi, teks } from "@/server/sesi";

type Ctx = { params: Promise<{ kode: string }> };
const AVATAR: Record<string, string> = { pekerja: "👷🏽", pengelola: "🧑🏽‍💼", pemilik: "👤", dokter: "🧑🏽‍⚕️" };

function cari(b: Basis, kode: string) {
  const u = (b.undangan ?? []).find((x) => x.kode === kode.toUpperCase());
  if (!u) throw new Galat(404, "Undangan tidak ditemukan. Periksa lagi link atau QR-nya.");
  const st = statusUndangan(u);
  if (st !== "aktif") throw new Galat(410, PESAN_STATUS[st]);
  return u;
}

/** Info undangan untuk halaman terima undangan. Tujuan disamarkan, karena link bisa sampai ke orang lain. */
export const GET = aman(async (_req: Request, ctx: Ctx) => {
  const b = await lihat();
  const u = cari(b, (await ctx.params).kode);
  const usaha = b.usaha.find((x) => x.id === u.usahaId);
  if (!usaha) throw new Galat(404, "Usaha pengundang tidak ditemukan.");
  return ok({
    info: {
      usahaNama: usaha.nama, jenis: usaha.jenis, peran: u.peran, pengundang: b.pengguna.find((x) => x.id === u.dibuatOleh)?.nama ?? "Pengurus usaha",
      jenisTujuan: u.jenisTujuan, tujuanSamar: samarkan(u.jenisTujuan, u.tujuan), kedaluwarsa: u.kedaluwarsa,
    },
  });
}, false);

/** Terima undangan: buat akun anggota dengan kata sandi buatan sendiri, lalu langsung masuk. */
export const POST = aman(async (req: Request, ctx: Ctx) => {
  const kode = (await ctx.params).kode;
  const d = await badan(req);
  const nama = teks(d.nama, 80);
  const email = normalEmail(d.email);
  const telepon = teks(d.telepon, 30);
  const sandi = typeof d.sandi === "string" ? d.sandi : "";
  if (!nama) throw new Galat(400, "Isi nama Anda.");
  if (!emailSah(email)) throw new Galat(400, "Format email belum benar.");
  if (!syaratSandi(sandi)) throw new Galat(400, "Kata sandi minimal 8 karakter.");
  const kunci = await buatHash(sandi);
  const hasil = await transaksi((b) => {
    const u = cari(b, kode);
    if (!cocokTujuan(u, email, telepon)) throw new Galat(403, u.jenisTujuan === "email" ? "Pakai email yang sama dengan yang diundang." : "Pakai nomor HP yang sama dengan yang diundang.");
    if (b.pengguna.some((x) => x.email === email)) throw new Galat(409, "Email ini sudah dipakai akun lain. Masuk dengan akun itu, atau pakai email lain.");
    const now = Date.now();
    if (u.kedaluwarsa > now + MASA_UNDANGAN) throw new Galat(400, "Undangan tidak sah.");
    const p = {
      id: randomUUID(), email, ...kunci, nama, telepon: telepon || undefined, avatar: AVATAR[u.lapis] ?? "👤",
      usahaId: u.usahaId, lapis: u.lapis, peran: u.peran, tugas: u.peran.startsWith("Karyawan ") ? u.peran.slice(9) : undefined, aktif: true, versiSesi: 1, dibuat: now,
    };
    b.pengguna.push(p);
    u.dipakai = now;
    u.dipakaiOleh = p.id;
    return { p: structuredClone(p), jenis: b.usaha.find((x) => x.id === u.usahaId)?.jenis };
  });
  await pasangSesi(hasil.p);
  return ok({ ok: true, persona: keluarkanPersona(hasil.p), jenis: hasil.jenis });
});
