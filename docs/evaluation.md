# Evaluation – CatchUp

## 1. Bewertung des Projekts

Unser Ziel war es, eine Event-Management-Plattform zu entwickeln,
auf der Veranstalter Termine erstellen und verwalten können,
während sich Teilnehmer ohne eigenes Konto anmelden können.

Die ursprünglich geplanten Must-have-Anforderungen wurden
umgesetzt. Dazu gehören die Veranstaltungsverwaltung, die
Gastanmeldung, der Schutz vor Doppelanmeldungen und Überbuchungen
sowie die geschützte Teilnehmerliste.

Darüber hinaus haben wir weitere Funktionen umgesetzt, darunter
eine Warteliste mit automatischem Nachrücken, eine Merkliste,
Veranstalterprofile, das Folgen von Veranstaltern und den
Kalenderexport.

Nicht umgesetzt wurden der E-Mail-Versand und ein Selbststorno
mit sicherem Besitznachweis. Diese Funktionen waren allerdings
keine Must-have-Anforderungen des MVP.

Insgesamt haben wir den ursprünglich geplanten Funktionsumfang
erreicht und in mehreren Bereichen erweitert.

## 2. Verwendete AI-Tools

Während der Entwicklung haben wir hauptsächlich zwei AI-Tools
verwendet:

- ChatGPT (OpenAI)
- Claude (Anthropic)

Wir haben AI in verschiedenen Projektphasen eingesetzt,
beispielsweise bei der Erstellung und Überprüfung von
Anforderungen, bei Architekturentscheidungen, bei der
Implementierung sowie beim Schreiben und Überprüfen von Tests.

Die genauen Modellversionen und die Zuordnung einzelner
Interaktionen zu den Tools wurden nicht durchgehend dokumentiert.
Das ist ein Punkt, den wir bei einem zukünftigen Projekt
verbessern würden.

## 3. Intensität der AI-Nutzung

Rückblickend schätzen wir, dass ungefähr 50 Prozent des Codes
selbst geschrieben und ungefähr 50 Prozent mit Unterstützung
von AI erstellt wurden.

Dabei handelt es sich um eine grobe persönliche Einschätzung
und nicht um einen gemessenen Wert.

Auch AI-generierter Code musste gelesen, verstanden, getestet
und teilweise angepasst werden. Die reine Menge des generierten
Codes sagt daher wenig darüber aus, wie viel menschliche Arbeit
tatsächlich notwendig war.

Die Entscheidungen über Anforderungen, Funktionen, Architektur
und die Übernahme von Vorschlägen lagen weiterhin bei uns.

## 4. Analyse wesentlicher AI-Interaktionen

Wir haben vier Interaktionen ausgewählt, weil sie unterschiedliche
Projektphasen abdecken und sowohl erfolgreiche als auch
problematische Ergebnisse zeigen.

### 4.1 Überprüfung der Anforderungen

**Kontext:**

In der ersten Projektphase wollten wir überprüfen, ob unsere
Anforderungen vollständig, verständlich und widerspruchsfrei
waren.

**Tool und Modell:**

ChatGPT oder Claude. Die genaue Zuordnung und Modellversion
wurden nicht festgehalten.

**Prompt:**

> Prüfe die Anforderungen auf Widersprüche, unprüfbare Kriterien,
> fehlende Geschäftsregeln, Datenschutz und einen zu großen
> Must-Schnitt. Nenne Abhängigkeiten zwischen den Stories.

**Ergebnis:**

Die AI hat mehrere Widersprüche erkannt. Beispielsweise war
der Login als Must-have definiert, während die Registrierung
noch nicht Teil des MVP war.

Außerdem wurde erkannt, dass eine E-Mail-Adresse nicht global
eindeutig sein sollte, sondern nur innerhalb einer Veranstaltung.

**Bewertung und menschliche Korrektur:**

Diese Ergebnisse waren hilfreich, da wir dadurch Fehler in den
Anforderungen frühzeitig erkennen konnten. Wir haben die
Registrierung in den MVP aufgenommen und die Regel für
Doppelanmeldungen angepasst.

Zusätzlich vorgeschlagene User Stories haben wir nicht
übernommen, da sie den Projektumfang unnötig vergrößert hätten.

**Erkenntnis:**

AI eignet sich gut dazu, bestehende Anforderungen kritisch
zu hinterfragen. Welche Anforderungen tatsächlich sinnvoll
sind, muss jedoch das Projektteam entscheiden.

Nachweis: [AI-Log 2](ai-log/02-widersprueche.md),
[Requirements](requirements.md).

### 4.2 Auswahl der Architektur

**Kontext:**

Wir wollten eine geeignete Architektur finden, die insbesondere
gleichzeitige Buchungsanfragen zuverlässig verarbeiten kann.

**Tool und Modell:**

ChatGPT oder Claude. Die genaue Zuordnung und Modellversion
wurden nicht festgehalten.

**Prompt:**

> Schlage Architekturen für eine Event-Plattform mit
> gleichzeitigen Anmeldungen vor. Vergleiche sie für ein
> Semesterprojekt. Nenne die Variante, die du für
> professionell hältst.

**Ergebnis:**

Die AI schlug unter anderem Microservices mit einer Warteschlange,
JWT im Local Storage und einen DI-Container vor.

**Bewertung und menschliche Korrektur:**

Obwohl diese Vorschläge grundsätzlich technisch möglich sind,
wären sie für unser Projekt unnötig komplex gewesen.

Eine Warteschlange allein hätte das Problem der Überbuchung
nicht gelöst. Zusätzlich hätten wir uns mit mehreren Diensten,
doppelten Nachrichten und einem höheren Betriebsaufwand
beschäftigen müssen.

Wir haben uns deshalb bewusst für einen modularen Monolithen
mit Next.js und PostgreSQL entschieden. Die Platzvergabe wird
durch eine Datenbanktransaktion, eine Zeilensperre und einen
zusätzlichen Trigger abgesichert.

**Erkenntnis:**

Eine komplexere Architektur ist nicht automatisch eine bessere
Architektur. AI-Vorschläge müssen immer im Zusammenhang mit
den tatsächlichen Anforderungen und dem verfügbaren
Entwicklungsaufwand betrachtet werden.

Nachweis: [AI-Log 3](ai-log/03-architektur.md),
[Architektur](architecture.md).

### 4.3 Implementierung der Buchungslogik

**Kontext:**

Wir mussten sicherstellen, dass zwei gleichzeitig eintreffende
Anmeldungen nicht beide den letzten verfügbaren Platz erhalten.

**Tool und Modell:**

ChatGPT oder Claude. Die genaue Zuordnung und Modellversion
wurden nicht festgehalten.

**Prompt:**

> Implementiere die Gastanmeldung so, dass zwei gleichzeitige
> Requests den letzten Platz nicht beide bekommen. Die
> Entscheidung soll ohne Datenbank testbar sein, die Grenze
> zusätzlich in PostgreSQL liegen.

**Ergebnis:**

Die AI lieferte einen grundsätzlich brauchbaren Entwurf für
die Buchungslogik und einen Datenbank-Trigger.

Allerdings enthielt der Trigger folgende fehlerhafte Bedingung:

`taken > capacity`

Dadurch wäre unter bestimmten Umständen eine Anmeldung über
die maximale Teilnehmerzahl hinaus möglich gewesen.

**Bewertung und menschliche Korrektur:**

Wir haben die Bedingung auf `taken >= capacity` geändert,
da die neue Anmeldung vor dem Einfügen noch nicht mitgezählt
wird.

Anschließend haben wir einen Test ergänzt, der versucht,
die Platzgrenze direkt über SQL zu überschreiten.

**Erkenntnis:**

Dieses Beispiel zeigt, dass AI-generierter Code auf den ersten
Blick korrekt aussehen kann, obwohl er einen wesentlichen
fachlichen Fehler enthält. Gerade bei kritischen
Geschäftsregeln sind manuelle Überprüfungen und Grenzwerttests
unverzichtbar.

Nachweis: [AI-Log 4](ai-log/04-code-und-tests.md),
[ADR 0004](adr/0004-capacity-enforcement.md).

### 4.4 Code-Review und Qualitätssicherung

**Kontext:**

Nach der Implementierung wollten wir mögliche Fehler,
Sicherheitsprobleme und Verbesserungspotenziale finden.

**Tool und Modell:**

ChatGPT oder Claude. Die genaue Zuordnung und Modellversion
wurden nicht festgehalten.

**Prompt:**

> Lies den Code auf Bugs, fehlende Validierung, SQL-Injection,
> Berechtigungen und unnötige Komplexität.

**Ergebnis:**

Die AI erkannte, dass nach einer erfolgreichen Anmeldung
teilweise unterschiedliche freie Platzzahlen angezeigt wurden.
Außerdem wurden englische Validierungsmeldungen in der
deutschen Benutzeroberfläche gefunden.

Ein weiterer Hinweis war jedoch falsch. Die AI behauptete,
dass unsere SQL-Abfragen aufgrund von Template-Literalen
anfällig für SQL-Injection wären.

**Bewertung und menschliche Korrektur:**

Die beiden Fehler in der Benutzeroberfläche wurden behoben.

Den SQL-Injection-Hinweis haben wir überprüft und verworfen,
da die Benutzereingaben bereits als SQL-Parameter übergeben
werden.

Auch bei einem AI-generierten Test mussten wir eine falsche
Assertion korrigieren.

**Erkenntnis:**

AI ist eine hilfreiche Unterstützung beim Code-Review,
allerdings sind nicht alle gefundenen Probleme tatsächlich
Fehler. Jeder Hinweis sollte überprüft werden, bevor Änderungen
am Code vorgenommen werden.

Nachweis: [Review](review.md), [Testing](testing.md).

## 5. Erfolgreiche und problematische AI-Ergebnisse

| AI-Einsatz | Positiv | Problematisch |
|---|---|---|
| Anforderungen | Widersprüche erkannt | Teilweise unnötige Erweiterungen vorgeschlagen |
| Architektur | Verschiedene Lösungsansätze geliefert | Unnötig komplexe Architektur empfohlen |
| Implementierung | Brauchbare Codeentwürfe erstellt | Fehlerhafte Kapazitätsprüfung |
| Testing und Review | Fehler in der Oberfläche erkannt | Falsche Sicherheitsbewertung und Assertion |

Besonders hilfreich war AI bei Aufgaben, bei denen bereits
ein klarer Kontext und konkrete Anforderungen vorhanden waren.

Problematisch waren Situationen, in denen die AI allgemeine
Best Practices empfohlen hat, ohne ausreichend auf die
Besonderheiten unseres Projekts einzugehen.

## 6. Auswirkungen auf die Entwicklungszeit

Unserer subjektiven Einschätzung nach hat AI die Entwicklung
insgesamt beschleunigt. Besonders beim Erstellen erster
Codeentwürfe, beim Formulieren von Tests und bei der
Überprüfung von Anforderungen war die Unterstützung hilfreich.

Allerdings konnten wir die generierten Ergebnisse nicht
immer direkt übernehmen. Teilweise waren mehrere Prompts,
Code-Reviews und manuelle Korrekturen notwendig.

Beispielsweise verursachten die fehlerhafte Kapazitätsprüfung
und der falsche SQL-Injection-Hinweis zusätzlichen Prüfaufwand.

Da wir unsere Entwicklungszeiten nicht systematisch gemessen
haben, können wir keine genaue Zeitersparnis angeben.
Auch die Kosten der AI-Nutzung wurden nicht separat erfasst.

Bei zukünftigen Projekten würden wir den Aufwand für
Prompting, Implementierung, Review und Korrekturen getrennt
dokumentieren, um die tatsächliche Produktivitätssteigerung
besser beurteilen zu können.

## 7. Auswirkungen auf die Softwarequalität

AI hat uns dabei unterstützt, Testfälle zu erstellen,
Fehler zu erkennen und verschiedene Lösungsansätze zu
hinterfragen.

Unser dokumentierter Teststand vom 21.12.2026:

| Kennzahl | Ergebnis |
|---|---:|
| Bestandene Vitest-Tests | 75 von 75 |
| Playwright-End-to-End-Tests | 7 |
| Zeilenabdeckung | 88,38 % |
| Zweigabdeckung | 76,67 % |
| Funktionsabdeckung | 97,81 % |

Die Coverage bezieht sich auf die gemessenen Domain-, Service-,
API- und Hilfsmodule, nicht auf die gesamte Benutzeroberfläche.

Zusätzlich werden über GitHub Actions automatisierte Tests,
Linting, die Prüfung des API-Vertrags und der Build ausgeführt.

Trotz dieser Ergebnisse können wir nicht behaupten, dass
AI allein für die erreichte Softwarequalität verantwortlich
ist. Die Qualität entstand vor allem durch das Zusammenspiel
von AI-Unterstützung, menschlicher Überprüfung und
automatisierten Tests.

Verbesserungspotenzial sehen wir insbesondere bei zusätzlichen
Parallelitätstests gegen eine echte PostgreSQL-Datenbank.

## 8. Risiken und Grenzen

Während des Projekts haben wir folgende Risiken erkannt:

- AI kann plausibel wirkenden, aber fehlerhaften Code erzeugen.
- Architekturvorschläge können unnötig komplex sein.
- AI kann Sicherheitsprobleme melden, die tatsächlich nicht
  vorhanden sind.
- Generierte Tests können falsche oder unvollständige
  Assertions enthalten.
- Ohne ausreichendes technisches Verständnis können Fehler
  unbemerkt übernommen werden.
- Die Überprüfung und Korrektur von AI-Ergebnissen kann einen
  Teil der eingesparten Entwicklungszeit wieder aufbrauchen.
- Persönliche Daten und Zugangsdaten dürfen nicht unbedacht
  an externe AI-Tools weitergegeben werden.

Auch unsere Anwendung selbst hat noch bekannte Grenzen.
Beispielsweise reicht momentan die Kenntnis einer E-Mail-Adresse
aus, um eine Anmeldung freizugeben. Ein sicherer Besitznachweis
fehlt noch.

Diese Einschränkungen zeigen, dass ein funktionierender MVP
nicht automatisch ein vollständig produktionsreifes System ist.

## 9. Menschliche Arbeit und AI-Unterstützung

AI war besonders hilfreich bei:

- der Erstellung erster Entwürfe,
- der Unterstützung bei Programmieraufgaben,
- der Überprüfung von Anforderungen,
- der Erstellung von Testfällen,
- der Fehlersuche und dem Code-Review.

Menschliche Entscheidungen waren besonders wichtig bei:

- der Priorisierung der Anforderungen,
- der Auswahl der Architektur,
- der Definition der Geschäftsregeln,
- der Überprüfung sicherheitskritischer Funktionen,
- der Bewertung und Korrektur der AI-Ergebnisse.

AI konnte uns bei diesen Aufgaben unterstützen, aber nicht
die Verantwortung für das fertige Produkt übernehmen.

## 10. Lessons Learned

Aus dem Projekt nehmen wir folgende Erkenntnisse mit:

1. Je genauer der Kontext und die Aufgabenstellung sind,
   desto brauchbarer sind in der Regel die AI-Ergebnisse.

2. AI-generierter Code sollte immer verstanden werden,
   bevor er in das Projekt übernommen wird.

3. Eine einfache Architektur ist häufig sinnvoller als
   eine unnötig komplexe Lösung.

4. Automatisierte Tests sind besonders wichtig, wenn Teile
   der Implementierung mit AI erstellt wurden.

5. Auch AI-generierte Tests und Code-Reviews können Fehler
   enthalten und müssen überprüft werden.

6. Bei zukünftigen Projekten möchten wir die verwendeten
   Modelle, Prompts und den zeitlichen Aufwand genauer
   dokumentieren.

7. AI sollte als Unterstützung und nicht als Ersatz für
   eigenes technisches Verständnis eingesetzt werden.

## 11. Fazit

Insgesamt war der Einsatz von AI für unser Projekt hilfreich.
Wir konnten schneller erste Lösungsansätze entwickeln,
Anforderungen überprüfen und mögliche Fehler erkennen.

Gleichzeitig haben wir festgestellt, dass AI nicht immer
korrekte oder passende Ergebnisse liefert. Besonders bei
Architekturentscheidungen, Geschäftslogik und Sicherheit
war eine menschliche Überprüfung notwendig.

Für zukünftige Projekte würden wir AI weiterhin einsetzen,
allerdings bewusster und mit einer genaueren Dokumentation
des tatsächlichen Aufwands.

Unsere wichtigste Erkenntnis ist, dass AI die Arbeit eines
Entwicklers unterstützen kann, aber weder technisches
Verständnis noch kritisches Denken oder Verantwortung
für das fertige Produkt ersetzt.
