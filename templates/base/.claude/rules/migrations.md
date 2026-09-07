---
paths:
  - "migrations/**"
---

# Rules for working in migrations/

## Fundamental principle

`migrations/` is **append-only** and **immutable**. Only new folders get added, at the end.
Never edit the `up.sql` of an already-applied migration — if there's a mistake, create a new
migration that fixes it.

## Structure of each migration

Each migration is a **folder**, not a loose file:

```
migrations/
└── NNN_YYYYMMDD_HHMM_short_purpose/
    ├── up.sql      ← changes to apply (required)
    ├── down.sql    ← how to revert them (required)
    └── README.md   ← context and reason (only if it was planned or has clear context)
```

## Folder naming

```
NNN_YYYYMMDD_HHMM_short_purpose
```

- `NNN` — sequential number with leading zeros (`001`, `002`, `003`...)
- `YYYYMMDD` — creation date
- `HHMM` — creation time
- `short_purpose` — short description in `snake_case`

Examples:
- `003_20260524_1430_add_phone_to_users`
- `004_20260525_0900_create_index_orders_status`
- `005_20260526_1100_rename_column_amount_to_total`
- `006_20260527_1600_drop_deprecated_sessions`

## up.sql — the changes

SQL that transforms the DB from the previous state to the new one. This is what `npm run migrate` runs.

## down.sql — the reverse

SQL that reverses `up.sql`. It must leave the DB exactly as it was before this migration was applied.
Always write it even if it's not planned to be used — it documents the opposite effect.

## README.md — context (optional)

Only create it if the migration was **planned** or has **known context** (business decision, bug
fix, coordinated refactor). If the user passes a script with no context, generate only `up.sql`
and `down.sql`, without `README.md`.

README.md format:
```markdown
# short_purpose

{1-3 lines explaining why this change is being made, not what the SQL does.}
```

## Checklist before writing up.sql

1. Does the change affect existing data? → include `UPDATE`/backfill before the `ALTER`
2. Adding a `NOT NULL` column? → needs a `DEFAULT` or a prior backfill
3. Dropping a column with data? → migrate the data first, then `DROP`
4. New FK? → the referenced table must already exist
5. Creating an index on a large table? → consider `CREATE INDEX CONCURRENTLY`
6. Is the SQL idempotent where possible? → use `IF NOT EXISTS`, `IF EXISTS`, `CREATE OR REPLACE`

## How npm run migrate applies changes

1. Connects to the DB by reading `.env`
2. Creates the `migrations` tracking table if it doesn't exist (named to match the convention
   TypeORM/NestJS uses, no leading underscore)
3. Lists the **folders** in `migrations/` in alphabetical order
4. Runs the `up.sql` of the folders not yet registered in the `migrations` table
5. Registers each **folder name** with a timestamp once applied
6. The whole run is **one transaction** — if any migration in the batch fails, every migration
   applied earlier in that same run is rolled back too, not just the failing one

## Also update schema/

When creating a migration, also update the corresponding `create.sql` in `schema/` so it reflects
the current state. `schema/` is the current design; `migrations/` is how we got there.

## How to revert migrations (npm run rollback)

`rollback.ts` deletes each `migrations` table record and then runs its `down.sql`, in that order,
so that if a `down.sql` drops the `migrations` table itself, the transaction still closes cleanly.

```bash
# Revert the last applied migration
npm run rollback

# Revert the last N migrations (in reverse order)
npm run rollback 3
```

How it works:
1. Checks that the `migrations` table exists — if not, there's nothing to revert
2. Queries `migrations ORDER BY migration DESC` to get the last N
3. Wraps the whole batch in **one transaction**: for each one, `DELETE FROM migrations` → runs
   `down.sql`; if any step fails, everything reverted so far in that run rolls back too
4. Commits once, only after every migration in the batch reverted successfully

**`down.sql` must exist.** If it doesn't, the script stops without reverting anything.

## Common error

If `npm run migrate` says it's up to date but the changes don't show up:
```sql
DELETE FROM migrations WHERE migration = 'NNN_YYYYMMDD_HHMM_name';
```
Then run `npm run migrate` again. Or create a new migration with the missing change.
