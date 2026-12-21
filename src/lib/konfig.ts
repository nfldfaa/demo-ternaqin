/**
 * Tempat penyimpanan data.
 * - "browser" (bawaan): semua akun dan data disimpan di IndexedDB perangkat ini.
 * - "server": akun dan data disimpan di server TernaQin (butuh Vercel Blob). Aktifkan dengan
 *   NEXT_PUBLIC_PENYIMPANAN=server di Environment Variables Vercel.
 */
export const PAKAI_SERVER = process.env.NEXT_PUBLIC_PENYIMPANAN === "server";
