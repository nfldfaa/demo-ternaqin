"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Moon, QrCode, RotateCcw, Sparkles, Sun } from "lucide-react";
import { useTema } from "@/lib/tema";
import { useStore } from "@/lib/store";
import { berandaUntuk, Logo } from "@/components/shell";
import { Badge, Button } from "@/components/ui";

const KELOMPOK: { judul: string; ket: string; ids: string[] }[] = [
  { judul: "Peternakan", ket: "Peternakan Sumber Rejeki, Boyolali", ids: ["p-darto", "p-rina", "p-joko"] },
  { judul: "Rumah Potong", ket: "RPH Sentosa Semarang", ids: ["p-wulan", "p-hasan"] },
  { judul: "Penjual Daging", ket: "Toko Daging Barokah, Semarang", ids: ["p-bayu", "p-dewi"] },
  { judul: "Di luar usaha", ket: "Pembeli dan tim internal", ids: ["p-andi", "p-yusuf", "p-tim"] },
];

const ALUR = [
  "Peternakan mencatat ternak harian lewat QR",
  "Ternak dijual, uang ditahan di DOKU sampai diterima",
  "Rumah Potong memeriksa, memotong, dan menerbitkan label induk",
  "Penjual menyimpan stok per label dan menjual",
  "Pembeli memindai QR dan melihat riwayat lengkapnya",
];

export default function Masuk() {
  const router = useRouter();
  const persona = useStore((s) => s.persona);
  const usaha = useStore((s) => s.usaha);
  const personaId = useStore((s) => s.personaId);
  const setPersona = useStore((s) => s.setPersona);
  const reset = useStore((s) => s.reset);
  const { tema, ganti } = useTema();

  const pilih = (id: string) => {
    setPersona(id);
    const p = persona.find((x) => x.id === id)!;
    const u = usaha.find((x) => x.id === p.usahaId);
    router.push(berandaUntuk(p, u?.jenis));
  };

  return (
    <div className="pt-6">
      <div className="flex items-center gap-3">
        <Logo size={44} />
        <div className="flex-1">
          <div className="text-2xl font-bold tracking-tight">TernaQin</div>
          <div className="text-sm text-stone-500">Ternak tercatat, dari kandang sampai meja</div>
        </div>
        <button onClick={ganti} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-panel text-stone-700 hover:bg-panel-2" aria-label={tema === "gelap" ? "Pakai mode terang" : "Pakai mode gelap"}>{tema === "gelap" ? <Sun size={18} /> : <Moon size={18} />}</button>
      </div>

      <div className="mt-5 rounded-[28px] bg-gradient-to-br from-hero-from to-hero-to p-5 text-on-hero">
        <Badge tone="hijau" className="!bg-current/15 !text-current !ring-current/20"><Sparkles size={12} /> Demo MVP</Badge>
        <p className="mt-3 text-[15px] leading-relaxed">Pilih satu peran di bawah, lalu jalankan alurnya. Kamu bisa ganti peran kapan saja dari tombol <b>Ganti peran</b> di atas.</p>
        <ol className="mt-3 space-y-1.5 text-[13px] opacity-80">
          {ALUR.map((a, i) => (
            <li key={a} className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-current/15 text-[11px] font-bold">{i + 1}</span>{a}</li>
          ))}
        </ol>
        <div className="mt-4 flex gap-2">
          <Button href="/q/LI-0001" variant="secondary" size="sm"><QrCode size={16} />Lihat contoh halaman QR</Button>
        </div>
      </div>

      {KELOMPOK.map((k) => (
        <section key={k.judul} className="mt-6">
          <h2 className="text-[15px] font-semibold text-stone-900">{k.judul}</h2>
          <p className="text-xs text-stone-400 mb-2">{k.ket}</p>
          <div className="space-y-2">
            {k.ids.map((id) => {
              const p = persona.find((x) => x.id === id)!;
              const u = usaha.find((x) => x.id === p.usahaId);
              return (
                <button key={id} onClick={() => pilih(id)} className="flex w-full items-center gap-3 rounded-[var(--radius-container)] border border-line bg-panel p-3 text-left transition hover:border-emerald-400 active:scale-[0.99]">
                  <div className="grid h-11 w-11 place-items-center rounded-full bg-panel-2 text-2xl">{p.avatar}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{p.nama}{personaId === id && <Badge tone="hijau" className="ml-2">Aktif</Badge>}</div>
                    <div className="text-xs text-stone-500 truncate">{p.peran}{p.tugas ? ` · ${p.tugas}` : ""}{u && p.id === "p-yusuf" ? ` · ${u.nama}` : ""}</div>
                  </div>
                  <span className="grid h-8 w-8 place-items-center rounded-full border border-line text-stone-500"><ArrowRight size={16} /></span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <div className="mt-8 grid grid-cols-2 gap-2">
        <Button href="/pindai" variant="outline"><QrCode size={17} />Pindai QR</Button>
        <Button variant="outline" onClick={() => { if (confirm("Kembalikan semua data demo ke awal?")) reset(); }}><RotateCcw size={16} />Reset data</Button>
      </div>
      <p className="mt-6 text-center text-xs leading-relaxed text-stone-400">
        Data demo tersimpan di browser ini. Pembayaran DOKU, e-KYC, WhatsApp, dan Polygon disimulasikan.<br />
        <Link href="/segera" className="underline">Fitur setelah MVP</Link>
      </p>
    </div>
  );
}
