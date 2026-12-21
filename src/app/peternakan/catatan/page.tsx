"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Droplets, WifiOff } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { boleh } from "@/lib/rbac";
import { Button, Card, Empty, Field, Header, Tabs, inputCls } from "@/components/ui";
import { TernakAvatar } from "@/components/bits";
import { IKON, LabelCatatan } from "@/components/catatan";
import { cx } from "@/lib/util";
import type { JenisCatatan } from "@/lib/types";

const JENIS: { v: JenisCatatan; label: string; nilai?: string; contoh: string }[] = [
  { v: "pakan", label: "Pakan", nilai: "kg hijauan", contoh: "Rumput gajah 28 kg + konsentrat 3 kg" },
  { v: "timbang", label: "Timbang", nilai: "kg", contoh: "Timbang rutin" },
  { v: "perah", label: "Perah", nilai: "liter", contoh: "Perah pagi" },
  { v: "kesehatan", label: "Kesehatan", contoh: "Mata berair, nafsu makan normal" },
  { v: "obat", label: "Obat", nilai: "hari masa henti", contoh: "Obat cacing Albendazole" },
  { v: "vaksin", label: "Vaksin", contoh: "Vaksin SE" },
  { v: "kebersihan", label: "Kebersihan", contoh: "Kandang dibersihkan dan disemprot" },
  { v: "pindah_kandang", label: "Pindah kandang", contoh: "Pindah ke Kandang B" },
];

function Isi() {
  const st = useStore();
  const { me, ws } = useMe();
  const q = useSearchParams();
  const awal = q.get("ternak");
  // Dokumen: hanya Pemilik dan Pengelola yang menyetujui catatan.
  const pekerja = !boleh(me, ws?.jenis, "catatan.setujui");
  const menunggu = st.catatan.filter((c) => c.usahaId === ws?.id && c.status === "menunggu");
  const [tab, setTab] = useState<"catat" | "setujui" | "riwayat">("catat");
  const [pilih, setPilih] = useState<string[]>(awal ? [awal] : []);
  const [jenis, setJenis] = useState<JenisCatatan>("pakan");
  const [ringkas, setRingkas] = useState("");
  const [nilai, setNilai] = useState("");
  const [pelaksana, setPelaksana] = useState(me?.id ?? "");
  const [cek, setCek] = useState<string[]>([]);
  if (!ws || !me) return null;

  const ternak = st.ternak.filter((t) => t.pemegangId === ws.id && ["aktif", "siap_jual", "titipan", "dalam_proses"].includes(t.status));
  const anggota = st.persona.filter((p) => p.usahaId === ws.id);
  const j = JENIS.find((x) => x.v === jenis)!;
  const zona = [...new Set(ternak.map((t) => t.kandang))].sort();
  const now = Date.now();
  const hentiSusu = jenis === "perah" ? ternak.filter((t) => pilih.includes(t.id) && t.masaHentiSampai && t.masaHentiSampai > now) : [];
  const pilihZona = (z: string) => {
    const ids = ternak.filter((t) => t.kandang === z).map((t) => t.id);
    const semua = ids.every((x) => pilih.includes(x));
    setPilih(semua ? pilih.filter((x) => !ids.includes(x)) : [...new Set([...pilih, ...ids])]);
  };

  const kirim = () => {
    const teks = `${j.label}: ${ringkas || j.contoh}${nilai && jenis !== "obat" ? ` (${nilai} ${j.nilai})` : ""}${jenis === "obat" && nilai ? `. Masa henti obat ${nilai} hari` : ""}`;
    const n = st.catat(pilih, jenis, teks, nilai ? Number(nilai) : undefined, pelaksana || me.id);
    st.setToast(st.offline ? `${n} catatan disimpan di HP, dikirim saat ada sinyal` : pekerja ? `${n} catatan terkirim, menunggu persetujuan` : `${n} catatan tersimpan`);
    setPilih([]); setRingkas(""); setNilai("");
  };

  return (
    <div>
      <Header title="Catatan harian" sub="Satu catatan bisa untuk banyak ternak sekaligus" />
      {!pekerja ? (
        <Tabs value={tab} onChange={setTab} items={[{ v: "catat", label: "Catat" }, { v: "setujui", label: "Persetujuan", n: menunggu.length }, { v: "riwayat", label: "Riwayat" }]} />
      ) : (
        <Tabs value={tab === "setujui" ? "catat" : tab} onChange={setTab} items={[{ v: "catat", label: "Catat" }, { v: "riwayat", label: "Catatan saya" }]} />
      )}

      {tab === "catat" && (
        <>
          {st.offline && <div className="mb-3 flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800"><WifiOff size={16} />Tanpa sinyal. Catatan disimpan di HP dan terkirim saat online.</div>}
          <div className="mb-2 text-sm font-medium">1. Jenis kegiatan</div>
          <div className="mb-5 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {JENIS.map((x) => (
              <button key={x.v} onClick={() => setJenis(x.v)} className={cx("min-w-0 rounded-[18px] border px-1 py-2.5 text-center text-[11px] font-medium leading-tight transition", jenis === x.v ? "border-transparent bg-nav-aktif text-on-nav-aktif" : "border-line bg-panel text-stone-700 hover:bg-panel-2")}>
                <div className="mb-1 text-xl">{IKON[x.v]}</div><span className="block truncate">{x.label}</span>
              </button>
            ))}
          </div>
          <div className="mb-2 flex items-center justify-between text-sm font-medium">
            <span>2. Pilih ternak ({pilih.length})</span>
            <button className="text-xs font-semibold text-emerald-700" onClick={() => setPilih(pilih.length === ternak.length ? [] : ternak.map((t) => t.id))}>{pilih.length === ternak.length ? "Kosongkan" : "Pilih semua"}</button>
          </div>
          <div className="no-scrollbar -mx-3 mb-3 flex gap-2 overflow-x-auto px-3 md:mx-0 md:flex-wrap md:px-0">
            <span className="shrink-0 self-center text-xs text-stone-500">Per kandang:</span>
            {zona.map((z) => {
              const ids = ternak.filter((t) => t.kandang === z).map((t) => t.id);
              const on = ids.length > 0 && ids.every((x) => pilih.includes(x));
              return <button key={z} onClick={() => pilihZona(z)} className={cx("shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition", on ? "border-transparent bg-brand text-on-brand" : "border-line bg-panel text-stone-700 hover:bg-panel-2")}>{z} · {ids.length}</button>;
            })}
          </div>
          <div className="grid grid-cols-2 gap-2 mb-4 md:grid-cols-3 xl:grid-cols-4">
            {ternak.map((t) => {
              const on = pilih.includes(t.id);
              return (
                <button key={t.id} onClick={() => setPilih(on ? pilih.filter((x) => x !== t.id) : [...pilih, t.id])} className={cx("flex items-center gap-2 rounded-xl border p-2 text-left", on ? "border-brand bg-brand/10" : "border-line bg-panel")}>
                  <TernakAvatar t={t} size={30} />
                  <div className="min-w-0 flex-1"><div className="text-sm font-semibold truncate">{t.nama}</div><div className="truncate text-[10px] text-stone-500">{t.status === "titipan" ? "Titipan" : t.kandang}{t.masaHentiSampai && t.masaHentiSampai > now ? " · masa henti" : ""}</div></div>
                  {on && <Check size={16} className="shrink-0 text-brand" />}
                </button>
              );
            })}
          </div>
          {hentiSusu.length > 0 && (
            <div className="mb-3 flex gap-2.5 rounded-[18px] border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
              <Droplets size={18} className="mt-0.5 shrink-0" />
              <span>{hentiSusu.map((t) => t.nama).join(", ")} masih dalam masa henti obat. Susunya tetap dicatat, tetapi ditandai dibuang dan tidak dihitung sebagai hasil perah.</span>
            </div>
          )}
          <div className="mb-2 text-sm font-medium">3. Isi catatan</div>
          <Field label="Keterangan"><input className={inputCls} placeholder={j.contoh} value={ringkas} onChange={(e) => setRingkas(e.target.value)} /></Field>
          {j.nilai && <Field label={`Angka (${j.nilai})`} hint={jenis === "obat" ? "Isi masa henti obat. Ternak terkunci dari jual dan potong selama masa ini." : undefined}><input type="number" inputMode="decimal" className={inputCls} value={nilai} onChange={(e) => setNilai(e.target.value)} /></Field>}
          <Field label="Dilakukan oleh" hint="Pelaksana bisa berbeda dari pencatat. Perangkat pencatat ikut tersimpan.">
            <select className={inputCls} value={pelaksana} onChange={(e) => setPelaksana(e.target.value)}>
              {anggota.map((p) => <option key={p.id} value={p.id}>{p.nama} · {p.peran}</option>)}
            </select>
          </Field>
          <Button full size="lg" onClick={kirim} disabled={!pilih.length}>Simpan {pilih.length > 1 ? `${pilih.length} catatan` : "catatan"}</Button>
          <p className="mt-2 text-center text-xs text-stone-500">{pekerja ? "Catatan Anda tampil di halaman QR setelah disetujui Manajer Kandang." : "Catatan Anda langsung disetujui."}</p>
        </>
      )}

      {tab === "setujui" && !pekerja && (
        <>
          {menunggu.length === 0 ? <Empty>Tidak ada catatan yang menunggu.</Empty> : (
            <>
              <div className="space-y-2 mb-4">
                {menunggu.map((c) => {
                  const t = st.ternak.find((x) => x.id === c.ternakId);
                  const on = cek.includes(c.id);
                  return (
                    <button key={c.id} onClick={() => setCek(on ? cek.filter((x) => x !== c.id) : [...cek, c.id])} className={cx("w-full text-left rounded-xl border p-3", on ? "border-brand bg-brand/10" : "border-line bg-panel")}>
                      <div className="flex items-center gap-2 text-xs text-stone-500"><input type="checkbox" readOnly checked={on} /> {t?.nama} · {t?.id}</div>
                      <div className="text-sm font-medium mt-1">{IKON[c.jenis]} {c.ringkas}</div>
                      <div className="text-[11px] text-stone-500">oleh {st.persona.find((p) => p.id === c.pencatatId)?.nama} · {c.perangkat}</div>
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => setCek(menunggu.map((c) => c.id))}>Pilih semua</Button>
                <Button onClick={() => { st.setujui(cek); setCek([]); }} disabled={!cek.length}>Setujui {cek.length || ""}</Button>
              </div>
            </>
          )}
        </>
      )}

      {tab === "riwayat" && (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {st.catatan.filter((c) => c.usahaId === ws.id && (!pekerja || c.pencatatId === me.id)).sort((a, b) => b.waktu - a.waktu).slice(0, 40).map((c) => (
            <Card key={c.id} className="!p-0 !border-0 !shadow-none">
              <div className="text-[11px] text-stone-500 mb-1 px-1">{st.ternak.find((t) => t.id === c.ternakId)?.nama}</div>
              <LabelCatatan c={c} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HalamanCatatan() {
  return <Suspense><Isi /></Suspense>;
}
