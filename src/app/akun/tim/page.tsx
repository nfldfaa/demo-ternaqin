"use client";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Download, KeyRound, Mail, MessageCircle, QrCode, ShieldCheck, UserPlus, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { TUGAS_KARYAWAN, boleh, bolehKelolaAnggota, tugasPersona } from "@/lib/rbac";
import { PERAN_TIM } from "@/lib/seed";
import { bacaTujuan, statusUndangan } from "@/lib/undangan";
import { useMe } from "@/components/shell";
import { useOrigin } from "@/components/bits";
import { Galat } from "@/components/auth";
import { Badge, Button, Card, Field, Header, Section, Sheet, SimNote, inputCls } from "@/components/ui";
import type { Persona, Undangan } from "@/lib/types";
import { cx, tgl } from "@/lib/util";

const URUT = { pemilik: 0, pengelola: 1, dokter: 2, pekerja: 3, pembeli: 4, tim: 5 } as const;
const STATUS = { aktif: ["Menunggu", "kuning"], dipakai: ["Diterima", "hijau"], kedaluwarsa: ["Lewat 7 hari", "abu"], dibatalkan: ["Dibatalkan", "abu"] } as const;

export default function Tim() {
  const st = useStore();
  const { me, ws } = useMe();
  const origin = useOrigin();
  const [undang, setUndang] = useState(false);
  const [f, setF] = useState({ tujuan: "", peran: "" });
  const [galat, setGalat] = useState("");
  const [tampil, setTampil] = useState<Undangan | null>(null);
  const [baru, setBaru] = useState<{ nama: string; email: string; sandi: string } | null>(null);
  const [pilih, setPilih] = useState<Persona | null>(null);
  const [proses, setProses] = useState(false);
  const muatUndangan = st.muatUndangan;
  useEffect(() => { muatUndangan(); }, [muatUndangan]);
  if (!me || !ws) return null;

  const pilihan = PERAN_TIM[ws.jenis] ?? [];
  // Dokumen: Pemilik mengelola semua anggota, Pengelola hanya pekerja lapangan.
  const kelola = (lapis: string) => bolehKelolaAnggota(me, ws.jenis, lapis);
  const pilihanKelola = pilihan.filter((r) => kelola(r.lapis));
  const bisaUndang = pilihanKelola.length > 0;
  // Dokumen: ubah peran (member.role.change) dan keluarkan (member.remove) hanya Pemilik; Pengelola mengeluarkan perangkat pekerja saja.
  const ubahPeran = boleh(me, ws.jenis, "member.role.change");
  const keluarkan = boleh(me, ws.jenis, "member.remove");
  const aturPerangkat = (lapis: string) => bolehKelolaAnggota(me, ws.jenis, lapis, "member.device.revoke");
  const bisaBuka = (p: Persona) => p.id !== me.id && p.lapis !== "pemilik" && (ubahPeran || keluarkan || aturPerangkat(p.lapis));
  const anggota = st.persona.filter((p) => p.usahaId === ws.id).sort((a, b) => URUT[a.lapis] - URUT[b.lapis] || a.nama.localeCompare(b.nama));
  const daftarUndangan = st.undangan.filter((u) => u.usahaId === ws.id).sort((a, b) => b.dibuat - a.dibuat);
  const aktif = daftarUndangan.filter((u) => statusUndangan(u) === "aktif");
  const riwayat = daftarUndangan.filter((u) => statusUndangan(u) !== "aktif").slice(0, 6);
  const link = (u: Undangan) => `${origin}/undangan/${u.kode}`;
  const pesan = (u: Undangan) => `Halo, Anda diundang bergabung ke ${ws.nama} di TernaQin sebagai ${u.peran}. Buka link ini untuk membuat akun (berlaku sampai ${tgl(u.kedaluwarsa)}, sekali pakai):\n${link(u)}`;
  const waKe = (u: Undangan) => `https://wa.me/${u.jenisTujuan === "hp" ? "62" + u.tujuan.slice(1) : ""}?text=${encodeURIComponent(pesan(u))}`;
  const surelKe = (u: Undangan) => `mailto:${u.jenisTujuan === "email" ? u.tujuan : ""}?subject=${encodeURIComponent(`Undangan bergabung ke ${ws.nama}`)}&body=${encodeURIComponent(pesan(u))}`;

  const aturUlang = async (p: Persona) => {
    setProses(true);
    const h = await st.aturUlangSandi(p.id);
    setProses(false);
    if (!h.ok) return st.setToast(h.pesan);
    setPilih(null);
    setBaru({ nama: p.nama, email: p.email, sandi: h.sandi });
  };

  const buat = async () => {
    setGalat("");
    const r = pilihanKelola.find((x) => x.peran === f.peran);
    if (!bacaTujuan(f.tujuan)) return setGalat("Isi email atau nomor HP orang yang diundang.");
    if (!r) return setGalat("Pilih peran.");
    setProses(true);
    const h = await st.buatUndangan({ peran: r.peran, lapis: r.lapis, tujuan: f.tujuan });
    setProses(false);
    if (!h.ok) return setGalat(h.pesan);
    setF({ tujuan: "", peran: "" });
    setUndang(false);
    setTampil(h.undangan);
  };

  const unduh = (u: Undangan) => {
    const svg = document.querySelector("[data-qr-undangan] svg");
    if (!svg) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
    a.download = `undangan-${u.kode}.svg`;
    a.click();
  };

  return (
    <div>
      <Header title="Tim usaha" back="/akun" sub={ws.nama} right={bisaUndang ? <Button size="sm" onClick={() => { setGalat(""); setF({ tujuan: "", peran: pilihanKelola[pilihanKelola.length - 1]?.peran ?? "" }); setUndang(true); }}><UserPlus size={16} />Undang</Button> : undefined} />

      <Button href="/akun/hak-akses" variant="outline" size="sm" className="mb-4"><KeyRound size={16} />Lihat hak akses tiap peran</Button>

      {bisaUndang && aktif.length > 0 && (
        <Section title={`Undangan menunggu (${aktif.length})`}>
          <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
            {aktif.map((u) => (
              <div key={u.id} className="flex items-center gap-3 rounded-[var(--radius-container)] border border-line bg-panel p-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amber-400/15 text-amber-700"><Mail size={18} /></span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold text-stone-900">{u.tujuan}</div>
                  <div className="truncate text-xs text-stone-500">{u.peran} · berlaku sampai {tgl(u.kedaluwarsa)}</div>
                </div>
                {kelola(u.lapis) && (
                  <>
                    <button onClick={() => setTampil(u)} className="grid h-9 w-9 place-items-center rounded-full border border-line bg-panel-2 text-stone-700" aria-label={`Tampilkan link dan QR untuk ${u.tujuan}`}><QrCode size={16} /></button>
                    <button onClick={() => st.batalUndangan(u.id)} className="grid h-9 w-9 place-items-center rounded-full border border-line bg-panel-2 text-red-600" aria-label={`Batalkan undangan untuk ${u.tujuan}`}><X size={16} /></button>
                  </>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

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
            <button key={p.id} disabled={!bisaBuka(p)} onClick={() => setPilih(p)} className="flex w-full items-center gap-3 rounded-[var(--radius-container)] border border-line bg-panel p-3 text-left disabled:cursor-default">
              <div className={cx("grid h-11 w-11 place-items-center rounded-full bg-panel-2 text-2xl", p.aktif === false && "opacity-40")}>{p.avatar}</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-stone-900">{p.nama}{p.id === me.id && <span className="ml-1.5 text-xs font-normal text-stone-400">(Anda)</span>}</div>
                <div className="truncate text-xs text-stone-500">{p.email}</div>
              </div>
              {p.aktif === false ? <Badge tone="merah">Nonaktif</Badge> : <Badge tone={p.lapis === "pemilik" ? "hijau" : p.lapis === "pengelola" ? "biru" : "abu"}>{p.peran}</Badge>}
            </button>
          ))}
        </div>
        {!bisaUndang && <p className="mt-3 text-xs text-stone-500">Hanya Pemilik yang bisa mengelola semua anggota. Pengelola hanya bisa mengelola pekerja lapangan.</p>}
        {bisaUndang && !kelola("pengelola") && <p className="mt-3 text-xs text-stone-500">Anda bisa mengundang dan mengatur pekerja lapangan. Pemilik dan pengelola lain diatur oleh Pemilik.</p>}
      </Section>

      {bisaUndang && riwayat.length > 0 && (
        <Section title="Riwayat undangan">
          <Card className="!p-0 divide-y divide-line">
            {riwayat.map((u) => {
              const s = statusUndangan(u);
              return (
                <div key={u.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                  <div className="min-w-0 flex-1"><div className="truncate font-medium text-stone-900">{u.tujuan}</div><div className="text-xs text-stone-500">{u.peran} · dibuat {tgl(u.dibuat)}</div></div>
                  <Badge tone={STATUS[s][1]}>{STATUS[s][0]}</Badge>
                </div>
              );
            })}
          </Card>
        </Section>
      )}

      <Sheet open={undang} onClose={() => setUndang(false)} title="Undang anggota">
        <p className="mb-3 text-sm text-stone-600">Orang yang diundang membuat akun dan kata sandinya sendiri. Link dan QR hanya bisa dipakai sekali, selama 7 hari, dengan email atau nomor HP yang Anda tulis di sini.</p>
        {galat && <Galat>{galat}</Galat>}
        <Field label="Email atau nomor HP"><input className={inputCls} value={f.tujuan} onChange={(e) => setF({ ...f, tujuan: e.target.value })} placeholder="nama@usaha.id atau 0812 xxxx xxxx" autoComplete="off" /></Field>
        <Field label="Peran">
          <div className="space-y-1.5">
            {pilihanKelola.map((r) => (
              <button key={r.peran} onClick={() => setF({ ...f, peran: r.peran })} className={cx("flex w-full items-center gap-2 rounded-[var(--radius-component)] border px-3 py-2 text-left", f.peran === r.peran ? "border-emerald-500 bg-emerald-50" : "border-line bg-panel-2")}>
                <span className="flex-1"><span className="block text-sm font-semibold text-stone-900">{r.peran}</span><span className="block text-xs text-stone-500">{r.ket}</span></span>
              </button>
            ))}
          </div>
        </Field>
        <Button full onClick={buat} disabled={proses}>{proses ? "Membuat undangan…" : "Buat link dan QR undangan"}</Button>
      </Sheet>

      <Sheet open={!!tampil} onClose={() => setTampil(null)} title="Undangan siap dibagikan">
        {tampil && (
          <>
            <p className="mb-3 text-sm text-stone-600">Untuk <b className="text-stone-900">{tampil.tujuan}</b> sebagai {tampil.peran}. Berlaku sampai {tgl(tampil.kedaluwarsa)} dan hanya untuk satu orang.</p>
            <div className="mb-3 flex justify-center">
              <div data-qr-undangan className="inline-flex flex-col items-center rounded-2xl bg-white p-3 ring-1 ring-stone-200">
                <QRCodeSVG value={link(tampil)} size={176} level="M" marginSize={1} fgColor="#064e3b" />
                <div className="mt-2 font-mono text-xs font-semibold tracking-wider text-stone-700">{tampil.kode}</div>
              </div>
            </div>
            <div className="mb-3 break-all rounded-[var(--radius-component)] border border-line bg-panel-2 px-3 py-2 font-mono text-xs text-stone-700">{link(tampil)}</div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => { navigator.clipboard?.writeText(link(tampil)); st.setToast("Link undangan disalin"); }}><Copy size={16} />Salin link</Button>
              <Button variant="outline" onClick={() => unduh(tampil)}><Download size={16} />Unduh QR</Button>
              <Button variant="secondary" href={waKe(tampil)}><MessageCircle size={16} />WhatsApp</Button>
              <Button variant="secondary" href={surelKe(tampil)}><Mail size={16} />Email</Button>
            </div>
            <p className="mt-3 text-xs text-stone-500">WhatsApp dan Email membuka aplikasi di perangkat Anda dengan pesan yang sudah terisi. TernaQin belum mengirim pesan sendiri.</p>
          </>
        )}
      </Sheet>

      <Sheet open={!!baru} onClose={() => setBaru(null)} title="Kata sandi sementara dibuat">
        {baru && (
          <>
            <p className="mb-3 text-sm text-stone-600">Berikan kata sandi ini ke {baru.nama}. Mereka wajib membuat kata sandi sendiri saat masuk.</p>
            <Card className="mb-3 !bg-panel-2">
              <div className="text-xs text-stone-500">Email</div><div className="font-semibold text-stone-900">{baru.email}</div>
              <div className="mt-2 text-xs text-stone-500">Kata sandi sementara</div><div className="font-mono text-lg font-semibold tracking-wider text-stone-900">{baru.sandi}</div>
            </Card>
            <Button full variant="outline" onClick={() => { navigator.clipboard?.writeText(`Masuk TernaQin\nEmail: ${baru.email}\nKata sandi: ${baru.sandi}`); st.setToast("Data masuk disalin"); }}><Copy size={16} />Salin</Button>
            <SimNote>Dipakai bila anggota lupa kata sandi, karena TernaQin belum punya layanan pengiriman email.</SimNote>
          </>
        )}
      </Sheet>

      <Sheet open={!!pilih} onClose={() => setPilih(null)} title={pilih?.nama ?? ""}>
        {pilih && (
          <>
            <p className="mb-2 text-sm text-stone-500">{pilih.email}</p>
            {ubahPeran && <Field label="Peran">
              <div className="flex flex-wrap gap-1.5">
                {pilihan.filter((r) => r.lapis !== "pemilik").map((r) => (
                  <button key={r.peran} onClick={() => { const tugas = r.peran.startsWith("Karyawan ") ? r.peran.slice(9) : undefined; st.ubahAnggota(pilih.id, { peran: r.peran, lapis: r.lapis, tugas }); setPilih({ ...pilih, peran: r.peran, lapis: r.lapis, tugas }); }} className={cx("rounded-full border px-3 py-1.5 text-sm", pilih.peran === r.peran ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-line bg-panel-2 text-stone-700")}>{r.peran}</button>
                ))}
              </div>
            </Field>}
            {ubahPeran && ws.jenis === "penjual" && pilih.lapis === "pekerja" && (
              <Field label="Tugas Karyawan" hint="Usulan dokumen: toko kecil boleh memberi satu Karyawan beberapa tugas. Izinnya gabungan semua tugas.">
                <div className="flex flex-wrap gap-1.5">
                  {TUGAS_KARYAWAN.map((t) => {
                    const ada = tugasPersona(pilih);
                    const on = ada.includes(t);
                    return (
                      <button key={t} onClick={() => {
                        const baru = on ? ada.filter((x) => x !== t) : [...ada, t];
                        if (!baru.length) return st.setToast("Karyawan perlu minimal satu tugas");
                        const tugas = TUGAS_KARYAWAN.filter((x) => baru.includes(x)).join(", ");
                        const peran = baru.length === 1 ? `Karyawan ${baru[0]}` : "Karyawan";
                        st.ubahAnggota(pilih.id, { peran, tugas });
                        setPilih({ ...pilih, peran, tugas });
                      }} className={cx("rounded-full border px-3 py-1.5 text-sm", on ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-line bg-panel-2 text-stone-700")}>{t}</button>
                    );
                  })}
                </div>
              </Field>
            )}
            {keluarkan && (pilih.aktif === false
              ? <Button full variant="secondary" onClick={() => { st.ubahAnggota(pilih.id, { aktif: true }); setPilih(null); }}>Aktifkan lagi</Button>
              : <Button full variant="danger" onClick={() => { st.ubahAnggota(pilih.id, { aktif: false }); setPilih(null); }}>Nonaktifkan akun</Button>)}
            {pilih.aktif !== false && aturPerangkat(pilih.lapis) && <Button full variant="outline" className="mt-2" disabled={proses} onClick={() => aturUlang(pilih)}>Atur ulang kata sandi</Button>}
            <p className="mt-2 text-xs text-stone-500">Akun nonaktif tidak bisa masuk. Catatan yang sudah dibuat tetap tersimpan.</p>
          </>
        )}
      </Sheet>
    </div>
  );
}
