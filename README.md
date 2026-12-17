# Node.js API Starter

A compact full-stack learning foundation: one Express server provides CRUD resources for tickets, assets, and snippets, while a vanilla JavaScript frontend implements AssetHub. Records are stored in JSON files, with Swagger as the interactive API entry point.

## Features

- Unified CRUD for three resources: tickets, assets, and snippets.
- Field, enum, length, and Boolean validation.
- UUID-based records, seed data on first access, and atomic JSON writes through temporary files.
- Swagger UI, OpenAPI 3.1, a health endpoint, and consistent error responses.
- AssetHub frontend: name search, type filtering, creation, editing, and deletion.
- Vite proxy support for local development and Nginx proxying for containerized deployment.

## Stack

`Node.js 22` · `Express 5` · `Vanilla JavaScript` · `Vite 8` · `JSON files` · `Swagger/OpenAPI 3.1` · `Docker Compose`

## Quick Start

### Docker Compose

Run from the project root:

```bash
docker compose up --build
```

The frontend is available at `http://127.0.0.1:8080`; Nginx proxies `/api` to the backend under the same origin.

Backend data is persisted in the named `app-data` volume. Use `docker compose down` to stop the containers; add `--volumes` to remove the volume and its data.

### Local Development

Node.js 22.12+ and npm are required.

Start the backend:

```bash
cd backend
npm install
npm run dev
```

Start the frontend in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

- Application: `http://localhost:5173`
- API: `http://localhost:3000`
- Swagger UI: `http://localhost:3000/api/docs`
- OpenAPI JSON: `http://localhost:3000/api/openapi.json`

Vite proxies `/api` to the backend, so the frontend does not need an absolute API address.

## API at a Glance

| Method           | Path                                  | Purpose                           |
| ---------------- | ------------------------------------- | --------------------------------- |
| `GET`            | `/api/health`                         | Health check                      |
| `GET/POST`       | `/api/{tickets,assets,snippets}`      | List or create records            |
| `GET/PUT/DELETE` | `/api/{tickets,assets,snippets}/{id}` | Read, replace, or delete a record |
| `GET`            | `/api/docs`                           | Interactive API documentation     |
| `GET`            | `/api/openapi.json`                   | Machine-readable specification    |

Each resource has distinct fields and allowed values. The complete contract is documented in [docs/API.md](docs/API.md) and [backend/openapi.yaml](backend/openapi.yaml).

## Project Structure

```text
Node.js-API-Starter/
├── README.md
├── compose.yaml
├── backend/
│   ├── Dockerfile
│   ├── server.js
│   ├── openapi.yaml
│   ├── package.json
│   └── data/
│       ├── assets.json
│       └── snippets.json
├── docs/
│   └── API.md
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── vite.config.js
    ├── package.json
    ├── index.html
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── main.js
        ├── api.js
        ├── style.css
        ├── counter.js
        └── assets/
```

## Build and Boundaries

```bash
cd frontend
npm run build
```

The frontend bundle is written to `frontend/dist/`. The API and frontend have separate Dockerfiles.

The current implementation has no authentication, database, CORS policy, or concurrent-write locking. JSON storage is intended for local learning or simple single-process deployment. Automated tests and lint scripts are not configured.
