import type { Metadata } from "next";
import { Bricolage_Grotesque, Doto } from "next/font/google";

import { AppShell } from "@/components/shell/AppShell";
import "./globals.css";

// One playful family for the whole app. Its width and optical-size
// axes let headlines go narrow and heavy while lists stay readable.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
});

// Dot-matrix face, used only on the changer's little LCD.
const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  axes: ["ROND"],
});

export const metadata: Metadata = {
  title: "Music Player",
  description: "Your local music library",
};

// Runs before first paint so the saved theme never flashes the wrong
// one. Mirrors resolveTheme() in lib/stores/settings.ts.
const themeScript = `(() => {
  let theme = 'system';
  try { theme = localStorage.getItem('theme') || 'system'; } catch {}
  if (theme === 'system') {
    theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  document.documentElement.dataset.theme = theme;
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${bricolage.variable} ${doto.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
