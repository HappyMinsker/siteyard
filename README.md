# SiteYard — demo stack (DaniiT)

Mini **desk chantier** pour illustrer le stack demandé sur les mandats de reprise / accompagnement :

**React · Vite · TypeScript · Node.js · Prisma · PostgreSQL · REST · Git · Docker Compose**

Ce n’est pas un ERP BTP : c’est une démo courte, lisible, démarrable en une commande.

## Quick start (Docker)

```bash
docker compose up --build
```

- UI : http://localhost:5173  
- API : http://localhost:4000/health  
- Exemples REST : `GET /api/projects`, `PATCH /api/tasks/:id`

Au démarrage, l’API applique les migrations Prisma et seed deux chantiers de démo (idempotent si déjà peuplé).

## Dev local (sans rebuild front)

```bash
cp .env.example .env
docker compose up -d db
cd apps/api && npm install && npx prisma migrate deploy && npx prisma generate
DATABASE_URL=postgresql://siteyard:siteyard@localhost:5432/siteyard?schema=public npm run prisma:seed
DATABASE_URL=postgresql://siteyard:siteyard@localhost:5432/siteyard?schema=public npm run dev

# autre terminal
cd apps/web && npm install && npm run dev
```

## Structure

```
apps/api   Express + Prisma + Zod validation
apps/web   Vite + React (TS)
docker-compose.yml
```

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Healthcheck |
| GET | `/api/projects` | Liste chantiers + tâches |
| GET | `/api/projects/:id` | Détail |
| POST | `/api/projects` | Création |
| PATCH | `/api/tasks/:id` | Change statut tâche (`TODO` → `DOING` → `DONE`) |

## Notes

- Démo publiée pour montrer le stack ; adaptée comme point de départ d’un audit / reprise.
- Auteur : DaniiT (HappyMinsker).
