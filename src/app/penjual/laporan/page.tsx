"use client";
import { useState } from "react";
import { stokPenjual, useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Badge, Button, Card, Field, Header, Section, Sheet, Stat, inputCls } from "@/components/ui";
import { kg, rupiah, tglJam } from "@/lib/util";

export default function LaporanPenjual() {
  const st = useStore();
  const { ws } = useMe();
  const [retur, setRetur] = useState(false);
  const [r, setR] = useState({ idx: 0, berat: "0.5" });
  if (!ws) return null;
  const jual = st.penjualan.filter((j) => j.usahaId === ws.id);
  const total = jual.reduce((a, j) => a + j.total, 0);
  const berat = jual.filter((j) => !j.retur && !j.metode.startsWith("Dibuang")).reduce((a, j) => a + j.items.reduce((x, i) => x + i.berat, 0), 0);
  const perBagian = jual.flatMap((j) => j.items.map((i) => ({ ...i, retur: j.retur }))).reduce<Record<string, number>>((a, i) => ({ ...a, [i.bagian]: (a[i.bagian] ?? 0) + (i.retur ? -i.berat : i.berat) }), {});
  const max = Math.max(...Object.values(perBagian), 1);
  const ulasan = st.ulasan.filter((u) => u.usahaId === ws.id);
  const rata = ulasan.length ? ulasan.reduce((a, u) => a + u.bintang, 0) / ulasan.length : 0;
  const stok = stokPenjual(st, ws.id);
  const nama = (id: string) => st.persona.find((p) => p.id === id)?.nama ?? id;

  return (
    <div>
      <Header title="Laporan" sub="Penjualan, retur, dan ulasan pembeli" />
      <div className="grid grid-cols-2 gap-2 mb-4">
        <Stat label="Total penjualan" value={rupiah(total)} tone="hijau" />
        <Stat label="Daging terjual" value={kg(berat)} />
        <Stat label="Ulasan pembeli" value={ulasan.length ? `★ ${rata.toFixed(1)}` : "-"} sub={`${ulasan.length} ulasan`} />
        <Stat label="Rekam jejak" value={ws.rekamJejak} sub="dari 100" />
      </div>
      <Section title="Terjual per bagian">
        <Card className="space-y-2">
          {Object.entries(perBagian).map(([b, v]) => (
            <div key={b}><div className="flex justify-between text-xs"><span>{b}</span><span className="font-medium">{kg(v)}</span></div><div className="h-1.5 rounded-full bg-stone-100"><div className="h-1.5 rounded-full bg-emerald-600" style={{ width: `${(v / max) * 100}%` }} /></div></div>
          ))}
        </Card>
      </Section>
      <Section title="Transaksi" action={<Button size="sm" variant="outline" onClick={() => setRetur(true)}>Catat retur</Button>}>
        <Card className="!p-0 divide-y divide-line">
          {jual.map((j) => (
            <div key={j.id} className="flex justify-between gap-2 px-3 py-2 text-sm">
              <div><div className="font-medium">{j.items.map((i) => `${i.bagian} ${i.berat}kg`).join(", ")}</div><div className="text-[11px] text-stone-500">{tglJam(j.waktu)} · {j.metode} · {nama(j.kasirId)}</div></div>
              <div className="text-right">{j.retur ? <Badge tone="merah">Retur</Badge> : null}<div className={j.total < 0 ? "font-semibold text-red-700" : "font-semibold"}>{rupiah(j.total)}</div></div>
            </div>
          ))}
        </Card>
      </Section>
      <Section title="Ulasan">
        <div className="space-y-2">{ulasan.map((u) => <Card key={u.id} className="!p-3"><div className="text-amber-500 text-sm">{"★".repeat(u.bintang)}</div><div className="text-sm">{u.teks}</div><div className="text-[11px] text-stone-500">Label {u.labelId}</div></Card>)}</div>
      </Section>
      <Sheet open={retur} onClose={() => setRetur(false)} title="Catat retur">
        <p className="text-sm text-stone-600 mb-3">Daging dikembalikan pembeli. Berat kembali ke stok dan uang dikembalikan langsung oleh toko.</p>
        <Field label="Bagian"><select className={inputCls} value={r.idx} onChange={(e) => setR({ ...r, idx: Number(e.target.value) })}>{stok.map((s, i) => <option key={i} value={i}>{s.bagian} · {s.labelId}</option>)}</select></Field>
        <Field label="Berat (kg)"><input type="number" className={inputCls} value={r.berat} onChange={(e) => setR({ ...r, berat: e.target.value })} /></Field>
        <Button full onClick={() => { const s = stok[r.idx]; if (!s) return; st.jual([{ labelId: s.labelId, bagian: s.bagian, berat: Number(r.berat), hargaKg: 140_000 }], "Retur tunai", true); setRetur(false); st.setToast("Retur tercatat, stok bertambah"); }}>Simpan retur</Button>
      </Sheet>
    </div>
  );
}
