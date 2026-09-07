# {{PROJECT_NAME}}

PostgreSQL database — generated with `create-db`.
My role here is to assist with the design, organization, analysis, and evolution of this database.

---

## Documentation language

User-facing docs — `README.md` and each table's `DICTIONARY.md` — are written in **{{DOC_LANGUAGE_LABEL}}**.
Everything else (this file, `.claude/rules/`, `.claude/commands/`, code comments) stays in English,
regardless of that choice.

---

## How it works

### Two independent layers

```
schema/       → current design: which tables exist and how they're defined
migrations/   → history: what changed, in what order, already applied to real databases
```

Editing `schema/` does not affect an existing database. To change a database that has data,
a migration must always be created.

### Two workflows

| Situation | Command |
|---|---|
| Empty DB (dev, CI, new environment) | `psql -U user -d dbname -f init.sql` |
| Existing DB with real data | `npm run migrate` |

### Scripts

| Command | Does | Needs a DB |
|---|---|---|
| `npm run build` | Merges all of `schema/` into `db-output.sql`, following the `\i` recursively | No |
| `init.sql` | Drops everything + loads `schema/` from scratch | Yes |
| `npm run migrate` | Applies only the `migrations/` not yet registered in `migrations` | Yes |
| `npm run rollback [N]` | Reverts the last N migrations by running their `down.sql` (default: 1) | Yes |

### Schema structure

```
schema/
├── init.sql                  ← global order (dependencies first)
├── standalone-table/         ← table shared across several domains
│   ├── create.sql
│   ├── data.sql
│   ├── init.sql
│   └── DICTIONARY.md
└── group-name/                ← logical domain (auth, orders, catalog…)
    ├── init.sql               ← order within the group
    └── table/
        ├── create.sql
        ├── data.sql
        ├── triggers.sql       ← only if it applies
        ├── init.sql
        └── DICTIONARY.md
```

Dependency order is **always manual**. Whatever references another table goes after the referenced one.

---

## Available commands

- `/analyze` — quick analysis of the current DB (structure, relationships, catalogs, triggers)
- `/new-migration` — interactive guide to correctly create a migration
- `/new-dictionary` — generates a table's `DICTIONARY.md` from its `create.sql`
- `/build` — runs `npm run build` and explains the generated `db-output.sql`
- `/backup` — creates a DB dump with the correct name and location

---

## Backups

Dumps go in `backups/` with the format: `YYYYMMDD_HHMMSS_description.sql`

```bash
pg_dump -U user -d dbname -F p -f backups/$(date +%Y%m%d_%H%M%S)_description.sql
```

The `.sql` files inside `backups/` are in `.gitignore` — they are not pushed to the repo.

---

## Learnings from this project

<!-- Decisions, patterns, and conventions specific to this DB get added here -->
