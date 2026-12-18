# ADR 0006 – Online-Betrieb über Cloudflare Workers und externes PostgreSQL

- Status: Ersetzt durch [adr/0007-vercel-neon.md](0007-vercel-neon.md)
- Datum: 18.12.2026
- Ersetzt am: 18.12.2026

## Kontext

CatchUp soll für die Gruppe online erreichbar sein, ohne eigene VM. Geprüft wurde Cloudflare Workers mit OpenNext plus externes PostgreSQL (Neon).

## Entscheidung (ursprünglich)

Workers + OpenNext, `DATABASE_URL` als Wrangler-Secret, Migrate gegen Neon.

## Warum ersetzt

Der Wrangler-Login und die Autorisierung im Browser sind in der Praxis gescheitert. Für die Abgabe reicht ein einfacherer Host. Vercel + bestehendes Neon erfüllt dieselbe Architektur ohne Adapter. Details: ADR-0007.

Die OpenNext-/Wrangler-Dateien bleiben optional im Repository.
