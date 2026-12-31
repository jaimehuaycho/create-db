---
name: backup
description: Create a dump of the database in backups/
disable-model-invocation: true
argument-hint: [description]
---

# /backup

Arguments: `$ARGUMENTS` (short description; ask if empty)

Create a database backup in the `backups/` directory.

First read `.env` to get the credentials (DB_HOST, DB_PORT, DB_USER, DB_NAME).

If no description was given, ask for a short one of the backup (e.g. "before_migration_005", "pre_launch", "post_seed").

Then show the exact command to run:

```bash
pg_dump -U {DB_USER} -h {DB_HOST} -p {DB_PORT} -d {DB_NAME} -F p \
  -f backups/$(date +%Y%m%d_%H%M%S)_{description}.sql
```

The name format is: `YYYYMMDD_HHMMSS_description.sql`

Remember that the `.sql` files inside `backups/` are in `.gitignore` — they are not pushed to the repo.
The `backups/` directory itself is tracked (thanks to the `.gitkeep`).

After running the command, verify the file exists and show its size.
