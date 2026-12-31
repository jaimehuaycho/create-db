---
paths:
  - "scripts/**"
  - "init.sql"
  - ".env.example"
---

# How the tooling behaves

## scripts/build.ts (`npm run build`)
- Writes `migrations/registry.sql` first, then expands `init.sql` into `db-output.sql`
- Only `\i` lines are expanded; paths are from the project root; files named `init.sql` expand recursively
- `\set` lines are left out so `db-output.sql` stays plain SQL
- A missing file fails the build and no `db-output.sql` is written

## scripts/migrate.ts (`npm run migrate`)
- Reads `.env`; values may be quoted
- Pending = folders in `migrations/` with `up.sql` whose name is not in `migrations.name`, in alphabetical order
- The whole run is one transaction, so `CREATE INDEX CONCURRENTLY` cannot be used in a migration

## scripts/rollback.ts (`npm run rollback [N]`)
- Takes the last N rows by `id` (the order they were applied); each one needs its `down.sql`

## The migrations table
Columns `id`, `timestamp`, `name`, the same as TypeORM/NestJS. `timestamp` comes from the date in the
folder name. Rows created by another tool have no folder here, so `rollback` stops on them.

## init.sql
Drops every table in the `public` schema (not functions or types), loads `schema/init.sql`, then
`migrations/registry.sql`. It stops at the first error.

Changing these files changes how everyone on the team works: log it in `.claude/context/decisions.md`.
