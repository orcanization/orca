# Orca Plugin Dashboard + Fastify Backend

Dieses Repo hat jetzt eine klare Trennung zwischen Frontend/Plugin-Host und Backend:

- `app/`: Vite + Preact Dashboard Host
- `server/`: Fastify API mit read-only SQLite-Zugriff
- `plugin-sdk/`: gemeinsamer Vertrag zwischen Host und Plugins
- `plugins/example-plugin/`: Beispiel-Plugin, das Daten ueber `context.api.getData()` bezieht

## Voraussetzungen

- Node.js 20+
- Eine **existierende** SQLite-Datei mit Tabellen `users` und `tasks`

## Setup

1. Abhaengigkeiten installieren
2. DB-Pfad setzen

```bash
npm install
cp server/.env.example server/.env
```

Passe danach `server/.env` an, z. B.:

```dotenv
DB_PATH=./data/app.db
```

> Hinweis: `DB_PATH` wird relativ zum aktuellen Arbeitsverzeichnis des Server-Prozesses aufgeloest (bei `npm run ... -w @orca/server` also relativ zu `server/`).

## Entwicklung starten

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`
- API: `GET http://localhost:3001/api/data`

## Architekturfluss

1. Plugin ruft `context.api.getData()` auf.
2. Host-SDK prueft Plugin-Permission `read:data`.
3. Host-SDK ruft Backend `GET /api/data` auf.
4. Backend liest aus SQLite und filtert serverseitig nach User-Rolle.
5. Plugin rendert die gefilterten Daten.

## Sicherheit / Regeln

- Keine DB-Schema-Aenderungen
- Kein Seeding
- Keine direkten `fetch`-Aufrufe aus Plugins
- Berechtigungen werden im Host **und** im Backend erzwungen



