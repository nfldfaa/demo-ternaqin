import { randomUUID } from "node:crypto";
import type { JenisUsaha, Usaha } from "@/lib/types";
import { kodeAcak } from "@/lib/koleksi";
import { transaksi } from "@/server/basis";
import { aman, badan, Galat, ok } from "@/server/jawab";
import { buatHash, emailSah, keluarkanPersona, normalEmail, pasangSesi, syaratSandi, teks } from "@/server/sesi";

const JENIS = ["peternakan", "rph", "penjual", "pembeli"] as const;
const AVATAR: Record<string, string> = { peternakan: "🧑🏽‍🌾", rph: "👨🏽‍💼", penjual: "🧑🏽‍🍳", pembeli: "🙋🏽" };

const adminTernaqin = (email: string) =>
  (process.env.TERNAQIN_ADMIN_EMAILS ?? "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean).includes(email);

export const POST = aman(async (req) => {
  const d = await badan(req);
  const jenis = JENIS.find((j) => j === d.jenis);
  const email = normalEmail(d.email);
  const nama = teks(d.nama, 80);
  if (!jenis) throw new Galat(400, "Pilih jenis akun.");
  if (!nama) throw new Galat(400, "Isi nama lengkap Anda.");
  if (!emailSah(email)) throw new Galat(400, "Format email belum benar.");
  if (!syaratSandi(d.sandi as string)) throw new Galat(400, "Kata sandi minimal 8 karakter.");
  const namaUsaha = teks(d.namaUsaha, 100);
  const kota = teks(d.kota, 60);
  const alamat = teks(d.alamat, 200);
  const tim = adminTernaqin(email);
  if (!tim && jenis !== "pembeli" && (!namaUsaha || !kota || !alamat)) throw new Galat(400, "Lengkapi nama usaha, kota, dan alamat.");
  const { hash, garam } = await buatHash(d.sandi as string);

  const p = await transaksi((b) => {
    if (b.pengguna.some((x) => x.email === email)) throw new Galat(409, "Email ini sudah dipakai akun lain. Coba masuk saja.");
    const id = randomUUID();
    let usahaId: string | undefined;
    if (!tim && jenis !== "pembeli") {
      usahaId = `u-${kodeAcak(8).toLowerCase()}`;
      const u: Usaha = {
        id: usahaId, nama: namaUsaha, jenis: jenis as JenisUsaha, kota, alamat,
        lat: -7.0 + Math.random() * 0.6, lng: 110.2 + Math.random() * 0.6, grup: `g-${id}`, rekamJejak: 0,
        ...(jenis === "rph" ? { halal: d.halal === true } : {}),
        ...(jenis === "penjual" ? { jenisTempat: teks(d.jenisTempat, 40) || "Toko daging" } : {}),
      };
      b.usaha.push(u);
    }
    const baru = {
      id, email, hash, garam, nama, telepon: teks(d.telepon, 30) || undefined,
      avatar: tim ? "🛡️" : AVATAR[jenis], usahaId,
      lapis: tim ? ("tim" as const) : jenis === "pembeli" ? ("pembeli" as const) : ("pemilik" as const),
      peran: tim ? "Tim TernaQin" : jenis === "pembeli" ? "Pembeli" : jenis === "peternakan" ? "Pemilik" : "Admin",
      aktif: true, versiSesi: 1, dibuat: Date.now(),
    };
    b.pengguna.push(baru);
    return baru;
  });
  await pasangSesi(p);
  return ok({ ok: true, persona: keluarkanPersona(p) });
});
