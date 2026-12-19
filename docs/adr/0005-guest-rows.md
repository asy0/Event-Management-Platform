# ADR 0005 – Gastzeile statt Teilnehmerkonto

- Status: Angenommen
- Datum: 2026-12-10

## Kontext

Teilnehmende sollen sich ohne Registrierung anmelden. Ein früher Entwurf hatte eine Tabelle `participants` mit global eindeutiger E-Mail und erklärte diese Eindeutigkeit als Schutz vor Doppelanmeldungen.

## Optionen

1. Eine Zeile in `registrations` mit Name und E-Mail, eindeutig pro `event_id`.
2. Ein globales Teilnehmerprofil, an dem Anmeldungen hängen.
3. Konten und Rollen für alle.

## Entscheidung

Option 1.

Die globale Eindeutigkeit beantwortet eine andere Frage: „Gibt es diese Adresse schon irgendwo?“ Die Geschäftsregel ist: „Gibt es diese Adresse schon bei diesem Termin?“ Ein Profil würde außerdem den Namen auf allen Terminen gleichzeitig ändern, sobald jemand ihn bei der nächsten Anmeldung anders schreibt. Wir speichern den Namen, den die Person für diesen Termin angegeben hat.

Option 3 widerspricht der Anforderung, dass Teilnehmende kein Konto brauchen. Sie würde Passwörter für Menschen erzeugen, die nur einen Workshop buchen.

## Begründung

Eine globale eindeutige E-Mail wurde als Doppelanmeldungs-Schutz vorgeschlagen. Sie verhindert nicht, dass dieselbe Adresse zweimal auf demselben Termin landet, sobald die Personen-Zeile schon existiert, und sie verhindert zu viel: dieselbe Person auf zwei Terminen. Der Unique-Schlüssel `(event_id, guest_email)` ist die Regel aus US-07.

## Konsequenzen

Dieselbe Adresse kann auf mehreren Terminen stehen. Ein Selbststorno ist damit nicht „die Zeile mit dieser E-Mail löschen“, weil jeder, der die Adresse kennt, das könnte. US-11 war deshalb nicht im MVP.

Später gibt die Oberfläche den Platz frei, wenn dieselbe E-Mail genannt wird. Die Zeile bleibt und wird `cancelled`. Das ist die gebaute Vereinfachung, kein Besitz-Nachweis. Ein Storno, der die Person wirklich ausweist, braucht weiterhin einen eigenen Nachweis.
