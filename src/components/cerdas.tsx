"use client";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { saranUntuk } from "@/lib/cerdas";
import { cx } from "@/lib/util";

export function KartuCerdas({ usahaId, max = 4 }: { usahaId: string; max?: number }) {
  const st = useStore();
  const list = saranUntuk(st, usahaId).slice(0, max);
  if (!list.length)
    return <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800">✨ Semua beres. Sistem Cerdas belum menemukan hal yang perlu perhatian.</div>;
  return (
    <div className="rounded-2xl border border-line bg-panel divide-y divide-line overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-50 to-panel">
        <Sparkles size={16} className="text-emerald-700" />
        <span className="text-sm font-semibold">Sistem Cerdas</span>
        <span className="text-[11px] text-stone-500 ml-auto">hanya memberi saran, tidak mengubah data</span>
      </div>
      {list.map((s) => (
        <div key={s.id} className="flex gap-3 px-4 py-3">
          <span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", s.tingkat === "penting" ? "bg-red-500" : s.tingkat === "perhatian" ? "bg-amber-500" : "bg-sky-500")} />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold leading-snug">{s.judul}</div>
            <div className="text-xs text-stone-600 mt-0.5 leading-relaxed">{s.isi}</div>
            {s.link && <Link href={s.link} className="mt-1 inline-block text-xs font-semibold text-emerald-700">{s.aksi ?? "Lihat"} →</Link>}
          </div>
        </div>
      ))}
    </div>
  );
}
