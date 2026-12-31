---
name: new-table
description: Add a table or a whole schema to schema/ following the project format. Use when creating tables, or when given SQL, entities or a description to turn into the project structure.
argument-hint: [table-or-schema]
---

# /new-table

Arguments: `$ARGUMENTS` — a table name, `CREATE TABLE` statements, entity files or a description.

Read `.claude/rules/schema.md` first.

1. Get the columns, types and relationships. Ask for what is missing; do not invent business fields
2. Propose the placement (standalone or group) and the load order, and confirm when there are several tables
3. Create `create.sql`, `data.sql`, `init.sql` (and `triggers.sql` only if needed) in the project format
4. Register each `init.sql` in its group or in `schema/init.sql`, after the tables it references
5. Create each `DICTIONARY.md`
6. If any database already exists with this project, create the migration with `/new-migration`
7. Run `npm run build` and check the load order in `db-output.sql`
