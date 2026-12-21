"use client";
import { useState } from "react";
import { useMe } from "@/components/shell";
import { Badge, Header, Section } from "@/components/ui";
import { MATRIKS, MATRIKS_PANEL } from "@/lib/izin-dokumen";
import { KUNCI_DIPAKAI, boleh, kolomPersona, type Kolom } from "@/lib/rbac";
import { cx } from "@/lib/util";

const KOLOM: { k: Kolom; label: string }[] = [
  { k: "pemilik", label: "Pemilik" },
  { k: "pengelola", label: "Pengelola" },
  { k: "pekerja", label: "Pekerja lapangan" },
  { k: "dokter", label: "Dokter hewan" },
  { k: "pembeli", label: "Pembeli" },
  { k: "tamu", label: "Tanpa akun" },
];
const KOLOM_PANEL = [
  { k: "reviewer", label: "Peninjau kasus" },
  { k: "mediator", label: "Penengah sengketa" },
  { k: "finance", label: "Keuangan" },
  { k: "admin", label: "Admin" },
] as const;
const PANEL = "Panel Tim TernaQin";
const BAGIAN = [...new Set(MATRIKS.map((b) => b.bagian)), PANEL];

function Sel({ v, saya }: { v: string; saya: boolean }) {
  return (
    <td className={cx("px-2 py-2.5 text-center align-top", saya && "bg-emerald-500/5")}>
      {v === "✓" ? <span className="font-semibold text-brand" aria-label="Boleh">✓</span>
        : v ? <span className="text-[11px] font-medium leading-tight text-amber-700">{v}</span>
        : <span className="text-stone-300" aria-label="Tidak">–</span>}
    </td>
  );
}

export default function HakAkses() {
  const { me, ws } = useMe();
  const [bagian, setBagian] = useState(me?.lapis === "tim" ? PANEL : BAGIAN[0]);
  const saya = me?.lapis === "tim" ? null : kolomPersona(me, ws?.jenis);
  const baris = MATRIKS.filter((b) => b.bagian === bagian);
  const belum = (k: string) => !KUNCI_DIPAKAI.has(k);
  const th = "px-2 py-2.5 text-center text-xs font-semibold md:text-sm";

  return (
    <div>
      <Header title="Hak akses tiap peran" back={boleh(me, ws?.jenis, "member.view") ? "/akun/tim" : "/akun"} sub="Salinan PRD > 21. Hak Akses per Peran (RBAC) di TernaQin Documentation" />

      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {BAGIAN.map((b) => (
          <button key={b} onClick={() => setBagian(b)} className={cx("shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-medium transition", bagian === b ? "border-transparent bg-nav-aktif text-on-nav-aktif" : "border-line bg-panel text-stone-600 hover:text-stone-900")}>{b}</button>
        ))}
      </div>

      <Section title={bagian}>
        <div className="overflow-x-auto rounded-[var(--radius-container)] border border-line bg-panel">
          <table className="w-full text-[13px] md:text-sm">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="sticky left-0 z-10 min-w-[160px] bg-panel px-3 py-2.5 font-semibold text-stone-900">Kegiatan</th>
                {bagian === PANEL
                  ? KOLOM_PANEL.map((c) => <th key={c.k} className={cx(th, "min-w-[84px] text-stone-700")}>{c.label}</th>)
                  : KOLOM.map((c) => <th key={c.k} className={cx(th, "min-w-[84px]", c.k === saya ? "text-brand" : "text-stone-700")}>{c.label}{c.k === saya && <span className="block text-[11px] font-normal">Anda</span>}</th>)}
                {bagian === PANEL && <th className={cx(th, "min-w-[84px] text-stone-700")}>Petugas kedua</th>}
              </tr>
            </thead>
            <tbody>
              {bagian === PANEL
                ? MATRIKS_PANEL.map((b) => (
                  <tr key={b.kunci} className="border-b border-line last:border-0">
                    <td className="sticky left-0 z-10 max-w-[200px] bg-panel px-3 py-2.5 align-top text-stone-800 md:max-w-none">
                      {b.kegiatan}
                      <code className="mt-0.5 block text-[11px] text-stone-400">{b.kunci}</code>
                      {belum(b.kunci) && <Badge className="mt-1">Belum di prototype</Badge>}
                    </td>
                    {KOLOM_PANEL.map((c) => <Sel key={c.k} v={b.sel[c.k]} saya={false} />)}
                    <Sel v={b.dua === true ? "Ya" : b.dua || ""} saya={false} />
                  </tr>
                ))
                : baris.map((b) => (
                  <tr key={b.kunci} className="border-b border-line last:border-0">
                    <td className="sticky left-0 z-10 max-w-[200px] bg-panel px-3 py-2.5 align-top text-stone-800 md:max-w-none">
                      {b.kegiatan}
                      <code className="mt-0.5 block text-[11px] text-stone-400">{b.kunci}</code>
                      {belum(b.kunci) && <Badge className="mt-1">Belum di prototype</Badge>}
                    </td>
                    {KOLOM.map((c) => <Sel key={c.k} v={b.sel[c.k]} saya={c.k === saya} />)}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-stone-500">Ajukan berarti hasilnya baru berlaku setelah disetujui peran di atasnya. Sendiri berarti hanya untuk data miliknya. Gudang, Pelayanan, dan Pengiriman berarti hanya Karyawan dengan tugas itu.</p>
      </Section>

      <Section title="Aturan yang berlaku">
        <ul className="space-y-2 text-sm text-stone-600">
          <li>Peran di atas boleh mengerjakan tugas peran di bawahnya, tidak sebaliknya.</li>
          <li>Tidak ada yang menyetujui pekerjaannya sendiri selama ada orang lain dengan peran yang sama atau lebih tinggi di usaha itu.</li>
          <li>Ternak yang didaftarkan pekerja lapangan baru aktif setelah disetujui Pemilik atau Pengelola.</li>
          <li>Pemilik mengundang semua peran. Pengelola hanya mengundang pekerja lapangan. Mengubah peran dan mengeluarkan anggota hanya oleh Pemilik.</li>
          <li>Tim TernaQin bekerja dari Panel dan tidak bisa menambah atau mengoreksi catatan ternak.</li>
        </ul>
      </Section>
    </div>
  );
}
