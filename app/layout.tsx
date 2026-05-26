import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/shared/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "World Cup 2026 Bracket Challenge",
  description: "Predict the FIFA World Cup 2026. Compete with friends and coworkers. 48 teams, 12 groups, full knockout bracket with live scoring.",
  keywords: ["FIFA", "World Cup 2026", "bracket challenge", "predictions", "soccer"],
  openGraph: {
    title: "World Cup 2026 Bracket Challenge",
    description: "Make your predictions. Dominate the leaderboard. ⚽🏆",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0f1e",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans min-h-screen`}>
        <Navbar />
        <main>{children}</main>
        <footer className="border-t border-white/5 py-8 mt-16">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            <p className="mb-1">
              <span className="gradient-text font-semibold">World Cup 2026 Bracket Challenge</span>
              {" — "}FIFA World Cup™ is a trademark of FIFA. This is an unofficial fan prediction app.
            </p>
            <p className="text-xs opacity-60">June 11 – July 19, 2026 · USA · Canada · Mexico</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
