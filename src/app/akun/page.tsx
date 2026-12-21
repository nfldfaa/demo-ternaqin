"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, KeyRound, LogOut, Mail, Phone, RotateCcw, Sparkles, Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { portalUntuk } from "@/lib/portal";
import { Badge, Button, Card, Header, Row, Section, Sheet } from "@/components/ui";
import { GantiSandi } from "@/components/akun-awan";

const LAPIS: Record<string, string> = { pemilik: "Pemilik atau Admin usaha", pengelola: "Pengelola", pekerja: "Pekerja", pembeli: "Akun pembeli", tim: "Tim TernaQin" };
const JENIS: Record<string, string> = { peternakan: "Peternakan", rph: "Rumah Potong Hewan", penjual: "Penjual daging" };

export default function Akun() {
  const router = useRouter();
  const st = useStore();
  const { me, ws } = useMe();
  const [sandi, setSandi] = useState(false);
  if (!me) return null;
  const contoh = st.mode === "contoh";
  const jumlahTim = ws ? st.persona.filter((p) => p.usahaId === ws.id).length : 0;
  return (
    <div>
      <Header title="Akun" />
      <Card className="mb-4">
        <div className="flex items-center gap-3">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-3xl">{me.avatar}</div>
          <div className="flex-1 min-w-0"><div className="font-semibold text-stone-900">{me.nama}</div><div className="text-sm text-stone-500">{me.peran}{me.tugas ? ` · ${me.tugas}` : ""}</div><Badge tone="hijau" className="mt-1">{LAPIS[me.lapis]}</Badge></div>
        </div>
        <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm text-stone-600">
          <div className="flex items-center gap-2"><Mail size={15} className="text-stone-400" />{me.email}</div>
          {me.telepon && <div className="flex items-center gap-2"><Phone size={15} className="text-stone-400" />{me.telepon}</div>}
        </div>
      </Card>
      {ws && (
        <Section title="Usaha">
          <Card>
            <Row label="Nama" value={ws.nama} />
            <Row label="Jenis" value={JENIS[ws.jenis]} />
            <Row label="Alamat" value={ws.alamat} />
            {ws.halal && <Row label="Sertifikat" value="Halal" />}
            {ws.jenisTempat && <Row label="Tempat" value={ws.jenisTempat} />}
            <Row label="Rekam jejak" value={ws.rekamJejak ? `${ws.rekamJejak}/100` : "Baru bergabung"} />
            <Row label="Paket" value={contoh ? "Akun contoh" : "Gratis"} />
          </Card>
        </Section>
      )}
      {ws && me.lapis !== "pekerja" && (
        <Card href="/akun/tim" className="mb-4 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-panel-2 text-stone-700"><Users size={18} /></span>
          <div className="flex-1"><div className="font-semibold text-stone-900">Tim usaha</div><div className="text-xs text-stone-500">{jumlahTim} anggota{me.lapis === "pemilik" ? " · tambah dan atur peran" : ""}</div></div>
          <ChevronRight size={18} className="text-stone-400" />
        </Card>
      )}
      {me.lapis === "pembeli" && <Card className="mb-4 !bg-amber-50 !border-amber-200"><Sparkles size={16} className="inline mr-1 text-amber-600" />Poin Anda <b>{st.poin[me.id] ?? 0}</b>. Didapat dari ulasan dan jawaban tempat beli di halaman QR.</Card>}
      <div className="space-y-2">
        <Button full variant="outline" onClick={() => { const pt = me ? portalUntuk(me, ws?.jenis) : undefined; st.keluar(); router.push(pt ? `/masuk/${pt.id}` : "/masuk"); }}><LogOut size={16} />Keluar</Button>
        {!contoh && <Button full variant="outline" onClick={() => setSandi(true)}><KeyRound size={16} />Ganti kata sandi</Button>}
        {contoh && <Button full variant="danger" onClick={() => { if (confirm("Kembalikan semua data contoh ke awal?")) { st.reset(); router.push("/"); } }}><RotateCcw size={16} />Reset data contoh</Button>}
      </div>
      <p className="mt-6 text-center text-xs text-stone-400">{contoh ? "Akun contoh. Datanya tersimpan di browser ini saja." : "Data akun Anda tersimpan di server TernaQin."}</p>
      <Sheet open={sandi} onClose={() => setSandi(false)} title="Ganti kata sandi">
        <GantiSandi wajib={false} selesai={() => setSandi(false)} />
      </Sheet>
    </div>
  );
}
