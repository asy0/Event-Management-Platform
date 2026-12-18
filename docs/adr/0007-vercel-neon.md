# ADR 0007 – Online-Betrieb über Vercel und Neon

- Status: Angenommen
- Datum: 18.12.2026
- Ersetzt: [adr/0006-cloudflare-workers.md](0006-cloudflare-workers.md) für den Gruppen-Online-Pfad

## Kontext

CatchUp braucht eine öffentlich erreichbare Demo. PostgreSQL steht bereits bei Neon (Migrationen eingespielt). Cloudflare Workers mit OpenNext und Wrangler-Login haben in der Praxis nicht funktioniert (Auth-Fehler, hängende Autorisierung). Die Architektur (modularer Monolith, `for update`, Trigger) darf sich nicht ändern – nur der Host der Next.js-App.

## Entscheidung

**Vercel** hostet die Next.js-App. **Neon** bleibt die PostgreSQL-Datenbank. `DATABASE_URL` wird als Environment Variable in Vercel gesetzt. Schema weiter mit `npm run migrate` gegen Neon.

Cloudflare-Workers-Dateien (`wrangler.jsonc`, OpenNext-Scripts) bleiben im Repo als optionaler Pfad, sind aber nicht mehr der empfohlene Online-Weg.

## Begründung

- Next.js und Vercel passen nativ zusammen; kein OpenNext-Adapter, kein Wrangler-OAuth.
- Dieselbe Kombination nutzen Semesterprojekte wie SmartTaskManager (dort Supabase statt Neon).
- Neon ist schon eingerichtet; ein zweiter DB-Anbieter wäre unnötig.
- Die Schichten der App ändern sich nicht.

## Konsequenzen

- Deploy: Vercel-Projekt `catchup` im Team `FH-Event`, Env `DATABASE_URL`, Production-Deploy.
- Öffentliche URL (18.12.2026): https://catchup-kappa.vercel.app — Vercel Authentication für die Demo ausgeschaltet.
- EU: Neon in `eu-central-1`; Vercel-Build kann in einer anderen Region laufen, die Daten bleiben in Neon.
- Free-Tier-Limits gelten für Demo und Abgabe; für Dauerbetrieb mit echten Anmeldedaten Backups und Verträge prüfen.
- OpenNext/Wrangler bleiben optional im Repo, ohne empfohlene Nutzung.
