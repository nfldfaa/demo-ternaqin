import { NextResponse } from "next/server";
import { PenyimpananBelumSiap } from "./basis";
import { cekAsal } from "./sesi";

export class Galat extends Error {
  constructor(public status: number, pesan: string) {
    super(pesan);
  }
}

export const ok = (data: unknown = { ok: true }) =>
  NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });

/** Bungkus handler: periksa asal permintaan tulis dan ubah galat jadi pesan yang rapi. */
export function aman<A extends unknown[]>(fn: (req: Request, ...a: A) => Promise<Response>, tulis = true) {
  return async (req: Request, ...a: A) => {
    try {
      if (tulis && !(await cekAsal())) throw new Galat(403, "Permintaan ditolak");
      return await fn(req, ...a);
    } catch (e) {
      if (e instanceof Galat) return NextResponse.json({ pesan: e.message }, { status: e.status });
      if (e instanceof PenyimpananBelumSiap)
        return NextResponse.json({ pesan: "Server TernaQin belum tersambung ke penyimpanan data. Hubungi admin." }, { status: 503 });
      console.error(e);
      return NextResponse.json({ pesan: "Terjadi kesalahan di server. Coba lagi sebentar." }, { status: 500 });
    }
  };
}

export async function badan(req: Request): Promise<Record<string, unknown>> {
  try {
    const b = await req.json();
    return b && typeof b === "object" ? b : {};
  } catch {
    throw new Galat(400, "Data tidak terbaca");
  }
}
