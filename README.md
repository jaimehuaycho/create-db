# @darkj/create-db

[![CI](https://github.com/jaimehuaycho/create-db/actions/workflows/ci.yml/badge.svg)](https://github.com/jaimehuaycho/create-db/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/%40darkj%2Fcreate-db.svg)](https://www.npmjs.com/package/@darkj/create-db)
[![license](https://img.shields.io/npm/l/%40darkj%2Fcreate-db.svg)](./LICENSE)

CLI to scaffold PostgreSQL database projects with a modular, maintainable structure.

Generates a project with two independent layers:
- **`schema/`** — current design: table definitions organized by domain
- **`migrations/`** — history: incremental changes applied to existing databases

## Usage

```bash
npx @darkj/create-db
```

Prompts for a project name, whether you'll use Claude Code, and the language for user-facing docs
(English or Spanish), then scaffolds the project and installs dependencies.

## What gets generated

```
my-project-db/
├── init.sql              ← DROP ALL + reload schema (for fresh DBs)
├── README.md             ← in the language you picked
├── package.json          ← npm run build / migrate / rollback
├── tsconfig.json
├── .env.example          ← copy to .env and fill credentials
├── scripts/
│   ├── build.ts          ← merges schema/ into db-output.sql
│   ├── migrate.ts        ← applies pending migrations to an existing DB
│   └── rollback.ts       ← reverts last N applied migrations
├── schema/
│   └── init.sql          ← define your tables here
├── migrations/           ← one folder per change (up.sql + down.sql)
└── backups/              ← pg_dump outputs go here (gitignored)
```

Only `README.md` and each table's `DICTIONARY.md` follow the language you pick — everything else,
including the `.claude/` folder, is always in English.

## Available commands in the generated project

```bash
npm run build           # merge schema/ into db-output.sql (no DB needed)
npm run migrate         # apply pending migrations to an existing DB
npm run rollback        # revert last migration
npm run rollback 3      # revert last 3 migrations
```

Each run of `migrate`/`rollback` is wrapped in a single transaction — if any migration in the
batch fails, everything applied earlier in that same run is rolled back too.

## Two workflows

**Fresh database (dev, CI, new environment)**
```bash
psql -U user -d mydb -f init.sql
```

**Existing database with data**
```bash
npm run migrate
```

## Requirements

- Node.js >= 18
- PostgreSQL

## Getting started

```bash
npx @darkj/create-db

cd my-project-db
cp .env.example .env      # fill in DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
npm run build             # test with no DB needed
psql -U user -d mydb -f init.sql   # initialize a fresh DB
```

## Development

```bash
npm install
npm run build   # tsc
npm test        # vitest — template copying, placeholder substitution
```
