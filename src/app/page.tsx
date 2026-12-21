"use client";
import Link from "next/link";
import { ArrowRight, ChevronRight, LayoutDashboard, LogIn, Moon, QrCode, RotateCcw, Sparkles, Sun, UserPlus } from "lucide-react";
import { useTema } from "@/lib/tema";
import { useStore } from "@/lib/store";
import { PORTAL } from "@/lib/portal";
import { berandaUntuk, LogoLengkap, useMe } from "@/components/shell";
import { IkonPortal } from "@/components/auth";
import { Badge, Button } from "@/components/ui";
import { cx } from "@/lib/util";

const ALUR = [
  "Peternakan mencatat ternak harian lewat QR",
  "Ternak dijual, uang ditahan di DOKU sampai diterima",
  "Rumah Potong memeriksa, memotong, dan menerbitkan label induk",
  "Penjual menyimpan stok per label dan menjual",
  "Pembeli memindai QR dan melihat riwayat lengkapnya",
];

export default function Beranda() {
  const reset = useStore((s) => s.reset);
  const mode = useStore((s) => s.mode);
  const { me, ws } = useMe();
  const { tema, ganti } = useTema();
  const ikonBulat = "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-panel text-stone-700 hover:bg-panel-2";

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-line bg-body/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3.5 md:px-8">
          <Link href="/" aria-label="Beranda TernaQin" className="min-w-0 flex-1"><LogoLengkap height={30} className="text-stone-900" /></Link>
          <nav className="hidden items-center gap-1 rounded-full border border-line bg-panel p-1 text-sm font-medium text-stone-600 md:flex">
            <a href="#alur" className="rounded-full bg-nav-aktif px-4 py-2 text-on-nav-aktif">Cara kerja</a>
            <a href="#peran" className="rounded-full px-4 py-2 hover:text-stone-900">Masuk per peran</a>
            <Link href="/q/LI-0001" className="rounded-full px-4 py-2 hover:text-stone-900">Contoh QR</Link>
          </nav>
          <button onClick={ganti} className={ikonBulat} aria-label={tema === "gelap" ? "Pakai mode terang" : "Pakai mode gelap"}>{tema === "gelap" ? <Sun key="sun" size={18} className="ikon-tema" /> : <Moon key="moon" size={18} className="ikon-tema" />}</button>
          {me ? (
            <Button href={berandaUntuk(me, ws?.jenis)} size="sm"><LayoutDashboard size={15} />Dashboard</Button>
          ) : (
            <>
              <span className="hidden sm:contents"><Button href="/daftar" size="sm" variant="outline">Daftar</Button></span>
              <Button href="/masuk" size="sm"><LogIn size={15} />Masuk</Button>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-12 md:px-8">
        <section id="alur" className="grid items-center gap-8 py-8 md:py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div>
            <Badge tone="hijau"><Sparkles size={12} /> Prototype</Badge>
            <h1 className="mt-4 text-[32px] font-semibold leading-[1.15] tracking-tight text-stone-900 md:text-[44px] lg:text-[52px]">Satu catatan ternak, dari kandang sampai meja makan.</h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-stone-600 md:text-base">TernaQin menghubungkan peternakan, Rumah Potong, penjual daging, dan pembeli dalam satu catatan yang bisa dicek lewat QR.</p>
            {me ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button href={berandaUntuk(me, ws?.jenis)} size="lg">Lanjut ke dashboard<ArrowRight size={17} /></Button>
                <span className="text-sm text-stone-500">Masuk sebagai {me.avatar} {me.nama} · {me.peran}</span>
              </div>
            ) : (
              <div className="mt-6 grid max-w-md grid-cols-2 gap-2">
                <Button href="/masuk" size="lg"><LogIn size={18} />Masuk</Button>
                <Button href="/daftar" size="lg" variant="outline"><UserPlus size={18} />Daftar</Button>
              </div>
            )}
          </div>
          <div className="rounded-[28px] bg-gradient-to-br from-hero-from to-hero-to p-6 text-on-hero md:p-8">
            <div className="text-sm font-semibold opacity-80">Alur dalam prototype</div>
            <ol className="mt-4 space-y-3 text-[14px] md:text-[15px]">
              {ALUR.map((a, i) => (
                <li key={a} className="flex items-start gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-current/15 text-[12px] font-bold">{i + 1}</span><span className="pt-0.5">{a}</span></li>
              ))}
            </ol>
          </div>
        </section>

        <section id="peran" className="scroll-mt-24">
          <h2 className="text-xl font-semibold tracking-tight text-stone-900 md:text-2xl">Masuk sesuai peran</h2>
          <p className="mt-1 text-sm text-stone-500">Setiap peran punya halaman masuk dan dashboard sendiri.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PORTAL.map((p) => (
              <Link key={p.id} href={`/masuk/${p.id}`} className={cx("group flex flex-col rounded-[var(--radius-container)] border border-line p-5 transition hover:border-emerald-400", p.internal ? "bg-panel-2" : "bg-panel")}>
                <div className="flex items-center justify-between">
                  <span className={cx("grid h-11 w-11 place-items-center rounded-2xl", p.internal ? "bg-stone-900 text-stone-50" : "bg-emerald-50 text-emerald-700")}><IkonPortal id={p.id} size={20} /></span>
                  {p.internal && <span className="rounded-full bg-stone-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-50">Internal</span>}
                </div>
                <div className="mt-3 font-semibold text-stone-900">{p.judul}</div>
                <div className="mt-1 flex-1 text-sm leading-snug text-stone-500">{p.ket}</div>
                <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-emerald-700">Masuk<ChevronRight size={16} className="transition group-hover:translate-x-0.5" /></div>
              </Link>
            ))}
            <div className="flex flex-col rounded-[var(--radius-container)] border border-line bg-panel p-5">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-panel-2 text-stone-700"><QrCode size={20} /></span>
              <div className="mt-3 font-semibold text-stone-900">Beli daging? Cek asalnya</div>
              <div className="mt-1 flex-1 text-sm leading-snug text-stone-500">Pindai QR di kemasan, tanpa perlu akun.</div>
              <div className="mt-4 flex gap-2">
                <Button href="/pindai" variant="secondary" size="sm"><QrCode size={15} />Pindai QR</Button>
                <Button href="/q/LI-0001" variant="outline" size="sm">Lihat contoh</Button>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-10 flex flex-col items-center gap-3 border-t border-line pt-6 md:flex-row md:justify-between">
          <p className="text-center text-xs leading-relaxed text-stone-400 md:text-left">
            Akun contoh menyimpan data di browser ini, akun yang Anda daftarkan tersimpan di server TernaQin. Pembayaran DOKU, e-KYC, WhatsApp, dan Polygon masih disimulasikan. <Link href="/segera" className="underline">Fitur setelah MVP</Link>
          </p>
          {mode === "contoh" && <Button variant="ghost" size="sm" onClick={() => { if (confirm("Kembalikan semua data contoh ke awal?")) reset(); }}><RotateCcw size={15} />Reset data contoh</Button>}
        </div>
      </main>
    </div>
  );
}
