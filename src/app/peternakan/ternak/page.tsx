"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { boleh } from "@/lib/rbac";
import { Button, Card, Empty, Field, Header, Sheet, Tabs, inputCls } from "@/components/ui";
import { StatusBadge, TernakAvatar } from "@/components/bits";
import { relatif } from "@/lib/util";
import type { Ternak } from "@/lib/types";

const RAS: Record<Ternak["jenis"], string[]> = {
  Sapi: ["Limousin", "Simental", "PO", "Bali", "Madura"],
  Kambing: ["Etawa", "Kacang"],
  Domba: ["Garut"],
};

function Isi() {
  const st = useStore();
  const { me, ws } = useMe();
  const router = useRouter();
  const q = useSearchParams();
  const [tab, setTab] = useState<"semua" | "jual" | "titip" | "keluar">("semua");
  const [cari, setCari] = useState("");
  const [buka, setBuka] = useState(q.get("tambah") === "1");
  const [f, setF] = useState({ nama: "", jenis: "Sapi" as Ternak["jenis"], ras: "Limousin", kelamin: "Jantan" as Ternak["kelamin"], bobot: "", kandang: "Kandang A", betinaProduktif: false });
  if (!ws) return null;

  const semua = st.ternak.filter((t) => t.pemegangId === ws.id || (t.pemilikId === ws.id && t.status !== "di_luar"));
  const daftar = semua
    .filter((t) =>
      tab === "semua" ? !["dipotong", "di_luar", "dikirim", "di_rph"].includes(t.status)
        : tab === "jual" ? ["siap_jual", "dalam_proses"].includes(t.status)
          : tab === "titip" ? t.status === "titipan"
            : ["dipotong", "dikirim", "di_rph", "di_luar"].includes(t.status),
    )
    .filter((t) => !cari || `${t.nama} ${t.id} ${t.ras}`.toLowerCase().includes(cari.toLowerCase()));

  const langsung = boleh(me, ws.jenis, "ternak.daftar");
  const simpan = () => {
    if (!f.nama || !f.bobot) return;
    const id = st.tambahTernak({ nama: f.nama, jenis: f.jenis, ras: f.ras, kelamin: f.kelamin, bobot: Number(f.bobot), kandang: f.kandang, betinaProduktif: f.kelamin === "Betina" && f.betinaProduktif });
    st.setToast(langsung ? `${f.nama} terdaftar. QR ${id} siap dicetak` : `${f.nama} diusulkan, menunggu persetujuan`);
    setBuka(false);
    router.push(`/peternakan/ternak/${id}`);
  };

  return (
    <div>
      <Header title="Ternak" sub={ws.nama} right={boleh(me, ws.jenis, ["ternak.daftar", "ternak.usul"]) ? <Button size="sm" onClick={() => setBuka(true)}><Plus size={16} />{boleh(me, ws.jenis, "ternak.daftar") ? "Tambah" : "Usulkan"}</Button> : undefined} />
      <div className="relative mb-3">
        <Search size={17} className="absolute left-3 top-3 text-stone-400" />
        <input className={inputCls + " pl-9"} placeholder="Cari nama, kode, atau ras" value={cari} onChange={(e) => setCari(e.target.value)} />
      </div>
      <Tabs value={tab} onChange={setTab} items={[
        { v: "semua", label: "Dipelihara" },
        { v: "jual", label: "Dijual", n: semua.filter((t) => ["siap_jual", "dalam_proses"].includes(t.status)).length },
        { v: "titip", label: "Titipan", n: semua.filter((t) => t.status === "titipan").length },
        { v: "keluar", label: "Sudah keluar" },
      ]} />
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2 xl:grid-cols-3">
        {daftar.length === 0 && <Empty>Tidak ada ternak di sini.</Empty>}
        {daftar.map((t) => (
          <Card key={t.id} href={`/peternakan/ternak/${t.id}`} className="!p-3 flex items-center gap-3">
            <TernakAvatar t={t} />
            <div className="flex-1 min-w-0">
              <div className="font-semibold">{t.nama} <span className="font-mono text-[11px] text-stone-400">{t.id}</span></div>
              <div className="text-xs text-stone-500">{t.jenis} {t.ras} · {t.kelamin}{t.betinaProduktif ? " produktif" : ""} · {t.bobot} kg</div>
              <div className="text-[11px] text-stone-400">{t.kandang} · ditimbang {relatif(t.tanggalTimbang)}{t.status === "titipan" ? ` · milik ${t.pemilikNama}` : ""}</div>
            </div>
            <StatusBadge s={t.status} />
          </Card>
        ))}
      </div>

      <Sheet open={buka} onClose={() => setBuka(false)} title={langsung ? "Tambah ternak" : "Usulkan ternak baru"}>
        <Field label="Nama panggilan"><input className={inputCls} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} placeholder="contoh: Jago" /></Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Jenis">
            <select className={inputCls} value={f.jenis} onChange={(e) => { const j = e.target.value as Ternak["jenis"]; setF({ ...f, jenis: j, ras: RAS[j][0] }); }}>
              {Object.keys(RAS).map((j) => <option key={j}>{j}</option>)}
            </select>
          </Field>
          <Field label="Ras">
            <select className={inputCls} value={f.ras} onChange={(e) => setF({ ...f, ras: e.target.value })}>
              {RAS[f.jenis].map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <Field label="Kelamin">
            <select className={inputCls} value={f.kelamin} onChange={(e) => setF({ ...f, kelamin: e.target.value as Ternak["kelamin"] })}>
              <option>Jantan</option><option>Betina</option>
            </select>
          </Field>
          <Field label="Bobot (kg)"><input type="number" inputMode="decimal" className={inputCls} value={f.bobot} onChange={(e) => setF({ ...f, bobot: e.target.value })} /></Field>
        </div>
        <Field label="Kandang">
          <select className={inputCls} value={f.kandang} onChange={(e) => setF({ ...f, kandang: e.target.value })}>
            {["Kandang A", "Kandang B", "Kandang C", "Kandang Karantina"].map((k) => <option key={k}>{k}</option>)}
          </select>
        </Field>
        {f.kelamin === "Betina" && (
          <label className="flex items-center gap-2 text-sm mb-3"><input type="checkbox" checked={f.betinaProduktif} onChange={(e) => setF({ ...f, betinaProduktif: e.target.checked })} /> Betina produktif (dilindungi dari pemotongan)</label>
        )}
        <p className="text-xs text-stone-500 mb-4">QR dibuat otomatis setelah disimpan. Tempel QR di kalung atau eartag ternak.</p>
        <Button full onClick={simpan} disabled={!f.nama || !f.bobot}>Simpan dan buat QR</Button>
      </Sheet>
    </div>
  );
}

export default function DaftarTernak() {
  return <Suspense><Isi /></Suspense>;
}
