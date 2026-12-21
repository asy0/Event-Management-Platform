# MVP – CatchUp

Stand: 21.12.2026.

## 1. Der eine Ablauf

Eine veranstaltende Person legt ein Konto an, veröffentlicht einen Workshop und sieht danach die Person in der Liste, die sich mit Name und E-Mail angemeldet hat. Eine zweite Anmeldung mit derselben Adresse scheitert. Eine Anmeldung über die Platzzahl hinaus scheitert, auch als direktes SQL.

Das ist der vollständige, vorführbare Anwendungsfall. Alles im MVP dient diesem Ablauf oder verhindert, dass er falsch wird.

## 2. Enthalten (MVP-Kern)

| Fähigkeit | Story | Im MVP |
|---|---|---|
| Konto, Login, Logout | US-02 | ja |
| Veranstaltung anlegen | US-03 | ja |
| Zukünftige eigene Veranstaltung bearbeiten | US-04 | ja |
| Absagen, Datensatz behalten | US-05 | ja |
| Programm und Detail, volle Termine bleiben sichtbar | US-01 | ja |
| Gastanmeldung | US-06 | ja |
| Eine E-Mail pro Termin | US-07 | ja |
| Platzgrenze inklusive Trigger | US-08 | ja |
| Liste nur für die zuordnende Person | US-09 | ja |
| Suche nach Titel oder Ort, Filter nach Art | US-10 | ja, Should |
| Merkliste im Browser, ohne Konto | — | ja |
| Teilen, Weg, Anmeldeschluss, eine Frage, nur mit Link | — | ja |
| Platz nachtragen oder freigeben, Notiz, Türliste, Nachweis-Karte | — | ja |
| Preis und Homepage-Link | — | ja |

Die Suche ist die einzige Should-Funktion im MVP-Kern. Ohne sie ist das Programm ab einer Handvoll Termine nur noch eine Liste zum Durchscrollen. Sie hat keine eigene Infrastruktur.

## 3. Danach gebaut (über den Kern hinaus)

Diese Funktionen sind im Code und in den Migrationen, ändern aber den vorführbaren Kernablauf nicht. Sie sind Erweiterungen nach dem MVP-Schnitt aus Phase 1:

| Fähigkeit | Hinweis |
|---|---|
| Veranstalterprofil (Bio, Website) | `007_organizer_profile.sql`, Dashboard „Profil“ |
| Avatar am Konto | `009_organizer_avatar.sql` |
| Veranstalter folgen | Nur mit Session; Nav „Folgen“ und `/folgt` verlangen Login. Sync Browser ↔ Konto. `008_organizer_follows.sql` |
| Merkliste-Filter und ICS für Angemeldete | Monat, Tag, Kategorie, „nur noch frei“, Kalender-Export; Likes bleiben im Browser. Den Tagesfilter sieht nur eine angemeldete Person. |
| Warteliste | Voller Termin: Eintrag mit Name und E-Mail. Wird ein Platz frei, rückt die erste wartende Person nach. `010_waitlist.sql` |
| Platz selbst freigeben | Die angemeldete Person nennt ihre E-Mail. Ein zweiter Nachweis, etwa ein Link in einer Mail, ist nicht gebaut. |
| Login-Sperre | Nach fünf Fehlversuchen ist die Adresse 15 Minuten gesperrt. `011_login_lock.sql` |
| Konto löschen | Mit Passwort und zweiter Bestätigung. Eigene Termine gehen mit. |
| CSRF-Token | Schreibende Aufrufe brauchen das Cookie `catchup_csrf` und denselben Wert im Kopf. |
| Registrierungsgrenze | Zehn neue Konten pro Anschluss und Stunde, 60 insgesamt. `012_registration_limit.sql` |

## 4. Nicht enthalten

| Fähigkeit | Warum nicht jetzt |
|---|---|
| Physisches Löschen | Absage ist nachvollziehbar. Löschen würde Listen und den Hinweis „abgesagt“ zerstören. |
| Storno mit eigenem Nachweis | Freigeben geht über die E-Mail. Das beweist nicht, dass die anfragende Person die Anmeldung besitzt. |
| E-Mail-Versand | Braucht Absender, Zustellung und die Regel, dass die Anmeldung auch ohne Mail gilt. |
| Zahlung, Ticket, QR, Check-in | Anderes Produkt. |
| Teilnehmerkonten und Rollen | Widerspricht der Gastanmeldung. |
| Entwürfe | Anlegen veröffentlicht. Ein Entwurf wäre ein zweiter Status ohne Nutzer im MVP. |
| Mehrsprachigkeit, native App | Die Oberfläche ist Deutsch, die Zeiten Europe/Vienna. |

## 5. Erfolg

Das MVP ist erfüllt, wenn die Kriterien in [requirements.md](requirements.md) für US-01 bis US-09 in der laufenden Anwendung und in `npm test` nachvollziehbar sind. US-10 ist zusätzlich umgesetzt und mitgetestet.

## 6. Später

Ein Storno mit eigenem Nachweis, Mailversand, der die Anmeldung nicht zurückrollt, und ein Check-in sind weitere Erweiterungen. Sie bekommen eigene Migrationen. Das erste Schema wird dafür nicht umgebaut.
