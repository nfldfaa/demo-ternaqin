"use client";
import { useEffect, useState } from "react";
import { KeyRound, RefreshCw } from "lucide-react";
import { useStore } from "@/lib/store";
import { muatAkun, mulaiSinkron } from "@/lib/awan";
import { api } from "@/lib/api";
import { buatSeed } from "@/lib/seed";
import { PAKAI_SERVER } from "@/lib/konfig";
import { Button, Field, inputCls } from "./ui";
import { Galat } from "./auth";

/** Siapkan data saat aplikasi dibuka: akun contoh dari browser, akun sungguhan dari server. */
export function useBootAwan(hydrated: boolean) {
  const [galat, setGalat] = useState<string | null>(null);
  const [coba, setCoba] = useState(0);
  useEffect(() => {
    if (!hydrated) return;
    const st = useStore.getState();
    if (!PAKAI_SERVER) {
      // Mode browser: data sudah dimuat dari IndexedDB.
      if (st.mode === "akun") useStore.setState({ ...buatSeed(), mode: "contoh", personaId: null });
      useStore.getState().setSiap(true);
      return;
    }
    mulaiSinkron();
    if (st.mode !== "akun") {
      st.setSiap(true);
      return;
    }
    let batal = false;
    muatAkun()
      .then((masuk) => {
        if (batal) return;
        if (!masuk) useStore.setState({ ...buatSeed(), mode: "contoh", siap: true, personaId: null });
        setGalat(null);
      })
      .catch((e: Error) => !batal && setGalat(e.message));
    return () => {
      batal = true;
    };
  }, [hydrated, coba]);
  return { galat, ulang: () => setCoba((x) => x + 1) };
}

export function GagalMuat({ pesan, ulang }: { pesan: string; ulang: () => void }) {
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div className="max-w-sm">
        <h1 className="text-xl font-semibold text-stone-900">Data belum bisa dimuat</h1>
        <p className="mt-2 text-sm text-stone-500">{pesan}</p>
        <Button className="mt-5" onClick={ulang}><RefreshCw size={16} />Coba lagi</Button>
      </div>
    </div>
  );
}

/** Wajib ganti kata sandi sementara dari admin usaha sebelum memakai aplikasi. */
export function GantiSandi({ wajib = true, selesai }: { wajib?: boolean; selesai?: () => void }) {
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [ulang, setUlang] = useState("");
  const [galat, setGalat] = useState("");
  const [kirim, setKirim] = useState(false);

  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    setGalat("");
    if (baru.length < 8) return setGalat("Kata sandi baru minimal 8 karakter.");
    if (baru !== ulang) return setGalat("Ulangi kata sandi baru dengan isi yang sama.");
    setKirim(true);
    if (!PAKAI_SERVER || useStore.getState().mode !== "akun") {
      const r = await useStore.getState().gantiSandiSaya(lama, baru);
      setKirim(false);
      if (!r.ok) return setGalat(r.pesan);
      useStore.getState().setToast("Kata sandi sudah diganti");
      selesai?.();
      return;
    }
    try {
      await api("/api/auth/sandi", { isi: { lama, baru } });
      const st = useStore.getState();
      useStore.setState({ persona: st.persona.map((p) => (p.id === st.personaId ? { ...p, gantiSandi: false } : p)) });
      st.setToast("Kata sandi sudah diganti");
      selesai?.();
    } catch (er) {
      setGalat((er as Error).message);
    } finally {
      setKirim(false);
    }
  };

  return (
    <form onSubmit={simpan} className={wajib ? "mx-auto max-w-sm px-5 pt-16" : ""}>
      {wajib && (
        <>
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"><KeyRound size={22} /></span>
          <h1 className="mt-4 text-[24px] font-semibold tracking-tight text-stone-900">Buat kata sandi Anda</h1>
          <p className="mt-1 mb-5 text-sm text-stone-500">Kata sandi dari admin usaha hanya sementara. Ganti dulu sebelum mulai.</p>
        </>
      )}
      {galat && <Galat>{galat}</Galat>}
      <Field label={wajib ? "Kata sandi sementara" : "Kata sandi lama"}>
        <input className={inputCls} type="password" autoComplete="current-password" value={lama} onChange={(e) => setLama(e.target.value)} />
      </Field>
      <Field label="Kata sandi baru">
        <input className={inputCls} type="password" autoComplete="new-password" value={baru} onChange={(e) => setBaru(e.target.value)} placeholder="Minimal 8 karakter" />
      </Field>
      <Field label="Ulangi kata sandi baru">
        <input className={inputCls} type="password" autoComplete="new-password" value={ulang} onChange={(e) => setUlang(e.target.value)} />
      </Field>
      <Button type="submit" full size="lg" disabled={kirim}>{kirim ? "Menyimpan…" : "Simpan kata sandi"}</Button>
    </form>
  );
}
