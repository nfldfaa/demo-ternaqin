"use client";
import { useState } from "react";
import { BarChart3, PackageCheck, QrCode, ReceiptText } from "lucide-react";
import { stokPenjual, useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { boleh } from "@/lib/rbac";
import { KartuCerdas } from "@/components/cerdas";
import { KepalaBeranda, type AksiItem } from "@/components/beranda";
import { Badge, Button, Empty, Field, KartuJudul, Sheet, Stat, inputCls } from "@/components/ui";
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
  const bolehUang = boleh(me, ws.jenis, "sales.daily_report.view");
  const bolehKasir = boleh(me, ws.jenis, "pos.sell");
  const bolehStok = boleh(me, ws.jenis, "stock.view");
  const bolehTerima = boleh(me, ws.jenis, "distribution.receive");
  const bolehBuang = boleh(me, ws.jenis, "stock.expiry.handle");
  const omzetPeriode = st.penjualan.filter((j) => j.usahaId === ws.id).reduce((a, j) => a + j.total, 0);
  const data = deretPeriode(bolehUang ? omzetPeriode : totalKg, periode, 5, 0.6);
  const ubah = ((data[data.length - 1].nilai - data[0].nilai) / (data[0].nilai || 1)) * 100;
  const perBagian = new Map<string, number>();
  for (const r of stok) perBagian.set(r.bagian, (perBagian.get(r.bagian) ?? 0) + r.sisa);
  const bagian = [...perBagian.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([b, v], i) => ({ label: b, persen: (v / Math.max(totalKg, 1)) * 100, warna: (["oranye", "kuning", "tinta", "biru"] as const)[i] }));
  while (bagian.length < 3) bagian.push({ label: "—", persen: 0, warna: "tinta" });

  const segeraN = stok.filter((r) => r.batasSimpan - Date.now() < 2 * 86400000).length;
  const aksi: AksiItem[] = [
    ...(bolehKasir ? [{ label: "Kasir", icon: ReceiptText, href: "/penjual/kasir", utama: true, diBawah: true }] : []),
    ...(bolehTerima ? [{ label: datang.length ? `Terima (${datang.length})` : "Terima kiriman", icon: PackageCheck, onClick: () => { if (datang[0]) { setTerima(datang[0]); setBerat(String(datang[0].berat)); } else st.setToast("Belum ada kiriman datang"); } }] : []),
    { label: "Pindai label", icon: QrCode, href: "/pindai" },
    ...(bolehUang ? [{ label: "Laporan", icon: BarChart3, href: "/penjual/laporan" }] : []),
  ];

  // Dokumen: Karyawan Pengiriman tidak melihat stok. Halaman Pengiriman (delivery.handover) belum ada di prototype.
  if (!bolehStok)
    return (
      <div>
        <KepalaBeranda nama={me?.nama} aksi={aksi} />
        <Empty>Tugas Anda adalah pengiriman. Halaman Pengiriman untuk mencatat serah terima pesanan belum tersedia di prototype ini.</Empty>
      </div>
    );

  return (
    <div>
      <KepalaBeranda nama={me?.nama} aksi={aksi} />

      <div className="grid grid-cols-1 gap-3 md:gap-4 lg:grid-cols-12">
        <KartuCerdas usahaId={ws.id} max={4} className="lg:order-2 lg:col-span-4" />

        <section className="relative overflow-hidden rounded-[var(--radius-container)] bg-hero p-4 text-white md:p-6 lg:order-1 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm text-white/80">{bolehUang ? "Penjualan" : "Stok daging"}</div>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <span className="angka text-[34px] leading-none md:text-[46px]">{bolehUang ? rupiah(omzetPeriode) : kg(totalKg)}</span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[13px] font-medium text-[#0b3d1f]">{ubah >= 0 ? "↗" : "↘"} {Math.abs(ubah).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</span>
              </div>
              <div className="mt-1.5 text-[13px] text-white/75">{st.penjualan.filter((j) => j.usahaId === ws.id).length} transaksi{bolehUang ? ` · hari ini ${rupiahRingkas(omzet)}` : ""}</div>
            </div>
            <PilihPeriode value={periode} onChange={setPeriode} />
          </div>
          <GrafikArea data={data} gaya="hero" tinggi={190} className="mt-4" format={(n) => bolehUang ? `${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt` : `${Math.round(n)} kg`} />
        </section>

        <div className="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-4 lg:order-3 lg:col-span-12">
          <Stat label="Stok daging" value={kg(totalKg)} sub={`${new Set(stok.map((r) => r.labelId)).size} label`} mark="hijau" />
          <Stat label="Kiriman datang" value={datang.length} sub="belum diterima" mark="biru" />
          <Stat label="Jual segera" value={segeraN} sub="dekat batas simpan" mark="merah" tone={stok.some((r) => r.batasSimpan < Date.now()) ? "merah" : undefined} />
          <Stat label="Hari ini" value={bolehUang ? rupiahRingkas(omzet) : st.penjualan.filter((j) => j.usahaId === ws.id && j.waktu >= hariIni.getTime()).length} sub={bolehUang ? "penjualan" : "transaksi"} mark="kuning" />
        </div>

        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:order-4 lg:col-span-8">
          <KartuJudul title="Stok per label" />
          {stok.length === 0 ? <Empty>Stok kosong.</Empty> : (
            <div className="divide-y divide-line">
              {stok.map((r) => {
                const lewat = r.batasSimpan < Date.now();
                const segera = !lewat && r.batasSimpan - Date.now() < 2 * 86400000;
                return (
                  <div key={r.labelId + r.bagian} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-medium text-stone-900">{r.bagian}</div>
                      <div className="truncate text-[12px] text-stone-500"><a className="underline-offset-2 hover:underline" href={`/q/${r.labelId}`}>{r.labelId}</a> · s.d. {tgl(r.batasSimpan)}</div>
                    </div>
                    {lewat && bolehBuang ? <Button size="sm" variant="danger" onClick={() => { st.jual([{ labelId: r.labelId, bagian: r.bagian, berat: r.sisa, hargaKg: 0 }], "Dibuang (lewat batas simpan)"); st.setToast("Dicatat dibuang. Tarik QR dari etalase"); }}>Buang</Button>
                      : segera ? <Badge tone="kuning">Jual segera</Badge> : null}
                    <div className="angka w-[70px] shrink-0 text-right text-[15px] text-stone-900">{kg(r.sisa)}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:order-5 lg:col-span-4">
          <KartuJudul title="Per bagian" />
          <TileBatang items={bagian} tinggi={200} />
        </section>
      </div>

      <Sheet open={!!terima} onClose={() => setTerima(null)} title="Terima kiriman">
        {terima && (
          <>
            <p className="mb-3 text-sm text-stone-600">{terima.bagian} · label {terima.labelId} · dikirim {kg(terima.berat)}</p>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Berat ditimbang (kg)"><input type="number" inputMode="decimal" className={inputCls} value={berat} onChange={(e) => setBerat(e.target.value)} /></Field>
              <Field label="Suhu saat tiba (°C)"><input type="number" className={inputCls} value={suhu} onChange={(e) => setSuhu(e.target.value)} /></Field>
            </div>
            {Number(berat) < terima.berat * 0.98 && <div className="mb-3 rounded-[16px] bg-amber-50 px-3 py-2 text-sm text-amber-800">Kurang {(terima.berat - Number(berat)).toFixed(1)} kg ({(((terima.berat - Number(berat)) / terima.berat) * 100).toFixed(1)}%). RPH akan diberi tahu.</div>}
            <Button full disabled={!berat} onClick={() => { st.terimaPenyaluran(terima.id, Number(berat), Number(suhu)); setTerima(null); }}>Terima ke stok</Button>
          </>
        )}
      </Sheet>
    </div>
  );
}
