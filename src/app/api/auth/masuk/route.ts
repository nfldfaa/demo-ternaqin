import { transaksi } from "@/server/basis";
import { aman, badan, Galat, ok } from "@/server/jawab";
import { cocokSandi, keluarkanPersona, normalEmail, pasangSesi } from "@/server/sesi";

const BATAS_GAGAL = 5;
const LAMA_KUNCI = 15 * 60 * 1000;

export const POST = aman(async (req) => {
  const d = await badan(req);
  const email = normalEmail(d.email);
  const sandi = typeof d.sandi === "string" ? d.sandi : "";
  if (!email || !sandi) throw new Galat(400, "Isi email dan kata sandi.");

  const hasil = await transaksi(async (b) => {
    const p = b.pengguna.find((x) => x.email === email);
    if (!p) return { galat: "Email atau kata sandi salah." };
    if (p.kunciSampai && p.kunciSampai > Date.now()) return { galat: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." };
    if (!(await cocokSandi(sandi, p))) {
      p.gagal = (p.gagal ?? 0) + 1;
      if (p.gagal >= BATAS_GAGAL) {
        p.kunciSampai = Date.now() + LAMA_KUNCI;
        p.gagal = 0;
      }
      return { galat: "Email atau kata sandi salah." };
    }
    if (!p.aktif) return { galat: "Akun ini dinonaktifkan oleh admin usaha." };
    p.gagal = 0;
    p.kunciSampai = undefined;
    return { p: structuredClone(p), jenis: b.usaha.find((u) => u.id === p.usahaId)?.jenis };
  });
  if ("galat" in hasil) throw new Galat(401, hasil.galat as string);
  await pasangSesi(hasil.p);
  return ok({ ok: true, persona: keluarkanPersona(hasil.p), jenis: hasil.jenis });
});
