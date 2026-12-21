import { aman, ok } from "@/server/jawab";
import { hapusSesi } from "@/server/sesi";

export const POST = aman(async () => {
  await hapusSesi();
  return ok();
});
