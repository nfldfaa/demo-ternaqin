"use client";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Badge, Card, Empty, Header, Tabs } from "@/components/ui";
import { TernakAvatar } from "@/components/bits";
import { rupiah } from "@/lib/util";

export default function Pasar() {
  const st = useStore();
  const { me } = useMe();
  const [jenis, setJenis] = useState<"Semua" | "Sapi" | "Kambing" | "Domba">("Semua");
  const list = st.ternak.filter((t) => t.status === "siap_jual" && t.pemegangId !== me?.usahaId && (jenis === "Semua" || t.jenis === jenis));
  return (
    <div>
      <Header title="Pasar ternak" sub="Semua ternak punya riwayat catatan dari kandang" />
      <Tabs value={jenis} onChange={setJenis} items={(["Semua", "Sapi", "Kambing", "Domba"] as const).map((v) => ({ v, label: v }))} />
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4 lg:gap-3">
        {list.length === 0 && <div className="col-span-full"><Empty>Belum ada ternak dijual.</Empty></div>}
        {list.map((t) => {
          const u = st.usaha.find((x) => x.id === t.pemegangId)!;
          const n = st.catatan.filter((c) => c.ternakId === t.id).length;
          const tawar = st.tawaran.filter((w) => w.ternakId === t.id && w.status === "terbuka").length;
          return (
            <Card key={t.id} href={`/pasar/${t.id}`} className="!p-3">
              <div className="grid place-items-center rounded-xl py-4 mb-2" style={{ background: `linear-gradient(135deg, ${t.warna}22, ${t.warna}55)` }}><TernakAvatar t={t} size={56} /></div>
              <div className="font-semibold text-sm">{t.nama}</div>
              <div className="text-[11px] text-stone-500">{t.jenis} {t.ras} · {t.bobot} kg</div>
              <div className="font-bold mt-1">{rupiah(t.harga ?? 0)}</div>
              <div className="flex items-center gap-1 text-[11px] text-stone-500 mt-0.5"><MapPin size={11} />{u.kota}</div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                <Badge tone="hijau">{n} catatan</Badge>
                {t.bolehTitip && <Badge tone="ungu">Bisa titip</Badge>}
                {tawar > 0 && <Badge tone="kuning">{tawar} tawaran</Badge>}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
