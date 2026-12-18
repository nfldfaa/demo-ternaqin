"use client";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cx } from "@/lib/util";

/** `diBawah`: aksi ini sudah jadi tombol tengah menu bawah di HP, jadi tidak diulang di kisi HP. */
export type AksiItem = { label: string; icon: LucideIcon; href?: string; onClick?: () => void; utama?: boolean; diBawah?: boolean };

function sapaan() {
  const j = new Date().getHours();
  return j < 11 ? "Selamat pagi" : j < 15 ? "Selamat siang" : j < 18 ? "Selamat sore" : "Selamat malam";
}

function hariIni() {
  return new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
}

/**
 * Kepala beranda: sapaan singkat dan aksi cepat.
 * Di laptop aksi berupa tombol di kanan sapaan, di HP berupa kisi ikon tepat di bawahnya,
 * jadi pekerjaan harian bisa dimulai tanpa menggulir.
 */
export function KepalaBeranda({ nama, judul, aksi }: { nama?: string; judul?: string; aksi: AksiItem[] }) {
  const nHp = aksi.filter((a) => !a.diBawah).length;
  const kolom = nHp >= 4 ? "grid-cols-4" : nHp === 3 ? "grid-cols-3" : "grid-cols-2";
  return (
    <header className="mb-4 flex flex-col gap-4 md:mb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <div className="text-[13px] capitalize text-stone-500">{hariIni()}</div>
        <h1 className="truncate text-[24px] font-medium tracking-[-0.03em] text-stone-900 md:text-[30px]">{judul ?? `${sapaan()}, ${nama}`}</h1>
      </div>
      <div className={cx("grid gap-2 md:flex md:flex-wrap", kolom)}>
        {aksi.map((a) => {
          const utama = a.utama;
          const cls = cx(
            "flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-[20px] border px-1 py-3 text-[12px] font-medium transition",
            a.diBawah && "hidden lg:flex",
            "md:h-11 md:flex-row md:gap-2 md:rounded-full md:px-4 md:py-0 md:text-sm",
            utama ? "border-transparent bg-brand text-on-brand hover:brightness-105" : "border-line bg-panel text-stone-800 hover:bg-panel-2",
          );
          const isi = (
            <>
              <span className={cx("grid h-9 w-9 place-items-center rounded-full md:h-auto md:w-auto md:bg-transparent", utama ? "bg-black/10" : "bg-panel-2")}><a.icon size={18} /></span>
              <span className="w-full truncate text-center md:w-auto">{a.label}</span>
            </>
          );
          return a.href
            ? <Link key={a.label} href={a.href} className={cls}>{isi}</Link>
            : <button key={a.label} type="button" onClick={a.onClick} className={cls}>{isi}</button>;
        })}
      </div>
    </header>
  );
}
