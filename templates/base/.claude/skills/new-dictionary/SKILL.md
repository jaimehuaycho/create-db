---
name: new-dictionary
description: Generate or update a table's DICTIONARY.md from its create.sql. Use when a table is created or changed.
argument-hint: [table]
---

# /new-dictionary

Arguments: `$ARGUMENTS`

Generate the DICTIONARY.md file for a table in this project.

If the user didn't specify which table, ask which one.

Then:
1. Read that table's `create.sql` to get columns, types, constraints, and FKs
2. Read `data.sql` to understand what initial data it holds (useful for business rules)
3. If `triggers.sql` exists, read it to document it under Technical notes

Write the DICTIONARY.md content in the language noted under "Documentation language" in
`.claude/CLAUDE.md` — these instructions stay in English, but the generated file follows that setting.

Generate the `DICTIONARY.md` following exactly this template:

---

# {table_name}

{1-2 line description: what this table represents in the business domain.}

## Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| {col}  | {type} | YES/NO | {default or —} | {description in business language} |

## Relationships

| Column | Reference | Description |
|--------|-----------|--------------|
| {fk_col} | {table.col} | {what this relationship means in the business} |

## Business rules

- {rule or constraint relevant to the business}

## Technical notes

- {constraints, triggers, indexes relevant that aren't obvious from create.sql}

---

Rules when generating:
- Descriptions always in business language, not technical
- If a section doesn't apply (no FKs, no special rules), omit it entirely
- The row order in Columns must follow the same order as in create.sql
- Save it to: schema/{group-if-applicable}/{table}/DICTIONARY.md
