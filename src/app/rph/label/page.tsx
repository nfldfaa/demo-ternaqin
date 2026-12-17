"use client";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Badge, Card, Empty, Header } from "@/components/ui";
import { TernakAvatar } from "@/components/bits";
import { kg, tgl } from "@/lib/util";

export default function DaftarLabel() {
  const st = useStore();
  const { ws } = useMe();
  if (!ws) return null;
  const list = st.label.filter((l) => l.rphId === ws.id);
  return (
    <div>
      <Header title="Label induk" sub="Satu label untuk satu ekor, semua bagian" />
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        {list.length === 0 && <Empty>Belum ada label.</Empty>}
        {list.map((l) => {
          const t = st.ternak.find((x) => x.id === l.ternakId)!;
          const disalurkan = st.penyaluran.filter((p) => p.labelId === l.id && p.dariUsahaId === ws.id && p.status !== "dibatalkan").reduce((a, b) => a + b.berat, 0);
          return (
            <Card key={l.id} href={`/rph/label/${l.id}`} className="!p-3">
              <div className="flex items-center gap-3">
                <TernakAvatar t={t} size={40} />
                <div className="flex-1"><div className="font-semibold">{l.id} <span className="text-xs font-normal text-stone-500">{t.nama}</span></div><div className="text-xs text-stone-500">{tgl(l.terbit)} · {l.bagian.length} bagian · {kg(l.total)}</div></div>
                {l.status === "ditinjau" ? <Badge tone="merah">Ditinjau</Badge> : l.tx ? <Badge tone="ungu">Terangkur</Badge> : <Badge tone="abu">Antre angkur</Badge>}
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-stone-100"><div className="h-1.5 rounded-full bg-emerald-600" style={{ width: `${Math.min(100, (disalurkan / l.total) * 100)}%` }} /></div>
              <div className="mt-1 text-[11px] text-stone-500">{kg(disalurkan)} dari {kg(l.total)} sudah disalurkan</div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
