"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, Check, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { boleh } from "@/lib/rbac";
import { Badge, Button, Card, Empty, Field, Header, Row, Section, inputCls } from "@/components/ui";
import { TernakAvatar } from "@/components/bits";
import { cx, kisaran, relatif, tglJam } from "@/lib/util";
import type { Bagian, Ternak } from "@/lib/types";

const LANGKAH = ["gerbang", "timbang", "periksa", "potong", "label", "selesai"] as const;
const NAMA = ["Gerbang", "Timbang", "Periksa", "Potong", "Label", "Selesai"];

function templat(t: Ternak, berat: number): Bagian[] {
  const r = (x: number) => Math.round(berat * x * 10) / 10;
  if (t.jenis === "Sapi")
    return [["Has dalam", 0.012], ["Has luar", 0.02], ["Daging paha", 0.12], ["Sandung lamur", 0.035], ["Daging iga", 0.047], ["Sengkel", 0.03], ["Tetelan", 0.04], ["Tulang", 0.1], ["Lemak", 0.027], ["Jeroan", 0.06], ["Kepala", 0.035], ["Kaki dan buntut", 0.027], ["Kulit", 0.075]].map(([n, p]) => ({ nama: n as string, berat: r(p as number) }));
  return [["Daging paha", 0.14], ["Daging bahu", 0.09], ["Daging iga", 0.06], ["Tulang", 0.1], ["Jeroan", 0.08], ["Kepala", 0.06], ["Kulit", 0.08]].map(([n, p]) => ({ nama: n as string, berat: r(p as number) }));
}

export default function ProsesRph() {
  const { id } = useParams<{ id: string }>();
  const st = useStore();
  const { me, ws } = useMe();
  const router = useRouter();
  const t = st.ternak.find((x) => x.id === id);
  const p = st.proses.find((x) => x.ternakId === id);
  const [berat, setBerat] = useState("");
  const [cat, setCat] = useState("");
  const [karkas, setKarkas] = useState("");
  const [ket, setKet] = useState("");
  const [layak, setLayak] = useState<"layak" | "sebagian" | "buang">("layak");
  const [bagian, setBagian] = useState<Bagian[] | null>(null);
  if (!t) return <Empty>Ternak tidak ditemukan.</Empty>;
  if (!p) {
    return (
      <div>
        <Header title={t.nama} back="/rph" sub={t.id} />
        <Card className="text-center"><p className="text-sm text-stone-600 mb-3">Ternak belum dipindai di gerbang.</p><Button onClick={() => st.mulaiGerbang(t.id)}>Pindai sekarang</Button></Card>
      </div>
    );
  }
  const idx = p.tahap === "ditolak" ? -1 : LANGKAH.indexOf(p.tahap);
  const [a, b] = kisaran(t.jenis, t.ras);
  const hk = karkas && p.beratTerima ? Math.round((Number(karkas) / p.beratTerima) * 1000) / 10 : null;
  const luar = hk !== null && (hk < a || hk > b);
  const pekerja = !boleh(me, ws?.jenis, "label.issue");
  const bisaPeriksa = boleh(me, ws?.jenis, "slaughter.antemortem");
  const bisaPutusTahan = boleh(me, ws?.jenis, "slaughter.hold.decide");
  const asal = st.usaha.find((u) => u.id === t.pemilikId && u.jenis === "peternakan") ?? st.usaha.find((u) => u.id === st.catatan.find((c) => c.ternakId === t.id)?.usahaId);
  const bag = bagian ?? templat(t, p.beratTerima ?? t.bobot);
  const totalBag = Math.round(bag.reduce((x, y) => x + (Number(y.berat) || 0), 0) * 10) / 10;

  return (
    <div>
      <Header title={`Proses ${t.nama}`} back="/rph" sub={`${t.jenis} ${t.ras} · ${t.id} · dari ${asal?.nama}`} />
      <div className="flex gap-1 mb-4">
        {NAMA.map((n, i) => (
          <div key={n} className="flex-1 text-center">
            <div className={cx("h-1.5 rounded-full", p.tahap === "ditolak" ? "bg-red-300" : i < idx ? "bg-emerald-600" : i === idx ? "bg-emerald-400" : "bg-stone-200")} />
            <div className={cx("mt-1 text-[10px]", i === idx ? "font-bold text-emerald-800" : "text-stone-500")}>{n}</div>
          </div>
        ))}
      </div>

      <Card className="mb-4 flex items-center gap-3"><TernakAvatar t={t} size={44} /><div className="flex-1 text-sm"><div className="font-semibold">{t.nama}</div><div className="text-xs text-stone-500">Timbang terakhir di peternakan {t.bobot} kg, {relatif(t.tanggalTimbang)}</div></div><Button size="sm" variant="ghost" href={`/q/${t.id}`}>Riwayat</Button></Card>

      <Section title="1. Pemeriksaan di gerbang">
        <Card className="!p-3 space-y-1.5">
          {Object.entries(p.cekGerbang ?? {}).map(([k, ok]) => (
            <div key={k} className="flex items-center gap-2 text-sm">{ok ? <Check size={16} className="text-emerald-600" /> : <X size={16} className="text-red-600" />}<span className={ok ? "" : "text-red-700 font-medium"}>{k}</span></div>
          ))}
        </Card>
        {p.tahap === "ditolak" && !p.hasilPeriksa && !p.kelayakan && <div className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">Ternak tidak bisa diterima. Kembalikan ke pengirim dan hubungi Tim TernaQin bila perlu.</div>}
      </Section>

      {idx >= 1 && (
        <Section title="2. Timbang di RPH">
          {p.beratTerima === undefined || p.ditahanSelisih ? (
            <Card>
              {p.ditahanSelisih ? (
                <>
                  <div className="flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 mb-3"><AlertTriangle size={18} className="shrink-0" /><div>Berat di gerbang {p.beratTerima} kg, selisih <b>{p.selisihPersen}%</b> dari timbangan peternakan. Ternak ditahan, peternak dan Tim TernaQin diberi tahu.</div></div>
                  <p className="text-xs text-stone-600 mb-3">Bila dilanjutkan, label diberi tanda &quot;asal belum terverifikasi&quot;.</p>
                  {bisaPutusTahan ? <Button full variant="outline" onClick={() => st.lanjutSelisih(t.id)}>Pemilik memutuskan lanjut</Button> : <p className="text-xs text-stone-500">Keputusan lanjut diambil oleh Pemilik atau Manajer RPH.</p>}
                </>
              ) : (
                <>
                  <Field label="Berat hidup di gerbang (kg)" hint={`Dibandingkan dengan ${t.bobot} kg. Selisih lebih dari 5% ditahan, kecuali timbang terakhir lebih dari 7 hari lalu.`}><input type="number" inputMode="decimal" className={inputCls} value={berat} onChange={(e) => setBerat(e.target.value)} /></Field>
                  <div className="flex gap-1.5 mb-3"><button className="rounded-full bg-stone-100 px-2.5 py-1 text-xs" onClick={() => setBerat(String(Math.round(t.bobot * 0.99)))}>Contoh wajar: {Math.round(t.bobot * 0.99)} kg</button><button className="rounded-full bg-stone-100 px-2.5 py-1 text-xs" onClick={() => setBerat(String(Math.round(t.bobot * 0.9)))}>Contoh selisih: {Math.round(t.bobot * 0.9)} kg</button></div>
                  <Button full disabled={!berat} onClick={() => st.timbangRph(t.id, Number(berat))}>Simpan berat</Button>
                </>
              )}
            </Card>
          ) : (
            <Card className="!p-3"><Row label="Berat hidup" value={`${p.beratTerima} kg`} /><Row label="Selisih dari peternakan" value={<span className={Math.abs(p.selisihPersen ?? 0) > 5 ? "text-amber-700" : ""}>{p.selisihPersen}%</span>} /></Card>
          )}
        </Section>
      )}

      {idx >= 2 && (
        <Section title="3. Pemeriksaan sebelum potong">
          {p.tahap === "periksa" ? (
            <Card>
              {p.hasilPeriksa === "tunda" && <div className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Ditunda: {p.catatanPeriksa}. Periksa ulang setelah istirahat.</div>}
              {bisaPeriksa ? <>
              <Field label="Catatan pemeriksa"><input className={inputCls} value={cat} onChange={(e) => setCat(e.target.value)} placeholder="contoh: sehat, mata jernih, napas normal" /></Field>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="danger" onClick={() => st.periksa(t.id, "tolak", cat || "Tidak layak potong")}>Tolak</Button>
                <Button variant="outline" onClick={() => st.periksa(t.id, "tunda", cat || "Ternak stres, perlu istirahat")}>Tunda</Button>
                <Button onClick={() => st.periksa(t.id, "lolos", cat || "Sehat, layak potong")}>Lolos</Button>
              </div>
              </> : <p className="text-sm text-stone-600">Menunggu pemeriksaan oleh Pemilik atau Manajer RPH.</p>}
            </Card>
          ) : (
            <Card className="!p-3"><Row label="Hasil" value={<Badge tone={p.hasilPeriksa === "lolos" ? "hijau" : "merah"}>{p.hasilPeriksa}</Badge>} /><Row label="Catatan" value={p.catatanPeriksa} /></Card>
          )}
        </Section>
      )}

      {idx >= 3 && (
        <Section title="4. Pemotongan">
          {p.tahap === "potong" ? (
            <Card>
              <Row label="Juru sembelih" value="Pak Hasan (halal)" />
              <Field label="Berat karkas (kg)"><input type="number" inputMode="decimal" className={inputCls} value={karkas} onChange={(e) => setKarkas(e.target.value)} /></Field>
              {hk !== null && <div className={cx("mb-3 rounded-xl px-3 py-2 text-sm", luar ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-800")}>Hasil karkas <b>{hk}%</b>. Kisaran wajar {t.jenis} {t.ras}: {a}–{b}%.{luar ? " Di luar kisaran: tulis keterangan." : ""}</div>}
              {luar && <Field label="Keterangan wajib"><input className={inputCls} value={ket} onChange={(e) => setKet(e.target.value)} placeholder="contoh: ternak kurus, banyak lemak dibuang" /></Field>}
              <Field label="Kelayakan daging">
                <select className={inputCls} value={layak} onChange={(e) => setLayak(e.target.value as typeof layak)}><option value="layak">Layak seluruhnya</option><option value="sebagian">Layak sebagian</option><option value="buang">Tidak layak, dimusnahkan</option></select>
              </Field>
              <Button full disabled={!karkas || (luar && !ket)} onClick={() => st.potong(t.id, Number(karkas), layak, ket)}>Simpan pemotongan</Button>
            </Card>
          ) : (
            <Card className="!p-3"><Row label="Waktu sembelih" value={p.waktuSembelih ? tglJam(p.waktuSembelih) : "-"} /><Row label="Berat karkas" value={`${p.beratKarkas} kg`} /><Row label="Hasil karkas" value={<span className={p.diLuarKisaran ? "text-amber-700" : ""}>{p.hasilKarkas}% (kisaran {a}–{b}%)</span>} />{p.keteranganKarkas && <Row label="Keterangan" value={p.keteranganKarkas} />}</Card>
          )}
        </Section>
      )}

      {idx >= 4 && (
        <Section title="5. Label induk">
          {p.tahap === "label" ? (
            <Card>
              <p className="text-xs text-stone-600 mb-3">Satu label induk untuk satu ekor, mencakup semua bagian. Bagian yang dibuang tidak perlu dicatat.</p>
              <div className="space-y-1.5 mb-3">
                {bag.map((x, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input className={inputCls + " h-9 flex-1 text-sm"} value={x.nama} onChange={(e) => setBagian(bag.map((y, j) => (j === i ? { ...y, nama: e.target.value } : y)))} />
                    <input type="number" className={inputCls + " h-9 w-24 text-sm text-right"} value={x.berat} onChange={(e) => setBagian(bag.map((y, j) => (j === i ? { ...y, berat: Number(e.target.value) } : y)))} />
                    <span className="text-xs text-stone-500">kg</span>
                    <button className="p-1 text-stone-400" onClick={() => setBagian(bag.filter((_, j) => j !== i))}><X size={15} /></button>
                  </div>
                ))}
              </div>
              <button className="mb-3 text-sm font-semibold text-emerald-700" onClick={() => setBagian([...bag, { nama: "Bagian lain", berat: 0 }])}>+ Tambah bagian</button>
              <Row label="Total tercatat" value={`${totalBag} kg`} />
              {pekerja ? <p className="text-xs text-stone-500 mt-2">Label diterbitkan oleh Manajer RPH.</p> : <div className="mt-3"><Button full onClick={() => { const lid = st.terbitkanLabel(t.id, bag.filter((x) => x.berat > 0)); st.setToast(`Label ${lid} terbit`); router.push(`/rph/label/${lid}`); }}>Terbitkan label induk</Button></div>}
            </Card>
          ) : p.labelId ? (
            <Card href={`/rph/label/${p.labelId}`} className="!p-3 flex justify-between items-center"><span className="font-semibold">{p.labelId}</span><span className="text-sm text-emerald-700">Buka label →</span></Card>
          ) : null}
        </Section>
      )}

      {p.tahap === "ditolak" && (p.hasilPeriksa === "tolak" || p.kelayakan === "buang") && <div className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{p.kelayakan === "buang" ? "Daging dinyatakan tidak layak dan dimusnahkan. Tidak ada label yang terbit." : "Ternak ditolak saat pemeriksaan. Tidak dipotong."}</div>}
    </div>
  );
}
