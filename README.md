# AssetHub

Eine kleine Webanwendung zur Anzeige einer Geräteliste. Das Projekt besteht aus einem Vite-Frontend und einer REST-API mit Express. Die API speichert ihre Daten in JSON-Dateien.

## Voraussetzungen

- Node.js 20 oder neuer
- npm

## Start

Öffne zwei Terminals im Projektverzeichnis.

**Terminal 1 – API:**

```bash
cd backend
npm install
npm run dev
```

**Terminal 2 – Frontend:**

```bash
cd frontend
npm install
npm run dev
```

Öffne die von Vite im Terminal angezeigte Adresse (üblicherweise <http://localhost:5173>). Anfragen an `/api` werden automatisch an das Backend weitergeleitet.

## Nützliche Adressen

- Geräte-API: <http://localhost:3000/api/assets>
- API-Status: <http://localhost:3000/api/health>
- API-Dokumentation: <http://localhost:3000/api/docs>

Die Gerätedaten werden in `backend/data/assets.json` gespeichert. Falls die Datei noch nicht existiert, legt die API sie mit einem Beispieldatensatz an.
