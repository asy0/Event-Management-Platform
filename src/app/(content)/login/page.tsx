import Link from "next/link";
import { LoginForm } from "@/components/auth-forms";

export const metadata = { title: "Anmelden" };

export default function LoginPage() {
  return (
    <div className="relative mx-auto grid max-w-lg gap-8 rounded-xl border border-border bg-card px-5 py-8 sm:px-8 sm:py-10">
      <div className="grid gap-3">
        <p className="text-sm font-medium tracking-[0.18em] text-ketchup uppercase">
          Catch up
        </p>
        <h1 className="text-[2.35rem] leading-[0.92] font-semibold tracking-[-0.04em] sm:text-5xl">
          Für
          <span className="block text-ketchup">Veranstalter.</span>
        </h1>
        <p className="max-w-sm text-sm leading-6 text-muted-foreground sm:text-base">
          Teilnehmende brauchen kein Konto. Hier meldest du dich an, wenn du Termine anlegst und
          Listen siehst.
        </p>
      </div>

      <div className="grid gap-6 rounded-xl border border-border bg-background p-5 sm:p-7">
        <div className="grid gap-1.5">
          <h2 className="text-xl font-semibold tracking-tight">Anmeldung</h2>
          <p className="text-sm text-muted-foreground">
            E-Mail und Passwort deines Veranstalterkontos.
          </p>
        </div>
        <LoginForm />
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Zurück zum{" "}
        <Link href="/" className="font-medium text-ketchup-deep underline underline-offset-4">
          Programm
        </Link>
      </p>
    </div>
  );
}
