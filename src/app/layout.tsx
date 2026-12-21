import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Shell } from "@/components/shell";
import { SKRIP_TEMA } from "@/lib/tema";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "TernaQin Prototype · Ternak tercatat dari kandang sampai meja",
  description: "Prototype TernaQin: catatan ternak, jual beli ternak, Rumah Potong, label induk, dan halaman QR untuk pembeli.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e9eae9" },
    { media: "(prefers-color-scheme: dark)", color: "#090909" },
  ],
  width: "device-width",
  initialScale: 1,
};

const Memuat = <div className="min-h-dvh grid place-items-center text-stone-400 text-sm">Memuat TernaQin…</div>;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${jakarta.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKRIP_TEMA }} />
      </head>
      <body className="font-sans">
        <Suspense fallback={Memuat}>
          <Shell>{children}</Shell>
        </Suspense>
      </body>
    </html>
  );
}
