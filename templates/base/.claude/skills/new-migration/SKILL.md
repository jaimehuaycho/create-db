---
name: new-migration
description: Create a migration for a structural or data change and keep schema/, dictionaries and the registry in sync. Use whenever the database structure changes.
argument-hint: [change-or-sql]
---

# /new-migration

Arguments: `$ARGUMENTS`

Create a new migration for this project following the folder format.

## Step 1 — Determine the next number

List the folders in `migrations/` in alphabetical order.
The next number is the last one + 1, zero-padded (e.g. if `004_...` exists, the next is `005`).

## Step 2 — Get information

If the user didn't provide it, ask:
- What change do you want to make?
- Is there context or a reason behind the change? (to decide whether to create a README.md)

If the user passed a SQL script directly, use it as the base for `up.sql` — order and clean it up if needed.

## Step 3 — Create the folder

Name: `NNN_YYYYMMDD_HHMM_short_purpose`
- Current date and time
- Purpose in snake_case, short (3-5 words max)

```
migrations/NNN_YYYYMMDD_HHMM_short_purpose/
├── up.sql
├── down.sql
└── README.md   ← only if there's clear context
```

## Step 4 — Write up.sql

Apply the checklist:
- New NOT NULL column? → needs a DEFAULT or a prior backfill
- Dropping a column with data? → migrate the data first, then DROP
- New FK? → the referenced table must already exist

## Step 5 — Write down.sql

SQL that reverses up.sql. It must leave the DB exactly in its previous state.
Always write it, even if the user didn't ask for it.

## Step 6 — Create README.md (only if there's context)

If the migration was planned or the user explained the reason:
```markdown
# short_purpose

{1-3 lines about why, not what.}
```

If the user passed the script with no context: don't create README.md.

## Step 7 — Update schema/

Identify which `create.sql` files in `schema/` are now outdated and update them to reflect the
new state of the affected tables.

## Step 8 — Update the dictionaries

Update the `DICTIONARY.md` of every affected table.

## Step 9 — Refresh the registry

Run `npm run build`. It adds the new migration to `migrations/registry.sql`, so databases created
with `init.sql` do not run it again. Commit that file together with the migration.

## Step 10 — Show the command to apply it

```bash
npm run migrate
```
