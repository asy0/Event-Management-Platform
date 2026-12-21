# Review – CatchUp

Ein Durchgang über den Code, nicht eine Liste, die ungeprüft ins Repository gewandert ist. Geprüft wurden Fachlogik, Validierung, SQL, Berechtigungen, Sessions und Stellen, die komplizierter sind als die Regel.

## Befunde

### Übernommen

**Platzzahl in der Karte nach der Anmeldung.** Die API lieferte die neue Zahl, die schon gerenderte Zeile daneben zeigte die alte. Für die vorführende Person sah die Anmeldung falsch aus, obwohl die Datenbank stimmte. Die Karte übernimmt `seatsRemaining` aus der Antwort. Ein zweiter Blick im Browser: aus „8 von 12“ wurde in derselben Karte „7 von 12“, ohne eine zweite, widersprüchliche Zahl.

**Englische Browser-Validierung.** `minLength` und `type="email"` erzeugen Meldungen in der Sprache des Browsers. Auf einem englischen Browser stand „Please lengthen this text…“ in einem deutschen Formular. Die Felder setzen die Meldung selbst. Sichtbar wurde „Mindestens 2 Zeichen.“

**`taken > capacity`.** Wäre das im Trigger geblieben, wäre eine Anmeldung über der Platzzahl möglich gewesen. Geändert auf `>=`, bevor der Test als grün galt. Der Test schreibt SQL am Service vorbei und erwartet die Exception.

**Test mit dem falschen Titel.** Der Review der Tests, nicht des Produkts: die Assertion beschrieb das Fixture, nicht den Titel, den der Test gesetzt hatte. Ein grüner Lauf wäre ein falsch geschriebener Test gewesen. Die Assertion wurde geändert. Der Handler hatte das fremde Bearbeiten bereits mit 404 abgelehnt.

### Verworfen

**„Die SQL-Strings sind injizierbar, weil sie Template-Literale sind.“** Die Werte gehen als `$1`, `$2` an den Treiber. Die Spaltenliste ist eine Konstante in `event-service.ts`, kein Feld aus dem Request. Ein echtes Risiko wäre gewesen, `q` unescaped in `ILIKE` zu hängen: `%` hätte dann jeden Titel getroffen. `likeContains` maskiert `%`, `_` und `\`. Der Test mit `q=%` erwartet nur den Titel, der ein Prozentzeichen enthält.

**„Fremde Listen sollen 403 sein.“** 403 sagt: der Termin existiert, du darfst ihn nicht sehen. 404 sagt dasselbe wie „gibt es nicht“. Für eine Teilnehmerliste ist das die kleinere Auskunft. Die Anforderung bleibt, dass die fremde Person die Adressen nicht sieht. Das prüft der Test.

**„Eine Warteschlange würde die Überbuchung professioneller lösen.“** Steht auch in [ai-usage.md](ai-usage.md). Hier als Review-Ergebnis: abgelehnt, weil sie die Atomarität aufgibt.

### Gesehen und gelassen

**HTTP 200 auf der Nicht-gefunden-Seite.** Der Seitenrumpf kann durch Streaming schon begonnen haben, bevor `notFound()` läuft. Der sichtbare Text ist die Nicht-gefunden-Seite, nicht der abgesagte Termin. `GET /api/v1/events/:id` antwortet mit 404. Kein Datenleck. Eine eigene Statuszeile nur für das Streaming lohnt die Komplexität im MVP nicht.

**Entwicklungsabzeichen von Next.js.** Liegt in `next dev` über einer Ecke. Nicht im Produktionsbuild, nicht unser Markup.

**Login-Sperre.** Nach fünf Fehlversuchen ist die Adresse 15 Minuten gesperrt, auch wenn dazu kein Konto existiert. Das bremst wiederholtes Raten. Wer die Adresse kennt, kann ein Konto damit für diese Zeit aussperren. Das bleibt offen.

## Ergebnis

Keine offene Lücke bei Doppelanmeldung, Platzzahl, fremder Liste oder Passwort in der Antwort. Die beiden sichtbaren Fehler an der Oberfläche sind behoben und im Browser noch einmal angesehen worden.
