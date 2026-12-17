"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { useTema } from "@/lib/tema";
import { LogoLengkap } from "./shell";

/** Bingkai halaman masuk dan daftar: logo, tombol tema, isi. */
export function BingkaiAuth({ children }: { children: ReactNode }) {
  const { tema, ganti } = useTema();
  return (
    <div className="pt-6 pb-4">
      <div className="mb-7 flex items-center justify-between">
        <Link href="/" aria-label="Beranda TernaQin"><LogoLengkap height={30} className="text-stone-900" /></Link>
        <button onClick={ganti} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-panel text-stone-700 hover:bg-panel-2" aria-label={tema === "gelap" ? "Pakai mode terang" : "Pakai mode gelap"}>{tema === "gelap" ? <Sun size={18} /> : <Moon size={18} />}</button>
      </div>
      {children}
    </div>
  );
}

export function Galat({ children }: { children: ReactNode }) {
  return <div role="alert" className="mb-3 rounded-[var(--radius-component)] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{children}</div>;
}
