"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Circle, ClipboardList, ListChecks, Plus, QrCode, Wallet } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { boleh } from "@/lib/rbac";
import { KartuCerdas } from "@/components/cerdas";
import { KepalaBeranda, type AksiItem } from "@/components/beranda";
import { KartuJudul, Stat } from "@/components/ui";
import { TernakAvatar } from "@/components/bits";
import { GrafikArea, PilihPeriode, Spark, TileBatang, deretPeriode, deretTetap, type Periode } from "@/components/grafik";
import { HARI, cx, rupiahRingkas } from "@/lib/util";

const kartu = "kartu-bayang rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5";

export default function BerandaPeternakan() {
  const st = useStore();
  const { me, ws } = useMe();
  const [periode, setPeriode] = useState<Periode>("1B");
  if (!ws || !me) return null;
  const now = Date.now();
  const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
  const pekerja = me.lapis === "pekerja";
  const lihatUang = boleh(me, ws.jenis, "keuangan.lihat");
  const bisaUndang = boleh(me, ws.jenis, ["anggota.kelola", "anggota.kelola.pekerja"]);

  const ternak = st.ternak.filter((t) => t.pemegangId === ws.id && !["dipotong", "di_luar"].includes(t.status));
  const aktif = ternak.filter((t) => ["aktif", "siap_jual", "titipan", "dalam_proses"].includes(t.status));
  const catatUsaha = st.catatan.filter((c) => c.usahaId === ws.id);
  const catatHariIni = catatUsaha.filter((c) => c.waktu >= hariIni.getTime()).length;
  const menunggu = catatUsaha.filter((c) => c.status === "menunggu").length;
  const tugas = st.tugas.filter((k) => k.usahaId === ws.id && (!pekerja || k.petugasId === me.id));
  const tugasBuka = tugas.filter((k) => !k.selesaiPada);
  const biaya = st.biaya.filter((b) => b.usahaId === ws.id && b.waktu >= now - 30 * HARI).reduce((a, b) => a + b.jumlah, 0);
  const masuk = st.pesanan.filter((p) => p.penjualId === ws.id).reduce((a, p) => a + p.danaDilepas, 0);
  const totalBobot = aktif.reduce((a, t) => a + t.bobot, 0);
  const siapJual = aktif.filter((t) => t.status === "siap_jual").length;
  const titipan = aktif.filter((t) => t.status === "titipan").length;

  // Pakan tercatat hari ini: ternak aktif yang sudah punya catatan pakan (target MVP 85%).
  const lengkap = aktif.filter((t) => catatUsaha.some((c) => c.ternakId === t.id && c.jenis === "pakan" && c.waktu >= hariIni.getTime())).length;
  const persenLengkap = aktif.length ? Math.round((lengkap / aktif.length) * 100) : 0;

  const hitung = (j: string) => aktif.filter((t) => t.jenis === j && t.status !== "titipan").length;
  const tot = Math.max(1, aktif.length);
  const komposisi = [
    { label: "Sapi", persen: (hitung("Sapi") / tot) * 100, warna: "oranye" as const, ket: `${hitung("Sapi")} ekor` },
    { label: "Kambing", persen: (hitung("Kambing") / tot) * 100, warna: "kuning" as const, ket: `${hitung("Kambing")} ekor` },
    { label: "Domba", persen: (hitung("Domba") / tot) * 100, warna: "tinta" as const, ket: `${hitung("Domba")} ekor` },
    { label: "Titipan", persen: (titipan / tot) * 100, warna: "hijau" as const, ket: `${titipan} ekor` },
  ];

  const data = deretPeriode(totalBobot, periode, ws.id.length + 3, 0.22);
  const ubah = ((data[data.length - 1].nilai - data[0].nilai) / (data[0].nilai || 1)) * 100;

  const aksi: AksiItem[] = pekerja
    ? [
        { label: "Catat", icon: ClipboardList, href: "/peternakan/catatan", utama: true, diBawah: true },
        { label: "Pindai QR", icon: QrCode, href: "/pindai" },
        { label: "Tugas", icon: ListChecks, href: "/peternakan/operasional" },
        { label: "Usulkan ternak", icon: Plus, href: "/peternakan/ternak?tambah=1" },
      ]
    : [
        { label: "Catat", icon: ClipboardList, href: "/peternakan/catatan", utama: true, diBawah: true },
        { label: "Pindai QR", icon: QrCode, href: "/pindai" },
        { label: "Tambah ternak", icon: Plus, href: "/peternakan/ternak?tambah=1" },
        { label: "Jual", icon: Wallet, href: "/peternakan/penjualan" },
      ];

  // Anak kandang hanya melihat hal yang bisa ia kerjakan sendiri.
  const saringPekerja = (s: { id: string }) => /^(pakan|timbang-|henti-|exp-)/.test(s.id);

  return (
    <div>
      <KepalaBeranda nama={me.nama} aksi={aksi} />

      <div className="grid grid-cols-1 gap-3 md:gap-4 lg:grid-cols-12">
        {/* 1. Yang perlu dikerjakan sekarang: di HP tampil paling atas, di laptop di samping kartu utama */}
        <KartuCerdas usahaId={ws.id} max={4} saring={pekerja ? saringPekerja : undefined} className="lg:order-2 lg:col-span-4" />

        {/* 2. Kartu utama */}
        {pekerja ? (
          <section className="relative overflow-hidden rounded-[var(--radius-container)] bg-hero p-5 text-white md:p-6 lg:order-1 lg:col-span-8">
            <div className="hatch-terang pointer-events-none absolute inset-0 opacity-60" />
            <div className="relative">
              <div className="text-sm text-white/80">Tugas hari ini</div>
              <div className="angka mt-1 text-[44px] leading-none md:text-[52px]">{tugas.length - tugasBuka.length}<span className="text-[22px] text-white/70"> / {tugas.length} selesai</span></div>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {tugas.slice(0, 6).map((k) => (
                  <button key={k.id} type="button" disabled={!!k.selesaiPada} onClick={() => { st.selesaikanTugas(k.id); st.setToast("Tugas selesai"); }} className="flex items-center gap-3 rounded-[18px] bg-black/15 px-3.5 py-3 text-left transition enabled:hover:bg-black/25">
                    {k.selesaiPada ? <CheckCircle2 size={18} className="shrink-0 text-tile-yellow" /> : <Circle size={18} className="shrink-0 text-white/70" />}
                    <span className={cx("min-w-0 flex-1 truncate text-sm", !!k.selesaiPada && "text-white/60 line-through")}>{k.judul}</span>
                    <span className="text-xs text-white/70">{k.jam}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        ) : aktif.length === 0 ? (
          <section className="relative overflow-hidden rounded-[var(--radius-container)] bg-hero p-5 text-white md:p-7 lg:order-1 lg:col-span-8">
            <div className="text-sm text-white/80">Mulai dari sini</div>
            <h2 className="mt-1 text-[26px] font-semibold leading-tight tracking-tight md:text-[32px]">Daftarkan ternak pertama Anda</h2>
            <p className="mt-2 max-w-md text-sm text-white/80">Setiap ternak mendapat QR sendiri. Setelah itu tim kandang bisa mulai mencatat pakan, timbang, dan kesehatan.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/peternakan/ternak?tambah=1" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#0b3d1f]"><Plus size={17} />Tambah ternak</Link>
              {bisaUndang && <Link href="/akun/tim" className="inline-flex h-11 items-center gap-2 rounded-full bg-white/15 px-5 text-sm font-semibold text-white ring-1 ring-white/30">Undang tim</Link>}
            </div>
          </section>
        ) : (
          <section className="relative overflow-hidden rounded-[var(--radius-container)] bg-hero p-4 text-white md:p-6 lg:order-1 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm text-white/80">Total bobot hidup</div>
                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                  <span className="angka text-[38px] leading-none md:text-[48px]">{totalBobot.toLocaleString("id-ID")}<span className="text-[20px] text-white/70 md:text-[24px]"> kg</span></span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[13px] font-medium text-[#0b3d1f]">{ubah >= 0 ? "↗" : "↘"} {Math.abs(ubah).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</span>
                </div>
                <div className="mt-1.5 text-[13px] text-white/75">{aktif.length} ekor{ws.rekamJejak ? ` · rekam jejak ${ws.rekamJejak}/100` : ""}</div>
              </div>
              <PilihPeriode value={periode} onChange={setPeriode} />
            </div>
            <GrafikArea data={data} gaya="hero" tinggi={190} className="mt-4" format={(n) => `${Math.round(n).toLocaleString("id-ID")}`} />
          </section>
        )}

        {/* 3. Angka ringkas */}
        <div className="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-4 lg:order-3 lg:col-span-12">
          <Stat label="Ternak" value={aktif.length} sub={`${siapJual} siap jual · ${titipan} titipan`} mark="hijau" />
          <Stat label="Pakan tercatat" value={`${persenLengkap}%`} sub={`${lengkap}/${aktif.length} ekor · target 85%`} mark="kuning" tone={persenLengkap < 85 ? "kuning" : undefined} />
          {lihatUang ? <Stat label="Biaya 30 hari" value={rupiahRingkas(biaya)} sub="pakan, gaji, obat" mark="merah" />
            : pekerja ? <Stat label="Catatan hari ini" value={catatHariIni} sub="semua kandang" mark="merah" />
            : <Stat label="Perlu disetujui" value={menunggu} sub="catatan anak kandang" mark="merah" />}
          {lihatUang ? <Stat label="Dana masuk" value={rupiahRingkas(masuk)} sub="dari penjualan" mark="biru" />
            : <Stat label="Tugas terbuka" value={tugasBuka.length} sub={pekerja ? "untuk Anda" : "semua kandang"} mark="biru" />}
        </div>

        {/* 4. Detail sekunder */}
        <section className={cx(kartu, "lg:order-4 lg:col-span-8")}>
          <KartuJudul title="Pantauan ternak" href="/peternakan/ternak" />
          <div className="divide-y divide-line">
            {aktif.slice(0, 5).map((t, i) => {
              const seri = deretTetap(t.bobot, 8, i + 2, 0.05, t.masaHentiSampai && t.masaHentiSampai > now ? -0.04 : 0.12);
              const ubahT = ((seri[7] - seri[0]) / seri[0]) * 100;
              return (
                <Link key={t.id} href={`/peternakan/ternak/${t.id}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <TernakAvatar t={t} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-medium text-stone-900">{t.nama}</div>
                    <div className="truncate text-[12px] text-stone-500">{t.jenis} {t.ras} · {t.kandang}</div>
                  </div>
                  <Spark data={seri} className="hidden sm:block" />
                  <div className="w-[76px] shrink-0 text-right">
                    <div className="angka text-[15px] text-stone-900">{t.bobot} kg</div>
                    <div className={cx("text-[12px] font-medium", ubahT >= 0 ? "text-tile-green" : "text-tile-orange")}>{ubahT >= 0 ? "+" : ""}{ubahT.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className={cx(kartu, "lg:order-5 lg:col-span-4")}>
          <KartuJudul title="Komposisi" href="/peternakan/ternak" />
          <TileBatang items={komposisi} tinggi={200} />
        </section>
      </div>
    </div>
  );
}
