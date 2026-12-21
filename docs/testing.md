# Testen – CatchUp

Stand: 21.12.2026.

## 1. Strategie

Getestet wird gegen die Akzeptanzkriterien aus [requirements.md](requirements.md), nicht gegen die Zeilen, die zufällig schon da sind.

| Ebene | Was | Wo |
|---|---|---|
| Unit | Zeitregeln, Passwort, E-Mail, Buchungsentscheidung, Sitzplätze, Like-Muster, Umrechnung Europe/Vienna, Avatare | `tests/domain.test.ts` |
| Unit | Merkliste (Like, Gruppen, Monatsfilter, Tagesfilter in Europe/Vienna) | `tests/likes.test.ts` |
| Unit | Folgen (Toggle, neue Termine, Merge Browser/Konto) | `tests/follows.test.ts` |
| Integration, ein Ablauf | Konto, Veranstaltung, öffentliche Liste ohne E-Mails, Anmeldung, Dublette, Liste nur mit Session, Logout, erneuter Login | `tests/mvp-flow.test.ts` |
| Integration, Grenzen | Falsches und unbekanntes Passwort mit demselben Text, Cross-Site, anonymer Schreibzugriff, genau voll, fremde Liste, zu kleine Platzzahl, Absage, wörtliche Suche nach `%` und `_`, Warteliste rückt nach | `tests/rules.test.ts` |
| Integration, Konto | Health, Profil, Folgen, Notiz, Login-Sperre, Kontolöschung, CSRF-Ausgabe, Registrierungsgrenze | `tests/account-routes.test.ts`, `tests/login-lock.test.ts`, `tests/account-delete.test.ts`, `tests/organizer-profile.test.ts`, `tests/csrf-route.test.ts`, `tests/registration-limit.test.ts` |
| Oberfläche | Platzbalken, Suche, Gastanmeldung, Warteliste, Login-Fehler, Kontolöschung, CSRF-Header | `tests/ui/*.test.tsx` |
| Datenbank am Service vorbei | Insert über die Platzzahl, Update unter die Liste | zweiter Test in `tests/mvp-flow.test.ts` |
| End-to-End, Browser | Arbeitsbereich ohne Session, gleicher Login-Fehler, Konto, Termin, Suche, Gastanmeldung, Dublette, volle Plätze, Warteliste, Verlassen, Freigeben, Liste, Kontrast, 360 Pixel, Kontolöschung | `e2e/access.spec.ts`, `e2e/booking.spec.ts`, `e2e/quality.spec.ts` |

Die Oberfläche ist nicht Teil der Coverage-Zahl. Eigene Vitest-Tests prüfen Platzbalken, Suche, Gastformular, Login-Fehler und Kontolöschung. Playwright prüft den Ablauf im Browser: Arbeitsbereich ohne Session, Login-Fehler, Termin anlegen, Suche, Anmeldung, Dublette, Warteliste und die Liste des Veranstalters. Dazu kommen schwere Barrierefreiheitsfehler auf Programm, Anmeldung und Registrierung, kein seitliches Scrollen bei 360 Pixel Breite und die Kontolöschung. Merkliste-Filter und Folgen wurden zusätzlich von Hand im Browser angesehen.

Einmalig für die Browser-Tests: `npx playwright install chromium`. Danach `npm run test:e2e`. Der Lauf startet die App selbst auf Port 3851, mit `CATCHUP_DB=memory` und ohne `DATABASE_URL`, damit er nicht die Online-Datenbank trifft.

**NFR-01 (Bedienbarkeit):** Im Browser ist das Anmeldeformular auf der Detailseite einer buchbaren Veranstaltung ohne weiteren Navigationsschritt erreichbar; Pflichtfelder haben Beschriftungen.

**NFR-02 (Antwortzeit):** `GET /api/v1/events` und `GET /api/v1/events/:id` antworten lokal unter zwei Sekunden (Obergrenze für die Demo).

Werkzeug für Unit und Integration ist Vitest 3. Die Testdatenbank ist PGlite im Speicher (`CATCHUP_DB=memory`). Jeder Test leert die Tabellen. Nichts davon braucht einen bestimmten Rechner oder eine laufende PostgreSQL-Installation. `npm test` reicht. Die Browser-Tests nutzen Playwright und Chromium.

## 2. Rückverfolgbarkeit

Jeder Must-Fall hat mindestens einen Test, der den Zustand prüft und nicht nur den Aufruf.

| Story | Test |
|---|---|
| US-01 Programm, voll bleibt sichtbar | `fills the last seat, then rejects the next guest without adding a row` prüft `bookable: false` und `seatsRemaining: 0` am Detail. `downloads the participant list as csv and the public event as a calendar file` prüft die ICS-Datei und `404` nach der Absage |
| US-02 Konto, Login, Logout | `lets an organizer publish a workshop and see the guest afterwards`; `uses the same login error for an unknown address and a wrong password` |
| US-03 Anlegen | derselbe Ablauf-Test, öffentliche Liste ohne E-Mail |
| US-04 Bearbeiten, fremd ist 404 | `hides another organizer's list and refuses their edit` |
| US-05 Absage | `stops bookings after a cancellation and drops the event from the catalog` |
| US-06 Anmeldung | Ablauf-Test, `seatsRemaining` nach der ersten Anmeldung |
| US-07 eine E-Mail | Ablauf-Test, zweite Adresse in anderer Schreibweise, Zählung bleibt 1 |
| US-08 Platzzahl | `fills the last seat…` und `stops a raw insert past capacity and a capacity cut below the list` |
| US-09 Liste nur Eigentümer | `hides another organizer's list…`, 404, Titel unverändert. Dieselbe Datei prüft CSV: Eigentümer `200` mit der E-Mail, anonym `401`, fremd `404`, nach der Absage bleibt die Datei |
| US-10 Suche | `treats percent and underscore as literal search text` |
| NFR-03 Passwort nicht in der Antwort | Ablauf-Test, Körper enthält weder `password_hash` noch `$2` |
| NFR-04 Regeln ohne Datenbank | `tests/domain.test.ts` |

| Warteliste | `moves the first waitlist person up when a seat is freed`: Eintrag vor dem vollen Termin ist 409, danach Position 1, Liste ohne Session 401, nach dem Freigeben ist die wartende Person `confirmed` und kein Platz frei. Danach trägt sich eine weitere Person ein und verlässt die Warteliste wieder. Der Browser-Test geht denselben Weg über die Formulare. |

US-12 hat keine Tests. Mailversand ist nicht gebaut. Das Freigeben mit der E-Mail steckt im Wartelisten-Test und im Browser-Test.

## 3. Was die Tests absichtlich nicht nur „ausführen“

- Eine volle Veranstaltung: Status 409, Code `EVENT_FULL`, die Zeilenzahl bleibt auf der Platzzahl, `seatsRemaining` der erfolgreichen letzten Anmeldung ist 0.
- Dublette: auch bei anderer Großschreibung, und die Zählung bleibt 1.
- Fremdes Bearbeiten: 404, der Titel bleibt der gesetzte.
- Suche: `q=%` findet „100% Laut“ und nicht alle Titel. `q=___` findet nichts.
- Passwort: die Antwort enthält weder `password_hash` noch `$2`.
- Warteliste: nach dem Freigeben bleibt `seatsRemaining` 0, die erste Person ist `confirmed`, die freigegebene Anmeldung ist `cancelled`.
- Tagesfilter: ein Termin kurz vor Mitternacht UTC kann in Wien schon der nächste Kalendertag sein.

Ein Test, der nur prüft, dass der Handler keinen 500 wirft, steht nicht im Repository. So ein Test hatte die volle Veranstaltung ursprünglich als Erfolg durchgehen lassen können.

## 4. Metrik

`npm run test:coverage` am 21.12.2026, **75 Tests**, alle grün. Davon sind 13 Oberflächentests. Gemessen sind `src/domain`, `src/services`, `src/lib/http.ts`, `src/lib/session.ts`, `src/lib/password.ts`, `src/lib/db.ts` und `src/app/api`. Der Lauf verlangt mindestens 80 % Anweisungen, 80 % Zeilen, 90 % Funktionen und 70 % Zweige. Die sieben Browser-Tests laufen getrennt mit `npm run test:e2e` und ändern diese Zahl nicht.

| | Anweisungen | Zweige | Funktionen | Zeilen |
|---|---:|---:|---:|---:|
| Gesamt dieser Menge | 88,38 % | 76,67 % | 97,81 % | 88,38 % |
| Buchungsregeln `registration.ts` | 100 % | 100 % | 100 % | 100 % |
| Auth-Routen Login, Logout, Register | 100 % | 100 % | 100 % | 100 % |
| Domain-Likes `likes.ts` | 100 % | 77,77 % | 100 % | 100 % |
| Warteliste `GET/POST .../waitlist` | 100 % | 100 % | 100 % | 100 % |
| Warteliste verlassen `POST .../waitlist/leave` | 100 % | 100 % | 100 % | 100 % |
| Health, Profil, Folgen | 100 % | 100 % | 100 % | 100 % |
| Veranstalterprofil `organizer-service.ts` | 97,18 % | 85,36 % | 100 % | 97,18 % |

Die Zahl ist nicht die Qualität. Die Zweige liegen bei 76,67 %, deshalb bleibt die Grenze dort bei 70 %. Die Must-Regeln (Anmeldung, Kapazität, Auth, Eigentümer-Liste), das Nachrücken der Warteliste, die Login-Sperre, die Kontolöschung, das CSRF-Token und die Registrierungsgrenze sind abgedeckt. Die Domain-Regeln für Folgen und Merkliste sind unit-getestet. Die Prozentzahl bezieht sich nur auf diese gemessene Menge, nicht auf die Seiten und Formulare.

Der Trigger-Test sieht die Meldung `EVENT_FULL` direkt. GitHub Actions führt Lint, den API-Vertrag, diesen Coverage-Lauf, den Build und die Browser-Tests bei jedem Push auf `main` aus.

Niedrige Coverage an der Oberfläche wäre leicht zu erhöhen und würde nichts über die Platzregel sagen. Deshalb ist die Oberfläche nicht in der Zahl.

## 5. Fehler, die beim Testen aufgefallen sind

| Beobachtung | Ursache | Änderung |
|---|---|---|
| Ein Test erwartete nach einem abgelehnten Bearbeiten den Titel „Keramik am Abend“ | Der Test hatte den Titel selbst auf „Geschlossen“ gesetzt und dann den Standardwert geprüft | Assertion korrigiert, Code nicht |
| Nach der Anmeldung standen zwei verschiedene Platzzahlen in derselben Karte | Die Bestätigung kam aus der Antwort, der Balken noch aus dem vorherigen Rendern | Die Karte setzt die Zahl aus der Antwort |
| „Please lengthen this text…“ an einem deutschen Formular | Der Browsertext hängt an der Sprache des Browsers | `setCustomValidity` mit deutschen Sätzen |
| `taken > capacity` im ersten Trigger-Entwurf | Die neue Zeile ist im `before insert` noch nicht gezählt | Bedingung `>=`, abgesichert durch den SQL-Test |

## 6. Review

Der systematische Review, inklusive eines verworfenen AI-Fundes, steht in [review.md](review.md).
