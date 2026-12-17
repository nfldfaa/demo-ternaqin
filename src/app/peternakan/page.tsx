"use client";
import Link from "next/link";
import { Boxes, ClipboardList, LayoutGrid, Plus, Wallet, Wrench } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { KartuCerdas } from "@/components/cerdas";
import { Card, Section, Stat } from "@/components/ui";
import { TernakAvatar, StatusBadge } from "@/components/bits";
import { rupiah, relatif } from "@/lib/util";

export default function BerandaPeternakan() {
  const st = useStore();
  const { me, ws } = useMe();
  if (!ws) return null;
  const ternak = st.ternak.filter((t) => t.pemegangId === ws.id && !["dipotong", "di_luar"].includes(t.status));
  const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
  const catatHariIni = st.catatan.filter((c) => c.usahaId === ws.id && c.waktu >= hariIni.getTime()).length;
  const pekerja = me?.lapis === "pekerja";
  const tugasSaya = st.tugas.filter((k) => k.usahaId === ws.id && (k.petugasId === me?.id || !pekerja) && !k.selesaiPada);
  const bulanIni = new Date(); bulanIni.setDate(1); bulanIni.setHours(0, 0, 0, 0);
  const biaya = st.biaya.filter((b) => b.usahaId === ws.id && b.waktu >= bulanIni.getTime() - 30 * 86400000).reduce((a, b) => a + b.jumlah, 0);
  const masuk = st.pesanan.filter((p) => p.penjualId === ws.id).reduce((a, p) => a + p.danaDilepas, 0);

  const menu = [
    { href: "/peternakan/ternak", label: "Ternak", icon: LayoutGrid, ket: `${ternak.length} ekor` },
    { href: "/peternakan/catatan", label: "Catatan harian", icon: ClipboardList, ket: `${catatHariIni} hari ini` },
    { href: "/peternakan/inventaris", label: "Inventaris", icon: Boxes, ket: "Pakan, obat, alat" },
    { href: "/peternakan/operasional", label: "Operasional", icon: Wrench, ket: `${tugasSaya.length} tugas terbuka` },
    ...(!pekerja ? [{ href: "/peternakan/penjualan", label: "Penjualan", icon: Wallet, ket: "Tawaran dan pesanan" }] : []),
  ];

  const menunggu = st.catatan.filter((c) => c.usahaId === ws.id && c.status === "menunggu").length;
  const pemilik = me?.lapis === "pemilik";

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm text-stone-500">Selamat datang,</div>
          <h1 className="text-2xl font-bold tracking-tight md:text-[28px]">{me?.nama}</h1>
        </div>
        <div className="hidden gap-2 md:flex">
          <Link href="/peternakan/catatan" className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold text-on-brand"><ClipboardList size={16} />Catat kegiatan</Link>
          {!pekerja && <Link href="/peternakan/ternak?tambah=1" className="flex h-10 items-center gap-1.5 rounded-full border border-line bg-panel px-4 text-sm font-semibold text-stone-800 hover:bg-panel-2"><Plus size={16} />Tambah ternak</Link>}
        </div>
      </div>

      {pekerja ? (
        <Card className="mb-5 bg-gradient-to-br from-hero-from to-hero-to !border-0 text-on-hero md:!p-6">
          <div className="text-sm opacity-80">Tugas Anda hari ini</div>
          <div className="text-3xl font-bold mt-1">{tugasSaya.length} tersisa</div>
          <div className="mt-3 flex gap-2">
            <Link href="/peternakan/catatan" className="rounded-full bg-panel px-4 py-2 text-sm font-semibold text-emerald-800">Catat kegiatan</Link>
            <Link href="/peternakan/operasional" className="rounded-full bg-current/15 px-4 py-2 text-sm font-semibold">Lihat tugas</Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-2 mb-5 lg:grid-cols-4 lg:gap-3">
          <Stat label="Ternak dipelihara" value={ternak.length} sub={`${ternak.filter((t) => t.status === "titipan").length} titipan`} />
          <Stat label="Catatan hari ini" value={catatHariIni} sub={`${menunggu} menunggu persetujuan`} />
          {pemilik ? <Stat label="Biaya 30 hari" value={rupiah(biaya)} /> : <Stat label="Menunggu persetujuan" value={menunggu} sub="catatan anak kandang" tone={menunggu ? "kuning" : undefined} />}
          {pemilik ? <Stat label="Dana penjualan masuk" value={rupiah(masuk)} tone="hijau" /> : <Stat label="Tugas terbuka" value={tugasSaya.length} sub="untuk semua anak kandang" />}
        </div>
      )}

      <div className="lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-6">
        <div>
          <Section title="Perlu perhatian">
            <KartuCerdas usahaId={ws.id} />
          </Section>

          <Section title="Ternak" action={!pekerja ? <Link href="/peternakan/ternak?tambah=1" className="flex items-center gap-1 text-sm font-semibold text-emerald-700"><Plus size={16} />Tambah</Link> : <Link href="/peternakan/ternak" className="text-sm font-semibold text-emerald-700">Lihat semua</Link>}>
            <div className="grid gap-2 md:grid-cols-2">
              {ternak.slice(0, 6).map((t) => (
                <Card key={t.id} href={`/peternakan/ternak/${t.id}`} className="!p-3 flex items-center gap-3">
                  <TernakAvatar t={t} size={40} />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{t.nama} <span className="font-mono text-[11px] text-stone-400">{t.id}</span></div>
                    <div className="text-xs text-stone-500 truncate">{t.jenis} {t.ras} · {t.bobot} kg · ditimbang {relatif(t.tanggalTimbang)}</div>
                  </div>
                  <StatusBadge s={t.status} />
                </Card>
              ))}
            </div>
          </Section>
        </div>

        <div>
          <Section title="Menu">
            <div className="grid grid-cols-2 gap-2">
              {menu.map((m) => (
                <Card key={m.href} href={m.href} className="!p-3">
                  <m.icon size={20} className="text-emerald-700" />
                  <div className="mt-2 font-semibold text-sm">{m.label}</div>
                  <div className="text-xs text-stone-500">{m.ket}</div>
                </Card>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
