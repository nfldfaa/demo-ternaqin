"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell, Boxes, ClipboardList, Home, LayoutGrid, LogIn, LogOut, Moon, QrCode, ReceiptText, ShieldCheck, ShoppingBag, Store, Sun, User, Users, Wallet, Wifi, WifiOff, Wrench,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/util";
import type { Persona, Usaha } from "@/lib/types";
import { portalUntuk } from "@/lib/portal";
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

const PUBLIK = ["/", "/pindai", "/segera", "/daftar"];

/** Halaman yang punya tata letak sendiri (beranda publik, masuk, daftar). */
const halamanAuth = (path: string) => path === "/" || path === "/daftar" || path === "/masuk" || path.startsWith("/masuk/");

/** Halaman dashboard yang memakai lebar penuh di laptop. */
const LEBAR = ["/peternakan", "/peternakan/ternak", "/peternakan/catatan", "/peternakan/inventaris", "/peternakan/operasional", "/peternakan/penjualan", "/rph", "/rph/label", "/penjual", "/penjual/kasir", "/penjual/laporan", "/pasar", "/pesanan", "/tim", "/akun/tim"];

/** Menu lengkap untuk panel samping di tablet dan laptop. */
export function menuSamping(p: Persona | undefined, jenis?: string): { utama: Nav[]; lain: Nav[] } {
  const inti = navUntuk(p, jenis).filter((n) => n.href !== "/akun" && n.href !== "/notifikasi");
  if (!p) return { utama: [], lain: [] };
  const tambahan: Nav[] = [];
  if (jenis === "peternakan") {
    tambahan.push({ href: "/peternakan/inventaris", label: "Inventaris", icon: Boxes });
    if (p.lapis !== "pekerja") tambahan.push({ href: "/peternakan/operasional", label: "Operasional", icon: Wrench });
  }
  const utama = [...inti, ...tambahan.filter((t) => !inti.some((n) => n.href === t.href))];
  const lain: Nav[] = [];
  if (!utama.some((n) => n.href === "/pindai")) lain.push({ href: "/pindai", label: "Pindai QR", icon: QrCode });
  lain.push({ href: "/notifikasi", label: "Notifikasi", icon: Bell });
  if (p.usahaId && p.lapis !== "pekerja") lain.push({ href: "/akun/tim", label: "Tim usaha", icon: Users });
  lain.push({ href: "/akun", label: "Akun", icon: User });
  return { utama, lain };
}

const aktifDi = (path: string, href: string) =>
  path === href || (!["/peternakan", "/penjual", "/rph", "/akun"].includes(href) && path.startsWith(href + "/"));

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

function Samping({ me, ws, path, unread }: { me: Persona; ws?: Usaha; path: string; unread: number }) {
  const router = useRouter();
  const keluar = useStore((s) => s.keluar);
  const { utama, lain } = menuSamping(me, ws?.jenis);
  const portal = portalUntuk(me, ws?.jenis);
  const item = (n: Nav) => {
    const aktif = aktifDi(path, n.href);
    const Icon = n.icon;
    return (
      <Link key={n.href} href={n.href} title={n.label} className={cx("relative flex items-center rounded-2xl transition md:flex-col md:gap-1 md:px-1 md:py-2.5 md:text-[10.5px] lg:flex-row lg:gap-3 lg:px-3.5 lg:py-2.5 lg:text-[14px]", aktif ? "bg-brand font-semibold text-on-brand" : "font-medium text-stone-600 hover:bg-panel-2 hover:text-stone-900")}>
        <Icon size={19} strokeWidth={aktif ? 2.3 : 1.9} className="shrink-0" />
        <span className="truncate md:max-w-full">{n.label}</span>
        {n.href === "/notifikasi" && unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent-orange px-1 text-[10px] font-bold text-white md:absolute md:right-2 md:top-1.5 lg:static lg:ml-auto">{unread}</span>}
      </Link>
    );
  };
  return (
    <aside className="sticky top-0 z-30 hidden h-dvh shrink-0 flex-col border-r border-line bg-panel md:flex md:w-[88px] lg:w-[264px]">
      <Link href={berandaUntuk(me, ws?.jenis)} className="flex h-[72px] items-center justify-center px-6 lg:justify-start" aria-label="Beranda">
        <span className="lg:hidden"><Logo size={40} /></span>
        <span className="hidden lg:block"><LogoLengkap height={28} className="text-stone-900" /></span>
      </Link>
      {ws && (
        <div className="mx-4 mb-2 hidden rounded-2xl border border-line bg-panel-2 px-3.5 py-3 lg:block">
          <div className="truncate text-sm font-semibold text-stone-900">{ws.nama}</div>
          <div className="mt-0.5 truncate text-xs text-stone-500">{ws.kota}</div>
        </div>
      )}
      {portal && (
        <div className="mx-4 mb-1 hidden lg:block">
          <span className={cx("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold", portal.internal ? "bg-stone-900 text-stone-50" : "bg-emerald-50 text-emerald-800")}>Dashboard {portal.judul}</span>
        </div>
      )}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 lg:px-4">
        <div className="mb-1.5 hidden px-3.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400 lg:block">Menu</div>
        <div className="space-y-1">{utama.map(item)}</div>
        <div className="mx-3 my-3 h-px bg-line lg:hidden" />
        <div className="mb-1.5 mt-5 hidden px-3.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400 lg:block">Lainnya</div>
        <div className="space-y-1">{lain.map(item)}</div>
      </nav>
      <div className="border-t border-line p-2.5 lg:p-4">
        <div className="hidden items-center gap-3 lg:flex">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-panel-2 text-xl">{me.avatar}</span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-stone-900">{me.nama}</div>
            <div className="truncate text-xs text-stone-500">{me.peran}</div>
          </div>
        </div>
        <button onClick={() => { keluar(); router.push(portal ? `/masuk/${portal.id}` : "/masuk"); }} title="Keluar" className="mt-0 flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-[10.5px] font-medium text-stone-600 hover:bg-panel-2 hover:text-red-700 md:flex-col md:gap-1 lg:mt-3 lg:flex-row lg:border lg:border-line lg:text-sm">
          <LogOut size={18} />Keluar
        </button>
      </div>
    </aside>
  );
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

  const toastEl = toast && (
    <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-stone-900 px-4 py-2 text-sm text-stone-50 shadow-lg animate-[naik_.2s_ease-out] max-w-[90vw] text-center md:bottom-8">{toast}</div>
  );

  if (halamanAuth(path)) return <>{children}{toastEl}</>;

  const ikonBulat = "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-panel text-stone-700 transition hover:bg-panel-2";
  const nav = navUntuk(me, ws?.jenis);
  const adaSamping = !!me && nav.length > 0;
  const isPublik = PUBLIK.includes(path) || path.startsWith("/q/");
  const unread = me ? notif.filter((n) => !n.dibaca && (n.untuk === me.id || n.untuk === me.usahaId)).length : 0;
  const lebar = LEBAR.includes(path);
  const portal = me ? portalUntuk(me, ws?.jenis) : undefined;

  return (
    <div className="min-h-dvh md:flex">
      {adaSamping && <Samping me={me} ws={ws} path={path} unread={unread} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-2 bg-body/85 px-4 py-3 backdrop-blur-md md:border-b md:border-line md:px-6 md:py-3.5 lg:px-8">
          <Link href={me ? berandaUntuk(me, ws?.jenis) : "/"} className={cx("flex items-center gap-2.5 min-w-0 flex-1 rounded-full border border-line bg-panel py-1 pl-1 pr-3.5", adaSamping && "md:hidden", !me && "md:max-w-fit md:border-0 md:bg-transparent md:p-0")}>
            {me ? <Logo /> : <><span className="md:hidden"><Logo /></span><span className="hidden md:block"><LogoLengkap height={28} className="text-stone-900" /></span></>}
            <div className={cx("min-w-0", !me && "md:hidden")}>
              <div className="text-[13px] font-semibold leading-tight truncate text-stone-900">{ws?.nama ?? (me ? me.nama : "TernaQin")}</div>
              <div className="text-[11px] text-stone-500 leading-tight truncate">{me ? `${me.nama} · ${me.peran}${me.tugas ? ` (${me.tugas})` : ""}` : "Belum masuk"}</div>
            </div>
          </Link>
          {adaSamping && (
            <div className="hidden min-w-0 flex-1 md:block">
              <div className="truncate text-[15px] font-semibold text-stone-900">{ws?.nama ?? "TernaQin"}</div>
              <div className="truncate text-xs text-stone-500">{portal ? `Dashboard ${portal.judul}` : me?.peran} · {me?.nama}</div>
            </div>
          )}
          {!me && <div className="hidden flex-1 md:block" />}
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
          <button onClick={ganti} className={ikonBulat} aria-label={tema === "gelap" ? "Pakai mode terang" : "Pakai mode gelap"}>{tema === "gelap" ? <Sun key="sun" size={18} className="ikon-tema" /> : <Moon key="moon" size={18} className="ikon-tema" />}</button>
          {me && <Link href="/akun" className="hidden h-10 items-center gap-2 rounded-full border border-line bg-panel py-1 pl-1 pr-3.5 text-sm font-medium text-stone-800 hover:bg-panel-2 md:flex"><span className="grid h-8 w-8 place-items-center rounded-full bg-panel-2 text-base">{me.avatar}</span><span className="max-w-32 truncate">{me.nama}</span></Link>}
          {!me && <Link href={`/masuk?lanjut=${encodeURIComponent(path)}`} className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold text-on-brand"><LogIn size={16} />Masuk</Link>}
        </header>
        <main className={cx("mx-auto w-full px-4 pt-2 md:px-6 md:pt-6 lg:px-8", lebar && adaSamping ? "max-w-[1200px]" : "max-w-3xl", adaSamping ? "pb-32 md:pb-12" : "pb-12")}>
          {!me && !isPublik ? (
            <div className="py-16 text-center">
              <p className="text-stone-600 mb-4">Masuk dulu untuk membuka halaman ini.</p>
              <Button href={`/masuk?lanjut=${encodeURIComponent(path)}`}><LogIn size={17} />Masuk</Button>
            </div>
          ) : children}
        </main>
      </div>
      {adaSamping && (
        <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 px-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden">
          <div className="flex gap-1 rounded-full border border-line bg-panel/90 p-1.5 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md">
            {nav.map((n) => {
              const aktif = aktifDi(path, n.href);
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
      {toastEl}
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
