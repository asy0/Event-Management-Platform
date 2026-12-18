# ADR 0004 – Platzzahl in der Transaktion und im Trigger

- Status: Angenommen
- Datum: 2026-12-10

## Kontext

Zwei Anmeldungen können gleichzeitig den letzten Platz sehen. Eine Prüfung vor dem Insert, ohne Sperre, akzeptiert beide.

## Optionen

1. `select … for update` auf der Veranstaltung, Entscheidung im Service, zusätzlich ein `before insert`-Trigger, der dieselbe Grenze mit derselben Sperre prüft.
2. Nur die Prüfung im Service.
3. Zähler in einem Cache oder einer Warteschlange.

## Entscheidung

Option 1.

Die Service-Prüfung liefert den verständlichen HTTP-Code, bevor das Insert scheitert. Der Trigger bleibt die Grenze, wenn ein späterer Aufruf oder ein direktes SQL die Prüfung vergisst. `count >= capacity` gilt vor dem Insert, der die neue Zeile noch nicht enthält. Gleich viele Zeilen wie Plätze heißt: voll. Eine Prüfung mit `>` würde genau eine Anmeldung zu viel durchlassen.

Option 2 schützt nicht vor dem nächsten Entwickler und nicht vor einem zweiten Verbindungsweg. Option 3 verlagert die Wahrheit aus der Datenbank.

## Begründung

PrepaidHours speichert ein Restguthaben, weil eine Buchung dort über mehrere Pakete verteilt wird und ein `CHECK` auf dieser Spalte möglich ist. Hier gibt es nur eine Zählung. Ein gespeicherter Rest wäre eine zweite Wahrheit neben `count(*)`. Der Trigger ist der `CHECK`, den PostgreSQL über eine Summe nicht ausdrücken kann. Serializable würde Abbrüche erzeugen, die wiederholt werden müssten, ohne die Grenze lesbarer zu machen.

## Konsequenzen

Jede Anmeldung sperrt die Event-Zeile bis zum Commit. Bei den Mengen eines Vereinstermins ist das die richtige Sperre. Ein Update einer abgesagten Veranstaltung und eine Platzzahl unter der bestehenden Liste lehnt ein zweiter Trigger ab.
