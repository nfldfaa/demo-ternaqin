"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Badge, Button, Card, Empty, Header, Tabs } from "@/components/ui";
import { TernakAvatar } from "@/components/bits";
import { StatusPesananBadge } from "@/components/pesanan";
import { relatif, rupiah, tgl } from "@/lib/util";

export default function Penjualan() {
  const st = useStore();
  const { ws } = useMe();
  const router = useRouter();
  const [tab, setTab] = useState<"tawaran" | "pesanan" | "titip">("tawaran");
  if (!ws) return null;
  const milik = st.ternak.filter((t) => t.pemegangId === ws.id);
  const tawaran = st.tawaran.filter((w) => w.status === "terbuka" && milik.some((t) => t.id === w.ternakId));
  const pesanan = st.pesanan.filter((p) => p.penjualId === ws.id).sort((a, b) => b.dibuat - a.dibuat);
  const titip = pesanan.filter((p) => p.status === "titip_berjalan");
  const dijual = milik.filter((t) => t.status === "siap_jual");
  const namaPembeli = (pid: string) => {
    const p = st.persona.find((x) => x.id === pid);
    const w = st.tawaran.find((x) => x.pembeliId === pid);
    const u = st.usaha.find((x) => x.id === (p?.usahaId ?? w?.pembeliUsahaId));
    return u?.nama ?? p?.nama ?? w?.pembeliNama ?? "Pembeli";
  };

  return (
    <div>
      <Header title="Penjualan" sub="Tawaran, pesanan, dan ternak titipan" />
      <Card className="mb-4 !p-3">
        <div className="text-xs text-stone-500 mb-2">Sedang tampil di pasar</div>
        <div className="flex gap-2 overflow-x-auto">
          {dijual.length === 0 && <span className="text-sm text-stone-500">Belum ada. Buka ternak lalu tandai siap jual.</span>}
          {dijual.map((t) => (
            <button key={t.id} onClick={() => router.push(`/peternakan/ternak/${t.id}`)} className="flex shrink-0 items-center gap-2 rounded-xl border border-line px-2 py-1.5">
              <TernakAvatar t={t} size={28} /><div className="text-left"><div className="text-xs font-semibold">{t.nama}</div><div className="text-[10px] text-stone-500">{rupiah(t.harga ?? 0)}</div></div>
            </button>
          ))}
        </div>
      </Card>

      <Tabs value={tab} onChange={setTab} items={[{ v: "tawaran", label: "Tawaran", n: tawaran.length }, { v: "pesanan", label: "Pesanan" }, { v: "titip", label: "Titipan", n: titip.length }]} />

      {tab === "tawaran" && (
        <div className="grid items-start gap-3 lg:grid-cols-2">
          {tawaran.length === 0 && <Empty>Belum ada tawaran terbuka.</Empty>}
          {milik.filter((t) => tawaran.some((w) => w.ternakId === t.id)).map((t) => (
            <Card key={t.id}>
              <div className="flex items-center gap-3 mb-3">
                <TernakAvatar t={t} size={40} />
                <div className="flex-1"><div className="font-semibold">{t.nama}</div><div className="text-xs text-stone-500">Harga pasang {rupiah(t.harga ?? 0)}</div></div>
              </div>
              <div className="space-y-2">
                {tawaran.filter((w) => w.ternakId === t.id).sort((a, b) => b.harga - a.harga).map((w, i) => (
                  <div key={w.id} className="rounded-xl bg-stone-50 p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold">{rupiah(w.harga)} {i === 0 && <Badge tone="hijau">Tertinggi</Badge>}</div>
                        <div className="text-xs text-stone-500">{namaPembeli(w.pembeliId)} · {relatif(w.waktu)}</div>
                        {w.titipHari && <div className="text-xs text-amber-700 mt-0.5">Minta titip {w.titipHari} hari{t.gratisRawat ? " (gratis rawat)" : ` · biaya rawat ${rupiah((t.tarifRawat ?? 0) * w.titipHari)}`}</div>}
                      </div>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <Button size="sm" variant="outline" onClick={() => { st.jawabTawaran(w.id, false); st.setToast("Tawaran ditolak"); }}>Tolak</Button>
                      <Button size="sm" onClick={() => { const pid = st.jawabTawaran(w.id, true); st.setToast("Tawaran diterima. Tawaran lain ditolak otomatis"); if (pid) router.push(`/pesanan/${pid}`); }}>Terima</Button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-stone-500">Satu pembeli hanya punya satu tawaran aktif. Tawaran baru menggantikan yang lama.</p>
            </Card>
          ))}
        </div>
      )}

      {tab === "pesanan" && (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {pesanan.map((p) => {
            const t = st.ternak.find((x) => x.id === p.ternakId)!;
            return (
              <Card key={p.id} href={`/pesanan/${p.id}`} className="!p-3">
                <div className="flex items-center gap-3">
                  <TernakAvatar t={t} size={36} />
                  <div className="flex-1 min-w-0"><div className="font-semibold text-sm">{t.nama} · {p.id}</div><div className="text-xs text-stone-500 truncate">{p.pembeliNama} · {rupiah(p.total)}</div></div>
                </div>
                <div className="mt-2 flex items-center justify-between"><StatusPesananBadge s={p.status} />{p.status === "dibayar" && <span className="text-xs font-semibold text-emerald-700">Kirim ternak →</span>}</div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "titip" && (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {titip.length === 0 && <Empty>Tidak ada titipan berjalan.</Empty>}
          {titip.map((p) => {
            const t = st.ternak.find((x) => x.id === p.ternakId)!;
            return (
              <Card key={p.id} href={`/pesanan/${p.id}`}>
                <div className="flex items-center gap-3">
                  <TernakAvatar t={t} size={40} />
                  <div className="flex-1"><div className="font-semibold">{t.nama}</div><div className="text-xs text-stone-500">Milik {p.pembeliNama} · ambil paling lambat {tgl(p.tanggalAmbil!)}</div></div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-emerald-50 p-2"><div className="text-stone-500">Sudah diterima</div><div className="font-bold text-emerald-800">{rupiah(p.danaDilepas)}</div></div>
                  <div className="rounded-lg bg-amber-50 p-2"><div className="text-stone-500">Dana jaminan ditahan</div><div className="font-bold text-amber-800">{rupiah(p.danaDitahan)}</div></div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
