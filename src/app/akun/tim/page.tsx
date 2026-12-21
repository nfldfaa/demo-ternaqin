"use client";
import { useState } from "react";
import { Copy, KeyRound, MessageCircle, Plus, ShieldCheck } from "lucide-react";
import { bolehKelolaAnggota } from "@/lib/rbac";
import { useStore } from "@/lib/store";
import { PERAN_TIM } from "@/lib/seed";
import { useMe } from "@/components/shell";
import { Galat } from "@/components/auth";
import { Badge, Button, Card, Field, Header, Section, Sheet, SimNote, inputCls } from "@/components/ui";
import type { Persona } from "@/lib/types";
import { cx } from "@/lib/util";

const URUT = { pemilik: 0, pengelola: 1, pekerja: 2, pembeli: 3, tim: 4 } as const;

export default function Tim() {
  const st = useStore();
  const { me, ws } = useMe();
  const [tambah, setTambah] = useState(false);
  const [f, setF] = useState({ nama: "", email: "", telepon: "", peran: "" });
  const [galat, setGalat] = useState("");
  const [baru, setBaru] = useState<{ nama: string; email: string; sandi: string } | null>(null);
  const [pilih, setPilih] = useState<Persona | null>(null);
  const [proses, setProses] = useState(false);
  if (!me || !ws) return null;

  const pilihan = PERAN_TIM[ws.jenis] ?? [];
  // Dokumen: Pemilik mengelola semua anggota, Pengelola hanya pekerja lapangan.
  const kelola = (lapis: string) => bolehKelolaAnggota(me, ws.jenis, lapis);
  const pilihanKelola = pilihan.filter((r) => kelola(r.lapis));
  const bisaTambah = pilihanKelola.length > 0;
  const anggota = st.persona.filter((p) => p.usahaId === ws.id).sort((a, b) => URUT[a.lapis] - URUT[b.lapis] || a.nama.localeCompare(b.nama));

  const aturUlang = async (p: Persona) => {
    setProses(true);
    const h = await st.aturUlangSandi(p.id);
    setProses(false);
    if (!h.ok) return st.setToast(h.pesan);
    setPilih(null);
    setBaru({ nama: p.nama, email: p.email, sandi: h.sandi });
  };

  const simpan = async () => {
    setGalat("");
    const r = pilihanKelola.find((x) => x.peran === f.peran);
    if (!f.nama.trim()) return setGalat("Isi nama anggota.");
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return setGalat("Format email belum benar.");
    if (!r) return setGalat("Pilih peran anggota.");
    setProses(true);
    const h = await st.tambahAnggota({ nama: f.nama, email: f.email, telepon: f.telepon, peran: r.peran, lapis: r.lapis });
    setProses(false);
    if (!h.ok) return setGalat(h.pesan);
    setBaru({ nama: f.nama.trim(), email: f.email.trim().toLowerCase(), sandi: h.sandi });
    setF({ nama: "", email: "", telepon: "", peran: "" });
    setTambah(false);
  };

  return (
    <div>
      <Header title="Tim usaha" back="/akun" sub={ws.nama} right={bisaTambah ? <Button size="sm" onClick={() => { setGalat(""); setF({ ...f, peran: pilihanKelola[pilihanKelola.length - 1]?.peran ?? "" }); setTambah(true); }}><Plus size={16} />Tambah</Button> : undefined} />

      <Button href="/akun/hak-akses" variant="outline" size="sm" className="mb-4"><KeyRound size={16} />Lihat hak akses tiap peran</Button>

      <Section title="Peran di usaha ini">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
          {pilihan.map((r) => (
            <div key={r.peran} className="flex items-center gap-3 rounded-[var(--radius-component)] border border-line bg-panel px-3.5 py-2.5">
              <ShieldCheck size={17} className={cx(r.lapis === "pemilik" ? "text-emerald-600" : r.lapis === "pengelola" ? "text-sky-600" : "text-stone-400")} />
              <div className="flex-1"><div className="text-sm font-semibold text-stone-900">{r.peran}</div><div className="text-xs text-stone-500">{r.ket}</div></div>
              <Badge>{anggota.filter((a) => a.peran === r.peran).length}</Badge>
            </div>
          ))}
        </div>
      </Section>

      <Section title={`Anggota (${anggota.length})`}>
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {anggota.map((p) => (
            <button key={p.id} disabled={!kelola(p.lapis) || p.id === me.id} onClick={() => setPilih(p)} className="flex w-full items-center gap-3 rounded-[var(--radius-container)] border border-line bg-panel p-3 text-left disabled:cursor-default">
              <div className={cx("grid h-11 w-11 place-items-center rounded-full bg-panel-2 text-2xl", p.aktif === false && "opacity-40")}>{p.avatar}</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-stone-900">{p.nama}{p.id === me.id && <span className="ml-1.5 text-xs font-normal text-stone-400">(Anda)</span>}</div>
                <div className="truncate text-xs text-stone-500">{p.email}</div>
              </div>
              {p.aktif === false ? <Badge tone="merah">Nonaktif</Badge> : <Badge tone={p.lapis === "pemilik" ? "hijau" : p.lapis === "pengelola" ? "biru" : "abu"}>{p.peran}</Badge>}
            </button>
          ))}
        </div>
        {!bisaTambah && <p className="mt-3 text-xs text-stone-500">Hanya Pemilik yang bisa mengelola semua anggota. Pengelola hanya bisa mengelola pekerja lapangan.</p>}
        {bisaTambah && !kelola("pengelola") && <p className="mt-3 text-xs text-stone-500">Anda bisa mengelola pekerja lapangan. Pemilik dan pengelola lain diatur oleh Pemilik.</p>}
      </Section>

      <Sheet open={tambah} onClose={() => setTambah(false)} title="Tambah anggota">
        {galat && <Galat>{galat}</Galat>}
        <Field label="Nama"><input className={inputCls} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} placeholder="Nama lengkap" /></Field>
        <Field label="Email untuk masuk"><input className={inputCls} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="nama@usaha.id" /></Field>
        <Field label="Nomor WhatsApp"><input className={inputCls} type="tel" value={f.telepon} onChange={(e) => setF({ ...f, telepon: e.target.value })} placeholder="0812 xxxx xxxx" /></Field>
        <Field label="Peran">
          <div className="space-y-1.5">
            {pilihanKelola.map((r) => (
              <button key={r.peran} onClick={() => setF({ ...f, peran: r.peran })} className={cx("flex w-full items-center gap-2 rounded-[var(--radius-component)] border px-3 py-2 text-left", f.peran === r.peran ? "border-emerald-500 bg-emerald-50" : "border-line bg-panel-2")}>
                <span className="flex-1"><span className="block text-sm font-semibold text-stone-900">{r.peran}</span><span className="block text-xs text-stone-500">{r.ket}</span></span>
              </button>
            ))}
          </div>
        </Field>
        <Button full onClick={simpan} disabled={proses}>{proses ? "Membuat akun…" : "Tambah dan buat akun"}</Button>
      </Sheet>

      <Sheet open={!!baru} onClose={() => setBaru(null)} title="Akun anggota sudah dibuat">
        {baru && (
          <>
            <p className="mb-3 text-sm text-stone-600">Kirim data masuk ini ke {baru.nama}. Kata sandi ini sementara, dan mereka wajib membuat kata sandi sendiri saat pertama masuk.</p>
            <Card className="mb-3 !bg-panel-2">
              <div className="text-xs text-stone-500">Email</div><div className="font-semibold text-stone-900">{baru.email}</div>
              <div className="mt-2 text-xs text-stone-500">Kata sandi sementara</div><div className="font-mono text-lg font-semibold tracking-wider text-stone-900">{baru.sandi}</div>
            </Card>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => { navigator.clipboard?.writeText(`Masuk TernaQin\nEmail: ${baru.email}\nKata sandi: ${baru.sandi}`); st.setToast("Data masuk disalin"); }}><Copy size={16} />Salin</Button>
              <Button variant="secondary" onClick={() => { st.setToast(`Undangan WhatsApp terkirim ke ${baru.nama} (simulasi)`); setBaru(null); }}><MessageCircle size={16} />Kirim WA</Button>
            </div>
            <SimNote>Pengiriman WhatsApp masih disimulasikan di prototype ini.</SimNote>
          </>
        )}
      </Sheet>

      <Sheet open={!!pilih} onClose={() => setPilih(null)} title={pilih?.nama ?? ""}>
        {pilih && (
          <>
            <p className="mb-2 text-sm text-stone-500">{pilih.email}</p>
            <Field label="Peran">
              <div className="flex flex-wrap gap-1.5">
                {pilihanKelola.map((r) => (
                  <button key={r.peran} onClick={() => { st.ubahAnggota(pilih.id, { peran: r.peran, lapis: r.lapis }); setPilih({ ...pilih, peran: r.peran, lapis: r.lapis }); }} className={cx("rounded-full border px-3 py-1.5 text-sm", pilih.peran === r.peran ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-line bg-panel-2 text-stone-700")}>{r.peran}</button>
                ))}
              </div>
            </Field>
            {pilih.aktif === false
              ? <Button full variant="secondary" onClick={() => { st.ubahAnggota(pilih.id, { aktif: true }); setPilih(null); }}>Aktifkan lagi</Button>
              : <Button full variant="danger" onClick={() => { st.ubahAnggota(pilih.id, { aktif: false }); setPilih(null); }}>Nonaktifkan akun</Button>}
            {pilih.aktif !== false && <Button full variant="outline" className="mt-2" disabled={proses} onClick={() => aturUlang(pilih)}>Atur ulang kata sandi</Button>}
            <p className="mt-2 text-xs text-stone-500">Akun nonaktif tidak bisa masuk. Catatan yang sudah dibuat tetap tersimpan.</p>
          </>
        )}
      </Sheet>
    </div>
  );
}
