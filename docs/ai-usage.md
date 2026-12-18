# AI-Einsatz – CatchUp

AI hat Entwürfe geliefert. Übernommen wurde, was nach dem Lesen noch zur Regel und zum Semester passte. Die Verantwortung für die Anforderungen und den Code liegt beim Projekt, nicht beim Modell.

Die Prompts und die Stellen, an denen die Ausgabe falsch war, stehen ausgeschrieben in [ai-log](ai-log), nicht nur als diese Zusammenfassung.

## Phase 1 – Anforderungen

### Prompt: Stories aus der Idee

> Ich plane eine Event-Management-Plattform. Veranstalter legen Termine an, Teilnehmende sehen sie und melden sich an. Erzeuge mindestens zehn Stories im Format „Als … möchte ich …, damit …“, mit Priorität und prüfbaren Akzeptanzkriterien. Der Umfang muss in einem Semester baubar sein.

Das Modell lieferte Anlegen, Bearbeiten, Liste, Kapazität, Suche, Mailversand und Storno, alles nahe an Must. Mailversand und Storno sind Could. Sie brauchen Zustellung beziehungsweise einen Besitz-Nachweis. Als Must hätten sie den einen vorführbaren Ablauf zugedeckt.

### Prompt: Widersprüche

> Prüfe die Anforderungen auf Widersprüche, unprüfbare Kriterien, fehlende Geschäftsregeln, Datenschutz und einen zu großen Must-Schnitt. Nenne Abhängigkeiten zwischen den Stories.

Drei Funde haben die Fassung geändert:

- Login war Must, ein Konto anlegen war „später“. Ohne Konto ist der Login nicht vorführbar. Registrierung ist Must. Siehe US-02.
- Eine global eindeutige Teilnehmer-E-Mail wurde als Schutz vor Doppelanmeldung erklärt. Das stimmt nicht. Eindeutig ist das Paar aus Termin und E-Mail. Siehe ADR 0005.
- Zwei Produktnamen und zwei Statuswörter (`active` und `published`) beschrieben dieselbe Sache. Geblieben sind CatchUp, `published` und `cancelled`.

Nicht übernommen: weitere Stories, nur damit die Liste länger wird.

## Phase 2 – Architektur

### Prompt: Varianten

> Schlage Architekturen für eine Event-Plattform mit gleichzeitigen Anmeldungen vor. Vergleiche sie für ein Semesterprojekt. Nenne die Variante, die du für professionell hältst.

Das Modell nannte einen Monolithen, eine getrennte SPA und Microservices mit einer Warteschlange, und bevorzugte die Warteschlange, weil gleichzeitige Buchungen „entkoppelt“ werden sollten.

Die Warteschlange wurde verworfen. Die Platzzahl ist eine Transaktion auf einer Zeile. Eine Nachricht, die zweimal ankommt, ist ein neuer Fehler. Professionell ist hier die kleinste Architektur, die diese Transaktion sichtbar macht: Schichten im einen Prozess, `for update`, Trigger. Das steht in ADR 0001 und ADR 0004. Der Monolith der ersten Fassung war zu dünn, weil er die Entscheidung offen ließ und das Bild nicht zum Schema passte. Die Antwort darauf ist nicht mehr Infrastruktur, sondern eine Entscheidung, die man am Code wiederfindet.

Ein zweiter Vorschlag, JWT im Local Storage, wurde verworfen. Logout wäre dann erst nach Ablauf echt. ADR 0003.

Ein DI-Container wurde vorgeschlagen, damit die Schichten „austauschbar“ sind. Vier konkrete Module sind austauschbar genug. Ein Container hätte eine Abstraktion ohne zweiten Adapter erzeugt.

## Phase 3 – Implementierung

### Prompt: Anmeldung

> Implementiere die Gastanmeldung so, dass zwei gleichzeitige Requests den letzten Platz nicht beide bekommen. Die Entscheidung soll ohne Datenbank testbar sein, die Grenze zusätzlich in PostgreSQL liegen.

Übernommen: `decideRegistration` und der Trigger mit `for update`. Korrigiert: ein erster Entwurf zählte mit `taken > capacity`. Das lässt genau eine Anmeldung zu viel zu, weil die neue Zeile im `before insert`-Trigger noch nicht in der Zählung steckt. Die Bedingung ist `taken >= capacity`. Der Test fügt am Service vorbei ein und erwartet `EVENT_FULL`.

### Prompt: Fehlerbild

> Die Teilnehmerliste einer fremden Person sollte 403 sein. Ist 404 ein Fehler?

Nein. 403 verrät, dass der Termin existiert. 404 ist die gewollte Antwort. Der Test prüft 404 und dass der Titel unverändert bleibt. Ein zwischendurch erzeugter Test erwartete den Titel aus dem Standard-Fixture, obwohl der Test den Titel selbst auf „Geschlossen“ gesetzt hatte. Der Test war falsch, der Code nicht. Die Assertion wurde auf den gesetzten Titel geändert.

### Prompt: Struktur

> Lege SQL, Validierung und HTTP in eine Datei, damit man den Ablauf an einem Ort liest.

Abgelehnt. Die erste Codefassung war genau das und ließ sich nicht erklären, ohne die Datei von oben nach unten zu erzählen. Validierung liegt in `src/domain`, SQL in den Services, HTTP in den Routen.

## Phase 4 – Tests und Review

### Prompt: Tests

> Erzeuge Tests für die Anmeldung. Reichen Prüfungen auf HTTP 201?

Nein. Ein Test, der nur 201 erwartet, besteht auch, wenn der zweite Gast trotz vollem Termin gespeichert wird und die Antwort trotzdem Erfolg meldet. Die Tests prüfen den Code `EVENT_FULL`, die Zeilenzahl und `seatsRemaining`. Positive Fälle, Ablehnungen und die Grenze „genau voll“ stehen in `tests/mvp-flow.test.ts` und `tests/rules.test.ts`.

### Prompt: Review

> Lies den Code auf Bugs, fehlende Validierung, SQL-Injection, Berechtigungen und unnötige Komplexität.

Ein Fund war falsch: die SQL-Texte seien injizierbar, weil sie Template-Strings sind. Die eingesetzten Werte sind Parameter. Die Spaltenliste ist eine Konstante im Quelltext, kein Request. Verworfen.

Ein Fund war richtig und ist behoben: nach einer erfolgreichen Anmeldung zeigte die Karte noch die alte Platzzahl, während der Bestätigungstext die neue nannte. Die Karte übernimmt die Zahl aus der Antwort, statt auf den nächsten Seitenaufruf zu warten.

Ein zweiter richtiger Fund: die Browser-Meldung für ein zu kurzes Feld kam auf Englisch aus dem Browser. Die Felder setzen jetzt deutsche `setCustomValidity`-Texte.

Nicht behoben, und begründet: das Next-Entwicklungsabzeichen überdeckt in der Entwicklung eine Ecke. Es ist nicht Teil der Anwendung. Die HTML-Antwort einer unbekannten Veranstaltungsseite kann durch Streaming den Status 200 haben, der Inhalt ist die Nicht-gefunden-Seite, die API antwortet mit 404. Siehe [review.md](review.md).

## Was AI nicht entschieden hat

Welches Problem CatchUp löst, wer kein Konto braucht, und dass eine Absage kein Löschen ist. Das sind Produktentscheidungen. Das Modell hat sie verschoben, vermischt oder vergrößert, bis jemand sie festgehalten hat.
