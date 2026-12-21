"use client";
import { useState } from "react";
import { CheckCircle2, Circle, Wrench } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { boleh } from "@/lib/rbac";
import { Badge, Button, Card, Field, Header, Section, Sheet, Tabs, inputCls } from "@/components/ui";
import { rupiah, tgl } from "@/lib/util";

export default function Operasional() {
  const st = useStore();
  const { me, ws } = useMe();
  const pekerja = me?.lapis === "pekerja";
  const [tab, setTab] = useState<"tugas" | "biaya">("tugas");
  const [rusak, setRusak] = useState(false);
  const [teks, setTeks] = useState("");
  const [biaya, setBiaya] = useState(false);
  const [b, setB] = useState({ kategori: "Pakan", jumlah: "", ket: "" });
  if (!ws || !me) return null;
  const tugas = st.tugas.filter((k) => k.usahaId === ws.id && (!pekerja || k.petugasId === me.id || k.jenis === "alat_rusak"));
  const nama = (id: string) => st.persona.find((p) => p.id === id)?.nama ?? "Anggota";
  const daftarBiaya = st.biaya.filter((x) => x.usahaId === ws.id);
  const perKat = daftarBiaya.reduce<Record<string, number>>((a, x) => ({ ...a, [x.kategori]: (a[x.kategori] ?? 0) + x.jumlah }), {});
  const total = daftarBiaya.reduce((a, x) => a + x.jumlah, 0);

  return (
    <div>
      <Header title="Operasional" back={pekerja ? undefined : "/peternakan"} sub="Tugas harian, perawatan, dan biaya" />
      {boleh(me, ws.jenis, "expense.summary.view") && <Tabs value={tab} onChange={setTab} items={[{ v: "tugas", label: "Tugas" }, { v: "biaya", label: "Biaya" }]} />}

      {tab === "tugas" && (
        <>
          {(["rutin", "perawatan", "alat_rusak"] as const).map((j) => {
            const list = tugas.filter((k) => k.jenis === j);
            if (!list.length) return null;
            return (
              <Section key={j} title={j === "rutin" ? "Tugas rutin hari ini" : j === "perawatan" ? "Perawatan" : "Laporan alat rusak"}>
                <Card className="!p-0 divide-y divide-line">
                  {list.map((k) => (
                    <button key={k.id} disabled={!!k.selesaiPada} onClick={() => { st.selesaikanTugas(k.id); st.setToast("Tugas ditandai selesai"); }} className="flex w-full items-center gap-3 px-3 py-3 text-left disabled:opacity-60">
                      {k.selesaiPada ? <CheckCircle2 className="text-emerald-600" size={22} /> : <Circle className="text-stone-300" size={22} />}
                      <div className="flex-1">
                        <div className={k.selesaiPada ? "text-sm line-through" : "text-sm font-medium"}>{k.judul}</div>
                        <div className="text-[11px] text-stone-500">{k.jam !== "—" ? `${k.jam} · ` : ""}{nama(k.petugasId)}</div>
                      </div>
                      {j === "alat_rusak" && !k.selesaiPada && <Badge tone="merah">Perlu diperbaiki</Badge>}
                    </button>
                  ))}
                </Card>
              </Section>
            );
          })}
          <Button variant="outline" full onClick={() => setRusak(true)}><Wrench size={16} />Laporkan alat rusak</Button>
        </>
      )}

      {tab === "biaya" && (
        <>
          <Card className="mb-4">
            <div className="text-xs text-stone-500">Total biaya tercatat</div>
            <div className="text-2xl font-bold">{rupiah(total)}</div>
            <div className="mt-3 space-y-1.5">
              {Object.entries(perKat).map(([k, v]) => (
                <div key={k}>
                  <div className="flex justify-between text-xs"><span>{k}</span><span className="font-medium">{rupiah(v)}</span></div>
                  <div className="h-1.5 rounded-full bg-stone-100"><div className="h-1.5 rounded-full bg-emerald-600" style={{ width: `${(v / total) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </Card>
          <Section title="Riwayat biaya" action={boleh(me, ws.jenis, "expense.create") ? <Button size="sm" onClick={() => setBiaya(true)}>Tambah</Button> : undefined}>
            <Card className="!p-0 divide-y divide-line">
              {daftarBiaya.map((x) => (
                <div key={x.id} className="flex justify-between px-3 py-2 text-sm"><div><div className="font-medium">{x.keterangan}</div><div className="text-[11px] text-stone-500">{x.kategori} · {tgl(x.waktu)}</div></div><div className="font-semibold">{rupiah(x.jumlah)}</div></div>
              ))}
            </Card>
          </Section>
        </>
      )}

      <Sheet open={rusak} onClose={() => setRusak(false)} title="Laporkan alat rusak">
        <Field label="Alat apa dan rusak seperti apa?"><input className={inputCls} value={teks} onChange={(e) => setTeks(e.target.value)} placeholder="contoh: Pompa air Kandang C bocor" /></Field>
        <Button full disabled={!teks} onClick={() => { st.laporAlatRusak(teks); setTeks(""); setRusak(false); }}>Kirim laporan</Button>
      </Sheet>
      <Sheet open={biaya} onClose={() => setBiaya(false)} title="Tambah biaya">
        <Field label="Kategori"><select className={inputCls} value={b.kategori} onChange={(e) => setB({ ...b, kategori: e.target.value })}>{["Pakan", "Gaji", "Kesehatan", "Listrik dan air", "Perawatan", "Transportasi"].map((k) => <option key={k}>{k}</option>)}</select></Field>
        <Field label="Jumlah (Rp)"><input type="number" className={inputCls} value={b.jumlah} onChange={(e) => setB({ ...b, jumlah: e.target.value })} /></Field>
        <Field label="Keterangan"><input className={inputCls} value={b.ket} onChange={(e) => setB({ ...b, ket: e.target.value })} /></Field>
        <Button full disabled={!b.jumlah} onClick={() => { st.tambahBiaya(b.kategori, Number(b.jumlah), b.ket || b.kategori); setBiaya(false); setB({ kategori: "Pakan", jumlah: "", ket: "" }); st.setToast("Biaya tercatat"); }}>Simpan</Button>
      </Sheet>
    </div>
  );
}
