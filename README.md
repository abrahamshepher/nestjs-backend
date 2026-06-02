# Full-stack starter

A monorepo with a NestJS API and a Next.js frontend.

| Part         | Stack                                                           | Port |
| ------------ | -------------------------------------------------------------- | ---- |
| `backend/`   | NestJS 11, Drizzle ORM, PostgreSQL, Zod validation             | 3001 |
| `frontend/`  | Next.js 16 (App Router), TypeScript, Tailwind, React Hook Form, Zod | 3000 |

The backend exposes a basic `User` entity (`id` UUID + `email`, plus timestamps).
The frontend renders a form (React Hook Form + Zod) to create users and lists them.

## Prerequisites

- Node.js 20+
- Docker (for Postgres) — or your own Postgres instance

## Getting started

### 1. Start Postgres

```bash
docker compose up -d
```

This starts Postgres on `localhost:5432` with database `app` (user/password `postgres`/`postgres`).

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # already created for you
npm run db:migrate          # apply migrations to the database
npm run start:dev           # API on http://localhost:3001
```

Drizzle scripts:

| Script               | What it does                                        |
| -------------------- | --------------------------------------------------- |
| `npm run db:generate`| Generate a new SQL migration from `src/db/schema.ts`|
| `npm run db:migrate` | Apply pending migrations                            |
| `npm run db:push`    | Push the schema directly (handy for prototyping)    |
| `npm run db:studio`  | Open Drizzle Studio                                 |

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # already created for you
npm run dev                  # app on http://localhost:3000
```

## API

| Method   | Path          | Body              | Description          |
| -------- | ------------- | ----------------- | -------------------- |
| `GET`    | `/users`      | —                 | List all users       |
| `GET`    | `/users/:id`  | —                 | Get one user         |
| `POST`   | `/users`      | `{ "email": "" }` | Create a user        |
| `DELETE` | `/users/:id`  | —                 | Delete a user        |

Request bodies are validated with Zod via a custom `ZodValidationPipe`.
