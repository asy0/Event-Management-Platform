import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Kontakt" };

export default function KontaktPage() {
  return (
    <LegalPage title="Kontakt">
      <p>
        Fragen zu CatchUp, einem Termin oder deinem Veranstalterkonto? Schreib uns — wir melden
        uns so rasch wie möglich.
      </p>
      <h2>E-Mail</h2>
      <p>
        <a href="mailto:hallo@catchup.example">hallo@catchup.example</a>
      </p>
      <h2>Telefon</h2>
      <p>+43 1 234 567 (Mo–Fr, 10–16 Uhr)</p>
      <h2>Adresse</h2>
      <p>
        CatchUp Demo OG
        <br />
        Musterstraße 12/4
        <br />
        1070 Wien
      </p>
      <p>
        Rechtliches findest du im <Link href="/impressum">Impressum</Link> und in der{" "}
        <Link href="/datenschutz">Datenschutzerklärung</Link>.
      </p>
    </LegalPage>
  );
}
