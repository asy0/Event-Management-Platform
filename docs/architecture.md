# Architektur – CatchUp

Stand: 21.12.2026. Die Architektur ist entschieden und entspricht dem Code. Sie ist ein modularer Monolith mit getrennten Schichten, nicht drei Kästen ohne Innenleben und nicht ein verteiltes System. Erweiterungen nach dem MVP-Kern (Profil, Avatar, Folgen, Warteliste) liegen in denselben Schichten; Details in [datenmodell.md](datenmodell.md) und [mvp.md](mvp.md).

## 1. Was die Architektur tragen muss

Aus [requirements.md](requirements.md):

- Veranstalterkonto, Session, Abgrenzung der Teilnehmerlisten
- Veranstaltung anlegen, ändern, absagen
- Öffentliches Programm mit Suche
- Gastanmeldung
- Keine Doppelanmeldung und keine Überbuchung, auch bei zwei gleichzeitigen Schreiben
- Regeln, die ohne Oberfläche getestet werden können

Nicht zu tragen: Zahlung, Mailversand, mehrere unabhängig skalierbare Dienste.

## 2. Drei Varianten

### Variante A – Modularer Monolith mit Schichten

Eine Next.js-Anwendung. Oberfläche und HTTP-Adapter rufen Anwendungsfälle auf. Die Fachregeln kennen weder HTTP noch SQL. PostgreSQL ist die einzige Infrastruktur mit Zustand.

**Vorteile:** Ein Deployment, eine Transaktion für die Anmeldung, die Regeln sind direkt testbar, der Betrieb bleibt für ein Semester erklärbar.

**Nachteile:** Oberfläche und API werden gemeinsam ausgeliefert. Eine Stelle mit hoher Last lässt sich nicht allein skalieren. Das brauchen wir nicht.

### Variante B – Getrennte SPA und API

Ein React-Frontend und ein eigener API-Prozess, dazwischen JSON.

**Vorteile:** Die Oberfläche könnte später ein anderer Client sein. Teams könnten getrennt deployen.

**Nachteile:** Zwei Build-Pipelines, CORS, eine zweite Stelle für Authentifizierung, und die Fachtransaktion sitzt trotzdem nur im API-Prozess. Für eine Anwendung mit einer Oberfläche ist die Grenze künstlich. Wir hätten dieselbe Schichtung wie in Variante A, nur mit einem zusätzlichen Netzwerk zwischen Formular und Anwendungsfall.

### Variante C – Dienste und Warteschlange

Ein Vorschlag, der bei der Frage nach einer „professionelleren“ Architektur naheliegt: Anmeldedienst, Eventdienst, eine Warteschlange für Buchungen, damit Überbuchungen „entkoppelt“ werden.

**Vorteile:** Sieht nach einem großen System aus. Einzelne Teile könnten theoretisch getrennt skalieren.

**Nachteile:** Die Platzzahl ist eine Entscheidung, die in einer Transaktion fallen muss. Eine Warteschlange macht sie nicht sicherer. Sie macht sie unsicherer, weil dieselbe Nachricht zweimal ankommen kann und der Zähler dann außerhalb der Datenbank geführt würde. Dazu kommen mehrere Deployments, verteilte Fehler und ein Betrieb, den niemand im Projekt nebenbei aufrechterhält. Microservices lösen hier kein vorhandenes Problem.

| Kriterium | A Monolith | B SPA und API | C Dienste und Queue |
|---|---|---|---|
| Semester, ein Team | ein Build, ein Deploy | zwei Builds, CORS, zwei Stellen für dieselbe Regel | Betrieb mehrerer Prozesse, ohne dass die Regel klarer wird |
| US-08, kein Überbuchen | eine Transaktion auf der Event-Zeile | dieselbe Transaktion, nur hinter einem zweiten Prozess | die Entscheidung liegt nicht mehr in einer Transaktion |
| NFR-03, Liste nur für den Eigentümer | Cookie, gleiche Origin, 404 statt 403 | Token im Browser, jede Route extra | dieselben Prüfungen, verteilt |
| NFR-04, Regeln testbar | `src/domain` ohne HTTP | möglich, aber die Grenze ist ein Netzwerk | die Grenze ist ein Netzwerk und eine Nachricht |
| Später Mail oder Storno | eine Migration, ein Modul | schon getrennt, ohne dass das MVP das braucht | schon getrennt, und die Anmeldung wird dadurch unsicherer |

## 3. Entscheidung und C4-Diagramme

Variante A. Die Begründung steht in [adr/0001-modular-monolith.md](adr/0001-modular-monolith.md). Variante C ist die explizit verworfene AI-Empfehlung, nicht eine nur der Form halber erwähnte Alternative.

Die Diagramme folgen dem [C4-Modell](https://c4model.com/): Kontext, Container, Komponenten. Ausführlich und als `.mmd`-Quellen: [diagrams/kontext.md](diagrams/kontext.md).

### Ebene 1 – Systemkontext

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

### Ebene 2 – Container

Online: Vercel (Next.js) und Neon (PostgreSQL). Lokal ohne `DATABASE_URL`: PGlite im selben Prozess – kein Produktionscontainer.

```mermaid
flowchart TB
  browser(["Browser"])

  subgraph host ["Vercel"]
    app["CatchUp<br/>[Container: Next.js]<br/>Seiten, /api/v1, Session-Cookie"]
  end

  neon[("PostgreSQL<br/>[Container: Neon]<br/>Tabellen, for update, Trigger")]

  browser -- "HTTPS · HTML und JSON,<br/>gleiche Origin" --> app
  app -- "SQL mit Parametern<br/>über DATABASE_URL" --> neon
```

Entscheidung zum Online-Pfad: [adr/0007-vercel-neon.md](adr/0007-vercel-neon.md), Betrieb: [hosting.md](hosting.md).

### Ebene 3 – Komponenten

```mermaid
flowchart LR
  subgraph web ["Web-Schicht"]
    pages["Seiten<br/>lesen über Services"]
    api["HTTP-Adapter /api/v1"]
  end

  subgraph core ["Anwendung"]
    services["Anwendungsfälle<br/>src/services"]
    domain["Fachregeln<br/>src/domain"]
    lib["Session / Passwort / DB<br/>src/lib"]
  end

  db[("PostgreSQL")]

  pages --> services
  api --> services
  services --> domain
  services --> lib
  lib --> db
```

Die Oberfläche liest für das Rendern direkt die Anwendungsfälle. Formulare schreiben über `/api/v1`, damit derselbe Vertrag getestet und von der Oberfläche benutzt wird.

| Komponente | Ordner | Darf |
|---|---|---|
| Fachregeln | `src/domain` | Eingaben prüfen, Buchungsentscheidung treffen. Kein `next`, kein `pg`. |
| Anwendungsfälle | `src/services` | Transaktionen öffnen, Regeln aufrufen, Zeilen lesen und schreiben. |
| Datenbank | `src/lib/db.ts` | SQL ausführen. Mit `DATABASE_URL` PostgreSQL, sonst PGlite. |
| Session und Passwort | `src/lib/session.ts`, `src/lib/password.ts` | Cookie-Wert erzeugen, Hash prüfen. |
| HTTP | `src/app/api/v1` | JSON, Statuscodes, Cookie, `Sec-Fetch-Site`, `x-catchup-request`, `x-catchup-csrf`. Kein SQL. |
| Oberfläche | `src/app`, `src/components` | Darstellung und Formulare. |

Abhängigkeiten zeigen nach innen: HTTP und Oberfläche kennen Anwendungsfälle. Anwendungsfälle kennen Fachregeln und die Datenbankfunktion. Fachregeln kennen niemanden davon.

## 4. Technologie

| Bereich | Entscheidung | Warum nicht die Alternative |
|---|---|---|
| Sprache | TypeScript | Die Regeln und die API haben dieselben Typen. Ein zweite Sprache würde die kleine Codebasis spalten. |
| Anwendung | Next.js, React | Eine deploybare Anwendung für Seiten und JSON. Express plus eine getrennt gebaute Seite wäre Variante B. |
| Oberfläche | Tailwind, shadcn/ui | Formularprimitive, keine zweite Komponentenbibliothek. |
| Datenbank | PostgreSQL | Transaktionen, Zeilensperren, Trigger. SQLite serialisiert Schreibvorgänge schlechter, sobald mehr als ein Prozess schreibt. Siehe [adr/0002-postgresql.md](adr/0002-postgresql.md). |
| Lokal ohne Server | PGlite | Dieselbe SQL-Schnittstelle, damit `npm run dev` ohne Docker startet. Kein Produktionsersatz. |
| Zugriff | SQL mit Parametern | Ein ORM hätte die Trigger und `for update` versteckt. Die Anmeldung ist genau diese SQL. |
| Passwort | bcrypt, Kostenfaktor 10 | Ein selbst gebauter Hash ist kein Passwortverfahren. In Tests ist der Faktor 4, nur wenn `NODE_ENV=test`. |
| Session | Zufalls-ID in httpOnly-Cookie, Zeile in `sessions` | JWT im Local Storage kann man beim Logout nicht zurücknehmen. Siehe [adr/0003-server-sessions.md](adr/0003-server-sessions.md). |
| Zeiten | `timestamptz`, Anzeige Europe/Vienna | Ein Zeitpunkt ohne Offset hängt an der Zeitzone des Servers. |

Kein Message Broker, kein Cache, kein separater Auth-Dienst, kein DI-Container. Ein Container würde die vier Aufrufe nicht klarer machen.

## 5. Anmeldung unter Gleichzeitigkeit

Das ist die eine Stelle, an der die Architektur mehr sein muss als eine Schichtenzeichnung.

```mermaid
sequenceDiagram
  participant K as Zwei Anfragen
  participant S as registerGuest
  participant T as Trigger
  participant D as events und registrations

  K->>S: POST Anmeldung
  S->>D: select events for update
  Note over D: Die zweite Transaktion wartet auf diese Zeile
  S->>S: decideRegistration
  S->>D: insert registrations
  D->>T: before insert
  T->>D: count und noch einmal for update
  T-->>S: ok oder EVENT_FULL
  S-->>K: 201 oder 409
```

`decideRegistration` in `src/domain/registration.ts` entscheidet `ok`, `duplicate`, `full` oder `not_bookable`. Der Service prüft das in derselben Transaktion, die die Event-Zeile mit `for update` hält. Der Trigger `catchup_enforce_capacity` wiederholt die Grenze in der Datenbank. Wer den Service umgeht und direkt einfügt, kommt an derselben Sperre nicht vorbei. Eine reine Prüfung im Request vor dem Insert würde verlieren, sobald zwei Requests beide „ein Platz frei“ lesen.

Isolation ist Read Committed. Die Sperre, nicht ein höheres Isolationslevel, serialisiert die Buchungen. Serializable würde Abbrüche erzeugen, die wir dann wiederholen müssten, ohne die Grenze klarer zu machen.

Der Ablauf mit zwei Requests, die auf dieselbe Zeile warten, steht ausgeschrieben in [diagrams/sequenz-anmeldung.md](diagrams/sequenz-anmeldung.md). Kontext und Container: [diagrams/kontext.md](diagrams/kontext.md). Die Fälle: [diagrams/anwendungsfaelle.md](diagrams/anwendungsfaelle.md).

Details: [adr/0004-capacity-enforcement.md](adr/0004-capacity-enforcement.md).

## 6. Datenmodell

Die Spalten, Constraints und Trigger stehen in [datenmodell.md](datenmodell.md). Hier nur die Beziehung, die die API und die Tests voraussetzen.

```mermaid
erDiagram
  ORGANIZERS ||--o{ EVENTS : organisiert
  ORGANIZERS ||--o{ SESSIONS : hat
  EVENTS ||--o{ REGISTRATIONS : enthaelt

  ORGANIZERS {
    uuid id PK
    text name
    text email UK
    text password_hash
  }
  EVENTS {
    uuid id PK
    uuid organizer_id FK
    text title
    text category
    timestamptz starts_at
    timestamptz ends_at
    int capacity
    text status
  }
  REGISTRATIONS {
    uuid id PK
    uuid event_id FK
    text guest_name
    text guest_email
  }
  SESSIONS {
    text id PK
    uuid organizer_id FK
    timestamptz expires_at
  }
```

Es gibt keine Tabelle `participants` und keine Tabelle `users`. Eine Gastanmeldung ist eine Zeile an genau einer Veranstaltung. Die E-Mail ist dort eindeutig, nicht global. Dieselbe Adresse darf auf zwei Termine, nicht zweimal auf denselben. Begründung: [adr/0005-guest-rows.md](adr/0005-guest-rows.md).

Status einer Veranstaltung: `published` oder `cancelled`. Eine abgesagte Zeile lässt der Trigger `catchup_guard_event_update` nicht mehr ändern. Die Platzzahl kann nicht unter die Zahl der Anmeldungen sinken, auch nicht per direktem Update.

Constraints, die der Anwendungscode nicht allein verspricht: E-Mail-Form, Kleinschreibung, Längen, `capacity between 1 and 10000`, `ends_at > starts_at`, Kategorie-Liste, Unique-Schlüssel.

## 7. HTTP-API

Der Vertrag mit Körpern, Statuscodes und dem Objekt `event` steht in [api.md](api.md). Die Tabelle hier ist die Landkarte, nicht die Spezifikation.

Basis `/api/v1`. JSON. Fehler immer:

```json
{ "error": { "code": "EVENT_FULL", "message": "Für diese Veranstaltung sind keine Plätze mehr frei." } }
```

Zeiten in Anfragen sind ISO-8601 mit Offset oder `Z`. Die Oberfläche rechnet Wanduhrzeiten aus Europe/Vienna um, bevor sie sendet.

Schreibende Routen lehnen `Sec-Fetch-Site` ab, wenn der Wert weder `same-origin` noch `none` ist. Fehlt der Header, bleibt dieser Teil der Prüfung erlaubt, weil nicht jeder Client ihn setzt. Zusätzlich verlangen sie `x-catchup-request: 1` und `x-catchup-csrf` mit dem Wert aus dem Cookie `catchup_csrf`. Die Oberfläche liest das Cookie, ein fremdes Formular nicht. Die Session bleibt `HttpOnly` und `SameSite=Lax`. Nach fünf falschen Passwörtern sperrt der Login die Adresse für 15 Minuten. Neue Konten sind auf 10 pro Anschluss und 60 insgesamt in einer Stunde begrenzt.

| Methode | Pfad | Auth | Erfolg |
|---|---|---|---|
| POST | `/auth/register` | nein | 201 und Session-Cookie |
| POST | `/auth/login` | nein | 200 und Session-Cookie |
| POST | `/auth/logout` | Cookie | 200, Cookie gelöscht |
| GET | `/auth/session` | Cookie | 200 oder 401 |
| GET | `/auth/csrf` | nein | 200 und Cookie `catchup_csrf` |
| GET | `/events?q&category` | nein | 200, höchstens 100 kommende Termine |
| POST | `/events` | ja | 201 |
| GET | `/events/:id` | nein | 200 nur wenn buchbar oder voll und noch nicht vorbei |
| PATCH | `/events/:id` | Eigentümer | 200 |
| POST | `/events/:id/cancel` | Eigentümer | 200 |
| POST | `/events/:id/registrations` | nein | 201 |
| GET | `/events/:id/registrations` | Eigentümer | 200 |
| POST | `/events/:id/registrations/leave` | nein, E-Mail im Körper | 200, Warteliste rückt nach |
| POST | `/events/:id/waitlist` | nein | 201, nur wenn der Termin voll ist |
| GET | `/events/:id/waitlist` | Eigentümer | 200 |
| POST | `/events/:id/waitlist/leave` | nein, E-Mail im Körper | 200 |
| GET | `/me` | ja | 200, Profil ohne Passwort-Hash |
| PATCH | `/me` | ja | 200 |
| DELETE | `/me` | ja, Passwort im Körper | 200, Konto und eigene Termine weg |
| GET | `/me/events` | ja | 200, auch abgesagt und vorbei |
| GET | `/me/follows` | ja | 200 |
| PUT | `/me/follows` | ja | 200 |
| GET | `/health` | nein | 200, wenn die Datenbank antwortet |

Fremde Eigentümer bekommen 404, nicht 403. Die Existenz eines fremden Termins ist damit nicht von „gibt es nicht“ unterscheidbar.

Öffentliche Event-Objekte enthalten keine Gast-E-Mails. Login- und Registrierungsantworten enthalten kein `password_hash`.

Beispiel Anmeldung, letzter Platz bereits weg:

`POST /api/v1/events/{id}/registrations`

```json
{ "name": "Anna Müller", "email": "anna@example.com" }
```

Antwort 409:

```json
{ "error": { "code": "EVENT_FULL", "message": "Für diese Veranstaltung sind keine Plätze mehr frei." } }
```

Weitere Codes: `VALIDATION` 400, `UNAUTHENTICATED` 401, `NOT_FOUND` 404, `ALREADY_REGISTERED` 409, `EVENT_NOT_BOOKABLE` 409, `EVENT_FULL` 409, `WAITLIST_FIRST` 409, `SEATS_FREE` 409, `ALREADY_WAITING` 409, `CAPACITY_TOO_LOW` 409, `EVENT_NOT_EDITABLE` 409, `EMAIL_TAKEN` 409, `CROSS_SITE` 403, `LOGIN_LOCKED` 429, `REGISTRATION_LIMITED` 429, `INTERNAL` 500.

## 8. Eingeordnet an anderen Semesterprojekten

Dieselbe Lehrveranstaltung, andere Produkte. Die Tabelle vergleicht Entscheidungen. Code, Texte, Personas und Oberfläche von CatchUp stammen aus diesem Projekt. C4, ADRs und ein getrenntes Hosting-Dokument sind die Form, die hier selbst ausgearbeitet ist.

| Projekt | Was dort die Architektur trägt | Was bei CatchUp anders entschieden ist |
|---|---|---|
| PrepaidHours | Next.js-Monolith, `for update`, Better Auth, Hetzner, Cloudflare *vor* dem Server | Ebenfalls ein Monolith. Online Vercel und Neon. Kein Better Auth, keine Mail. Die Sperre gilt der Veranstaltungszeile. |
| IntelliDoc | Ports/Adapter, RabbitMQ, Outbox, Worker | Dokumente dürfen asynchron und doppelt ankommen. Eine Anmeldung darf das nicht. |
| QuestQueue | Vue-SPA + FastAPI, C4 als `.mmd`/SVG | CatchUp bleibt eine Next.js-Anwendung. Ein getrenntes Frontend braucht die Anmeldung nicht. |
| calorieTracker | Firebase, C4 Kontext/Container, AI-Log-Dateien | Zustand liegt in PostgreSQL. Firestore löst die Platzgrenze nicht. |
| SmartTaskManager (mahanf01) | Next.js-Monolith, Vercel + Supabase, C4 | Ebenfalls Vercel. Die Teilnehmerliste schützt die Session, nicht eine zweite Auth-Schicht. |
| SmartTaskManager (ilijakstc) | Angular-SPA + eigenes API, Priorität zur Lesezeit | Die Platzzahl wird beim Schreiben entschieden, nicht erst beim Lesen. |
| Jausi | Client-Server, Spring-Backend, eigenes Produkt | CatchUp hat ein anderes Produkt: Termine, Plätze, Gastanmeldung. Eine Next.js-Anwendung, kein Spring-Dienst. Personas, API und Datenmodell beschreiben nur CatchUp. |
| DocuPulse / document_processing_api | Modularer Monolith oder Worker-Queue | Eine Warteschlange kommt nicht vor die Platzentscheidung. |
| KeyDuel / Paise_ProjektWS26 | C4, teils Client-only oder leichter Server | Anmeldungen liegen in PostgreSQL, nicht nur im Browser. Kein WebSocket. |
| asy0 Event-Management-Platform | Frühe CatchUp-Skizze, Varianten noch „vorläufig“ | Dieselbe Produktidee. Hier sind Entscheidung, Schema, Trigger und API implementiert. |

Ein DI-Container, eine zweite Sprache oder ein eigener Auth-Dienst würden diese Tabelle länger machen und die Anmeldung nicht richtiger.

## 9. Was bewusst einfach bleibt

- Eine Anwendung, eine Datenbank.
- Keine Rollen-Tabelle. Es gibt Veranstalterkonten und Gastzeilen.
- Keine Entwürfe. Anlegen heißt veröffentlichen.
- Platz freigeben prüft nur die E-Mail. Ein eigener Nachweis und der Mailversand sind nicht gebaut.
- PGlite nur ohne `DATABASE_URL`. Mit gesetzter Variable ist es PostgreSQL, inklusive der gehosteten Instanz.
- Online-Deploy über Vercel ändert die Schichten nicht: derselbe Monolith, Postgres bei Neon. [adr/0007-vercel-neon.md](adr/0007-vercel-neon.md), [hosting.md](hosting.md).

Die frühere Zeichnung mit „Weboberfläche, Backend, Datenbank“ und dem Status „vorgeschlagen“ (vgl. asy0) hat diese Grenze nicht gezogen und passte nicht zum Schema. Diese Fassung ist die, die implementiert ist.
