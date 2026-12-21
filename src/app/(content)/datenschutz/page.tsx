import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Datenschutz" };

export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutz">
      <p>
        Kurzfassung für diese Demo. Für den Live-Betrieb braucht es eine vollständige Erklärung
        mit echten Verantwortlichen und Verarbeitungen.
      </p>
      <h2>Verantwortlich</h2>
      <p>
        CatchUp Demo OG, Musterstraße 12/4, 1070 Wien ·{" "}
        <a href="mailto:hallo@catchup.example">hallo@catchup.example</a>
      </p>
      <h2>Was wir verarbeiten</h2>
      <p>
        <strong>Veranstalterkonten:</strong> Name, E-Mail, Passwort-Hash, optionales Profil.
        <br />
        <strong>Anmeldungen:</strong> Name und E-Mail der Gäste sowie optionale Antworten und
        Notizen — nur für den jeweiligen Termin.
        <br />
        <strong>Lokal im Browser:</strong> Merkliste und Folgen (ohne Login). Mit Login werden
        Folgen zusätzlich am Konto gespeichert.
        <br />
        <strong>Cookies:</strong> catchup_session hält die Anmeldung sieben Tage. catchup_csrf
        schützt schreibende Aufrufe. Beide gelten nur für diese Seite.
        <br />
        <strong>Registrierung:</strong> Erfolgreiche neue Konten werden eine Stunde lang pro
        Anschluss gezählt, damit dieselbe Stelle nicht beliebig viele Konten anlegt.
      </p>
      <h2>Zwecke</h2>
      <p>
        Betrieb der Plattform, Anmeldung zu Terminen, Verwaltung durch Veranstalterinnen und
        Veranstalter. Keine Zahlung über CatchUp.
      </p>
      <h2>Speicherdauer</h2>
      <p>
        Kontodaten bis zur Löschung des Kontos bzw. solange sie für den Betrieb nötig sind.
        Anmeldungen bleiben beim Termin zur Nachvollziehbarkeit.
      </p>
      <h2>Rechte</h2>
      <p>
        Du kannst Auskunft, Berichtigung, Löschung oder Einschränkung verlangen und dich bei der
        österreichischen Datenschutzbehörde beschweren.
      </p>
    </LegalPage>
  );
}
