"use client";
import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Badge, Button, Card, Empty, Row, Section, Sheet, Stat, Tabs, inputCls } from "@/components/ui";
import { GrafikArea, PilihPeriode, TileBatang, deretPeriode, type Periode } from "@/components/grafik";
import { relatif, rupiah, tglJam } from "@/lib/util";

type Tab = "peringatan" | "laporan" | "sengketa" | "angkur";

export default function Tim() {
  const st = useStore();
  const [tab, setTab] = useState<Tab>("peringatan");
  const [tindak, setTindak] = useState<string | null>(null);
  const [teks, setTeks] = useState("");
  const [periode, setPeriode] = useState<Periode>("1B");

  const per = [...st.peringatan].sort((a, b) => b.waktu - a.waktu);
  const lap = [...st.laporan].sort((a, b) => b.waktu - a.waktu);
  const sgk = [...st.sengketa].sort((a, b) => b.waktu - a.waktu);
  const ang = [...st.angkur].sort((a, b) => b.waktu - a.waktu);
  const belumDiangkur = st.label.filter((l) => !l.tx).length;
  const ditahan = st.pesanan.reduce((a, p) => a + p.danaDitahan, 0);
  const dilepas = st.pesanan.reduce((a, p) => a + p.danaDilepas, 0);
  const data = deretPeriode(Math.max(ditahan, 1), periode, 17, 0.7);
  const ubah = ((data[data.length - 1].nilai - data[0].nilai) / (data[0].nilai || 1)) * 100;

  return (
    <div>
      <div className="mb-4 md:mb-6">
        <div className="text-[13px] text-stone-500 md:text-sm">Pengawasan data, laporan, dan sengketa di seluruh platform</div>
        <h1 className="text-[26px] font-medium tracking-[-0.03em] text-stone-900 md:text-[34px]">Panel Admin TernaQin</h1>
      </div>
      <div className="mb-4 grid grid-cols-1 gap-3 md:mb-6 md:gap-4 lg:grid-cols-12">
        <section className="relative overflow-hidden rounded-[var(--radius-container)] bg-hero p-4 text-white md:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm text-white/80">Dana ditahan di DOKU</div>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <span className="angka text-[34px] leading-none md:text-[48px]">{rupiah(ditahan)}</span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[13px] font-medium text-[#0b3d1f]">{ubah >= 0 ? "↗" : "↘"} {Math.abs(ubah).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</span>
              </div>
              <div className="mt-1.5 text-[13px] text-white/75">{st.pesanan.length} pesanan · {rupiah(dilepas)} sudah dilepas ke penjual</div>
            </div>
            <PilihPeriode value={periode} onChange={setPeriode} />
          </div>
          <GrafikArea data={data} gaya="hero" tinggi={190} className="mt-4" format={(n) => `${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 0 })} jt`} />
        </section>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:col-span-4">
          <Stat label="Usaha terdaftar" value={st.usaha.length} sub={`${st.usaha.filter((u) => u.jenis === "peternakan").length} peternakan · ${st.usaha.filter((u) => u.jenis === "rph").length} RPH · ${st.usaha.filter((u) => u.jenis === "penjual").length} penjual`} mark="hijau" />
          <Stat label="Pengguna" value={st.persona.filter((p) => p.lapis !== "tim").length} sub={`${st.persona.filter((p) => p.lapis === "pembeli").length} pembeli`} mark="biru" />
          <Stat label="Label induk" value={st.label.length} sub={`${belumDiangkur} belum diangkur`} mark="kuning" />
          <Stat label="Laporan baru" value={lap.filter((x) => x.status === "baru").length} sub={`${per.filter((x) => x.status === "terbuka").length} peringatan · ${sgk.filter((x) => x.status === "terbuka").length} sengketa`} mark="merah" tone={lap.some((x) => x.status === "baru") ? "merah" : undefined} />
          <section className="col-span-2 rounded-[24px] border border-line bg-panel p-4">
            <div className="mb-3 text-[13px] text-stone-500">Usaha per jenis</div>
            <TileBatang tinggi={110} items={[
              { label: "Peternakan", persen: (st.usaha.filter((u) => u.jenis === "peternakan").length / st.usaha.length) * 100, warna: "oranye" },
              { label: "RPH", persen: (st.usaha.filter((u) => u.jenis === "rph").length / st.usaha.length) * 100, warna: "kuning" },
              { label: "Penjual", persen: (st.usaha.filter((u) => u.jenis === "penjual").length / st.usaha.length) * 100, warna: "tinta" },
            ]} />
          </section>
        </div>
      </div>
      <Tabs value={tab} onChange={setTab} items={[
        { v: "peringatan", label: "Peringatan" },
        { v: "laporan", label: "Laporan", n: lap.filter((x) => x.status === "baru").length },
        { v: "sengketa", label: "Sengketa", n: sgk.filter((x) => x.status === "terbuka").length },
        { v: "angkur", label: "Polygon" },
      ]} />

      {tab === "peringatan" && (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {per.length === 0 && <Empty>Tidak ada peringatan.</Empty>}
          {per.map((w) => (
            <Card key={w.id}>
              <div className="flex justify-between gap-2"><div className="font-semibold">{w.judul}</div>{w.status === "terbuka" ? <Badge tone="kuning">Terbuka</Badge> : <Badge tone="hijau">Selesai</Badge>}</div>
              <p className="text-sm text-stone-600 mt-1">{w.isi}</p>
              <div className="text-xs text-stone-500 mt-1">{w.usahaIds.map((u) => st.usaha.find((x) => x.id === u)?.nama).join(" · ")} · {relatif(w.waktu)}</div>
              {w.tindakan && <div className="mt-2 rounded-[16px] bg-panel-2 px-3 py-2 text-sm">Tindakan: {w.tindakan}</div>}
              {w.status === "terbuka" && <Button size="sm" variant="secondary" className="mt-3" onClick={() => { setTindak(w.id); setTeks(""); }}>Catat tindakan</Button>}
            </Card>
          ))}
        </div>
      )}

      {tab === "laporan" && (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {lap.length === 0 && <Empty>Belum ada laporan.</Empty>}
          {lap.map((l) => (
            <Card key={l.id}>
              <div className="flex justify-between gap-2"><Link href={`/q/${l.labelId}`} className="font-semibold underline decoration-stone-300">Label {l.labelId}</Link><Badge tone={l.status === "baru" ? "merah" : l.status === "ditinjau" ? "kuning" : "hijau"}>{l.status === "baru" ? "Baru" : l.status === "ditinjau" ? "Label ditinjau" : "Selesai"}</Badge></div>
              <p className="text-sm mt-1"><span className="text-stone-500">{l.pihak}:</span> {l.alasan}</p>
              <div className="text-xs text-stone-500 mt-1">Dari {l.pelapor} · {relatif(l.waktu)}</div>
              {l.status === "baru" && (
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="danger" onClick={() => st.tindakLaporan(l.id, true)}>Tandai label ditinjau</Button>
                  <Button size="sm" variant="outline" onClick={() => st.tindakLaporan(l.id, false)}>Tutup laporan</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === "sengketa" && (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {sgk.length === 0 && <Empty>Belum ada sengketa. Coba buka sengketa dari halaman pesanan sebagai pembeli.</Empty>}
          {sgk.map((d) => {
            const p = st.pesanan.find((x) => x.id === d.pesananId);
            return (
              <Card key={d.id}>
                <div className="flex justify-between gap-2"><Link href={`/pesanan/${d.pesananId}`} className="font-semibold underline decoration-stone-300">Pesanan {d.pesananId}</Link><Badge tone={d.status === "terbuka" ? "merah" : "hijau"}>{d.status === "terbuka" ? "Terbuka" : "Diputus"}</Badge></div>
                <p className="text-sm mt-1">{d.alasan}</p>
                {p && <Row label="Dana ditahan" value={rupiah(p.danaDitahan)} />}
                {d.putusan && <div className="mt-2 rounded-[16px] bg-panel-2 px-3 py-2 text-sm">{d.putusan} · {d.petugas}</div>}
                {d.status === "terbuka" && (
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => st.putusSengketa(d.id, "pembeli")}>Kembalikan ke pembeli</Button>
                    <Button size="sm" onClick={() => st.putusSengketa(d.id, "penjual")}>Lepas ke penjual</Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {tab === "angkur" && (
        <>
          <Card className="mb-3">
            <div className="font-semibold">Angkur ke Polygon</div>
            <p className="text-sm text-stone-600 mt-1">Sidik data semua catatan dirangkum dan disimpan di Polygon tiap minggu. Angkur mendesak dipakai bila ada label atau sengketa yang perlu segera dibuktikan.</p>
            <div className="mt-2 text-sm">{belumDiangkur} label belum diangkur.</div>
            <Button className="mt-3" size="sm" onClick={() => st.angkurMendesak()}>Angkur sekarang</Button>
          </Card>
          <Section title="Riwayat angkur">
            <Card className="!p-0 divide-y divide-line">
              {ang.map((a) => (
                <div key={a.id} className="px-4 py-3">
                  <div className="flex justify-between"><span className="text-sm font-semibold">{tglJam(a.waktu)}</span><Badge tone={a.jenis === "mendesak" ? "kuning" : "abu"}>{a.jenis === "mendesak" ? "Mendesak" : "Mingguan"}</Badge></div>
                  <div className="text-xs text-stone-500 mt-0.5">{a.jumlah} sidik · blok {a.blok.toLocaleString("id-ID")} · <span className="font-mono">{a.tx.slice(0, 12)}…</span></div>
                </div>
              ))}
            </Card>
          </Section>
        </>
      )}

      <Sheet open={!!tindak} onClose={() => setTindak(null)} title="Catat tindakan">
        <textarea className={inputCls + " h-24 py-2"} value={teks} onChange={(e) => setTeks(e.target.value)} placeholder="Sudah dikonfirmasi ke RPH, timbangan dikalibrasi ulang" />
        <Button full className="mt-3" disabled={!teks} onClick={() => { st.tindakPeringatan(tindak!, teks); setTindak(null); }}>Simpan</Button>
      </Sheet>
    </div>
  );
}
