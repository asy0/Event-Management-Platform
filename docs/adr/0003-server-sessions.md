# ADR 0003 – Serverseitige Session statt JWT

- Status: Angenommen
- Datum: 2026-12-10

## Kontext

Veranstalter müssen sich abmelden können, und die Teilnehmerliste darf danach nicht mehr mit dem alten Nachweis lesbar sein. Ein AI-Vorschlag war ein JWT im Local Storage, weil das „bei SPAs üblich“ sei.

## Optionen

1. Zufällige Session-ID in einem `HttpOnly`-Cookie, Zeile in `sessions` mit Ablauf nach sieben Tagen.
2. JWT, vom Client gespeichert, vom Server nur signaturgeprüft.

## Entscheidung

Option 1.

Ein JWT im Local Storage ist per Skript lesbar und beim Logout nicht weg, solange es nicht abgelaufen ist. Eine Sperrliste dafür wäre wieder eine serverseitige Session. Wir speichern die Session gleich selbst. Ein neues Login löscht die bisherigen Sessions dieses Kontos. Das Cookie ist `SameSite=Lax`. `Secure` wird gesetzt, wenn der Request als HTTPS ankommt.

Es gibt kein `SESSION_SECRET` im Repository. Die ID ist 32 Byte Zufall und nur ein Verweis auf die Zeile. Wer die Zeile löscht, entwertet das Cookie.

## Begründung

Better Auth wäre sinnvoll, sobald Einladung und Passwort-Reset zum Must gehören. Die gibt es hier nicht. Bis dahin versteckt eine Bibliothek genau die Entscheidung, die erklärt werden muss: das Cookie ist eine Zeile, Logout löscht die Zeile. JWT im Local Storage löscht sie nicht.

## Konsequenzen

Jede authentifizierte Anfrage liest die Tabelle `sessions`. Das ist ein Lookup auf dem Primärschlüssel, kein Grund für einen Token-Dienst. Abgelaufene Zeilen werden beim nächsten Login mit entfernt.
