# Implementierung – CatchUp

Stand: 19.12.2026.

## 1. Was läuft

Die Must-Stories US-01 bis US-09 und die Suche US-10. Zusätzlich: Merkliste im Browser mit Tagesfilter für angemeldete Personen, Folgen mit Login, Veranstalterprofil mit Bio/Website/Avatar, Warteliste und Platz freigeben. Start mit `npm run dev`. Der Ablauf steht im [README](../README.md).

## 2. Schichten

Routen in `src/app/api/v1` lesen JSON, setzen das Cookie und rufen Services. Services öffnen Transaktionen und rufen `src/domain` auf. SQL steht in den Services und in `migrations/`, nicht in den Routen.

Abweichung von einem kurz erwogenen Express-Entwurf: dort lagen SQL, Validierung und HTTP in denselben Dateien, und die Anmeldung fehlte, obwohl sie der MVP-Ablauf ist. Die jetzige Trennung ist die in [architecture.md](architecture.md) beschriebene.

## 3. Anmeldung

`registerGuest` sperrt die Event-Zeile, ruft `decideRegistration` und fügt dann ein. Der Trigger prüft dieselbe Grenze noch einmal. Eine abgesagte Veranstaltung und eine zu niedrige Platzzahl lehnt `catchup_guard_event_update` ab.

Ist der Termin voll, nimmt `joinWaitlist` die Person auf. Die Warteliste geht nur, wenn kein Platz mehr frei ist. Wird ein Platz frei, weil der Gast oder die veranstaltende Person ihn freigibt, oder weil die Platzzahl steigt, ruft der Service `promoteWaitlist` in derselben Transaktion. Die erste Person mit Status `waiting` wird `confirmed`, ihr Wartelisteneintrag `promoted`. Solange jemand wartet, darf eine neue Direktanmeldung den freien Platz nicht überspringen. Ausnahme: die E-Mail steht selbst auf der Warteliste.

Passwörter hasht bcrypt. Die Session-ID ist Zufall, die Zeile liegt in `sessions`. Ein Login ersetzt ältere Sessions desselben Kontos. Fünf Fehlversuche sperren die Adresse für 15 Minuten, auch wenn es zu der Adresse kein Konto gibt. Schreibende Aufrufe prüfen das CSRF-Token. Die Registrierung zählt neue Konten pro Anschluss. Das Konto lässt sich unter Profil mit dem Passwort löschen. Dabei verschwinden die eigenen Termine und deren Anmeldungen.

## 4. Oberfläche

Deutsch, Zeiten Europe/Vienna. Das Programm ist eine Liste mit Datum. Volle Termine bleiben sichtbar. Statt der Anmeldung bietet das Formular die Warteliste. Nach einer Anmeldung aktualisiert die Karte die freie Platzzahl aus der Antwort, damit nicht die alte Zahl neben der Bestätigung stehen bleibt. Der Platzbalken ist grün, wenn noch genug Plätze frei sind, gelb bei höchstens 15 Prozent Rest und rot, wenn der Termin voll ist.

Die Merkliste speichert Likes in `localStorage`. Angemeldete Personen können filtern (Monat, Tag, Kategorie, freie Plätze) und offene Termine als ICS holen. Der Tag wird in Europe/Vienna gebildet. „Folgen“ erscheint in der Navigation nur mit Session; ohne Login führt der Follow-Button zur Anmeldeseite. `/folgt` leitet Gäste um.

Profil und Avatar bearbeitet man unter Dashboard → Profil (`GET/PATCH /api/v1/me`). Dort steht auch die Kontolöschung, erst nach Passwort und einer zweiten Bestätigung.

Die Beispielkonten entstehen nur in der Entwicklung und nur, wenn noch kein Veranstalter existiert.

## 5. Konfiguration

| Variable | Bedeutung |
|---|---|
| `DATABASE_URL` | PostgreSQL. Leer: PGlite. |
| `DATABASE_URL_UNPOOLED` | Direkte Verbindung für die Migration, falls der Pooler keine Session-Sperren hält. |
| `PORT` | Port von `npm start`. Die Entwicklung nutzt 3847. |
| `CATCHUP_DB=memory` | Testlauf und Browser-Tests, eigene Datenbank im Speicher. |

Keine Zugangsdaten im Quelltext. Die öffentlichen Beispieltermine stehen in der Migration. Der Hash der zugehörigen Veranstalterzeilen passt zu keinem bekannten Passwort. Ein Seed, der Konten anlegen könnte, läuft nur bei `NODE_ENV=development` und nur, wenn noch kein Veranstalter existiert.

## 6. Bekannte Grenze

Die HTML-Seite eines unbekannten Termins zeigt den Text „Diese Seite gibt es nicht“. Durch das Streaming der Seite kann der HTTP-Status dabei 200 sein. `GET /api/v1/events/:id` antwortet für dieselben Fälle mit 404. Die Seite zeigt keine Daten des Termins.

HTTP-Routen für Profil und Folgen (`/me`, `/me/follows`) sind umgesetzt; automatisierte Coverage dort ist noch niedrig — die Domain-Regeln sind in `tests/follows.test.ts` und `tests/domain.test.ts` (Avatare) abgedeckt. Siehe [testing.md](testing.md).
