export const HARI = 86_400_000;

export function hashHex(input: string, len = 64): string {
  let out = "";
  let seed = 0x811c9dc5;
  while (out.length < len) {
    let h = seed;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    out += h.toString(16).padStart(8, "0");
    seed = (h ^ 0x9e3779b9) >>> 0;
  }
  return out.slice(0, len);
}

export const tx = (s: string) => "0x" + hashHex("tx:" + s, 64);
export const sidik = (s: string) => "0x" + hashHex(s, 64);

export function rupiah(n: number) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

export function kg(n: number, d = 1) {
  return n.toLocaleString("id-ID", { maximumFractionDigits: d }) + " kg";
}

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function tgl(ms: number) {
  const d = new Date(ms);
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

export function jam(ms: number) {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`;
}

export function tglJam(ms: number) {
  return `${tgl(ms)}, ${jam(ms)}`;
}

export function relatif(ms: number, now = Date.now()) {
  const s = Math.round((now - ms) / 1000);
  if (s < 60) return "baru saja";
  if (s < 3600) return `${Math.floor(s / 60)} menit lalu`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
  const h = Math.floor(s / 86400);
  if (h < 30) return `${h} hari lalu`;
  return tgl(ms);
}

export function umur(lahir: number, now = Date.now()) {
  const bln = Math.floor((now - lahir) / (30.4 * HARI));
  if (bln < 12) return `${bln} bulan`;
  const th = Math.floor(bln / 12);
  const sisa = bln % 12;
  return sisa ? `${th} th ${sisa} bln` : `${th} tahun`;
}

/** Kisaran wajar hasil karkas (nilai contoh, menunggu pengesahan ahli). */
export const KISARAN_KARKAS: Record<string, [number, number]> = {
  "Sapi Limousin": [52, 60],
  "Sapi Simental": [50, 58],
  "Sapi PO": [45, 52],
  "Sapi Bali": [51, 57],
  "Sapi Madura": [47, 54],
  "Kambing Etawa": [40, 48],
  "Kambing Kacang": [42, 50],
  "Domba Garut": [42, 50],
};

export function kisaran(jenis: string, ras: string): [number, number] {
  return KISARAN_KARKAS[`${jenis} ${ras}`] ?? (jenis === "Sapi" ? [46, 58] : [40, 50]);
}

/** Biaya layanan 5% dengan batas Rp100.000 per transaksi (PRD > Pembayaran). */
export function biayaLayanan(total: number) {
  return Math.min(Math.round(total * 0.05), 100_000);
}

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** Rupiah ringkas untuk kartu angka: Rp 14,1 jt, Rp 2,4 M. */
export function rupiahRingkas(n: number) {
  const a = Math.abs(n);
  if (a >= 1e9) return `Rp ${(n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 1 })} M`;
  if (a >= 1e6) return `Rp ${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
  if (a >= 1e3) return `Rp ${(n / 1e3).toLocaleString("id-ID", { maximumFractionDigits: 0 })} rb`;
  return `Rp ${n.toLocaleString("id-ID")}`;
}
