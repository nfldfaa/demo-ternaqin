"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, QrCode } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, Card, Header, Section, SimNote, inputCls } from "@/components/ui";
import { TernakAvatar } from "@/components/bits";
import { tgl } from "@/lib/util";

export default function Pindai() {
  const router = useRouter();
  const st = useStore();
  const [kode, setKode] = useState("");
  const [memindai, setMemindai] = useState(false);
  const buka = (k: string) => router.push(`/q/${encodeURIComponent(k.trim().toUpperCase())}`);

  const label = [...st.label].sort((a, b) => b.terbit - a.terbit);
  const ternak = st.ternak.filter((t) => !["dipotong"].includes(t.status)).slice(0, 4);

  return (
    <div>
      <Header title="Pindai QR" sub="Lihat asal-usul ternak atau daging" back />
      <div className="relative mb-4 grid aspect-square place-items-center overflow-hidden rounded-3xl bg-[#0b0d0b]">
        <div className="absolute inset-10 rounded-2xl border-2 border-dashed border-emerald-400/70" />
        {memindai && <div className="absolute inset-x-10 top-1/2 h-0.5 animate-pulse bg-emerald-400" />}
        <div className="relative text-center text-stone-300">
          <QrCode size={48} className="mx-auto mb-2 text-emerald-400" />
          <div className="text-sm">{memindai ? "Arahkan ke QR…" : "Kamera simulasi"}</div>
        </div>
      </div>
      <Button full onClick={() => { setMemindai(true); setTimeout(() => buka(label[0]?.id ?? "LI-0001"), 1200); }}><Camera size={18} />Pindai contoh label daging</Button>
      <div className="mt-3 flex gap-2">
        <input className={inputCls} value={kode} onChange={(e) => setKode(e.target.value)} placeholder="Ketik kode, mis. LI-0001 atau TQ-SR-0001" onKeyDown={(e) => e.key === "Enter" && kode && buka(kode)} />
        <Button variant="outline" disabled={!kode} onClick={() => buka(kode)}>Buka</Button>
      </div>
      <div className="mt-3"><SimNote>Di demo ini kamera tidak dipakai. Pilih contoh di bawah atau ketik kodenya.</SimNote></div>

      <Section title="Label daging" className="mt-6">
        <div className="space-y-2">
          {label.map((l) => {
            const t = st.ternak.find((x) => x.id === l.ternakId);
            return (
              <Card key={l.id} href={`/q/${l.id}`} className="!p-3 flex items-center gap-3">
                {t && <TernakAvatar t={t} size={40} />}
                <div className="flex-1 min-w-0"><div className="font-semibold text-sm">{l.id} · {t?.nama}</div><div className="text-xs text-stone-500">Terbit {tgl(l.terbit)} · {l.bagian.length} bagian</div></div>
              </Card>
            );
          })}
        </div>
      </Section>
      <Section title="QR ternak hidup">
        <div className="grid grid-cols-2 gap-2">
          {ternak.map((t) => (
            <Card key={t.id} href={`/q/${t.id}`} className="!p-3 flex items-center gap-2">
              <TernakAvatar t={t} size={34} />
              <div className="min-w-0"><div className="text-sm font-semibold truncate">{t.nama}</div><div className="text-[11px] text-stone-500">{t.id}</div></div>
            </Card>
          ))}
        </div>
      </Section>
    </div>
  );
}
