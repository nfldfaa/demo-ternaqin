"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell, Boxes, ClipboardList, Home, LayoutGrid, LogIn, Moon, QrCode, ReceiptText, ShieldCheck, ShoppingBag, Store, Sun, User, Wallet, Wifi, WifiOff, Wrench,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/util";
import type { Persona } from "@/lib/types";
import { Button } from "./ui";
import { useTema } from "@/lib/tema";
import { IKON_PATHS, KATA_PATH } from "@/lib/logo-paths";

type Nav = { href: string; label: string; icon: typeof Home };

export function navUntuk(p: Persona | undefined, jenis?: string): Nav[] {
  if (!p) return [];
  if (p.lapis === "tim") return [
    { href: "/tim", label: "Panel", icon: ShieldCheck },
    { href: "/pindai", label: "Pindai", icon: QrCode },
    { href: "/notifikasi", label: "Notifikasi", icon: Bell },
    { href: "/akun", label: "Akun", icon: User },
  ];
  if (p.lapis === "pembeli") return [
    { href: "/pasar", label: "Pasar", icon: Store },
    { href: "/pindai", label: "Pindai", icon: QrCode },
    { href: "/pesanan", label: "Pesanan", icon: ShoppingBag },
    { href: "/notifikasi", label: "Notifikasi", icon: Bell },
    { href: "/akun", label: "Akun", icon: User },
  ];
  if (jenis === "peternakan") {
    if (p.lapis === "pekerja") return [
      { href: "/peternakan", label: "Beranda", icon: Home },
      { href: "/peternakan/ternak", label: "Ternak", icon: LayoutGrid },
      { href: "/peternakan/catatan", label: "Catat", icon: ClipboardList },
      { href: "/peternakan/operasional", label: "Tugas", icon: Wrench },
      { href: "/akun", label: "Akun", icon: User },
    ];
    return [
      { href: "/peternakan", label: "Beranda", icon: Home },
      { href: "/peternakan/ternak", label: "Ternak", icon: LayoutGrid },
      { href: "/peternakan/catatan", label: "Catatan", icon: ClipboardList },
      { href: "/peternakan/penjualan", label: "Jual", icon: Wallet },
      { href: "/akun", label: "Akun", icon: User },
    ];
  }
  if (jenis === "rph") return [
    { href: "/rph", label: "Beranda", icon: Home },
    { href: "/rph/label", label: "Label", icon: QrCode },
    { href: "/pasar", label: "Beli ternak", icon: Store },
    { href: "/pesanan", label: "Pesanan", icon: ShoppingBag },
    { href: "/akun", label: "Akun", icon: User },
  ];
  if (jenis === "penjual") {
    if (p.lapis === "pekerja") return [
      { href: "/penjual", label: "Stok", icon: Boxes },
      { href: "/penjual/kasir", label: "Kasir", icon: ReceiptText },
      { href: "/pindai", label: "Pindai", icon: QrCode },
      { href: "/akun", label: "Akun", icon: User },
    ];
    return [
      { href: "/penjual", label: "Stok", icon: Boxes },
      { href: "/penjual/kasir", label: "Kasir", icon: ReceiptText },
      { href: "/penjual/laporan", label: "Laporan", icon: ClipboardList },
      { href: "/pasar", label: "Beli ternak", icon: Store },
      { href: "/akun", label: "Akun", icon: User },
    ];
  }
  return [];
}

export function berandaUntuk(p: Persona | undefined, jenis?: string) {
  return navUntuk(p, jenis)[0]?.href ?? "/";
}

const PUBLIK = ["/", "/pindai", "/segera", "/masuk", "/daftar"];
const TANPA_KEPALA = ["/", "/masuk", "/daftar"];

export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => setH(true));
    if (useStore.persist.hasHydrated()) setH(true);
    return unsub;
  }, []);
  return h;
}

export function useMe() {
  const personaId = useStore((s) => s.personaId);
  const persona = useStore((s) => s.persona);
  const usaha = useStore((s) => s.usaha);
  const me = persona.find((p) => p.id === personaId);
  const ws = usaha.find((u) => u.id === me?.usahaId);
  return { me, ws };
}

export function Shell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const path = usePathname();
  const { me, ws } = useMe();
  const offline = useStore((s) => s.offline);
  const setOffline = useStore((s) => s.setOffline);
  const notif = useStore((s) => s.notif);
  const toast = useStore((s) => s.toast);
  const setToast = useStore((s) => s.setToast);
  const antre = useStore((s) => s.catatan.filter((c) => c.status === "antre_offline").length);
  const { tema, ganti } = useTema();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast, setToast]);

  if (!hydrated)
    return <div className="min-h-dvh grid place-items-center text-stone-400 text-sm">Memuat TernaQin…</div>;

  const ikonBulat = "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-panel text-stone-700 transition hover:bg-panel-2";

  const nav = navUntuk(me, ws?.jenis);
  const isPublik = PUBLIK.includes(path) || path.startsWith("/q/");
  const unread = me ? notif.filter((n) => !n.dibaca && (n.untuk === me.id || n.untuk === me.usahaId)).length : 0;
  const showTop = !TANPA_KEPALA.includes(path);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-body relative sm:border-x sm:border-line">
      {showTop && (
        <header className="sticky top-0 z-30 flex items-center gap-2 bg-body/85 px-4 py-3 backdrop-blur-md">
          <Link href={me ? berandaUntuk(me, ws?.jenis) : "/"} className="flex items-center gap-2.5 min-w-0 flex-1 rounded-full border border-line bg-panel py-1 pl-1 pr-3.5">
            <Logo />
            <div className="min-w-0">
              <div className="text-[13px] font-semibold leading-tight truncate text-stone-900">{ws?.nama ?? (me ? me.nama : "TernaQin")}</div>
              <div className="text-[11px] text-stone-500 leading-tight truncate">{me ? `${me.nama} · ${me.peran}${me.tugas ? ` (${me.tugas})` : ""}` : "Belum masuk"}</div>
            </div>
          </Link>
          {ws?.jenis === "peternakan" && (
            <button onClick={() => setOffline(!offline)} className={cx("flex h-10 items-center gap-1 rounded-full border px-3 text-[11px] font-semibold", offline ? "border-amber-200 bg-amber-50 text-amber-800" : "border-line bg-panel text-emerald-700")} title="Simulasi sinyal">
              {offline ? <WifiOff size={13} /> : <Wifi size={13} />}{offline ? `Offline${antre ? ` · ${antre}` : ""}` : "Online"}
            </button>
          )}
          {me && (
            <Link href="/notifikasi" className={cx(ikonBulat, "relative")} aria-label="Notifikasi">
              <Bell size={18} />
              {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent-orange px-1 text-[10px] font-bold text-white ring-2 ring-body">{unread}</span>}
            </Link>
          )}
          <button onClick={ganti} className={ikonBulat} aria-label={tema === "gelap" ? "Pakai mode terang" : "Pakai mode gelap"}>{tema === "gelap" ? <Sun size={18} /> : <Moon size={18} />}</button>
          {!me && <Link href={`/masuk?lanjut=${encodeURIComponent(path)}`} className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold text-on-brand"><LogIn size={16} />Masuk</Link>}
        </header>
      )}
      <main className={cx("px-4 pt-2", nav.length && !TANPA_KEPALA.includes(path) ? "pb-32" : "pb-10")}>
        {!me && !isPublik ? (
          <div className="py-16 text-center">
            <p className="text-stone-600 mb-4">Masuk dulu untuk membuka halaman ini.</p>
            <Button href={`/masuk?lanjut=${encodeURIComponent(path)}`}><LogIn size={17} />Masuk</Button>
          </div>
        ) : children}
      </main>
      {nav.length > 0 && !TANPA_KEPALA.includes(path) && (
        <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 px-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <div className="flex gap-1 rounded-full border border-line bg-panel/90 p-1.5 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md">
            {nav.map((n) => {
              const aktif = path === n.href || (n.href !== "/peternakan" && n.href !== "/penjual" && n.href !== "/rph" && path.startsWith(n.href + "/"));
              const Icon = n.icon;
              return (
                <Link key={n.href} href={n.href} className={cx("flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10.5px] font-medium transition", aktif ? "bg-stone-900 text-stone-50" : "text-stone-500 hover:text-stone-900")}>
                  <Icon size={19} strokeWidth={aktif ? 2.3 : 1.8} />
                  {n.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-stone-900 px-4 py-2 text-sm text-stone-50 shadow-lg animate-[naik_.2s_ease-out] max-w-[90vw] text-center">{toast}</div>
      )}
    </div>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <div className="grid shrink-0 place-items-center rounded-full bg-logo-latar" style={{ width: size, height: size }}>
      <svg viewBox="12 18 126 114" width={size * 0.78} height={size * 0.78} aria-label="TernaQin" role="img">
        {IKON_PATHS.map((d, i) => <path key={i} d={d} fill="var(--logo-ikon)" />)}
      </svg>
    </div>
  );
}

/** Logo lengkap: ikon dan tulisan TernaQin, mengikuti mode terang dan gelap. */
export function LogoLengkap({ height = 32, className }: { height?: number; className?: string }) {
  return (
    <svg viewBox="12 18 632 114" height={height} width={(height * 632) / 114} className={className} aria-label="TernaQin" role="img">
      {IKON_PATHS.map((d, i) => <path key={i} d={d} fill="var(--logo-ikon)" />)}
      <path d={KATA_PATH} fill="currentColor" />
    </svg>
  );
}
