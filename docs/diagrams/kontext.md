# Kontext – CatchUp

C4-Modell, Ebenen 1 bis 3. Die Bilder beschreiben das laufende System. Quelldateien: [c4-kontext.mmd](c4-kontext.mmd), [c4-container.mmd](c4-container.mmd), [c4-komponenten.mmd](c4-komponenten.mmd). Dieselbe Struktur nutzen die Semesterprojekte PrepaidHours, calorieTracker und QuestQueue; Inhalt und Grenzen sind die von CatchUp.

## Ebene 1 – Systemkontext

Zwei Personengruppen, ein Softwaresystem, eine Datenbank. Kein Mailversand, keine Zahlung, kein zweites Frontend im MVP.

```mermaid
flowchart TB
  gast(["Gast<br/>[Person]<br/>kein Konto"])
  veranstalter(["Veranstalter<br/>[Person]<br/>Verein, Hochschule, kleines Team"])
  catchup["CatchUp<br/>[Softwaresystem]<br/>Programm, Plätze, Anmeldungen"]
  postgres[("PostgreSQL<br/>[Externes System]<br/>Zustand, Transaktionen, Trigger")]

  gast -- "liest Programm, meldet sich<br/>mit Name und E-Mail an" --> catchup
  veranstalter -- "legt Termine an, sagt ab,<br/>liest die eigene Liste" --> catchup
  catchup -- "SQL · Transaktionen und Trigger" --> postgres
```

## Ebene 2 – Container

Online: Vercel (Next.js) und Neon (PostgreSQL) hinter `DATABASE_URL`. Die Schichten der Anwendung ändern sich dadurch nicht; siehe [hosting.md](../hosting.md) und [adr/0007-vercel-neon.md](../adr/0007-vercel-neon.md).

```mermaid
flowchart TB
  browser(["Browser<br/>[Person am Gerät]"])

  subgraph host ["Vercel"]
    app["CatchUp<br/>[Container: Next.js]<br/>Seiten, /api/v1, Session-Cookie"]
  end

  neon[("PostgreSQL<br/>[Container: Neon]<br/>Tabellen, for update, Trigger")]

  browser -- "HTTPS · HTML und JSON,<br/>gleiche Origin" --> app
  app -- "SQL mit Parametern<br/>über DATABASE_URL" --> neon
```

Lokal ohne `DATABASE_URL` spricht dieselbe Anwendung PGlite im selben Prozess. Das ist kein zweiter Container und kein Produktionsbetrieb. Mit Docker Compose sind App und Postgres zwei Prozesse auf einem Rechner; die HTTP-Grenze bleibt dieselbe.

## Ebene 3 – Komponenten

Abhängigkeiten zeigen nach innen. Fachregeln kennen weder HTTP noch SQL.

```mermaid
flowchart LR
  subgraph web ["Web-Schicht"]
    pages["Seiten<br/>src/app, src/components<br/>lesen über Services"]
    api["HTTP-Adapter<br/>src/app/api/v1<br/>JSON, Cookie, Sec-Fetch-Site"]
  end

  subgraph core ["Anwendung"]
    services["Anwendungsfälle<br/>src/services<br/>Transaktionen"]
    domain["Fachregeln<br/>src/domain<br/>kein HTTP, kein SQL"]
    lib["Session / Passwort / DB<br/>src/lib"]
  end

  db[("PostgreSQL")]

  pages --> services
  api --> services
  services --> domain
  services --> lib
  lib --> db
```

| Komponente | Ordner | Darf |
|---|---|---|
| Fachregeln | `src/domain` | Eingaben prüfen, Buchungsentscheidung treffen. Kein `next`, kein `pg`. |
| Anwendungsfälle | `src/services` | Transaktionen öffnen, Regeln aufrufen, Zeilen lesen und schreiben. |
| Datenbank | `src/lib/db.ts` | SQL ausführen. Mit `DATABASE_URL` PostgreSQL, sonst PGlite. |
| Session und Passwort | `src/lib/session.ts`, `src/lib/password.ts` | Cookie-Wert erzeugen, Hash prüfen. |
| HTTP | `src/app/api/v1` | JSON, Statuscodes, Cookie, `Sec-Fetch-Site`, `x-catchup-request`, `x-catchup-csrf`. Kein SQL. |
| Oberfläche | `src/app`, `src/components` | Darstellung und Formulare. |

Die Oberfläche liest für das Rendern direkt die Anwendungsfälle. Formulare schreiben über `/api/v1`, damit derselbe Vertrag getestet und von der Oberfläche benutzt wird. Wer SQL in eine Route legt, verletzt die Architektur, auch wenn der Request funktioniert.
