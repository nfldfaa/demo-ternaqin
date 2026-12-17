"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Eye, EyeOff, LogIn } from "lucide-react";
import { useStore } from "@/lib/store";
import { SANDI_DEMO } from "@/lib/seed";
import { berandaUntuk } from "@/components/shell";
import { BingkaiAuth, Galat } from "@/components/auth";
import { Button, Card, Field, inputCls } from "@/components/ui";
import { cx } from "@/lib/util";

const KELOMPOK: { judul: string; ids: string[] }[] = [
  { judul: "Peternakan Sumber Rejeki", ids: ["p-darto", "p-rina", "p-joko"] },
  { judul: "RPH Sentosa Semarang", ids: ["p-slamet", "p-wulan", "p-hasan"] },
  { judul: "Toko Daging Barokah", ids: ["p-ratna", "p-bayu", "p-dewi"] },
  { judul: "Pembeli dan tim", ids: ["p-andi", "p-tim"] },
];

export default function Masuk() {
  const router = useRouter();
  const q = useSearchParams();
  const st = useStore();
  const [email, setEmail] = useState(q.get("email") ?? "");
  const [sandi, setSandi] = useState("");
  const [lihat, setLihat] = useState(false);
  const [galat, setGalat] = useState("");
  const [demo, setDemo] = useState(!q.get("email"));
  const baru = q.get("baru") === "1";

  const kirim = (e?: React.FormEvent) => {
    e?.preventDefault();
    setGalat("");
    if (!email.trim() || !sandi) return setGalat("Isi email dan kata sandi.");
    const r = st.masuk(email, sandi);
    if (!r.ok) return setGalat(r.pesan);
    const u = st.usaha.find((x) => x.id === r.persona.usahaId);
    const lanjut = q.get("lanjut");
    router.push(lanjut && lanjut.startsWith("/") ? lanjut : berandaUntuk(r.persona, u?.jenis));
  };

  const isi = (pid: string) => {
    const p = st.persona.find((x) => x.id === pid);
    if (!p) return;
    setEmail(p.email);
    setSandi(SANDI_DEMO);
    setGalat("");
  };

  return (
    <BingkaiAuth>
      <h1 className="text-[26px] font-semibold tracking-tight text-stone-900">Masuk</h1>
      <p className="mt-1 mb-5 text-sm text-stone-500">Masuk dengan akun usaha atau akun pembeli Anda.</p>

      {baru && <div className="mb-4 rounded-[var(--radius-component)] border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">Akun Anda sudah dibuat. Silakan masuk dengan kata sandi yang tadi Anda buat.</div>}
      {galat && <Galat>{galat}</Galat>}

      <form onSubmit={kirim}>
        <Field label="Email">
          <input className={inputCls} type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@usaha.id" />
        </Field>
        <Field label="Kata sandi">
          <div className="relative">
            <input className={cx(inputCls, "pr-11")} type={lihat ? "text" : "password"} autoComplete="current-password" value={sandi} onChange={(e) => setSandi(e.target.value)} placeholder="Kata sandi" />
            <button type="button" onClick={() => setLihat(!lihat)} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-stone-500 hover:bg-panel" aria-label={lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>{lihat ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
        </Field>
        <div className="mb-4 -mt-1 text-right"><button type="button" onClick={() => setGalat("Di demo ini, kata sandi semua akun contoh adalah demo1234. Atur ulang kata sandi lewat email hadir setelah MVP.")} className="text-sm font-medium text-emerald-700">Lupa kata sandi?</button></div>
        <Button type="submit" full size="lg"><LogIn size={18} />Masuk</Button>
      </form>

      <p className="mt-5 text-center text-sm text-stone-500">Belum punya akun? <Link href="/daftar" className="font-semibold text-emerald-700">Daftar</Link></p>

      <Card className="mt-6 !p-0 overflow-hidden">
        <button onClick={() => setDemo(!demo)} className="flex w-full items-center justify-between px-4 py-3.5 text-left">
          <div>
            <div className="text-[15px] font-semibold text-stone-900">Akun demo</div>
            <div className="text-xs text-stone-500">Ketuk satu akun untuk mengisi email dan kata sandi</div>
          </div>
          <ChevronDown size={18} className={cx("text-stone-500 transition", demo && "rotate-180")} />
        </button>
        {demo && (
          <div className="border-t border-line px-4 pb-4">
            {KELOMPOK.map((k) => (
              <div key={k.judul} className="mt-3">
                <div className="mb-1.5 text-xs font-medium text-stone-400">{k.judul}</div>
                <div className="flex flex-wrap gap-1.5">
                  {k.ids.map((pid) => {
                    const p = st.persona.find((x) => x.id === pid);
                    if (!p) return null;
                    const dipilih = email.toLowerCase() === p.email;
                    return (
                      <button key={pid} onClick={() => isi(pid)} className={cx("rounded-full border px-3 py-1.5 text-sm transition", dipilih ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-line bg-panel-2 text-stone-700 hover:border-stone-300")}>
                        {p.avatar} {p.nama} · <span className="text-stone-500">{p.peran}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <p className="mt-3 text-xs text-stone-400">Kata sandi semua akun demo: <b className="text-stone-600">{SANDI_DEMO}</b></p>
          </div>
        )}
      </Card>
    </BingkaiAuth>
  );
}
