"use client";
import { Card, Header, Badge } from "@/components/ui";

const FITUR = [
  { ikon: "🛒", judul: "Toko daging daring", isi: "Penjual daging membuka toko di TernaQin, pembeli memesan potongan dengan label asal-usul yang sama." },
  { ikon: "📈", judul: "Investasi ternak", isi: "Pemodal ikut membiayai penggemukan dengan bagi hasil yang tercatat di catatan ternak." },
  { ikon: "📡", judul: "Sensor kandang (IoT)", isi: "Timbangan, suhu, dan kalung ternak mengisi catatan otomatis tanpa diketik." },
  { ikon: "🛡️", judul: "Asuransi ternak", isi: "Riwayat kesehatan yang rapi membantu klaim dan premi yang lebih adil." },
  { ikon: "🧠", judul: "Prediksi bobot dan harga", isi: "Model AI memperkirakan bobot panen dan waktu jual terbaik dari riwayat catatan." },
  { ikon: "🏛️", judul: "Dasbor dinas peternakan", isi: "Data wabah dan populasi agregat untuk pemerintah daerah, tanpa membuka data pribadi." },
];

export default function Segera() {
  return (
    <div>
      <Header title="Segera hadir" sub="Fitur setelah MVP, belum bisa dicoba di prototype ini" back="/" />
      <div className="space-y-2">
        {FITUR.map((f) => (
          <Card key={f.judul} className="flex gap-3">
            <div className="text-2xl">{f.ikon}</div>
            <div className="flex-1"><div className="flex items-center gap-2"><span className="font-semibold">{f.judul}</span><Badge>Segera</Badge></div><p className="text-sm text-stone-600 mt-0.5">{f.isi}</p></div>
          </Card>
        ))}
      </div>
    </div>
  );
}
