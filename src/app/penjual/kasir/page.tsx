"use client";
import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { stokPenjual, useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Button, Card, Empty, Field, Header, Section, Sheet, SimNote } from "@/components/ui";
import { cx, kg, rupiah } from "@/lib/util";

const HARGA: Record<string, number> = { "Has dalam": 220_000, "Has luar": 170_000, "Daging paha": 140_000, "Sandung lamur": 135_000, "Daging iga": 120_000, "Sengkel": 130_000, "Tetelan": 90_000, "Tulang": 35_000, "Lemak": 30_000 };
const METODE = ["Tunai", "QRIS toko", "Transfer"];
type Item = { labelId: string; bagian: string; berat: number; hargaKg: number };

export default function Kasir() {
  const st = useStore();
  const { ws } = useMe();
  const [keranjang, setKeranjang] = useState<Item[]>([]);
  const [metode, setMetode] = useState("Tunai");
  const [struk, setStruk] = useState<{ total: number; items: Item[] } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  if (!ws) return null;
  const stok = stokPenjual(st, ws.id).filter((r) => r.sisa > 0.01);
  const total = keranjang.reduce((a, i) => a + i.berat * i.hargaKg, 0);
  const ubah = (i: number, d: number) => setKeranjang(keranjang.map((x, j) => (j === i ? { ...x, berat: Math.max(0.25, Math.round((x.berat + d) * 100) / 100) } : x)));

  const bayar = () => {
    const e = st.jual(keranjang, metode);
    setErr(e);
    if (!e) { setStruk({ total, items: keranjang }); setKeranjang([]); }
  };

  return (
    <div>
      <Header title="Kasir" sub="Pembeli membayar langsung ke toko. TernaQin tidak memotong biaya." />
      <Section title="Pilih dari stok">
        {stok.length === 0 ? <Empty>Stok kosong.</Empty> : (
          <div className="grid grid-cols-2 gap-2">
            {stok.map((r) => (
              <button key={r.labelId + r.bagian} onClick={() => setKeranjang([...keranjang, { labelId: r.labelId, bagian: r.bagian, berat: 1, hargaKg: HARGA[r.bagian] ?? 100_000 }])} className="rounded-xl border border-line bg-panel p-3 text-left active:scale-[0.98]">
                <div className="font-semibold text-sm">{r.bagian}</div>
                <div className="text-[11px] text-stone-500">{r.labelId} · sisa {kg(r.sisa)}</div>
                <div className="text-sm font-bold text-emerald-700 mt-1">{rupiah(HARGA[r.bagian] ?? 100_000)}/kg</div>
              </button>
            ))}
          </div>
        )}
      </Section>

      <Section title="Keranjang">
        {keranjang.length === 0 ? <Empty>Ketuk bagian daging untuk menambahkan.</Empty> : (
          <Card className="!p-0 divide-y divide-line">
            {keranjang.map((it, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-2">
                <div className="flex-1"><div className="text-sm font-semibold">{it.bagian}</div><div className="text-[11px] text-stone-500">{it.labelId} · {rupiah(it.hargaKg)}/kg</div></div>
                <button className="rounded-full border p-1" onClick={() => ubah(i, -0.25)}><Minus size={14} /></button>
                <span className="w-14 text-center text-sm font-semibold">{it.berat} kg</span>
                <button className="rounded-full border p-1" onClick={() => ubah(i, 0.25)}><Plus size={14} /></button>
                <button className="p-1 text-stone-400" onClick={() => setKeranjang(keranjang.filter((_, j) => j !== i))}><Trash2 size={15} /></button>
              </div>
            ))}
            <div className="flex justify-between px-3 py-3 font-bold"><span>Total</span><span>{rupiah(total)}</span></div>
          </Card>
        )}
      </Section>

      {keranjang.length > 0 && (
        <>
          <Field label="Cara bayar">
            <div className="grid grid-cols-3 gap-1.5">{METODE.map((m) => <button key={m} onClick={() => setMetode(m)} className={cx("rounded-lg border py-2 text-sm font-semibold", metode === m ? "border-emerald-600 bg-emerald-50 text-emerald-800" : "border-line")}>{m}</button>)}</div>
          </Field>
          {err && <div className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
          <Button full size="lg" onClick={bayar}>Selesaikan {rupiah(total)}</Button>
        </>
      )}

      <Sheet open={!!struk} onClose={() => setStruk(null)} title="Penjualan tercatat">
        {struk && (
          <>
            <div className="rounded-xl border border-dashed border-stone-300 p-4 font-mono text-sm mb-3">
              <div className="text-center font-bold">{ws.nama}</div>
              <div className="text-center text-xs mb-2">{new Date().toLocaleString("id-ID")}</div>
              {struk.items.map((i, k) => <div key={k} className="flex justify-between"><span>{i.bagian} {i.berat}kg</span><span>{rupiah(i.berat * i.hargaKg)}</span></div>)}
              <div className="flex justify-between border-t border-dashed mt-2 pt-2 font-bold"><span>TOTAL</span><span>{rupiah(struk.total)}</span></div>
              <div className="mt-2 text-center text-xs">Pindai QR di kemasan untuk melihat asal daging</div>
            </div>
            <SimNote>Struk dikirim lewat WhatsApp bila pembeli memberikan nomornya (simulasi).</SimNote>
            <div className="mt-3"><Button full onClick={() => setStruk(null)}>Transaksi baru</Button></div>
          </>
        )}
      </Sheet>
    </div>
  );
}
