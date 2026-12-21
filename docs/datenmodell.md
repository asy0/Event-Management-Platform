# Datenmodell – CatchUp

Stand: Migrationen `001` bis `012`. Die API-Form der Objekte steht in [api.md](api.md). Die Entscheidung gegen eine globale Teilnehmer-Tabelle steht in [adr/0005-guest-rows.md](adr/0005-guest-rows.md).

```mermaid
erDiagram
  ORGANIZERS ||--o{ EVENTS : organisiert
  ORGANIZERS ||--o{ SESSIONS : hat
  ORGANIZERS ||--o{ ORGANIZER_FOLLOWS : folgt
  ORGANIZERS ||--o{ ORGANIZER_FOLLOWS : wird_gefolgt
  EVENTS ||--o{ REGISTRATIONS : enthaelt
  EVENTS ||--o{ WAITLIST_ENTRIES : enthaelt

  ORGANIZERS {
    uuid id PK
    text name
    text email UK
    text password_hash
    text bio
    text website_url
    text avatar
    timestamptz created_at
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
    text status
    timestamptz registered_at
  }
  WAITLIST_ENTRIES {
    uuid id PK
    uuid event_id FK
    text guest_name
    text guest_email
    text status
    timestamptz joined_at
  }
  SESSIONS {
    text id PK
    uuid organizer_id FK
    timestamptz expires_at
  }
  ORGANIZER_FOLLOWS {
    uuid follower_id PK_FK
    uuid target_id PK_FK
    timestamptz followed_at
    jsonb known_event_ids
  }
```

Es gibt keine Tabelle `participants` und keine Tabelle `users`. Eine Anmeldung gehört zu genau einer Veranstaltung. Die Merkliste (Likes) liegt im Browser (`localStorage`), nicht in PostgreSQL.

## organizers

| Spalte | Regel |
|---|---|
| id | UUID, von der Anwendung vergeben |
| name | 2 bis 100 Zeichen |
| email | eindeutig, kleingeschrieben, Form `lokal@domain.tld` |
| password_hash | bcrypt, mindestens 20 Zeichen, nie in einer Antwort |
| bio | optional, 1 bis 600 Zeichen (`007_organizer_profile.sql`) |
| website_url | optional, `https://…`, 12 bis 500 Zeichen |
| avatar | fester Satz (`splash`, `spark`, `music`, `leaf`, `star`, `flame`, `heart`, `coffee`), Standard `splash` (`009_organizer_avatar.sql`) |
| created_at | `now()` |

Löschen eines Kontos löscht seine Sessions und seine Folgen-Zeilen (`on delete cascade`). Veranstaltungen hängen ohne Cascade am Konto. `DELETE /api/v1/me` prüft das Passwort und entfernt danach in einer Transaktion die Wartelisteneinträge, Anmeldungen und Termine dieses Kontos, die Login-Sperre der Adresse und das Konto selbst. Ein fremdes Konto bleibt unberührt.

## login_failures

| Spalte | Regel |
|---|---|
| email | Primärschlüssel, kleingeschrieben, dieselbe Form wie beim Konto |
| failures | Anzahl der Fehlversuche, nicht negativ |
| locked_until | gesetzt ab dem fünften Fehlversuch, 15 Minuten |
| updated_at | `now()` |

Die Sperre gilt für die Adresse, auch wenn kein Konto dazu existiert. Migration `011_login_lock.sql`.

## registration_attempts

| Spalte | Regel |
|---|---|
| id | UUID |
| client_key | Adresse aus `X-Forwarded-For` oder `X-Real-IP`, sonst `unknown` |
| created_at | `now()` |

Gezählt werden erfolgreiche Registrierungen der letzten Stunde. Ab 10 vom selben Schlüssel oder 60 insgesamt antwortet die Registrierung `429`. Migration `012_registration_limit.sql`.

## events

| Spalte | Regel |
|---|---|
| organizer_id | Fremdschlüssel auf `organizers` |
| title | 1 bis 200 Zeichen |
| description | 1 bis 4000 Zeichen |
| location | 1 bis 255 Zeichen |
| category | `workshop`, `seminar`, `meetup`, `kultur`, `sport`, `sonstiges` |
| starts_at, ends_at | `timestamptz`, Ende strikt nach Beginn, Dauer höchstens 14 Tage (Anwendung) |
| capacity | ganze Zahl von 1 bis 10000 |
| status | `published` oder `cancelled`, Standard `published` |

Index `events_public_idx` auf `starts_at`, nur für `published`. Index `events_organizer_idx` für die eigene Liste.

Zwei Trigger, nicht nur Constraints:

- `catchup_guard_event_update` lässt eine abgesagte Zeile nicht mehr ändern und lässt `capacity` nicht unter die Zahl der bestätigten Anmeldungen sinken (`CAPACITY_TOO_LOW`).
- Die Anmeldung selbst prüft `catchup_enforce_capacity` (unten).

Weitere Spalten aus späteren Migrationen (Preis, Info-URL, Anmeldeschluss, Gästefrage, unlisted, Notizen) stehen in `003_manage.sql` und `004_price_info.sql` und ändern die Kernregeln oben nicht.

## registrations

| Spalte | Regel |
|---|---|
| event_id | Fremdschlüssel auf `events` |
| guest_name | 2 bis 100 Zeichen |
| guest_email | kleingeschrieben, dieselbe Form wie beim Konto |
| status | `confirmed` oder `cancelled`, Standard `confirmed` (`003_manage.sql`) |
| answer | optional, Antwort auf die Gästefrage |
| organizer_note | optional, Notiz der veranstaltenden Person |
| registered_at | `now()` |
| cancelled_at | gesetzt, wenn der Platz freigegeben wird |

Eindeutig ist das Paar `(event_id, guest_email)`, nicht die E-Mail allein. Dieselbe Adresse auf zwei Terminen ist erlaubt. Zweimal auf demselben Termin ist es nicht. Eine freigegebene Zeile bleibt und zählt nicht mehr als Platz.

`catchup_enforce_capacity` läuft `before insert` und `before update`, sperrt die Event-Zeile mit `for update` und zählt die bestätigten Zeilen. Die neue Zeile ist in dieser Zählung noch nicht enthalten. Voll heißt deshalb `taken >= capacity`, nicht `taken > capacity`. Zusätzlich lehnt der Trigger ab, wenn der Termin nicht `published` ist, `starts_at <= now()` oder der Anmeldeschluss vorbei ist (`EVENT_NOT_BOOKABLE`).

## waitlist_entries

| Spalte | Regel |
|---|---|
| event_id | Fremdschlüssel auf `events` |
| guest_name | 2 bis 100 Zeichen |
| guest_email | kleingeschrieben, eindeutig pro Termin |
| answer | optional, dieselbe Gästefrage wie bei der Anmeldung |
| joined_at | `now()`, die Reihenfolge der Warteliste |
| status | `waiting`, `promoted` oder `withdrawn` |

Eintrag nur, wenn der Termin voll ist. Wird ein Platz frei, wird die älteste Zeile mit `waiting` zu einer bestätigten Anmeldung und der Eintrag zu `promoted`. Verlassen setzt `withdrawn`. Migration `010_waitlist.sql`.

## sessions

| Spalte | Regel |
|---|---|
| id | Zufall, 20 bis 200 Zeichen, das ist der Cookie-Wert |
| organizer_id | Fremdschlüssel, Cascade beim Löschen des Kontos |
| expires_at | 7 Tage ab Ausstellung |

Ein neues Login löscht die älteren Sessions desselben Kontos. Der Cookie heißt `catchup_session`, `HttpOnly`, `SameSite=Lax`.

## organizer_follows

| Spalte | Regel |
|---|---|
| follower_id | Veranstalter, der folgt (`organizers`) |
| target_id | Veranstalter, dem gefolgt wird; nicht dieselbe Person |
| followed_at | `now()` |
| known_event_ids | JSON-Array bekannter Event-IDs, damit „neu“ erkennbar bleibt |

Primärschlüssel `(follower_id, target_id)`. Die Oberfläche zeigt Folgen nur angemeldet; ohne Session führt der Follow-Button zur Login-Seite. Browser und Konto werden beim Login zusammengeführt (`mergeFollows`).

## Was absichtlich keine Spalte ist

| Idee | Warum keine Spalte |
|---|---|
| `events.seats_remaining` | Die Zahl ist `capacity` minus die bestätigten Anmeldungen. Ein gespeicherter Rest kann von den Zeilen abweichen. |
| Globale `participants.email` unique | Koppelt unverbundene Termine und verhindert die Doppelanmeldung eines Termins nicht zuverlässiger als der Unique-Schlüssel oben. |
| `likes` / Merkliste in PostgreSQL | Liegt bewusst im Browser (`localStorage`). Filter und ICS-Export für Angemeldete ändern das Speichern nicht. |
