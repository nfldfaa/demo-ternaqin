"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { boleh } from "@/lib/rbac";
import { Badge, Button, Card, Field, Header, Section, Sheet, inputCls } from "@/components/ui";
import { relatif, tgl } from "@/lib/util";
import type { Barang } from "@/lib/types";

type Mode = "masuk" | "pakai" | "hitung";

export default function Inventaris() {
  const st = useStore();
  const { me, ws } = useMe();
  const [aktif, setAktif] = useState<{ b: Barang; mode: Mode } | null>(null);
  const [jumlah, setJumlah] = useState("");
  const [batch, setBatch] = useState("");
  const [exp, setExp] = useState("");
  if (!ws) return null;
  const barang = st.barang.filter((b) => b.usahaId === ws.id);
  // Dokumen (inventory.view): pekerja lapangan memilih barang saat mencatat pemakaian tanpa melihat jumlah stok.
  const lihatStok = boleh(me, ws.jenis, "inventory.view");
  const kategori = [...new Set(barang.map((b) => b.kategori))];
  const nama = (id: string) => st.persona.find((p) => p.id === id)?.nama ?? "Anggota";

  const simpan = () => {
    if (!aktif || !jumlah) return;
    const n = Number(jumlah);
    if (aktif.mode === "masuk") st.barangMasuk(aktif.b.id, n, batch || `B-${Date.now() % 10000}`, exp ? Number(exp) : undefined);
    if (aktif.mode === "pakai") st.barangPakai(aktif.b.id, n);
    if (aktif.mode === "hitung") st.hitungUlang(aktif.b.id, n);
    setAktif(null); setJumlah(""); setBatch(""); setExp("");
  };

  return (
    <div>
      <Header title="Inventaris" back="/peternakan" sub={lihatStok ? "Stok pakan, obat, vaksin, dan alat" : "Catat pemakaian pakan, obat, dan vaksin"} />
      {kategori.map((k) => (
        <Section key={k} title={k}>
          <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
            {barang.filter((b) => b.kategori === k).map((b) => {
              const kurang = b.stok < b.minimum;
              return (
                <Card key={b.id} className="!p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm">{b.nama}</div>
                      {lihatStok && <div className="text-xs text-stone-500">Minimum {b.minimum} {b.satuan}</div>}
                    </div>
                    {lihatStok && <div className="text-right">
                      <div className={kurang ? "text-lg font-bold text-red-700" : "text-lg font-bold"}>{b.stok} <span className="text-xs font-normal text-stone-500">{b.satuan}</span></div>
                      {kurang && <Badge tone="merah">Di bawah minimum</Badge>}
                    </div>}
                  </div>
                  {lihatStok && b.batch.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {b.batch.map((bt) => <Badge key={bt.kode} tone={bt.kedaluwarsa && bt.kedaluwarsa - Date.now() < 30 * 86400000 ? "kuning" : "abu"}>{bt.kode} · {bt.jumlah}{bt.kedaluwarsa ? ` · exp ${tgl(bt.kedaluwarsa)}` : ""}</Badge>)}
                    </div>
                  )}
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {boleh(me, ws?.jenis, "inventory.stock_in") && <Button size="sm" variant="secondary" onClick={() => setAktif({ b, mode: "masuk" })}>Masuk</Button>}
                    <Button size="sm" variant="outline" onClick={() => setAktif({ b, mode: "pakai" })}>Pakai</Button>
                    <Button size="sm" variant="ghost" onClick={() => setAktif({ b, mode: "hitung" })} disabled={!boleh(me, ws?.jenis, "inventory.count")}>Hitung ulang</Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </Section>
      ))}

      {lihatStok && <Section title="Mutasi terakhir">
        <Card className="!p-0 divide-y divide-line">
          {st.mutasi.filter((m) => barang.some((b) => b.id === m.barangId)).slice(0, 8).map((m) => {
            const b = barang.find((x) => x.id === m.barangId)!;
            return (
              <div key={m.id} className="flex justify-between gap-2 px-3 py-2 text-sm">
                <div><div className="font-medium">{b.nama}</div><div className="text-[11px] text-stone-500">{nama(m.oleh)} · {relatif(m.waktu)}{m.catatan ? ` · ${m.catatan}` : ""}</div></div>
                <div className={m.jenis === "masuk" ? "text-emerald-700 font-semibold" : m.jenis === "pakai" ? "text-stone-700 font-semibold" : "text-sky-700 font-semibold"}>{m.jenis === "masuk" ? "+" : m.jenis === "pakai" ? "−" : "="}{m.jumlah} {b.satuan}</div>
              </div>
            );
          })}
        </Card>
      </Section>}

      <Sheet open={!!aktif} onClose={() => setAktif(null)} title={aktif ? `${aktif.mode === "masuk" ? "Barang masuk" : aktif.mode === "pakai" ? "Pemakaian" : "Hitung ulang"}: ${aktif.b.nama}` : ""}>
        <Field label={aktif?.mode === "hitung" ? `Jumlah hasil hitung fisik (${aktif?.b.satuan})` : `Jumlah (${aktif?.b.satuan})`} hint={aktif?.mode === "pakai" ? "Batch yang paling dekat kedaluwarsa dipakai lebih dulu." : aktif?.mode === "hitung" ? "Hitung fisik tanpa melihat angka di sistem. Selisihnya dicatat otomatis." : undefined}>
          <input type="number" inputMode="decimal" className={inputCls} value={jumlah} onChange={(e) => setJumlah(e.target.value)} />
        </Field>
        {aktif?.mode === "masuk" && (
          <div className="grid grid-cols-2 gap-2">
            <Field label="Kode batch"><input className={inputCls} value={batch} onChange={(e) => setBatch(e.target.value)} /></Field>
            <Field label="Kedaluwarsa (hari lagi)"><input type="number" className={inputCls} value={exp} onChange={(e) => setExp(e.target.value)} /></Field>
          </div>
        )}
        <Button full onClick={simpan} disabled={!jumlah}>Simpan</Button>
      </Sheet>
    </div>
  );
}
