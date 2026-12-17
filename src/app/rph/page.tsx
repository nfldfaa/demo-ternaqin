"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, QrCode, Thermometer } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { KartuCerdas } from "@/components/cerdas";
import { Badge, Button, Empty, Field, KartuJudul, Sheet, Stat, inputCls } from "@/components/ui";
import { GrafikArea, Meteran, PilihPeriode, TileBatang, deretPeriode, type Periode } from "@/components/grafik";
import { TernakAvatar } from "@/components/bits";
import { cx, jam, relatif } from "@/lib/util";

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
  const tahapan = (["gerbang", "timbang", "periksa", "potong", "label"] as const).map((k, i) => {
    const n = proses.filter((p) => p.tahap === k).length;
    const maks = Math.max(1, proses.length);
    return { label: TAHAP[k].replace("Pemeriksaan", "Periksa").replace("Pemotongan", "Potong").replace("Label induk", "Label"), persen: (n / maks) * 100, warna: (["oranye", "kuning", "tinta", "hijau", "biru"] as const)[i], ket: `${n} ekor` };
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <div className="min-w-0">
          <div className="text-[13px] text-stone-500 md:text-sm">{me?.peran} · {me?.nama}</div>
          <h1 className="truncate text-[26px] font-medium tracking-[-0.03em] text-stone-900 md:text-[34px]">Rumah Potong</h1>
        </div>
        <Button size="lg" onClick={() => setPindai(true)} className="max-sm:w-full"><QrCode size={18} />Pindai QR di gerbang</Button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:gap-4 lg:grid-cols-12">
        <section className="relative overflow-hidden rounded-[var(--radius-container)] bg-hero p-4 text-white md:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm text-white/80">Daging berlabel induk</div>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <span className="angka text-[38px] leading-none md:text-[52px]">{kgKarkas.toLocaleString("id-ID", { maximumFractionDigits: 1 })}<span className="text-[20px] text-white/70 md:text-[24px]"> kg</span></span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[13px] font-medium text-[#0b3d1f]">{ubah >= 0 ? "↗" : "↘"} {Math.abs(ubah).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</span>
              </div>
              <div className="mt-1.5 text-[13px] text-white/75">{labelRph.length} label induk terbit · {selesai.length} ekor selesai</div>
            </div>
            <PilihPeriode value={periode} onChange={setPeriode} />
          </div>
          <GrafikArea data={data} gaya="hero" tinggi={200} className="mt-4" format={(n) => `${Math.round(n)} kg`} />
        </section>

        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:col-span-4">
          <Stat label="Menuju RPH" value={datang.length} sub="dalam perjalanan" mark="biru" />
          <Stat label="Diproses" value={proses.length} sub="di lantai potong" mark="kuning" />
          <Stat label="Label terbit" value={labelRph.length} sub="tercatat di Polygon" mark="hijau" />
          <Stat label="Karkas rata-rata" value={`${rata.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`} sub="dari bobot hidup" mark="merah" />
          <button type="button" onClick={() => !kebersihanHariIni && setBersih(true)} className={cx("col-span-2 flex items-center gap-3 rounded-[24px] border px-4 py-3 text-left md:px-5", kebersihanHariIni ? "border-line bg-panel" : "border-amber-200 bg-amber-50")}>
            {kebersihanHariIni ? <CheckCircle2 className="shrink-0 text-tile-green" /> : <Thermometer className="shrink-0 text-amber-700" />}
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-stone-900">Daftar kebersihan giliran ini</span>
              <span className="block text-xs text-stone-600">{kebersihanHariIni ? `Diisi ${jam(kebersihanHariIni.tanggal)} · ruang pendingin ${kebersihanHariIni.suhu}°C` : "Belum diisi. Ketuk untuk mengisi, label yang terbit akan diberi tanda."}</span>
            </span>
          </button>
        </div>

        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-5">
          <KartuJudul title="Alur di lantai potong" />
          <TileBatang items={tahapan} tinggi={170} />
        </section>

        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-3">
          <KartuJudul title="Hasil karkas" href="/rph/label" />
          <Meteran nilai={rata} maks={70} />
          <div className="-mt-2 flex items-end justify-center gap-1">
            <span className="angka text-[40px] leading-none text-stone-900">{rata.toLocaleString("id-ID", { maximumFractionDigits: 1 })}</span>
            <span className="mb-1 text-sm text-stone-500">%</span>
          </div>
          <p className="mt-2 text-center text-[12.5px] text-stone-500">Kisaran wajar sapi 45–52%. Di luar kisaran wajib diberi keterangan.</p>
        </section>

        <div className="lg:col-span-4"><KartuCerdas usahaId={ws.id} max={3} /></div>

        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-6">
          <KartuJudul title="Menuju RPH" />
          {datang.length === 0 ? <Empty>Tidak ada ternak dalam perjalanan.</Empty> : (
            <div className="divide-y divide-line">
              {datang.map((t) => (
                <div key={t.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <TernakAvatar t={t} size={40} />
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{t.nama} <span className="font-mono text-[11px] text-stone-400">{t.id}</span></div><div className="truncate text-xs text-stone-500">{t.jenis} {t.ras} · {t.bobot} kg · {t.jasaPotong ? `Jasa potong, milik ${t.pemilikNama}` : "Dibeli RPH"}</div></div>
                  <Button size="sm" onClick={() => buka(t.id)}>Terima</Button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-6">
          <KartuJudul title="Sedang diproses" />
          {proses.length === 0 ? <Empty>Belum ada ternak di lantai potong.</Empty> : (
            <div className="divide-y divide-line">
              {proses.map((p) => {
                const t = st.ternak.find((x) => x.id === p.ternakId)!;
                return (
                  <Link key={p.ternakId} href={`/rph/proses/${t.id}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <TernakAvatar t={t} size={36} />
                    <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{t.nama}</div><div className="text-xs text-stone-500">mulai {relatif(p.mulai)}</div></div>
                    <Badge tone={p.tahap === "ditolak" ? "merah" : p.ditahanSelisih ? "kuning" : "biru"}>{p.ditahanSelisih ? "Ditahan: selisih berat" : TAHAP[p.tahap]}</Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-12">
          <KartuJudul title="Selesai terakhir" href="/rph/label" />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {selesai.slice(0, 4).map((p) => {
              const t = st.ternak.find((x) => x.id === p.ternakId)!;
              return (
                <Link key={p.ternakId} href={`/rph/label/${p.labelId}`} className="flex items-center gap-3 rounded-[20px] bg-panel-2 p-3">
                  <TernakAvatar t={t} size={36} />
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{t.nama} · {p.labelId}</div><div className="text-xs text-stone-500">Karkas {p.hasilKarkas}%{p.diLuarKisaran ? " (di luar kisaran)" : ""}</div></div>
                </Link>
              );
            })}
          </div>
        </section>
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
