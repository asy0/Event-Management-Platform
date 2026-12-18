# AI-Log 2 – Widersprüche in der ersten Fassung

Phase 1, zweiter Einsatz. Dieselbe Idee, andere Aufgabe: nicht erzeugen, sondern prüfen.

## Prompt

> Prüfe die Anforderungen auf Widersprüche, unprüfbare Kriterien, fehlende Geschäftsregeln, Datenschutz und einen zu großen Must-Schnitt. Nenne Abhängigkeiten zwischen den Stories.

## Drei Funde, die die Fassung geändert haben

1. Login war Must, ein Konto anlegen war „später“. Ohne Konto ist der Login nicht vorführbar. Registrierung ist Must, US-02.
2. Eine global eindeutige Teilnehmer-E-Mail wurde als Schutz vor Doppelanmeldung erklärt. Das Paar aus Termin und E-Mail ist die eigentliche Regel. Steht jetzt in [adr/0005-guest-rows.md](../adr/0005-guest-rows.md).
3. Zwei Produktnamen und zwei Statuswörter (`active` und `published`) beschrieben dieselbe Sache. Geblieben sind CatchUp, `published` und `cancelled`.

## Was nicht übernommen wurde

Der Lauf hat weitere Stories vorgeschlagen, damit die Liste länger wird. Mehr Must-Kriterien machen die Abgabe nicht prüfbarer. Die Tabelle in [requirements.md](../requirements.md) Abschnitt 5 ist die bereinigte Liste, nicht die Rohausgabe.
