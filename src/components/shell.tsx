"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell, Boxes, Check, ChevronDown, ClipboardList, Home, KeyRound, LayoutGrid, Lock, LogIn, LogOut, Menu, Moon, QrCode, ReceiptText, ShieldCheck, ShoppingBag, Store, Sun, User, Users, Wallet, Wifi, WifiOff, Wrench,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/util";
import type { Persona, Usaha } from "@/lib/types";
import { portalUntuk } from "@/lib/portal";
import { Button } from "./ui";
import { useTema } from "@/lib/tema";
import { IKON_PATHS, KATA_PATH } from "@/lib/logo-paths";
import { GagalMuat, GantiSandi, useBootAwan } from "./akun-awan";
import { bolehHalaman } from "@/lib/rbac";

type Nav = { href: string; label: string; icon: typeof Home };

/**
 * Peta menu tiap peran.
 * atas: tujuan utama di header (paling banyak 4), lainnya: tujuan sekunder,
 * bawah: menu bawah di HP, aksi: tombol tengah untuk pekerjaan paling sering.
 */
export type PetaMenu = { atas: Nav[]; lainnya: Nav[]; bawah: Nav[]; aksi?: Nav };

const N = {
  beranda: (href: string): Nav => ({ href, label: "Beranda", icon: Home }),
  ternak: { href: "/peternakan/ternak", label: "Ternak", icon: LayoutGrid },
  catatan: { href: "/peternakan/catatan", label: "Catatan", icon: ClipboardList },
  catat: { href: "/peternakan/catatan", label: "Catat", icon: ClipboardList },
  jual: { href: "/peternakan/penjualan", label: "Penjualan", icon: Wallet },
  inventaris: { href: "/peternakan/inventaris", label: "Inventaris", icon: Boxes },
  operasional: { href: "/peternakan/operasional", label: "Operasional", icon: Wrench },
  tugas: { href: "/peternakan/operasional", label: "Tugas", icon: Wrench },
  pindai: { href: "/pindai", label: "Pindai", icon: QrCode },
  pasar: { href: "/pasar", label: "Pasar", icon: Store },
  beli: { href: "/pasar", label: "Beli ternak", icon: Store },
  pesanan: { href: "/pesanan", label: "Pesanan", icon: ShoppingBag },
  label: { href: "/rph/label", label: "Label", icon: QrCode },
  stok: { href: "/penjual", label: "Stok", icon: Boxes },
  kasir: { href: "/penjual/kasir", label: "Kasir", icon: ReceiptText },
  laporan: { href: "/penjual/laporan", label: "Laporan", icon: ClipboardList },
  panel: { href: "/tim", label: "Panel", icon: ShieldCheck },
  notif: { href: "/notifikasi", label: "Notifikasi", icon: Bell },
} satisfies Record<string, Nav | ((h: string) => Nav)>;

/** Menu hanya menampilkan tujuan yang boleh dibuka peran ini (lihat src/lib/rbac.ts). */
export function petaMenu(p: Persona | undefined, jenis?: string): PetaMenu {
  const m = petaMenuDasar(p, jenis);
  const ok = (n: Nav) => bolehHalaman(p, jenis, n.href.split("?")[0]);
  return { atas: m.atas.filter(ok), lainnya: m.lainnya.filter(ok), bawah: m.bawah.filter(ok), aksi: m.aksi && ok(m.aksi) ? m.aksi : undefined };
}

function petaMenuDasar(p: Persona | undefined, jenis?: string): PetaMenu {
  const kosong: PetaMenu = { atas: [], lainnya: [], bawah: [] };
  if (!p) return kosong;
  if (p.lapis === "tim") return { atas: [N.panel], lainnya: [], bawah: [N.panel, N.notif], aksi: N.pindai };
  if (p.lapis === "pembeli") return { atas: [N.pasar, N.pesanan], lainnya: [], bawah: [N.pasar, N.pesanan], aksi: N.pindai };
  if (jenis === "peternakan") {
    const b = N.beranda("/peternakan");
    if (p.lapis === "pekerja")
      return { atas: [b, N.ternak, N.catatan, N.tugas], lainnya: [N.inventaris], bawah: [b, N.ternak, N.tugas], aksi: N.catat };
    return { atas: [b, N.ternak, N.catatan, N.jual], lainnya: [N.inventaris, N.operasional, N.beli], bawah: [b, N.ternak, { ...N.jual, label: "Jual" }], aksi: N.catat };
  }
  if (jenis === "rph") {
    const b = N.beranda("/rph");
    return { atas: [b, N.label, N.beli, N.pesanan], lainnya: [], bawah: [b, N.label, { ...N.beli, label: "Beli" }, N.pesanan], aksi: { ...N.pindai, href: "/rph?pindai=1" } };
  }
  if (jenis === "penjual") {
    if (p.lapis === "pekerja") return { atas: [N.stok, N.kasir], lainnya: [], bawah: [N.stok, N.pindai], aksi: N.kasir };
    return { atas: [N.stok, N.kasir, N.laporan, N.beli], lainnya: [], bawah: [N.stok, N.laporan, { ...N.beli, label: "Beli" }], aksi: N.kasir };
  }
  return kosong;
}

export function berandaUntuk(p: Persona | undefined, jenis?: string) {
  return petaMenu(p, jenis).atas[0]?.href ?? "/";
}

const PUBLIK = ["/", "/pindai", "/segera", "/daftar"];

/** Halaman yang punya tata letak sendiri (beranda publik, masuk, daftar). */
const halamanAuth = (path: string) => path === "/" || path === "/daftar" || path === "/masuk" || path.startsWith("/masuk/") || path.startsWith("/undangan/");

/** Halaman dashboard yang memakai lebar penuh di laptop. */
const LEBAR = ["/peternakan", "/peternakan/ternak", "/peternakan/catatan", "/peternakan/inventaris", "/peternakan/operasional", "/peternakan/penjualan", "/rph", "/rph/label", "/penjual", "/penjual/kasir", "/penjual/laporan", "/pasar", "/pesanan", "/tim", "/akun/tim"];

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

function Sakelar({ nyala }: { nyala: boolean }) {
  return (
    <span className={cx("relative ml-auto h-6 w-10 shrink-0 rounded-full transition", nyala ? "bg-brand" : "bg-stone-300")}>
      <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", nyala ? "left-[18px]" : "left-0.5")} />
    </span>
  );
}

const itemMenu = "flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left text-sm font-medium text-stone-700 hover:bg-panel-2 hover:text-stone-900";

function Melayang({ buka, tutup, children, className }: { buka: boolean; tutup: () => void; children: ReactNode; className?: string }) {
  useEffect(() => {
    if (!buka) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && tutup();
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [buka, tutup]);
  if (!buka) return null;
  return (
    <>
      <button type="button" aria-label="Tutup menu" className="fixed inset-0 z-40 cursor-default" onClick={tutup} />
      <div className={cx("absolute z-50 overflow-hidden rounded-[22px] border border-line bg-panel p-1.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.5)] animate-[naik_.15s_ease-out]", className)}>{children}</div>
    </>
  );
}

function MenuAkun({ me, ws }: { me: Persona; ws?: Usaha }) {
  const [buka, setBuka] = useState(false);
  const router = useRouter();
  const keluar = useStore((s) => s.keluar);
  const pindah = useStore((s) => s.pindahUsaha);
  const offline = useStore((s) => s.offline);
  const setOffline = useStore((s) => s.setOffline);
  const { tema, ganti } = useTema();
  const ruang = useRuangKerja(me, ws);
  const portal = portalUntuk(me, ws?.jenis);
  const tutup = () => setBuka(false);
  return (
    <div className="relative shrink-0">
      <button type="button" onClick={() => setBuka(!buka)} aria-expanded={buka} aria-label="Menu akun" className="flex h-10 items-center gap-2 rounded-full border border-line bg-panel p-1 text-sm font-medium text-stone-800 transition hover:bg-panel-2 md:h-11 lg:pr-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-panel-2 text-base md:h-9 md:w-9">{me.avatar}</span>
        <span className="hidden max-w-28 truncate lg:block">{me.nama}</span>
        <ChevronDown size={16} className={cx("hidden text-stone-500 transition lg:block", buka && "rotate-180")} />
      </button>
      <Melayang buka={buka} tutup={tutup} className="right-0 top-[calc(100%+8px)] w-[min(288px,calc(100vw-24px))]">
        <div className="flex items-center gap-3 px-3 pb-2.5 pt-2">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-panel-2 text-xl">{me.avatar}</span>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-stone-900">{me.nama}</div>
            <div className="truncate text-xs text-stone-500">{me.peran}{ws ? ` · ${ws.nama}` : ""}</div>
          </div>
        </div>
        {ruang.length > 0 && (
          <div className="border-t border-line py-1">
            <div className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">Ganti usaha</div>
            {ruang.map((u) => (
              <button key={u.id} type="button" onClick={() => { tutup(); if (u.id !== ws?.id) { pindah(u.id); router.push(berandaUntuk(me, u.jenis)); } }} className={itemMenu}>
                <span className={cx("h-2 w-2 shrink-0 rounded-full", u.id === ws?.id ? "bg-tile-green" : "bg-stone-300")} />
                <span className="min-w-0 flex-1 truncate">{u.nama}</span>
                {u.id === ws?.id && <Check size={16} className="text-brand" />}
              </button>
            ))}
          </div>
        )}
        <div className="border-t border-line py-1">
          <Link href="/akun" onClick={tutup} className={itemMenu}><User size={18} />Akun saya</Link>
          {me.usahaId && bolehHalaman(me, ws?.jenis, "/akun/tim") && <Link href="/akun/tim" onClick={tutup} className={itemMenu}><Users size={18} />Tim usaha</Link>}
          <Link href="/akun/hak-akses" onClick={tutup} className={itemMenu}><KeyRound size={18} />Hak akses saya</Link>
        </div>
        <div className="border-t border-line py-1">
          <button type="button" onClick={(e) => ganti(e)} className={itemMenu}>{tema === "gelap" ? <Moon size={18} /> : <Sun size={18} />}Mode gelap<Sakelar nyala={tema === "gelap"} /></button>
          {ws?.jenis === "peternakan" && (
            <button type="button" onClick={() => setOffline(!offline)} className={itemMenu}><WifiOff size={18} />Coba tanpa sinyal<Sakelar nyala={offline} /></button>
          )}
        </div>
        <div className="border-t border-line pt-1">
          <button type="button" onClick={() => { tutup(); keluar(); router.push(portal ? `/masuk/${portal.id}` : "/masuk"); }} className={cx(itemMenu, "text-red-600 hover:bg-red-50 hover:text-red-700")}>
            <LogOut size={18} />Keluar
          </button>
        </div>
      </Melayang>
    </div>
  );
}

/** Tombol "Lainnya" di header untuk tujuan sekunder. */
function MenuLainnya({ items, path }: { items: Nav[]; path: string }) {
  const [buka, setBuka] = useState(false);
  const aktif = items.some((n) => aktifDi(path, n.href));
  return (
    <div className="relative">
      <button type="button" onClick={() => setBuka(!buka)} aria-expanded={buka} className={cx("flex items-center gap-1 whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-medium transition", aktif ? "bg-nav-aktif text-on-nav-aktif" : "text-stone-600 hover:bg-panel-2 hover:text-stone-900")}>
        Lainnya<ChevronDown size={15} className={cx("transition", buka && "rotate-180")} />
      </button>
      <Melayang buka={buka} tutup={() => setBuka(false)} className="left-1/2 top-[calc(100%+10px)] w-52 -translate-x-1/2">
        {items.map((n) => (
          <Link key={n.href} href={n.href} onClick={() => setBuka(false)} className={cx(itemMenu, aktifDi(path, n.href) && "bg-panel-2 text-stone-900")}><n.icon size={18} />{n.label}</Link>
        ))}
      </Melayang>
    </div>
  );
}

/** Lembar "Lainnya" untuk menu bawah di HP. */
function LembarLainnya({ items, buka, tutup }: { items: Nav[]; buka: boolean; tutup: () => void }) {
  if (!buka) return null;
  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <button type="button" aria-label="Tutup" className="absolute inset-0 bg-black/40" onClick={tutup} />
      <div className="absolute inset-x-3 bottom-[calc(88px+env(safe-area-inset-bottom))] rounded-[24px] border border-line bg-panel p-2 shadow-xl animate-[naik_.15s_ease-out]">
        {items.map((n) => (
          <Link key={n.href} href={n.href} onClick={tutup} className={cx(itemMenu, "py-3 text-[15px]")}><n.icon size={19} />{n.label}</Link>
        ))}
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const terhidrasi = useHydrated();
  const siap = useStore((s) => s.siap);
  const boot = useBootAwan(terhidrasi);
  const hydrated = terhidrasi && siap;
  const path = usePathname();
  const { me, ws } = useMe();
  const offline = useStore((s) => s.offline);
  const setOffline = useStore((s) => s.setOffline);
  const notif = useStore((s) => s.notif);
  const toast = useStore((s) => s.toast);
  const setToast = useStore((s) => s.setToast);
  const antre = useStore((s) => s.catatan.filter((c) => c.status === "antre_offline").length);
  const { tema, ganti } = useTema();
  const [lembar, setLembar] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast, setToast]);

  if (boot.galat && !hydrated) return <GagalMuat pesan={boot.galat} ulang={boot.ulang} />;
  if (!hydrated)
    return <div className="min-h-dvh grid place-items-center text-stone-400 text-sm">Memuat TernaQin…</div>;

  const toastEl = toast && (
    <div className="fixed bottom-28 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-full bg-nav-aktif px-4 py-2.5 text-center text-sm font-medium text-on-nav-aktif shadow-lg animate-[naik_.2s_ease-out] lg:bottom-8">{toast}</div>
  );

  if (me?.gantiSandi) return <><GantiSandi />{toastEl}</>;
  if (halamanAuth(path)) return <>{children}{toastEl}</>;

  const peta = petaMenu(me, ws?.jenis);
  const adaNav = !!me && peta.atas.length > 0;
  // Satu tujuan saja tidak perlu tab di atas.
  const navAtas = adaNav && peta.atas.length + peta.lainnya.length > 1;
  const isPublik = PUBLIK.includes(path) || path.startsWith("/q/");
  const unread = me ? notif.filter((n) => !n.dibaca && (n.untuk === me.id || n.untuk === me.usahaId || (me.lapis === "tim" && n.untuk === "tim"))).length : 0;
  const lebarMaks = "max-w-[1320px]";
  const bawahKiri = peta.bawah.slice(0, Math.ceil(peta.bawah.length / 2));
  const bawahKanan = peta.bawah.slice(Math.ceil(peta.bawah.length / 2));
  const lainnyaHp = [...peta.lainnya, ...(peta.aksi?.label === "Pindai" || peta.bawah.some((n) => n.href === "/pindai") ? [] : [N.pindai])];

  const itemBawah = (n: Nav) => {
    const aktif = aktifDi(path, n.href);
    return (
      <Link key={n.href + n.label} href={n.href} className={cx("flex min-w-0 flex-1 flex-col items-center gap-1 py-1.5 text-[11px] font-medium transition", aktif ? "text-stone-900" : "text-stone-500")}>
        <span className={cx("grid h-8 w-12 place-items-center rounded-full transition", aktif && "bg-nav-aktif text-on-nav-aktif")}><n.icon size={19} strokeWidth={aktif ? 2.2 : 1.8} /></span>
        <span className="max-w-full truncate">{n.label}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 bg-body/80 backdrop-blur-xl">
        <div className={cx("mx-auto flex items-center gap-2 px-3 py-2.5 md:gap-3 md:px-6 md:py-3 lg:px-8", lebarMaks)}>
          <Link href={me ? berandaUntuk(me, ws?.jenis) : "/"} className="flex min-w-0 flex-1 items-center gap-2.5 md:flex-none" aria-label="Beranda">
            <Logo size={36} />
            <span className="truncate text-[15px] font-semibold tracking-[-0.01em] text-stone-900 lg:max-w-[220px]">{ws?.nama ?? "TernaQin"}</span>
          </Link>

          {navAtas && (
            <nav aria-label="Menu utama" className="hidden min-w-0 flex-1 justify-center lg:flex">
              <div className="flex items-center gap-0.5 rounded-full border border-line bg-panel p-1">
                {peta.atas.map((n) => {
                  const aktif = aktifDi(path, n.href);
                  return (
                    <Link key={n.href + n.label} href={n.href} className={cx("whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-medium transition", aktif ? "bg-nav-aktif text-on-nav-aktif" : "text-stone-600 hover:bg-panel-2 hover:text-stone-900")}>
                      {n.label}
                    </Link>
                  );
                })}
                {peta.lainnya.length > 0 && <MenuLainnya items={peta.lainnya} path={path} />}
              </div>
            </nav>
          )}
          <div className={cx("hidden flex-1 md:block", navAtas && "lg:hidden")} />

          <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
            {me ? (
              <>
                <IkonBulat href="/notifikasi" label={unread ? `${unread} notifikasi baru` : "Notifikasi"}>
                  <Bell size={18} />
                  {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-tile-orange ring-2 ring-panel" />}
                </IkonBulat>
                <MenuAkun me={me} ws={ws} />
              </>
            ) : (
              <>
                <IkonBulat onClick={ganti} label={tema === "gelap" ? "Pakai mode terang" : "Pakai mode gelap"}>{tema === "gelap" ? <Sun key="sun" size={18} className="ikon-tema" /> : <Moon key="moon" size={18} className="ikon-tema" />}</IkonBulat>
                <Link href={`/masuk?lanjut=${encodeURIComponent(path)}`} className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold text-on-brand md:h-11"><LogIn size={16} />Masuk</Link>
              </>
            )}
          </div>
        </div>
        {offline && ws?.jenis === "peternakan" && (
          <div className="border-y border-amber-300/30 bg-amber-400/10">
            <div className={cx("mx-auto flex items-center gap-2 px-3 py-2 text-[13px] text-amber-700 md:px-6 lg:px-8", lebarMaks)}>
              <WifiOff size={15} className="shrink-0" />
              <span className="min-w-0 flex-1 truncate">Tanpa sinyal{antre ? ` · ${antre} catatan menunggu dikirim` : " · catatan disimpan di HP"}</span>
              <button type="button" onClick={() => setOffline(false)} className="flex shrink-0 items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-[12px] font-semibold text-white"><Wifi size={13} />Sambungkan</button>
            </div>
          </div>
        )}
      </header>
      <main className={cx("mx-auto w-full px-3 pt-3 md:px-6 md:pt-5 lg:px-8", lebarMaks, adaNav ? "pb-32 lg:pb-14" : "pb-14")}>
        {!me && !isPublik ? (
          <div className="py-16 text-center">
            <p className="text-stone-600 mb-4">Masuk dulu untuk membuka halaman ini.</p>
            <Button href={`/masuk?lanjut=${encodeURIComponent(path)}`}><LogIn size={17} />Masuk</Button>
          </div>
        ) : me && !bolehHalaman(me, ws?.jenis, path) ? (
          <div className="mx-auto max-w-md py-16 text-center">
            <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-panel-2 text-stone-500"><Lock size={24} /></span>
            <h1 className="mb-1.5 text-lg font-semibold text-stone-900">Halaman ini di luar peran Anda</h1>
            <p className="mb-5 text-sm text-stone-600">Sebagai {me.peran}{ws ? ` di ${ws.nama}` : ""}, Anda tidak punya akses ke halaman ini. Minta Pemilik usaha bila Anda memerlukannya.</p>
            <div className="flex justify-center gap-2">
              <Button href={berandaUntuk(me, ws?.jenis)}>Ke beranda</Button>
              <Button href="/akun/hak-akses" variant="outline">Lihat hak akses</Button>
            </div>
          </div>
        ) : <div className={cx(!LEBAR.includes(path) && "mx-auto max-w-3xl")}>{children}</div>}
      </main>
      {adaNav && (
        <>
          <LembarLainnya items={lainnyaHp} buka={lembar} tutup={() => setLembar(false)} />
          <nav aria-label="Menu bawah" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-panel/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
            <div className="mx-auto flex max-w-md items-end px-2 pb-1.5 pt-1">
              {bawahKiri.map(itemBawah)}
              {peta.aksi && (
                <Link href={peta.aksi.href} aria-label={peta.aksi.label} className="flex min-w-0 flex-1 flex-col items-center gap-1 pb-1.5 text-[11px] font-semibold text-stone-900">
                  <span className="-mt-5 grid h-14 w-14 place-items-center rounded-full bg-brand text-on-brand shadow-[0_10px_24px_-8px_rgba(22,163,74,0.7)] ring-4 ring-body"><peta.aksi.icon size={24} /></span>
                  {peta.aksi.label}
                </Link>
              )}
              {bawahKanan.map(itemBawah)}
              {lainnyaHp.length > 0 && (
                <button type="button" onClick={() => setLembar(!lembar)} className={cx("flex min-w-0 flex-1 flex-col items-center gap-1 py-1.5 text-[11px] font-medium", lembar ? "text-stone-900" : "text-stone-500")}>
                  <span className={cx("grid h-8 w-12 place-items-center rounded-full", (lembar || lainnyaHp.some((n) => aktifDi(path, n.href))) && "bg-nav-aktif text-on-nav-aktif")}><Menu size={19} /></span>
                  Lainnya
                </button>
              )}
            </div>
          </nav>
        </>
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
