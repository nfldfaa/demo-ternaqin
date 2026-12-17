"use client";
import Link from "next/link";
import { ArrowRight, Beef, LogIn, Moon, QrCode, RotateCcw, ShoppingBasket, Sparkles, Store, Sun, UserPlus, Warehouse } from "lucide-react";
import { useTema } from "@/lib/tema";
import { useStore } from "@/lib/store";
import { berandaUntuk, LogoLengkap, useMe } from "@/components/shell";
import { Badge, Button } from "@/components/ui";

const ALUR = [
  "Peternakan mencatat ternak harian lewat QR",
  "Ternak dijual, uang ditahan di DOKU sampai diterima",
  "Rumah Potong memeriksa, memotong, dan menerbitkan label induk",
  "Penjual menyimpan stok per label dan menjual",
  "Pembeli memindai QR dan melihat riwayat lengkapnya",
];

const PENGGUNA = [
  { icon: Warehouse, judul: "Peternakan", peran: "Admin, Manajer, Anak Kandang" },
  { icon: Beef, judul: "Rumah Potong", peran: "Admin, Manajer RPH, Juru Sembelih" },
  { icon: Store, judul: "Penjual daging", peran: "Admin, Manajer, Kasir" },
  { icon: ShoppingBasket, judul: "Pembeli", peran: "Beli ternak dan cek asal daging" },
];

export default function Beranda() {
  const reset = useStore((s) => s.reset);
  const { me, ws } = useMe();
  const { tema, ganti } = useTema();

  return (
    <div className="pt-6">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <LogoLengkap height={34} className="text-stone-900" />
          <div className="mt-1.5 text-sm text-stone-500">Ternak tercatat, dari kandang sampai meja</div>
        </div>
        <button onClick={ganti} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-panel text-stone-700 hover:bg-panel-2" aria-label={tema === "gelap" ? "Pakai mode terang" : "Pakai mode gelap"}>{tema === "gelap" ? <Sun size={18} /> : <Moon size={18} />}</button>
      </div>

      <div className="mt-5 rounded-[28px] bg-gradient-to-br from-hero-from to-hero-to p-5 text-on-hero">
        <Badge tone="hijau" className="!bg-current/15 !text-current !ring-current/20"><Sparkles size={12} /> Demo MVP</Badge>
        <h1 className="mt-3 text-[22px] font-semibold leading-snug">Satu catatan ternak, dari kandang sampai meja makan.</h1>
        <ol className="mt-3 space-y-1.5 text-[13px] opacity-85">
          {ALUR.map((a, i) => (
            <li key={a} className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-current/15 text-[11px] font-bold">{i + 1}</span>{a}</li>
          ))}
        </ol>
      </div>

      {me ? (
        <div className="mt-5 rounded-[var(--radius-container)] border border-line bg-panel p-4">
          <div className="text-xs text-stone-500">Anda masuk sebagai</div>
          <div className="mt-0.5 font-semibold text-stone-900">{me.avatar} {me.nama} · {me.peran}</div>
          {ws && <div className="text-sm text-stone-500">{ws.nama}</div>}
          <Button href={berandaUntuk(me, ws?.jenis)} full className="mt-3">Lanjut ke beranda<ArrowRight size={17} /></Button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button href="/masuk" size="lg"><LogIn size={18} />Masuk</Button>
          <Button href="/daftar" size="lg" variant="outline"><UserPlus size={18} />Daftar</Button>
        </div>
      )}

      <section className="mt-7">
        <h2 className="mb-2 text-[15px] font-semibold text-stone-900">Siapa yang memakai TernaQin</h2>
        <div className="grid grid-cols-2 gap-2">
          {PENGGUNA.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.judul} className="rounded-[var(--radius-container)] border border-line bg-panel p-3.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-50 text-emerald-700"><Icon size={18} /></span>
                <div className="mt-2 text-sm font-semibold text-stone-900">{p.judul}</div>
                <div className="text-xs leading-snug text-stone-500">{p.peran}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-6 rounded-[var(--radius-container)] border border-line bg-panel p-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-panel-2 text-stone-700"><QrCode size={20} /></span>
          <div className="flex-1">
            <div className="font-semibold text-stone-900">Beli daging? Cek asalnya</div>
            <div className="text-xs text-stone-500">Pindai QR di kemasan, tanpa perlu akun</div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button href="/pindai" variant="secondary" size="sm"><QrCode size={15} />Pindai QR</Button>
          <Button href="/q/LI-0001" variant="outline" size="sm">Lihat contoh</Button>
        </div>
      </section>

      <div className="mt-6 flex justify-center">
        <Button variant="ghost" size="sm" onClick={() => { if (confirm("Kembalikan semua data demo ke awal? Akun yang Anda daftarkan juga akan terhapus.")) reset(); }}><RotateCcw size={15} />Reset data demo</Button>
      </div>
      <p className="mt-3 text-center text-xs leading-relaxed text-stone-400">
        Data demo tersimpan di browser ini. Pembayaran DOKU, e-KYC, WhatsApp, dan Polygon disimulasikan.<br />
        <Link href="/segera" className="underline">Fitur setelah MVP</Link>
      </p>
    </div>
  );
}
