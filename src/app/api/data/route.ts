import { KOLEKSI, type Koleksi } from "@/lib/koleksi";
import type { Usaha } from "@/lib/types";
import { lihat, transaksi } from "@/server/basis";
import { bolehBaca, bolehLihatAkun, bolehTulis, hitungLingkup, pengurus } from "@/server/akses";
import { aman, badan, Galat, ok } from "@/server/jawab";
import { bacaSesi, keluarkanPersona, penggunaSesi } from "@/server/sesi";


/** Semua data yang boleh dilihat akun yang sedang masuk. */
export const GET = aman(async () => {
  const b = await lihat();
  const saya = await penggunaSesi(b);
  if (!saya) throw new Galat(401, "Silakan masuk dulu.");
  const data = {} as Record<Koleksi, unknown[]>;
  for (const k of KOLEKSI)
    data[k] = Object.entries(b.entitas[k]).filter(([, r]) => bolehBaca(saya, r)).map(([id, r]) => (k === "poin" ? { ...r.data, id } : r.data));
  return ok({
    me: keluarkanPersona(saya),
    persona: b.pengguna.filter((x) => bolehLihatAkun(saya, x)).map(keluarkanPersona),
    usaha: b.usaha,
    data,
    waktu: Date.now(),
  });
}, false);

interface Ubah { k: Koleksi; id: string; data: Record<string, unknown> }
interface Hapus { k: Koleksi; id: string }

const kolSah = (k: unknown): k is Koleksi => KOLEKSI.includes(k as Koleksi);
const idSah = (id: unknown): id is string => typeof id === "string" && id.length > 0 && id.length <= 80;
const BATAS_UBAH = 300;

/** Simpan perubahan dari aplikasi. Setiap baris diperiksa hak aksesnya di server. */
export const POST = aman(async (req) => {
  const d = await badan(req);
  const ubah = (Array.isArray(d.ubah) ? d.ubah : []) as Ubah[];
  const hapus = (Array.isArray(d.hapus) ? d.hapus : []) as Hapus[];
  const usaha = (Array.isArray(d.usaha) ? d.usaha : []) as Usaha[];
  if (ubah.length + hapus.length + usaha.length > BATAS_UBAH) throw new Galat(413, "Terlalu banyak perubahan sekaligus.");
  const sesi = await bacaSesi();
  if (!sesi) throw new Galat(401, "Silakan masuk dulu.");

  const ditolak = await transaksi((b) => {
    const saya = b.pengguna.find((x) => x.id === sesi.uid);
    if (!saya || !saya.aktif || saya.versiSesi !== sesi.v) throw new Galat(401, "Silakan masuk dulu.");
    const tolak: string[] = [];
    const sekarang = Date.now();
    for (const u of ubah) {
      if (!kolSah(u?.k) || !idSah(u.id) || !u.data || typeof u.data !== "object" || Array.isArray(u.data)) { tolak.push(`${u?.k}/${u?.id}`); continue; }
      if (u.k !== "proses" && u.k !== "poin" && u.data.id !== u.id) { tolak.push(`${u.k}/${u.id}`); continue; }
      const lama = b.entitas[u.k][u.id];
      const baru = hitungLingkup(b, u.k, u.id, u.data);
      if (!bolehTulis(saya, u.k, lama, baru)) { tolak.push(`${u.k}/${u.id}`); continue; }
      b.entitas[u.k][u.id] = { data: u.data, ...baru, diubah: sekarang, oleh: saya.id };
    }
    for (const h of hapus) {
      if (!kolSah(h?.k) || !idSah(h.id)) continue;
      const lama = b.entitas[h.k][h.id];
      if (!lama) continue;
      if (!bolehTulis(saya, h.k, lama, null)) { tolak.push(`${h.k}/${h.id}`); continue; }
      delete b.entitas[h.k][h.id];
    }
    for (const u of usaha) {
      const i = b.usaha.findIndex((x) => x.id === u?.id);
      if (i < 0 || !pengurus(saya, u.id)) { tolak.push(`usaha/${u?.id}`); continue; }
      const lama = b.usaha[i];
      b.usaha[i] = { ...lama, ...u, id: lama.id, jenis: lama.jenis, grup: lama.grup };
    }
    return tolak;
  });
  return ok({ ok: true, ditolak, waktu: Date.now() });
});
