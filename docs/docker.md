# Docker local setup

Prereqs: Docker Desktop (or similar) running on your Mac.

1) Copy `.env.example` to `.env` and set real values as needed (`OPENAI_API_KEY`, etc.).
2) Build and start the stack (app + Postgres):
```bash
docker-compose up --build
```
3) App runs on http://localhost:5000 and talks to Postgres on `db:5432` (`DATABASE_URL` already set in `docker-compose.yml`).

Notes:
- `DISABLE_REPLIT_AUTH=true` + `DEMO_MODE=true` bypass Replit OIDC; remove those and supply Replit env vars if you want real auth.
- Containers use `NODE_ENV=development` to keep the in-memory session store; switch to `production` once your Postgres `sessions` table exists.
- Data persists in the `pgdata` volume; remove it to reset the DB: `docker volume rm researchnavigatorrepo_pgdata`.
