Run the build script from the project root:

```bash
npm run build
```

Then read the generated `db-output.sql` file and report:
- How many tables/groups were included
- The final load order (useful for spotting dependency errors)
- Whether there's any `[WARN] Not found` warning in the script's output

If the user wants to use the output to initialize a DB:
```bash
psql -U user -d dbname -f db-output.sql
```

Remember that `db-output.sql` is in `.gitignore` — it's a generated file, not pushed to the repo.
