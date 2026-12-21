"use client";
/**
 * Sinkron data akun sungguhan dengan server TernaQin.
 *
 * Cara kerjanya: setiap aksi di aplikasi tetap mengubah data di perangkat lebih dulu (cepat, tetap jalan
 * saat sinyal lemah). Lapisan ini membandingkan data sebelum dan sesudah, lalu mengirim baris yang berubah
 * ke server. Antrean disimpan di perangkat, jadi perubahan tidak hilang bila halaman ditutup saat offline.
 */
import { api, GalatApi } from "./api";
import { KOLEKSI, kunciBaris, type Koleksi } from "./koleksi";
import { useStore, type MuatanAkun, type State } from "./store";
import type { Usaha } from "./types";

type Baris = Record<string, unknown>;
type Item = { jenis: "ubah"; k: Koleksi; id: string; data: Baris } | { jenis: "hapus"; k: Koleksi; id: string } | { jenis: "usaha"; id: string; data: Usaha };

const KUNCI_ANTRE = "tq-antre-v1";
const KOL_DAFTAR = KOLEKSI.filter((k) => k !== "poin");

let dasar: Partial<Record<Koleksi | "usaha", unknown>> = {};
let menyerap = false;
let antre = new Map<string, Item>();
let jeda: ReturnType<typeof setTimeout> | null = null;
let sedangKirim = false;
let terakhirMuat = 0;
let mulai = false;

function simpanAntre() {
  try {
    if (antre.size) localStorage.setItem(KUNCI_ANTRE, JSON.stringify([...antre.values()]));
    else localStorage.removeItem(KUNCI_ANTRE);
  } catch {
    /* penyimpanan perangkat penuh atau dimatikan */
  }
}

function bacaAntre() {
  try {
    const x = JSON.parse(localStorage.getItem(KUNCI_ANTRE) ?? "[]") as Item[];
    antre = new Map(x.map((i) => [`${i.jenis === "usaha" ? "usaha" : i.k}/${i.id}`, i]));
  } catch {
    antre = new Map();
  }
}

/** Ambil potret dasar dari data saat ini, tanpa mengirim apa pun. */
function catatDasar(st: State) {
  dasar = {};
  for (const k of KOL_DAFTAR) dasar[k] = st[k as keyof State];
  dasar.poin = st.poin;
  dasar.usaha = st.usaha;
}

/** Ganti data di perangkat dengan data dari server tanpa memicu pengiriman balik. */
export function serap(ubah: Partial<State>) {
  menyerap = true;
  try {
    useStore.setState(ubah);
  } finally {
    menyerap = false;
  }
  catatDasar(useStore.getState());
}

function bandingkan(st: State) {
  for (const k of KOL_DAFTAR) {
    const kini = st[k as keyof State] as unknown as Baris[];
    const lama = dasar[k] as Baris[] | undefined;
    if (kini === lama) continue;
    const peta = new Map((lama ?? []).map((x) => [kunciBaris(k, x), x]));
    for (const x of kini) {
      const id = kunciBaris(k, x);
      if (peta.get(id) !== x) antre.set(`${k}/${id}`, { jenis: "ubah", k, id, data: x });
      peta.delete(id);
    }
    for (const id of peta.keys()) antre.set(`${k}/${id}`, { jenis: "hapus", k, id });
    dasar[k] = kini;
  }
  if (st.poin !== dasar.poin) {
    const lama = (dasar.poin ?? {}) as Record<string, number>;
    for (const [id, nilai] of Object.entries(st.poin)) if (lama[id] !== nilai) antre.set(`poin/${id}`, { jenis: "ubah", k: "poin", id, data: { nilai } });
    dasar.poin = st.poin;
  }
  if (st.usaha !== dasar.usaha) {
    const lama = new Map(((dasar.usaha ?? []) as Usaha[]).map((u) => [u.id, u]));
    const saya = st.persona.find((p) => p.id === st.personaId)?.usahaId;
    for (const u of st.usaha) if (lama.get(u.id) !== u && u.id === saya) antre.set(`usaha/${u.id}`, { jenis: "usaha", id: u.id, data: u });
    dasar.usaha = st.usaha;
  }
}

function jadwalKirim(tunda = 400) {
  if (jeda) clearTimeout(jeda);
  jeda = setTimeout(kirim, tunda);
}

async function kirim() {
  jeda = null;
  const st = useStore.getState();
  if (st.mode !== "akun" || st.offline || sedangKirim || !antre.size) return;
  sedangKirim = true;
  const paket = [...antre.entries()].slice(0, 250);
  const isi = {
    ubah: paket.flatMap(([, i]) => (i.jenis === "ubah" ? [{ k: i.k, id: i.id, data: i.data }] : [])),
    hapus: paket.flatMap(([, i]) => (i.jenis === "hapus" ? [{ k: i.k, id: i.id }] : [])),
    usaha: paket.flatMap(([, i]) => (i.jenis === "usaha" ? [i.data] : [])),
  };
  try {
    const r = await api<{ ditolak: string[] }>("/api/data", { isi });
    // Hapus dari antrean hanya yang belum berubah lagi sejak dikirim.
    for (const [kunci, item] of paket) if (antre.get(kunci) === item) antre.delete(kunci);
    simpanAntre();
    if (r.ditolak.length) {
      useStore.getState().setToast("Sebagian perubahan tidak diizinkan dan dibatalkan");
      await muatUlang(true);
    }
  } catch (e) {
    if (e instanceof GalatApi && e.status === 401) {
      useStore.getState().keluar();
      useStore.getState().setToast("Sesi berakhir. Silakan masuk lagi");
    } else {
      jadwalKirim(8000);
    }
  } finally {
    sedangKirim = false;
    if (antre.size && !jeda) jadwalKirim(50);
  }
}

/** Pasang pengamat perubahan. Cukup sekali per halaman. */
export function mulaiSinkron() {
  if (mulai) return;
  mulai = true;
  useStore.subscribe((st, sebelum) => {
    if (menyerap || st.mode !== "akun" || !st.siap) return;
    if (sebelum.mode !== "akun" || !sebelum.siap) return catatDasar(st);
    bandingkan(st);
    if (antre.size) {
      simpanAntre();
      jadwalKirim();
    }
    if (sebelum.offline && !st.offline) jadwalKirim(0);
  });
  const segarkan = () => {
    if (document.visibilityState === "visible" && Date.now() - terakhirMuat > 20_000) void muatUlang();
  };
  document.addEventListener("visibilitychange", segarkan);
  window.addEventListener("focus", segarkan);
  window.addEventListener("online", () => jadwalKirim(0));
  setInterval(segarkan, 60_000);
}

/** Muat data akun dari server. Mengembalikan false bila belum masuk. */
export async function muatAkun(): Promise<boolean> {
  bacaAntre();
  if (antre.size) {
    // Kirim dulu perubahan yang tertunda sebelum data diganti dari server.
    try {
      await kirimAntreLangsung();
    } catch {
      /* tetap lanjut memuat, antrean dikirim nanti */
    }
  }
  try {
    const m = await api<MuatanAkun>("/api/data");
    terakhirMuat = Date.now();
    menyerap = true;
    try {
      useStore.getState().terapkanAkun(m);
    } finally {
      menyerap = false;
    }
    catatDasar(useStore.getState());
    if (antre.size) jadwalKirim(0);
    return true;
  } catch (e) {
    if (e instanceof GalatApi && e.status === 401) {
      antre.clear();
      simpanAntre();
      return false;
    }
    throw e;
  }
}

async function kirimAntreLangsung() {
  const items = [...antre.values()];
  await api("/api/data", {
    isi: {
      ubah: items.flatMap((i) => (i.jenis === "ubah" ? [{ k: i.k, id: i.id, data: i.data }] : [])),
      hapus: items.flatMap((i) => (i.jenis === "hapus" ? [{ k: i.k, id: i.id }] : [])),
      usaha: items.flatMap((i) => (i.jenis === "usaha" ? [i.data] : [])),
    },
  });
  antre.clear();
  simpanAntre();
}

/** Ambil data terbaru dari server (perubahan oleh anggota tim lain). */
export async function muatUlang(paksa = false) {
  const st = useStore.getState();
  if (st.mode !== "akun" || (!paksa && (antre.size || sedangKirim))) return;
  try {
    const m = await api<MuatanAkun>("/api/data");
    terakhirMuat = Date.now();
    if (!paksa && (antre.size || sedangKirim)) return;
    const pid = useStore.getState().personaId;
    menyerap = true;
    try {
      useStore.getState().terapkanAkun(m);
      if (pid) useStore.setState({ personaId: pid });
    } finally {
      menyerap = false;
    }
    catatDasar(useStore.getState());
  } catch (e) {
    if (e instanceof GalatApi && e.status === 401) useStore.getState().keluar();
  }
}

/** Gabungkan riwayat QR publik dari server ke data di perangkat (hanya untuk dibaca). */
export async function muatQR(kode: string): Promise<boolean> {
  const r = await api<{ ada: boolean; data?: Record<string, Baris[]>; usaha?: Usaha[] }>(`/api/qr/${encodeURIComponent(kode)}`);
  if (!r.ada || !r.data) return false;
  const st = useStore.getState();
  const gabung: Partial<State> = {};
  for (const [k, xs] of Object.entries(r.data)) {
    const kol = k as Koleksi;
    const lama = (st[kol as keyof State] as unknown as Baris[]) ?? [];
    const ada = new Set(xs.map((x) => kunciBaris(kol, x)));
    (gabung as Record<string, unknown>)[k] = [...lama.filter((x) => !ada.has(kunciBaris(kol, x))), ...xs];
  }
  if (r.usaha) {
    const ada = new Set(r.usaha.map((u) => u.id));
    gabung.usaha = [...st.usaha.filter((u) => !ada.has(u.id)), ...r.usaha];
  }
  serap(gabung);
  return true;
}
