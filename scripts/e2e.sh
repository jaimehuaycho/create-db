#!/usr/bin/env bash
# Genera un proyecto desde el paquete empaquetado y lo prueba.
# Los pasos con base de datos solo corren si PGHOST está definido (usa PGUSER, PGPASSWORD, PGDATABASE).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cd "$ROOT"
TARBALL="$(npm pack --silent --pack-destination "$WORK" | tail -1)"
npm install --silent --prefix "$WORK/cli" "$WORK/$TARBALL"

cd "$WORK"
node -e "require('$WORK/cli/node_modules/@darkj/create-db/dist/generator')
  .generateProject({ projectName: 'demo', targetDir: '$WORK/demo', withClaude: true, language: 'en' })
  .catch((e) => { console.error(e); process.exit(1); })"

cd "$WORK/demo"
test -f .gitignore
npx tsc --noEmit
npm run build

mkdir migrations/001_20260101_0000_create_items
echo 'CREATE TABLE items (item_id SERIAL PRIMARY KEY);' > migrations/001_20260101_0000_create_items/up.sql
echo 'DROP TABLE items;' > migrations/001_20260101_0000_create_items/down.sql
npm run build
grep -q 001_20260101_0000_create_items migrations/registry.sql

if [ -z "${PGHOST:-}" ]; then
  echo "PGHOST no definido: se omiten las pruebas con base de datos"
  exit 0
fi

cat > .env <<ENV
DB_HOST=$PGHOST
DB_PORT=${PGPORT:-5432}
DB_NAME=$PGDATABASE
DB_USER=$PGUSER
DB_PASSWORD="$PGPASSWORD"
ENV

npm run migrate
npm run rollback
npm run migrate
# Columnas compatibles con TypeORM
psql -v ON_ERROR_STOP=1 -c 'SELECT id, "timestamp", name FROM migrations'
psql -f init.sql
npm run migrate | grep -q "Nothing to migrate"
psql -v ON_ERROR_STOP=1 -f db-output.sql
npm run migrate | grep -q "Nothing to migrate"
