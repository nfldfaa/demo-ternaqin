"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, QrCode, Tag, Thermometer } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { KartuCerdas } from "@/components/cerdas";
import { KepalaBeranda, type AksiItem } from "@/components/beranda";
import { Badge, Button, Empty, Field, KartuJudul, Sheet, Stat, inputCls } from "@/components/ui";
import { GrafikArea, PilihPeriode, deretPeriode, type Periode } from "@/components/grafik";
import { TernakAvatar } from "@/components/bits";
import { jam, relatif } from "@/lib/util";

const TAHAP: Record<string, string> = { gerbang: "Gerbang", timbang: "Timbang", periksa: "Pemeriksaan", potong: "Pemotongan", label: "Label induk", selesai: "Selesai", ditolak: "Ditolak" };

export default function BerandaRph() {
  const st = useStore();
  const { me, ws } = useMe();
  const router = useRouter();
  const [bersih, setBersih] = useState(false);
  const [suhu, setSuhu] = useState("2");
  const [cek, setCek] = useState<string[]>([]);
  const [pindai, setPindai] = useState(false);
  const [kode, setKode] = useState("");
  const [periode, setPeriode] = useState<Periode>("1B");
  // Pintasan dari menu bawah atau daftar "Perlu tindakan": ?pindai=1 dan ?bersih=1.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("pindai")) setPindai(true);
    if (q.get("bersih")) setBersih(true);
    if (q.size) window.history.replaceState(null, "", "/rph");
  }, []);
  if (!ws) return null;
  const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
  const kebersihanHariIni = st.kebersihan.find((k) => k.rphId === ws.id && k.tanggal >= hariIni.getTime());
  const datang = st.ternak.filter((t) => t.status === "dikirim" && t.tujuanRphId === ws.id && !st.proses.some((p) => p.ternakId === t.id));
  const proses = st.proses.filter((p) => p.rphId === ws.id && !["selesai"].includes(p.tahap));
  const selesai = st.proses.filter((p) => p.rphId === ws.id && p.tahap === "selesai");
  const DAFTAR = ["Lantai dan dinding ruang potong dicuci", "Pisau dan alat disterilkan", "Pekerja memakai APD lengkap", "Saluran pembuangan bersih", "Ruang pendingin dicek suhunya"];

  const buka = (id: string) => {
    const t = st.ternak.find((x) => x.id === id.trim().toUpperCase());
    if (!t) { st.setToast("Kode QR tidak dikenal"); return; }
    if (!st.proses.some((p) => p.ternakId === t.id)) st.mulaiGerbang(t.id);
    router.push(`/rph/proses/${t.id}`);
  };

  const labelRph = st.label.filter((l) => l.rphId === ws.id);
  const kgKarkas = labelRph.reduce((a, l) => a + l.total, 0);
  const rata = selesai.length ? selesai.reduce((a, p) => a + (p.hasilKarkas ?? 0), 0) / selesai.length : 0;
  const data = deretPeriode(Math.max(kgKarkas, 1), periode, 11, 0.5);
  const ubah = ((data[data.length - 1].nilai - data[0].nilai) / (data[0].nilai || 1)) * 100;

  const aksi: AksiItem[] = [
    { label: "Pindai QR", icon: QrCode, onClick: () => setPindai(true), utama: true, diBawah: true },
    kebersihanHariIni
      ? { label: "Kebersihan ✓", icon: CheckCircle2, onClick: () => st.setToast(`Sudah diisi ${jam(kebersihanHariIni.tanggal)} · ${kebersihanHariIni.suhu}°C`) }
      : { label: "Cek kebersihan", icon: Thermometer, onClick: () => setBersih(true) },
    { label: "Label", icon: Tag, href: "/rph/label" },
  ];

  return (
    <div>
      <KepalaBeranda nama={me?.nama} aksi={aksi} />

      <div className="grid grid-cols-1 gap-3 md:gap-4 lg:grid-cols-12">
        <KartuCerdas usahaId={ws.id} max={4} className="lg:order-2 lg:col-span-4" />

        <section className="relative overflow-hidden rounded-[var(--radius-container)] bg-hero p-4 text-white md:p-6 lg:order-1 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm text-white/80">Daging berlabel</div>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <span className="angka text-[38px] leading-none md:text-[48px]">{kgKarkas.toLocaleString("id-ID", { maximumFractionDigits: 1 })}<span className="text-[20px] text-white/70 md:text-[24px]"> kg</span></span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[13px] font-medium text-[#0b3d1f]">{ubah >= 0 ? "↗" : "↘"} {Math.abs(ubah).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</span>
              </div>
              <div className="mt-1.5 text-[13px] text-white/75">{labelRph.length} label · {selesai.length} ekor selesai</div>
            </div>
            <PilihPeriode value={periode} onChange={setPeriode} />
          </div>
          <GrafikArea data={data} gaya="hero" tinggi={190} className="mt-4" format={(n) => `${Math.round(n)} kg`} />
        </section>

        <div className="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-4 lg:order-3 lg:col-span-12">
          <Stat label="Dalam perjalanan" value={datang.length} sub="menuju RPH" mark="biru" />
          <Stat label="Diproses" value={proses.length} sub="di lantai potong" mark="kuning" />
          <Stat label="Label terbit" value={labelRph.length} sub="tercatat di blockchain" mark="hijau" />
          <Stat label="Karkas rata-rata" value={`${rata.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`} sub="normal sapi 45–52%" mark="merah" />
        </div>

        <div className="contents lg:[&>*]:order-4">
        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-4">
          <KartuJudul title="Dalam perjalanan" />
          {datang.length === 0 ? <Empty>Belum ada ternak menuju RPH.</Empty> : (
            <div className="divide-y divide-line">
              {datang.map((t) => (
                <div key={t.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <TernakAvatar t={t} size={40} />
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{t.nama} <span className="font-mono text-[11px] text-stone-400">{t.id}</span></div><div className="truncate text-xs text-stone-500">{t.jenis} {t.ras} · {t.bobot} kg · {t.jasaPotong ? "Jasa potong" : "Milik RPH"}</div></div>
                  <Button size="sm" onClick={() => buka(t.id)}>Terima</Button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-4">
          <KartuJudul title="Sedang diproses" />
          {proses.length === 0 ? <Empty>Lantai potong kosong.</Empty> : (
            <div className="divide-y divide-line">
              {proses.map((p) => {
                const t = st.ternak.find((x) => x.id === p.ternakId)!;
                return (
                  <Link key={p.ternakId} href={`/rph/proses/${t.id}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <TernakAvatar t={t} size={36} />
                    <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{t.nama}</div><div className="text-xs text-stone-500">mulai {relatif(p.mulai)}</div></div>
                    <Badge tone={p.tahap === "ditolak" ? "merah" : p.ditahanSelisih ? "kuning" : "biru"}>{p.ditahanSelisih ? "Ditahan" : TAHAP[p.tahap]}</Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-4">
          <KartuJudul title="Selesai terakhir" href="/rph/label" />
          <div className="grid grid-cols-1 gap-2">
            {selesai.slice(0, 3).map((p) => {
              const t = st.ternak.find((x) => x.id === p.ternakId)!;
              return (
                <Link key={p.ternakId} href={`/rph/label/${p.labelId}`} className="flex items-center gap-3 rounded-[20px] bg-panel-2 p-3">
                  <TernakAvatar t={t} size={36} />
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{t.nama} · {p.labelId}</div><div className="text-xs text-stone-500">Karkas {p.hasilKarkas}%{p.diLuarKisaran ? " · di luar kisaran" : ""}</div></div>
                </Link>
              );
            })}
          </div>
        </section>

        </div>
      </div>

      <Sheet open={bersih} onClose={() => setBersih(false)} title="Daftar kebersihan">
        <div className="space-y-2 mb-3">
          {DAFTAR.map((d) => (
            <label key={d} className="flex items-center gap-2 rounded-[16px] border border-line p-3 text-sm"><input type="checkbox" checked={cek.includes(d)} onChange={(e) => setCek(e.target.checked ? [...cek, d] : cek.filter((x) => x !== d))} />{d}</label>
          ))}
        </div>
        <Field label="Suhu ruang pendingin (°C)"><input type="number" className={inputCls} value={suhu} onChange={(e) => setSuhu(e.target.value)} /></Field>
        <Button full disabled={cek.length < DAFTAR.length} onClick={() => { st.catatKebersihan(Number(suhu)); setBersih(false); setCek([]); }}>Simpan daftar kebersihan</Button>
      </Sheet>

      <Sheet open={pindai} onClose={() => setPindai(false)} title="Pindai QR ternak">
        <div className="grid place-items-center rounded-2xl bg-[#0b0d0b] py-8 mb-3"><div className="h-36 w-36 rounded-2xl border-4 border-emerald-400/80 grid place-items-center text-emerald-300 text-xs">Arahkan kamera</div></div>
        <Field label="Atau ketik kode QR"><input className={inputCls + " font-mono uppercase"} value={kode} onChange={(e) => setKode(e.target.value)} placeholder="TQ-SR-0008" /></Field>
        <div className="flex flex-wrap gap-1.5 mb-3">{datang.map((t) => <button key={t.id} onClick={() => setKode(t.id)} className="rounded-full bg-panel-2 px-2.5 py-1 font-mono text-xs">{t.id}</button>)}</div>
        <Button full disabled={!kode} onClick={() => { setPindai(false); buka(kode); }}>Periksa ternak</Button>
      </Sheet>
    </div>
  );
}
