"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell, Boxes, Check, ChevronDown, ClipboardList, Home, LayoutGrid, LogIn, LogOut, Moon, QrCode, ReceiptText, ScanLine, ShieldCheck, ShoppingBag, Store, Sun, User, Users, Wallet, Wifi, WifiOff, Wrench,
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

function IkonBulat({ href, onClick, label, children, className }: { href?: string; onClick?: () => void; label: string; children: ReactNode; className?: string }) {
  const cls = cx("relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-panel text-stone-700 transition hover:bg-panel-2 md:h-11 md:w-11", className);
  return href ? <Link href={href} aria-label={label} title={label} className={cls}>{children}</Link> : <button type="button" onClick={onClick} aria-label={label} title={label} className={cls}>{children}</button>;
}

/** Usaha lain dalam satu grup yang bisa dibuka pemilik. */
function useRuangKerja(me?: Persona, ws?: Usaha) {
  const usaha = useStore((s) => s.usaha);
  if (!me || !ws || me.lapis !== "pemilik") return [] as Usaha[];
  const grup = usaha.filter((u) => u.grup === ws.grup);
  return grup.length > 1 ? grup : [];
}

function MenuAkun({ me, ws, unread }: { me: Persona; ws?: Usaha; unread: number }) {
  const [buka, setBuka] = useState(false);
  const router = useRouter();
  const keluar = useStore((s) => s.keluar);
  const pindah = useStore((s) => s.pindahUsaha);
  const ruang = useRuangKerja(me, ws);
  const { lain } = menuSamping(me, ws?.jenis);
  const portal = portalUntuk(me, ws?.jenis);
  useEffect(() => {
    if (!buka) return;
    const tutup = (e: KeyboardEvent) => e.key === "Escape" && setBuka(false);
    window.addEventListener("keydown", tutup);
    return () => window.removeEventListener("keydown", tutup);
  }, [buka]);
  return (
    <div className="relative shrink-0">
      <button type="button" onClick={() => setBuka(!buka)} aria-expanded={buka} aria-label="Menu akun" className="flex h-10 items-center gap-2 rounded-full border border-line bg-panel py-1 pl-1 pr-1 text-sm font-medium text-stone-800 transition hover:bg-panel-2 md:h-11 md:pr-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-panel-2 text-base md:h-9 md:w-9">{me.avatar}</span>
        <span className="hidden max-w-28 truncate lg:block">{me.nama}</span>
        <ChevronDown size={16} className={cx("hidden text-stone-500 transition md:block", buka && "rotate-180")} />
      </button>
      {buka && (
        <>
          <button type="button" aria-label="Tutup menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setBuka(false)} />
          <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(300px,calc(100vw-24px))] overflow-hidden rounded-[24px] border border-line bg-panel p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.5)] animate-[naik_.15s_ease-out]">
            <div className="flex items-center gap-3 rounded-[18px] bg-panel-2 px-3 py-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-panel text-xl">{me.avatar}</span>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-stone-900">{me.nama}</div>
                <div className="truncate text-xs text-stone-500">{me.peran}{me.tugas ? ` · ${me.tugas}` : ""}{portal ? ` · ${portal.judul}` : ""}</div>
              </div>
            </div>
            {ruang.length > 0 && (
              <div className="mt-2 border-b border-line pb-2">
                <div className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">Ruang kerja</div>
                {ruang.map((u) => (
                  <button key={u.id} type="button" onClick={() => { setBuka(false); if (u.id !== ws?.id) { pindah(u.id); router.push(berandaUntuk(me, u.jenis)); } }} className="flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left text-sm hover:bg-panel-2">
                    <span className={cx("h-2.5 w-2.5 shrink-0 rounded-full", u.id === ws?.id ? "bg-tile-green" : "bg-stone-300")} />
                    <span className="min-w-0 flex-1"><span className="block truncate font-medium text-stone-900">{u.nama}</span><span className="block truncate text-xs text-stone-500">{u.kota}</span></span>
                    {u.id === ws?.id && <Check size={16} className="text-brand" />}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-1">
              {lain.map((n) => {
                const Icon = n.icon;
                return (
                  <Link key={n.href} href={n.href} onClick={() => setBuka(false)} className="flex items-center gap-3 rounded-[14px] px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-panel-2 hover:text-stone-900">
                    <Icon size={18} />{n.label}
                    {n.href === "/notifikasi" && unread > 0 && <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-tile-orange px-1.5 text-[10px] font-bold text-white">{unread}</span>}
                  </Link>
                );
              })}
              <button type="button" onClick={() => { setBuka(false); keluar(); router.push(portal ? `/masuk/${portal.id}` : "/masuk"); }} className="flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50">
                <LogOut size={18} />Keluar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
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
    <div className="fixed bottom-28 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-full bg-nav-aktif px-4 py-2.5 text-center text-sm font-medium text-on-nav-aktif shadow-lg animate-[naik_.2s_ease-out] md:bottom-8">{toast}</div>
  );

  if (halamanAuth(path)) return <>{children}{toastEl}</>;

  const nav = navUntuk(me, ws?.jenis);
  const adaNav = !!me && nav.length > 0;
  const isPublik = PUBLIK.includes(path) || path.startsWith("/q/");
  const unread = me ? notif.filter((n) => !n.dibaca && (n.untuk === me.id || n.untuk === me.usahaId)).length : 0;
  const { utama } = menuSamping(me, ws?.jenis);
  const portal = me ? portalUntuk(me, ws?.jenis) : undefined;
  const lebarMaks = "max-w-[1320px]";

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 bg-body/80 backdrop-blur-xl">
        <div className={cx("mx-auto flex flex-wrap items-center gap-2 px-3 py-2.5 md:gap-2.5 md:px-6 md:py-3 lg:flex-nowrap lg:px-8", lebarMaks)}>
          <Link href={me ? berandaUntuk(me, ws?.jenis) : "/"} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-panel py-1 pl-1 pr-4 md:h-11 md:flex-none lg:max-w-[260px] xl:max-w-[300px]" aria-label="Beranda">
            <Logo size={34} />
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold leading-tight text-stone-900">{ws?.nama ?? "TernaQin"}</span>
              <span className="block truncate text-[11px] leading-tight text-stone-500">{me ? (portal ? `Dashboard ${portal.judul}` : me.peran) : "Belum masuk"}</span>
            </span>
          </Link>

          {adaNav && (
            <nav aria-label="Menu utama" className="order-last hidden w-full md:block lg:order-none lg:w-auto lg:min-w-0 lg:flex-1 lg:flex lg:justify-center">
              <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-line bg-panel p-1">
                {utama.map((n) => {
                  const aktif = aktifDi(path, n.href);
                  return (
                    <Link key={n.href} href={n.href} className={cx("shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-medium transition xl:px-5", aktif ? "bg-nav-aktif text-on-nav-aktif" : "text-stone-600 hover:bg-panel-2 hover:text-stone-900")}>
                      {n.label}
                    </Link>
                  );
                })}
              </div>
            </nav>
          )}
          {!adaNav && <div className="hidden flex-1 md:block" />}

          <div className="flex shrink-0 items-center gap-1.5 md:ml-auto md:gap-2 lg:ml-0">
            {ws?.jenis === "peternakan" && (
              <button onClick={() => setOffline(!offline)} className={cx("flex h-10 items-center gap-1.5 rounded-full border px-3 text-[12px] font-semibold md:h-11 md:px-4", offline ? "border-amber-200 bg-amber-50 text-amber-800" : "border-line bg-panel text-stone-700")} title="Simulasi sinyal">
                {offline ? <WifiOff size={15} /> : <Wifi size={15} className="text-tile-green" />}
                <span className="hidden sm:inline">{offline ? `Offline${antre ? ` · ${antre}` : ""}` : "Online"}</span>
                {offline && antre > 0 && <span className="sm:hidden">{antre}</span>}
              </button>
            )}
            {me && <IkonBulat href="/pindai" label="Pindai QR" className="hidden sm:grid"><ScanLine size={18} /></IkonBulat>}
            {me && (
              <IkonBulat href="/notifikasi" label="Notifikasi">
                <Bell size={18} />
                {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-tile-orange px-1 text-[10px] font-bold text-white ring-2 ring-body">{unread}</span>}
              </IkonBulat>
            )}
            <IkonBulat onClick={ganti} label={tema === "gelap" ? "Pakai mode terang" : "Pakai mode gelap"}>{tema === "gelap" ? <Sun key="sun" size={18} className="ikon-tema" /> : <Moon key="moon" size={18} className="ikon-tema" />}</IkonBulat>
            {me ? <MenuAkun me={me} ws={ws} unread={unread} /> : <Link href={`/masuk?lanjut=${encodeURIComponent(path)}`} className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold text-on-brand md:h-11"><LogIn size={16} />Masuk</Link>}
          </div>
        </div>
      </header>
      <main className={cx("mx-auto w-full px-3 pt-2 md:px-6 md:pt-4 lg:px-8", lebarMaks, adaNav ? "pb-32 md:pb-14" : "pb-14")}>
        {!me && !isPublik ? (
          <div className="py-16 text-center">
            <p className="text-stone-600 mb-4">Masuk dulu untuk membuka halaman ini.</p>
            <Button href={`/masuk?lanjut=${encodeURIComponent(path)}`}><LogIn size={17} />Masuk</Button>
          </div>
        ) : <div className={cx(!LEBAR.includes(path) && "mx-auto max-w-3xl")}>{children}</div>}
      </main>
      {adaNav && (
        <nav aria-label="Menu bawah" className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 px-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden">
          <div className="flex gap-1 rounded-full border border-line bg-panel/90 p-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            {nav.map((n) => {
              const aktif = aktifDi(path, n.href);
              const Icon = n.icon;
              return (
                <Link key={n.href} href={n.href} className={cx("flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[10.5px] font-medium transition", aktif ? "bg-nav-aktif text-on-nav-aktif" : "text-stone-500 hover:text-stone-900")}>
                  <Icon size={19} strokeWidth={aktif ? 2.3 : 1.8} />
                  <span className="max-w-full truncate px-0.5">{n.label}</span>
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
