"use client";
import Link from "next/link";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { saranUntuk, type Saran } from "@/lib/cerdas";
import { cx } from "@/lib/util";

const WARNA = { penting: "bg-tile-orange", perhatian: "bg-tile-yellow", info: "bg-tile-blue" } as const;

function Baris({ s }: { s: Saran }) {
  const isi = (
    <>
      <span className={cx("h-2 w-2 shrink-0 rounded-full", WARNA[s.tingkat])} />
      <div className="min-w-0 flex-1">
        <div className="line-clamp-2 text-[14px] font-medium leading-snug text-stone-900">{s.judul}</div>
        <div className="truncate text-[12.5px] text-stone-500">{s.isi}</div>
      </div>
      {s.link && (
        <span className="flex shrink-0 items-center gap-0.5 rounded-full border border-line bg-panel px-3 py-1.5 text-[12.5px] font-medium text-stone-800 transition group-hover:border-transparent group-hover:bg-nav-aktif group-hover:text-on-nav-aktif">
          {s.aksi ?? "Buka"}<ChevronRight size={14} className="-mr-1" />
        </span>
      )}
    </>
  );
  const cls = "group flex items-center gap-3 py-3 first:pt-1 last:pb-1";
  return s.link ? <Link href={s.link} className={cls}>{isi}</Link> : <div className={cls}>{isi}</div>;
}

/** Daftar hal yang perlu ditindak hari ini. Diurutkan dari yang paling penting. */
export function KartuCerdas({ usahaId, max = 4, polos, className, saring }: { usahaId: string; max?: number; polos?: boolean; className?: string; saring?: (s: Saran) => boolean }) {
  const st = useStore();
  const semua = saranUntuk(st, usahaId).filter((s) => !saring || saring(s));
  const list = semua.slice(0, max);
  const isi = !list.length ? (
    <div className="flex items-center gap-3 rounded-[18px] bg-panel-2 px-4 py-3.5 text-sm text-stone-600">
      <CheckCircle2 size={18} className="shrink-0 text-tile-green" />Semua beres hari ini
    </div>
  ) : (
    <div className="divide-y divide-line">{list.map((s) => <Baris key={s.id} s={s} />)}</div>
  );
  if (polos) return isi;
  return (
    <section className={cx("kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5", className)}>
      <div className="mb-2 flex items-center gap-2">
        <h2 className="text-[16px] font-medium tracking-[-0.01em] text-stone-900 md:text-[17px]">Perlu tindakan</h2>
        {semua.length > 0 && <span className="rounded-full bg-tile-orange px-2 py-0.5 text-[11px] font-semibold text-white">{semua.length}</span>}
      </div>
      {isi}
      {semua.length > max && <div className="mt-2 text-[12.5px] text-stone-500">+{semua.length - max} lainnya</div>}
    </section>
  );
}
