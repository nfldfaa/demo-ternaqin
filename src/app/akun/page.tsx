"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Download, KeyRound, LogOut, Mail, Phone, RotateCcw, Sparkles, Upload, Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { boleh, bolehEkstra } from "@/lib/rbac";
import { portalUntuk } from "@/lib/portal";
import { Badge, Button, Card, Header, Row, Section, Sheet } from "@/components/ui";
import { GantiSandi } from "@/components/akun-awan";
import { PAKAI_SERVER } from "@/lib/konfig";
import { buatSeed, type Data } from "@/lib/seed";

const LAPIS: Record<string, string> = { pemilik: "Pemilik usaha", pengelola: "Pengelola", pekerja: "Pekerja lapangan", dokter: "Dokter hewan usaha", pembeli: "Akun pembeli", tim: "Tim TernaQin" };
const JENIS: Record<string, string> = { peternakan: "Peternakan", rph: "Rumah Potong Hewan", penjual: "Penjual daging" };

export default function Akun() {
  const router = useRouter();
  const st = useStore();
  const { me, ws } = useMe();
  const [sandi, setSandi] = useState(false);
  const berkas = useRef<HTMLInputElement>(null);
  if (!me) return null;
  const contoh = st.mode === "contoh";
  const diBrowser = !PAKAI_SERVER || contoh;
  const pengurus = bolehEkstra(me, "prototype.data.backup");

  // Cadangan berisi semua data di perangkat ini, termasuk hash kata sandi.
  const cadangkan = () => {
    const isi: Partial<Data> = {};
    for (const k of Object.keys(buatSeed()) as (keyof Data)[]) (isi as Record<string, unknown>)[k] = st[k];
    const teks = JSON.stringify({ aplikasi: "TernaQin", versi: 1, dibuat: new Date().toISOString(), data: isi });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([teks], { type: "application/json" }));
    a.download = `ternaqin-cadangan-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    st.setToast("Cadangan diunduh");
  };
  const pulihkan = async (f: File) => {
    try {
      const j = JSON.parse(await f.text()) as { aplikasi?: string; data?: Partial<Data> };
      if (j.aplikasi !== "TernaQin" || !j.data || !Array.isArray(j.data.persona)) throw new Error();
      if (!confirm("Ganti semua data di perangkat ini dengan isi cadangan? Data yang sekarang akan hilang.")) return;
      st.pulihkan(j.data);
      router.push("/masuk");
    } catch {
      st.setToast("Berkas ini bukan cadangan TernaQin");
    }
  };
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
            <Row label="Paket" value="Gratis" />
          </Card>
        </Section>
      )}
      {ws && boleh(me, ws.jenis, "member.view") && (
        <Card href="/akun/tim" className="mb-4 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-panel-2 text-stone-700"><Users size={18} /></span>
          <div className="flex-1"><div className="font-semibold text-stone-900">Tim usaha</div><div className="text-xs text-stone-500">{jumlahTim} anggota{boleh(me, ws.jenis, "member.role.change") ? " · undang dan atur peran" : boleh(me, ws.jenis, "member.invite") ? " · undang pekerja lapangan" : ""}</div></div>
          <ChevronRight size={18} className="text-stone-400" />
        </Card>
      )}
      {me.lapis === "pembeli" && <Card className="mb-4 !bg-amber-50 !border-amber-200"><Sparkles size={16} className="inline mr-1 text-amber-600" />Poin Anda <b>{st.poin[me.id] ?? 0}</b>. Didapat dari ulasan dan jawaban tempat beli di halaman QR.</Card>}
      <div className="space-y-2">
        <Button full variant="outline" onClick={() => { const pt = me ? portalUntuk(me, ws?.jenis) : undefined; st.keluar(); router.push(pt ? `/masuk/${pt.id}` : "/masuk"); }}><LogOut size={16} />Keluar</Button>
        <Button full variant="outline" onClick={() => setSandi(true)}><KeyRound size={16} />Ganti kata sandi</Button>
      </div>
      {diBrowser && pengurus && (
        <Section title="Data di perangkat ini" className="mt-6">
          <p className="mb-3 text-sm text-stone-500">Semua data tersimpan di browser ini. Unduh cadangan secara rutin agar tidak hilang saat data browser dihapus atau ganti perangkat.</p>
          <div className="grid gap-2 md:grid-cols-2">
            <Button full variant="outline" onClick={cadangkan}><Download size={16} />Unduh cadangan</Button>
            <Button full variant="outline" onClick={() => berkas.current?.click()}><Upload size={16} />Pulihkan dari cadangan</Button>
          </div>
          <input ref={berkas} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void pulihkan(f); }} />
          <Button full variant="danger" className="mt-2" onClick={() => { if (confirm("Kembalikan semua data ke data contoh awal? Akun yang Anda daftarkan juga akan terhapus.")) { st.reset(); router.push("/"); } }}><RotateCcw size={16} />Kembalikan ke data contoh</Button>
        </Section>
      )}
      <p className="mt-6 text-center text-xs text-stone-400">{diBrowser ? "Data tersimpan di browser perangkat ini (IndexedDB)." : "Data akun Anda tersimpan di server TernaQin."}</p>
      <Sheet open={sandi} onClose={() => setSandi(false)} title="Ganti kata sandi">
        <GantiSandi wajib={false} selesai={() => setSandi(false)} />
      </Sheet>
    </div>
  );
}
