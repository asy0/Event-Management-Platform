# ADR 0001 – Modularer Monolith mit Schichten

- Status: Angenommen
- Datum: 2026-12-10

## Kontext

CatchUp hat eine Oberfläche, eine JSON-API und eine Datenbanktransaktion, die überbuchen verhindern muss. Das Team ist klein, der Zeitraum ist ein Semester. Eine frühere Fassung ließ die Entscheidung offen und zeichnete nur drei Kästen.

## Optionen

1. Modularer Monolith: eine Next.js-Anwendung, Fachregeln, Anwendungsfälle, SQL, HTTP.
2. Getrennte SPA und API.
3. Mehrere Dienste plus Warteschlange für Anmeldungen.

## Entscheidung

Option 1.

Option 2 verdoppelt Build und Deployment, ohne die Transaktion zu verbessern. Option 3 wurde als AI-Vorschlag geprüft und verworfen: eine Warteschlange entscheidet die Platzzahl nicht atomar. Zwei Zustellungen derselben Nachricht wären ein neuer Fehler, kein Schutz.

## Begründung

Die Platzzahl ist eine Transaktion. Variante B legt dieselbe Transaktion hinter einen zweiten Prozess und löst keine Anforderung, die A nicht löst. Variante C nimmt die Entscheidung aus der Transaktion. „Professionell“ war im Vorschlag die Warteschlange. Tragfähig ist die kleinste Architektur, die `for update` und den Trigger an einer Stelle zeigt.

## Konsequenzen

Oberfläche und API erscheinen gemeinsam. Die Modulgrenze ist die Import-Richtung, nicht ein Netzwerk. Wer SQL in eine Route legt, verletzt die Architektur, auch wenn es funktioniert. Die Tests importieren die Routen und prüfen das Verhalten, nicht die Ordnernamen.
