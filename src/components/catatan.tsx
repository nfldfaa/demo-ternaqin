"use client";
import { useStore } from "@/lib/store";
import type { Catatan } from "@/lib/types";
import { Badge } from "./ui";
import { tglJam } from "@/lib/util";

export const IKON: Record<Catatan["jenis"], string> = {
  pakan: "🌾", timbang: "⚖️", kesehatan: "🩺", obat: "💊", vaksin: "💉", perah: "🥛", kebersihan: "🧹", pindah_kandang: "🔁", masuk: "📥", keluar: "📤",
};

export function LabelCatatan({ c, publik }: { c: Catatan; publik?: boolean }) {
  const persona = useStore((s) => s.persona);
  const nama = (id: string) => persona.find((p) => p.id === id)?.nama ?? "Petugas";
  return (
    <div className="flex gap-3 rounded-xl bg-panel border border-line p-3">
      <div className="text-xl leading-none mt-0.5">{IKON[c.jenis]}</div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium leading-snug">{c.ringkas}</div>
        <div className="text-[11px] text-stone-500 mt-0.5">
          {tglJam(c.waktu)} · dilakukan {nama(c.pelaksanaId)}{c.pencatatId !== c.pelaksanaId ? `, dicatat ${nama(c.pencatatId)}` : ""}
          {!publik && <> · {c.perangkat}</>}
        </div>
      </div>
      <div className="shrink-0">
        {c.status === "menunggu" && <Badge tone="kuning">Menunggu</Badge>}
        {c.status === "antre_offline" && <Badge tone="abu">Antre offline</Badge>}
        {c.status === "disetujui_sendiri" && <Badge tone="biru">Disetujui sendiri</Badge>}
        {c.status === "disetujui" && !publik && <Badge tone="hijau">Disetujui</Badge>}
      </div>
    </div>
  );
}
