import type { Metadata, Viewport } from "next";
import { Oswald, Inter } from "next/font/google";
import Link from "next/link";
import "@/styles/globals.css";

const display = Oswald({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Rift Picks",
    template: "%s — Rift Picks"
  },
  description: "Free community predictions for pro League of Legends esports. Pick winners before lock and climb the leaderboard.",
  applicationName: "Rift Picks",
  manifest: "/manifest.webmanifest",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "Rift Picks",
    title: "Rift Picks",
    description: "Predict pro LoL matches. Lock your call before kickoff. Climb the board.",
    url: siteUrl
  },
  twitter: {
    card: "summary",
    title: "Rift Picks",
    description: "Predict pro LoL matches. Climb the leaderboard."
  }
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  colorScheme: "dark"
};

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/profile", label: "Profile" }
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <div className="min-h-screen">
          <header className="sticky top-0 z-40 border-b border-line bg-ink">
            <div className="rule" />
            <div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between lg:px-6">
              <Link href="/" className="focus-ring flex items-center gap-3 rounded-sm">
                <span className="grid size-9 place-items-center rounded-sm bg-accent font-display text-lg font-bold text-ink">RP</span>
                <span>
                  <span className="block font-display text-xl font-bold uppercase tracking-wider">Rift Picks</span>
                  <span className="hidden text-xs uppercase tracking-widest text-muted sm:block">Free community predictions</span>
                </span>
              </Link>
              <nav className="flex w-full items-center justify-between gap-1 text-sm font-semibold uppercase tracking-wide sm:w-auto sm:justify-end">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="focus-ring border-b-2 border-transparent px-3 py-3 text-muted transition hover:border-accent hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
