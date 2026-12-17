"use client";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { saranUntuk } from "@/lib/cerdas";
import { cx } from "@/lib/util";

const WARNA = { penting: "bg-tile-orange", perhatian: "bg-tile-yellow", info: "bg-tile-blue" } as const;

/** Saran Sistem Cerdas, ditampilkan seperti kartu "insight" pada referensi. */
export function KartuCerdas({ usahaId, max = 4, polos }: { usahaId: string; max?: number; polos?: boolean }) {
  const st = useStore();
  const list = saranUntuk(st, usahaId).slice(0, max);
  const isi = !list.length ? (
    <div className="hatch rounded-[20px] p-4 text-sm text-stone-600">Semua beres. Sistem Cerdas belum menemukan hal yang perlu perhatian.</div>
  ) : (
    <div className="space-y-2">
      {list.map((s) => {
        const body = (
          <>
            <span className={cx("mt-1 h-8 w-1 shrink-0 rounded-full", WARNA[s.tingkat as keyof typeof WARNA] ?? "bg-tile-blue")} />
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-medium leading-snug text-stone-900">{s.judul}</div>
              <div className="mt-0.5 text-[12.5px] leading-relaxed text-stone-500">{s.isi}</div>
            </div>
            {s.link && <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-panel text-stone-700 transition group-hover:bg-nav-aktif group-hover:text-on-nav-aktif"><ArrowUpRight size={16} /></span>}
          </>
        );
        const cls = "group flex items-start gap-3 rounded-[20px] bg-panel-2 p-3.5";
        return s.link ? <Link key={s.id} href={s.link} className={cls} aria-label={s.aksi ?? s.judul}>{body}</Link> : <div key={s.id} className={cls}>{body}</div>;
      })}
    </div>
  );
  if (polos) return isi;
  return (
    <div className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-tile-green text-[#06130c]"><Sparkles size={15} /></span>
        <span className="text-[16px] font-medium text-stone-900">Sistem Cerdas</span>
        <span className="ml-auto hidden text-[11px] text-stone-500 sm:block">memberi saran, tidak mengubah data</span>
      </div>
      {isi}
    </div>
  );
}
