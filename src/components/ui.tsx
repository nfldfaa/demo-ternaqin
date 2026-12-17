"use client";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { cx } from "@/lib/util";

export function Card({ children, className, href }: { children: ReactNode; className?: string; href?: string }) {
  const cls = cx("kartu-bayang block rounded-[var(--radius-container)] border border-line bg-panel p-4 md:p-5", href && "transition active:scale-[0.99] hover:border-stone-300", className);
  return href ? <Link href={href} className={cls}>{children}</Link> : <div className={cls}>{children}</div>;
}

type BtnProps = {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  full?: boolean;
};

export function Button({ children, onClick, href, variant = "primary", size = "md", className, disabled, type = "button", full }: BtnProps) {
  const cls = cx(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none",
    size === "sm" && "h-9 px-4 text-sm",
    size === "md" && "h-11 px-5 text-[15px]",
    size === "lg" && "h-13 px-5 text-base py-3.5",
    variant === "primary" && "bg-brand text-on-brand hover:bg-brand-hover",
    variant === "secondary" && "bg-nav-aktif text-on-nav-aktif hover:opacity-90",
    variant === "outline" && "border border-line bg-panel text-stone-800 hover:bg-panel-2",
    variant === "ghost" && "text-stone-700 hover:bg-panel-2",
    variant === "danger" && "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200 hover:bg-red-100",
    full && "w-full",
    className,
  );
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button type={type} className={cls} onClick={onClick} disabled={disabled}>{children}</button>;
}

const TONE = {
  hijau: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  kuning: "bg-amber-50 text-amber-800 ring-amber-200",
  merah: "bg-red-50 text-red-700 ring-red-200",
  biru: "bg-sky-50 text-sky-800 ring-sky-200",
  abu: "bg-panel-2 text-stone-700 ring-line",
  ungu: "bg-violet-50 text-violet-800 ring-violet-200",
};
export type Tone = keyof typeof TONE;

export function Badge({ children, tone = "abu", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap", TONE[tone], className)}>{children}</span>;
}

export function Header({ title, back, sub, right }: { title: string; back?: string | boolean; sub?: string; right?: ReactNode }) {
  const router = useRouter();
  return (
    <div className="mb-5 flex items-start gap-3 md:mb-6">
      {back && (
        typeof back === "string"
          ? <Link href={back} className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-panel hover:bg-panel-2" aria-label="Kembali"><ChevronLeft size={20} /></Link>
          : <button onClick={() => router.back()} className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-panel hover:bg-panel-2" aria-label="Kembali"><ChevronLeft size={20} /></button>
      )}
      <div className="flex-1 min-w-0">
        <h1 className="text-[24px] font-medium leading-tight tracking-[-0.02em] text-stone-900 md:text-[30px]">{title}</h1>
        {sub && <p className="text-sm text-stone-500 mt-0.5">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Section({ title, children, action, className }: { title: string; children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <section className={cx("mb-6", className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[16px] font-medium tracking-[-0.01em] text-stone-900">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block mb-3">
      <span className="block text-sm font-medium text-stone-700 mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-stone-500 mt-1">{hint}</span>}
    </label>
  );
}

export const inputCls = "w-full h-12 rounded-[var(--radius-component)] border border-line bg-panel-2 px-4 text-[15px] text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative w-full max-w-md max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-[30px] border border-line bg-panel p-5 pb-[max(2rem,env(safe-area-inset-bottom))] shadow-2xl animate-[naik_.2s_ease-out] sm:rounded-[30px]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-stone-900">{title}</h3>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full border border-line hover:bg-panel-2" aria-label="Tutup"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="hatch rounded-[var(--radius-container)] border border-line p-6 text-center text-sm text-stone-500">{children}</div>;
}

const MARK = { hijau: "bg-tile-green", kuning: "bg-tile-yellow", merah: "bg-tile-orange", biru: "bg-tile-blue" } as const;

/** Angka ringkas dengan penanda warna di depan label, seperti kartu "Stocks" pada referensi. */
export function Stat({ label, value, sub, tone, mark, className }: { label: string; value: ReactNode; sub?: string; tone?: "hijau" | "kuning" | "merah"; mark?: keyof typeof MARK; className?: string }) {
  const m = mark ?? (tone === "merah" ? "merah" : tone === "kuning" ? "kuning" : "hijau");
  return (
    <div className={cx("kartu-bayang min-w-0 rounded-[24px] border border-line bg-panel px-4 py-3.5 md:px-5 md:py-4", className)}>
      <div className="flex items-center gap-2 text-[13px] text-stone-500"><span className={cx("h-3.5 w-[3px] shrink-0 rounded-full", MARK[m])} /><span className="truncate">{label}</span></div>
      <div className={cx("angka mt-2 truncate text-[24px] leading-none text-stone-900 md:text-[28px]", tone === "merah" && "!text-tile-orange", tone === "kuning" && "text-amber-600")}>{value}</div>
      {sub && <div className="mt-1.5 truncate text-[12px] text-stone-500">{sub}</div>}
    </div>
  );
}

/** Tombol bulat dengan panah serong, dipakai di pojok kartu. */
export function PanahBulat({ href, label = "Buka", className }: { href: string; label?: string; className?: string }) {
  return <Link href={href} aria-label={label} className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-panel-2 text-stone-800 transition hover:bg-nav-aktif hover:text-on-nav-aktif", className)}><ArrowUpRight size={17} /></Link>;
}

/** Judul kartu besar dengan aksi di kanan. */
export function KartuJudul({ title, ikon, href, action, className }: { title: string; ikon?: ReactNode; href?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cx("mb-4 flex items-center gap-2", className)}>
      {ikon}
      <h2 className="min-w-0 flex-1 truncate text-[16px] font-medium tracking-[-0.01em] text-stone-900 md:text-[17px]">{title}</h2>
      {action}
      {href && <PanahBulat href={href} label={title} />}
    </div>
  );
}

/** Lencana persen dengan panah, seperti "↗ 4.7%". */
export function Naik({ nilai, className }: { nilai: number; className?: string }) {
  const naik = nilai >= 0;
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-medium", naik ? "bg-tile-green text-[#06130c]" : "bg-tile-orange text-white", className)}>{naik ? "↗" : "↘"} {Math.abs(nilai).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</span>;
}

export function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <span className="text-stone-500">{label}</span>
      <span className="text-right font-medium text-stone-800">{value}</span>
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { v: T; label: string; n?: number }[] }) {
  return (
    <div className="no-scrollbar mb-4 flex gap-1 overflow-x-auto rounded-full border border-line bg-panel p-1 md:w-fit md:max-w-full">
      {items.map((it) => (
        <button key={it.v} onClick={() => onChange(it.v)} className={cx("flex-1 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition", value === it.v ? "bg-nav-aktif text-on-nav-aktif" : "text-stone-500 hover:text-stone-900")}>
          {it.label}{it.n ? <span className="ml-1 rounded-full bg-brand px-1.5 text-[10px] font-bold text-on-brand">{it.n}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function SimNote({ children }: { children: ReactNode }) {
  return <div className="rounded-[var(--radius-component)] border border-dashed border-stone-300 bg-panel-2 px-3.5 py-2.5 text-xs leading-relaxed text-stone-600">🧪 {children}</div>;
}
