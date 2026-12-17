"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, QrCode, Thermometer } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { KartuCerdas } from "@/components/cerdas";
import { Badge, Button, Card, Empty, Field, Header, Section, Sheet, Stat, inputCls } from "@/components/ui";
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

  return (
    <div>
      <Header title={ws.nama} sub={`${me?.nama} · ${me?.peran}`} />
      <div className="grid grid-cols-3 gap-2 mb-4">
        <Stat label="Menuju RPH" value={datang.length} />
        <Stat label="Diproses" value={proses.length} />
        <Stat label="Label terbit" value={st.label.filter((l) => l.rphId === ws.id).length} tone="hijau" />
      </div>

      <Card className={kebersihanHariIni ? "mb-4 !bg-emerald-50 !border-emerald-200" : "mb-4 !bg-amber-50 !border-amber-200"}>
        <div className="flex items-center gap-3">
          {kebersihanHariIni ? <CheckCircle2 className="text-emerald-700" /> : <Thermometer className="text-amber-700" />}
          <div className="flex-1">
            <div className="font-semibold text-sm">Daftar kebersihan giliran ini</div>
            <div className="text-xs text-stone-600">{kebersihanHariIni ? `Diisi ${jam(kebersihanHariIni.tanggal)} · ruang pendingin ${kebersihanHariIni.suhu}°C` : "Belum diisi. Label yang terbit akan diberi tanda."}</div>
          </div>
          {!kebersihanHariIni && <Button size="sm" onClick={() => setBersih(true)}>Isi</Button>}
        </div>
      </Card>

      <Button full size="lg" onClick={() => setPindai(true)}><QrCode size={18} />Pindai QR di gerbang</Button>

      <Section title="Perlu perhatian" className="mt-6"><KartuCerdas usahaId={ws.id} max={3} /></Section>

      <Section title="Menuju RPH">
        {datang.length === 0 ? <Empty>Tidak ada ternak dalam perjalanan.</Empty> : (
          <div className="grid gap-2 lg:grid-cols-2">
            {datang.map((t) => (
              <Card key={t.id} className="!p-3 flex items-center gap-3">
                <TernakAvatar t={t} size={40} />
                <div className="flex-1"><div className="font-semibold text-sm">{t.nama} <span className="font-mono text-[11px] text-stone-400">{t.id}</span></div><div className="text-xs text-stone-500">{t.jenis} {t.ras} · {t.bobot} kg · {t.jasaPotong ? `Jasa potong milik ${t.pemilikNama}` : "Dibeli RPH"}</div></div>
                <Button size="sm" onClick={() => buka(t.id)}>Terima</Button>
              </Card>
            ))}
          </div>
        )}
      </Section>

      <Section title="Sedang diproses">
        {proses.length === 0 ? <Empty>Kosong.</Empty> : (
          <div className="grid gap-2 lg:grid-cols-2">
            {proses.map((p) => {
              const t = st.ternak.find((x) => x.id === p.ternakId)!;
              return (
                <Card key={p.ternakId} href={`/rph/proses/${t.id}`} className="!p-3 flex items-center gap-3">
                  <TernakAvatar t={t} size={36} />
                  <div className="flex-1"><div className="font-semibold text-sm">{t.nama}</div><div className="text-xs text-stone-500">mulai {relatif(p.mulai)}</div></div>
                  <Badge tone={p.tahap === "ditolak" ? "merah" : p.ditahanSelisih ? "kuning" : "biru"}>{p.ditahanSelisih ? "Ditahan: selisih berat" : TAHAP[p.tahap]}</Badge>
                </Card>
              );
            })}
          </div>
        )}
      </Section>

      <Section title="Selesai terakhir">
        <div className="grid gap-2 lg:grid-cols-2">
          {selesai.slice(0, 4).map((p) => {
            const t = st.ternak.find((x) => x.id === p.ternakId)!;
            return (
              <Card key={p.ternakId} href={`/rph/label/${p.labelId}`} className="!p-3 flex items-center gap-3">
                <TernakAvatar t={t} size={36} />
                <div className="flex-1"><div className="font-semibold text-sm">{t.nama} → {p.labelId}</div><div className="text-xs text-stone-500">Karkas {p.hasilKarkas}%{p.diLuarKisaran ? " (di luar kisaran)" : ""}</div></div>
              </Card>
            );
          })}
        </div>
      </Section>

      <Sheet open={bersih} onClose={() => setBersih(false)} title="Daftar kebersihan">
        <div className="space-y-2 mb-3">
          {DAFTAR.map((d) => (
            <label key={d} className="flex items-center gap-2 rounded-xl border border-line p-3 text-sm"><input type="checkbox" checked={cek.includes(d)} onChange={(e) => setCek(e.target.checked ? [...cek, d] : cek.filter((x) => x !== d))} />{d}</label>
          ))}
        </div>
        <Field label="Suhu ruang pendingin (°C)"><input type="number" className={inputCls} value={suhu} onChange={(e) => setSuhu(e.target.value)} /></Field>
        <Button full disabled={cek.length < DAFTAR.length} onClick={() => { st.catatKebersihan(Number(suhu)); setBersih(false); setCek([]); }}>Simpan daftar kebersihan</Button>
      </Sheet>

      <Sheet open={pindai} onClose={() => setPindai(false)} title="Pindai QR ternak">
        <div className="grid place-items-center rounded-2xl bg-[#0b0d0b] py-8 mb-3"><div className="h-36 w-36 rounded-2xl border-4 border-emerald-400/80 grid place-items-center text-emerald-300 text-xs">Arahkan kamera</div></div>
        <Field label="Atau ketik kode QR"><input className={inputCls + " font-mono uppercase"} value={kode} onChange={(e) => setKode(e.target.value)} placeholder="TQ-SR-0008" /></Field>
        <div className="flex flex-wrap gap-1.5 mb-3">{datang.map((t) => <button key={t.id} onClick={() => setKode(t.id)} className="rounded-full bg-stone-100 px-2.5 py-1 font-mono text-xs">{t.id}</button>)}</div>
        <Button full disabled={!kode} onClick={() => { setPindai(false); buka(kode); }}>Periksa ternak</Button>
      </Sheet>
    </div>
  );
}
