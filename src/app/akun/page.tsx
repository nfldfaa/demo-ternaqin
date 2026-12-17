"use client";
import { useRouter } from "next/navigation";
import { LogOut, RotateCcw, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Badge, Button, Card, Header, Row, Section } from "@/components/ui";

const LAPIS: Record<string, string> = { pemilik: "Pemilik usaha", pengelola: "Pengelola", pekerja: "Pekerja", pembeli: "Akun orang", tim: "Tim TernaQin" };

export default function Akun() {
  const router = useRouter();
  const st = useStore();
  const { me, ws } = useMe();
  if (!me) return null;
  const rekan = ws ? st.persona.filter((p) => p.usahaId === ws.id && p.id !== me.id) : [];
  return (
    <div>
      <Header title="Akun" />
      <Card className="flex items-center gap-3 mb-4">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-3xl">{me.avatar}</div>
        <div className="flex-1"><div className="font-bold">{me.nama}</div><div className="text-sm text-stone-500">{me.peran}{me.tugas ? ` · ${me.tugas}` : ""}</div><Badge tone="hijau" className="mt-1">{LAPIS[me.lapis]}</Badge></div>
      </Card>
      {ws && (
        <Section title="Usaha">
          <Card>
            <Row label="Nama" value={ws.nama} />
            <Row label="Alamat" value={ws.alamat} />
            {ws.halal && <Row label="Sertifikat" value="Halal" />}
            <Row label="Rekam jejak" value={`${ws.rekamJejak}/100`} />
            <Row label="Paket" value="Gratis (demo)" />
          </Card>
        </Section>
      )}
      {rekan.length > 0 && (
        <Section title="Rekan di usaha ini">
          <div className="flex flex-wrap gap-2">{rekan.map((p) => <button key={p.id} onClick={() => { st.setPersona(p.id); router.push("/"); setTimeout(() => router.refresh(), 0); }} className="rounded-full border border-stone-300 bg-panel px-3 py-1.5 text-sm">{p.avatar} {p.nama} · {p.peran}</button>)}</div>
        </Section>
      )}
      {me.lapis === "pembeli" && <Card className="mb-4 !bg-amber-50 !border-amber-200"><Sparkles size={16} className="inline mr-1 text-amber-600" />Poin Anda <b>{st.poin[me.id] ?? 0}</b>. Didapat dari ulasan dan jawaban tempat beli di halaman QR.</Card>}
      <div className="space-y-2">
        <Button full variant="outline" onClick={() => { st.setPersona(null); router.push("/"); }}><LogOut size={16} />Ganti peran</Button>
        <Button full variant="danger" onClick={() => { if (confirm("Kembalikan semua data demo ke awal?")) { st.reset(); router.push("/"); } }}><RotateCcw size={16} />Reset data demo</Button>
      </div>
      <p className="mt-6 text-center text-xs text-stone-400">Data demo tersimpan di browser ini saja.</p>
    </div>
  );
}
