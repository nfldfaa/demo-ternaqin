"use client";
import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Badge, Button, Card, Empty, Header, Row, Section, Sheet, Stat, Tabs, inputCls } from "@/components/ui";
import { relatif, rupiah, tglJam } from "@/lib/util";

type Tab = "peringatan" | "laporan" | "sengketa" | "angkur";

export default function Tim() {
  const st = useStore();
  const [tab, setTab] = useState<Tab>("peringatan");
  const [tindak, setTindak] = useState<string | null>(null);
  const [teks, setTeks] = useState("");

  const per = [...st.peringatan].sort((a, b) => b.waktu - a.waktu);
  const lap = [...st.laporan].sort((a, b) => b.waktu - a.waktu);
  const sgk = [...st.sengketa].sort((a, b) => b.waktu - a.waktu);
  const ang = [...st.angkur].sort((a, b) => b.waktu - a.waktu);
  const belumDiangkur = st.label.filter((l) => !l.tx).length;

  return (
    <div>
      <Header title="Panel Admin TernaQin" sub="Pengawasan data, laporan, dan sengketa di seluruh platform" />
      <div className="grid grid-cols-2 gap-2 mb-2 lg:grid-cols-4 lg:gap-3">
        <Stat label="Usaha terdaftar" value={st.usaha.length} sub={`${st.usaha.filter((u) => u.jenis === "peternakan").length} peternakan · ${st.usaha.filter((u) => u.jenis === "rph").length} RPH · ${st.usaha.filter((u) => u.jenis === "penjual").length} penjual`} />
        <Stat label="Pengguna" value={st.persona.filter((p) => p.lapis !== "tim").length} sub={`${st.persona.filter((p) => p.lapis === "pembeli").length} pembeli`} />
        <Stat label="Label induk" value={st.label.length} sub={`${belumDiangkur} belum diangkur`} />
        <Stat label="Dana ditahan" value={rupiah(st.pesanan.reduce((a, p) => a + p.danaDitahan, 0))} tone="hijau" />
      </div>
      <div className="grid grid-cols-3 gap-2 mb-4 lg:gap-3">
        <Stat label="Peringatan" value={per.filter((x) => x.status === "terbuka").length} tone="kuning" />
        <Stat label="Laporan baru" value={lap.filter((x) => x.status === "baru").length} tone="merah" />
        <Stat label="Sengketa" value={sgk.filter((x) => x.status === "terbuka").length} />
      </div>
      <Tabs value={tab} onChange={setTab} items={[
        { v: "peringatan", label: "Peringatan" },
        { v: "laporan", label: "Laporan", n: lap.filter((x) => x.status === "baru").length },
        { v: "sengketa", label: "Sengketa", n: sgk.filter((x) => x.status === "terbuka").length },
        { v: "angkur", label: "Polygon" },
      ]} />

      {tab === "peringatan" && (
        <div className="grid gap-2 lg:grid-cols-2">
          {per.length === 0 && <Empty>Tidak ada peringatan.</Empty>}
          {per.map((w) => (
            <Card key={w.id}>
              <div className="flex justify-between gap-2"><div className="font-semibold">{w.judul}</div>{w.status === "terbuka" ? <Badge tone="kuning">Terbuka</Badge> : <Badge tone="hijau">Selesai</Badge>}</div>
              <p className="text-sm text-stone-600 mt-1">{w.isi}</p>
              <div className="text-xs text-stone-500 mt-1">{w.usahaIds.map((u) => st.usaha.find((x) => x.id === u)?.nama).join(" · ")} · {relatif(w.waktu)}</div>
              {w.tindakan && <div className="mt-2 rounded-xl bg-stone-100 px-3 py-2 text-sm">Tindakan: {w.tindakan}</div>}
              {w.status === "terbuka" && <Button size="sm" variant="secondary" className="mt-3" onClick={() => { setTindak(w.id); setTeks(""); }}>Catat tindakan</Button>}
            </Card>
          ))}
        </div>
      )}

      {tab === "laporan" && (
        <div className="grid gap-2 lg:grid-cols-2">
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
        <div className="grid gap-2 lg:grid-cols-2">
          {sgk.length === 0 && <Empty>Belum ada sengketa. Coba buka sengketa dari halaman pesanan sebagai pembeli.</Empty>}
          {sgk.map((d) => {
            const p = st.pesanan.find((x) => x.id === d.pesananId);
            return (
              <Card key={d.id}>
                <div className="flex justify-between gap-2"><Link href={`/pesanan/${d.pesananId}`} className="font-semibold underline decoration-stone-300">Pesanan {d.pesananId}</Link><Badge tone={d.status === "terbuka" ? "merah" : "hijau"}>{d.status === "terbuka" ? "Terbuka" : "Diputus"}</Badge></div>
                <p className="text-sm mt-1">{d.alasan}</p>
                {p && <Row label="Dana ditahan" value={rupiah(p.danaDitahan)} />}
                {d.putusan && <div className="mt-2 rounded-xl bg-stone-100 px-3 py-2 text-sm">{d.putusan} · {d.petugas}</div>}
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
