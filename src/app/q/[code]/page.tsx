"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { BadgeCheck, Flag, MapPin, ShieldCheck, Star } from "lucide-react";
import { useStore } from "@/lib/store";
import { muatQR } from "@/lib/awan";
import { api } from "@/lib/api";
import { PAKAI_SERVER } from "@/lib/konfig";
import { useMe, Logo } from "@/components/shell";
import { Badge, Button, Card, Field, Row, Section, Sheet, SimNote, inputCls } from "@/components/ui";
import { FotoPalsu, TernakAvatar } from "@/components/bits";
import { LabelCatatan } from "@/components/catatan";
import { cx, kg, relatif, tgl, tglJam, umur } from "@/lib/util";
import type { Ternak } from "@/lib/types";

function Peta({ nama, lat, lng }: { nama: string; lat: number; lng: number }) {
  return (
    <div className="relative h-36 overflow-hidden rounded-xl bg-[#dfe9d8]">
      <div className="absolute inset-0 opacity-60" style={{ backgroundImage: "linear-gradient(#cbd9c2 1px, transparent 1px), linear-gradient(90deg, #cbd9c2 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
      <div className="absolute left-[10%] top-[60%] h-2 w-[80%] -rotate-6 rounded-full bg-panel/80" />
      <div className="absolute left-[55%] top-0 h-full w-2 rotate-12 rounded-full bg-panel/70" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full flex flex-col items-center">
        <span className="rounded-md bg-panel px-1.5 py-0.5 text-[10px] font-semibold shadow">{nama}</span>
        <MapPin className="fill-red-500 text-red-700" size={28} />
      </div>
      <a href={`https://www.google.com/maps?q=${lat},${lng}`} target="_blank" rel="noreferrer" className="absolute bottom-1.5 right-1.5 rounded-md bg-panel/90 px-1.5 py-0.5 text-[10px] font-medium">Buka di peta ↗</a>
    </div>
  );
}

function Riwayat({ t, batas = 6 }: { t: Ternak; batas?: number }) {
  const st = useStore();
  const [semua, setSemua] = useState(false);
  const list = st.catatan.filter((c) => c.ternakId === t.id && ["disetujui", "disetujui_sendiri"].includes(c.status)).sort((a, b) => b.waktu - a.waktu);
  const pakan = list.filter((c) => c.jenis === "pakan").length;
  const sehat = list.filter((c) => ["obat", "vaksin", "kesehatan"].includes(c.jenis));
  return (
    <>
      <div className="grid grid-cols-3 gap-2 mb-3 text-center">
        <div className="rounded-xl bg-panel border border-line p-2"><div className="text-lg font-bold">{list.length}</div><div className="text-[10px] text-stone-500">catatan</div></div>
        <div className="rounded-xl bg-panel border border-line p-2"><div className="text-lg font-bold">{pakan}</div><div className="text-[10px] text-stone-500">hari pakan tercatat</div></div>
        <div className="rounded-xl bg-panel border border-line p-2"><div className="text-lg font-bold">{sehat.length}</div><div className="text-[10px] text-stone-500">kesehatan dan obat</div></div>
      </div>
      <div className="space-y-2">{list.slice(0, semua ? 60 : batas).map((c) => <LabelCatatan key={c.id} c={c} publik />)}</div>
      {list.length > batas && <button onClick={() => setSemua(!semua)} className="mt-2 w-full text-center text-sm font-semibold text-emerald-700">{semua ? "Tampilkan lebih sedikit" : `Lihat semua ${list.length} catatan`}</button>}
    </>
  );
}

export default function HalamanQR() {
  const { code } = useParams<{ code: string }>();
  const kode = decodeURIComponent(code).toUpperCase();
  const st = useStore();
  const { me } = useMe();
  const [verif, setVerif] = useState(false);
  const [lapor, setLapor] = useState(false);
  const [lap, setLap] = useState({ pihak: "Penjual", alasan: "" });
  const [tempat, setTempat] = useState<string | null>(null);
  const [ulas, setUlas] = useState(false);
  const [bintang, setBintang] = useState(5);
  const [teks, setTeks] = useState("");

  const label = st.label.find((l) => l.id === kode);
  const ternak = st.ternak.find((t) => t.id === (label?.ternakId ?? kode));
  const [memuat, setMemuat] = useState(!ternak);
  const [dariServer, setDariServer] = useState(false);

  // Kode yang tidak ada di perangkat ini dicari di server TernaQin.
  useEffect(() => {
    if (!PAKAI_SERVER || useStore.getState().ternak.some((t) => t.id === kode) || useStore.getState().label.some((l) => l.id === kode)) {
      setMemuat(false);
      return;
    }
    let batal = false;
    muatQR(kode)
      .then((ada) => !batal && setDariServer(ada))
      .catch(() => {})
      .finally(() => !batal && setMemuat(false));
    return () => {
      batal = true;
    };
  }, [kode]);

  // Tanpa akun sungguhan, laporan dan ulasan untuk label dari server dikirim langsung ke server.
  const lewatServer = dariServer && (st.mode !== "akun" || !me);
  const kirimLapor = async () => {
    if (!lewatServer) return st.laporkan(label?.id ?? ternak!.id, lap.pihak, lap.alasan);
    try {
      await api(`/api/qr/${encodeURIComponent(label?.id ?? kode)}`, { isi: { aksi: "lapor", pihak: lap.pihak, alasan: lap.alasan } });
      st.setToast("Laporan terkirim ke Tim TernaQin");
    } catch (e) {
      st.setToast((e as Error).message);
    }
  };
  const kirimUlasan = async (usahaId: string) => {
    if (!lewatServer) return st.beriUlasan(label!.id, usahaId, bintang, teks);
    try {
      await api(`/api/qr/${encodeURIComponent(label!.id)}`, { isi: { aksi: "ulas", usahaId, bintang, teks } });
      await muatQR(label!.id);
      st.setToast("Terima kasih atas ulasan Anda");
    } catch (e) {
      st.setToast((e as Error).message);
    }
  };

  if (!ternak && memuat) return <div className="pt-16 text-center text-sm text-stone-400">Mencari kode {kode}…</div>;

  if (!ternak) return (
    <div className="pt-10 text-center">
      <div className="flex justify-center"><Logo size={56} /></div>
      <h1 className="mt-4 text-xl font-bold">Kode {kode} tidak ditemukan</h1>
      <p className="text-sm text-stone-500 mt-1 mb-4">QR ini tidak terdaftar di TernaQin. Hati-hati bila dipasang di daging yang dijual.</p>
      <Button href="/pindai">Pindai kode lain</Button>
    </div>
  );

  const catAwal = st.catatan.filter((c) => c.ternakId === ternak.id).sort((a, b) => a.waktu - b.waktu)[0];
  const asal = st.usaha.find((u) => u.id === catAwal?.usahaId && u.jenis === "peternakan") ?? st.usaha.find((u) => u.id === ternak.pemegangId && u.jenis === "peternakan") ?? st.usaha[0];
  const rph = label ? st.usaha.find((u) => u.id === label.rphId) : undefined;
  const pr = st.proses.find((p) => p.ternakId === ternak.id);
  const salur = label ? st.penyaluran.filter((p) => p.labelId === label.id && p.status !== "dibatalkan") : [];
  const ulasan = label ? st.ulasan.filter((u) => u.labelId === label.id) : [];
  const poin = me ? st.poin[me.id] ?? 0 : 0;
  const jualBeli = st.pesanan.filter((p) => p.ternakId === ternak.id && p.status === "selesai");

  return (
    <div className="-mt-1">
      <div className="mb-3 flex items-center gap-2 text-xs text-stone-500"><Logo size={22} /> Halaman QR publik · tidak perlu akun</div>

      {label?.status === "ditinjau" && <div className="mb-3 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-800">⚠️ Label ini sedang ditinjau Tim TernaQin karena ada laporan pembeli.</div>}

      <div className="rounded-3xl bg-gradient-to-br from-hero-from to-hero-to p-5 text-on-hero">
        <div className="flex items-center gap-3">
          <TernakAvatar t={ternak} size={56} />
          <div className="flex-1 min-w-0">
            <div className="text-xs opacity-80">{label ? `Label induk ${label.id}` : `Ternak ${ternak.id}`}</div>
            <div className="text-xl font-bold">{ternak.nama}</div>
            <div className="text-sm opacity-80">{ternak.jenis} {ternak.ras} · {ternak.kelamin}</div>
          </div>
        </div>
        <button onClick={() => setVerif(true)} className="mt-4 flex w-full items-center gap-2 rounded-xl bg-current/10 px-3 py-2 text-left text-sm ring-1 ring-current/20">
          <ShieldCheck size={18} className="opacity-80" />
          <span className="flex-1">{label?.tx ? "Catatan cocok dengan sidik data di Polygon" : "Tercatat di TernaQin, angkur Polygon mingguan"}</span>
          <span className="text-xs opacity-80">Periksa →</span>
        </button>
        {label?.tanda && <div className="mt-2 rounded-lg bg-current/15 px-3 py-1.5 text-xs font-semibold">Tanda: {label.tanda}</div>}
      </div>

      {label && (
        <Section title="Perjalanan daging ini" className="mt-5">
          <ol className="relative ml-2 space-y-4 border-l-2 border-emerald-200">
            {[
              { ikon: "🏡", j: `Dipelihara di ${asal.nama}`, s: `${asal.kota} · tercatat sejak ${tgl(ternak.dibuat)}` },
              ...jualBeli.map((p) => ({ ikon: "🤝", j: `Dijual ke ${p.pembeliNama}`, s: `Lewat TernaQin, dana ditahan sampai diterima · ${tgl(p.dibuat)}` })),
              ...(pr ? [{ ikon: "🚪", j: `Diterima di gerbang ${rph?.nama}`, s: `Berat hidup ${pr.beratTerima} kg${pr.selisihPersen !== undefined ? ` (selisih ${pr.selisihPersen}% dari timbang peternakan)` : ""}` }] : []),
              ...(pr ? [{ ikon: "🩺", j: "Lolos pemeriksaan sebelum potong", s: pr.catatanPeriksa ?? "Sehat" }] : []),
              { ikon: "🔪", j: `Disembelih ${rph?.halal ? "secara halal" : ""}`, s: `${label.juruSembelih} · ${pr?.waktuSembelih ? tglJam(pr.waktuSembelih) : tgl(label.terbit)}` },
              { ikon: "🏷️", j: `Label induk ${label.id} terbit`, s: `${label.bagian.length} bagian · ${kg(label.total)} · kebersihan ${label.kebersihanOk ? "tercatat" : "belum dicatat"}` },
              { ikon: "🚚", j: `Disalurkan ke ${new Set(salur.map((s) => s.penerimaNama)).size} tempat`, s: "Lihat daftar di bawah" },
            ].map((x, i) => (
              <li key={i} className="ml-5">
                <span className="absolute -left-[15px] grid h-7 w-7 place-items-center rounded-full bg-panel text-sm ring-2 ring-emerald-200">{x.ikon}</span>
                <div className="text-sm font-semibold">{x.j}</div>
                <div className="text-xs text-stone-500">{x.s}</div>
              </li>
            ))}
          </ol>
        </Section>
      )}

      <Section title="Asal ternak" className={label ? "" : "mt-5"}>
        <Card>
          <div className="flex items-center justify-between mb-2"><div><div className="font-semibold">{asal.nama}</div><div className="text-xs text-stone-500">{asal.alamat}</div></div><Badge tone="hijau"><BadgeCheck size={12} />Rekam jejak {asal.rekamJejak}</Badge></div>
          <Peta nama={asal.nama} lat={asal.lat} lng={asal.lng} />
          <div className="mt-3 grid grid-cols-3 gap-1.5"><FotoPalsu label="Kandang" hue={95} /><FotoPalsu label={ternak.nama} hue={25} /><FotoPalsu label="Pakan" hue={60} /></div>
          <div className="mt-3">
            <Row label="Umur saat ini / dipotong" value={umur(ternak.lahir, pr?.waktuSembelih ?? Date.now())} />
            <Row label="Bobot terakhir di peternakan" value={`${ternak.bobot} kg`} />
            {ternak.status === "titipan" && <Row label="Pemilik" value={`${ternak.pemilikNama} (dititipkan)`} />}
          </div>
        </Card>
      </Section>

      <Section title="Riwayat di kandang"><Riwayat t={ternak} /></Section>

      {label && (
        <>
          <Section title="Bagian dan penyaluran">
            <Card className="!p-0 divide-y divide-line">
              {salur.map((p) => (
                <div key={p.id} className="px-3 py-2.5">
                  <div className="flex justify-between gap-2"><div className="text-sm font-semibold">{p.penerimaNama}</div>{p.status === "belum_dikonfirmasi" ? <Badge tone="kuning">Belum dikonfirmasi</Badge> : p.status === "diterima" ? <Badge tone="hijau">Terkonfirmasi</Badge> : <Badge tone="biru">Dalam pengiriman</Badge>}</div>
                  <div className="text-xs text-stone-500">{p.jenisTempat} · {p.lokasi}</div>
                  <div className="text-xs mt-0.5">{p.bagian} {kg(p.berat)} · {p.caraSimpan} · batas simpan {tgl(p.batasSimpan)}</div>
                </div>
              ))}
            </Card>
            <p className="mt-2 text-xs text-stone-500">Bila Anda membeli dari tempat yang tidak ada di daftar ini, laporkan label ini.</p>
          </Section>

          <Section title="Di mana Anda membeli?">
            <Card>
              {tempat ? <p className="text-sm text-emerald-800">Terima kasih. Jawaban Anda membantu memastikan QR dipasang di tempat yang benar.</p> : (
                <div className="flex flex-wrap gap-1.5">
                  {[...new Map(salur.map((s) => [s.penerimaNama, s])).values()].map((s) => <button key={s.id} onClick={() => { setTempat(s.id); st.jawabTempatBeli(label.id, s.id); }} className="rounded-full border border-stone-300 px-3 py-1.5 text-sm hover:border-emerald-500">{s.penerimaNama}</button>)}
                  <button onClick={() => setLapor(true)} className="rounded-full border border-red-200 px-3 py-1.5 text-sm text-red-700">Tempat lain</button>
                </div>
              )}
            </Card>
          </Section>

          <Section title={`Ulasan (${ulasan.length})`} action={<Button size="sm" variant="secondary" onClick={() => setUlas(true)}><Star size={14} />Beri ulasan</Button>}>
            <div className="space-y-2">
              {ulasan.map((u) => <Card key={u.id} className="!p-3"><div className="flex justify-between"><span className="text-amber-500 text-sm">{"★".repeat(u.bintang)}{"☆".repeat(5 - u.bintang)}</span><span className="text-[11px] text-stone-500">{st.usaha.find((x) => x.id === u.usahaId)?.nama} · {relatif(u.waktu)}</span></div><div className="text-sm mt-1">{u.teks}</div></Card>)}
            </div>
          </Section>
        </>
      )}

      {me?.lapis === "pembeli" && <Card className="mb-4 !bg-amber-50 !border-amber-200 text-sm">⭐ Poin Anda: <b>{poin}</b>. Kumpulkan dari ulasan dan jawaban tempat beli.</Card>}

      <Button variant="danger" full onClick={() => setLapor(true)}><Flag size={16} />Laporkan label ini</Button>
      <p className="mt-6 text-center text-[11px] text-stone-400">TernaQin · <Link href="/" className="underline">Coba prototype lengkap</Link></p>

      <Sheet open={verif} onClose={() => setVerif(false)} title="Periksa keaslian catatan">
        <p className="text-sm text-stone-600 mb-3">Sidik data dicatat ke Polygon tiap minggu. Bila ada yang diubah, sidiknya tidak cocok.</p>
        <Card className="!p-3 mb-3">
          {label ? (
            <>
              <Row label="Sidik data label" value={<span className="font-mono text-[11px] break-all">{label.hash.slice(0, 26)}…</span>} />
              <Row label="Transaksi Polygon" value={label.tx ? <span className="font-mono text-[11px]">{label.tx.slice(0, 14)}…{label.tx.slice(-6)}</span> : "Menunggu angkur mingguan"} />
              {label.blok && <Row label="Blok" value={label.blok.toLocaleString("id-ID")} />}
              {label.diangkurPada && <Row label="Diangkur" value={tglJam(label.diangkurPada)} />}
            </>
          ) : <Row label="Angkur terakhir" value={st.angkur.length ? tglJam(st.angkur[st.angkur.length - 1].waktu) : "-"} />}
        </Card>
        <div className={cx("rounded-xl px-3 py-2 text-sm mb-3", label?.tx || !label ? "bg-emerald-50 text-emerald-800" : "bg-stone-100 text-stone-700")}>{label?.tx || !label ? "✅ Cocok. Catatan tidak berubah sejak diangkur." : "⏳ Label baru, masuk ke angkur berikutnya."}</div>
        <SimNote>Data blockchain di prototype ini masih simulasi.</SimNote>
      </Sheet>

      <Sheet open={lapor} onClose={() => setLapor(false)} title="Laporkan label ini">
        <Field label="Yang dilaporkan"><select className={inputCls} value={lap.pihak} onChange={(e) => setLap({ ...lap, pihak: e.target.value })}>{["Penjual", "Rumah Potong", "Peternakan", "Isi halaman ini"].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Apa yang terjadi?"><textarea className={inputCls + " h-24 py-2"} value={lap.alasan} onChange={(e) => setLap({ ...lap, alasan: e.target.value })} placeholder="contoh: QR dipasang di lapak yang tidak ada di daftar penyaluran" /></Field>
        <p className="text-xs text-stone-500 mb-3">Laporan dikirim ke usaha terkait dan Tim TernaQin.{!me && " Masuk dulu agar Anda bisa menerima kabar tindak lanjut."}</p>
        <Button full variant="danger" disabled={!lap.alasan} onClick={() => { void kirimLapor(); setLapor(false); setLap({ pihak: "Penjual", alasan: "" }); }}>Kirim laporan</Button>
      </Sheet>

      <Sheet open={ulas} onClose={() => setUlas(false)} title="Beri ulasan">
        <div className="flex justify-center gap-1 mb-3">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setBintang(n)} className={n <= bintang ? "text-3xl text-amber-500" : "text-3xl text-stone-300"}>★</button>)}</div>
        <Field label="Ceritakan pengalaman Anda"><textarea className={inputCls + " h-20 py-2"} value={teks} onChange={(e) => setTeks(e.target.value)} /></Field>
        <Button full disabled={!teks} onClick={() => { void kirimUlasan(salur.find((s) => s.id === tempat)?.penerimaUsahaId ?? label!.rphId); setUlas(false); setTeks(""); }}>Kirim ulasan</Button>
      </Sheet>
    </div>
  );
}
