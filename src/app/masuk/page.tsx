"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PORTAL } from "@/lib/portal";
import { BingkaiAuth, IkonPortal } from "@/components/auth";
import { cx } from "@/lib/util";

export default function PilihMasuk() {
  const q = useSearchParams();
  const qs = q.toString() ? `?${q.toString()}` : "";
  const utama = PORTAL.filter((p) => p.utama);
  const lain = PORTAL.filter((p) => !p.utama);

  return (
    <BingkaiAuth>
      <h1 className="text-[26px] font-semibold tracking-tight text-stone-900">Masuk sebagai</h1>
      <p className="mt-1 mb-5 text-sm text-stone-500">Pilih peran Anda. Setiap peran punya halaman masuk dan dashboard sendiri.</p>

      <div className="space-y-2">
        {utama.map((p) => (
          <Link key={p.id} href={`/masuk/${p.id}${qs}`} className={cx("group flex items-center gap-3 rounded-[var(--radius-container)] border p-3.5 transition hover:border-emerald-400", p.internal ? "border-line bg-panel-2" : "border-line bg-panel")}>
            <span className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-full", p.internal ? "bg-stone-900 text-stone-50" : "bg-emerald-50 text-emerald-700")}><IkonPortal id={p.id} size={20} /></span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[15px] font-semibold text-stone-900">{p.judul}{p.internal && <span className="rounded-full bg-stone-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-50">Internal</span>}</div>
              <div className="text-xs leading-snug text-stone-500">{p.ket}</div>
            </div>
            <ChevronRight size={18} className="shrink-0 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-700" />
          </Link>
        ))}
      </div>

      <div className="mt-6 mb-2 text-xs font-medium text-stone-400">Akun lainnya</div>
      <div className="grid grid-cols-2 gap-2">
        {lain.map((p) => (
          <Link key={p.id} href={`/masuk/${p.id}${qs}`} className="flex items-center gap-2.5 rounded-[var(--radius-component)] border border-line bg-panel px-3 py-2.5 text-sm font-medium text-stone-800 transition hover:border-emerald-400">
            <IkonPortal id={p.id} size={17} className="text-emerald-700" />{p.judul}
          </Link>
        ))}
      </div>

      <p className="mt-6 text-center text-sm text-stone-500">Belum punya akun? <Link href="/daftar" className="font-semibold text-emerald-700">Daftar</Link></p>
    </BingkaiAuth>
  );
}
