import type { Metadata } from "next";
import { Suspense } from "react";
import { Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import { AccountNav } from "@/components/account-nav";
import { KetchupMark } from "@/components/ketchup-splash";
import { FollowsNav } from "@/components/follows-nav";
import { FollowsSync } from "@/components/follows-sync";
import { LikesLink } from "@/components/likes-link";
import "./globals.css";

const grotesk = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CatchUp",
    template: "%s · CatchUp",
  },
  description:
    "CatchUp hält Veranstaltung, freie Plätze und Anmeldungen an einem Ort. Für Vereine, Hochschulen und kleine Teams.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${grotesk.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-hidden bg-background text-foreground">
        <FollowsSync />
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
        >
          Zum Inhalt
        </a>
        <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6 sm:py-5">
            <div className="flex min-w-0 items-center gap-3 sm:gap-8">
              <Link
                href="/"
                className="flex shrink-0 items-center gap-2 text-xl font-semibold tracking-tight sm:gap-3 sm:text-2xl"
              >
                <KetchupMark />
                <span>
                  Catch<span className="text-ketchup">Up</span>
                </span>
              </Link>
              <nav className="hidden items-center gap-5 sm:flex">
                <Link
                  href="/#programm"
                  className="text-base text-muted-foreground hover:text-foreground"
                >
                  Programm
                </Link>
                <Suspense
                  fallback={
                    <span className="text-base text-muted-foreground">
                      Merkliste
                    </span>
                  }
                >
                  <LikesLink />
                </Suspense>
                <Suspense fallback={null}>
                  <FollowsNav />
                </Suspense>
              </nav>
            </div>
            <Suspense fallback={<div className="h-10 w-28 rounded-lg bg-muted sm:w-40" />}>
              <AccountNav />
            </Suspense>
          </div>
          <nav className="flex gap-4 overflow-x-auto border-t border-border px-4 py-2.5 text-sm sm:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Link
              href="/#programm"
              className="shrink-0 text-muted-foreground hover:text-foreground"
            >
              Programm
            </Link>
            <Suspense fallback={<span className="text-muted-foreground">Merkliste</span>}>
              <LikesLink />
            </Suspense>
            <Suspense fallback={null}>
              <FollowsNav />
            </Suspense>
          </nav>
        </header>
        <main id="inhalt" className="w-full flex-1">
          {children}
        </main>
        <footer className="border-t border-border bg-stone">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-muted-foreground sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="grid gap-1">
                <p className="font-medium text-ink">CatchUp</p>
                <p>Veranstaltungen, Plätze, Anmeldungen in Wien.</p>
              </div>
              <nav className="flex flex-wrap gap-x-5 gap-y-2">
                <Link href="/kontakt" className="hover:text-ketchup-deep">
                  Kontakt
                </Link>
                <Link href="/impressum" className="hover:text-ketchup-deep">
                  Impressum
                </Link>
                <Link href="/datenschutz" className="hover:text-ketchup-deep">
                  Datenschutz
                </Link>
              </nav>
            </div>
            <div className="border-t border-border pt-5">
              <p>© 2026 CatchUp. Alle Rechte vorbehalten.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
