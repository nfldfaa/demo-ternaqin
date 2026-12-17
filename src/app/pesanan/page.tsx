"use client";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Card, Empty, Header } from "@/components/ui";
import { TernakAvatar } from "@/components/bits";
import { StatusPesananBadge } from "@/components/pesanan";
import { rupiah, tgl } from "@/lib/util";

export default function DaftarPesanan() {
  const st = useStore();
  const { me } = useMe();
  if (!me) return null;
  const list = st.pesanan.filter((p) => p.pembeliPersonaId === me.id || (me.usahaId && (p.pembeliUsahaId === me.usahaId || p.penjualId === me.usahaId))).sort((a, b) => b.dibuat - a.dibuat);
  return (
    <div>
      <Header title="Pesanan" sub="Pembelian dan penjualan ternak" />
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        {list.length === 0 && <Empty>Belum ada pesanan.</Empty>}
        {list.map((p) => {
          const t = st.ternak.find((x) => x.id === p.ternakId)!;
          const jual = p.penjualId === me.usahaId;
          return (
            <Card key={p.id} href={`/pesanan/${p.id}`} className="!p-3">
              <div className="flex items-center gap-3">
                <TernakAvatar t={t} size={40} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{t.nama} · {p.id}</div>
                  <div className="text-xs text-stone-500">{jual ? `Dijual ke ${p.pembeliNama}` : `Dibeli dari ${st.usaha.find((u) => u.id === p.penjualId)?.nama}`} · {tgl(p.dibuat)}</div>
                </div>
                <div className="text-sm font-bold">{rupiah(p.total)}</div>
              </div>
              <div className="mt-2"><StatusPesananBadge s={p.status} /></div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
