"use client";
import { useState } from "react";
import { PackageCheck } from "lucide-react";
import { stokPenjual, useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { KartuCerdas } from "@/components/cerdas";
import { Badge, Button, Card, Empty, Field, Header, Section, Sheet, Stat, inputCls } from "@/components/ui";
import { kg, rupiah, tgl } from "@/lib/util";
import type { Penyaluran } from "@/lib/types";

export default function StokPenjual() {
  const st = useStore();
  const { me, ws } = useMe();
  const [terima, setTerima] = useState<Penyaluran | null>(null);
  const [berat, setBerat] = useState("");
  const [suhu, setSuhu] = useState("3");
  if (!ws) return null;
  const stok = stokPenjual(st, ws.id).filter((r) => r.sisa > 0.01).sort((a, b) => a.batasSimpan - b.batasSimpan);
  const datang = st.penyaluran.filter((p) => p.penerimaUsahaId === ws.id && p.status === "dikirim");
  const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
  const omzet = st.penjualan.filter((j) => j.usahaId === ws.id && j.waktu >= hariIni.getTime()).reduce((a, j) => a + j.total, 0);
  const totalKg = stok.reduce((a, r) => a + r.sisa, 0);

  return (
    <div>
      <Header title={ws.nama} sub={`${me?.nama} · ${me?.peran}${me?.tugas ? ` (${me.tugas})` : ""}`} />
      <div className="grid grid-cols-2 gap-2 mb-4 lg:gap-3">
        <Stat label="Stok daging" value={kg(totalKg)} sub={`${new Set(stok.map((r) => r.labelId)).size} label induk`} />
        {me?.lapis !== "pekerja" ? <Stat label="Penjualan hari ini" value={rupiah(omzet)} tone="hijau" /> : <Stat label="Kiriman datang" value={datang.length} />}
      </div>

      {datang.length > 0 && (
        <Section title="Kiriman menunggu diterima">
          <div className="grid gap-2 lg:grid-cols-2">
            {datang.map((p) => (
              <Card key={p.id} className="!p-3 flex items-center gap-3 !border-sky-200 !bg-sky-50/50">
                <PackageCheck className="text-sky-700" />
                <div className="flex-1"><div className="font-semibold text-sm">{p.bagian} · {kg(p.berat)}</div><div className="text-xs text-stone-500">Label {p.labelId} · dari {st.usaha.find((u) => u.id === p.dariUsahaId)?.nama}</div></div>
                <Button size="sm" onClick={() => { setTerima(p); setBerat(String(p.berat)); }}>Terima</Button>
              </Card>
            ))}
          </div>
        </Section>
      )}

      <Section title="Perlu perhatian"><KartuCerdas usahaId={ws.id} max={3} /></Section>

      <Section title="Stok per label induk" action={<Button size="sm" href="/penjual/kasir">Buka kasir</Button>}>
        {stok.length === 0 ? <Empty>Stok kosong.</Empty> : (
          <div className="grid gap-2 lg:grid-cols-2">
            {stok.map((r) => {
              const lewat = r.batasSimpan < Date.now();
              const segera = !lewat && r.batasSimpan - Date.now() < 2 * 86400000;
              return (
                <Card key={r.labelId + r.bagian} className="!p-3">
                  <div className="flex justify-between gap-2">
                    <div><div className="font-semibold text-sm">{r.bagian}</div><div className="text-xs text-stone-500">Label <a className="underline" href={`/q/${r.labelId}`}>{r.labelId}</a> · masuk {kg(r.masuk)} · keluar {kg(r.keluar)}</div></div>
                    <div className="text-right"><div className="font-bold">{kg(r.sisa)}</div>{lewat ? <Badge tone="merah">Lewat batas</Badge> : segera ? <Badge tone="kuning">Jual segera</Badge> : <span className="text-[11px] text-stone-500">s.d. {tgl(r.batasSimpan)}</span>}</div>
                  </div>
                  {lewat && <Button size="sm" variant="danger" className="mt-2" onClick={() => { st.jual([{ labelId: r.labelId, bagian: r.bagian, berat: r.sisa, hargaKg: 0 }], "Dibuang (lewat batas simpan)"); st.setToast("Dicatat sebagai dibuang. Turunkan QR dari tempat jualan"); }}>Catat dibuang</Button>}
                </Card>
              );
            })}
          </div>
        )}
      </Section>

      <Sheet open={!!terima} onClose={() => setTerima(null)} title="Terima kiriman">
        {terima && (
          <>
            <p className="text-sm text-stone-600 mb-3">{terima.bagian} dari label {terima.labelId}. Berat dikirim {kg(terima.berat)}. Selisih lebih dari 2% dilaporkan otomatis ke RPH.</p>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Berat ditimbang (kg)"><input type="number" inputMode="decimal" className={inputCls} value={berat} onChange={(e) => setBerat(e.target.value)} /></Field>
              <Field label="Suhu saat tiba (°C)"><input type="number" className={inputCls} value={suhu} onChange={(e) => setSuhu(e.target.value)} /></Field>
            </div>
            {Number(berat) < terima.berat * 0.98 && <div className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Kurang {(terima.berat - Number(berat)).toFixed(1)} kg ({(((terima.berat - Number(berat)) / terima.berat) * 100).toFixed(1)}%). RPH akan menerima pemberitahuan.</div>}
            <Button full disabled={!berat} onClick={() => { st.terimaPenyaluran(terima.id, Number(berat), Number(suhu)); setTerima(null); }}>Terima dan tambah ke stok</Button>
          </>
        )}
      </Sheet>
    </div>
  );
}
