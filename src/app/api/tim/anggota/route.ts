import { randomUUID } from "node:crypto";
import type { Lapis } from "@/lib/types";
import { lihat, transaksi } from "@/server/basis";
import { pengurus } from "@/server/akses";
import { aman, badan, Galat, ok } from "@/server/jawab";
import { bacaSesi, buatHash, emailSah, keluarkanPersona, normalEmail, sandiSementara, teks } from "@/server/sesi";

const LAPIS_TIM: Lapis[] = ["pemilik", "pengelola", "pekerja", "dokter"];
const AVATAR: Record<string, string> = { pekerja: "👷🏽", pengelola: "🧑🏽‍💼", pemilik: "👤" };

async function sayaId() {
  const s = await bacaSesi();
  if (!s) throw new Galat(401, "Silakan masuk dulu.");
  return s;
}

/** Tambah anggota tim. Server membuat kata sandi sementara yang wajib diganti saat pertama masuk. */
export const POST = aman(async (req) => {
  const d = await badan(req);
  const sesi = await sayaId();
  const email = normalEmail(d.email);
  const nama = teks(d.nama, 80);
  const peran = teks(d.peran, 40);
  const lapis = LAPIS_TIM.find((l) => l === d.lapis);
  if (!nama || !peran || !lapis) throw new Galat(400, "Lengkapi nama dan peran.");
  if (!emailSah(email)) throw new Galat(400, "Format email belum benar.");
  const sandi = sandiSementara();
  const { hash, garam } = await buatHash(sandi);
  const baru = await transaksi((b) => {
    const saya = b.pengguna.find((x) => x.id === sesi.uid && x.versiSesi === sesi.v);
    if (!saya || !saya.usahaId || !pengurus(saya, saya.usahaId)) throw new Galat(403, "Hanya pemilik atau manajer yang bisa menambah anggota.");
    // Dokumen: Pemilik mengelola semua anggota, Pengelola hanya pekerja lapangan.
    if (lapis !== "pekerja" && saya.lapis !== "pemilik") throw new Galat(403, "Pengelola hanya bisa menambah pekerja lapangan.");
    if (b.pengguna.some((x) => x.email === email)) throw new Galat(409, "Email ini sudah dipakai akun lain.");
    const p = {
      id: randomUUID(), email, hash, garam, nama, telepon: teks(d.telepon, 30) || undefined, avatar: AVATAR[lapis],
      usahaId: saya.usahaId, lapis, peran, aktif: true, gantiSandi: true, versiSesi: 1, dibuat: Date.now(),
    };
    b.pengguna.push(p);
    return p;
  });
  return ok({ ok: true, persona: keluarkanPersona(baru), sandi });
});

/** Ubah peran, nonaktifkan, atau atur ulang kata sandi anggota. */
export const PATCH = aman(async (req) => {
  const d = await badan(req);
  const sesi = await sayaId();
  const reset = d.resetSandi === true;
  const sandi = reset ? sandiSementara() : null;
  const kunci = sandi ? await buatHash(sandi) : null;
  const hasil = await transaksi((b) => {
    const saya = b.pengguna.find((x) => x.id === sesi.uid && x.versiSesi === sesi.v);
    const x = b.pengguna.find((y) => y.id === d.id);
    if (!saya || !x || !pengurus(saya, x.usahaId)) throw new Galat(403, "Anda tidak bisa mengubah anggota ini.");
    if (x.id === saya.id) throw new Galat(400, "Peran dan status akun sendiri tidak bisa diubah di sini.");
    if (x.lapis === "pemilik") throw new Galat(403, "Pemilik usaha tidak bisa diubah di sini.");
    const pemilik = saya.lapis === "pemilik" || saya.lapis === "tim";
    // Dokumen RBAC: ubah peran dan tugas (member.role.change) serta keluarkan anggota (member.remove) hanya Pemilik.
    // Pengelola hanya boleh mengeluarkan perangkat pekerja lapangan (member.device.revoke), di sini berupa atur ulang kata sandi.
    if (!pemilik && (d.lapis !== undefined || d.peran !== undefined || d.tugas !== undefined || d.aktif !== undefined)) throw new Galat(403, "Hanya Pemilik yang bisa mengubah peran atau menonaktifkan anggota.");
    if (!pemilik && x.lapis !== "pekerja") throw new Galat(403, "Pengelola hanya bisa mengatur pekerja lapangan.");
    if (d.lapis !== undefined) {
      const l = LAPIS_TIM.find((y) => y === d.lapis && y !== "pemilik");
      if (!l) throw new Galat(400, "Peran tidak bisa dipilih.");
      x.lapis = l;
    }
    if (d.peran !== undefined) x.peran = teks(d.peran, 40) || x.peran;
    if (d.tugas !== undefined) x.tugas = teks(d.tugas, 60) || undefined;
    if (typeof d.aktif === "boolean" && d.aktif !== x.aktif) {
      x.aktif = d.aktif;
      x.versiSesi += 1;
    }
    if (kunci) Object.assign(x, kunci, { gantiSandi: true, versiSesi: x.versiSesi + 1, gagal: 0, kunciSampai: undefined });
    return keluarkanPersona(x);
  });
  return ok({ ok: true, persona: hasil, sandi });
});

/** Daftar anggota usaha saya (dipakai untuk memuat ulang setelah perubahan). */
export const GET = aman(async () => {
  const sesi = await sayaId();
  const b = await lihat();
  const saya = b.pengguna.find((x) => x.id === sesi.uid && x.versiSesi === sesi.v);
  if (!saya) throw new Galat(401, "Silakan masuk dulu.");
  return ok({ persona: b.pengguna.filter((x) => x.usahaId && x.usahaId === saya.usahaId).map(keluarkanPersona) });
}, false);
