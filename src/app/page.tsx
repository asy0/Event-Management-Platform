import { Suspense } from "react";
import Link from "next/link";
import { Catalog } from "@/components/catalog";
import { HeroMedia } from "@/components/hero-media";
import { PageShell } from "@/components/page-shell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; price?: string; organizer?: string }>;
}) {
  return (
    <div className="grid gap-0">
      <section className="hero-full relative isolate overflow-hidden">
        <div className="hero-media-back absolute inset-0">
          <HeroMedia />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-[linear-gradient(115deg,oklch(0.14_0.02_250_/_0.9)_0%,oklch(0.18_0.02_250_/_0.72)_36%,oklch(0.22_0.02_250_/_0.38)_62%,oklch(0.28_0.02_250_/_0.12)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-[min(72%,42rem)] bg-[radial-gradient(ellipse_at_20%_70%,oklch(0.12_0.02_250_/_0.5)_0%,transparent_70%)]"
        />
        <div className="relative z-[2] mx-auto grid min-h-[min(72vh,36rem)] w-full max-w-7xl content-end gap-5 px-4 pb-12 pt-16 sm:min-h-[min(78vh,42rem)] sm:content-center sm:gap-7 sm:px-8 sm:py-20 lg:max-w-3xl lg:mr-auto lg:ml-6 xl:ml-10">
          <h1 className="hero-copy text-[2.6rem] leading-[0.9] font-semibold tracking-[-0.05em] text-white sm:text-7xl lg:text-[5.2rem]">
            Catch
            <span className="text-ketchup">Up.</span>
            <span className="mt-2 block max-w-[14ch] text-[1.35rem] leading-[1.1] font-semibold tracking-[-0.03em] text-white sm:mt-3 sm:text-4xl lg:text-[2.6rem]">
              Bevor der Platz weg ist.
            </span>
          </h1>
          <p className="hero-copy hero-copy-delay-2 max-w-md text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
            Finden. Merken. Einschreiben.
          </p>
          <div className="hero-copy hero-copy-delay-3 flex flex-wrap gap-3 pt-1">
            <a
              href="#programm"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 rounded-full bg-white px-5 text-base text-ink hover:bg-stone sm:h-12 sm:px-6",
              )}
            >
              Programm ansehen
            </a>
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-full border-white/55 bg-transparent px-5 text-base text-white hover:border-white hover:bg-white hover:text-ink sm:h-12 sm:px-6",
              )}
            >
              Termin anlegen
            </Link>
          </div>
        </div>
      </section>

      <PageShell className="grid gap-8 sm:gap-10">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium tracking-wide text-ketchup-deep">
              Veranstaltungen in
            </p>
            <h2 className="text-4xl font-bold tracking-[-0.04em] text-ink sm:text-6xl">
              Wien
            </h2>
          </div>
        </section>

        <section id="programm" className="grid gap-4">
          <Suspense fallback={<CatalogSkeleton />}>
            <Catalog searchParams={searchParams} />
          </Suspense>
        </section>
      </PageShell>
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      <div className="h-80 rounded-2xl bg-muted" />
      <div className="h-80 rounded-2xl bg-muted" />
      <div className="hidden h-80 rounded-2xl bg-muted xl:block" />
    </div>
  );
}
