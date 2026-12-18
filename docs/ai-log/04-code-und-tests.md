# AI-Log 4 – Code, ein falscher Test, ein Review

Phase 3 und 4. Drei Einsätze, und die Stellen, an denen die Ausgabe falsch war.

## Anmeldung

Prompt: die Gastanmeldung so bauen, dass zwei gleichzeitige Requests den letzten Platz nicht beide bekommen. Die Entscheidung soll ohne Datenbank testbar sein, die Grenze zusätzlich in PostgreSQL liegen.

Übernommen: `decideRegistration` und der Trigger zusammen mit `for update`. Korrigiert: der erste Trigger-Entwurf zählte `taken > capacity`. Im `before insert` ist die neue Zeile noch nicht mitgezählt, also lässt `>` eine Anmeldung zu viel zu. Die Bedingung ist `taken >= capacity`. Der Test fügt am Service vorbei ein.

## Ein Test, der den falschen Titel erwartete

Prompt-Lage: die Teilnehmerliste einer fremden Person, 403 oder 404?

404 ist gewollt, weil 403 verrät, dass der Termin existiert. Der Handler tat das. Ein erzeugter Test erwartete danach den Titel aus dem Standard-Fixture, obwohl der Test selbst den Titel auf „Geschlossen“ gesetzt hatte. Der Test war falsch, der Code nicht. Die Assertion steht jetzt auf dem gesetzten Titel. Das ist in [review.md](../review.md) der Fund, der kein Produktfehler war.

## Review

Prompt: Bugs, fehlende Validierung, SQL-Injection, Berechtigungen, unnötige Komplexität.

Falsch war der Fund, die SQL-Texte seien injizierbar, weil sie Template-Literale sind. Die Werte sind Parameter. Die Spaltenliste ist eine Konstante. Ein echtes Loch wäre `q` unescaped in `ILIKE`: `%` träfe dann jeden Titel. `likeContains` maskiert `%`, `_` und `\`. Der Test mit `q=%` erwartet nur den Titel, der ein Prozentzeichen enthält.

Richtig war: nach der Anmeldung standen zwei Platzzahlen in derselben Karte. Die Bestätigung kam aus der Antwort, der Balken noch aus dem vorherigen Rendern. Die Karte übernimmt `seatsRemaining`.

Richtig war auch: die Browser-Meldung für ein zu kurzes Feld kam auf Englisch. Die Felder setzen deutsche `setCustomValidity`-Texte.

Ein Prompt, der „Tests, die nur 201 erwarten, reichen“ nahelegte, wurde nicht umgesetzt. Ein Test, der nur 201 prüft, besteht auch, wenn der zweite Gast trotz vollem Termin gespeichert wird. Die Tests prüfen `EVENT_FULL`, die Zeilenzahl und `seatsRemaining`.
