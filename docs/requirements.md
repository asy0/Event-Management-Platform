# Anforderungen – CatchUp

Stand: 21.12.2026. Die Must-Stories sind unverändert. US-11 ist nach dem MVP mit der E-Mail als einzigem Nachweis gebaut. Diese Fassung ersetzt den Entwurf, in dem das Produkt einmal EventFlow und einmal CatchUp hieß und die Regeln nicht zum Datenmodell passten. Der Name ist CatchUp. Jede Must-have-Story hat prüfbare Akzeptanzkriterien.

## 1. User Stories

### US-01 Programm ansehen

**Priorität:** Must

Als teilnehmende Person möchte ich kommende Veranstaltungen mit Titel, Zeit, Ort und freien Plätzen sehen, damit ich einen Termin finde, zu dem ich noch kommen kann.

**Akzeptanzkriterien:**

- Die öffentliche Liste zeigt nur veröffentlichte Veranstaltungen, deren Beginn in der Zukunft liegt.
- Abgesagte und vergangene Veranstaltungen stehen nicht in dieser Liste.
- Jeder Eintrag zeigt Titel, Ort, Beginn, Ende, Kategorie, Namen der veranstaltenden Person und die freien Plätze.
- Eine volle Veranstaltung bleibt sichtbar und ist als ausgebucht gekennzeichnet.
- E-Mail-Adressen von Teilnehmenden stehen nicht in der öffentlichen Ansicht.

### US-02 Veranstalterkonto anlegen und nutzen

**Priorität:** Must

Als veranstaltende Person möchte ich ein Konto anlegen und mich damit an- und abmelden, damit ich meine Termine verwalten kann, ohne dass jemand anderes meine Liste sieht.

**Akzeptanzkriterien:**

- Registrierung verlangt Name (2–100 Zeichen), eine gültige E-Mail und ein Passwort mit mindestens 10 Zeichen, einem Buchstaben und einer Ziffer.
- Dieselbe E-Mail kann nicht zweimal registriert werden.
- Falsches Passwort und unbekannte E-Mail liefern dieselbe Fehlermeldung.
- Das Passwort wird als bcrypt-Hash gespeichert und erscheint in keiner Antwort.
- Nach dem Logout gilt die alte Session nicht mehr.
- Ohne Session sind Anlegen, Bearbeiten, Absagen und die Teilnehmerliste nicht erreichbar.

Diese Story war im ersten Entwurf widersprüchlich: Login war Must, die Registrierung stand gleichzeitig außerhalb des MVP. Ohne Registrierung oder einen dokumentierten Seed kann niemand den Login vorführen. Die Selbstregistrierung ist deshalb Must.

### US-03 Veranstaltung anlegen

**Priorität:** Must

Als veranstaltende Person möchte ich eine Veranstaltung mit Titel, Beschreibung, Ort, Art, Beginn, Ende und Platzzahl veröffentlichen, damit sie im Programm erscheint.

**Akzeptanzkriterien:**

- Pflichtfelder werden serverseitig geprüft.
- Beginn und Ende sind Zeitpunkte mit Zeitzone. Das Ende liegt nach dem Beginn. Die Dauer ist höchstens 14 Tage. Der Beginn liegt in der Zukunft und höchstens zwei Jahre voraus.
- Die Platzzahl ist eine ganze Zahl von 1 bis 10 000.
- Die Art ist eine der festen Kategorien Workshop, Seminar, Treffen, Kultur, Sport, Sonstiges.
- Nach dem Speichern ist die Veranstaltung öffentlich sichtbar und der anlegenden Person zugeordnet.

### US-04 Eigene Veranstaltung bearbeiten

**Priorität:** Must

Als veranstaltende Person möchte ich eine noch nicht begonnene Veranstaltung ändern, damit korrigierte Angaben im Programm stehen.

**Akzeptanzkriterien:**

- Nur die zuordnende Person kann ändern. Für alle anderen antwortet die Schnittstelle mit 404.
- Abgesagte Veranstaltungen können nicht geändert werden.
- Die neue Platzzahl darf nicht unter der Zahl der vorhandenen Anmeldungen liegen.
- Die Zeitregeln aus US-03 gelten auch für die Änderung.

### US-05 Veranstaltung absagen

**Priorität:** Must

Als veranstaltende Person möchte ich eine Veranstaltung absagen, damit niemand sie weiter buchen kann, der Datensatz aber nachvollziehbar bleibt.

**Akzeptanzkriterien:**

- Eine Absage braucht eine Bestätigung in der Oberfläche.
- Die Veranstaltung verschwindet aus dem öffentlichen Programm.
- Neue Anmeldungen werden abgelehnt.
- Eine zweite Absage ändert nichts mehr und meldet, dass sie bereits abgesagt ist.
- Die Teilnehmerliste bleibt für die veranstaltende Person lesbar.

Löschen (physisch entfernen) ist kein Must. Eine Absage ist der nachvollziehbare Ersatz.

### US-06 Für eine Veranstaltung anmelden

**Priorität:** Must

Als teilnehmende Person möchte ich mich mit Name und E-Mail anmelden, damit mein Platz ohne eigenes Konto reserviert ist.

**Akzeptanzkriterien:**

- Name und E-Mail sind Pflicht. Die E-Mail wird kleingeschrieben gespeichert.
- Die Anmeldung ist nur möglich, wenn die Veranstaltung veröffentlicht, noch nicht begonnen und nicht voll ist.
- Die Oberfläche bestätigt die Anmeldung und nennt die danach freien Plätze.
- Es wird keine E-Mail versendet.

### US-07 Doppelte Anmeldung verhindern

**Priorität:** Must

Als veranstaltende Person möchte ich, dass dieselbe E-Mail pro Veranstaltung nur einmal vorkommt, damit die Liste keine Doppelten enthält.

**Akzeptanzkriterien:**

- `Anna@Example.com` und `anna@example.com` gelten als dieselbe Adresse.
- Der zweite Versuch erhält HTTP 409 und den Code `ALREADY_REGISTERED`.
- In der Datenbank liegt danach genau ein Datensatz.
- Dieselbe Adresse darf sich für eine andere Veranstaltung anmelden.

### US-08 Platzzahl einhalten

**Priorität:** Must

Als veranstaltende Person möchte ich, dass nicht mehr Personen zugesagt werden, als Plätze vorhanden sind, auch wenn zwei Anmeldungen gleichzeitig eintreffen.

**Akzeptanzkriterien:**

- Bei genau einem freien Platz gelingt eine Anmeldung, die nächste wird mit `EVENT_FULL` abgelehnt.
- Die Zahl der Zeilen steigt dabei nicht über die Platzzahl.
- Dieselbe Grenze gilt auch für ein direktes SQL-Insert. Dafür sperrt ein Trigger die Veranstaltungszeile und zählt die Anmeldungen.
- Die veranstaltende Person kann die Platzzahl nicht unter die schon vorhandenen Anmeldungen senken.

### US-09 Teilnehmerliste sehen

**Priorität:** Must

Als veranstaltende Person möchte ich Name, E-Mail und Anmeldezeitpunkt meiner eigenen Veranstaltung sehen, damit ich weiß, wer kommt.

**Akzeptanzkriterien:**

- Die Liste enthält nur die eigene Veranstaltung.
- Eine andere veranstaltende Person erhält 404, nicht die Liste.
- Ohne Session ist die Liste nicht lesbar.
- Die öffentliche Veranstaltungsseite enthält diese Adressen nicht.

### US-10 Programm durchsuchen

**Priorität:** Should

Als teilnehmende Person möchte ich nach Titel oder Ort suchen und nach Art filtern, damit ich in einem längeren Programm einen Termin finde.

**Akzeptanzkriterien:**

- Die Suche trifft Titel und Ort, unabhängig von Groß- und Kleinschreibung.
- Die Zeichen `%` und `_` sind wörtlich und keine Platzhalter.
- Ein unbekannter Kategorie-Wert wird abgelehnt.
- Die Suche ist im MVP umgesetzt, weil das Programm sonst nur eine unfilterbare Liste wäre. Sie ist kein eigenes Produkt.

### US-11 Anmeldung selbst zurücknehmen

**Priorität:** Could

Als teilnehmende Person möchte ich meine Anmeldung zurücknehmen, damit der Platz wieder frei wird.

Nach dem MVP gebaut, ohne zweiten Nachweis. Die angemeldete Person gibt den Platz frei, indem sie dieselbe E-Mail nennt. Die Zeile bleibt, der Status wird `cancelled`, und die erste Person auf der Warteliste rückt nach, falls jemand wartet. Wer die Adresse kennt, kann den Platz freigeben. Ein Besitz-Nachweis, etwa ein Link in einer Mail, ist weiterhin nicht gebaut.

### US-12 Bestätigung per E-Mail

**Priorität:** Could

Als teilnehmende Person möchte ich eine Mail mit Titel und Termin bekommen.

Nicht im MVP. Dafür fehlen Absender, Zustellregeln und ein Umgang mit einer Anmeldung, deren Mail nicht ankommt. Die Anmeldung darf an einem Mailfehler nicht scheitern. Das ist eine eigene Entscheidung und kein Nebenprodukt.

## 2. Funktionale Anforderungen

| ID | Anforderung | Priorität | Story |
|---|---|---|---|
| FR-01 | Veranstalterkonto registrieren, anmelden, abmelden | Must | US-02 |
| FR-02 | Veranstaltung anlegen | Must | US-03 |
| FR-03 | Eigene zukünftige Veranstaltung bearbeiten | Must | US-04 |
| FR-04 | Veranstaltung absagen, ohne sie zu löschen | Must | US-05 |
| FR-05 | Öffentliches Programm und Detailansicht | Must | US-01 |
| FR-06 | Gastanmeldung mit Name und E-Mail | Must | US-06 |
| FR-07 | Eine E-Mail pro Veranstaltung | Must | US-07 |
| FR-08 | Platzzahl inkl. gleichzeitigem Zugriff | Must | US-08 |
| FR-09 | Teilnehmerliste nur für die zuordnende Person | Must | US-09 |
| FR-10 | Suche nach Titel oder Ort, Filter nach Art | Should | US-10 |
| FR-11 | Selbststorno | Could | US-11 |
| FR-12 | E-Mail-Versand | Could | US-12 |

## 3. Nichtfunktionale Anforderungen

### NFR-01 Bedienbarkeit

Eine Person, die das Programm zum ersten Mal sieht, findet das Anmeldeformular einer buchbaren Veranstaltung ohne Anleitung.

**Prüfbar:** Im Browser ist das Formular auf der Detailseite einer buchbaren Veranstaltung ohne weiteren Navigationsschritt erreichbar. Pflichtfelder haben Beschriftungen.

### NFR-02 Antwortzeit

Die öffentlichen Leseendpunkte antworten unter lokaler Last in unter zwei Sekunden.

**Prüfbar:** `GET /api/v1/events` und `GET /api/v1/events/:id` gegen die lokale Datenbank. Das ist eine Obergrenze für die Demo, keine Lastzusage für tausende gleichzeitige Personen.

### NFR-03 Vertraulichkeit und Integrität

Personenbezogene Daten sind nur für die berechtigte Rolle lesbar, Eingaben werden serverseitig geprüft, Passwörter liegen nicht im Klartext.

**Prüfbar:**

- Keine API-Antwort enthält `password_hash` oder einen bcrypt-Präfix.
- `GET /api/v1/events/:id/registrations` ohne Session liefert 401, mit fremder Session 404.
- Die öffentliche Darstellung enthält keine Gast-E-Mails.
- Ungültige Körper liefern 400, bevor etwas geschrieben wird.
- Die Platzgrenze gilt auch bei einem Insert, das die Service-Schicht umgeht.

### NFR-04 Wartbarkeit

Fachregeln sind ohne HTTP und ohne Datenbank testbar. Die HTTP-Schicht ruft Anwendungsfälle auf und enthält keine SQL-Zeichenfolgen.

**Prüfbar:** `src/domain` importiert weder `next` noch `pg`. Die Tests in `tests/domain.test.ts` laufen ohne laufenden Server.

## 4. Geschäftsregeln

1. Eine E-Mail wird vor dem Vergleich kleingeschrieben und am Rand beschnitten.
2. Pro Veranstaltung existiert höchstens eine Anmeldung je E-Mail.
3. Die Zahl der Anmeldungen ist nie größer als die Platzzahl.
4. Nur veröffentlichte, noch nicht begonnene, nicht volle Veranstaltungen sind buchbar.
5. Eine Absage ist endgültig. Der Datensatz bleibt.
6. Nur die zuordnende Person liest die Liste und ändert den Termin.
7. Zeiten in der Oberfläche sind Europe/Vienna. Die API speichert Zeitpunkte mit Offset.
8. Eine Veranstaltung dauert höchstens 14 Tage.

## 5. Widersprüche, die diese Fassung auflöst

| Früher | Problem | Entscheidung |
|---|---|---|
| EventFlow und CatchUp | Zwei Namen in den Dokumenten | CatchUp |
| Login Must, Registrierung außerhalb | Der Login ist nicht vorführbar | Registrierung ist Must |
| Status `active` im Code, `published` im Modell | Dieselbe Sache, zwei Wörter | `published` und `cancelled` |
| Globale Tabelle `participants` mit eindeutiger E-Mail | Verhindert nicht zuverlässig die Doppelanmeldung eines Termins und koppelt unverbundene Termine | E-Mail steht an der Anmeldung, eindeutig pro Termin |
| Nutzer mit Rollen | Teilnehmende haben kein Konto | Getrennte Veranstalterkonten und Gastanmeldungen |
| Löschen als Should, Absage nirgends | Ein fehlerhafter Termin muss stoppbar sein | Absage ist Must, Löschen entfällt |
