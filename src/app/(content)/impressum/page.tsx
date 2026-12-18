import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Impressum" };

export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum">
      <p>
        Musterangaben für diese Demo von CatchUp. Vor einem echten Betrieb bitte durch
        gültige Unternehmensdaten ersetzen.
      </p>
      <h2>Medieninhaberin</h2>
      <p>
        CatchUp Demo OG
        <br />
        Musterstraße 12/4
        <br />
        1070 Wien
        <br />
        Österreich
      </p>
      <h2>Kontakt</h2>
      <p>
        E-Mail:{" "}
        <a href="mailto:hallo@catchup.example">hallo@catchup.example</a>
        <br />
        Telefon: +43 1 234 567
      </p>
      <h2>Unternehmensgegenstand</h2>
      <p>Bereitstellung einer Online-Plattform für Veranstaltungen und Anmeldungen.</p>
      <h2>UID-Nummer</h2>
      <p>ATU00000000 (Platzhalter)</p>
      <h2>Mitgliedschaft</h2>
      <p>Wirtschaftskammer Wien (Platzhalter)</p>
      <h2>Haftung</h2>
      <p>
        Trotz sorgfältiger Kontrolle übernehmen wir keine Haftung für externe Links. Für den
        Inhalt verlinkter Seiten sind ausschließlich deren Betreiber verantwortlich.
      </p>
    </LegalPage>
  );
}
