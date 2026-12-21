"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { Download, ExternalLink, Scissors, Tag } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { boleh } from "@/lib/rbac";
import { Badge, Button, Card, Empty, Field, Header, Row, Section, Sheet, SimNote, inputCls } from "@/components/ui";
import { QR, StatusBadge, TernakAvatar, unduhQR } from "@/components/bits";
import { LabelCatatan } from "@/components/catatan";
import { HARI, cx, relatif, rupiah, tgl, umur } from "@/lib/util";

export default function DetailTernak() {
  const { id } = useParams<{ id: string }>();
  const st = useStore();
  const { me, ws } = useMe();
  const [jual, setJual] = useState(false);
  const [potong, setPotong] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const t = st.ternak.find((x) => x.id === id);
  const [f, setF] = useState({ harga: String(t?.harga ?? ""), bolehTitip: false, tarifRawat: "35000", gratisRawat: false });
  const [rphPilih, setRphPilih] = useState<string | null>(null);
  const rphList = st.usaha.filter((u) => u.jenis === "rph");
  const rphTujuan = rphList.find((u) => u.id === rphPilih) ?? rphList[0];
  if (!t) return <Empty>Ternak {id} tidak ditemukan.</Empty>;

  const catatan = st.catatan.filter((c) => c.ternakId === t.id).sort((a, b) => b.waktu - a.waktu);
  const bolehKelola = boleh(me, ws?.jenis, "trade.listing.manage");
  const pemilikLain = t.pemilikId !== t.pemegangId;
  const henti = t.masaHentiSampai && t.masaHentiSampai > Date.now();
  const pesanan = st.pesanan.find((p) => p.ternakId === t.id && !["batal"].includes(p.status));
  const label = st.label.find((l) => l.ternakId === t.id);

  const simpanJual = () => {
    const e = st.tandaiSiapJual(t.id, { harga: Number(f.harga), bolehTitip: f.bolehTitip, tarifRawat: Number(f.tarifRawat), gratisRawat: f.gratisRawat });
    setErr(e);
    if (!e) { setJual(false); st.setToast(`${t.nama} tampil di pasar`); }
  };

  return (
    <div>
      <Header title={t.nama} back="/peternakan/ternak" sub={`${t.jenis} ${t.ras} · ${t.id}`} right={<StatusBadge s={t.status} />} />

      <Card className="flex gap-4 items-center">
        <div data-qr={t.id}><QR code={t.id} size={112} /></div>
        <div className="flex-1 space-y-2">
          <TernakAvatar t={t} size={36} />
          <Button size="sm" variant="outline" full onClick={() => unduhQR(t.id)}><Download size={15} />Unduh QR</Button>
          <Button size="sm" variant="ghost" full href={`/q/${t.id}`}><ExternalLink size={15} />Halaman publik</Button>
        </div>
      </Card>

      {t.menungguSetuju && <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">Didaftarkan oleh pekerja lapangan dan menunggu persetujuan Pemilik atau Manajer Kandang di menu Catatan.</div>}
      {henti && <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">💊 Masa henti obat sampai {tgl(t.masaHentiSampai!)}. Belum boleh dijual atau dikirim ke Rumah Potong.</div>}
      {t.betinaProduktif && <div className="mt-3 rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-sm text-sky-800">🛡️ Betina produktif. Dilindungi dari pemotongan kecuali ada surat dokter hewan.</div>}
      {pemilikLain && <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-900">Titipan milik <b>{t.pemilikNama}</b>. Catat pakan setiap hari: hari tanpa catatan mengurangi dana jaminan.</div>}

      <Section title="Data ternak" className="mt-4">
        <Card>
          <Row label="Kelamin" value={`${t.kelamin}${t.betinaProduktif ? " (produktif)" : ""}`} />
          <Row label="Umur" value={umur(t.lahir)} />
          <Row label="Bobot terakhir" value={`${t.bobot} kg · ${relatif(t.tanggalTimbang)}`} />
          <Row label="Kandang" value={t.kandang} />
          <Row label="Pemilik" value={t.pemilikNama} />
          {t.harga && ["siap_jual", "dalam_proses"].includes(t.status) && <Row label="Harga pasang" value={rupiah(t.harga)} />}
          {t.bolehTitip && t.status === "siap_jual" && <Row label="Titip" value={t.gratisRawat ? "Boleh, gratis rawat" : `Boleh, ${rupiah(t.tarifRawat ?? 0)}/hari`} />}
          {label && <Row label="Label induk" value={<a className="text-emerald-700 underline" href={`/q/${label.id}`}>{label.id}</a>} />}
        </Card>
      </Section>

      <div className="grid grid-cols-2 gap-2 mb-6">
        <Button variant="secondary" href={`/peternakan/catatan?ternak=${t.id}`}>Catat kegiatan</Button>
        {bolehKelola && t.status === "aktif" && <Button onClick={() => setJual(true)}><Tag size={16} />Tandai siap jual</Button>}
        {bolehKelola && t.status === "siap_jual" && <Button variant="outline" onClick={() => { st.batalJual(t.id); st.setToast("Dihapus dari pasar"); }}>Batal jual</Button>}
        {bolehKelola && (t.status === "aktif" || (t.status === "titipan")) && <Button variant="outline" onClick={() => setPotong(true)}><Scissors size={16} />Kirim jasa potong</Button>}
        {pesanan && <Button variant="outline" href={`/pesanan/${pesanan.id}`}>Lihat pesanan {pesanan.id}</Button>}
      </div>

      <Section title={`Riwayat catatan (${catatan.length})`}>
        <div className="space-y-2">
          {catatan.slice(0, 30).map((c) => <LabelCatatan key={c.id} c={c} />)}
        </div>
      </Section>

      <Sheet open={jual} onClose={() => setJual(false)} title={`Jual ${t.nama}`}>
        <Field label="Harga pasang (Rp)" hint="Pembeli bisa langsung beli di harga ini atau mengajukan tawaran.">
          <input type="number" inputMode="numeric" className={inputCls} value={f.harga} onChange={(e) => setF({ ...f, harga: e.target.value })} />
        </Field>
        <label className="flex items-center gap-2 text-sm mb-2"><input type="checkbox" checked={f.bolehTitip} onChange={(e) => setF({ ...f, bolehTitip: e.target.checked })} /> Pembeli boleh menitipkan sampai 30 hari</label>
        {f.bolehTitip && (
          <div className="rounded-xl bg-stone-50 p-3 mb-3">
            <label className="flex items-center gap-2 text-sm mb-2"><input type="checkbox" checked={f.gratisRawat} onChange={(e) => setF({ ...f, gratisRawat: e.target.checked })} /> Gratis biaya rawat</label>
            {!f.gratisRawat && <Field label="Tarif rawat per hari (Rp)"><input type="number" className={inputCls} value={f.tarifRawat} onChange={(e) => setF({ ...f, tarifRawat: e.target.value })} /></Field>}
            <p className="text-xs text-stone-500">Titip hanya untuk ternak dengan catatan minimal 14 hari. Ternak ini tercatat sejak {tgl(t.dibuat)} ({Math.floor((Date.now() - t.dibuat) / HARI)} hari).</p>
          </div>
        )}
        {err && <div className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
        <Button full onClick={simpanJual} disabled={!f.harga}>Tampilkan di pasar</Button>
      </Sheet>

      <Sheet open={potong} onClose={() => setPotong(false)} title="Kirim untuk jasa potong">
        <p className="text-sm text-stone-600 mb-3">Ternak tetap milik {t.pemilikNama}. RPH memotong, menerbitkan label induk, dan menyalurkan hasilnya sesuai permintaan pemilik.</p>
        {rphList.length === 0 && <p className="mb-3 rounded-xl bg-panel-2 px-3 py-2.5 text-sm text-stone-600">Belum ada Rumah Potong yang terdaftar di TernaQin.</p>}
        <div className="mb-3 space-y-1.5">
          {rphList.map((u) => (
            <button key={u.id} onClick={() => setRphPilih(u.id)} className={cx("w-full rounded-[var(--radius-component)] border p-3 text-left", rphTujuan?.id === u.id ? "border-emerald-500 bg-emerald-50" : "border-line bg-panel-2")}>
              <div className="text-sm font-semibold text-stone-900">{u.nama}</div>
              <div className="text-xs text-stone-500">{u.alamat}{u.halal ? " · Halal" : ""} {u.rekamJejak ? <Badge tone="hijau">Rekam jejak {u.rekamJejak}</Badge> : null}</div>
            </button>
          ))}
        </div>
        <SimNote>Jasa potong dibayar langsung ke RPH.</SimNote>
        <div className="mt-4"><Button full disabled={!rphTujuan} onClick={() => { if (rphTujuan) st.kirimJasaPotong(t.id, rphTujuan.id); setPotong(false); }}>{rphTujuan ? `Kirim ke ${rphTujuan.nama}` : "Kirim ke RPH"}</Button></div>
      </Sheet>
    </div>
  );
}
