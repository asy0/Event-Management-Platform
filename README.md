# CatchUp

CatchUp ist eine Webanwendung für Vereine, Hochschulen und kleine Teams. Veranstalter legen Termine an, Teilnehmende melden sich mit Name und E-Mail an, und die Plattform verhindert doppelte Anmeldungen und Überbuchungen.

Die Anmeldung gehört nicht in drei Excel-Dateien, einen Mailverteiler und einen Kalender. CatchUp hält Veranstaltung, freie Plätze und die Liste der Angemeldeten an einem Ort.

## Problem

Kleine Veranstaltungen werden oft mit Werkzeugen organisiert, die nicht zusammenpassen. Die Teilnehmerliste steht in einer Tabelle, die Absage in einer Mail, die Platzzahl im Kopf der organisierenden Person. Dadurch passiert dreierlei:

- Niemand sieht zuverlässig, wie viele Plätze noch frei sind.
- Dieselbe Adresse landet zweimal auf der Liste.
- Nur die Person mit der Datei kann die Liste öffnen.

CatchUp löst genau diesen Ablauf. Es ist kein Ticketshop und kein Marketingwerkzeug.

## Zielgruppe

- Vereine und gemeinnützige Organisationen
- Hochschulen und Fachschaften
- Kleine Teams, die Workshops, Seminare oder Treffen machen
- Personen, die an so einem Termin teilnehmen wollen

Teilnehmende haben im MVP kein Konto. Sie sehen das Programm, merken sich Termine im Browser und melden sich an. Veranstalter haben ein Konto, weil nur sie ihre Listen sehen und ihre Termine ändern dürfen.

## Ziel

Ein anderer Entwickler soll die Anwendung starten und diesen Ablauf ohne Rückfrage vorführen können:

1. Ein Veranstalter meldet sich an und legt eine Veranstaltung an.
2. Eine teilnehmende Person sieht sie im Programm und meldet sich an.
3. Der Veranstalter sieht Name und E-Mail in seiner Liste.
4. Eine zweite Anmeldung mit derselben Adresse wird abgelehnt.
5. Ist die Veranstaltung voll, kommt niemand mehr dazu.

## Abgrenzung

Im MVP-Kern enthalten sind Konto, Login, Anlegen, Bearbeiten, Absagen, öffentliches Programm, Suche, Anmeldung, Kapazität, die Teilnehmerliste als CSV, ein Kalendereintrag für Gäste und eine Merkliste im Browser. Die Merkliste braucht kein Konto und verlässt das Gerät nicht. Dazu kommen Teilen, Wegbeschreibung, Anmeldeschluss, eine Gästefrage, Termine nur mit Link, Nachtragen und Freigeben von Plätzen, eine Notiz am Namen, eine Nachweis-Karte, eine Türliste, Preisangabe und ein Link zur Homepage der Veranstaltenden.

Darüber hinaus im Code (nach dem Kern): Veranstalterprofil mit Bio, Website und Avatar; Folgen nur für Angemeldete (Sync mit dem Konto); Merkliste-Filter und ICS-Export für Angemeldete.

Nicht enthalten sind Zahlung, Ticketverkauf, QR-Codes, Check-in, E-Mail-Versand, Selbststorno, Teilnehmerkonten und eine mobile App. Die Begründung steht in [docs/mvp.md](docs/mvp.md).

## Lokal starten

Voraussetzung ist Node.js 22.

```bash
npm install
npm run dev
```

Die Anwendung läuft dann unter `http://127.0.0.1:3847`. Ohne `DATABASE_URL` speichert sie lokal in einer eingebetteten PostgreSQL-Datenbank (PGlite, Ordner `.pglite`). Die Beispieltermine kommen aus der Migration und sind damit auch im Betrieb da. Die Veranstalterzeilen dazu haben kein bekanntes Passwort. Ein eigenes Konto legt man über „Veranstalter werden“ an. Ein zusätzlicher Seed läuft nur bei `NODE_ENV=development` und nur, wenn noch gar kein Veranstalter existiert.

Mit einer gesetzten `DATABASE_URL` spricht dieselbe Anwendung PostgreSQL. Das Schema spielt `npm run migrate` ein. Zugangsdaten stehen nicht im Quelltext, sondern in der Umgebungsvariable.

## Online (Vercel + Neon)

Live-Demo: **https://catchup-kappa.vercel.app**  
Vercel hostet die App, Neon die Datenbank. Details: [docs/hosting.md](docs/hosting.md), [docs/adr/0007-vercel-neon.md](docs/adr/0007-vercel-neon.md).

```bash
# Schema gegen Neon (einmal / nach neuen Migrationen)
DATABASE_URL='postgres://…' npm run migrate

# Erneut ausrollen (Team FH-Event, Projekt catchup)
npx vercel deploy --prod --scope fh-event
```

## Mit Docker und PostgreSQL

`POSTGRES_PASSWORD` in der Umgebung setzen, dann:

```bash
docker compose up --build
```

`compose.yaml` enthält kein Passwort. Der Dienst `app` bekommt `DATABASE_URL` und spielt das Schema beim Start ein. Die Oberfläche ist danach unter `http://127.0.0.1:3847` erreichbar. Im Produktionsmodus gibt es keine Beispielkonten.

```bash
npm test
npm run test:coverage
npm run lint
npm run build
npm run migrate   # nur mit DATABASE_URL
npm start
```

## Aufbau

```
src/domain        Regeln ohne Framework und ohne Datenbank
src/services      Anwendungsfälle und Transaktionen
src/lib           Datenbank, Session, Passwort
src/app           Oberfläche
src/app/api/v1    HTTP-Adapter
migrations        Schema
tests             Unit- und Integrationstests
docs              Phasen 1 bis 4
```

## Dokumentation

| Phase | Datei |
|---|---|
| Anforderungen | [docs/requirements.md](docs/requirements.md), [docs/personas.md](docs/personas.md) |
| MVP | [docs/mvp.md](docs/mvp.md) |
| Architektur | [docs/architecture.md](docs/architecture.md), [docs/diagrams](docs/diagrams) |
| Daten und API | [docs/datenmodell.md](docs/datenmodell.md), [docs/api.md](docs/api.md) |
| Entscheidungen | [docs/adr](docs/adr) |
| Hosting | [docs/hosting.md](docs/hosting.md) |
| Implementierung | [docs/implementation.md](docs/implementation.md) |
| Tests und Review | [docs/testing.md](docs/testing.md), [docs/review.md](docs/review.md) |
| AI-Einsatz | [docs/ai-usage.md](docs/ai-usage.md), [docs/ai-log](docs/ai-log) |

## Lizenz

Apache-2.0, siehe [LICENSE](LICENSE).
