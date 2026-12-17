"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Boxes, CheckCircle2, Circle, ClipboardList, LayoutGrid, Plus, Wallet, Wrench } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { KartuCerdas } from "@/components/cerdas";
import { KartuJudul, Stat } from "@/components/ui";
import { TernakAvatar, StatusBadge } from "@/components/bits";
import { GrafikArea, Meteran, MeterGaris, PilihPeriode, Spark, TileBatang, deretPeriode, deretTetap, type Periode } from "@/components/grafik";
import { HARI, cx, rupiah, rupiahRingkas } from "@/lib/util";

function sapaan() {
  const j = new Date().getHours();
  return j < 11 ? "Selamat pagi" : j < 15 ? "Selamat siang" : j < 18 ? "Selamat sore" : "Selamat malam";
}

export default function BerandaPeternakan() {
  const st = useStore();
  const { me, ws } = useMe();
  const [periode, setPeriode] = useState<Periode>("1B");
  if (!ws || !me) return null;
  const now = Date.now();
  const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
  const pekerja = me.lapis === "pekerja";
  const pemilik = me.lapis === "pemilik";

  const ternak = st.ternak.filter((t) => t.pemegangId === ws.id && !["dipotong", "di_luar"].includes(t.status));
  const aktif = ternak.filter((t) => ["aktif", "siap_jual", "titipan", "dalam_proses"].includes(t.status));
  const catatUsaha = st.catatan.filter((c) => c.usahaId === ws.id);
  const catatHariIni = catatUsaha.filter((c) => c.waktu >= hariIni.getTime()).length;
  const catatKemarin = catatUsaha.filter((c) => c.waktu >= hariIni.getTime() - HARI && c.waktu < hariIni.getTime()).length;
  const menunggu = catatUsaha.filter((c) => c.status === "menunggu").length;
  const tugas = st.tugas.filter((k) => k.usahaId === ws.id && (!pekerja || k.petugasId === me.id));
  const tugasBuka = tugas.filter((k) => !k.selesaiPada);
  const biaya = st.biaya.filter((b) => b.usahaId === ws.id && b.waktu >= now - 30 * HARI).reduce((a, b) => a + b.jumlah, 0);
  const masuk = st.pesanan.filter((p) => p.penjualId === ws.id).reduce((a, p) => a + p.danaDilepas, 0);
  const totalBobot = aktif.reduce((a, t) => a + t.bobot, 0);
  const nilaiTernak = aktif.reduce((a, t) => a + (t.harga ?? t.bobot * (t.jenis === "Sapi" ? 52_000 : 70_000)), 0);

  // Kelengkapan catatan: ternak aktif yang punya catatan pakan hari ini (target MVP 85%).
  const lengkap = aktif.filter((t) => catatUsaha.some((c) => c.ternakId === t.id && c.jenis === "pakan" && c.waktu >= hariIni.getTime())).length;
  const persenLengkap = aktif.length ? Math.round((lengkap / aktif.length) * 100) : 0;

  const hitung = (f: (j: string) => boolean) => aktif.filter((t) => f(t.jenis) && t.status !== "titipan").length;
  const tot = Math.max(1, aktif.length);
  const komposisi = [
    { label: "Sapi", persen: (hitung((j) => j === "Sapi") / tot) * 100, warna: "oranye" as const, ket: `${hitung((j) => j === "Sapi")} ekor` },
    { label: "Kambing", persen: (hitung((j) => j === "Kambing") / tot) * 100, warna: "kuning" as const, ket: `${hitung((j) => j === "Kambing")} ekor` },
    { label: "Domba", persen: (hitung((j) => j === "Domba") / tot) * 100, warna: "tinta" as const, ket: `${hitung((j) => j === "Domba")} ekor` },
    { label: "Titipan", persen: (aktif.filter((t) => t.status === "titipan").length / tot) * 100, warna: "hijau" as const, ket: `${aktif.filter((t) => t.status === "titipan").length} ekor` },
  ];

  const data = deretPeriode(totalBobot, periode, ws.id.length + 3, 0.22);
  const ubah = ((data[data.length - 1].nilai - data[0].nilai) / (data[0].nilai || 1)) * 100;

  const menu = [
    { href: "/peternakan/ternak", label: "Ternak", icon: LayoutGrid, ket: `${ternak.length} ekor` },
    { href: "/peternakan/catatan", label: "Catatan", icon: ClipboardList, ket: `${catatHariIni} hari ini` },
    { href: "/peternakan/inventaris", label: "Inventaris", icon: Boxes, ket: "Pakan, obat, alat" },
    { href: "/peternakan/operasional", label: pekerja ? "Tugas" : "Operasional", icon: Wrench, ket: `${tugasBuka.length} terbuka` },
    ...(!pekerja ? [{ href: "/peternakan/penjualan", label: "Penjualan", icon: Wallet, ket: "Tawaran, pesanan" }] : []),
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <div className="min-w-0">
          <div className="text-[13px] text-stone-500 md:text-sm">{sapaan()},</div>
          <h1 className="truncate text-[26px] font-medium tracking-[-0.03em] text-stone-900 md:text-[34px]">{me.nama}</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/peternakan/catatan" className="flex h-11 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold text-on-brand md:px-5"><ClipboardList size={16} />Catat</Link>
          {!pekerja && <Link href="/peternakan/ternak?tambah=1" className="flex h-11 items-center gap-1.5 rounded-full border border-line bg-panel px-4 text-sm font-semibold text-stone-800 hover:bg-panel-2 md:px-5"><Plus size={16} /><span className="hidden sm:inline">Tambah ternak</span><span className="sm:hidden">Ternak</span></Link>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:gap-4 lg:grid-cols-12">
        {/* Kartu utama hijau dengan grafik */}
        {pekerja ? (
          <section className="relative overflow-hidden rounded-[var(--radius-container)] bg-hero p-5 text-white md:p-6 lg:col-span-8">
            <div className="hatch-terang pointer-events-none absolute inset-0 opacity-60" />
            <div className="relative">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm text-white/80">Tugas Anda hari ini</div>
                  <div className="angka mt-1 text-[44px] leading-none md:text-[56px]">{tugasBuka.length}<span className="text-[22px] text-white/70"> / {tugas.length}</span></div>
                  <div className="mt-2 text-sm text-white/80">{tugas.length - tugasBuka.length} selesai · {catatHariIni} catatan hari ini</div>
                </div>
                <Link href="/peternakan/operasional" aria-label="Lihat tugas" className="grid h-11 w-11 place-items-center rounded-full bg-white text-[#0b3d1f]"><ArrowUpRight size={18} /></Link>
              </div>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {tugas.slice(0, 6).map((k) => (
                  <div key={k.id} className="flex items-center gap-3 rounded-[18px] bg-black/15 px-3.5 py-3">
                    {k.selesaiPada ? <CheckCircle2 size={18} className="shrink-0 text-tile-yellow" /> : <Circle size={18} className="shrink-0 text-white/70" />}
                    <span className={cx("min-w-0 flex-1 truncate text-sm", !!k.selesaiPada && "text-white/60 line-through")}>{k.judul}</span>
                    <span className="text-xs text-white/70">{k.jam}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <section className="relative overflow-hidden rounded-[var(--radius-container)] bg-hero p-4 text-white md:p-6 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm text-white/80">Total bobot hidup</div>
                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                  <span className="angka text-[38px] leading-none md:text-[52px]">{totalBobot.toLocaleString("id-ID")}<span className="text-[20px] text-white/70 md:text-[24px]"> kg</span></span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[13px] font-medium text-[#0b3d1f]">{ubah >= 0 ? "↗" : "↘"} {Math.abs(ubah).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</span>
                </div>
                <div className="mt-1.5 text-[13px] text-white/75">{aktif.length} ekor dipelihara · perkiraan nilai {rupiah(nilaiTernak)}</div>
              </div>
              <PilihPeriode value={periode} onChange={setPeriode} />
            </div>
            <GrafikArea data={data} gaya="hero" tinggi={210} className="mt-4" format={(n) => `${Math.round(n).toLocaleString("id-ID")}`} />
          </section>
        )}

        {/* Angka ringkas */}
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:col-span-4">
          <Stat label="Ternak dipelihara" value={aktif.length} sub={`${aktif.filter((t) => t.status === "titipan").length} titipan · ${aktif.filter((t) => t.status === "siap_jual").length} siap jual`} mark="hijau" />
          <Stat label="Catatan hari ini" value={catatHariIni} sub={catatKemarin ? `${catatKemarin} kemarin` : "belum ada kemarin"} mark="kuning" />
          {pemilik
            ? <Stat label="Biaya 30 hari" value={rupiahRingkas(biaya)} sub="pakan, gaji, kesehatan" mark="merah" />
            : <Stat label="Menunggu setuju" value={menunggu} sub="catatan anak kandang" mark="merah" tone={menunggu ? "kuning" : undefined} />}
          {pemilik
            ? <Stat label="Dana masuk" value={rupiahRingkas(masuk)} sub="sudah dilepas DOKU" mark="biru" />
            : <Stat label="Tugas terbuka" value={tugasBuka.length} sub={pekerja ? "untuk Anda" : "semua anak kandang"} mark="biru" />}
          <div className="col-span-2 flex items-center justify-between gap-3 rounded-[24px] border border-line bg-panel px-4 py-3 md:px-5">
            <div className="min-w-0"><div className="text-[13px] text-stone-500">Skor rekam jejak</div><div className="truncate text-[12px] text-stone-400">dipakai pembeli saat menilai usaha</div></div>
            <MeterGaris nilai={ws.rekamJejak} />
          </div>
        </div>

        {/* Komposisi ternak */}
        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-5">
          <KartuJudul title="Komposisi ternak" href="/peternakan/ternak" />
          <TileBatang items={komposisi} tinggi={200} />
        </section>

        {/* Kelengkapan catatan */}
        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-3">
          <KartuJudul title="Kelengkapan catatan" href="/peternakan/catatan" />
          <Meteran nilai={persenLengkap} />
          <div className="-mt-2 flex items-end justify-center gap-1">
            <span className="angka text-[40px] leading-none text-stone-900">{persenLengkap}</span>
            <span className="mb-1 text-sm text-stone-500">/100</span>
          </div>
          <p className="mt-2 text-center text-[12.5px] leading-relaxed text-stone-500">{lengkap} dari {aktif.length} ternak sudah dicatat pakannya hari ini. Target 85%.</p>
        </section>

        {/* Saran Sistem Cerdas */}
        <div className="lg:col-span-4"><KartuCerdas usahaId={ws.id} max={3} /></div>

        {/* Pantauan ternak */}
        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-8">
          <KartuJudul title="Pantauan ternak" href="/peternakan/ternak" action={<span className="hidden text-xs text-stone-500 sm:block">tren bobot 8 minggu</span>} />
          <div className="divide-y divide-line">
            {aktif.slice(0, 6).map((t, i) => {
              const seri = deretTetap(t.bobot, 8, i + 2, 0.05, t.masaHentiSampai && t.masaHentiSampai > now ? -0.04 : 0.12);
              const ubahT = ((seri[7] - seri[0]) / seri[0]) * 100;
              return (
                <Link key={t.id} href={`/peternakan/ternak/${t.id}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <TernakAvatar t={t} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-medium text-stone-900">{t.nama} <span className="font-mono text-[11px] font-normal text-stone-400">{t.id}</span></div>
                    <div className="truncate text-[12px] text-stone-500">{t.jenis} {t.ras} · {t.kandang}</div>
                  </div>
                  <Spark data={seri} className="hidden sm:block" />
                  <div className="w-[84px] shrink-0 text-right">
                    <div className="angka text-[15px] text-stone-900">{t.bobot} kg</div>
                    <div className={cx("text-[12px] font-medium", ubahT >= 0 ? "text-tile-green" : "text-tile-orange")}>{ubahT >= 0 ? "+" : ""}{ubahT.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</div>
                  </div>
                  <div className="hidden w-[104px] shrink-0 justify-end md:flex"><StatusBadge s={t.status} /></div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Menu cepat */}
        <section className="kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5 lg:col-span-4">
          <KartuJudul title="Menu cepat" />
          <div className="grid grid-cols-2 gap-2">
            {menu.map((m, i) => (
              <Link key={m.href} href={m.href} className={cx("group relative flex min-h-[108px] flex-col justify-between overflow-hidden rounded-[20px] p-3.5 transition", i === 0 ? "bg-tile-yellow text-[#141414]" : "bg-panel-2 text-stone-900 hover:bg-stone-200")}>
                <div className="flex items-start justify-between">
                  <m.icon size={20} />
                  <ArrowUpRight size={16} className="opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </div>
                <div>
                  <div className="text-[14px] font-medium">{m.label}</div>
                  <div className={cx("text-[12px]", i === 0 ? "text-black/60" : "text-stone-500")}>{m.ket}</div>
                </div>
              </Link>
            ))}
          </div>
          {!pekerja && menunggu > 0 && (
            <Link href="/peternakan/catatan" className="mt-3 flex items-center justify-between rounded-[20px] border border-line px-3.5 py-3 text-sm">
              <span className="text-stone-700">{menunggu} catatan menunggu persetujuan</span>
              <ArrowUpRight size={16} className="text-stone-500" />
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
