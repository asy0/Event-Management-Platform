# API – CatchUp

Basis `/api/v1`. JSON, Felder in `camelCase`. Zeiten sind ISO-8601 mit Offset oder `Z`. Die Oberfläche rechnet Europe/Vienna um, bevor sie sendet. Fehler haben immer dieselbe Form:

```json
{ "error": { "code": "EVENT_FULL", "message": "Für diese Veranstaltung sind keine Plätze mehr frei." } }
```

## Regeln, die für alle Routen gelten

- Der Körper wird nur gelesen, wenn die Route ihn erwartet, und nur bis 100 KB. Größer: `413 VALIDATION`. Kein JSON: `400 VALIDATION`.
- Schreibende Routen (`mutation`) antworten `403 CROSS_SITE`, wenn `Sec-Fetch-Site` gesetzt ist und weder `same-origin` noch `none` ist. Fehlt der Header, bleibt dieser Teil der Prüfung erlaubt. Zusätzlich müssen `x-catchup-request: 1` und `x-catchup-csrf` gesetzt sein. Der CSRF-Wert muss dem Cookie `catchup_csrf` entsprechen. Fehlt eines davon oder weicht das Token ab, ist die Antwort ebenfalls `403 CROSS_SITE`. Die Seite setzt das Cookie, die Oberfläche liest es und schickt es mit. `GET /auth/csrf` gibt dasselbe Token als JSON aus.
- Der Vertrag dazu steht in [api/openapi.yaml](../api/openapi.yaml).
- Die Session steckt im Cookie `catchup_session`. Die Anwendung liest die Person aus diesem Cookie, nie aus einem Feld im Körper.
- Eine fremde Veranstaltung ist für Bearbeitung und Liste `404 NOT_FOUND`, nicht `403`. Eine ungültige UUID ist derselbe 404.
- Öffentliche Event-Objekte enthalten keine Gast-E-Mails. Login und Registrierung enthalten kein `password_hash`.

## Übersicht

| Methode | Pfad | Session | Story |
|---|---|---|---|
| POST | `/auth/register` | setzt sie | US-02 |
| POST | `/auth/login` | setzt sie | US-02 |
| POST | `/auth/logout` | löscht sie | US-02 |
| GET | `/auth/session` | liest sie | US-02 |
| GET | `/auth/csrf` | nein | CSRF-Token |
| GET | `/events` | nein | US-01, US-10 |
| POST | `/events` | ja | US-03 |
| GET | `/events/:id` | nein | US-01 |
| PATCH | `/events/:id` | Eigentümer | US-04 |
| POST | `/events/:id/cancel` | Eigentümer | US-05 |
| POST | `/events/:id/registrations` | nein | US-06, US-07, US-08 |
| GET | `/events/:id/registrations` | Eigentümer | US-09 |
| POST | `/events/:id/registrations/leave` | nein | US-11 |
| GET | `/events/:id/registrations/export` | Eigentümer | US-09 |
| GET | `/events/:id/calendar` | nein | US-01 |
| GET | `/events/:id/waitlist` | Eigentümer | Warteliste |
| POST | `/events/:id/waitlist` | nein | Warteliste |
| POST | `/events/:id/waitlist/leave` | nein | Warteliste |
| GET | `/me` | ja | Profil |
| PATCH | `/me` | ja | Profil, Avatar |
| DELETE | `/me` | ja | Konto löschen |
| GET | `/me/events` | ja | US-04, US-05 |
| GET | `/me/follows` | ja | Folgen |
| PUT | `/me/follows` | ja | Folgen ersetzen / Sync |
| GET | `/health` | nein | Betrieb |

## Objekt `event`

```json
{
  "id": "20000000-0000-4000-8000-000000000002",
  "title": "Keramik am Abend",
  "description": "Drehen und Glasieren, Vorkenntnisse egal.",
  "location": "Atelier Nord, Wien",
  "category": "workshop",
  "startsAt": "2026-12-20T17:00:00.000Z",
  "endsAt": "2026-12-20T20:00:00.000Z",
  "capacity": 12,
  "confirmedCount": 3,
  "seatsRemaining": 9,
  "status": "published",
  "organizerName": "Maria Berger",
  "bookable": true
}
```

`bookable` ist wahr, wenn der Termin veröffentlicht ist, in der Zukunft liegt und noch einen Platz hat. Volle Termine bleiben im Programm, `bookable` ist dann falsch.

## GET `/auth/csrf`

Gibt `{ "token": "…" }` aus und setzt das Cookie `catchup_csrf`. Ein schon vorhandenes gültiges Token bleibt. Das Cookie ist nicht `HttpOnly`, damit die Oberfläche den Wert lesen kann. Es gilt `SameSite=Lax`.

## POST `/auth/register` und `/auth/login`

Register-Körper: `name` (2–100), `email`, `password` (mindestens 10 Zeichen, ein Buchstabe und eine Ziffer). Von derselben Adresse sind höchstens 10 neue Konten in einer Stunde möglich, insgesamt höchstens 60. Darüber antwortet die Route `429 REGISTRATION_LIMITED`.

Login-Körper: `email`, `password`. Unbekannt und falsch liefern denselben Text und `401 UNAUTHENTICATED`. Eine schon vergebene Adresse beim Registrieren: `409 EMAIL_TAKEN`.

Nach fünf Fehlversuchen ist die Adresse 15 Minuten gesperrt. Schon der fünfte Fehlversuch antwortet `429 LOGIN_LOCKED` mit „Zu viele Fehlversuche. Bitte in 15 Minuten noch einmal versuchen.“ Das gilt auch für eine Adresse ohne Konto, damit die Sperre nicht verrät, ob das Konto existiert. Ein richtiges Passwort während der Sperre antwortet ebenfalls `429`. Ein erfolgreicher Login vor der Sperre löscht den Zähler. Nach Ablauf beginnt er wieder bei null.

Antwort enthält `id`, `name`, `email` und setzt das Cookie. Logout antwortet 200 und löscht es.

## POST `/events`

```json
{
  "title": "Keramik am Abend",
  "description": "Drehen und Glasieren.",
  "location": "Atelier Nord, Wien",
  "category": "workshop",
  "startsAt": "2026-12-20T18:00:00+01:00",
  "endsAt": "2026-12-20T21:00:00+01:00",
  "capacity": 12
}
```

Ohne Cookie: `401`. Titel, Ort oder Beschreibung leer, unbekannte Kategorie, Beginn ohne Offset, Beginn in der Vergangenheit, Ende vor Beginn, Dauer über 14 Tage, Platzzahl außerhalb 1–10000: `400 VALIDATION`. Erfolg `201` mit dem Objekt `event`. Anlegen veröffentlicht. Es gibt keinen Entwurf.

## PATCH `/events/:id`

Dieselben Felder wie beim Anlegen, alle Pflicht. Nur die zuordnende Person, nur solange der Termin veröffentlicht und in der Zukunft ist. Sonst `404` oder `409 EVENT_NOT_EDITABLE`. Eine Platzzahl unter der bestehenden Liste: `409 CAPACITY_TOO_LOW`. Das prüft auch der Update-Trigger, nicht nur der Service.

## POST `/events/:id/cancel`

Kein Körper. Der Status wird `cancelled`. Die Zeile bleibt. Danach ist kein Update und keine Anmeldung mehr möglich.

## GET `/events`

Query `q` sucht in Titel und Ort, `ILIKE`, die Zeichen `%`, `_` und `\` werden maskiert. `category` filtert auf eine der sechs Arten, ein unbekannter Wert wird ignoriert. Nur veröffentlichte Termine mit `starts_at > now()`, höchstens 100, nach Beginn sortiert.

## GET `/events/:id`

200 für einen veröffentlichten Termin, der noch nicht vorbei ist, auch wenn er voll ist. Abgesagt, vorbei oder unbekannt: `404`.

## POST `/events/:id/registrations`

```json
{ "name": "Anna Müller", "email": "anna@example.com" }
```

Erfolg `201`:

```json
{
  "registration": {
    "id": "…",
    "eventId": "…",
    "status": "confirmed"
  },
  "seatsRemaining": 0,
  "message": "Anmeldung gespeichert."
}
```

Die Zeile bekommt `status = confirmed`. Eine zuvor freigegebene Zeile derselben E-Mail wird wieder `confirmed`, statt eine zweite Zeile anzulegen.

| Lage | Code |
|---|---|
| Name oder E-Mail ungültig | 400 `VALIDATION` |
| Dieselbe E-Mail, auch in anderer Schreibweise | 409 `ALREADY_REGISTERED` |
| Kein Platz mehr, auch bei zwei gleichzeitigen Requests | 409 `EVENT_FULL` |
| Warteliste vorhanden, und diese E-Mail steht nicht darauf | 409 `WAITLIST_FIRST` |
| Abgesagt, schon begonnen oder Anmeldeschluss vorbei | 409 `EVENT_NOT_BOOKABLE` |
| Termin gibt es nicht | 404 `NOT_FOUND` |

Der letzte erfolgreiche Platz meldet `seatsRemaining: 0`. Die nächste Anmeldung fügt keine Zeile hinzu.

## GET `/events/:id/registrations`

```json
{
  "registrations": [
    {
      "id": "…",
      "name": "Anna Müller",
      "email": "anna@example.com",
      "registeredAt": "2026-12-10T18:00:00.000Z",
      "status": "confirmed",
      "answer": null,
      "note": null
    }
  ]
}
```

Ohne Cookie `401`. Mit dem Cookie einer anderen Person `404`, und der Titel des Termins bleibt unverändert.

## POST `/events/:id/registrations/leave`

```json
{ "email": "anna@example.com" }
```

Kein Cookie. Die bestätigte Anmeldung dieser E-Mail wird `cancelled`. Danach rückt die erste wartende Person nach, falls ein Platz frei ist und jemand wartet. Antwort `200` mit `promoted` wahr oder falsch. Keine aktive Anmeldung zu dieser Adresse: `404`.

Das prüft nur die E-Mail. Wer die Adresse kennt, kann den Platz freigeben.

## POST `/events/:id/waitlist`

```json
{ "name": "Anna Müller", "email": "anna@example.com" }
```

Nur wenn der Termin voll ist. Sonst `409 SEATS_FREE`. Erfolg `201` mit `position` und dem Text „Du stehst auf der Warteliste.“ Dieselbe Adresse schon wartend: `409 ALREADY_WAITING`. Schon angemeldet: `409 ALREADY_REGISTERED`.

## GET `/events/:id/waitlist`

Nur die zuordnende Person. Ohne Cookie `401`, fremd `404`. Antwort `{ "waitlist": [ { id, name, email, joinedAt, answer } ] }`, nur Einträge mit Status `waiting`, älteste zuerst.

## POST `/events/:id/waitlist/leave`

```json
{ "email": "anna@example.com" }
```

Setzt den wartenden Eintrag auf `withdrawn`. Kein solcher Eintrag: `404`.

## GET `/events/:id/registrations/export`

Dieselbe Berechtigung wie die Liste. Antwort ist `text/csv` mit UTF-8-BOM, Spalten `name,email,registered_at`, und `Content-Disposition: attachment`. Felder mit Komma, Anführungszeichen oder Zeilenumbruch stehen in Anführungszeichen. Nach einer Absage bleibt die Datei für den Eigentümer abrufbar.

## GET `/events/:id/calendar`

Öffentlich, dieselben Termine wie `GET /events/:id`. Antwort ist `text/calendar` (ICS) mit `SUMMARY`, `LOCATION`, `DESCRIPTION`, `DTSTART` und `DTEND` in UTC. Abgesagte und vergangene Termine antworten `404`.

## GET `/me`

Session nötig. Antwort `{ "organizer": { id, name, email, bio, websiteUrl, avatar } }`. Ohne Cookie `401`.

## PATCH `/me`

Session nötig. Körper: `name` (Pflicht), optional `bio`, `websiteUrl`, `avatar` (einer der bekannten Avatar-IDs). Antwort wie `GET /me`.

## DELETE `/me`

Session nötig. Körper: `{ "password": "…" }`. Falsches Passwort: `401` und das Konto bleibt. Richtiges Passwort löscht das Konto, seine Termine, die Anmeldungen und Wartelisten dieser Termine und die Login-Sperre der Adresse. Sessions und Folgen fallen mit dem Konto weg. Die Antwort löscht das Session-Cookie.

## GET `/me/events`

Die eigenen Termine, einschließlich abgesagt und vorbei. Dieselbe Objektform wie öffentlich, plus die, die das Programm nicht mehr zeigt.

## GET `/me/follows`

Session nötig. Antwort `{ "follows": [ { id, name, followedAt, knownEventIds } ] }`.

## PUT `/me/follows`

Session nötig. Ersetzt die Folgen-Liste am Konto (Körper `{ "follows": [ … ] }`). Die Oberfläche führt Browser- und Konto-Stand nach dem Login zusammen.

## GET `/health`

`200` und `{ "status": "ok" }`, wenn `select 1` durchgeht.
