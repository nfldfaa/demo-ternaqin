"use client";
import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { useMe } from "@/components/shell";
import { Header, Section, Tabs } from "@/components/ui";
import { DAFTAR_PERAN, IZIN, IZIN_DOKUMEN, PERAN_IZIN, boleh, kunciPeran, type Izin } from "@/lib/rbac";
import { cx } from "@/lib/util";

type Kelompok = "peternakan" | "rph" | "penjual" | "lain";
const KELOMPOK: { v: Kelompok; label: string }[] = [
  { v: "peternakan", label: "Peternakan" },
  { v: "rph", label: "Rumah Potong" },
  { v: "penjual", label: "Penjual Daging" },
  { v: "lain", label: "Pembeli dan Tim" },
];

/** Isi sel matriks: penuh, terbatas (dengan keterangan), atau tidak. */
function sel(izin: Set<Izin>, baris: Izin): string | true | null {
  if (izin.has(baris)) return true;
  if (baris === "anggota.kelola" && izin.has("anggota.kelola.pekerja")) return "Pekerja saja";
  if (baris === "ternak.daftar" && izin.has("ternak.usul")) return "Perlu disetujui";
  if (baris === "stok.hitung" && izin.has("stok.hitung.bersyarat")) return "Bila bukan pencatat pemakaian";
  return null;
}

export default function HakAkses() {
  const { me, ws } = useMe();
  const awal: Kelompok = ws?.jenis === "rph" || ws?.jenis === "penjual" || ws?.jenis === "peternakan" ? ws.jenis : "lain";
  const [k, setK] = useState<Kelompok>(awal);
  const saya = me ? kunciPeran(me, ws?.jenis) : null;
  const kolom = DAFTAR_PERAN.filter((d) => (k === "lain" ? d.kunci === "pembeli" || d.kunci === "tim" : d.kunci.startsWith(k + ":")));
  const set = Object.fromEntries(kolom.map((c) => [c.kunci, new Set(PERAN_IZIN[c.kunci])]));
  const baris = IZIN_DOKUMEN.filter((b) => kolom.some((c) => sel(set[c.kunci], b)));

  return (
    <div>
      <Header title="Hak akses tiap peran" back={boleh(me, ws?.jenis, "tim.lihat") ? "/akun/tim" : "/akun"} sub="Mengikuti TernaQin Documentation, bagian Jenis Usaha dan Peran" />
      <Tabs value={k} onChange={setK} items={KELOMPOK} />

      <Section title="Siapa boleh melakukan apa" className="mt-4">
        <div className="overflow-x-auto rounded-[var(--radius-container)] border border-line bg-panel">
          <table className="w-full text-[13px] md:text-sm">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="sticky left-0 z-10 min-w-[140px] bg-panel px-3 py-2.5 font-semibold text-stone-900">Kegiatan</th>
                {kolom.map((c) => (
                  <th key={c.kunci} className={cx("min-w-[76px] px-2 py-2.5 text-center text-xs font-semibold md:min-w-[110px] md:text-sm", c.kunci === saya ? "text-brand" : "text-stone-700")}>
                    {c.peran}{c.kunci === saya && <span className="block text-[11px] font-normal">Peran Anda</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {baris.map((b) => (
                <tr key={b} className="border-b border-line last:border-0">
                  <td className="sticky left-0 z-10 max-w-[160px] bg-panel px-3 py-2.5 text-stone-800 md:max-w-none">{IZIN[b]}</td>
                  {kolom.map((c) => {
                    const v = sel(set[c.kunci], b);
                    return (
                      <td key={c.kunci} className={cx("px-2 py-2.5 text-center", c.kunci === saya && "bg-emerald-500/5")}>
                        {v === true ? <Check size={17} className="mx-auto text-brand" aria-label="Boleh" />
                          : v ? <span className="text-[11px] font-medium leading-tight text-amber-700">{v}</span>
                          : <Minus size={15} className="mx-auto text-stone-300" aria-label="Tidak" />}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Aturan yang berlaku">
        <ul className="space-y-2 text-sm text-stone-600">
          <li>Peran di atas boleh mengerjakan tugas peran di bawahnya, tidak sebaliknya.</li>
          <li>Catatan tidak bisa disetujui sendiri selama masih ada pemilik atau pengelola lain di usaha itu.</li>
          <li>Ternak yang didaftarkan pekerja lapangan baru bisa dijual setelah disetujui pemilik atau pengelola.</li>
          <li>Pemilik mengelola semua anggota. Pengelola hanya mengelola pekerja lapangan.</li>
          <li>Tim TernaQin tidak bisa menambah atau mengoreksi catatan ternak.</li>
        </ul>
      </Section>
    </div>
  );
}
