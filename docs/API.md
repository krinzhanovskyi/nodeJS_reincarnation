# API-Dokumentation

Referenz für die Express-API in [`backend/server.js`](../backend/server.js). Eine maschinenlesbare Beschreibung (OpenAPI 3.1) findest du in [`backend/openapi.yaml`](../backend/openapi.yaml).

Bei laufendem Server ist die interaktive Swagger-Dokumentation unter <http://localhost:3000/api/docs> erreichbar. Dort kannst du jeden Endpunkt mit „Try it out“ direkt ausprobieren.

## Inhalt

- [Grundlagen](#grundlagen)
- [Ressourcen und Datenmodelle](#ressourcen-und-datenmodelle)
- [Endpunkte](#endpunkte)
- [Validierungsregeln](#validierungsregeln)
- [Fehlerbehandlung](#fehlerbehandlung)
- [Persistenz und Seed-Daten](#persistenz-und-seed-daten)
- [Beispiele](#beispiele)

## Grundlagen

| Eigenschaft | Wert |
|---|---|
| Basis-URL (lokal) | `http://localhost:3000` |
| Präfix | Alle Endpunkte beginnen mit `/api` |
| Datenformat | JSON (`Content-Type: application/json`), UTF-8 |
| Max. Request-Body | 64 KB |
| Authentifizierung | keine |
| CORS | nicht aktiviert – das Frontend greift über denselben Origin zu (z. B. Nginx-Reverse-Proxy auf `/api`) |
| IDs | UUID v4, vom Server generiert |

### Umgebungsvariablen

| Variable | Standard | Beschreibung |
|---|---|---|
| `PORT` | `3000` | Port, auf dem der Server lauscht (Bindung an `0.0.0.0`) |
| `DATA_DIR` | `./data` | Verzeichnis für die JSON-Dateien (relativ zum Arbeitsverzeichnis). Wird beim Start angelegt. |

## Ressourcen und Datenmodelle

Die API stellt drei gleich aufgebaute CRUD-Ressourcen bereit. Jedes Projekt im Lernbuch verwendet genau eine davon.

| Projekt | Ressource | Basis-Pfad |
|---|---|---|
| DevBoard | Ticket | `/api/tickets` |
| AssetHub | Asset | `/api/assets` |
| CodeVault | Snippet | `/api/snippets` |

Jedes gespeicherte Objekt enthält zusätzlich das Feld `id` (String, UUID), das immer vom Server vergeben wird.

### Ticket (`/api/tickets`)

| Feld | Typ | Pflicht | Regeln |
|---|---|---|---|
| `title` | String | ja | nicht leer (nach Trim), max. 200 Zeichen |
| `description` | String | ja | darf leer sein (`""`), max. 1000 Zeichen |
| `priority` | Enum | ja | `low`, `medium`, `high` |
| `status` | Enum | ja | `todo`, `doing`, `done` |

```json
{
  "id": "3f6c2a1e-8b4d-4c2a-9f1e-2b7d5c9a0e11",
  "title": "Navigation erstellen",
  "description": "Menü entwerfen",
  "priority": "medium",
  "status": "todo"
}
```

### Asset (`/api/assets`)

| Feld | Typ | Pflicht | Regeln |
|---|---|---|---|
| `name` | String | ja | nicht leer (nach Trim), max. 200 Zeichen |
| `description` | String | ja | darf leer sein (`""`), max. 1000 Zeichen |
| `type` | Enum | ja | `laptop`, `monitor`, `other` |
| `status` | Enum | ja | `available`, `loaned` |

```json
{
  "id": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "name": "Notebook 01",
  "description": "Testgerät",
  "type": "laptop",
  "status": "available"
}
```

### Snippet (`/api/snippets`)

| Feld | Typ | Pflicht | Regeln |
|---|---|---|---|
| `title` | String | ja | nicht leer (nach Trim), max. 200 Zeichen |
| `language` | Enum | ja | `javascript`, `html`, `css`, `other` |
| `code` | String | ja | nicht leer (nach Trim), max. 10 000 Zeichen |
| `favorite` | Boolean | ja | `true` oder `false` (kein String wie `"true"`) |

```json
{
  "id": "0c9b8a7d-6e5f-4a3b-9c1d-2e3f4a5b6c7d",
  "title": "Hello world",
  "language": "javascript",
  "code": "console.log(\"Hello world\");",
  "favorite": false
}
```

## Endpunkte

`{resource}` steht für `tickets`, `assets` oder `snippets`.

| Methode | Pfad | Beschreibung | Erfolg | Fehler |
|---|---|---|---|---|
| `GET` | `/api/health` | Health-Check | `200` | – |
| `GET` | `/api/docs` | Swagger UI (HTML) | `200` | – |
| `GET` | `/api/openapi.json` | OpenAPI-Spezifikation als JSON | `200` | – |
| `GET` | `/api/{resource}` | Alle Einträge auflisten | `200` | – |
| `GET` | `/api/{resource}/{id}` | Einzelnen Eintrag lesen | `200` | `404` |
| `POST` | `/api/{resource}` | Eintrag erstellen | `201` | `400`, `413` |
| `PUT` | `/api/{resource}/{id}` | Eintrag vollständig ersetzen | `200` | `400`, `404`, `413` |
| `DELETE` | `/api/{resource}/{id}` | Eintrag löschen | `204` | `404` |

Andere Methoden (z. B. `PATCH`) oder Pfade werden mit `404 {"error":"Unknown route"}` beantwortet.

### `GET /api/health`

Prüft, ob der Server läuft. Eignet sich auch als Docker-Healthcheck.

**Antwort `200 OK`**

```json
{ "status": "ok" }
```

### `GET /api/docs` und `GET /api/openapi.json`

`/api/docs` liefert die Swagger UI, die aus [`backend/openapi.yaml`](../backend/openapi.yaml) erzeugt wird. `/api/openapi.json` liefert dieselbe Spezifikation als JSON, z. B. für Codegeneratoren oder Postman. Die Datei wird beim Serverstart eingelesen; nach Änderungen startest du den Server neu.

### `GET /api/{resource}`

Liefert alle Einträge als Array in Einfügereihenfolge. Es gibt keine Paginierung, Filterung oder Sortierung.

**Antwort `200 OK`**

```json
[
  {
    "id": "3f6c2a1e-8b4d-4c2a-9f1e-2b7d5c9a0e11",
    "title": "Navigation erstellen",
    "description": "Menü entwerfen",
    "priority": "medium",
    "status": "todo"
  }
]
```

### `GET /api/{resource}/{id}`

Liefert einen einzelnen Eintrag.

| Status | Body |
|---|---|
| `200 OK` | Das Objekt |
| `404 Not Found` | `{ "error": "Not found" }` |

### `POST /api/{resource}`

Erstellt einen neuen Eintrag. Der Body muss **alle** Felder des Modells enthalten (ohne `id`).

- Header: `Content-Type: application/json`
- Eine mitgesendete `id` wird ignoriert; der Server erzeugt immer eine neue UUID.
- Unbekannte Zusatzfelder werden stillschweigend verworfen.

**Request (Ticket)**

```json
{
  "title": "Login-Seite bauen",
  "description": "",
  "priority": "high",
  "status": "doing"
}
```

| Status | Body |
|---|---|
| `201 Created` | Das gespeicherte Objekt inkl. `id` |
| `400 Bad Request` | `{ "error": "Invalid data" }` – Validierung fehlgeschlagen |
| `400 Bad Request` | `{ "error": "Invalid request body" }` – ungültiges JSON |
| `413 Payload Too Large` | `{ "error": "Invalid request body" }` – Body grösser als 64 KB |

### `PUT /api/{resource}/{id}`

Ersetzt einen bestehenden Eintrag vollständig. Es gelten dieselben Regeln wie bei `POST` – **alle** Felder müssen mitgesendet werden (kein partielles Update). Die `id` aus der URL bleibt erhalten.

| Status | Body |
|---|---|
| `200 OK` | Das aktualisierte Objekt |
| `400 Bad Request` | `{ "error": "Invalid data" }` bzw. `{ "error": "Invalid request body" }` |
| `404 Not Found` | `{ "error": "Not found" }` |
| `413 Payload Too Large` | `{ "error": "Invalid request body" }` |

> Bei gültigem JSON wird zuerst die ID geprüft: Eine unbekannte ID ergibt `404`, auch wenn die Felder ungültig sind. Ungültiges JSON wird dagegen schon vorher mit `400` abgelehnt.

### `DELETE /api/{resource}/{id}`

Löscht einen Eintrag.

| Status | Body |
|---|---|
| `204 No Content` | kein Body |
| `404 Not Found` | `{ "error": "Not found" }` |

## Validierungsregeln

Die Validierung erfolgt bei `POST` und `PUT` und ist für alle Felder strikt:

| Regeltyp | Gilt für | Bedingung |
|---|---|---|
| Text | `title`, `name` | String, nach Trim nicht leer, max. 200 Zeichen |
| Optionaler Text | `description` | String (auch `""`), max. 1000 Zeichen – das Feld muss trotzdem vorhanden sein |
| Code | `code` | String, nach Trim nicht leer, max. 10 000 Zeichen |
| Boolean | `favorite` | echter JSON-Boolean |
| Enum | `priority`, `status`, `type`, `language` | exakt einer der erlaubten Werte (Gross-/Kleinschreibung beachten) |

Zusätzlich gilt:

- Der Body muss ein JSON-Objekt sein (kein Array, kein `null`).
- Fehlt der Header `Content-Type: application/json`, wird der Body nicht gelesen und die Anfrage mit `400 Invalid data` abgelehnt.
- Werte werden unverändert gespeichert (kein automatisches Trimmen).
- Die Antwort nennt nicht, welches Feld ungültig ist; prüfe die Eingaben deshalb bereits im Frontend.

## Fehlerbehandlung

Alle Fehler werden als JSON-Objekt mit dem Feld `error` zurückgegeben:

| Status | `error` | Ursache |
|---|---|---|
| `400` | `Invalid data` | Body verletzt die Validierungsregeln |
| `400` | `Invalid request body` | Body ist kein gültiges JSON |
| `404` | `Not found` | Keine Ressource mit dieser `id` |
| `404` | `Unknown route` | Pfad oder Methode existiert nicht |
| `413` | `Invalid request body` | Body grösser als 64 KB |
| `500` | `Internal server error` | Unerwarteter Serverfehler (Details nur im Server-Log) |

## Persistenz und Seed-Daten

- Jede Ressource wird in einer eigenen Datei gespeichert: `DATA_DIR/tickets.json`, `DATA_DIR/assets.json`, `DATA_DIR/snippets.json`.
- Existiert eine Datei noch nicht, wird sie beim ersten Zugriff mit einem Beispiel-Eintrag (Seed) angelegt.
- Schreibvorgänge erfolgen atomar (zuerst in eine `.tmp`-Datei, danach Umbenennen).
- Es gibt keine Sperren für parallele Zugriffe. Die API ist für **einen** Backend-Prozess in einer lokalen Schulungsumgebung ausgelegt.
- Zum Zurücksetzen auf die Seed-Daten löschst du die entsprechende JSON-Datei.

## Beispiele

Die Beispiele verwenden `/api/tickets`; für die anderen Ressourcen passt du Pfad und Felder an.

### curl (Bash)

```bash
# Health-Check
curl http://localhost:3000/api/health

# Alle Tickets
curl http://localhost:3000/api/tickets

# Ticket erstellen
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{"title":"Login-Seite bauen","description":"","priority":"high","status":"todo"}'

# Ticket lesen
curl http://localhost:3000/api/tickets/<id>

# Ticket ersetzen (alle Felder!)
curl -X PUT http://localhost:3000/api/tickets/<id> \
  -H "Content-Type: application/json" \
  -d '{"title":"Login-Seite bauen","description":"Formular mit Validierung","priority":"high","status":"done"}'

# Ticket löschen
curl -i -X DELETE http://localhost:3000/api/tickets/<id>
```

### PowerShell

```powershell
$body = @{ title = 'Login-Seite bauen'; description = ''; priority = 'high'; status = 'todo' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/tickets -ContentType 'application/json' -Body $body
```

### JavaScript (`fetch` im Frontend)

```js
const response = await fetch('/api/tickets', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Login-Seite bauen', description: '', priority: 'high', status: 'todo' })
});
if (!response.ok) {
  const { error } = await response.json();
  throw new Error(error);
}
const ticket = await response.json();
```
