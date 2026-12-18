# Sequenz – zwei Anmeldungen, ein Platz

Das ist der Ablauf, den die Architektur tragen muss (US-08, FR-08, NFR-03). Beide Requests sind schon im Service. Die Veranstaltung hat einen freien Platz.

```mermaid
sequenceDiagram
  participant A as Request A
  participant B as Request B
  participant S as registerGuest
  participant D as PostgreSQL

  A->>S: POST registrations
  S->>D: BEGIN, select events for update
  Note over D: Zeile gesperrt
  B->>S: POST registrations
  S->>D: select events for update
  Note over D: B wartet
  S->>S: decideRegistration sieht einen Platz
  S->>D: insert registrations
  D->>D: Trigger zählt vorhandene Zeilen
  Note over D: taken kleiner als capacity, Insert ok
  S->>D: COMMIT
  D-->>A: 201, seatsRemaining 0
  Note over D: B bekommt die Sperre, sieht die neue Zeile
  S->>S: decideRegistration sieht null Plätze
  S-->>B: 409 EVENT_FULL, kein Insert
```

Wenn jemand den Service umgeht und `insert` direkt ausführt, läuft derselbe Trigger. Er sperrt die Event-Zeile noch einmal und zählt mit `taken >= capacity`. Die neue Zeile ist im `before insert` noch nicht in der Zählung. Ein Vergleich mit `>` würde genau eine Anmeldung zu viel durchlassen. Der Test `stops a raw insert past capacity` schreibt dieses SQL.

Read Committed bleibt die Isolationsstufe. Die Sperre serialisiert die Buchungen dieser einen Veranstaltung. Serializable würde Konflikte erzeugen, die wiederholt werden müssten, und die Grenze nicht klarer machen. Eine Warteschlange würde die Entscheidung aus der Transaktion herausnehmen. Beides ist in [adr/0004-capacity-enforcement.md](../adr/0004-capacity-enforcement.md) verworfen.
