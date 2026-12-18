# ADR 0002 – PostgreSQL, lokal über dieselbe SQL-Schnittstelle

- Status: Angenommen
- Datum: 2026-12-10

## Kontext

Anmeldungen schreiben gleichzeitig. Die Grenze „nicht mehr Zeilen als Plätze“ muss in der Datenbank gelten, nicht nur im Prozess, der zufällig zuerst antwortet.

## Optionen

1. PostgreSQL mit Transaktionen, `for update` und Triggern.
2. SQLite in einer Datei.
3. Nur die eingebettete WASM-Variante, auch für den Betrieb.

## Entscheidung

Option 1 für jeden Betrieb mit `DATABASE_URL`.

SQLite reicht für einen einzelnen Prozess und wird unangenehm, sobald zwei Prozesse schreiben. Die eingebettete Variante PGlite spricht denselben SQL-Dialekt und startet `npm run dev` ohne einen eigenen Datenbankserver. Sie ist der lokale Adapter, nicht die Betriebsentscheidung. Im Produktionsprozess ohne `DATABASE_URL` hält PGlite die Daten nur im Speicher, weil mehrere Worker dieselbe Datei nicht teilen dürfen. Der gehostete Betrieb setzt `DATABASE_URL`.

## Begründung

SQLite schreibt in einem Prozess der Reihe nach und kennt die Trigger-Form, die wir brauchen, nicht in derselben Weise auf zwei Verbindungen. PGlite bleibt der Weg für `npm test` und `npm run dev` ohne Server. Sobald `DATABASE_URL` gesetzt ist, ist es PostgreSQL, inklusive eines Betriebs auf einem einzelnen Rechner. Ein ORM, das `for update` nur als Roh-SQL durchreicht, hätte die Anmeldung nicht kürzer gemacht.

## Konsequenzen

Das Schema liegt in `migrations/001_init.sql` und wird lokal beim ersten Zugriff und beim Build gegen PostgreSQL angewendet. Wer die Trigger entfernt, hat die Kapazitätsregel nur noch im Service. Der Test `stops a raw insert past capacity and a capacity cut below the list` schreibt absichtlich am Service vorbei.
