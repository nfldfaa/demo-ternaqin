"use client";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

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
  // Switch with an animation: a circle grows from the toggle button (View Transitions),
  // or colors fade smoothly in browsers without it. Skipped when the user prefers less motion.
  const ganti = (e?: { clientX?: number; clientY?: number; currentTarget?: EventTarget | null }) => {
    const baru: Tema = document.documentElement.classList.contains("dark") ? "terang" : "gelap";
    const root = document.documentElement;
    const kurangGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (kurangGerak) return setTema(baru);

    if (!doc.startViewTransition) {
      root.classList.add("tema-transisi");
      setTema(baru);
      window.setTimeout(() => root.classList.remove("tema-transisi"), 450);
      return;
    }

    let x = window.innerWidth / 2;
    let y = 0;
    const el = e?.currentTarget instanceof Element ? e.currentTarget : null;
    if (el) {
      const r = el.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    } else if (e?.clientX != null && e?.clientY != null) {
      x = e.clientX;
      y = e.clientY;
    }
    const jari = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const t = doc.startViewTransition(() => {
      flushSync(() => setTema(baru));
    });
    t.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${jari}px at ${x}px ${y}px)`] },
          { duration: 550, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
  };

  return { tema, setTema, ganti };
}
