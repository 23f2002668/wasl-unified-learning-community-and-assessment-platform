# WASL — Unified Learning, Community and Assessment Platform

Developer: **SHAHZADA MOON**

## Overview

WASL combines a React + Tailwind CSS frontend (`client/src`) with a modular Node.js + Express + TypeORM + PostgreSQL REST API backend (`server/src/` + `server.ts`).

When PostgreSQL environment variables (`SQL_HOST`, `SQL_USER`, `SQL_DB_NAME`) are configured, TypeORM initializes against PostgreSQL and creates all database tables programmatically from entity definitions (no manual SQL table creation). If PostgreSQL is not configured, the server automatically starts with a relational in-memory store seeded with sample WASL data so local previews and API testing work immediately.

## Architecture

```text
/
├── server.ts                      # Express + Vite server entry point (port 3000)
├── server/src/
│   ├── config/
│   │   ├── env.ts                 # Typed environment loader
│   │   ├── cache.ts               # TTL cache adapter (Redis-ready / memory fallback)
│   │   └── dataSource.ts          # TypeORM PostgreSQL DataSource
│   ├── entities/                  # 13 TypeORM entities (PK/FK, unique constraints, indexes)
│   │   ├── Role.ts
│   │   ├── User.ts
│   │   ├── UserProfile.ts
│   │   ├── Category.ts
│   │   ├── Assessment.ts          # Core business entity
│   │   ├── Question.ts
│   │   ├── QuestionOption.ts
│   │   ├── AssessmentAttempt.ts
│   │   ├── Answer.ts
│   │   ├── Notification.ts
│   │   ├── Job.ts
│   │   ├── Candidate.ts
│   │   └── AuditLog.ts
│   ├── db/
│   │   ├── password.ts            # scrypt password hashing & timing-safe verification
│   │   ├── store.ts               # Repository abstraction (PostgreSQL TypeORM & in-memory)
│   │   ├── seed.ts                # Idempotent initial seed data
│   │   └── types.ts               # Shared domain types & DTO helpers
│   ├── middlewares/
│   │   ├── auth.middleware.ts     # JWT Bearer authentication
│   │   ├── rbac.middleware.ts     # API-level role enforcement
│   │   ├── validate.middleware.ts # Zod payload/query validation
│   │   └── error.middleware.ts    # Centralized sanitized error handling
│   ├── services/                  # Business logic layer
│   ├── controllers/               # HTTP request/response handlers
│   ├── routes/                    # REST route definitions mounted under /api
│   └── app.ts                     # Express application setup
├── src/                           # Existing React + Tailwind CSS frontend (preserved)
├── README.md
└── ai_usage.md
```

## Roles & RBAC

| Role | Description | Key API Permissions |
| --- | --- | --- |
| `ADMIN` | Platform superuser | Full user governance, role/status updates, categories, audit logs, analytics, assessments, HR |
| `EDUCATOR` | Content creator (Role Type A) | Create, edit, archive, and delete assessments they own; add questions; inspect attempts on owned assessments |
| `HR` | Talent partner | Manage job postings, view candidates, update hiring pipeline stages |
| `STUDENT` | Learner (Role Type B) | Browse/search published assessments, start & submit attempts, view own scores and notifications |

Public self-registration supports `STUDENT`, `EDUCATOR`, and `HR`; `ADMIN` accounts cannot be self-assigned via registration.

## Database Entities (TypeORM)

Core 10 WASL tables:
1. `roles` (`name` unique)
2. `users` (`email` unique, `password_hash`, `role_id` FK, `status`)
3. `user_profiles` (`user_id` unique FK 1:1)
4. `categories` (`name` unique)
5. `assessments` (core entity: `title`, `description`, `type`, `difficulty`, `category_id` FK, `owner_id` FK, `status`, `capacity`, `attempt_limit`, `time_limit_minutes`, `start_at`, `end_at`, `media_url`)
6. `questions` (`assessment_id` FK, `prompt`, `question_type`, `points`, `position`)
7. `question_options` (`question_id` FK, `option_text`, `position`, `is_correct` withheld from learner API responses)
8. `assessment_attempts` (unique `(assessment_id, student_id, attempt_number)`)
9. `answers` (unique `(attempt_id, question_id)`)
10. `notifications` (indexed on `(recipient_id, is_read)`)

Additional operational tables:
11. `jobs`
12. `candidates`
13. `audit_logs`

## REST API Endpoints

### Health
- `GET /api/health`

### Authentication & Profile
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` *(auth)*
- `PATCH /api/auth/me` *(auth)*

### Categories
- `GET /api/categories`
- `POST /api/categories` *(ADMIN)*

### Assessments (Core Entity)
- `GET /api/assessments` *(supports `q`, `category`, `type`, `difficulty`, `status`, `availability`, `dateFrom`, `dateTo`, `sort`, `order`, `page`, `limit`, `mine`)*
- `GET /api/assessments/:id` *(strips `isCorrect` for non-owners/learners)*
- `POST /api/assessments` *(EDUCATOR, ADMIN)*
- `PUT /api/assessments/:id` *(owner EDUCATOR, ADMIN)*
- `DELETE /api/assessments/:id` *(owner EDUCATOR, ADMIN; blocked if attempts exist)*
- `POST /api/assessments/:id/questions` *(owner EDUCATOR, ADMIN)*
- `POST /api/assessments/:id/attempts` *(STUDENT)*
- `GET /api/assessments/:id/attempts` *(owner EDUCATOR, ADMIN)*

### Attempts
- `GET /api/attempts/me` *(STUDENT)*
- `POST /api/attempts/:attemptId/submit` *(STUDENT owner)*

### Notifications
- `GET /api/notifications` *(auth)*
- `PATCH /api/notifications/:id/read` *(auth owner)*

### HR
- `GET /api/hr/jobs` *(HR, ADMIN)*
- `POST /api/hr/jobs` *(HR, ADMIN)*
- `GET /api/hr/candidates` *(HR, ADMIN)*
- `PATCH /api/hr/candidates/:id/stage` *(HR, ADMIN)*

### Admin
- `GET /api/admin/users` *(ADMIN)*
- `PATCH /api/admin/users/:id/role` *(ADMIN)*
- `PATCH /api/admin/users/:id/status` *(ADMIN)*
- `GET /api/admin/audit` *(ADMIN)*
- `GET /api/admin/analytics` *(ADMIN)*

## Local PostgreSQL Setup

Set these variables in your environment (see `.env.example`):

```env
SQL_HOST=127.0.0.1
SQL_PORT=5432
SQL_USER=postgres
SQL_PASSWORD=<your-password>
SQL_DB_NAME=wasl
SQL_SSL=false
DB_SYNCHRONIZE=true
REDIS_URL=redis://localhost:6379
CORS_ORIGINS=http://localhost:5173
```

| Variable | Default | Notes |
| --- | --- | --- |
| `SQL_PORT` | `5432` | Postgres default (`6543` pooled / `5432` direct on Supabase; `5432` on Neon) |
| `SQL_SSL` | `false` | `false` for localhost, `true` for managed Postgres (Railway, Render, Supabase, Neon) |
| `DB_SYNCHRONIZE` | `true` (dev) / `false` (prod) | Auto-creates tables from TypeORM entities in dev; forced `false` in production |
| `REDIS_URL` | `redis://localhost:6379` | Local Redis default; use full `redis://` or `rediss://` URL for managed providers |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated origins (the integrated full-stack server also allows `localhost:3000` automatically) |

Then start the full-stack app:

```bash
npm install
npm run dev
```

Demo accounts seeded automatically when the database is empty (for local development only):
- `admin@wasl.app` (`ADMIN`)
- `educator@wasl.app` (`EDUCATOR`)
- `hana@techcorp.io` (`HR`)
- `amina@wasl.app` (`STUDENT`)

Default local seed password can be overridden with the `SEED_DEMO_PASSWORD` environment variable.
