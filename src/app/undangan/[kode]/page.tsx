"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Eye, EyeOff, LogOut, MailCheck } from "lucide-react";
import { useStore, type InfoUndangan } from "@/lib/store";
import { muatAkun } from "@/lib/awan";
import { PAKAI_SERVER } from "@/lib/konfig";
import { berandaUntuk, useMe } from "@/components/shell";
import { BingkaiAuth, Galat } from "@/components/auth";
import { Button, Card, Field, inputCls } from "@/components/ui";
import { tgl } from "@/lib/util";

const NAMA_JENIS = { peternakan: "Peternakan", rph: "Rumah Potong Hewan", penjual: "Penjual Daging" } as const;

export default function TerimaUndangan() {
  const { kode } = useParams<{ kode: string }>();
  const router = useRouter();
  const st = useStore();
  const { me } = useMe();
  const [info, setInfo] = useState<InfoUndangan | null>(null);
  const [tutup, setTutup] = useState("");
  const [f, setF] = useState({ nama: "", email: "", telepon: "", sandi: "", ulang: "" });
  const [lihat, setLihat] = useState(false);
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);

  useEffect(() => {
    if (me) return;
    let batal = false;
    st.lihatUndangan(kode).then((r) => {
      if (batal) return;
      if (r.ok) setInfo(r.info);
      else setTutup(r.pesan);
    });
    return () => { batal = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kode, me?.id]);

  if (me)
    return (
      <BingkaiAuth>
        <h1 className="text-2xl font-semibold text-stone-900">Anda sedang masuk sebagai {me.nama}</h1>
        <p className="mt-2 text-sm text-stone-600">Undangan ini untuk membuat akun anggota baru. Keluar dulu, lalu buka lagi link atau QR undangannya.</p>
        <div className="mt-5 flex gap-2">
          <Button onClick={() => st.keluar()}><LogOut size={16} />Keluar dan lanjutkan</Button>
          <Button variant="outline" href="/">Batal</Button>
        </div>
      </BingkaiAuth>
    );

  if (tutup)
    return (
      <BingkaiAuth>
        <h1 className="text-2xl font-semibold text-stone-900">Undangan tidak bisa dipakai</h1>
        <p className="mt-2 text-sm text-stone-600">{tutup}</p>
        <Button href="/masuk" className="mt-5">Ke halaman masuk</Button>
      </BingkaiAuth>
    );

  if (!info) return <BingkaiAuth><p className="text-sm text-stone-500">Memeriksa undangan…</p></BingkaiAuth>;

  const kirim = async () => {
    setGalat("");
    if (!f.nama.trim()) return setGalat("Isi nama Anda.");
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return setGalat("Isi email untuk masuk ke TernaQin.");
    if (info.jenisTujuan === "hp" && !f.telepon.trim()) return setGalat("Isi nomor HP yang diundang.");
    if (f.sandi.length < 8) return setGalat("Kata sandi minimal 8 karakter.");
    if (f.sandi !== f.ulang) return setGalat("Kedua kata sandi belum sama.");
    setProses(true);
    const r = await st.terimaUndangan(kode, { nama: f.nama, email: f.email, telepon: f.telepon, sandi: f.sandi });
    if (!r.ok) {
      setProses(false);
      return setGalat(r.pesan);
    }
    if (PAKAI_SERVER) {
      await muatAkun();
      st.setToast(`Selamat datang, ${r.persona.nama}`);
    }
    router.replace(berandaUntuk(r.persona, r.jenis));
  };

  return (
    <BingkaiAuth>
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-brand/15 text-brand"><MailCheck size={22} /></span>
      <h1 className="text-2xl font-semibold tracking-[-0.01em] text-stone-900">Gabung ke {info.usahaNama}</h1>
      <p className="mt-1.5 text-sm text-stone-600">{info.pengundang} mengundang Anda sebagai <b className="text-stone-900">{info.peran}</b> di {NAMA_JENIS[info.jenis as keyof typeof NAMA_JENIS] ?? "usaha"} ini.</p>

      <Card className="my-5 !bg-panel-2 text-sm">
        <div className="flex justify-between gap-3"><span className="text-stone-500">Untuk</span><span className="font-medium text-stone-900">{info.tujuanSamar}</span></div>
        <div className="mt-1.5 flex justify-between gap-3"><span className="text-stone-500">Berlaku sampai</span><span className="font-medium text-stone-900">{tgl(info.kedaluwarsa)}</span></div>
      </Card>

      {galat && <Galat>{galat}</Galat>}
      <Field label="Nama lengkap"><input className={inputCls} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} autoComplete="name" /></Field>
      <Field label="Email untuk masuk" hint={info.jenisTujuan === "email" ? "Harus sama dengan email yang diundang." : undefined}>
        <input className={inputCls} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" placeholder="nama@contoh.id" />
      </Field>
      <Field label={info.jenisTujuan === "hp" ? "Nomor HP yang diundang" : "Nomor WhatsApp (tidak wajib)"} hint={info.jenisTujuan === "hp" ? "Harus sama dengan nomor yang diundang." : undefined}>
        <input className={inputCls} type="tel" value={f.telepon} onChange={(e) => setF({ ...f, telepon: e.target.value })} autoComplete="tel" placeholder="0812 xxxx xxxx" />
      </Field>
      <Field label="Buat kata sandi" hint="Minimal 8 karakter. Hanya Anda yang tahu.">
        <div className="relative">
          <input className={inputCls + " pr-11"} type={lihat ? "text" : "password"} value={f.sandi} onChange={(e) => setF({ ...f, sandi: e.target.value })} autoComplete="new-password" />
          <button type="button" onClick={() => setLihat(!lihat)} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-stone-500" aria-label={lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>{lihat ? <EyeOff size={17} /> : <Eye size={17} />}</button>
        </div>
      </Field>
      <Field label="Ulangi kata sandi"><input className={inputCls} type={lihat ? "text" : "password"} value={f.ulang} onChange={(e) => setF({ ...f, ulang: e.target.value })} autoComplete="new-password" /></Field>
      <Button full onClick={kirim} disabled={proses}>{proses ? "Membuat akun…" : "Terima undangan"}</Button>
    </BingkaiAuth>
  );
}
