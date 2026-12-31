export type Language = 'en' | 'es';

// The generated project's top-level README — the one thing (along with each table's
// DICTIONARY.md) that follows the language picked at scaffold time. Everything else
// the CLI generates, including .claude/, stays in English regardless of this choice.
export function buildReadme(projectName: string, language: Language): string {
    return language === 'es' ? buildSpanish(projectName) : buildEnglish(projectName);
}

function buildEnglish(projectName: string): string {
    return `# ${projectName}

PostgreSQL database project generated with [create-db](https://www.npmjs.com/package/@darkj/create-db).

## Structure

- \`schema/\` — current design: table definitions organized by domain
- \`migrations/\` — history: incremental changes applied to existing databases

## Commands

| Command | Does | Needs a DB |
|---|---|---|
| \`npm run build\` | Merges \`schema/\` into \`db-output.sql\` | No |
| \`npm run migrate\` | Applies pending migrations | Yes |
| \`npm run rollback [N]\` | Reverts the last N migrations (default 1) | Yes |

## Two workflows

**Fresh database (dev, CI, new environment)**
\`\`\`bash
psql -U user -d dbname -f init.sql
\`\`\`

**Existing database with data**
\`\`\`bash
npm run migrate
\`\`\`

## Working with migrations

Every change goes in two places: a new migration and \`schema/\`. Then run \`npm run build\` and
commit everything, including \`migrations/registry.sql\`.

- A database created with \`init.sql\` already has every change. \`init.sql\` records the existing
  migrations as applied without running them, so \`npm run migrate\` only applies newer ones
- \`init.sql\` deletes all tables and their data
- If \`migrate\` fails, nothing from that run is applied. If it failed because the database already
  has the change, check it and record it:
  \`INSERT INTO migrations ("timestamp", name) VALUES (0, 'folder_name');\`

## Getting started

\`\`\`bash
cp .env.example .env      # fill in DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
npm run build              # test with no DB needed
psql -U user -d dbname -f init.sql   # initialize a fresh DB
\`\`\`
`;
}

function buildSpanish(projectName: string): string {
    return `# ${projectName}

Proyecto de base de datos PostgreSQL generado con [create-db](https://www.npmjs.com/package/@darkj/create-db).

## Estructura

- \`schema/\` — diseño actual: definición de tablas organizadas por dominio
- \`migrations/\` — historia: cambios incrementales aplicados a bases de datos existentes

## Comandos

| Comando | Hace | Necesita DB |
|---|---|---|
| \`npm run build\` | Fusiona \`schema/\` en \`db-output.sql\` | No |
| \`npm run migrate\` | Aplica las migraciones pendientes | Sí |
| \`npm run rollback [N]\` | Revierte las últimas N migraciones (default 1) | Sí |

## Dos flujos

**Base de datos vacía (dev, CI, entorno nuevo)**
\`\`\`bash
psql -U user -d dbname -f init.sql
\`\`\`

**Base de datos existente con datos**
\`\`\`bash
npm run migrate
\`\`\`

## Cómo trabajar con migraciones

Cada cambio va en dos lugares: una migración nueva y \`schema/\`. Después corre \`npm run build\`
y commitea todo, incluido \`migrations/registry.sql\`.

- Una base creada con \`init.sql\` ya tiene todos los cambios. \`init.sql\` anota las migraciones
  existentes como aplicadas sin ejecutarlas, así \`npm run migrate\` solo aplica las nuevas
- \`init.sql\` borra todas las tablas y sus datos
- Si \`migrate\` falla, no se aplica nada de esa corrida. Si falló porque la base ya tiene el
  cambio, compruébalo y anótalo:
  \`INSERT INTO migrations ("timestamp", name) VALUES (0, 'nombre_de_carpeta');\`

## Cómo empezar

\`\`\`bash
cp .env.example .env      # completar DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
npm run build              # probar sin necesidad de DB
psql -U user -d dbname -f init.sql   # inicializar una DB nueva
\`\`\`
`;
}
