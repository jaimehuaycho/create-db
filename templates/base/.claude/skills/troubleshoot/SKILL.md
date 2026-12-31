---
name: troubleshoot
description: Diagnose a failing npm run migrate, rollback, build or init.sql. Use when any of them errors or the database does not match schema/.
argument-hint: [error]
---

# /troubleshoot

Arguments: `$ARGUMENTS` — the error message, if there is one.

Diagnose first. Do not change the database or delete rows without the user's approval.

| Symptom | Likely cause | What to do |
|---|---|---|
| `migrate`: column or table already exists | The database already has the change (stale `registry.sql`, or applied by hand) | Confirm it really has the whole change, then record it (below) |
| `migrate` says nothing to do but a change is missing | Recorded without being run | Write a new migration with what is missing |
| `migrate` fails on one migration | Bad SQL or existing data breaks a constraint | The whole run was rolled back. Fix the data, or fix `up.sql` only if it was never committed |
| `rollback`: no down.sql | Missing file, or the row belongs to another tool (TypeORM) | Add `down.sql`, or leave that row to its tool |
| `build`: files not found | Wrong `\i` path | Paths start at the project root |
| `init.sql` stops midway | Load order: a referenced table comes later | Reorder the `init.sql` files |

To record a change the database already has:
```sql
INSERT INTO migrations ("timestamp", name) VALUES (0, 'NNN_YYYYMMDD_HHMM_name');
```
To see what is recorded:
```sql
SELECT id, name FROM migrations ORDER BY id;
```
