"use client";
import { useState } from "react";
import { PackageCheck, ReceiptText } from "lucide-react";
import { stokPenjual, useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { KartuCerdas } from "@/components/cerdas";
import { Badge, Button, Card, Empty, Field, Section, Sheet, Stat, inputCls } from "@/components/ui";
import { GrafikArea, PilihPeriode, TileBatang, deretPeriode, type Periode } from "@/components/grafik";
import { kg, rupiah, rupiahRingkas, tgl } from "@/lib/util";
import type { Penyaluran } from "@/lib/types";

export default function StokPenjual() {
  const st = useStore();
  const { me, ws } = useMe();
  const [terima, setTerima] = useState<Penyaluran | null>(null);
  const [berat, setBerat] = useState("");
  const [suhu, setSuhu] = useState("3");
  const [periode, setPeriode] = useState<Periode>("1B");
  if (!ws) return null;
  const stok = stokPenjual(st, ws.id).filter((r) => r.sisa > 0.01).sort((a, b) => a.batasSimpan - b.batasSimpan);
  const datang = st.penyaluran.filter((p) => p.penerimaUsahaId === ws.id && p.status === "dikirim");
  const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
  const omzet = st.penjualan.filter((j) => j.usahaId === ws.id && j.waktu >= hariIni.getTime()).reduce((a, j) => a + j.total, 0);
  const totalKg = stok.reduce((a, r) => a + r.sisa, 0);
  const bolehUang = me?.lapis !== "pekerja";
  const omzetPeriode = st.penjualan.filter((j) => j.usahaId === ws.id).reduce((a, j) => a + j.total, 0);
  const data = deretPeriode(Math.max(bolehUang ? omzetPeriode : totalKg, 1), periode, 5, 0.6);
  const ubah = ((data[data.length - 1].nilai - data[0].nilai) / (data[0].nilai || 1)) * 100;
  const perBagian = new Map<string, number>();
  for (const r of stok) perBagian.set(r.bagian, (perBagian.get(r.bagian) ?? 0) + r.sisa);
  const bagian = [...perBagian.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([b, v], i) => ({ label: b, persen: (v / Math.max(totalKg, 1)) * 100, warna: (["oranye", "kuning", "tinta", "biru"] as const)[i] }));
  while (bagian.length < 3) bagian.push({ label: "—", persen: 0, warna: "tinta" });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <div className="min-w-0">
          <div className="text-[13px] text-stone-500 md:text-sm">{me?.nama} · {me?.peran}{me?.tugas ? ` (${me.tugas})` : ""}</div>
          <h1 className="truncate text-[26px] font-medium tracking-[-0.03em] text-stone-900 md:text-[34px]">Stok dan penjualan</h1>
        </div>
        <Button size="lg" href="/penjual/kasir" className="max-sm:w-full"><ReceiptText size={18} />Buka kasir</Button>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 md:mb-6 md:gap-4 lg:grid-cols-12">
        <section className="relative overflow-hidden rounded-[var(--radius-container)] bg-hero p-4 text-white md:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm text-white/80">{bolehUang ? "Penjualan" : "Stok daging"}</div>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <span className="angka text-[34px] leading-none md:text-[48px]">{bolehUang ? rupiah(omzetPeriode) : kg(totalKg)}</span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[13px] font-medium text-[#0b3d1f]">{ubah >= 0 ? "↗" : "↘"} {Math.abs(ubah).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</span>
              </div>
              <div className="mt-1.5 text-[13px] text-white/75">{st.penjualan.filter((j) => j.usahaId === ws.id).length} transaksi tercatat · hari ini {rupiah(omzet)}</div>
            </div>
            <PilihPeriode value={periode} onChange={setPeriode} />
          </div>
          <GrafikArea data={data} gaya="hero" tinggi={190} className="mt-4" format={(n) => bolehUang ? `${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt` : `${Math.round(n)} kg`} />
        </section>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:col-span-4">
          <Stat label="Stok daging" value={kg(totalKg)} sub={`${new Set(stok.map((r) => r.labelId)).size} label induk`} mark="hijau" />
          <Stat label="Kiriman datang" value={datang.length} sub="menunggu diterima" mark="biru" />
          <Stat label="Jual segera" value={stok.filter((r) => r.batasSimpan - Date.now() < 2 * 86400000).length} sub="mendekati batas simpan" mark="merah" tone={stok.some((r) => r.batasSimpan < Date.now()) ? "merah" : undefined} />
          <Stat label="Hari ini" value={bolehUang ? rupiahRingkas(omzet) : st.penjualan.filter((j) => j.usahaId === ws.id && j.waktu >= hariIni.getTime()).length} sub={bolehUang ? "penjualan kasir" : "transaksi"} mark="kuning" />
          <section className="col-span-2 rounded-[24px] border border-line bg-panel p-4">
            <div className="mb-3 text-[13px] text-stone-500">Stok per bagian</div>
            <TileBatang items={bagian} tinggi={110} />
          </section>
        </div>
      </div>

      {datang.length > 0 && (
        <Section title="Kiriman menunggu diterima">
          <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
            {datang.map((p) => (
              <Card key={p.id} className="!p-3 flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tile-blue text-white"><PackageCheck size={18} /></span>
                <div className="min-w-0 flex-1"><div className="font-semibold text-sm">{p.bagian} · {kg(p.berat)}</div><div className="text-xs text-stone-500">Label {p.labelId} · dari {st.usaha.find((u) => u.id === p.dariUsahaId)?.nama}</div></div>
                <Button size="sm" onClick={() => { setTerima(p); setBerat(String(p.berat)); }}>Terima</Button>
              </Card>
            ))}
          </div>
        </Section>
      )}

      <Section title="Perlu perhatian"><KartuCerdas usahaId={ws.id} max={3} /></Section>

      <Section title="Stok per label induk">
        {stok.length === 0 ? <Empty>Stok kosong.</Empty> : (
          <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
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
            {Number(berat) < terima.berat * 0.98 && <div className="mb-3 rounded-[16px] bg-amber-50 px-3 py-2 text-sm text-amber-800">Kurang {(terima.berat - Number(berat)).toFixed(1)} kg ({(((terima.berat - Number(berat)) / terima.berat) * 100).toFixed(1)}%). RPH akan menerima pemberitahuan.</div>}
            <Button full disabled={!berat} onClick={() => { st.terimaPenyaluran(terima.id, Number(berat), Number(suhu)); setTerima(null); }}>Terima dan tambah ke stok</Button>
          </>
        )}
      </Sheet>
    </div>
  );
}
