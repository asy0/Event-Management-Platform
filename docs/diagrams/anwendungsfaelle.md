# Anwendungsfälle – CatchUp

```mermaid
flowchart LR
  gast["Gast"]
  veranstalter["Veranstalter"]

  gast --- sehen["Programm und Detail sehen"]
  gast --- suchen["Nach Titel, Ort oder Art suchen"]
  gast --- anmelden["Mit Name und E-Mail anmelden"]

  veranstalter --- konto["Konto anlegen, anmelden, abmelden"]
  veranstalter --- anlegen["Termin anlegen"]
  veranstalter --- aendern["Zukünftigen Termin ändern"]
  veranstalter --- absagen["Termin absagen"]
  veranstalter --- liste["Eigene Liste lesen"]
```

| Fall | Story | Im MVP | Was ihn beendet |
|---|---|---|---|
| Programm sehen | US-01 | ja | Volle Termine bleiben sichtbar, abgesagte und vergangene nicht |
| Suchen | US-10 | ja, Should | `%` und `_` sind Zeichen, keine Muster |
| Anmelden | US-06 | ja | 201 und die neue Platzzahl |
| Nicht ein zweites Mal | US-07 | ja | 409, eine Zeile |
| Nicht über die Platzzahl | US-08 | ja | 409, auch bei direktem SQL |
| Konto | US-02 | ja | Cookie, Logout löscht es |
| Anlegen und ändern | US-03, US-04 | ja | Vergangenes und Abgesagtes ist nicht mehr editierbar |
| Absagen | US-05 | ja | Zeile bleibt, Status `cancelled` |
| Liste | US-09 | ja | Nur das eigene Konto, fremd ist 404 |

Nicht im Bild: Mail (US-12), die Warteliste und das Freigeben eines Platzes mit der E-Mail (US-11, ohne zweiten Nachweis). Siehe [mvp.md](../mvp.md).
