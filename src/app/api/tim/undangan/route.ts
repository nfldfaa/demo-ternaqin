import { randomUUID } from "node:crypto";
import { kodeAcak } from "@/lib/koleksi";
import { PERAN_TIM } from "@/lib/seed";
import type { Lapis, Undangan } from "@/lib/types";
import { MASA_UNDANGAN, bacaTujuan, normalHp, statusUndangan } from "@/lib/undangan";
import { lihat, transaksi, type Basis, type Pengguna } from "@/server/basis";
import { pengurus } from "@/server/akses";
import { aman, badan, Galat, ok } from "@/server/jawab";
import { bacaSesi } from "@/server/sesi";

async function saya(b: Basis): Promise<Pengguna> {
  const s = await bacaSesi();
  const p = s && b.pengguna.find((x) => x.id === s.uid && x.versiSesi === s.v && x.aktif);
  if (!p) throw new Galat(401, "Silakan masuk dulu.");
  if (!p.usahaId || !pengurus(p, p.usahaId)) throw new Galat(403, "Hanya pemilik atau pengelola yang bisa mengundang anggota.");
  return p;
}

/** Dokumen: Pemilik mengundang semua peran, Pengelola hanya pekerja lapangan. */
const bolehUndang = (p: Pengguna, lapis: Lapis) => p.lapis === "pemilik" || (p.lapis === "pengelola" && lapis === "pekerja");

export const GET = aman(async () => {
  const b = await lihat();
  const p = await saya(b);
  return ok({ undangan: (b.undangan ?? []).filter((u) => u.usahaId === p.usahaId).sort((a, c) => c.dibuat - a.dibuat).slice(0, 50) });
}, false);

export const POST = aman(async (req) => {
  const d = await badan(req);
  const t = bacaTujuan(typeof d.tujuan === "string" ? d.tujuan : "");
  if (!t) throw new Galat(400, "Isi email atau nomor HP yang benar.");
  const hasil = await transaksi(async (b) => {
    const p = await saya(b);
    const jenis = b.usaha.find((u) => u.id === p.usahaId)?.jenis ?? "";
    const pilihan = PERAN_TIM[jenis]?.find((r) => r.peran === d.peran);
    if (!pilihan) throw new Galat(400, "Peran tidak dikenal untuk usaha ini.");
    if (!bolehUndang(p, pilihan.lapis)) throw new Galat(403, "Pengelola hanya bisa mengundang pekerja lapangan.");
    const sudah = b.pengguna.some((x) => x.usahaId === p.usahaId && (t.jenis === "email" ? x.email === t.nilai : !!x.telepon && normalHp(x.telepon) === t.nilai));
    if (sudah) throw new Galat(409, "Orang ini sudah menjadi anggota usaha Anda.");
    const now = Date.now();
    b.undangan ??= [];
    // Undangan lama yang masih aktif ke orang yang sama dibatalkan, agar hanya satu link yang berlaku.
    for (const x of b.undangan) if (x.usahaId === p.usahaId && x.tujuan === t.nilai && statusUndangan(x, now) === "aktif") x.dibatalkan = now;
    // Bersihkan undangan yang sudah lama tidak berlaku.
    b.undangan = b.undangan.filter((x) => statusUndangan(x, now) === "aktif" || now - x.dibuat < 30 * 24 * 3600_000);
    let kode = kodeAcak(10);
    while (b.undangan.some((x) => x.kode === kode)) kode = kodeAcak(10);
    const u: Undangan = {
      id: randomUUID(), kode, usahaId: p.usahaId!, peran: pilihan.peran, lapis: pilihan.lapis, tujuan: t.nilai, jenisTujuan: t.jenis,
      dibuatOleh: p.id, dibuat: now, kedaluwarsa: now + MASA_UNDANGAN,
    };
    b.undangan.push(u);
    return u;
  });
  return ok({ ok: true, undangan: hasil });
});

export const DELETE = aman(async (req) => {
  const d = await badan(req);
  await transaksi(async (b) => {
    const p = await saya(b);
    const u = (b.undangan ?? []).find((x) => x.id === d.id && x.usahaId === p.usahaId);
    if (!u) throw new Galat(404, "Undangan tidak ditemukan.");
    if (!bolehUndang(p, u.lapis)) throw new Galat(403, "Anda tidak bisa membatalkan undangan ini.");
    if (statusUndangan(u) === "aktif") u.dibatalkan = Date.now();
  });
  return ok();
});
