"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { buatSeed, type Data } from "./seed";
import type { Bagian, Catatan, JenisCatatan, JenisUsaha, Lapis, Persona, Pesanan, ProsesRph, Ternak, Undangan, Usaha } from "./types";
import { MASA_UNDANGAN, PESAN_STATUS, bacaTujuan, cocokTujuan, normalHp, samarkan, statusUndangan } from "./undangan";

/** Data undangan yang aman ditampilkan di halaman publik. */
export interface InfoUndangan {
  usahaNama: string;
  jenis: JenisUsaha;
  peran: string;
  pengundang: string;
  jenisTujuan: "email" | "hp";
  tujuanSamar: string;
  kedaluwarsa: number;
}

export interface DataDaftar {
  jenis: JenisUsaha | "pembeli";
  nama: string;
  email: string;
  telepon?: string;
  sandi: string;
  namaUsaha?: string;
  kota?: string;
  alamat?: string;
  halal?: boolean;
  jenisTempat?: string;
}
import { HARI, biayaLayanan, hashHex, kisaran, sidik, tx } from "./util";
import { kodeAcak } from "./koleksi";
import { api } from "./api";
import { PAKAI_SERVER } from "./konfig";
import { penyimpananIDB } from "./idb";
import { cocokSandi, hashSandi, sandiSementara } from "./sandi";
import { AKSI_IZIN, boleh, bolehKelolaAnggota, tingkat } from "./rbac";

/** Data yang dikirim server saat akun sungguhan masuk. */
export interface MuatanAkun {
  me: Persona & { gantiSandi?: boolean };
  persona: Persona[];
  usaha: Usaha[];
  data: Partial<Record<string, unknown[]>>;
}

export interface State extends Data {
  /** contoh: akun contoh, data di browser ini. akun: akun sungguhan, data di server TernaQin. */
  mode: "contoh" | "akun";
  /** Data sudah siap ditampilkan (setelah dimuat dari browser atau server). */
  siap: boolean;
  setSiap: (v: boolean) => void;
  terapkanAkun: (m: MuatanAkun) => void;
  masukContoh: (pid: string) => void;
  personaId: string | null;
  offline: boolean;
  toast: string | null;
  setToast: (t: string | null) => void;
  setPersona: (id: string | null) => void;
  masuk: (email: string, sandi: string) => Promise<{ ok: true; persona: Persona } | { ok: false; pesan: string }>;
  gantiSandiSaya: (lama: string, baru: string) => Promise<{ ok: true } | { ok: false; pesan: string }>;
  pulihkan: (d: Partial<Data>) => void;
  keluar: () => void;
  /** Pemilik dengan beberapa usaha dalam satu grup berpindah ruang kerja. */
  pindahUsaha: (usahaId: string) => void;
  daftar: (d: DataDaftar) => { ok: true; email: string } | { ok: false; pesan: string };
  tambahAnggota: (d: { nama: string; email: string; telepon?: string; peran: string; lapis: Lapis }) => Promise<{ ok: true; sandi: string } | { ok: false; pesan: string }>;
  aturUlangSandi: (pid: string) => Promise<{ ok: true; sandi: string } | { ok: false; pesan: string }>;
  buatUndangan: (d: { peran: string; lapis: Lapis; tujuan: string }) => Promise<{ ok: true; undangan: Undangan } | { ok: false; pesan: string }>;
  batalUndangan: (uid: string) => Promise<void>;
  muatUndangan: () => Promise<void>;
  lihatUndangan: (kode: string) => Promise<{ ok: true; info: InfoUndangan } | { ok: false; pesan: string }>;
  terimaUndangan: (kode: string, d: { nama: string; email: string; telepon: string; sandi: string }) => Promise<{ ok: true; persona: Persona; jenis?: string } | { ok: false; pesan: string }>;
  ubahAnggota: (pid: string, patch: Partial<Pick<Persona, "peran" | "lapis" | "aktif" | "tugas">>) => void;
  reset: () => void;
  setOffline: (v: boolean) => void;
  sinkron: () => void;
  tambahTernak: (t: Pick<Ternak, "nama" | "jenis" | "ras" | "kelamin" | "bobot" | "kandang"> & { betinaProduktif?: boolean }) => string;
  catat: (ternakIds: string[], jenis: JenisCatatan, ringkas: string, nilai?: number, pelaksanaId?: string) => number;
  setujui: (ids: string[]) => void;
  tandaiSiapJual: (id: string, o: { harga: number; bolehTitip: boolean; tarifRawat: number; gratisRawat: boolean }) => string | null;
  batalJual: (id: string) => void;
  ajukanTawaran: (ternakId: string, harga: number, titipHari?: number) => void;
  tarikTawaran: (id: string) => void;
  jawabTawaran: (id: string, terima: boolean) => string | null;
  beliLangsung: (ternakId: string, titipHari?: number) => string;
  setujuiPesanan: (id: string, bank: string) => void;
  bayar: (id: string) => void;
  batalkanPesanan: (id: string, alasan: string) => void;
  kirimTernak: (id: string) => void;
  terimaDiGerbang: (id: string) => void;
  akhiriTitip: (id: string, pilihan: "ambil" | "jasa_potong") => void;
  bukaSengketa: (pesananId: string, alasan: string) => void;
  putusSengketa: (id: string, putusan: "pembeli" | "penjual") => void;
  kirimJasaPotong: (ternakId: string, rphId: string) => void;
  mulaiGerbang: (ternakId: string) => ProsesRph;
  timbangRph: (ternakId: string, berat: number) => void;
  lanjutSelisih: (ternakId: string) => void;
  periksa: (ternakId: string, hasil: "lolos" | "tunda" | "tolak", catatan: string) => void;
  potong: (ternakId: string, beratKarkas: number, kelayakan: "layak" | "sebagian" | "buang", keterangan: string) => void;
  terbitkanLabel: (ternakId: string, bagian: Bagian[]) => string;
  catatKebersihan: (suhu: number) => void;
  salurkan: (labelId: string, s: { penerimaUsahaId?: string; penerimaNama: string; jenisTempat: string; lokasi: string; bagian: string; berat: number; caraSimpan: string; batasHari: number }) => string | null;
  batalPenyaluran: (id: string) => void;
  terimaPenyaluran: (id: string, berat: number, suhu: number) => void;
  jual: (items: { labelId: string; bagian: string; berat: number; hargaKg: number }[], metode: string, retur?: boolean) => string | null;
  laporkan: (labelId: string, pihak: string, alasan: string) => void;
  tindakLaporan: (id: string, tangguhkan: boolean) => void;
  beriUlasan: (labelId: string, usahaId: string, bintang: number, teks: string) => void;
  jawabTempatBeli: (labelId: string, penyaluranId: string) => void;
  bacaNotif: (ids: string[]) => void;
  barangMasuk: (barangId: string, jumlah: number, batch: string, kedaluwarsaHari?: number) => void;
  barangPakai: (barangId: string, jumlah: number) => void;
  hitungUlang: (barangId: string, jumlah: number) => void;
  selesaikanTugas: (id: string) => void;
  laporAlatRusak: (judul: string) => void;
  tambahBiaya: (kategori: string, jumlah: number, keterangan: string) => void;
  angkurMendesak: () => void;
  tindakPeringatan: (id: string, tindakan: string) => void;
}

const PERANGKAT: Record<string, string> = {
  "p-joko": "Android · HP Joko",
  "p-rina": "Android · HP Rina",
  "p-darto": "iPhone · HP Pak Darto",
};

function nomorVA() {
  const n = String(Math.floor(Math.random() * 1e8)).padStart(8, "0");
  return `8808 1203 ${n.slice(0, 4)} ${n.slice(4)}`;
}

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const s = () => get();
      // Kode acak agar tidak bentrok saat banyak orang mencatat bersamaan.
      const id = (p: string) => `${p}-${kodeAcak(8)}`;
      const me = () => s().persona.find((p) => p.id === s().personaId);
      const notif = (untuk: string, teks: string, link?: string) =>
        set((st) => ({ notif: [{ id: id("N"), untuk, teks, link, waktu: Date.now(), dibaca: false }, ...st.notif] }));
      const ubahTernak = (tid: string, patch: Partial<Ternak>) =>
        set((st) => ({ ternak: st.ternak.map((t) => (t.id === tid ? { ...t, ...patch } : t)) }));
      const ubahPesanan = (pid: string, patch: Partial<Pesanan>, log?: string) =>
        set((st) => ({
          pesanan: st.pesanan.map((p) =>
            p.id === pid ? { ...p, ...patch, log: log ? [...p.log, { waktu: Date.now(), teks: log }] : p.log } : p,
          ),
        }));
      const ubahProses = (tid: string, patch: Partial<ProsesRph>) =>
        set((st) => ({ proses: st.proses.map((p) => (p.ternakId === tid ? { ...p, ...patch } : p)) }));
      const toast = (t: string) => set({ toast: t });

      const aksi: State = {
        ...buatSeed(),
        mode: "contoh",
        siap: false,
        setSiap: (v) => set({ siap: v }),
        terapkanAkun: (m) => {
          const seed = buatSeed();
          const kosong: Partial<Data> = {};
          for (const k of Object.keys(seed) as (keyof Data)[]) {
            if (k === "poin" || k === "seq") continue;
            (kosong as Record<string, unknown>)[k] = (m.data[k] as unknown[] | undefined) ?? [];
          }
          const poin: Record<string, number> = {};
          for (const x of (m.data.poin ?? []) as { id: string; nilai: number }[]) poin[x.id] = x.nilai;
          const persona = m.persona.some((p) => p.id === m.me.id) ? m.persona : [m.me, ...m.persona];
          set({ ...(kosong as Data), poin, seq: 0, usaha: m.usaha, persona, personaId: m.me.id, mode: "akun", siap: true });
        },
        masukContoh: (pid) => {
          const awal = s().mode === "akun" ? buatSeed() : {};
          const p = (s().mode === "akun" ? buatSeed().persona : s().persona).find((x) => x.id === pid);
          if (!p) return;
          set({ ...awal, mode: "contoh", siap: true, personaId: pid, toast: `Selamat datang, ${p.nama}` });
        },
        personaId: null,
        offline: false,
        toast: null,
        setToast: (t) => set({ toast: t }),
        setPersona: (pid) => set({ personaId: pid }),
        masuk: async (email, sandi) => {
          const e = email.trim().toLowerCase();
          const p = s().persona.find((x) => x.email.toLowerCase() === e);
          if (!p || !(await cocokSandi(sandi, p.sandi))) return { ok: false, pesan: "Email atau kata sandi salah." };
          if (p.aktif === false) return { ok: false, pesan: "Akun ini dinonaktifkan oleh admin usaha." };
          set({ personaId: p.id, toast: `Selamat datang, ${p.nama}` });
          return { ok: true, persona: p };
        },
        gantiSandiSaya: async (lama, baru) => {
          const p = me();
          if (!p) return { ok: false, pesan: "Silakan masuk dulu." };
          if (!(await cocokSandi(lama, p.sandi))) return { ok: false, pesan: p.gantiSandi ? "Kata sandi sementara salah." : "Kata sandi lama salah." };
          const hash = await hashSandi(baru);
          set((st) => ({ persona: st.persona.map((x) => (x.id === p.id ? { ...x, sandi: hash, gantiSandi: false } : x)) }));
          return { ok: true };
        },
        pulihkan: (d) => {
          const seed = buatSeed();
          const baru: Partial<Data> = {};
          for (const k of Object.keys(seed) as (keyof Data)[]) {
            const nilai = d[k];
            if (k === "poin") baru.poin = nilai && typeof nilai === "object" && !Array.isArray(nilai) ? (nilai as Record<string, number>) : {};
            else if (k === "seq") baru.seq = typeof nilai === "number" ? nilai : 0;
            else (baru as Record<string, unknown>)[k] = Array.isArray(nilai) ? nilai : [];
          }
          set({ ...(baru as Data), mode: "contoh", siap: true, personaId: null, offline: false, toast: "Data dipulihkan dari cadangan. Silakan masuk lagi" });
        },
        keluar: () => {
          if (s().mode === "akun") {
            api("/api/auth/keluar", { isi: {} }).catch(() => {});
            set({ ...buatSeed(), mode: "contoh", siap: true, personaId: null, offline: false, toast: "Anda sudah keluar" });
            return;
          }
          set({ personaId: null, toast: "Anda sudah keluar" });
        },
        pindahUsaha: (uid) => {
          const p = me();
          const asal = s().usaha.find((u) => u.id === p?.usahaId);
          const tujuan = s().usaha.find((u) => u.id === uid);
          if (!p || p.lapis !== "pemilik" || !asal || !tujuan || asal.grup !== tujuan.grup) return;
          set((st) => ({ persona: st.persona.map((x) => (x.id === p.id ? { ...x, usahaId: uid } : x)), toast: `Ruang kerja: ${tujuan.nama}` }));
        },
        daftar: (d) => {
          const e = d.email.trim().toLowerCase();
          if (s().persona.some((x) => x.email.toLowerCase() === e)) return { ok: false, pesan: "Email ini sudah dipakai akun lain." };
          const pid = id("p");
          let usahaId: string | undefined;
          if (d.jenis !== "pembeli") {
            usahaId = id("u");
            const u: Usaha = {
              id: usahaId, nama: d.namaUsaha!.trim(), jenis: d.jenis, kota: d.kota!.trim(), alamat: d.alamat!.trim(),
              lat: -7.0 + Math.random() * 0.6, lng: 110.2 + Math.random() * 0.6, grup: `g-${pid}`, rekamJejak: 0,
              halal: d.jenis === "rph" ? !!d.halal : undefined, jenisTempat: d.jenis === "penjual" ? d.jenisTempat : undefined,
            };
            set((st) => ({ usaha: [...st.usaha, u] }));
          }
          const p: Persona = {
            id: pid, nama: d.nama.trim(), peran: d.jenis === "pembeli" ? "Pembeli" : "Pemilik", lapis: d.jenis === "pembeli" ? "pembeli" : "pemilik",
            usahaId, avatar: d.jenis === "pembeli" ? "🙋🏽" : d.jenis === "rph" ? "👨🏽‍💼" : d.jenis === "penjual" ? "🧑🏽‍🍳" : "🧑🏽‍🌾",
            email: e, sandi: d.sandi, telepon: d.telepon?.trim(), aktif: true, dibuat: Date.now(),
          };
          set((st) => ({ persona: [...st.persona, p] }));
          return { ok: true, email: e };
        },
        tambahAnggota: async (d) => {
          const p = me();
          if (s().mode === "akun") {
            try {
              const r = await api<{ persona: Persona; sandi: string }>("/api/tim/anggota", { isi: d });
              set((st) => ({ persona: [...st.persona, r.persona] }));
              toast(`${r.persona.nama} ditambahkan sebagai ${d.peran}`);
              return { ok: true, sandi: r.sandi };
            } catch (e) {
              return { ok: false, pesan: (e as Error).message };
            }
          }
          if (!p?.usahaId) return { ok: false, pesan: "Hanya akun usaha yang bisa menambah anggota." };
          const e = d.email.trim().toLowerCase();
          if (s().persona.some((x) => x.email.toLowerCase() === e)) return { ok: false, pesan: "Email ini sudah dipakai akun lain." };
          const sandi = sandiSementara();
          const baru: Persona = {
            id: id("p"), nama: d.nama.trim(), peran: d.peran, lapis: d.lapis, usahaId: p.usahaId,
            avatar: d.lapis === "pekerja" ? "👷🏽" : d.lapis === "pengelola" ? "🧑🏽‍💼" : "👤", email: e, sandi: await hashSandi(sandi), gantiSandi: true,
            telepon: d.telepon?.trim(), aktif: true, dibuat: Date.now(),
          };
          set((st) => ({ persona: [...st.persona, baru] }));
          toast(`${baru.nama} ditambahkan sebagai ${d.peran}`);
          return { ok: true, sandi };
        },
        ubahAnggota: (pid, patch) => {
          const lama = s().persona.find((x) => x.id === pid);
          set((st) => ({ persona: st.persona.map((x) => (x.id === pid ? { ...x, ...patch } : x)) }));
          if (s().mode !== "akun") return toast("Data anggota diperbarui");
          api("/api/tim/anggota", { metode: "PATCH", isi: { id: pid, ...patch } })
            .then(() => toast("Data anggota diperbarui"))
            .catch((e: Error) => {
              if (lama) set((st) => ({ persona: st.persona.map((x) => (x.id === pid ? lama : x)) }));
              toast(e.message);
            });
        },
        aturUlangSandi: async (pid) => {
          if (s().mode !== "akun") {
            const sandi = sandiSementara();
            const hash = await hashSandi(sandi);
            set((st) => ({ persona: st.persona.map((x) => (x.id === pid ? { ...x, sandi: hash, gantiSandi: true } : x)) }));
            return { ok: true, sandi };
          }
          try {
            const r = await api<{ sandi: string }>("/api/tim/anggota", { metode: "PATCH", isi: { id: pid, resetSandi: true } });
            return { ok: true, sandi: r.sandi };
          } catch (e) {
            return { ok: false, pesan: (e as Error).message };
          }
        },
        buatUndangan: async (d) => {
          const p = me();
          const jenis = s().usaha.find((u) => u.id === p?.usahaId)?.jenis;
          if (!p?.usahaId || !bolehKelolaAnggota(p, jenis, d.lapis)) return { ok: false, pesan: "Peran Anda tidak bisa mengundang peran ini." };
          const t = bacaTujuan(d.tujuan);
          if (!t) return { ok: false, pesan: "Isi email atau nomor HP yang benar." };
          if (s().mode === "akun") {
            try {
              const r = await api<{ undangan: Undangan }>("/api/tim/undangan", { isi: { peran: d.peran, lapis: d.lapis, tujuan: t.nilai } });
              set((st) => ({ undangan: [r.undangan, ...st.undangan.filter((x) => x.id !== r.undangan.id)] }));
              return { ok: true, undangan: r.undangan };
            } catch (e) {
              return { ok: false, pesan: (e as Error).message };
            }
          }
          const sudah = s().persona.some((x) => x.usahaId === p.usahaId && (t.jenis === "email" ? x.email.toLowerCase() === t.nilai : !!x.telepon && normalHp(x.telepon) === t.nilai));
          if (sudah) return { ok: false, pesan: "Orang ini sudah menjadi anggota usaha Anda." };
          // Undangan lama yang masih aktif ke orang yang sama dibatalkan agar hanya satu link yang berlaku.
          const now = Date.now();
          let kode = kodeAcak(10);
          while (s().undangan.some((x) => x.kode === kode)) kode = kodeAcak(10);
          const u: Undangan = {
            id: id("UD"), kode, usahaId: p.usahaId, peran: d.peran, lapis: d.lapis, tujuan: t.nilai, jenisTujuan: t.jenis,
            dibuatOleh: p.id, dibuat: now, kedaluwarsa: now + MASA_UNDANGAN,
          };
          set((st) => ({
            undangan: [u, ...st.undangan.map((x) => (x.usahaId === u.usahaId && x.tujuan === u.tujuan && statusUndangan(x, now) === "aktif" ? { ...x, dibatalkan: now } : x))],
          }));
          return { ok: true, undangan: u };
        },
        batalUndangan: async (uid) => {
          const p = me();
          const u = s().undangan.find((x) => x.id === uid);
          const jenis = s().usaha.find((x) => x.id === p?.usahaId)?.jenis;
          if (!u || u.usahaId !== p?.usahaId || !bolehKelolaAnggota(p, jenis, u.lapis)) {
            toast("Peran Anda tidak punya izin untuk ini");
            return;
          }
          if (s().mode === "akun") {
            try {
              await api("/api/tim/undangan", { metode: "DELETE", isi: { id: uid } });
            } catch (e) {
              toast((e as Error).message);
              return;
            }
          }
          set((st) => ({ undangan: st.undangan.map((x) => (x.id === uid ? { ...x, dibatalkan: Date.now() } : x)) }));
          toast("Undangan dibatalkan. Link dan QR-nya tidak berlaku lagi");
        },
        muatUndangan: async () => {
          if (s().mode !== "akun") return;
          try {
            const r = await api<{ undangan: Undangan[] }>("/api/tim/undangan");
            set({ undangan: r.undangan });
          } catch {
            /* daftar undangan tetap seperti sebelumnya */
          }
        },
        lihatUndangan: async (kode) => {
          if (PAKAI_SERVER && s().mode === "akun") return { ok: false, pesan: "Keluar dulu dari akun Anda untuk menerima undangan ini." };
          if (PAKAI_SERVER) {
            try {
              const r = await api<{ info: InfoUndangan }>(`/api/undangan/${encodeURIComponent(kode)}`);
              return { ok: true, info: r.info };
            } catch (e) {
              return { ok: false, pesan: (e as Error).message };
            }
          }
          const u = s().undangan.find((x) => x.kode === kode.toUpperCase());
          if (!u) return { ok: false, pesan: "Undangan tidak ditemukan. Periksa lagi link atau QR-nya." };
          const st = statusUndangan(u);
          if (st !== "aktif") return { ok: false, pesan: PESAN_STATUS[st] };
          const usaha = s().usaha.find((x) => x.id === u.usahaId);
          if (!usaha) return { ok: false, pesan: "Usaha pengundang tidak ditemukan." };
          return {
            ok: true,
            info: {
              usahaNama: usaha.nama, jenis: usaha.jenis, peran: u.peran, pengundang: s().persona.find((x) => x.id === u.dibuatOleh)?.nama ?? "Pengurus usaha",
              jenisTujuan: u.jenisTujuan, tujuanSamar: samarkan(u.jenisTujuan, u.tujuan), kedaluwarsa: u.kedaluwarsa,
            },
          };
        },
        terimaUndangan: async (kode, d) => {
          const email = d.email.trim().toLowerCase();
          if (PAKAI_SERVER) {
            try {
              const r = await api<{ persona: Persona; jenis?: string }>(`/api/undangan/${encodeURIComponent(kode)}`, { isi: { ...d, email } });
              return { ok: true, persona: r.persona, jenis: r.jenis };
            } catch (e) {
              return { ok: false, pesan: (e as Error).message };
            }
          }
          const u = s().undangan.find((x) => x.kode === kode.toUpperCase());
          if (!u) return { ok: false, pesan: "Undangan tidak ditemukan." };
          const st = statusUndangan(u);
          if (st !== "aktif") return { ok: false, pesan: PESAN_STATUS[st] };
          if (!cocokTujuan(u, email, d.telepon)) return { ok: false, pesan: u.jenisTujuan === "email" ? "Pakai email yang sama dengan yang diundang." : "Pakai nomor HP yang sama dengan yang diundang." };
          if (s().persona.some((x) => x.email.toLowerCase() === email)) return { ok: false, pesan: "Email ini sudah dipakai akun lain. Masuk dengan akun itu, atau pakai email lain." };
          const baru: Persona = {
            id: id("p"), nama: d.nama.trim(), peran: u.peran, lapis: u.lapis, usahaId: u.usahaId,
            avatar: u.lapis === "pekerja" ? "👷🏽" : u.lapis === "pengelola" ? "🧑🏽‍💼" : u.lapis === "dokter" ? "🧑🏽‍⚕️" : "👤", email, sandi: await hashSandi(d.sandi),
            tugas: u.peran.startsWith("Karyawan ") ? u.peran.slice(9) : undefined,
            telepon: d.telepon.trim() || undefined, aktif: true, dibuat: Date.now(),
          };
          const now = Date.now();
          set((st) => ({
            persona: [...st.persona, baru],
            undangan: st.undangan.map((x) => (x.id === u.id ? { ...x, dipakai: now, dipakaiOleh: baru.id } : x)),
            personaId: baru.id,
            toast: `Selamat datang, ${baru.nama}`,
          }));
          notif(u.dibuatOleh, `${baru.nama} menerima undangan sebagai ${u.peran}`, "/akun/tim");
          return { ok: true, persona: baru, jenis: s().usaha.find((x) => x.id === u.usahaId)?.jenis };
        },
        reset: () => set({ ...buatSeed(), mode: "contoh", siap: true, personaId: null, offline: false, toast: "Data dikembalikan ke awal" }),
        setOffline: (v) => {
          set({ offline: v });
          if (!v) get().sinkron();
        },
        sinkron: () => {
          const antre = s().catatan.filter((c) => c.status === "antre_offline");
          if (!antre.length) return;
          set((st) => ({
            catatan: st.catatan.map((c) => {
              if (c.status !== "antre_offline") return c;
              const p = st.persona.find((x) => x.id === c.pencatatId);
              return { ...c, diterimaServer: Date.now(), status: p?.lapis === "pekerja" ? "menunggu" : "disetujui" };
            }),
          }));
          toast(`${antre.length} catatan offline terkirim ke server`);
        },

        tambahTernak: (t) => {
          const u = me()!.usahaId!;
          let tid = `TQ-${kodeAcak(6)}`;
          while (s().ternak.some((x) => x.id === tid)) tid = `TQ-${kodeAcak(6)}`;
          const usaha = s().usaha.find((x) => x.id === u)!;
          const baru: Ternak = {
            ...t, id: tid, lahir: Date.now() - 365 * HARI, pemegangId: u, pemilikId: u, pemilikNama: usaha.nama,
            status: "aktif", tanggalTimbang: Date.now(), warna: "#a8a29e", dibuat: Date.now(),
            // Dokumen: pekerja lapangan boleh mendaftarkan ternak, hasilnya menunggu persetujuan.
            ...(tingkat(me(), usaha.jenis, "livestock.register") === "ajukan" ? { menungguSetuju: true } : {}),
          };
          set((st) => ({ ternak: [baru, ...st.ternak] }));
          get().catat([tid], "masuk", `Ternak didaftarkan, QR ${tid} dibuat`, undefined);
          return tid;
        },

        catat: (ids, jenis, ringkas, nilai, pelaksanaId) => {
          const p = me();
          if (!p) return 0;
          const now = Date.now();
          const anggotaSetara = s().persona.filter((x) => x.usahaId === p.usahaId && x.id !== p.id && (x.lapis === "pemilik" || x.lapis === "pengelola"));
          const baru: Catatan[] = ids.map((tid, i) => {
            const cid = id("C");
            const tr = s().ternak.find((x) => x.id === tid);
            const dibuang = jenis === "perah" && !!tr?.masaHentiSampai && tr.masaHentiSampai > now;
            const status: Catatan["status"] = s().offline
              ? "antre_offline"
              : p.lapis === "pekerja"
                ? "menunggu"
                : anggotaSetara.length
                  ? "disetujui"
                  : "disetujui_sendiri";
            return {
              id: cid, ternakId: tid, usahaId: p.usahaId!, jenis, ringkas: dibuang ? `${ringkas} (dibuang, masa henti obat)` : ringkas, nilai: dibuang ? 0 : nilai, pelaksanaId: pelaksanaId ?? p.id,
              pencatatId: p.id, waktu: now + i, diterimaServer: s().offline ? undefined : now + 1500,
              perangkat: PERANGKAT[p.id] ?? "Browser", status, disetujuiOleh: status === "disetujui" ? p.id : undefined,
              hash: sidik(`${cid}|${tid}|${jenis}|${ringkas}`),
            };
          });
          set((st) => ({ catatan: [...baru, ...st.catatan] }));
          for (const tid of ids) {
            if (jenis === "timbang" && nilai) ubahTernak(tid, { bobot: nilai, tanggalTimbang: now });
            if (jenis === "obat" && nilai) ubahTernak(tid, { masaHentiSampai: now + nilai * HARI });
            const t = s().ternak.find((x) => x.id === tid);
            if (t?.status === "titipan" && ["timbang", "kesehatan", "obat"].includes(jenis))
              notif(t.pemilikId, `${t.nama}: ${ringkas}`, `/q/${t.id}`);
          }
          if (p.lapis === "pekerja" && !s().offline) notif(p.usahaId!, `${ids.length} catatan baru dari ${p.nama} menunggu persetujuan`, "/peternakan/catatan");
          return baru.length;
        },

        setujui: (ids) => {
          const p = me();
          // Dokumen: tidak boleh menyetujui catatan yang ia kerjakan sendiri bila ada orang lain dengan peran setara atau lebih tinggi.
          const adaLain = s().persona.some((x) => x.id !== p?.id && x.usahaId === p?.usahaId && x.aktif !== false && (x.lapis === "pemilik" || x.lapis === "pengelola"));
          const boleh = (c: Catatan) => ids.includes(c.id) && c.status === "menunggu" && !(adaLain && (c.pelaksanaId === p?.id || c.pencatatId === p?.id));
          const disetujui = s().catatan.filter(boleh);
          const masuk = new Set(disetujui.filter((c) => c.jenis === "masuk").map((c) => c.ternakId));
          set((st) => ({
            catatan: st.catatan.map((c) => (boleh(c) ? { ...c, status: "disetujui", disetujuiOleh: p?.id } : c)),
            ternak: masuk.size ? st.ternak.map((t) => (masuk.has(t.id) && t.menungguSetuju ? { ...t, menungguSetuju: false } : t)) : st.ternak,
          }));
          const lewat = ids.length - disetujui.length;
          toast(`${disetujui.length} catatan disetujui${lewat ? `. ${lewat} catatan Anda sendiri perlu disetujui orang lain` : ""}`);
        },

        tandaiSiapJual: (tid, o) => {
          const t = s().ternak.find((x) => x.id === tid)!;
          if (t.menungguSetuju) return "Pendaftaran ternak ini belum disetujui";
          if (t.masaHentiSampai && t.masaHentiSampai > Date.now()) return "Ternak masih dalam masa henti obat";
          if (t.karantina) return "Ternak sedang dikarantina";
          if (t.hilang) return "Ternak sedang dilaporkan hilang";
          if (o.bolehTitip && Date.now() - t.dibuat < 14 * HARI) return "Titip baru boleh setelah ternak punya catatan minimal 14 hari";
          ubahTernak(tid, { status: "siap_jual", harga: o.harga, bolehTitip: o.bolehTitip, tarifRawat: o.tarifRawat, gratisRawat: o.gratisRawat });
          get().catat([tid], "keluar", `Ditandai siap jual`, undefined);
          return null;
        },
        batalJual: (tid) => {
          ubahTernak(tid, { status: "aktif" });
          set((st) => ({ tawaran: st.tawaran.map((w) => (w.ternakId === tid && w.status === "terbuka" ? { ...w, status: "ditolak" } : w)) }));
        },

        ajukanTawaran: (tid, harga, titipHari) => {
          const p = me()!;
          const t = s().ternak.find((x) => x.id === tid)!;
          set((st) => ({
            tawaran: [
              { id: id("T"), ternakId: tid, pembeliId: p.id, pembeliUsahaId: p.usahaId, pembeliNama: p.usahaId ? s().usaha.find((u) => u.id === p.usahaId)?.nama ?? p.nama : p.nama, harga, titipHari, status: "terbuka", waktu: Date.now() },
              ...st.tawaran.map((w) => (w.ternakId === tid && w.pembeliId === p.id && w.status === "terbuka" ? { ...w, status: "ditarik" as const } : w)),
            ],
          }));
          const nama = p.usahaId ? s().usaha.find((u) => u.id === p.usahaId)!.nama : p.nama;
          notif(t.pemegangId, `${nama} menawar ${t.nama} Rp${harga.toLocaleString("id-ID")}${titipHari ? ` dengan titip ${titipHari} hari` : ""}`, "/peternakan/penjualan");
          toast("Tawaran terkirim ke penjual");
        },
        tarikTawaran: (wid) => set((st) => ({ tawaran: st.tawaran.map((w) => (w.id === wid ? { ...w, status: "ditarik" } : w)) })),

        jawabTawaran: (wid, terima) => {
          const w = s().tawaran.find((x) => x.id === wid)!;
          const t = s().ternak.find((x) => x.id === w.ternakId)!;
          if (!terima) {
            set((st) => ({ tawaran: st.tawaran.map((x) => (x.id === wid ? { ...x, status: "ditolak" } : x)) }));
            notif(w.pembeliId, `Tawaran Anda untuk ${t.nama} ditolak penjual`, `/pasar/${t.id}`);
            return null;
          }
          set((st) => ({
            tawaran: st.tawaran.map((x) =>
              x.id === wid ? { ...x, status: "diterima" } : x.ternakId === w.ternakId && x.status === "terbuka" ? { ...x, status: "ditolak" } : x,
            ),
          }));
          for (const x of s().tawaran.filter((x) => x.ternakId === w.ternakId && x.id !== wid && x.status === "ditolak"))
            notif(x.pembeliId, `Tawaran untuk ${t.nama} otomatis ditolak karena ternak sudah terjual`);
          return buatPesanan(t, w.pembeliId, w.harga, w.titipHari, `Tawaran Rp${w.harga.toLocaleString("id-ID")} diterima penjual`);
        },

        beliLangsung: (tid, titipHari) => {
          const t = s().ternak.find((x) => x.id === tid)!;
          return buatPesanan(t, me()!.id, t.harga!, titipHari, "Pembeli memilih beli dengan harga pasang");
        },

        setujuiPesanan: (pid, bank) => {
          ubahPesanan(pid, { status: "menunggu_bayar", va: nomorVA(), bank, batasBayar: Date.now() + HARI }, `Pembeli menyetujui S&K TernaQin dan memilih VA ${bank}`);
        },

        bayar: (pid) => {
          const p = s().pesanan.find((x) => x.id === pid)!;
          const t = s().ternak.find((x) => x.id === p.ternakId)!;
          if (p.titipHari) {
            const dilepas = Math.round(p.harga * 0.9) - p.biayaLayanan;
            const ditahan = Math.round(p.harga * 0.1) + p.biayaRawat;
            ubahPesanan(pid, { status: "titip_berjalan", danaDilepas: dilepas, danaDitahan: ditahan, tanggalAmbil: Date.now() + p.titipHari * HARI },
              `Dibayar lewat VA ${p.bank} (PIN dikonfirmasi). ${"90% harga dilepas ke penjual"}, dana jaminan ditahan`);
            ubahTernak(t.id, { status: "titipan", pemilikId: p.pembeliUsahaId ?? p.pembeliPersonaId, pemilikNama: p.pembeliNama });
            notif(p.penjualId, `${p.pembeliNama} membayar ${t.nama}. Titip ${p.titipHari} hari dimulai`, `/pesanan/${pid}`);
          } else {
            ubahPesanan(pid, { status: "dibayar", danaDitahan: p.total }, `Dibayar lewat VA ${p.bank} (PIN dikonfirmasi). Dana ditahan di DOKU`);
            notif(p.penjualId, `${p.pembeliNama} sudah membayar ${t.nama}. Silakan kirim ternak`, `/pesanan/${pid}`);
          }
          toast("Pembayaran berhasil (simulasi DOKU)");
        },

        batalkanPesanan: (pid, alasan) => {
          const p = s().pesanan.find((x) => x.id === pid)!;
          ubahPesanan(pid, { status: "batal", danaDitahan: 0 }, alasan);
          ubahTernak(p.ternakId, { status: "siap_jual" });
          notif(p.penjualId, `Pesanan ${pid} batal: ${alasan}`);
        },

        kirimTernak: (pid) => {
          const p = s().pesanan.find((x) => x.id === pid)!;
          const pembeli = s().usaha.find((u) => u.id === p.pembeliUsahaId);
          ubahPesanan(pid, { status: "dikirim" }, `Penjual mengirim ternak ke ${p.pembeliNama}`);
          ubahTernak(p.ternakId, { status: "dikirim", tujuanRphId: pembeli?.jenis === "rph" ? pembeli.id : undefined });
          notif(p.pembeliUsahaId ?? p.pembeliPersonaId, `Ternak sedang dikirim. Pindai QR saat tiba di gerbang`, pembeli?.jenis === "rph" ? "/rph" : `/pesanan/${pid}`);
        },

        terimaDiGerbang: (pid) => {
          const p = s().pesanan.find((x) => x.id === pid)!;
          const bersih = p.total - p.biayaLayanan;
          ubahPesanan(pid, { status: "selesai", danaDitahan: 0, danaDilepas: bersih }, `QR dipindai di gerbang. Dana ${"Rp" + bersih.toLocaleString("id-ID")} dilepas ke penjual (setelah biaya layanan)`);
          const u = s().usaha.find((x) => x.id === p.pembeliUsahaId);
          ubahTernak(p.ternakId, u ? { status: "aktif", pemegangId: u.id, pemilikId: u.id, pemilikNama: u.nama } : { status: "di_luar", pemegangId: "luar", pemilikId: p.pembeliPersonaId, pemilikNama: p.pembeliNama });
          notif(p.penjualId, `Dana penjualan ${pid} dilepas ke rekening Anda`, `/pesanan/${pid}`);
        },

        akhiriTitip: (pid, pilihan) => {
          const p = s().pesanan.find((x) => x.id === pid)!;
          const t = s().ternak.find((x) => x.id === p.ternakId)!;
          const mulai = p.log.find((l) => l.teks.startsWith("Dibayar"))?.waktu ?? p.dibuat;
          let kosong = 0;
          for (let d = mulai; d < Date.now() - HARI; d += HARI) {
            const ada = s().catatan.some((c) => c.ternakId === t.id && c.jenis === "pakan" && Math.abs(c.waktu - d) < HARI);
            if (!ada) kosong++;
          }
          const kembali = Math.round((p.danaDitahan / 30) * kosong);
          const lepas = p.danaDitahan - kembali;
          ubahPesanan(pid, { status: "selesai", danaDitahan: 0, danaDilepas: p.danaDilepas + lepas },
            `Titip selesai (${pilihan === "ambil" ? "diambil lewat gerbang" : "dikirim ke RPH dengan jasa potong"}). ${kosong ? `${kosong} hari tanpa catatan wajib: Rp${kembali.toLocaleString("id-ID")} dikembalikan ke pemilik. ` : "Semua kegiatan wajib tercatat. "}Dana jaminan Rp${lepas.toLocaleString("id-ID")} dilepas ke Peternakan`);
          if (pilihan === "ambil") ubahTernak(t.id, { status: "di_luar", pemegangId: "luar" });
          const rphTitip = s().usaha.find((u) => u.jenis === "rph")?.id;
          if (pilihan !== "ambil") ubahTernak(t.id, { status: "dikirim", tujuanRphId: rphTitip, jasaPotong: true });
          if (pilihan === "jasa_potong" && rphTitip) notif(rphTitip, `${t.nama} (${t.id}) dikirim untuk jasa potong`, "/rph");
          toast("Titip selesai");
        },

        bukaSengketa: (pid, alasan) => {
          set((st) => ({ sengketa: [{ id: id("D"), pesananId: pid, pembukaId: me()!.id, alasan, status: "terbuka", waktu: Date.now() }, ...st.sengketa] }));
          const p = s().pesanan.find((x) => x.id === pid)!;
          ubahPesanan(pid, { status: "sengketa" }, `Sengketa dibuka: ${alasan}. Dana tetap ditahan sampai putusan`);
          notif(p.penjualId, `Pembeli membuka sengketa untuk pesanan ${pid}`, `/pesanan/${pid}`);
          notif("tim", `Sengketa baru untuk pesanan ${pid}`, "/tim");
        },
        putusSengketa: (did, putusan) => {
          const d = s().sengketa.find((x) => x.id === did)!;
          const p = s().pesanan.find((x) => x.id === d.pesananId)!;
          const teks = putusan === "pembeli" ? "Dana ditahan dikembalikan ke pembeli" : "Dana ditahan dilepas ke penjual";
          set((st) => ({ sengketa: st.sengketa.map((x) => (x.id === did ? { ...x, status: "diputus", putusan: teks, petugas: "Sinta (Tim TernaQin)" } : x)) }));
          ubahPesanan(p.id, { status: "selesai", danaDitahan: 0, danaDilepas: putusan === "penjual" ? p.danaDilepas + p.danaDitahan : p.danaDilepas }, `Putusan Tim TernaQin (Sinta): ${teks}`);
          notif(p.penjualId, `Sengketa ${p.id} diputus: ${teks}`);
          notif(p.pembeliPersonaId, `Sengketa ${p.id} diputus: ${teks}`);
        },

        kirimJasaPotong: (tid, rphId) => {
          const t = s().ternak.find((x) => x.id === tid)!;
          if (t.betinaProduktif) {
            toast("Betina produktif tidak bisa dikirim ke Rumah Potong tanpa surat dokter hewan");
            return;
          }
          if (t.masaHentiSampai && t.masaHentiSampai > Date.now()) {
            toast("Masa henti obat belum lewat");
            return;
          }
          ubahTernak(tid, { status: "dikirim", tujuanRphId: rphId, jasaPotong: true });
          get().catat([tid], "keluar", "Dikirim untuk jasa potong ke RPH Sentosa Semarang");
          notif(rphId, `${t.nama} (${tid}) dikirim untuk jasa potong`, "/rph");
          toast("Ternak dikirim untuk jasa potong");
        },

        mulaiGerbang: (tid) => {
          const t = s().ternak.find((x) => x.id === tid)!;
          const ada = s().proses.find((p) => p.ternakId === tid);
          if (ada) return ada;
          const cek = {
            "Memang sedang dikirim ke RPH ini": t.status === "dikirim" && t.tujuanRphId === me()?.usahaId,
            "Masa henti obat sudah lewat": !t.masaHentiSampai || t.masaHentiSampai < Date.now(),
            "Tidak sedang dikarantina": !t.karantina,
            "Tidak dilaporkan hilang": !t.hilang,
            "Bukan betina produktif (atau ada surat dokter hewan)": !t.betinaProduktif,
          };
          const ok = Object.values(cek).every(Boolean);
          const pr: ProsesRph = { ternakId: tid, rphId: me()!.usahaId!, tahap: ok ? "timbang" : "ditolak", cekGerbang: cek, mulai: Date.now() };
          set((st) => ({ proses: [pr, ...st.proses] }));
          return pr;
        },

        timbangRph: (tid, berat) => {
          const t = s().ternak.find((x) => x.id === tid)!;
          const selisih = ((berat - t.bobot) / t.bobot) * 100;
          const tua = Date.now() - t.tanggalTimbang > 7 * HARI;
          const ditahan = !tua && Math.abs(selisih) > 5;
          ubahProses(tid, { beratTerima: berat, selisihPersen: Math.round(selisih * 10) / 10, ditahanSelisih: ditahan, tahap: ditahan ? "timbang" : "periksa" });
          if (ditahan) {
            set((st) => ({
              peringatan: [{ id: id("W"), judul: "Selisih berat di gerbang", isi: `${t.nama} (${t.id}) ditimbang ${berat} kg di RPH, sedangkan timbang terakhir di Peternakan ${t.bobot} kg (${selisih.toFixed(1)}%).`, usahaIds: [me()!.usahaId!, t.pemilikId], status: "terbuka", waktu: Date.now() }, ...st.peringatan],
            }));
            notif(t.pemilikId, `${t.nama} ditahan di gerbang RPH karena selisih berat ${selisih.toFixed(1)}%`);
          } else selesaiGerbang(tid);
        },
        lanjutSelisih: (tid) => {
          ubahProses(tid, { ditahanSelisih: false, tahap: "periksa" });
          set((st) => ({ ternak: st.ternak.map((t) => (t.id === tid ? { ...t } : t)) }));
          selesaiGerbang(tid, true);
        },

        periksa: (tid, hasil, cat) => {
          if (hasil === "tolak") {
            ubahProses(tid, { hasilPeriksa: hasil, catatanPeriksa: cat, tahap: "ditolak" });
            ubahTernak(tid, { status: "ditolak_rph" });
          } else ubahProses(tid, { hasilPeriksa: hasil, catatanPeriksa: cat, tahap: hasil === "lolos" ? "potong" : "periksa" });
        },

        potong: (tid, beratKarkas, kelayakan, keterangan) => {
          const t = s().ternak.find((x) => x.id === tid)!;
          const pr = s().proses.find((x) => x.ternakId === tid)!;
          const hk = Math.round((beratKarkas / (pr.beratTerima ?? t.bobot)) * 1000) / 10;
          const [a, b] = kisaran(t.jenis, t.ras);
          const luar = hk < a || hk > b;
          ubahProses(tid, { waktuSembelih: Date.now(), juruSembelihId: me()?.id, beratKarkas, hasilKarkas: hk, diLuarKisaran: luar, keteranganKarkas: keterangan, kelayakan, tahap: kelayakan === "buang" ? "ditolak" : "label" });
          ubahTernak(tid, { status: "dipotong" });
          if (luar)
            set((st) => ({ peringatan: [{ id: id("W"), judul: "Hasil karkas di luar kisaran", isi: `${t.nama} (${t.id}, ${t.jenis} ${t.ras}) menghasilkan karkas ${hk}%, di luar kisaran wajar ${a}–${b}%. Keterangan RPH: ${keterangan || "-"}`, usahaIds: [pr.rphId, t.pemilikId], status: "terbuka", waktu: Date.now() }, ...st.peringatan] }));
        },

        terbitkanLabel: (tid, bagian) => {
          const n = s().label.length + 1;
          const lid = `LI-${String(n).padStart(4, "0")}`;
          const t = s().ternak.find((x) => x.id === tid)!;
          const pr = s().proses.find((x) => x.ternakId === tid)!;
          const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
          const bersih = s().kebersihan.some((k) => k.tanggal >= hariIni.getTime());
          const tanda = !t.id.startsWith("TQ-") ? "Asal tidak tercatat di TernaQin" : pr.selisihPersen !== undefined && Math.abs(pr.selisihPersen) > 5 ? "Asal tidak terverifikasi" : undefined;
          const total = Math.round(bagian.reduce((a, b) => a + b.berat, 0) * 10) / 10;
          set((st) => ({
            label: [{ id: lid, ternakId: tid, rphId: pr.rphId, terbit: Date.now(), bagian, total, tanda, kebersihanOk: bersih, hash: sidik(`${lid}|${tid}|${pr.rphId}|${total}`), status: "aktif", juruSembelih: "Pak Hasan (juru sembelih halal)" }, ...st.label],
          }));
          ubahProses(tid, { labelId: lid, tahap: "selesai" });
          if (t.jasaPotong) {
            const pemilik = t.pemilikId;
            notif(pemilik, `Label induk ${lid} untuk ${t.nama} terbit. Hasil potong disalurkan kembali kepada Anda`, `/q/${lid}`);
          }
          return lid;
        },

        catatKebersihan: (suhu) => {
          set((st) => ({ kebersihan: [{ id: id("KB"), rphId: me()!.usahaId!, tanggal: Date.now(), suhu, oleh: me()!.id }, ...st.kebersihan] }));
          toast("Daftar kebersihan giliran ini tercatat");
        },

        salurkan: (lid, x) => {
          const l = s().label.find((y) => y.id === lid)!;
          const bag = l.bagian.find((b) => b.nama === x.bagian);
          if (!bag) return "Bagian tidak ada di label ini";
          const sudah = s().penyaluran.filter((p) => p.labelId === lid && p.bagian === x.bagian && p.status !== "dibatalkan" && p.dariUsahaId === l.rphId).reduce((a, b) => a + b.berat, 0);
          if (sudah + x.berat > bag.berat + 0.001) return `Melebihi berat tercatat. Sisa ${x.bagian}: ${(bag.berat - sudah).toLocaleString("id-ID")} kg`;
          const sid = id("S");
          set((st) => ({
            penyaluran: [{ id: sid, labelId: lid, dariUsahaId: me()?.usahaId ?? l.rphId, penerimaUsahaId: x.penerimaUsahaId, penerimaNama: x.penerimaNama, jenisTempat: x.jenisTempat, lokasi: x.lokasi, bagian: x.bagian, berat: x.berat, caraSimpan: x.caraSimpan, batasSimpan: Date.now() + x.batasHari * HARI, status: x.penerimaUsahaId ? "dikirim" : "belum_dikonfirmasi", waktu: Date.now() }, ...st.penyaluran],
          }));
          if (x.penerimaUsahaId) notif(x.penerimaUsahaId, `${x.bagian} ${x.berat} kg dari label ${lid} sedang dikirim`, "/penjual");
          return null;
        },
        batalPenyaluran: (sid) => set((st) => ({ penyaluran: st.penyaluran.map((p) => (p.id === sid ? { ...p, status: "dibatalkan" } : p)) })),

        terimaPenyaluran: (sid, berat, suhu) => {
          const p = s().penyaluran.find((x) => x.id === sid)!;
          set((st) => ({ penyaluran: st.penyaluran.map((x) => (x.id === sid ? { ...x, status: "diterima", beratDiterima: berat, suhu } : x)) }));
          if (berat < p.berat * 0.98) notif(p.dariUsahaId, `Penerimaan ${p.bagian} label ${p.labelId} kurang ${(p.berat - berat).toFixed(1)} kg dari berat penyaluran`);
          toast(`${p.bagian} ${berat} kg diterima. Stok bertambah`);
        },

        jual: (items, metode, retur) => {
          const u = me()?.usahaId;
          if (!u) return "Pilih ruang kerja penjual";
          if (!retur) {
            const stok = stokPenjual(s(), u);
            for (const it of items) {
              const row = stok.find((r) => r.labelId === it.labelId && r.bagian === it.bagian);
              if (!row || row.sisa + 0.001 < it.berat) return `Stok ${it.bagian} (${it.labelId}) tidak cukup. Sistem menandainya untuk diperiksa.`;
            }
          }
          const total = items.reduce((a, b) => a + b.berat * b.hargaKg, 0);
          const jid = id("J");
          set((st) => ({ penjualan: [{ id: jid, usahaId: u, items, total: retur ? -total : total, metode, waktu: Date.now(), kasirId: me()!.id, retur }, ...st.penjualan] }));
          return null;
        },

        laporkan: (lid, pihak, alasan) => {
          set((st) => ({ laporan: [{ id: id("L"), labelId: lid, pihak, alasan, pelapor: me()?.nama ?? "Pembeli tanpa akun", status: "baru", waktu: Date.now() }, ...st.laporan] }));
          const l = s().label.find((x) => x.id === lid);
          notif("tim", `Laporan baru untuk label ${lid}: ${alasan}`, "/tim");
          if (l) notif(l.rphId, `Ada laporan pembeli untuk label ${lid}`);
          toast("Laporan terkirim ke usaha terkait dan Tim TernaQin");
        },
        tindakLaporan: (lid, tangguhkan) => {
          const lap = s().laporan.find((x) => x.id === lid)!;
          set((st) => ({
            laporan: st.laporan.map((x) => (x.id === lid ? { ...x, status: tangguhkan ? "ditinjau" : "selesai" } : x)),
            label: tangguhkan ? st.label.map((l) => (l.id === lap.labelId ? { ...l, status: "ditinjau" } : l)) : st.label,
          }));
        },

        beriUlasan: (lid, uid, bintang, teks) => {
          const p = me();
          set((st) => ({
            ulasan: [{ id: id("U"), labelId: lid, usahaId: uid, bintang, teks, personaId: p?.id ?? "tamu", waktu: Date.now() }, ...st.ulasan],
            poin: p ? { ...st.poin, [p.id]: (st.poin[p.id] ?? 0) + 10 } : st.poin,
          }));
          toast(p ? "Terima kasih! +10 poin" : "Terima kasih atas ulasannya");
        },
        jawabTempatBeli: () => {
          const p = me();
          if (p) set((st) => ({ poin: { ...st.poin, [p.id]: (st.poin[p.id] ?? 0) + 5 } }));
          toast(p ? "Jawaban tersimpan. +5 poin" : "Jawaban tersimpan. Masuk untuk mengumpulkan poin");
        },

        bacaNotif: (ids) => set((st) => ({ notif: st.notif.map((n) => (ids.includes(n.id) ? { ...n, dibaca: true } : n)) })),

        barangMasuk: (bid, jumlah, batch, exp) => {
          set((st) => ({
            barang: st.barang.map((b) => (b.id === bid ? { ...b, stok: b.stok + jumlah, batch: [...b.batch, { kode: batch, jumlah, kedaluwarsa: exp ? Date.now() + exp * HARI : undefined }] } : b)),
            mutasi: [{ id: id("M"), barangId: bid, jenis: "masuk", jumlah, oleh: me()!.id, waktu: Date.now(), catatan: `Batch ${batch}` }, ...st.mutasi],
          }));
          toast("Barang masuk tercatat");
        },
        barangPakai: (bid, jumlah) => {
          set((st) => ({
            barang: st.barang.map((b) => {
              if (b.id !== bid) return b;
              let sisa = jumlah;
              const batch = [...b.batch].sort((x, y) => (x.kedaluwarsa ?? 9e15) - (y.kedaluwarsa ?? 9e15)).map((bt) => {
                const ambil = Math.min(bt.jumlah, sisa);
                sisa -= ambil;
                return { ...bt, jumlah: bt.jumlah - ambil };
              }).filter((bt) => bt.jumlah > 0);
              return { ...b, stok: Math.max(0, b.stok - jumlah), batch };
            }),
            mutasi: [{ id: id("M"), barangId: bid, jenis: "pakai", jumlah, oleh: me()!.id, waktu: Date.now() }, ...st.mutasi],
          }));
          toast("Pemakaian tercatat (batch terdekat kedaluwarsa dipakai dulu)");
        },
        hitungUlang: (bid, jumlah) => {
          const b = s().barang.find((x) => x.id === bid)!;
          const sel = jumlah - b.stok;
          set((st) => ({
            barang: st.barang.map((x) => (x.id === bid ? { ...x, stok: jumlah } : x)),
            mutasi: [{ id: id("M"), barangId: bid, jenis: "hitung_ulang", jumlah, oleh: me()!.id, waktu: Date.now(), catatan: sel === 0 ? "Cocok dengan catatan" : `Selisih ${sel > 0 ? "+" : ""}${sel} ${b.satuan}` }, ...st.mutasi],
          }));
          toast(sel === 0 ? "Hitung ulang cocok" : `Hitung ulang tercatat, selisih ${sel} ${b.satuan}`);
        },

        selesaikanTugas: (kid) => set((st) => ({ tugas: st.tugas.map((k) => (k.id === kid ? { ...k, selesaiPada: Date.now() } : k)) })),
        laporAlatRusak: (judul) => {
          const p = me()!;
          set((st) => ({ tugas: [{ id: id("K"), usahaId: p.usahaId!, judul, petugasId: s().persona.find((x) => x.usahaId === p.usahaId && x.lapis === "pengelola" && x.aktif !== false)?.id ?? p.id, jam: "—", rutin: false, jenis: "alat_rusak" }, ...st.tugas] }));
          notif(p.usahaId!, `${p.nama} melaporkan alat rusak: ${judul}`, "/peternakan/operasional");
          toast("Laporan alat rusak terkirim ke Manajer Kandang");
        },
        tambahBiaya: (kategori, jumlah, keterangan) =>
          set((st) => ({ biaya: [{ id: id("BY"), usahaId: me()!.usahaId!, kategori, jumlah, keterangan, waktu: Date.now() }, ...st.biaya] })),

        angkurMendesak: () => {
          const terakhir = s().angkur[s().angkur.length - 1] ?? { waktu: 0, blok: 58_000_000 };
          const pending = s().catatan.filter((c) => c.waktu > terakhir.waktu).length + s().label.filter((l) => !l.tx).length;
          const aid = id("A");
          const t = tx(aid + Date.now());
          const blok = terakhir.blok + 120_000 + Math.floor(Math.random() * 5000);
          set((st) => ({
            angkur: [...st.angkur, { id: aid, waktu: Date.now(), jumlah: pending, tx: t, blok, jenis: "mendesak" }],
            label: st.label.map((l) => (l.tx ? l : { ...l, tx: t, blok, diangkurPada: Date.now() })),
          }));
          toast(`${pending} sidik data diangkur ke Polygon (simulasi)`);
        },

        tindakPeringatan: (wid, tindakan) => set((st) => ({ peringatan: st.peringatan.map((w) => (w.id === wid ? { ...w, status: "selesai", tindakan } : w)) })),
      };

      // RBAC: setiap aksi data diperiksa terhadap izin peran yang sedang masuk.
      const tolak = () => {
        set({ toast: "Peran Anda tidak punya izin untuk ini" });
        return undefined as never;
      };
      const jenisSaya = () => s().usaha.find((u) => u.id === me()?.usahaId)?.jenis;
      /** Pemeriksaan tambahan yang bergantung pada isi aksi. */
      const syarat: Record<string, (...a: unknown[]) => boolean> = {
        tambahAnggota: (d) => bolehKelolaAnggota(me(), jenisSaya(), (d as { lapis: string }).lapis),
        ubahAnggota: (pid, patch) => {
          const x = s().persona.find((y) => y.id === pid);
          const ubah = patch as { lapis?: string; peran?: string; tugas?: string; aktif?: boolean };
          if (!x || x.id === me()?.id) return false;
          // Dokumen: mengubah peran dan tugas hanya Pemilik (member.role.change), menonaktifkan anggota hanya Pemilik (member.remove).
          if ((ubah.lapis || ubah.peran || ubah.tugas !== undefined) && !boleh(me(), jenisSaya(), "member.role.change")) return false;
          if (ubah.aktif !== undefined && !boleh(me(), jenisSaya(), "member.remove")) return false;
          return x.lapis !== "pemilik";
        },
        aturUlangSandi: (pid) => {
          const x = s().persona.find((y) => y.id === pid);
          return !!x && x.id !== me()?.id && bolehKelolaAnggota(me(), jenisSaya(), x.lapis, "member.device.revoke");
        },
        // Pekerja lapangan boleh menghitung ulang stok hanya bila bukan pencatat pemakaian sejak hitung ulang terakhir.
        hitungUlang: (bid) => {
          if (tingkat(me(), jenisSaya(), "inventory.count") === "penuh") return true;
          const m = s().mutasi.filter((x) => x.barangId === bid).sort((a, b) => b.waktu - a.waktu);
          const batas = m.find((x) => x.jenis === "hitung_ulang")?.waktu ?? 0;
          return !m.some((x) => x.jenis === "pakai" && x.waktu > batas && x.oleh === me()?.id);
        },
      };
      for (const [nama, izin] of Object.entries(AKSI_IZIN)) {
        const asli = aksi[nama as keyof State] as unknown as (...a: unknown[]) => unknown;
        if (typeof asli !== "function") continue;
        (aksi as unknown as Record<string, unknown>)[nama] = (...a: unknown[]) => {
          const ok = boleh(me(), jenisSaya(), izin) && (syarat[nama]?.(...a) ?? true);
          return ok ? asli(...a) : tolak();
        };
      }
      return aksi;

      function buatPesanan(t: Ternak, pembeliPersonaId: string, harga: number, titipHari: number | undefined, log: string) {
        // Penjual tidak selalu bisa melihat akun pembeli, jadi data pembeli juga diambil dari tawarannya.
        const pb = s().persona.find((x) => x.id === pembeliPersonaId);
        const w = s().tawaran.find((x) => x.pembeliId === pembeliPersonaId && x.ternakId === t.id);
        const u = s().usaha.find((x) => x.id === (pb?.usahaId ?? w?.pembeliUsahaId));
        const biayaRawat = titipHari && !t.gratisRawat ? (t.tarifRawat ?? 0) * titipHari : 0;
        const total = harga + biayaRawat;
        const pid = id("P");
        const ps: Pesanan = {
          id: pid, ternakId: t.id, penjualId: t.pemegangId, pembeliPersonaId, pembeliUsahaId: u?.id, pembeliNama: u?.nama ?? pb?.nama ?? w?.pembeliNama ?? "Pembeli",
          harga, titipHari, biayaRawat, total, biayaLayanan: biayaLayanan(total), status: "menunggu_persetujuan",
          danaDitahan: 0, danaDilepas: 0, dibuat: Date.now(), log: [{ waktu: Date.now(), teks: log }],
        };
        set((st) => ({
          pesanan: [ps, ...st.pesanan],
          tawaran: st.tawaran.map((w) => (w.ternakId === t.id && w.status === "terbuka" ? { ...w, status: "ditolak" } : w)),
        }));
        ubahTernak(t.id, { status: "dalam_proses" });
        notif(pembeliPersonaId, `Pesanan ${t.nama} siap. Setujui S&K lalu bayar dalam 24 jam`, `/pesanan/${pid}`);
        notif(t.pemegangId, `${ps.pembeliNama} memesan ${t.nama}`, `/pesanan/${pid}`);
        return pid;
      }

      function selesaiGerbang(tid: string, lanjutMeskiSelisih = false) {
        const t = s().ternak.find((x) => x.id === tid)!;
        const rph = me()!.usahaId!;
        const ps = s().pesanan.find((p) => p.ternakId === tid && p.status === "dikirim" && p.pembeliUsahaId === rph);
        if (ps) {
          const bersih = ps.total - ps.biayaLayanan;
          ubahPesanan(ps.id, { status: "selesai", danaDitahan: 0, danaDilepas: bersih }, `Diterima di gerbang RPH${lanjutMeskiSelisih ? " (dilanjutkan meski ada selisih berat)" : ""}. Dana Rp${bersih.toLocaleString("id-ID")} dilepas ke penjual`);
          notif(ps.penjualId, `${t.nama} diterima RPH. Dana Rp${bersih.toLocaleString("id-ID")} dilepas`, `/pesanan/${ps.id}`);
          ubahTernak(tid, { status: "di_rph", pemegangId: rph, pemilikId: rph, pemilikNama: s().usaha.find((u) => u.id === rph)!.nama });
        } else {
          ubahTernak(tid, { status: "di_rph", pemegangId: rph });
        }
      }
    },
    {
      name: "ternaqin-prototype-v5",
      storage: createJSONStorage(() => penyimpananIDB),
      // Mode browser: semua data disimpan di IndexedDB. Mode server: data dimuat dari server, browser hanya mengingat modenya.
      partialize: (st) => {
        if (st.mode === "akun") return { mode: "akun" } as Partial<State>;
        const { toast: _t, siap: _s, ...rest } = st;
        void _t;
        void _s;
        return rest;
      },
    },
  ),
);

export interface BarisStok {
  labelId: string;
  bagian: string;
  masuk: number;
  keluar: number;
  sisa: number;
  batasSimpan: number;
  ternakId: string;
}

export function stokPenjual(st: Data, usahaId: string): BarisStok[] {
  const map = new Map<string, BarisStok>();
  for (const p of st.penyaluran) {
    if (p.penerimaUsahaId !== usahaId || p.status !== "diterima") continue;
    const k = `${p.labelId}|${p.bagian}`;
    const l = st.label.find((x) => x.id === p.labelId);
    const r = map.get(k) ?? { labelId: p.labelId, bagian: p.bagian, masuk: 0, keluar: 0, sisa: 0, batasSimpan: p.batasSimpan, ternakId: l?.ternakId ?? "" };
    r.masuk += p.beratDiterima ?? p.berat;
    r.batasSimpan = Math.min(r.batasSimpan, p.batasSimpan);
    map.set(k, r);
  }
  for (const j of st.penjualan) {
    if (j.usahaId !== usahaId) continue;
    for (const it of j.items) {
      const r = map.get(`${it.labelId}|${it.bagian}`);
      if (r) r.keluar += j.retur ? -it.berat : it.berat;
    }
  }
  for (const p of st.penyaluran) {
    if (p.dariUsahaId !== usahaId || p.status === "dibatalkan") continue;
    const r = map.get(`${p.labelId}|${p.bagian}`);
    if (r) r.keluar += p.berat;
  }
  return [...map.values()].map((r) => ({ ...r, sisa: Math.round((r.masuk - r.keluar) * 10) / 10 }));
}

export const kodeUnik = (s: string) => hashHex(s, 6).toUpperCase();
