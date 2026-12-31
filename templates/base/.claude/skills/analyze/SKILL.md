---
name: analyze
description: Report what this database contains, its groups, relationships, catalog data, triggers and history. Use to get oriented.
---

# /analyze

Analyze this project's database following these steps in order:

1. Read `schema/init.sql` to see the global order: which groups and standalone tables exist
2. For each group, read its `init.sql` to see the tables it contains and their dependency order
3. For each table, read its `create.sql` to see column structure, types, constraints, and FKs
4. Read each `data.sql` to identify which data is catalog/initial configuration
5. Read each `triggers.sql` where it exists to understand automatic logic in the DB
6. Read `migrations/` in order to see the history of changes over time

With all that, produce a structured report that includes:

- **Summary**: what this database does, in one sentence
- **Groups and tables**: hierarchical list of groups → tables with a description of each
- **Key relationships**: the most important FKs and what they represent
- **Catalog data**: which tables have initial data and what it contains
- **Logic in the DB**: existing triggers and what they do
- **Change history**: which migrations exist and what changed in each
- **Observations**: anything noteworthy (design, dependencies, missing data, etc.)
