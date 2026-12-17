# CampusFlow Student Management

A full stack student directory built with MongoDB, Express, React, and Node.js. It includes a responsive admin dashboard, student CRUD, guest read-only access, JWT authentication, role checks, consistent API errors, Docker Compose, and a Postman collection.

## Run with Docker

Install Docker Desktop (or use a workspace with Docker Engine and Compose), then from the project root:

```bash
docker compose up --build
```

Open **http://localhost:8080**. MongoDB data is persisted in the `mongo_data` volume. Stop with `docker compose down`; `docker compose down -v` also removes the database volume.

The first API start seeds an admin account and a few sample students. Demo credentials:

- Admin: `admin@campusflow.demo` / `Campus123!`
- Guest: use **Continue as guest** (read only)

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `JWT_SECRET` in a root `.env` file before using this beyond a local demo. The guest account is a viewer and cannot create, update, or delete records.

## Run locally without Docker

Requires Node.js 20+ and MongoDB. Copy `.env.example` to `server/.env` and adjust `MONGO_URI`, then run:

```bash
npm install
npm install --prefix server
npm install --prefix client
npm run dev
```

The Vite client runs at **http://localhost:5173** and the API at **http://localhost:5000**.

## API

Base URL: `http://localhost:5000/api` (Docker: `http://localhost:8080/api`). Import [`postman/CampusFlow.postman_collection.json`](postman/CampusFlow.postman_collection.json) into Postman. Login or continue as guest first; the collection automatically stores the returned bearer token.

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/health` | Public | API and MongoDB status |
| POST | `/auth/login` | Public | Sign in with email and password |
| POST | `/auth/guest` | Public | Guest viewer session |
| GET | `/auth/me` | Signed in | Current account |
| GET | `/dashboard` | Signed in | Summary counts |
| GET | `/students?q=&page=1&limit=50` | Signed in | Search/list students |
| GET | `/students/:id` | Signed in | Get a student |
| POST | `/students` | Admin | Create student |
| PUT | `/students/:id` | Admin | Update student |
| DELETE | `/students/:id` | Admin | Delete student |

Errors use a stable JSON envelope, for example `{"success":false,"error":{"status":404,"message":"Student not found"}}`. Missing/expired credentials return 401, insufficient role returns 403, invalid fields return 400, duplicate emails return 409, unknown routes return 404, and unexpected server errors return 500.

## Configuration

`MONGO_URI`, `JWT_SECRET`, `PORT`, `CLIENT_URL`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` configure the API. The client accepts `VITE_API_URL` at build time. Docker Compose wires the client, API, and database together.
