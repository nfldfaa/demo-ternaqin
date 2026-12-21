"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { Download, ExternalLink } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Badge, Button, Card, Empty, Field, Header, Row, Section, Sheet, inputCls } from "@/components/ui";
import { QR, unduhQR } from "@/components/bits";
import { kg, tgl, tglJam } from "@/lib/util";

const TEMPAT = ["Toko daging", "Pasar", "Rumah makan", "Katering", "Pengolah (bakso, sosis)", "Lainnya"];
const SIMPAN: [string, number][] = [["Dingin 0–4°C", 4], ["Beku −18°C", 90], ["Suhu ruang, jual hari itu", 1], ["Garam kering", 120]];

export default function DetailLabel() {
  const { id } = useParams<{ id: string }>();
  const st = useStore();
  const { me } = useMe();
  const [buka, setBuka] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [f, setF] = useState({ penerima: st.usaha.find((u) => u.jenis === "penjual")?.id ?? "", nama: "", jenisTempat: "Pasar", lokasi: "", bagian: "", berat: "", simpan: 0 });
  const l = st.label.find((x) => x.id === id);
  if (!l) return <Empty>Label tidak ditemukan.</Empty>;
  const t = st.ternak.find((x) => x.id === l.ternakId)!;
  const pr = st.proses.find((x) => x.ternakId === t.id);
  const salur = st.penyaluran.filter((p) => p.labelId === l.id && p.dariUsahaId === l.rphId);
  const sisa = (b: string) => (l.bagian.find((x) => x.nama === b)?.berat ?? 0) - salur.filter((p) => p.bagian === b && p.status !== "dibatalkan").reduce((a, x) => a + x.berat, 0);
  const penerimaTerdaftar = st.usaha.filter((u) => u.jenis === "penjual");
  const bolehSalur = me?.usahaId === l.rphId;

  const kirim = () => {
    const u = st.usaha.find((x) => x.id === f.penerima);
    const [cara, hari] = SIMPAN[f.simpan];
    const e = st.salurkan(l.id, {
      penerimaUsahaId: u?.id, penerimaNama: u?.nama ?? f.nama, jenisTempat: u?.jenisTempat ?? f.jenisTempat, lokasi: u?.alamat ?? f.lokasi,
      bagian: f.bagian, berat: Number(f.berat), caraSimpan: cara, batasHari: hari,
    });
    setErr(e);
    if (!e) { setBuka(false); st.setToast(u ? `Dikirim ke ${u.nama}` : `Tercatat ke ${f.nama} (belum dikonfirmasi)`); setF({ ...f, berat: "" }); }
  };

  return (
    <div>
      <Header title={`Label ${l.id}`} back="/rph/label" sub={`${t.nama} · ${t.jenis} ${t.ras} · ${t.id}`} right={l.status === "ditinjau" ? <Badge tone="merah">Ditinjau</Badge> : undefined} />
      <Card className="flex gap-4 items-center mb-3">
        <div data-qr={l.id}><QR code={l.id} size={120} /></div>
        <div className="flex-1 space-y-2">
          <div className="text-xs text-stone-500">Cetak dan tempel di setiap kemasan. Penjual memasang QR yang sama di tempat jualan.</div>
          <Button size="sm" variant="outline" full onClick={() => unduhQR(l.id)}><Download size={15} />Unduh QR</Button>
          <Button size="sm" variant="ghost" full href={`/q/${l.id}`}><ExternalLink size={15} />Lihat sebagai pembeli</Button>
        </div>
      </Card>
      {l.tanda && <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-900">Tanda pada label: <b>{l.tanda}</b></div>}
      {!l.kebersihanOk && <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-900">Kebersihan giliran ini belum dicatat saat label terbit.</div>}

      <Section title="Data pemotongan">
        <Card>
          <Row label="Terbit" value={tglJam(l.terbit)} />
          <Row label="Juru sembelih" value={l.juruSembelih} />
          {pr && <Row label="Berat hidup / karkas" value={`${pr.beratTerima} kg / ${pr.beratKarkas} kg (${pr.hasilKarkas}%)`} />}
          <Row label="Total bagian" value={kg(l.total)} />
          <Row label="Sidik data" value={<span className="font-mono text-[11px]">{l.hash.slice(0, 18)}…</span>} />
          <Row label="Polygon" value={l.tx ? <Badge tone="ungu">Blok {l.blok?.toLocaleString("id-ID")}</Badge> : <Badge>Antre angkur mingguan</Badge>} />
        </Card>
      </Section>

      <Section title="Sisa per bagian" action={bolehSalur ? <Button size="sm" onClick={() => { setF({ ...f, bagian: l.bagian.find((b) => sisa(b.nama) > 0)?.nama ?? "" }); setBuka(true); }}>Salurkan</Button> : undefined}>
        <Card className="!p-0 divide-y divide-line">
          {l.bagian.map((b) => {
            const s = Math.round(sisa(b.nama) * 10) / 10;
            return (
              <div key={b.nama} className="flex items-center justify-between px-3 py-2 text-sm">
                <span>{b.nama}</span>
                <span className="text-right"><span className={s > 0 ? "font-semibold" : "text-stone-400"}>{kg(s)}</span> <span className="text-xs text-stone-400">/ {kg(b.berat)}</span></span>
              </div>
            );
          })}
        </Card>
      </Section>

      <Section title={`Penyaluran (${salur.length})`}>
        <div className="space-y-2">
          {salur.map((p) => (
            <Card key={p.id} className="!p-3">
              <div className="flex justify-between gap-2">
                <div><div className="font-semibold text-sm">{p.penerimaNama}</div><div className="text-xs text-stone-500">{p.jenisTempat} · {p.lokasi}</div><div className="text-xs mt-1">{p.bagian} · <b>{kg(p.berat)}</b> · {p.caraSimpan} · batas {tgl(p.batasSimpan)}</div></div>
                <div className="text-right">
                  {p.status === "diterima" && <Badge tone="hijau">Diterima {p.beratDiterima} kg</Badge>}
                  {p.status === "dikirim" && <Badge tone="biru">Dikirim</Badge>}
                  {p.status === "belum_dikonfirmasi" && <Badge tone="kuning">Belum dikonfirmasi</Badge>}
                  {p.status === "dibatalkan" && <Badge>Dibatalkan</Badge>}
                  {bolehSalur && ["dikirim", "belum_dikonfirmasi"].includes(p.status) && <button className="block ml-auto mt-1 text-[11px] text-red-600" onClick={() => st.batalPenyaluran(p.id)}>Batalkan</button>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Sheet open={buka} onClose={() => setBuka(false)} title="Salurkan bagian">
        <Field label="Penerima">
          <select className={inputCls} value={f.penerima} onChange={(e) => setF({ ...f, penerima: e.target.value })}>
            {penerimaTerdaftar.map((u) => <option key={u.id} value={u.id}>{u.nama} (punya akun)</option>)}
            <option value="">Penerima tanpa akun TernaQin</option>
          </select>
        </Field>
        {!f.penerima && (
          <>
            <Field label="Nama penerima"><input className={inputCls} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} placeholder="contoh: Lapak Pak Udin" /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Jenis tempat"><select className={inputCls} value={f.jenisTempat} onChange={(e) => setF({ ...f, jenisTempat: e.target.value })}>{TEMPAT.map((x) => <option key={x}>{x}</option>)}</select></Field>
              <Field label="Lokasi"><input className={inputCls} value={f.lokasi} onChange={(e) => setF({ ...f, lokasi: e.target.value })} placeholder="Pasar Peterongan" /></Field>
            </div>
            <p className="text-xs text-amber-700 mb-3">Penerima tanpa akun tampil sebagai &quot;belum dikonfirmasi&quot; di halaman QR.</p>
          </>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Field label="Bagian"><select className={inputCls} value={f.bagian} onChange={(e) => setF({ ...f, bagian: e.target.value })}>{l.bagian.map((b) => <option key={b.nama} value={b.nama}>{b.nama} (sisa {Math.round(sisa(b.nama) * 10) / 10})</option>)}</select></Field>
          <Field label="Berat (kg)"><input type="number" inputMode="decimal" className={inputCls} value={f.berat} onChange={(e) => setF({ ...f, berat: e.target.value })} /></Field>
        </div>
        <Field label="Cara simpan"><select className={inputCls} value={f.simpan} onChange={(e) => setF({ ...f, simpan: Number(e.target.value) })}>{SIMPAN.map(([c, h], i) => <option key={c} value={i}>{c} · batas {h} hari</option>)}</select></Field>
        {err && <div className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
        <Button full disabled={!f.bagian || !f.berat || (!f.penerima && !f.nama)} onClick={kirim}>Catat penyaluran</Button>
      </Sheet>
    </div>
  );
}
