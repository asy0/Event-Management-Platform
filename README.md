# CatchUp

CatchUp ist eine Webanwendung für Vereine, Hochschulen und kleine Teams. Veranstalter legen Termine an, Teilnehmende melden sich mit Name und E-Mail an. Die Plattform verhindert Doppelanmeldungen und Überbuchungen.

Live: **https://catchup-kappa.vercel.app**

## Problem

Kleine Veranstaltungen laufen oft über Tabelle, Mail und Kalender getrennt. Dadurch sieht niemand zuverlässig die freien Plätze, dieselbe E-Mail landet zweimal auf der Liste, und nur wer die Datei hat, kommt an die Anmeldungen.

CatchUp hält Veranstaltung, Plätze und Angemeldete an einem Ort. Es ist kein Ticketshop und kein Marketingwerkzeug.

## Zielgruppe

- Vereine und gemeinnützige Organisationen  
- Hochschulen und Fachschaften  
- Kleine Teams mit Workshops, Seminaren oder Treffen  

Teilnehmende brauchen kein Konto. Veranstalter haben eines, damit nur sie ihre Listen und Termine verwalten.

## Ziel

Ein anderer Entwickler soll diesen Ablauf ohne Rückfrage vorführen können:

1. Veranstalter meldet sich an und legt eine Veranstaltung an.  
2. Eine Person sieht sie im Programm und meldet sich an.  
3. Der Veranstalter sieht Name und E-Mail in seiner Liste.  
4. Eine zweite Anmeldung mit derselben Adresse wird abgelehnt.  
5. Ist die Veranstaltung voll, kommt niemand mehr dazu. Wer will, trägt sich auf die Warteliste ein. Wird ein Platz frei, rückt die erste wartende Person nach.

## Abgrenzung

**Im MVP:** Konto und Login, Veranstaltungen anlegen/bearbeiten/absagen, öffentliches Programm mit Suche, Gastanmeldung, Kapazität, Teilnehmerliste (CSV), Merkliste im Browser.

**Danach dazugekommen:** Warteliste bei vollem Termin, Platz freigeben, Tagesfilter in der Merkliste für angemeldete Personen, Login-Sperre nach fünf Fehlversuchen, Kontolöschung mit Passwort, CSRF-Token und eine Grenze für neue Konten. Das Freigeben prüft nur die E-Mail, keinen zweiten Nachweis.

**Nicht enthalten:** Zahlung, Tickets, QR/Check-in, E-Mail-Versand, Teilnehmerkonten. Details in [docs/mvp.md](docs/mvp.md).

## Lokal starten

Node.js 22.

```bash
npm install
npm run dev
```

Öffnen unter `http://127.0.0.1:3847`. Ohne `DATABASE_URL` nutzt die App PGlite (Ordner `.pglite`). Beispieltermine kommen aus den Migrationen. Eigenes Konto: „Veranstalter werden“.

Mit Neon oder anderem Postgres:

```bash
DATABASE_URL='postgres://…' npm run migrate
```

## Tests und Build

```bash
npm test
npm run test:coverage
npm run test:e2e
npm run lint
npm run build
```

`npm test` prüft Regeln, die API und die Oberfläche. `npm run test:coverage` misst dabei nur Domain, Services, ausgewählte Hilfsdateien und die API, nicht die Seiten. Der Lauf bricht ab, wenn die Anweisungen unter 80 % fallen. Zuletzt lagen sie bei 88,38 %. Die Browser-Tests brauchen einmal `npx playwright install chromium`. Sie starten die App selbst und nutzen eine Datenbank im Speicher. Auf `main` läuft dieselbe Prüfung in GitHub Actions, dazu Lint, der API-Vertrag und der Build.

## Online

Vercel (App) + Neon (Datenbank). Siehe [docs/hosting.md](docs/hosting.md).

## Aufbau

```
src/domain        Fachregeln
src/services      Anwendungsfälle
src/lib           Datenbank, Session, Passwort
src/app           Oberfläche und /api/v1
migrations        Schema
tests             Unit- und Integrationstests
e2e               Browser-Tests
docs              Phasen 1 bis 4
```

## Dokumentation

| Phase | Datei |
|---|---|
| Anforderungen | [docs/requirements.md](docs/requirements.md), [docs/personas.md](docs/personas.md) |
| MVP | [docs/mvp.md](docs/mvp.md) |
| Architektur | [docs/architecture.md](docs/architecture.md), [docs/diagrams](docs/diagrams) |
| Daten und API | [docs/datenmodell.md](docs/datenmodell.md), [docs/api.md](docs/api.md), [api/openapi.yaml](api/openapi.yaml) |
| Entscheidungen | [docs/adr](docs/adr) |
| Hosting | [docs/hosting.md](docs/hosting.md) |
| Implementierung | [docs/implementation.md](docs/implementation.md) |
| Tests und Review | [docs/testing.md](docs/testing.md), [docs/review.md](docs/review.md) |
| AI-Einsatz | [docs/ai-usage.md](docs/ai-usage.md), [docs/ai-log](docs/ai-log) |

## Lizenz

Apache-2.0, siehe [LICENSE](LICENSE).
