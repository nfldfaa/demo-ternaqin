"use client";
import { useEffect, useState } from "react";

export type Tema = "terang" | "gelap";
const KUNCI = "ternaqin-tema";

// Runs before React hydrates (see layout.tsx) so the page never flashes the wrong theme.
export const SKRIP_TEMA = `(function(){try{var t=localStorage.getItem("${KUNCI}");var d=t?t==="gelap":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export function useTema() {
  const [tema, setTemaState] = useState<Tema>("terang");
  useEffect(() => {
    const sync = () => setTemaState(document.documentElement.classList.contains("dark") ? "gelap" : "terang");
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  const setTema = (t: Tema) => {
    document.documentElement.classList.toggle("dark", t === "gelap");
    try { localStorage.setItem(KUNCI, t); } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "gelap" ? "#0c0e0c" : "#f6f7f6");
  };
  return { tema, setTema, ganti: () => setTema(tema === "gelap" ? "terang" : "gelap") };
}
