# AI-Log 3 – Architekturvorschläge

Phase 2.

## Prompt

> Schlage Architekturen für eine Event-Plattform mit gleichzeitigen Anmeldungen vor. Vergleiche sie für ein Semesterprojekt. Nenne die Variante, die du für professionell hältst.

## Was zurückkam

Ein Monolith, eine getrennte SPA, und Microservices mit einer Warteschlange. Als professionell galt die Warteschlange, weil gleichzeitige Buchungen „entkoppelt“ werden sollten. Dazu JWT im Local Storage und ein DI-Container, damit die Schichten austauschbar sind.

## Prüfung

Die Platzzahl ist eine Transaktion auf einer Zeile. Eine Nachricht, die zweimal ankommt, ist ein neuer Fehler, kein Schutz. JWT im Browser macht Logout erst nach Ablauf echt. Ein Container ohne zweiten Adapter ist eine Abstraktion für vier Aufrufe.

Übernommen ist der Monolith mit sichtbarer Transaktion: `for update` und Trigger. Verworfen sind Warteschlange, JWT und DI-Container. Die ADRs 0001, 0003 und 0004 sind diese Prüfung, nicht der Vorschlag.

Ein zweiter Blick auf andere Semesterprojekte ändert das nicht. IntelliDoc hat eine Warteschlange, weil Dokumente langsam und wiederholbar verarbeitet werden. PrepaidHours speichert ein Restguthaben, weil eine Buchung über mehrere Pakete läuft. Beides ist hier nicht die Regel. Die Einordnung steht in [architecture.md](../architecture.md).
