import { lihat, transaksi } from "@/server/basis";
import { aman, badan, Galat, ok } from "@/server/jawab";
import { buatHash, cocokSandi, pasangSesi, penggunaSesi, syaratSandi } from "@/server/sesi";

/** Ganti kata sandi sendiri. Sesi di perangkat lain otomatis keluar. */
export const POST = aman(async (req) => {
  const d = await badan(req);
  const saya = await penggunaSesi(await lihat());
  if (!saya) throw new Galat(401, "Silakan masuk dulu.");
  if (!syaratSandi(d.baru as string)) throw new Galat(400, "Kata sandi baru minimal 8 karakter.");
  if (!(await cocokSandi(String(d.lama ?? ""), saya))) throw new Galat(400, "Kata sandi lama salah.");
  const { hash, garam } = await buatHash(d.baru as string);
  const p = await transaksi((b) => {
    const x = b.pengguna.find((y) => y.id === saya.id)!;
    Object.assign(x, { hash, garam, gantiSandi: false, versiSesi: x.versiSesi + 1 });
    return structuredClone(x);
  });
  await pasangSesi(p);
  return ok();
});
