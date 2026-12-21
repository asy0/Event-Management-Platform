# Hosting – CatchUp

Stand: 21.12.2026. CatchUp läuft als eine Next.js-Anwendung mit PostgreSQL. Lokal reicht PGlite. Online: **Vercel + Neon**. Entscheidung: [adr/0007-vercel-neon.md](adr/0007-vercel-neon.md). C4-Container: [diagrams/kontext.md](diagrams/kontext.md).

## 1. Was laufen muss

- Anwendung: Next.js (lokal Node, online Vercel)
- Zustand: PostgreSQL (`DATABASE_URL`, bei uns Neon)
- HTTPS im Betrieb
- Geheimnisse nur als Umgebungsvariablen, nie im Repository

Personenbezogene Daten sind Namen, E-Mails und Passwort-Hashes. Für einen Verein ist ein Standort in der EU der naheliegende Ausgangspunkt. Er ersetzt keine Datenschutzprüfung.

Lokal ohne `DATABASE_URL`: PGlite (Ordner `.pglite`). Das ist kein Hosting-Angebot.

## 2. Online für die Gruppe (Vercel + Neon)

Ziel: die App öffentlich erreichbar machen, ohne eigene VM. Kostenloser Einstieg reicht für Demo und Abgabe.

| Teil | Anbieter | Rolle |
|---|---|---|
| App | Vercel Hobby | Next.js Production Build |
| Datenbank | Neon Free (EU) | PostgreSQL, schon migriert |

### Live (Stand 21.12.2026)

| | |
|---|---|
| Öffentliche URL | https://catchup-kappa.vercel.app |
| Vercel-Projekt | Team `FH-Event`, Projekt `catchup` |
| Datenbank | Neon (EU), Schema mit `npm run migrate` |
| Schutz | Vercel Authentication für Production aus (Gruppe ohne Vercel-Konto) |
| Deploy | Von Hand mit `npx vercel deploy --prod`. Das Vercel-Projekt ist nicht mit GitHub verbunden, ein Push allein veröffentlicht nicht. |

### Schritte (erneut deployen)

1. Neon-Connection-String als `DATABASE_URL` (Production, Preview, Development).
2. Im CatchUp-Ordner, Scope Team FH-Event:
   ```bash
   npx vercel login
   npx vercel link --yes --scope fh-event --project catchup
   npx vercel env add DATABASE_URL --environment production,preview,development --sensitive
   npx vercel deploy --prod --scope fh-event
   ```

Bekannte Demo-Konten gehören nicht in die Produktionsdatenbank. Öffentliche Beispieltermine kommen aus den Migrationen; Veranstalterzeilen dazu haben kein bekanntes Passwort.

### Warum nicht Cloudflare Workers

Workers + OpenNext waren ausprobiert ([adr/0006](adr/0006-cloudflare-workers.md)). Login/Autorisierung hat nicht zuverlässig funktioniert. Vercel braucht keinen Adapter und ist für Next.js der kürzere Weg – wie bei SmartTaskManager (dort Vercel + Supabase).

## 3. Andere Möglichkeiten

Kostenstand grob, Stand 18.12.2026 (Listenpreise der Free-/Einstiegstarife; ohne Steuern, ohne Überschreitung der Limits):

| | Vercel + Neon | Hetzner Cloud | Cloudflare Workers |
|---|---|---|---|
| Aufwand | Gering | VM pflegen | OpenNext + Wrangler |
| Passend für | Gruppen-Demo, Abgabe | Längerer Pilot in der EU | Optional, wenn Wrangler klappt |
| Postgres | Neon (extern) | Auf der VM | Neon + Secret |
| Kosten (Einstieg) | ca. 0 €/Monat (Vercel Hobby + Neon Free) | ab ca. 4–5 €/Monat für eine kleine CX-VM zuzüglich Speicher | ca. 0 €/Monat im Free-Tier; Postgres weiter über Neon Free bzw. bezahlt |

Für Demo und Abgabe reicht der kostenlose Einstieg. Sobald echte Anmeldedaten dauerhaft laufen, Limits und Verträge der Anbieter prüfen – Free-Tiers drosseln Compute und Speicher.

## 4. Was der Betrieb trotzdem braucht

- `DATABASE_URL` nur in der Umgebung (Vercel Env / lokal `.env`, nie committen)
- Cookie `Secure` hinter HTTPS
- Backups bzw. Neon-Branch kennen
- Keine anmeldbaren Beispielkonten in Produktion

## 5. Skripte

| Befehl | Zweck |
|---|---|
| `npm run dev` | Lokale Entwicklung (PGlite oder `DATABASE_URL`) |
| `npm run build` | Migration gegen `DATABASE_URL`, danach Next.js Production Build |
| `npm run migrate` | Schema gegen `DATABASE_URL` (Neon) |
| `npx vercel --prod` | Online-Deploy (empfohlen) |
