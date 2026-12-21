/** Panggil API server TernaQin. Melempar Error berisi pesan yang siap ditampilkan. */
export async function api<T = Record<string, unknown>>(jalur: string, opsi: { metode?: string; isi?: unknown } = {}): Promise<T> {
  let r: Response;
  try {
    r = await fetch(jalur, {
      method: opsi.metode ?? (opsi.isi === undefined ? "GET" : "POST"),
      headers: opsi.isi === undefined ? undefined : { "Content-Type": "application/json" },
      body: opsi.isi === undefined ? undefined : JSON.stringify(opsi.isi),
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new GalatApi(0, "Tidak tersambung ke internet. Coba lagi.");
  }
  const data = (await r.json().catch(() => ({}))) as T & { pesan?: string };
  if (!r.ok) throw new GalatApi(r.status, data.pesan ?? "Terjadi kesalahan. Coba lagi.");
  return data;
}

export class GalatApi extends Error {
  constructor(public status: number, pesan: string) {
    super(pesan);
  }
}
