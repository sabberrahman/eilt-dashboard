import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist, Geist_Mono, Hedvig_Letters_Serif, JetBrains_Mono, Literata, Source_Serif_4 } from "next/font/google";
import { AppShell } from "@/components/shell/AppShell";
import { handFont } from "@/components/ui/fonts";
import { PREFS_SCRIPT } from "@/components/shell/prefs";
import "./globals.css";

const inter = localFont({
  src: "../fonts/InterVariable.woff2",
  weight: "100 900",
  variable: "--font-inter-family",
  display: "swap",
});

const hedvig = Hedvig_Letters_Serif({ subsets: ["latin"], weight: "400", variable: "--font-hedvig-family", display: "swap" });

// Theme fonts (Themes → Font). Not preloaded: only fetched when picked.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist-family", display: "swap", preload: false });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono-family", display: "swap", preload: false });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono-family", display: "swap", preload: false });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif-family", display: "swap", preload: false });
const literata = Literata({ subsets: ["latin"], variable: "--font-literata-family", display: "swap", preload: false });

// Neutral placeholder tab icon (a dark tile with a white eight-petal mark), inline so /favicon.ico is never asked for.
const ICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#09090b"/>${Array.from(
      { length: 8 },
      (_, i) => `<ellipse cx="16" cy="9.5" rx="2.4" ry="4.6" fill="#fff" fill-opacity="${(0.55 + (i % 2) * 0.45).toFixed(2)}" transform="rotate(${i * 45} 16 16)"/>`,
    ).join("")}</svg>`,
  );

export const metadata: Metadata = { title: "Ask Rune · Poneglyph", icons: { icon: ICON } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = [inter, hedvig, geist, geistMono, jetbrains, sourceSerif, literata, handFont].map((f) => f.variable).join(" ");
  return (
    <html lang="en" className={fonts} data-layout="modern" data-accent="neutral" data-density="comfortable" data-font="inter" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
      </head>
      <body className="h-full w-full overflow-hidden bg-appBg font-inter text-body text-textPrimary">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
