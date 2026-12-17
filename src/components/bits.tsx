"use client";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import type { StatusTernak, Ternak } from "@/lib/types";
import { Badge, type Tone } from "./ui";

const EMOJI = { Sapi: "🐄", Kambing: "🐐", Domba: "🐑" } as const;

export function TernakAvatar({ t, size = 44 }: { t: Pick<Ternak, "jenis" | "warna">; size?: number }) {
  return (
    <div className="grid shrink-0 place-items-center rounded-2xl ring-1 ring-black/5" style={{ width: size, height: size, background: `linear-gradient(135deg, ${t.warna}33, ${t.warna}66)`, fontSize: size * 0.52 }}>
      {EMOJI[t.jenis]}
    </div>
  );
}

const STATUS: Record<StatusTernak, [string, Tone]> = {
  aktif: ["Dipelihara", "abu"],
  siap_jual: ["Siap jual", "hijau"],
  dalam_proses: ["Dalam proses", "kuning"],
  dikirim: ["Dikirim", "biru"],
  di_rph: ["Di Rumah Potong", "biru"],
  dipotong: ["Dipotong", "ungu"],
  di_luar: ["Di luar TernaQin", "abu"],
  titipan: ["Titipan", "kuning"],
  ditolak_rph: ["Ditolak RPH", "merah"],
};

export function StatusBadge({ s }: { s: StatusTernak }) {
  const [l, t] = STATUS[s];
  return <Badge tone={t}>{l}</Badge>;
}

export function useOrigin() {
  const [o, setO] = useState("https://ternaqin.com");
  useEffect(() => setO(window.location.origin), []);
  return o;
}

export function QR({ code, size = 160, label }: { code: string; size?: number; label?: string }) {
  const origin = useOrigin();
  return (
    <div className="inline-flex flex-col items-center rounded-2xl bg-panel p-3 ring-1 ring-stone-200">
      <QRCodeSVG value={`${origin}/q/${code}`} size={size} level="M" marginSize={1} fgColor="#064e3b" />
      <div className="mt-2 font-mono text-xs font-semibold tracking-wider text-stone-700">{label ?? code}</div>
    </div>
  );
}

export function unduhQR(code: string) {
  const svg = document.querySelector(`[data-qr="${code}"] svg`);
  if (!svg) return;
  const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${code}.svg`;
  a.click();
}

export function FotoPalsu({ label, hue = 20 }: { label: string; hue?: number }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-xl" style={{ background: `linear-gradient(135deg, hsl(${hue} 55% 42%), hsl(${hue + 10} 45% 28%))` }}>
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 30% 40%, #fff3 0 18%, transparent 19%), radial-gradient(circle at 70% 65%, #0003 0 22%, transparent 23%)" }} />
      <div className="absolute bottom-1.5 left-1.5 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] text-white">📷 {label}</div>
    </div>
  );
}
