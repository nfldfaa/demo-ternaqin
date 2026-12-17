"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Beef, Check, ClipboardCheck, Crown, Moon, ShieldCheck, ShoppingBasket, Store, Sun, Wheat } from "lucide-react";
import { useTema } from "@/lib/tema";
import type { Portal, PortalId } from "@/lib/portal";
import { cx } from "@/lib/util";
import { LogoLengkap } from "./shell";

const IKON: Record<PortalId, typeof Crown> = {
  pemilik: Crown,
  manajer: ClipboardCheck,
  "anak-kandang": Wheat,
  rph: Beef,
  admin: ShieldCheck,
  penjual: Store,
  pembeli: ShoppingBasket,
};

export function IkonPortal({ id, size = 20, className }: { id: PortalId; size?: number; className?: string }) {
  const Icon = IKON[id];
  return <Icon size={size} className={className} />;
}

function SampingUmum() {
  return (
    <div>
      <h2 className="text-[34px] font-semibold leading-tight tracking-tight xl:text-[40px]">Satu catatan ternak, dari kandang sampai meja makan.</h2>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed opacity-85">Peternakan, Rumah Potong, penjual daging, dan pembeli memakai catatan yang sama. Setiap peran masuk lewat halamannya sendiri.</p>
      <ul className="mt-8 space-y-3 text-[15px]">
        {["Catatan harian lewat QR, tetap jalan tanpa sinyal", "Dana penjualan ditahan sampai ternak diterima", "Pembeli memindai QR dan melihat riwayat lengkap"].map((t) => (
          <li key={t} className="flex items-start gap-3"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-current/15"><Check size={14} /></span>{t}</li>
        ))}
      </ul>
    </div>
  );
}

/** Isi panel kiri untuk satu halaman masuk per peran. */
export function SampingPortal({ portal }: { portal: Portal }) {
  return (
    <div>
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-current/15"><IkonPortal id={portal.id} size={28} /></span>
      <div className="mt-6 text-sm font-semibold uppercase tracking-wider opacity-75">{portal.internal ? "Akses internal" : "Halaman masuk"}</div>
      <h2 className="mt-1 text-[38px] font-semibold leading-tight tracking-tight">{portal.judul}</h2>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed opacity-85">{portal.ket}</p>
      <ul className="mt-8 space-y-3 text-[15px]">
        {portal.fitur.map((t) => (
          <li key={t} className="flex items-start gap-3"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-current/15"><Check size={14} /></span>{t}</li>
        ))}
      </ul>
    </div>
  );
}

/** Bingkai halaman masuk dan daftar. Di laptop tampil dua kolom, di HP satu kolom. */
export function BingkaiAuth({ children, samping, internal, kembali }: { children: ReactNode; samping?: ReactNode; internal?: boolean; kembali?: { href: string; label: string } }) {
  const { tema, ganti } = useTema();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className={cx("relative hidden overflow-hidden p-10 lg:flex lg:flex-col lg:justify-between xl:p-14", internal ? "bg-[#0f1a15] text-emerald-50" : "bg-gradient-to-br from-hero-from to-hero-to text-on-hero")}>
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-current opacity-[0.06]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-current opacity-[0.05]" />
        <Link href="/" aria-label="Beranda TernaQin" className="relative inline-flex w-fit items-center rounded-full bg-panel px-4 py-2.5 shadow-sm">
          <LogoLengkap height={26} className="text-stone-900" />
        </Link>
        <div className="relative my-10">{samping ?? <SampingUmum />}</div>
        <p className="relative text-xs opacity-70">Demo MVP TernaQin. Pembayaran DOKU, e-KYC, WhatsApp, dan Polygon disimulasikan.</p>
      </aside>

      <div className="flex min-h-dvh flex-col px-5 py-6 sm:px-8 lg:py-10">
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3">
          {kembali ? (
            <Link href={kembali.href} className="flex items-center gap-1.5 rounded-full border border-line bg-panel py-2 pl-3 pr-4 text-sm font-medium text-stone-700 hover:bg-panel-2"><ArrowLeft size={16} />{kembali.label}</Link>
          ) : (
            <Link href="/" aria-label="Beranda TernaQin" className="lg:invisible"><LogoLengkap height={30} className="text-stone-900" /></Link>
          )}
          <button onClick={ganti} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-panel text-stone-700 hover:bg-panel-2" aria-label={tema === "gelap" ? "Pakai mode terang" : "Pakai mode gelap"}>{tema === "gelap" ? <Sun key="sun" size={18} className="ikon-tema" /> : <Moon key="moon" size={18} className="ikon-tema" />}</button>
        </div>
        <div className="mx-auto mt-7 w-full max-w-md flex-1 lg:mt-12">{children}</div>
      </div>
    </div>
  );
}

export function Galat({ children }: { children: ReactNode }) {
  return <div role="alert" className="mb-3 rounded-[var(--radius-component)] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{children}</div>;
}
