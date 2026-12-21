"use client";
import { useId, useState, type PointerEvent } from "react";
import { cx } from "@/lib/util";

/*
  Grafik ringan tanpa pustaka luar, mengikuti gaya referensi:
  garis tipis di atas arsiran, rentang yang disorot berwarna kuning,
  kartu keterangan gelap, batang berwarna di atas lintasan berarsir,
  dan meteran setengah lingkaran.
*/

export type Titik = { label: string; nilai: number };

/** Deret angka yang tetap sama setiap kali dimuat (untuk data perkiraan prototype). */
export function deretTetap(akhir: number, n: number, benih: number, gejolak = 0.08, naik = 0.35): number[] {
  let x = benih * 9301 + 49297;
  const acak = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
  const awal = akhir * (1 - naik);
  return Array.from({ length: n }, (_, i) => {
    if (i === n - 1) return akhir;
    const dasar = awal + ((akhir - awal) * i) / (n - 1);
    const gel = Math.sin(i * 1.3 + benih) * gejolak * 0.6 + (acak() - 0.5) * gejolak;
    return Math.max(0, dasar * (1 + gel));
  });
}

type AreaProps = {
  data: Titik[];
  /** Rentang yang disorot: indeks awal dan akhir. */
  sorot?: [number, number];
  format?: (n: number) => string;
  /** "hero" untuk kartu berwarna (garis putih), "biasa" untuk kartu gelap atau terang. */
  gaya?: "hero" | "biasa";
  tinggi?: number;
  className?: string;
};

export function GrafikArea({ data, sorot, format = (n) => n.toLocaleString("id-ID"), gaya = "biasa", tinggi = 220, className }: AreaProps) {
  const id = useId().replace(/:/g, "");
  const n = data.length;
  const [aktif, setAktif] = useState<number | null>(null);
  if (n < 2) return null;
  const hi0 = Math.max(...data.map((d) => d.nilai));
  const lo0 = Math.min(...data.map((d) => d.nilai));
  const rentang = hi0 - lo0 || hi0 * 0.1 || 1;
  const maks = hi0 + rentang * 0.6;
  const min = Math.max(0, lo0 - rentang * 0.9);
  const W = 1000, H = 300;
  const x = (i: number) => (i / (n - 1)) * W;
  const y = (v: number) => H - ((v - min) / (maks - min || 1)) * H;
  const garis = (a: number, b: number) => data.slice(a, b + 1).map((d, k) => `${k ? "L" : "M"}${x(a + k).toFixed(1)},${y(d.nilai).toFixed(1)}`).join(" ");
  const isi = `${garis(0, n - 1)} L${W},${H} L0,${H} Z`;
  const [s0, s1] = sorot ?? [Math.max(0, n - 4), n - 1];
  const akhir = aktif ?? s1;
  const awal = Math.min(s0, akhir);
  const ubah = data[awal].nilai ? ((data[akhir].nilai - data[awal].nilai) / data[awal].nilai) * 100 : 0;
  const hero = gaya === "hero";
  const warnaGaris = hero ? "rgba(255,255,255,0.85)" : "var(--stone-500)";
  const warnaSorot = "#ffcf2e";
  const kisi = hero ? "rgba(255,255,255,0.14)" : "var(--line)";
  const arsir = hero ? "rgba(255,255,255,0.24)" : "rgba(128,128,128,0.18)";
  const persenX = (i: number) => (i / (n - 1)) * 100;

  const pilih = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (n - 1));
    setAktif(Math.min(n - 1, Math.max(0, i)));
  };

  const kartuKanan = persenX(akhir) < 62;
  const labelY = [hi0, (hi0 + lo0) / 2];

  return (
    <div className={cx("select-none", className)}>
      <div className="relative" style={{ height: tinggi }}>
        <div className={cx("pointer-events-none absolute left-0 top-0 z-[1] flex h-full w-11 flex-col justify-around text-[11px]", hero ? "text-white/70" : "text-stone-500")}>
          {labelY.map((v, i) => <span key={i}>{format(v)}</span>)}
        </div>
        <div className="absolute inset-y-0 left-12 right-0 touch-pan-y" onPointerMove={pilih} onPointerDown={pilih} onPointerLeave={() => setAktif(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <pattern id={`a${id}`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="10" stroke={arsir} strokeWidth="3" />
              </pattern>
              <linearGradient id={`g${id}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={warnaSorot} stopOpacity="0.28" />
                <stop offset="1" stopColor={warnaSorot} stopOpacity="0" />
              </linearGradient>
            </defs>
            {data.map((_, i) => <line key={i} x1={x(i)} x2={x(i)} y1="0" y2={H} stroke={kisi} strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
            <path d={isi} fill={`url(#a${id})`} />
            <rect x={x(awal)} y="0" width={Math.max(2, x(akhir) - x(awal))} height={H} fill={`url(#g${id})`} opacity={hero ? 0.6 : 1} />
            <path d={garis(0, n - 1)} fill="none" stroke={warnaGaris} strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <path d={garis(awal, akhir)} fill="none" stroke={warnaSorot} strokeWidth="2.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <line x1="0" x2={W} y1={H} y2={H} stroke={hero ? "rgba(255,255,255,0.45)" : "var(--stone-300)"} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          {[awal, akhir].map((i, k) => (
            <div key={k} className="pointer-events-none absolute top-0 h-full w-3 -translate-x-1/2 bg-white/15" style={{ left: `${persenX(i)}%` }}>
              <span className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-4 ring-white/30" style={{ top: `${(y(data[i].nilai) / H) * 100}%` }} />
            </div>
          ))}
          <div className={cx("pointer-events-none absolute top-[12%] z-[2] w-[150px] rounded-2xl bg-[#0d0d0d] p-2.5 text-white shadow-2xl ring-1 ring-white/10 md:top-[16%] md:w-[210px] md:p-3.5", kartuKanan ? "ml-4" : "-translate-x-full -ml-4")} style={{ left: `${persenX(akhir)}%` }}>
            <div className="flex justify-between gap-2 text-[12px]"><span className="text-white/60">{data[awal].label}</span><span className="font-medium">{format(data[awal].nilai)}</span></div>
            <div className="my-2 rounded-full bg-white/10 py-1 text-center text-[12px] font-medium">{ubah >= 0 ? "+" : ""}{ubah.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</div>
            <div className="flex justify-between gap-2 text-[12px]"><span className="text-white/60">{data[akhir].label}</span><span className="font-medium">{format(data[akhir].nilai)}</span></div>
          </div>
        </div>
      </div>
      <div className={cx("relative ml-12 mt-2 h-4 text-[11px] md:text-[12px]", hero ? "text-white/75" : "text-stone-500")}>
        {data.map((d, i) => (
          <span key={i} className={cx("absolute top-0 whitespace-nowrap", n > 6 && (n - 1 - i) % 2 === 1 && "max-md:hidden", n > 9 && (n - 1 - i) % 2 === 1 && "hidden")} style={{ left: `${persenX(i)}%`, transform: i === 0 ? "none" : i === n - 1 ? "translateX(-100%)" : "translateX(-50%)" }}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

const ISI_TILE: Record<string, [string, string]> = {
  oranye: ["bg-tile-orange", "text-white"],
  kuning: ["bg-tile-yellow", "text-[#141414]"],
  tinta: ["bg-tile-ink", "text-on-tile-ink"],
  hijau: ["bg-tile-green", "text-[#06130c]"],
  biru: ["bg-tile-blue", "text-white"],
};
export type WarnaTile = keyof typeof ISI_TILE;

/** Batang alokasi: lintasan berarsir dengan isian berwarna dari bawah. */
export function TileBatang({ items, tinggi = 190 }: { items: { label: string; persen: number; warna: WarnaTile; ket?: string }[]; tinggi?: number }) {
  return (
    <div>
      <div className="grid gap-1.5 md:gap-2" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`, height: tinggi }}>
        {items.map((it, i) => {
          const [bg, fg] = ISI_TILE[it.warna];
          const p = Math.max(0, Math.min(100, it.persen));
          return (
            <div key={it.label + i} className="hatch-kuat relative overflow-hidden rounded-[18px] md:rounded-[20px]">
              {p > 0 ? (
                <div className={cx("absolute inset-x-0 bottom-0 rounded-[18px] p-2.5 transition-[height] duration-700 md:rounded-[20px] md:p-3", bg, fg)} style={{ height: `${Math.max(p, 22)}%` }}>
                  <span className="angka text-[15px] md:text-[18px]">{Math.round(p)}%</span>
                </div>
              ) : <div className="absolute inset-x-0 bottom-0 h-[10%] rounded-[18px] bg-stone-300/40" />}
            </div>
          );
        })}
      </div>
      <div className="mt-2.5 grid gap-1.5 text-center text-[12px] text-stone-500 md:text-[13px]" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((it, i) => <div key={it.label + i} className="truncate">{it.label}{it.ket && <div className="truncate text-[11px] text-stone-400">{it.ket}</div>}</div>)}
      </div>
    </div>
  );
}

/** Meteran setengah lingkaran, seperti "Risk Score 72/100". */
export function Meteran({ nilai, maks = 100, ket }: { nilai: number; maks?: number; ket?: string }) {
  const id = useId().replace(/:/g, "");
  const p = Math.max(0, Math.min(1, nilai / maks));
  const R = 150, cx0 = 180, cy0 = 190, mulai = Math.PI * 0.92, akhir = Math.PI * 0.08;
  const sudut = mulai - (mulai - akhir) * p;
  const titik = (a: number, r = R) => [cx0 + r * Math.cos(a), cy0 - r * Math.sin(a)] as const;
  const busur = (a0: number, a1: number) => {
    const [x0, y0] = titik(a0); const [x1, y1] = titik(a1);
    return `M${x0},${y0} A${R},${R} 0 ${a0 - a1 > Math.PI ? 1 : 0} 1 ${x1},${y1}`;
  };
  const [kx, ky] = titik(sudut);
  const [sx, sy] = titik(mulai);
  return (
    <div className="relative">
      <svg viewBox="0 0 360 210" className="w-full">
        <defs>
          <pattern id={`m${id}`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="rgba(128,128,128,0.28)" strokeWidth="3" />
          </pattern>
        </defs>
        <path d={busur(mulai, akhir)} fill="none" stroke="var(--panel-2)" strokeWidth="46" />
        <path d={busur(mulai, akhir)} fill="none" stroke={`url(#m${id})`} strokeWidth="46" />
        {p > 0.01 && <path d={busur(mulai, sudut)} fill="none" stroke="#4ccb87" strokeWidth="34" strokeLinecap="round" />}
        <circle cx={sx} cy={sy} r="20" fill="var(--stone-300)" />
        <circle cx={sx} cy={sy} r="9" fill="var(--panel)" />
        <line x1={kx} y1={ky} x2={kx} y2={cy0 - 10} stroke="var(--stone-300)" strokeWidth="2" />
        <circle cx={kx} cy={ky} r="22" fill="#4ccb87" />
        <circle cx={kx} cy={ky} r="11" fill="#fff" />
      </svg>
      {ket && <div className="absolute inset-x-0 bottom-1 text-center text-[13px] text-stone-500">{ket}</div>}
    </div>
  );
}

/** Garis kecil untuk daftar pantauan. */
export function Spark({ data, className }: { data: number[]; className?: string }) {
  if (data.length < 2) return null;
  const naik = data[data.length - 1] >= data[0];
  const mx = Math.max(...data), mn = Math.min(...data);
  const W = 90, H = 34;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - 4 - ((v - mn) / (mx - mn || 1)) * (H - 8)] as const);
  const d = pts.map(([a, b], i) => {
    if (!i) return `M${a},${b}`;
    const [pa, pb] = pts[i - 1];
    const c = (a - pa) / 2;
    return `C${pa + c},${pb} ${a - c},${b} ${a},${b}`;
  }).join(" ");
  const warna = naik ? "#4ccb87" : "#f04a1d";
  const [ex, ey] = pts[Math.max(0, pts.length - 3)];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cx("h-9 w-[88px] shrink-0 overflow-visible", className)}>
      <path d={d} fill="none" stroke={warna} strokeWidth="1.6" />
      <circle cx={ex} cy={ey} r="6" fill={warna} opacity="0.25" />
      <circle cx={ex} cy={ey} r="3.2" fill={warna} />
    </svg>
  );
}

/** Meteran garis, seperti "Health Score 76". */
export function MeterGaris({ nilai, maks = 100 }: { nilai: number; maks?: number }) {
  const n = 16;
  const isi = Math.round((nilai / maks) * n);
  return (
    <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-panel-2 px-3 py-2">
      <span className="flex items-end gap-[3px]">
        {Array.from({ length: n }, (_, i) => <span key={i} className={cx("h-3.5 w-[2px] rounded-full", i < isi ? "bg-tile-yellow" : "bg-stone-400/50", i === isi - 1 && "h-4 bg-stone-900")} />)}
      </span>
      <span className="angka text-[14px] text-stone-900">{Math.round(nilai)}</span>
    </span>
  );
}

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const HARI_PENDEK = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
export const PERIODE = ["7H", "1B", "3B", "6B", "1T"] as const;
export type Periode = (typeof PERIODE)[number];

/** Deret titik bertanggal untuk periode tertentu, berakhir di nilai sekarang. */
export function deretPeriode(akhir: number, p: Periode, benih: number, naik = 0.3): Titik[] {
  const now = new Date();
  const conf: Record<Periode, { n: number; label: (i: number, n: number) => string; naik: number }> = {
    "7H": { n: 7, naik: naik * 0.08, label: (i, n) => HARI_PENDEK[new Date(now.getTime() - (n - 1 - i) * 86400000).getDay()] },
    "1B": { n: 8, naik: naik * 0.25, label: (i, n) => { const d = new Date(now.getTime() - (n - 1 - i) * 4 * 86400000); return `${d.getDate()} ${BULAN[d.getMonth()]}`; } },
    "3B": { n: 7, naik: naik * 0.55, label: (i, n) => { const d = new Date(now.getTime() - (n - 1 - i) * 15 * 86400000); return `${d.getDate()} ${BULAN[d.getMonth()]}`; } },
    "6B": { n: 7, naik: naik * 0.8, label: (i, n) => BULAN[(now.getMonth() - (n - 1 - i) + 12) % 12] },
    "1T": { n: 12, naik, label: (i, n) => BULAN[(now.getMonth() - (n - 1 - i) + 12) % 12] },
  };
  const c = conf[p];
  const v = deretTetap(akhir, c.n, benih + PERIODE.indexOf(p) * 7, p === "7H" ? 0.02 : 0.06, c.naik);
  return v.map((nilai, i) => ({ label: c.label(i, c.n), nilai }));
}

/** Pilihan periode bergaya pil, seperti 1D 1W 1M pada referensi. */
export function PilihPeriode({ value, onChange, gaya = "hero" }: { value: Periode; onChange: (p: Periode) => void; gaya?: "hero" | "biasa" }) {
  return (
    <div className={cx("no-scrollbar flex gap-0.5 overflow-x-auto rounded-full p-1", gaya === "hero" ? "bg-black/15" : "border border-line bg-panel-2")}>
      {PERIODE.map((p) => (
        <button key={p} type="button" onClick={() => onChange(p)} className={cx("shrink-0 rounded-full px-3 py-1.5 text-[12px] font-medium transition md:px-3.5", value === p ? (gaya === "hero" ? "bg-white text-[#0b3d1f]" : "bg-nav-aktif text-on-nav-aktif") : gaya === "hero" ? "text-white/80 hover:text-white" : "text-stone-500 hover:text-stone-900")}>{p}</button>
      ))}
    </div>
  );
}
