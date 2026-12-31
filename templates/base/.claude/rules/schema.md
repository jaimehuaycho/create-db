---
paths:
  - "schema/**"
---

# Rules for working in schema/

## A schema change also needs a migration

`schema/` is the current design; databases that already exist only change through `migrations/`.
Whenever you add, alter or drop something here: create the migration (`/new-migration`), update the
table's `DICTIONARY.md`, and run `npm run build`. Skip the migration only while the change has never
been committed or applied anywhere.

## Fundamental rule for paths in init.sql

**All paths in every `init.sql` must be absolute from the project root.**

psql always resolves `\i` from its working directory (CWD), not from the directory of the file
being read. `build.ts` also resolves from the project root (`ROOT_DIR`). Both behave the same way
— that's why every path must be from the root.

```sql
-- CORRECT — path from the root
\i schema/auth/roles/create.sql
\i schema/auth/roles/data.sql

-- WRONG — path relative to the file
\i create.sql
\i ../roles/create.sql
```

The user must always be standing at the project root when using psql:
```
\cd /path/to/project
\i init.sql
```

---

## How to add a standalone table

```bash
mkdir schema/my-table
touch schema/my-table/create.sql schema/my-table/data.sql schema/my-table/init.sql
```

- `create.sql` → `CREATE TABLE` with columns, constraints, and FKs
- `data.sql` → INSERTs for initial data (roles, statuses, catalogs). If there's none, leave it commented out — the file must still exist
- `init.sql` → full paths from the project root:

```sql
-- without triggers
\i schema/my-table/create.sql
\i schema/my-table/data.sql

-- with triggers
\i schema/my-table/create.sql
\i schema/my-table/data.sql
\i schema/my-table/triggers.sql
```

- Add `\i schema/my-table/init.sql` to `schema/init.sql` in the correct position
- Create its `DICTIONARY.md` (`/new-dictionary`)

## How to add a group

```bash
mkdir schema/my-group
touch schema/my-group/init.sql
```

The group's `init.sql` lists its tables with full paths from the root: `\i schema/my-group/my-table/init.sql`. Add `\i schema/my-group/init.sql` to `schema/init.sql`.

## When to create a group vs. standalone

| Standalone | Group |
|---|---|
| Table shared across several domains (`parameters`, `tags`, `files`) | 2+ tables of the same functional domain |
| A single table in that domain | Tables that only make sense together |

## Domain grouping logic

Group by **functional responsibility**, not technical convenience.

Common groups:

| Group | Typical tables |
|---|---|
| `auth` | `users`, `roles`, `permissions`, `sessions` |
| `catalog` | `products`, `categories`, `brands` |
| `orders` | `orders`, `order_items`, `order_statuses` |
| `payments` | `payments`, `payment_methods`, `invoices` |
| `notifications` | `notifications`, `notification_types` |

A table with FKs into **two different groups** probably goes standalone, after both groups in `schema/init.sql`.

## Standard CREATE TABLE format

This is the project's own format. Every new table must follow it without exception.

### Column order (top to bottom)

```
1. PK          → first column, always
2. FKs         → as plain columns, not yet referencing anything, right after the PK
3. Attributes  → the table's own fields in logical order of importance
4. Timestamps  → created_at and updated_at at the end, always TIMESTAMPTZ
5. Constraints → PRIMARY KEY first, then each FOREIGN KEY with REFERENCES
```

### Naming

- **Tables**: `snake_case`, **plural** — they represent a collection of records (`users`, `order_items`)
- **PK**: singular table name + `_id` → `user_id`, `order_id`, `role_id`
  - If the name is long, use a shortened version that keeps the context
- **FK columns**: same format as the PK of the table they reference → `role_id`, `created_by`
- Indexes: `idx_{table}_{column}` (`idx_users_email`)
- Triggers: `trg_{table}_{description}`
- Trigger functions: `fn_{table}_{description}`
- Unique constraints: `uq_{table}_{column}` (`uq_users_email`)

### Reference example

```sql
CREATE TABLE users (
    user_id             SERIAL,
    role_id             INT             NOT NULL,                        -- role assigned to the user
    created_by          INT,                                             -- user who created it (NULL only for root)
    full_name           VARCHAR(150)    NOT NULL,                        -- user's full name
    username            VARCHAR(50)     NOT NULL UNIQUE,                 -- unique username
    email               VARCHAR(150),                                    -- email address
    password_hash       VARCHAR(255)    NOT NULL,                        -- password stored with a secure hash
    failed_attempts     SMALLINT        NOT NULL DEFAULT 0,              -- failed login attempt counter
    active              BOOLEAN         NOT NULL DEFAULT TRUE,           -- active/inactive account (never deleted)
    requires_pwd_change BOOLEAN         NOT NULL DEFAULT TRUE,           -- forces a password change on first login
    locked_until        TIMESTAMPTZ,                                     -- date and time until the account is locked
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id),
    FOREIGN KEY (role_id)    REFERENCES roles(role_id),
    FOREIGN KEY (created_by) REFERENCES users(user_id)
);
```

### Format rules

- **The PK is declared as a plain column** (`SERIAL`) without an inline `PRIMARY KEY` — the constraint goes at the end
- **FKs are declared as plain columns** (`INT`, `INT NOT NULL`) without an inline `REFERENCES` — the constraint goes at the end
- **Visual alignment**: column, type, constraints, and comment aligned with spaces for readability
- **Inline comments** (`--`) on every column that isn't self-explanatory from its name
- **Explicit `NOT NULL`** on every column that doesn't allow nulls — never assume the default
- **Timestamps**: always `TIMESTAMPTZ` (with timezone), never bare `TIMESTAMP`
- **Constraint order at the end**: `PRIMARY KEY` first, then each `FOREIGN KEY` in the same order the FK columns appear above

### Data types

| Data | Type |
|---|---|
| Auto-incrementing PK | `SERIAL` |
| FK, reference to another table | `INT` |
| Text with a known length | `VARCHAR(N)` |
| Unbounded text | `TEXT` |
| Small counter | `SMALLINT` |
| General integer | `INT` |
| Money / decimal precision | `NUMERIC(10,2)` — never `FLOAT` |
| Boolean | `BOOLEAN` — never `INT` or `CHAR` |
| Date only | `DATE` |
| Date + time + timezone | `TIMESTAMPTZ` — always this, never bare `TIMESTAMP` |
| Enumerations | catalog table with FK — never Postgres `ENUM` (hard to migrate) |

### Audit columns

Every data table (not a pure catalog) closes with:
```sql
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
```

`updated_at` is maintained with a trigger in `triggers.sql`.
If soft delete applies, add `deleted_at TIMESTAMPTZ` before `created_at`.

### Referential integrity

Choose `ON DELETE` deliberately on every FK:

- `CASCADE` → the child makes no sense without the parent (`order_items` → `orders`)
- `SET NULL` → the relationship is optional (the FK column must allow NULL)
- No clause (default `RESTRICT`) → deleting the parent is explicitly blocked

### Indexes

- The PK already creates an index automatically
- Create indexes on columns frequently used in `WHERE`, `JOIN ON`, `ORDER BY`
- Composite index when queries filter by two columns together
- Don't over-index: every index has a write cost

### Triggers

Only create `triggers.sql` if the table genuinely needs it.
Always use `CREATE OR REPLACE FUNCTION` so it's re-runnable.

---

## Table dictionary (DICTIONARY.md)

Every table folder must have a `DICTIONARY.md` alongside `create.sql`, `data.sql`, and `init.sql`.

**When to generate it**: when creating a new table or receiving an existing `create.sql`.
If working on a table that doesn't have its `DICTIONARY.md`, ask whether to generate it.

Write its content in the language noted under "Documentation language" in `.claude/CLAUDE.md` —
this instruction stays in English, but the DICTIONARY.md text itself follows that setting.

### Template

```markdown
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
- {special case or expected behavior}

## Technical notes

- {constraints, triggers, indexes relevant that aren't obvious from create.sql}
```

### Dictionary rules

- The header description explains **what the table represents**, not how it's implemented
- Columns: descriptions in **business language**, not technical ("User's role" not "FK to roles")
- Relationships: FKs only; explain the **meaning of the relationship**, not just the technical fact
- Business rules: expected behavior, edge cases, which operations are forbidden
- Technical notes: only what isn't obvious at a glance from `create.sql` (triggers, indexes, named constraints)
- If a section doesn't apply (e.g. a table with no FKs → no Relationships section), omit it entirely
