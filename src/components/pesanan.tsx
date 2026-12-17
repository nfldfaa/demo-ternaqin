"use client";
import type { StatusPesanan } from "@/lib/types";
import { Badge, type Tone } from "./ui";

const S: Record<StatusPesanan, [string, Tone]> = {
  menunggu_persetujuan: ["Menunggu persetujuan pembeli", "kuning"],
  menunggu_bayar: ["Menunggu pembayaran", "kuning"],
  dibayar: ["Dibayar, siap dikirim", "biru"],
  titip_berjalan: ["Titip berjalan", "ungu"],
  dikirim: ["Dalam pengiriman", "biru"],
  selesai: ["Selesai", "hijau"],
  batal: ["Batal", "abu"],
  sengketa: ["Sengketa", "merah"],
};

export function StatusPesananBadge({ s }: { s: StatusPesanan }) {
  return <Badge tone={S[s][1]}>{S[s][0]}</Badge>;
}
