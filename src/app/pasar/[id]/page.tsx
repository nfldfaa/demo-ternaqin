"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ExternalLink, MapPin } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Badge, Button, Card, Empty, Field, Header, Row, Section, Sheet, SimNote, inputCls } from "@/components/ui";
import { TernakAvatar } from "@/components/bits";
import { LabelCatatan } from "@/components/catatan";
import { biayaLayanan, relatif, rupiah, umur } from "@/lib/util";

export default function DetailPasar() {
  const { id } = useParams<{ id: string }>();
  const st = useStore();
  const { me } = useMe();
  const router = useRouter();
  const [mode, setMode] = useState<"beli" | "tawar" | null>(null);
  const [harga, setHarga] = useState("");
  const [titip, setTitip] = useState(false);
  const [hari, setHari] = useState("14");
  const t = st.ternak.find((x) => x.id === id);
  if (!t) return <Empty>Ternak tidak ditemukan.</Empty>;
  const u = st.usaha.find((x) => x.id === t.pemegangId)!;
  const catatan = st.catatan.filter((c) => c.ternakId === t.id && ["disetujui", "disetujui_sendiri"].includes(c.status)).sort((a, b) => b.waktu - a.waktu);
  const tawaranSaya = st.tawaran.find((w) => w.ternakId === t.id && w.pembeliId === me?.id && w.status === "terbuka");
  const jumlahTawar = st.tawaran.filter((w) => w.ternakId === t.id && w.status === "terbuka").length;
  const titipHari = titip ? Math.min(30, Math.max(1, Number(hari) || 1)) : undefined;
  const rawat = titipHari && !t.gratisRawat ? (t.tarifRawat ?? 0) * titipHari : 0;
  const hargaPakai = mode === "tawar" ? Number(harga) || 0 : t.harga ?? 0;
  const total = hargaPakai + rawat;
  const bisa = t.status === "siap_jual" && me && t.pemegangId !== me.usahaId;

  const lanjut = () => {
    if (mode === "beli") {
      const pid = st.beliLangsung(t.id, titipHari);
      router.push(`/pesanan/${pid}`);
    } else {
      st.ajukanTawaran(t.id, Number(harga), titipHari);
      setMode(null);
    }
  };

  return (
    <div>
      <Header title={t.nama} back="/pasar" sub={`${t.jenis} ${t.ras} · ${t.id}`} />
      <div className="grid place-items-center rounded-2xl py-8 mb-3" style={{ background: `linear-gradient(135deg, ${t.warna}22, ${t.warna}66)` }}><TernakAvatar t={t} size={96} /></div>
      <div className="flex items-end justify-between mb-3">
        <div><div className="text-xs text-stone-500">Harga pasang</div><div className="text-2xl font-bold">{rupiah(t.harga ?? 0)}</div></div>
        <div className="text-right text-xs text-stone-500">{jumlahTawar} tawaran terbuka</div>
      </div>
      <Card className="mb-4">
        <Row label="Kelamin" value={t.kelamin} />
        <Row label="Umur" value={umur(t.lahir)} />
        <Row label="Bobot" value={`${t.bobot} kg (${relatif(t.tanggalTimbang)})`} />
        <Row label="Penjual" value={<span className="inline-flex items-center gap-1">{u.nama} <Badge tone="hijau">{u.rekamJejak}</Badge></span>} />
        <Row label="Lokasi" value={<span className="inline-flex items-center gap-1"><MapPin size={12} />{u.kota}</span>} />
        <Row label="Titip" value={t.bolehTitip ? (t.gratisRawat ? "Boleh, gratis rawat" : `Boleh, ${rupiah(t.tarifRawat ?? 0)}/hari`) : "Tidak"} />
      </Card>
      <Button variant="ghost" size="sm" href={`/q/${t.id}`}><ExternalLink size={14} />Lihat halaman QR lengkap</Button>

      <Section title={`Catatan terbaru (${catatan.length})`} className="mt-4">
        <div className="space-y-2">{catatan.slice(0, 5).map((c) => <LabelCatatan key={c.id} c={c} publik />)}</div>
      </Section>

      {tawaranSaya && <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-900">Tawaran Anda {rupiah(tawaranSaya.harga)}{tawaranSaya.titipHari ? `, titip ${tawaranSaya.titipHari} hari` : ""} menunggu jawaban penjual. <button className="font-semibold underline" onClick={() => st.tarikTawaran(tawaranSaya.id)}>Tarik</button></div>}

      {bisa ? (
        <div className="sticky bottom-20 md:bottom-4 grid grid-cols-2 gap-2 bg-stone-50/90 py-2 backdrop-blur">
          <Button variant="outline" onClick={() => { setHarga(String(tawaranSaya?.harga ?? "")); setMode("tawar"); }}>{tawaranSaya ? "Ganti tawaran" : "Tawar"}</Button>
          <Button onClick={() => setMode("beli")}>Beli {rupiah(t.harga ?? 0)}</Button>
        </div>
      ) : (
        <p className="text-center text-sm text-stone-500">{me ? (t.pemegangId === me.usahaId ? "Ini ternak usaha Anda." : "Ternak ini sedang tidak dijual.") : "Masuk sebagai pembeli untuk membeli."}</p>
      )}

      <Sheet open={!!mode} onClose={() => setMode(null)} title={mode === "beli" ? "Beli dengan harga pasang" : "Ajukan tawaran"}>
        {mode === "tawar" && <Field label="Harga tawaran (Rp)" hint="Tidak ada batas jumlah tawaran. Penjual bisa menerima kapan saja."><input type="number" inputMode="numeric" className={inputCls} value={harga} onChange={(e) => setHarga(e.target.value)} /></Field>}
        {t.bolehTitip && (
          <div className="rounded-xl bg-stone-50 p-3 mb-3">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={titip} onChange={(e) => setTitip(e.target.checked)} /> Titipkan dulu di peternakan</label>
            {titip && <Field label="Lama titip (hari, maks. 30)"><input type="number" className={inputCls + " mt-2"} value={hari} onChange={(e) => setHari(e.target.value)} /></Field>}
          </div>
        )}
        <Card className="mb-3 !p-3">
          <Row label="Harga ternak" value={rupiah(hargaPakai)} />
          {titipHari && <Row label={`Biaya rawat ${titipHari} hari`} value={t.gratisRawat ? "Gratis" : rupiah(rawat)} />}
          <Row label="Total dibayar" value={<b>{rupiah(total)}</b>} />
          <Row label="Biaya layanan (ditanggung penjual)" value={rupiah(biayaLayanan(total))} />
        </Card>
        {titipHari && <p className="text-xs text-stone-600 mb-3">Saat titip, 90% harga dilepas ke penjual di awal. Sisanya ditahan sebagai dana jaminan: tiap hari tanpa catatan pakan, 1/30 dana jaminan dikembalikan kepada Anda.</p>}
        <SimNote>Pembayaran lewat Virtual Account DOKU. Dana ditahan sampai Anda memindai QR ternak di gerbang.</SimNote>
        <div className="mt-4"><Button full onClick={lanjut} disabled={mode === "tawar" && !harga}>{mode === "beli" ? "Buat pesanan" : "Kirim tawaran"}</Button></div>
      </Sheet>
    </div>
  );
}
