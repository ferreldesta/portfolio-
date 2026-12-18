import type { Metadata } from "next";
import { ViewTransitions } from "next-view-transitions";
import { IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import { HashLinks } from "@/components/HashLinks";
import { Dust } from "@/components/motion/Dust";
import { MotionDirector } from "@/components/motion/MotionDirector";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemeProvider } from "@/components/ThemeProvider";
import { getProfile } from "@/lib/profile";
import "./globals.css";

// A compact, slightly narrow grotesque that reads well at both heading and body sizes,
// with Plex Mono reserved for data: dates, counts and room tallies.
const sans = Instrument_Sans({
  subsets: ["latin"],
  // The italic cut sets the emphasised half of the big headlines.
  style: ["normal", "italic"],
  variable: "--font-sans",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Ferrel Destatiananda Edwardo · Security Analyst",
  description:
    "Security analyst intern at Defenxor and Computer Science student at Universitas Brawijaya. Experience, TryHackMe writeups and projects.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const profile = getProfile();

  return (
    <ViewTransitions>
      <html lang="en" id="top" suppressHydrationWarning>
        <body className={`${sans.variable} ${mono.variable} font-body text-text-primary antialiased`}>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
            <a
              href="#content"
              className="sr-only z-50 rounded-lg bg-accent px-4 py-3 font-medium text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
            >
              Skip to content
            </a>
            <HashLinks />
            <MotionDirector />
            <Dust />
            {/* A hairline across the top of the window that fills as the page is read, and a fine grain over all. */}
            <span id="read-progress" aria-hidden className="read-progress" />
            <span aria-hidden className="grain" />
            <SiteHeader name={profile.name} />
            <main id="content" className="page min-h-[70svh]">
              {children}
            </main>
            <SiteFooter profile={profile} />
          </ThemeProvider>
        </body>
      </html>
    </ViewTransitions>
  );
}
