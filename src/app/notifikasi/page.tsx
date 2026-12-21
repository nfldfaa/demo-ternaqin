"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { useMe } from "@/components/shell";
import { Button, Empty, Header } from "@/components/ui";
import { cx, relatif } from "@/lib/util";

export default function Notifikasi() {
  const st = useStore();
  const { me } = useMe();
  if (!me) return null;
  const list = st.notif.filter((n) => n.untuk === me.id || n.untuk === me.usahaId || (me.lapis === "tim" && n.untuk === "tim")).sort((a, b) => b.waktu - a.waktu);
  const belum = list.filter((n) => !n.dibaca).map((n) => n.id);
  return (
    <div>
      <Header title="Notifikasi" sub={`${belum.length} belum dibaca`} right={belum.length > 0 && <Button size="sm" variant="ghost" onClick={() => st.bacaNotif(belum)}>Tandai dibaca</Button>} />
      {list.length === 0 ? <Empty>Belum ada notifikasi.</Empty> : (
        <div className="overflow-hidden rounded-2xl border border-line bg-panel divide-y divide-line">
          {list.map((n) => {
            const isi = (
              <div className={cx("flex gap-3 px-4 py-3", !n.dibaca && "bg-emerald-50/60")}>
                <span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.dibaca ? "bg-transparent" : "bg-emerald-600")} />
                <div className="flex-1"><div className="text-sm">{n.teks}</div><div className="text-[11px] text-stone-500 mt-0.5">{relatif(n.waktu)}</div></div>
              </div>
            );
            return n.link ? <Link key={n.id} href={n.link} onClick={() => st.bacaNotif([n.id])} className="block hover:bg-stone-50">{isi}</Link> : <div key={n.id} onClick={() => st.bacaNotif([n.id])}>{isi}</div>;
          })}
        </div>
      )}
    </div>
  );
}
