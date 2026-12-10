# AssetHub

AssetHub is a full-stack device inventory website for creating, editing, searching, filtering, and deleting asset records.

## Stack

- Frontend: HTML, CSS, vanilla JavaScript, Vite
- Backend: Node.js 22, Express 5
- Storage: local JSON files
- API docs: Swagger UI and OpenAPI 3.1
- Deployment: Docker for the backend

## Run locally

Requirements: Node.js 22.12+ and npm.

API:

```bash
cd backend
npm install
npm run dev
```

Frontend in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Main URLs

- App: `http://localhost:5173`
- Assets API: `http://localhost:3000/api/assets`
- Health check: `http://localhost:3000/api/health`
- Swagger UI: `http://localhost:3000/api/docs`
- OpenAPI JSON: `http://localhost:3000/api/openapi.json`

## Project structure

```text
frontend/src/main.js  - UI and asset interactions
frontend/src/api.js   - REST API client
backend/server.js     - API routes and validation
backend/openapi.yaml  - API specification
backend/data/         - JSON data
docs/API.md           - detailed API documentation
```

## Asset model

```json
{
  "id": "UUID",
  "name": "Notebook 01",
  "description": "Test device",
  "type": "laptop",
  "status": "available"
}
```

Asset types: `laptop`, `monitor`, `other`  
Asset statuses: `available`, `loaned`

## Build and Docker

```bash
cd frontend
npm run build
```

The production frontend is generated in `frontend/dist/`.

```bash
cd backend
docker build -t assethub-api .
docker run --rm -p 3000:3000 -e DATA_DIR=/app/data assethub-api
```

## Verification and limitations

- Verified: frontend build passes; `/api/health` is reachable; asset API returns data.
- No automated test suite or lint script is configured.
- Persistence uses local JSON files, with no authentication or database.
- The API has no CORS policy and no concurrent-write locking.
