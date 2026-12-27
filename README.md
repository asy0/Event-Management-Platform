# CatchUp

CatchUp hält eine Veranstaltung, die freien Plätze und die Anmeldungen an einem Ort. Veranstalter aus Vereinen, Hochschulen und kleinen Teams legen Termine an. Teilnehmende melden sich mit Name und E-Mail an und brauchen dafür kein Konto.

Demo: https://catchup-kappa.vercel.app

## Welche Regel die App halten muss

Ein Termin mit zwölf Plätzen darf keine dreizehn Zusagen haben. Dieselbe E-Mail darf nicht zweimal auf demselben Termin stehen. Die Liste mit Namen und E-Mails sieht nur die Person, der der Termin gehört.

Volle Termine bleiben im Programm. Wer will, trägt sich auf die Warteliste ein. Wird ein Platz frei, rückt die erste wartende Person nach.

Ohne Login sichtbar: Programm, Suche, Detailseite, Anmeldung, Warteliste, Merkliste im Browser. Mit Login: eigene Termine, Teilnehmerliste, Türliste, Profil.

## Vorführen

1. Konto anlegen und einen Termin mit kleiner Platzzahl veröffentlichen.
2. Im Programm den Termin öffnen und mit Name und E-Mail anmelden.
3. Im Dashboard steht diese Person in der Liste.
4. Dieselbe E-Mail ein zweites Mal wird abgelehnt.
5. Ist kein Platz mehr frei, scheitert die nächste Anmeldung. Nach einer Freigabe rückt die Warteliste nach.

Teilnehmende brauchen kein Konto. Ein Konto haben nur Veranstalter, damit Liste und Bearbeitung nicht öffentlich sind.

## Architektur

Eine Next.js-Anwendung, eine Datenbank. Seiten lesen über die Anwendungsfälle. Formulare schreiben über `/api/v1`. Die Fachregeln in `src/domain` kennen weder HTTP noch SQL.

```mermaid
flowchart TB
  gast(["Gast ohne Konto"])
  veranstalter(["Veranstalter mit Konto"])
  app["CatchUp auf Vercel<br/>Seiten, /api/v1, Session-Cookie"]
  db[("PostgreSQL bei Neon<br/>Transaktion, Zeilensperre, Trigger")]

  gast -- "Programm lesen, anmelden, Warteliste" --> app
  veranstalter -- "Termin anlegen, absagen, eigene Liste" --> app
  app -- "SQL mit Parametern" --> db
```

```mermaid
flowchart LR
  pages["Seiten"] --> services["Anwendungsfälle"]
  api["/api/v1"] --> services
  services --> domain["Fachregeln"]
  services --> lib["Session, Passwort, Datenbank"]
  lib --> db[("PostgreSQL")]
```

| Schicht | Ordner | Aufgabe |
|---|---|---|
| Oberfläche | `src/app`, `src/components` | Seiten und Formulare |
| HTTP | `src/app/api/v1` | JSON, Status, Cookie. Kein SQL. |
| Anwendungsfälle | `src/services` | Transaktion öffnen, Regeln aufrufen, Zeilen schreiben |
| Fachregeln | `src/domain` | Eingaben prüfen, entscheiden ob ein Platz frei ist |
| Technik | `src/lib` | Datenbank, Session, Passwort |

Die Platzgrenze fällt in der Datenbank, nicht erst in der Oberfläche. Zwei gleichzeitige Anmeldungen auf den letzten Platz laufen nacheinander, weil die Veranstaltungszeile gesperrt wird. Ein zusätzlicher Trigger zählt die bestätigten Zeilen und lehnt den Insert ab, sobald die Zahl die Platzzahl erreicht. Ein direktes SQL am Service vorbei kommt an diesem Trigger nicht vorbei.

```mermaid
sequenceDiagram
  participant A as Anmeldung A
  participant B as Anmeldung B
  participant S as registerGuest
  participant D as PostgreSQL

  A->>S: letzten Platz buchen
  S->>D: Zeile der Veranstaltung sperren
  B->>S: denselben Platz buchen
  Note over D: B wartet auf die Sperre
  S->>D: A eintragen, Trigger zählt
  S->>D: COMMIT
  D-->>A: 201, kein Platz mehr frei
  S->>S: B sieht null freie Plätze
  S-->>B: 409, kein Eintrag
```

Ausführlich: [docs/architecture.md](docs/architecture.md), [docs/diagrams/kontext.md](docs/diagrams/kontext.md), [docs/diagrams/sequenz-anmeldung.md](docs/diagrams/sequenz-anmeldung.md). Warum kein zweiter API-Prozess und keine Warteschlange: [docs/adr/0001-modular-monolith.md](docs/adr/0001-modular-monolith.md) und [docs/adr/0004-capacity-enforcement.md](docs/adr/0004-capacity-enforcement.md).

## Lokal starten

Node.js 22.

```bash
npm install
npm run dev
```

Dann `http://127.0.0.1:3847` öffnen. Ohne `DATABASE_URL` liegt die Datenbank in `.pglite`. Die Migrationen legen die Beispieltermine an. Ein eigenes Konto entsteht über „Veranstalter werden“.

Mit PostgreSQL:

```bash
DATABASE_URL='postgres://…' npm run migrate
```

## Prüfen

```bash
npm test
npm run test:coverage
npm run test:e2e
npm run lint
npm run build
```

`npm test` prüft Regeln, API und Oberfläche. Die Coverage misst Domain, Services, ausgewählte Hilfsdateien und die API, nicht die Seiten. Unter 80 % Anweisungen bricht der Lauf ab. Zuletzt lagen sie bei 88,38 %. Die Browser-Tests brauchen einmal `npx playwright install chromium`. Sie starten die App selbst und nutzen eine Datenbank im Speicher. Dieselben Schritte laufen auf `main` in GitHub Actions, zusammen mit dem API-Vertrag und dem Build.

## Ordner

```
src/domain        Fachregeln
src/services      Anwendungsfälle
src/lib           Datenbank, Session, Passwort
src/app           Oberfläche und /api/v1
src/components    Formulare, Programm, Platzbalken
migrations        Schema
tests             Unit-, HTTP- und Oberflächentests
e2e               Browser-Tests
api/openapi.yaml  API-Vertrag
docs              Phasen 1 bis 5
```

## Dokumentation

| Phase | Wo |
|---|---|
| Phase 1 – Projektdefinition und Anforderungen | [docs/requirements.md](docs/requirements.md), [docs/personas.md](docs/personas.md), [docs/mvp.md](docs/mvp.md) |
| Phase 2 – Architektur und Design | [docs/architecture.md](docs/architecture.md), [docs/datenmodell.md](docs/datenmodell.md), [docs/api.md](docs/api.md), [docs/hosting.md](docs/hosting.md), [docs/adr](docs/adr) |
| Phase 3 – Implementierung | [docs/implementation.md](docs/implementation.md) |
| Phase 4 – Qualitätssicherung und Tests | [docs/testing.md](docs/testing.md), [docs/review.md](docs/review.md) |
| Phase 5 – Evaluation | [docs/evaluation.md](docs/evaluation.md) |
| AI-Einsatz | [docs/ai-usage.md](docs/ai-usage.md), [docs/ai-log](docs/ai-log) |

Die Issues liegen in denselben Phasen: [Meilensteine](https://github.com/asy0/Event-Management-Platform/milestones).

Online läuft die App auf Vercel, die Datenbank bei Neon. Der Ablauf steht in [docs/hosting.md](docs/hosting.md).

Nicht enthalten: Zahlung, Tickets, QR-Check-in, Mailversand, Teilnehmerkonten. Die Begründung steht in [docs/mvp.md](docs/mvp.md).

## Lizenz

Apache-2.0, siehe [LICENSE](LICENSE).
