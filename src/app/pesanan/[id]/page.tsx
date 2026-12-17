"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { Copy, QrCode, ShieldAlert } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Button, Card, Empty, Field, Header, Row, Section, Sheet, SimNote, inputCls } from "@/components/ui";
import { TernakAvatar } from "@/components/bits";
import { StatusPesananBadge } from "@/components/pesanan";
import { cx, HARI, jam, rupiah, tgl, tglJam } from "@/lib/util";

const BANK = ["BCA", "Mandiri", "BRI", "BNI", "BSI", "Permata"];

export default function DetailPesanan() {
  const { id } = useParams<{ id: string }>();
  const st = useStore();
  const { me } = useMe();
  const [sk, setSk] = useState(false);
  const [bank, setBank] = useState("BCA");
  const [pin, setPin] = useState(false);
  const [isiPin, setIsiPin] = useState("");
  const [gerbang, setGerbang] = useState(false);
  const [akhiri, setAkhiri] = useState(false);
  const [sengketa, setSengketa] = useState(false);
  const [alasan, setAlasan] = useState("");
  const p = st.pesanan.find((x) => x.id === id);
  if (!p || !me) return <Empty>Pesanan tidak ditemukan.</Empty>;
  const t = st.ternak.find((x) => x.id === p.ternakId)!;
  const penjual = st.usaha.find((u) => u.id === p.penjualId)!;
  const pembeli = p.pembeliPersonaId === me.id || (!!me.usahaId && p.pembeliUsahaId === me.usahaId);
  const sebagaiPenjual = me.usahaId === p.penjualId;
  const pembeliRph = st.usaha.find((u) => u.id === p.pembeliUsahaId)?.jenis === "rph";
  const sisaJam = p.batasBayar ? Math.max(0, Math.round((p.batasBayar - Date.now()) / 3600000)) : 0;
  const hariTitip = p.status === "titip_berjalan" ? Math.max(0, Math.round(((p.tanggalAmbil ?? 0) - Date.now()) / HARI)) : 0;

  return (
    <div>
      <Header title={`Pesanan ${p.id}`} back sub={`${t.nama} · ${penjual.nama}`} right={<StatusPesananBadge s={p.status} />} />

      <Card className="mb-4 flex items-center gap-3">
        <TernakAvatar t={t} size={48} />
        <div className="flex-1"><div className="font-semibold">{t.nama} <span className="font-mono text-[11px] text-stone-400">{t.id}</span></div><div className="text-xs text-stone-500">{t.jenis} {t.ras} · {t.bobot} kg</div></div>
      </Card>

      {/* AKSI SESUAI TAHAP */}
      {p.status === "menunggu_persetujuan" && pembeli && (
        <Card className="mb-4 border-emerald-300">
          <div className="font-semibold mb-2">Setujui pesanan</div>
          <label className="flex items-start gap-2 text-sm mb-3"><input type="checkbox" className="mt-1" checked={sk} onChange={(e) => setSk(e.target.checked)} /><span>Saya menyetujui <b>Syarat dan Ketentuan TernaQin</b>: dana ditahan sampai QR ternak dipindai di gerbang, biaya layanan ditanggung penjual, dan sengketa diputus Tim TernaQin.</span></label>
          <Field label="Bayar lewat Virtual Account">
            <div className="grid grid-cols-3 gap-1.5">{BANK.map((b) => <button key={b} onClick={() => setBank(b)} className={cx("rounded-lg border py-2 text-sm font-semibold", bank === b ? "border-emerald-600 bg-emerald-50 text-emerald-800" : "border-line")}>{b}</button>)}</div>
          </Field>
          <p className="text-xs text-stone-500 mb-3">Tidak perlu tanda tangan. Persetujuan dikunci dengan PIN bank saat membayar.</p>
          <Button full disabled={!sk} onClick={() => st.setujuiPesanan(p.id, bank)}>Setuju dan buat nomor VA</Button>
        </Card>
      )}
      {p.status === "menunggu_persetujuan" && sebagaiPenjual && <SimNote>Menunggu pembeli menyetujui S&K dan membayar dalam 24 jam.</SimNote>}

      {p.status === "menunggu_bayar" && (
        <Card className="mb-4">
          <div className="text-xs text-stone-500">Virtual Account {p.bank} (DOKU)</div>
          <div className="flex items-center gap-2"><div className="font-mono text-xl font-bold tracking-wider">{p.va}</div><button onClick={() => { navigator.clipboard?.writeText(p.va!.replace(/ /g, "")); st.setToast("Nomor VA disalin"); }} className="p-1 text-stone-500"><Copy size={16} /></button></div>
          <div className="mt-1 text-sm">Total <b>{rupiah(p.total)}</b> · bayar dalam <b>{sisaJam} jam</b> (sampai {jam(p.batasBayar!)})</div>
          {pembeli && <div className="mt-3"><Button full onClick={() => setPin(true)}>Bayar sekarang (simulasi)</Button></div>}
          {sebagaiPenjual && <p className="mt-2 text-xs text-stone-500">Bila tidak dibayar dalam 24 jam, pesanan batal otomatis dan ternak kembali tampil di pasar.</p>}
          <div className="mt-3"><SimNote>Pembayaran asli lewat DOKU belum tersambung. Tombol di atas meniru konfirmasi PIN dari aplikasi bank.</SimNote></div>
        </Card>
      )}

      {p.status === "dibayar" && sebagaiPenjual && (
        <Card className="mb-4 border-emerald-300">
          <div className="font-semibold">Pembayaran diterima dan ditahan DOKU</div>
          <p className="text-sm text-stone-600 mt-1 mb-3">Kirim ternak ke {p.pembeliNama}. Dana dilepas setelah pembeli memindai QR {t.id} di gerbang.</p>
          <Button full onClick={() => { st.kirimTernak(p.id); st.setToast("Status: dalam pengiriman"); }}>Tandai ternak dikirim</Button>
        </Card>
      )}
      {p.status === "dibayar" && pembeli && <div className="mb-4"><SimNote>Pembayaran berhasil. Menunggu penjual mengirim ternak.</SimNote></div>}

      {p.status === "dikirim" && pembeli && (
        <Card className="mb-4 border-emerald-300">
          <div className="font-semibold">Ternak dalam perjalanan</div>
          {pembeliRph ? (
            <><p className="text-sm text-stone-600 mt-1 mb-3">Pindai QR saat ternak tiba di gerbang RPH. Sistem memeriksa lima syarat penerimaan dan menimbang ulang.</p><Button full href={`/rph/proses/${t.id}`}><QrCode size={16} />Buka gerbang RPH</Button></>
          ) : (
            <><p className="text-sm text-stone-600 mt-1 mb-3">Pindai QR di kalung ternak saat tiba. Dana baru dilepas ke penjual setelah Anda memindai.</p><Button full onClick={() => setGerbang(true)}><QrCode size={16} />Pindai QR di gerbang</Button></>
          )}
        </Card>
      )}
      {p.status === "dikirim" && sebagaiPenjual && <div className="mb-4"><SimNote>Ternak dalam pengiriman. Dana dilepas setelah {p.pembeliNama} memindai QR di gerbang.</SimNote></div>}

      {p.status === "titip_berjalan" && (
        <Card className="mb-4">
          <div className="font-semibold">Titip berjalan · sisa {hariTitip} hari</div>
          <p className="text-sm text-stone-600 mt-1">Paling lambat diambil {tgl(p.tanggalAmbil!)}. Peternakan wajib mencatat pakan setiap hari. Tiap hari tanpa catatan wajib, 1/30 dana jaminan dikembalikan ke pemilik.</p>
          <div className="mt-3 grid grid-cols-2 gap-2"><Button variant="outline" href={`/q/${t.id}`}>Pantau catatan</Button>{pembeli && <Button onClick={() => setAkhiri(true)}>Akhiri titip</Button>}</div>
        </Card>
      )}

      {p.status === "sengketa" && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-800"><ShieldAlert size={15} className="inline mr-1" />Sengketa sedang ditinjau Tim TernaQin. Dana tetap ditahan sampai ada putusan.</div>
      )}

      <Section title="Rincian dana">
        <Card>
          <Row label="Harga ternak" value={rupiah(p.harga)} />
          {p.titipHari && <Row label={`Biaya rawat ${p.titipHari} hari`} value={p.biayaRawat ? rupiah(p.biayaRawat) : "Gratis"} />}
          <Row label="Total dibayar pembeli" value={<b>{rupiah(p.total)}</b>} />
          <Row label="Biaya layanan 5% (maks. Rp100.000), dari penjual" value={`−${rupiah(p.biayaLayanan)}`} />
          <div className="my-2 h-px bg-stone-100" />
          <Row label="Ditahan di DOKU" value={<span className="text-amber-700">{rupiah(p.danaDitahan)}</span>} />
          <Row label="Sudah dilepas ke penjual" value={<span className="text-emerald-700">{rupiah(p.danaDilepas)}</span>} />
        </Card>
      </Section>

      <Section title="Riwayat">
        <ol className="relative border-l-2 border-line ml-2 space-y-3">
          {p.log.map((l, i) => (
            <li key={i} className="ml-4"><span className="absolute -left-[7px] mt-1 h-3 w-3 rounded-full bg-emerald-600 ring-4 ring-body" /><div className="text-sm">{l.teks}</div><div className="text-[11px] text-stone-500">{tglJam(l.waktu)}</div></li>
          ))}
        </ol>
      </Section>

      {pembeli && ["dibayar", "dikirim", "titip_berjalan"].includes(p.status) && <Button variant="danger" full onClick={() => setSengketa(true)}>Ajukan sengketa</Button>}
      {(pembeli || sebagaiPenjual) && ["menunggu_persetujuan", "menunggu_bayar"].includes(p.status) && <Button variant="ghost" full onClick={() => st.batalkanPesanan(p.id, sebagaiPenjual ? "Dibatalkan penjual" : "Dibatalkan pembeli")}>Batalkan pesanan</Button>}

      <Sheet open={pin} onClose={() => setPin(false)} title={`Aplikasi ${p.bank} (simulasi)`}>
        <div className="rounded-xl bg-stone-50 p-3 mb-3 text-sm"><Row label="Tujuan" value={`DOKU · ${p.va}`} /><Row label="Nominal" value={rupiah(p.total)} /></div>
        <Field label="Masukkan PIN (6 angka, bebas)"><input type="password" inputMode="numeric" maxLength={6} className={inputCls + " text-center tracking-[0.5em] text-xl"} value={isiPin} onChange={(e) => setIsiPin(e.target.value.replace(/\D/g, ""))} /></Field>
        <Button full disabled={isiPin.length < 6} onClick={() => { st.bayar(p.id); setPin(false); setIsiPin(""); }}>Konfirmasi bayar</Button>
      </Sheet>

      <Sheet open={gerbang} onClose={() => setGerbang(false)} title="Pindai QR ternak">
        <div className="grid place-items-center rounded-2xl bg-[#0b0d0b] py-10 mb-3"><div className="h-40 w-40 rounded-2xl border-4 border-emerald-400/80 grid place-items-center text-emerald-300 font-mono text-sm">{t.id}</div></div>
        <p className="text-sm text-stone-600 mb-3">Kode cocok dengan pesanan ini. Dengan memindai, Anda menyatakan ternak sudah diterima.</p>
        <Button full onClick={() => { st.terimaDiGerbang(p.id); setGerbang(false); st.setToast("Ternak diterima. Dana dilepas ke penjual"); }}>Terima ternak</Button>
      </Sheet>

      <Sheet open={akhiri} onClose={() => setAkhiri(false)} title="Akhiri titip">
        <p className="text-sm text-stone-600 mb-3">Pilih cara mengambil {t.nama}. Dana jaminan dihitung ulang dari catatan harian Peternakan.</p>
        <div className="space-y-2">
          <Button full variant="outline" onClick={() => { st.akhiriTitip(p.id, "ambil"); setAkhiri(false); }}>Ambil sendiri lewat gerbang</Button>
          <Button full onClick={() => { st.akhiriTitip(p.id, "jasa_potong"); setAkhiri(false); }}>Kirim ke RPH untuk jasa potong</Button>
        </div>
      </Sheet>

      <Sheet open={sengketa} onClose={() => setSengketa(false)} title="Ajukan sengketa">
        <Field label="Apa masalahnya?"><textarea className={inputCls + " h-24 py-2"} value={alasan} onChange={(e) => setAlasan(e.target.value)} placeholder="contoh: Ternak yang datang berbeda dari foto dan catatan" /></Field>
        <p className="text-xs text-stone-500 mb-3">Dana tetap ditahan. Tim TernaQin meninjau catatan, foto, dan riwayat lalu memutuskan.</p>
        <Button full variant="danger" disabled={!alasan} onClick={() => { st.bukaSengketa(p.id, alasan); setSengketa(false); }}>Kirim ke Tim TernaQin</Button>
      </Sheet>
    </div>
  );
}
