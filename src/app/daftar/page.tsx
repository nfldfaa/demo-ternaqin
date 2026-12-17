"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Beef, Check, MailCheck, ShoppingBasket, Store, Warehouse } from "lucide-react";
import { useStore, type DataDaftar } from "@/lib/store";
import { BingkaiAuth, Galat } from "@/components/auth";
import { portalDaftar } from "@/lib/portal";
import { Button, Field, inputCls } from "@/components/ui";
import { cx } from "@/lib/util";

type Jenis = DataDaftar["jenis"];

const JENIS: { v: Jenis; judul: string; ket: string; icon: typeof Beef }[] = [
  { v: "peternakan", judul: "Peternakan", ket: "Catat ternak harian, kelola tim kandang, jual ternak", icon: Warehouse },
  { v: "rph", judul: "Rumah Potong Hewan", ket: "Terima ternak, proses potong, terbitkan label induk", icon: Beef },
  { v: "penjual", judul: "Penjual daging", ket: "Toko, lapak pasar, atau restoran. Stok per label dan kasir", icon: Store },
  { v: "pembeli", judul: "Pembeli", ket: "Beli ternak, pantau pesanan, simpan poin dari halaman QR", icon: ShoppingBasket },
];

const TEMPAT = ["Toko daging", "Lapak pasar", "Restoran", "Katering"];
const KODE_DEMO = "246810";

export default function Daftar() {
  const router = useRouter();
  const daftar = useStore((s) => s.daftar);
  const [langkah, setLangkah] = useState(0);
  const [galat, setGalat] = useState("");
  const [d, setD] = useState<DataDaftar>({ jenis: "peternakan", nama: "", email: "", telepon: "", sandi: "", namaUsaha: "", kota: "", alamat: "", halal: true, jenisTempat: TEMPAT[0] });
  const [ulang, setUlang] = useState("");
  const [setuju, setSetuju] = useState(false);
  const [kode, setKode] = useState("");

  const pembeli = d.jenis === "pembeli";
  const urutan = useMemo(() => (pembeli ? ["jenis", "akun", "verifikasi"] : ["jenis", "usaha", "akun", "verifikasi"]), [pembeli]);
  const nama = urutan[langkah];
  const ubah = (p: Partial<DataDaftar>) => setD((x) => ({ ...x, ...p }));

  const lanjut = () => {
    setGalat("");
    if (nama === "usaha") {
      if (!d.namaUsaha?.trim() || !d.kota?.trim() || !d.alamat?.trim()) return setGalat("Lengkapi nama usaha, kota, dan alamat.");
    }
    if (nama === "akun") {
      if (!d.nama.trim()) return setGalat("Isi nama lengkap Anda.");
      if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) return setGalat("Format email belum benar.");
      if (d.sandi.length < 8) return setGalat("Kata sandi minimal 8 karakter.");
      if (d.sandi !== ulang) return setGalat("Ulangi kata sandi dengan isi yang sama.");
      if (!setuju) return setGalat("Centang persetujuan syarat dan kebijakan privasi dulu.");
      if (useStore.getState().persona.some((p) => p.email.toLowerCase() === d.email.trim().toLowerCase())) return setGalat("Email ini sudah dipakai akun lain. Coba masuk saja.");
    }
    if (nama === "verifikasi") {
      if (kode.trim() !== KODE_DEMO) return setGalat("Kode verifikasi salah.");
      const r = daftar(d);
      if (!r.ok) return setGalat(r.pesan);
      router.push(`/masuk/${portalDaftar(d.jenis)}?email=${encodeURIComponent(r.email)}&baru=1`);
      return;
    }
    setLangkah(langkah + 1);
  };

  const label = pembeli ? "Akun pembeli" : "Akun admin";

  return (
    <BingkaiAuth>
      <div className="mb-5 flex gap-1.5">
        {urutan.map((u, i) => <div key={u} className={cx("h-1.5 flex-1 rounded-full transition", i <= langkah ? "bg-brand" : "bg-panel-2")} />)}
      </div>

      {nama === "jenis" && (
        <>
          <h1 className="text-[26px] font-semibold tracking-tight text-stone-900">Daftar TernaQin</h1>
          <p className="mt-1 mb-5 text-sm text-stone-500">Pilih jenis akun. Untuk usaha, Anda jadi pemilik atau Admin dan bisa menambah tim setelah masuk.</p>
          <div className="space-y-2">
            {JENIS.map((j) => {
              const Icon = j.icon;
              const aktif = d.jenis === j.v;
              return (
                <button key={j.v} onClick={() => ubah({ jenis: j.v })} className={cx("flex w-full items-center gap-3 rounded-[var(--radius-container)] border p-3.5 text-left transition", aktif ? "border-emerald-500 bg-emerald-50" : "border-line bg-panel hover:border-stone-300")}>
                  <span className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-full", aktif ? "bg-brand text-on-brand" : "bg-panel-2 text-stone-600")}><Icon size={20} /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-stone-900">{j.judul}</span>
                    <span className="block text-xs text-stone-500">{j.ket}</span>
                  </span>
                  <span className={cx("grid h-6 w-6 place-items-center rounded-full border", aktif ? "border-emerald-500 bg-emerald-500 text-white" : "border-line")}>{aktif && <Check size={14} />}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {nama === "usaha" && (
        <>
          <h1 className="text-[22px] font-semibold tracking-tight text-stone-900">Data usaha</h1>
          <p className="mt-1 mb-5 text-sm text-stone-500">{JENIS.find((j) => j.v === d.jenis)?.judul}. Data ini tampil di halaman QR untuk pembeli.</p>
          {galat && <Galat>{galat}</Galat>}
          <Field label="Nama usaha"><input className={inputCls} value={d.namaUsaha} onChange={(e) => ubah({ namaUsaha: e.target.value })} placeholder={d.jenis === "rph" ? "RPH Maju Jaya" : d.jenis === "penjual" ? "Toko Daging Sejahtera" : "Peternakan Berkah"} /></Field>
          <Field label="Kota atau kabupaten"><input className={inputCls} value={d.kota} onChange={(e) => ubah({ kota: e.target.value })} placeholder="Boyolali" /></Field>
          <Field label="Alamat"><textarea className={cx(inputCls, "h-20 py-2.5")} value={d.alamat} onChange={(e) => ubah({ alamat: e.target.value })} placeholder="Desa, kecamatan, kabupaten, provinsi" /></Field>
          {d.jenis === "rph" && (
            <label className="mb-3 flex items-center gap-2.5 text-sm text-stone-700"><input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={!!d.halal} onChange={(e) => ubah({ halal: e.target.checked })} />Punya sertifikat halal</label>
          )}
          {d.jenis === "penjual" && (
            <Field label="Jenis tempat">
              <div className="flex flex-wrap gap-1.5">{TEMPAT.map((t) => <button key={t} onClick={() => ubah({ jenisTempat: t })} className={cx("rounded-full border px-3 py-1.5 text-sm", d.jenisTempat === t ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-line bg-panel-2 text-stone-700")}>{t}</button>)}</div>
            </Field>
          )}
        </>
      )}

      {nama === "akun" && (
        <>
          <h1 className="text-[22px] font-semibold tracking-tight text-stone-900">{label}</h1>
          <p className="mt-1 mb-5 text-sm text-stone-500">{pembeli ? "Dipakai untuk masuk dan menerima kabar pesanan." : d.jenis === "peternakan" ? "Akun ini jadi Pemilik peternakan. Manajer dan anak kandang ditambahkan setelah masuk." : "Akun ini jadi Admin usaha. Anggota tim ditambahkan setelah masuk."}</p>
          {galat && <Galat>{galat}</Galat>}
          <Field label="Nama lengkap"><input className={inputCls} value={d.nama} onChange={(e) => ubah({ nama: e.target.value })} autoComplete="name" placeholder="Nama sesuai KTP" /></Field>
          <Field label="Email"><input className={inputCls} type="email" value={d.email} onChange={(e) => ubah({ email: e.target.value })} autoComplete="email" inputMode="email" placeholder="nama@usaha.id" /></Field>
          <Field label="Nomor WhatsApp" hint="Untuk kabar pesanan dan pengingat tugas"><input className={inputCls} type="tel" value={d.telepon} onChange={(e) => ubah({ telepon: e.target.value })} autoComplete="tel" inputMode="tel" placeholder="0812 xxxx xxxx" /></Field>
          <Field label="Kata sandi" hint="Minimal 8 karakter"><input className={inputCls} type="password" value={d.sandi} onChange={(e) => ubah({ sandi: e.target.value })} autoComplete="new-password" /></Field>
          <Field label="Ulangi kata sandi"><input className={inputCls} type="password" value={ulang} onChange={(e) => setUlang(e.target.value)} autoComplete="new-password" /></Field>
          <label className="mb-2 flex items-start gap-2.5 text-sm text-stone-600"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-emerald-600" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />Saya setuju dengan syarat layanan dan kebijakan privasi TernaQin.</label>
        </>
      )}

      {nama === "verifikasi" && (
        <>
          <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-700"><MailCheck size={26} /></div>
          <h1 className="text-[22px] font-semibold tracking-tight text-stone-900">Cek email Anda</h1>
          <p className="mt-1 mb-4 text-sm text-stone-500">Kami mengirim kode 6 angka ke <b className="text-stone-800">{d.email}</b>.</p>
          <div className="mb-4 rounded-[var(--radius-component)] border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">Demo: email tidak benar-benar dikirim. Kodenya <b>{KODE_DEMO}</b>.</div>
          {galat && <Galat>{galat}</Galat>}
          <Field label="Kode verifikasi"><input className={cx(inputCls, "text-center text-lg tracking-[0.5em]")} inputMode="numeric" maxLength={6} value={kode} onChange={(e) => setKode(e.target.value.replace(/\D/g, ""))} placeholder="••••••" /></Field>
        </>
      )}

      {nama === "jenis" && galat && <Galat>{galat}</Galat>}
      <div className="mt-6 flex gap-2">
        {langkah > 0 && <Button variant="outline" onClick={() => { setGalat(""); setLangkah(langkah - 1); }}><ArrowLeft size={17} />Kembali</Button>}
        <Button full onClick={lanjut} className="flex-1">{nama === "verifikasi" ? "Buat akun" : "Lanjut"}{nama !== "verifikasi" && <ArrowRight size={17} />}</Button>
      </div>
      <p className="mt-5 text-center text-sm text-stone-500">Sudah punya akun? <Link href="/masuk" className="font-semibold text-emerald-700">Masuk</Link></p>
    </BingkaiAuth>
  );
}
