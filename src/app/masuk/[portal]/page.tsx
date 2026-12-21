"use client";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useStore } from "@/lib/store";
import { PERSONA, SANDI_CONTOH, USAHA } from "@/lib/seed";
import { api } from "@/lib/api";
import { muatAkun } from "@/lib/awan";
import { PAKAI_SERVER } from "@/lib/konfig";
import type { Persona } from "@/lib/types";
import { portalById, portalUntuk } from "@/lib/portal";
import { berandaUntuk } from "@/components/shell";
import { BingkaiAuth, Galat, IkonPortal, SampingPortal } from "@/components/auth";
import { Button, Card, Field, inputCls } from "@/components/ui";
import { cx } from "@/lib/util";

export default function MasukPeran() {
  const router = useRouter();
  const q = useSearchParams();
  const { portal: id } = useParams<{ portal: string }>();
  const portal = portalById(id);
  const st = useStore();
  const [email, setEmail] = useState(q.get("email") ?? "");
  const [sandi, setSandi] = useState("");
  const [lihat, setLihat] = useState(false);
  const [galat, setGalat] = useState<ReactNode>(null);
  const [proses, setProses] = useState(false);
  const baru = q.get("baru") === "1";
  const lanjut = q.get("lanjut");
  const qsLanjut = lanjut ? `?lanjut=${encodeURIComponent(lanjut)}` : "";

  if (!portal) {
    return (
      <BingkaiAuth kembali={{ href: "/masuk", label: "Pilih peran" }}>
        <h1 className="text-2xl font-semibold text-stone-900">Halaman masuk tidak ditemukan</h1>
        <Button href="/masuk" className="mt-4">Pilih peran</Button>
      </BingkaiAuth>
    );
  }

  const salahPortal = (akun: Persona, jenis?: string) => {
    const benar = portalUntuk(akun, jenis);
    return (
      <>
        Akun ini terdaftar sebagai <b>{akun.peran}</b>, bukan {portal.judul}.
        {benar && <> Silakan masuk lewat halaman <Link href={`/masuk/${benar.id}${qsLanjut}`} className="font-semibold underline">{benar.judul}</Link>.</>}
      </>
    );
  };
  const tujuan = (p: Persona, jenis?: string) => (lanjut && lanjut.startsWith("/") && !lanjut.startsWith("//") ? lanjut : berandaUntuk(p, jenis));

  const kirim = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setGalat(null);
    const em = email.trim().toLowerCase();
    if (!em || !sandi) return setGalat("Isi email dan kata sandi.");

    // Mode browser: semua akun ada di IndexedDB perangkat ini.
    if (!PAKAI_SERVER) {
      setProses(true);
      const r = await st.masuk(em, sandi);
      setProses(false);
      if (!r.ok) return setGalat(r.pesan);
      const jenis = useStore.getState().usaha.find((u) => u.id === r.persona.usahaId)?.jenis;
      if (!portal.cocok(r.persona, jenis)) {
        st.setPersona(null);
        return setGalat(salahPortal(r.persona, jenis));
      }
      return router.push(tujuan(r.persona, jenis));
    }

    // Mode server, akun contoh: data tersimpan di browser ini saja.
    const contoh = PERSONA.find((p) => p.email.toLowerCase() === em);
    if (contoh) {
      const jenis = USAHA.find((u) => u.id === contoh.usahaId)?.jenis;
      if (!portal.cocok(contoh, jenis)) return setGalat(salahPortal(contoh, jenis));
      if (sandi !== SANDI_CONTOH) return setGalat("Kata sandi salah.");
      if (st.mode === "akun") api("/api/auth/keluar", { isi: {} }).catch(() => {});
      st.masukContoh(contoh.id);
      return router.push(tujuan(contoh, jenis));
    }

    // Akun sungguhan: diperiksa di server.
    setProses(true);
    try {
      const r = await api<{ persona: Persona; jenis?: string }>("/api/auth/masuk", { isi: { email: em, sandi } });
      if (!portal.cocok(r.persona, r.jenis)) {
        await api("/api/auth/keluar", { isi: {} }).catch(() => {});
        return setGalat(salahPortal(r.persona, r.jenis));
      }
      await muatAkun();
      st.setToast(`Selamat datang, ${r.persona.nama}`);
      router.push(tujuan(r.persona, r.jenis));
    } catch (er) {
      setGalat((er as Error).message);
    } finally {
      setProses(false);
    }
  };

  const isi = (pid: string) => {
    const p = PERSONA.find((x) => x.id === pid);
    if (!p) return;
    setEmail(p.email);
    setSandi(SANDI_CONTOH);
    setGalat(null);
  };

  const contoh = portal.contoh.map((pid) => PERSONA.find((x) => x.id === pid)).filter((p) => !!p);

  return (
    <BingkaiAuth samping={<SampingPortal portal={portal} />} internal={portal.internal} kembali={{ href: `/masuk${qsLanjut}`, label: "Pilih peran" }}>
      <div className="flex items-center gap-3">
        <span className={cx("grid h-12 w-12 shrink-0 place-items-center rounded-2xl", portal.internal ? "bg-stone-900 text-stone-50" : "bg-emerald-50 text-emerald-700")}><IkonPortal id={portal.id} size={22} /></span>
        <div>
          <div className="text-xs font-medium text-stone-500">{portal.internal ? "Akses internal TernaQin" : "Masuk sebagai"}</div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-tight text-stone-900">{portal.judul}</h1>
        </div>
      </div>
      <p className="mt-3 mb-5 text-sm text-stone-500 lg:hidden">{portal.ket}</p>
      <div className="mb-5 hidden lg:block" />

      {baru && <div className="mb-4 rounded-[var(--radius-component)] border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">Akun Anda sudah dibuat. Silakan masuk dengan kata sandi yang tadi Anda buat.</div>}
      {galat && <Galat>{galat}</Galat>}

      <form onSubmit={kirim}>
        <Field label={portal.internal ? "Email kantor" : "Email"}>
          <input className={inputCls} type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={portal.internal ? "nama@ternaqin.id" : "nama@usaha.id"} />
        </Field>
        <Field label="Kata sandi">
          <div className="relative">
            <input className={cx(inputCls, "pr-11")} type={lihat ? "text" : "password"} autoComplete="current-password" value={sandi} onChange={(e) => setSandi(e.target.value)} placeholder="Kata sandi" />
            <button type="button" onClick={() => setLihat(!lihat)} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-stone-500 hover:bg-panel" aria-label={lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>{lihat ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
        </Field>
        <div className="mb-4 -mt-1 text-right"><button type="button" onClick={() => setGalat(`Minta pemilik atau manajer usaha Anda mengatur ulang kata sandi dari menu Tim. Kata sandi akun contoh: ${SANDI_CONTOH}.`)} className="text-sm font-medium text-emerald-700">Lupa kata sandi?</button></div>
        <Button type="submit" full size="lg" disabled={proses}><LogIn size={18} />{proses ? "Memeriksa…" : `Masuk sebagai ${portal.singkat}`}</Button>
      </form>

      {!portal.internal && <p className="mt-5 text-center text-sm text-stone-500">Belum punya akun? <Link href="/daftar" className="font-semibold text-emerald-700">Daftar</Link></p>}
      {portal.internal && <p className="mt-5 text-center text-xs text-stone-500">Halaman ini khusus karyawan TernaQin. Akun usaha tidak bisa masuk di sini.</p>}

      {contoh.length > 0 && (
        <Card className="mt-6">
          <div className="text-[15px] font-semibold text-stone-900">Akun contoh</div>
          <div className="mb-3 text-xs text-stone-500">Ketuk untuk mengisi email dan kata sandi ({SANDI_CONTOH})</div>
          <div className="flex flex-wrap gap-1.5">
            {contoh.map((p) => {
              const dipilih = email.toLowerCase() === p.email;
              return (
                <button key={p.id} type="button" onClick={() => isi(p.id)} className={cx("rounded-full border px-3 py-1.5 text-sm transition", dipilih ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-line bg-panel-2 text-stone-700 hover:border-stone-300")}>
                  {p.avatar} {p.nama} · <span className="text-stone-500">{p.peran}</span>
                </button>
              );
            })}
          </div>
        </Card>
      )}
    </BingkaiAuth>
  );
}
