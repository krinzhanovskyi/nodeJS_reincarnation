# Node.js – Modern Web Development: API-Starter

Der Starter enthält die vorbereitete Express-API für **DevBoard**, **AssetHub** und **CodeVault**. Wähle im Lernbuch ein Projekt. Du verwendest nur den passenden Endpunkt; Frontend, Dockerfiles, Nginx-Konfiguration und Compose-Datei erstellst du selbst.

## Projektstruktur

```text
.
├── backend/
│   ├── openapi.yaml     # OpenAPI-3.1-Spezifikation (Quelle der Swagger UI)
│   ├── package.json     # Abhängigkeiten und npm-Skripte
│   └── server.js        # Express-API (alle Endpunkte)
├── docs/
│   └── API.md           # Ausführliche API-Dokumentation
└── README.md
```

## Voraussetzungen

- Node.js 20 oder neuer (empfohlen: aktuelle LTS-Version)
- npm

## Start

1. Öffne den Ordner in VS Code.
2. `cd backend`
3. `npm install` (erzeugt `package-lock.json`; committe diese Datei).
4. `npm run dev` (Neustart bei Codeänderungen) – oder `npm start` ohne Watch-Modus.
5. Teste <http://localhost:3000/api/health> im Browser. Erwartet: `{"status":"ok"}`.
6. Öffne <http://localhost:3000/api/docs> für die interaktive Swagger-Dokumentation.

### Konfiguration

| Variable | Standard | Beschreibung |
|---|---|---|
| `PORT` | `3000` | Port der API |
| `DATA_DIR` | `./data` | Speicherort der JSON-Dateien (relativ zum Arbeitsverzeichnis) |

## API-Vertrag

> Die vollständige Referenz mit Validierungsregeln, Fehlercodes und Beispielen steht in [docs/API.md](docs/API.md). Interaktiv testen kannst du alle Endpunkte in der Swagger UI unter `/api/docs`; sie wird aus [backend/openapi.yaml](backend/openapi.yaml) erzeugt. Änderst du die API, passe auch diese Datei an.

### Ressourcen

| Projekt | URL | Felder (neben servergenerierter `id`) |
|---|---|---|
| DevBoard | `/api/tickets` | `title` (String), `description` (String, darf leer sein), `priority` (`low`/`medium`/`high`), `status` (`todo`/`doing`/`done`) |
| AssetHub | `/api/assets` | `name` (String), `description` (String, darf leer sein), `type` (`laptop`/`monitor`/`other`), `status` (`available`/`loaned`) |
| CodeVault | `/api/snippets` | `title` (String), `language` (`javascript`/`html`/`css`/`other`), `code` (String), `favorite` (Boolean) |

Alle Felder sind Pflichtfelder. `title`, `name` und `code` dürfen nicht leer sein. Maximale Länge: `title`/`name` 200, `description` 1000, `code` 10 000 Zeichen.

### Endpunkte

`{resource}` steht für `tickets`, `assets` oder `snippets`.

| Methode | Pfad | Request-Body | Erfolg | Fehler |
|---|---|---|---|---|
| `GET` | `/api/health` | – | `200` `{"status":"ok"}` | – |
| `GET` | `/api/docs` | – | `200` Swagger UI | – |
| `GET` | `/api/openapi.json` | – | `200` OpenAPI-Spezifikation | – |
| `GET` | `/api/{resource}` | – | `200` Array | – |
| `GET` | `/api/{resource}/{id}` | – | `200` Objekt | `404` |
| `POST` | `/api/{resource}` | alle Felder ohne `id` | `201` Objekt | `400` |
| `PUT` | `/api/{resource}/{id}` | alle Felder ohne `id` | `200` Objekt | `400`, `404` |
| `DELETE` | `/api/{resource}/{id}` | – | `204` ohne Body | `404` |

- Setze bei `POST` und `PUT` den Header `Content-Type: application/json`.
- `PUT` ersetzt den Eintrag vollständig: Sende immer **alle** Felder mit.
- Fehler werden als JSON zurückgegeben, z. B. `{"error":"Invalid data"}` (ungültige Daten, `400`) oder `{"error":"Not found"}` (unbekannte ID, `404`).
- CORS ist nicht aktiviert. Das Frontend ruft die API über denselben Origin auf (z. B. Nginx leitet `/api` an das Backend weiter).

### Beispiel

```bash
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{"title":"Login-Seite bauen","description":"","priority":"high","status":"todo"}'
```

## Datenhaltung

Daten werden unter `DATA_DIR` (Standard: `./data` relativ zum Arbeitsverzeichnis) als einzelne JSON-Dateien gespeichert (`tickets.json`, `assets.json`, `snippets.json`). Fehlt eine Datei, wird sie beim ersten Zugriff mit einem Beispiel-Eintrag angelegt. Im Container setzt du `DATA_DIR=/app/data` und bindest ein Volume ein.

Der Starter ist für eine lokale Schulungsumgebung mit einem Backend-Prozess gedacht, nicht für einen öffentlich zugänglichen Mehrbenutzerbetrieb. Keine personenbezogenen Daten erfassen.

## Deine Aufgabe

Erstelle das Frontend und die Containerkonfiguration anhand des Lernbuches. Lies und erkläre die API, ohne sie vollständig nachprogrammieren zu müssen.
