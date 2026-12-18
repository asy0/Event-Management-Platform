import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export default function NotFound() {
  return (
    <div className="mx-auto grid max-w-lg gap-4 px-4 py-8">
      <h1 className="font-heading text-4xl tracking-tight">Diese Seite gibt es nicht.</h1>
      <p className="text-sm leading-6 text-muted-foreground">
        Die Veranstaltung ist abgesagt, vorbei oder der Link stimmt nicht.
      </p>
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "h-11 w-fit px-5")}>
        Zum Programm
      </Link>
    </div>
  );
}
