import * as fs   from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { buildReadme, Language } from './builders/readme';

const TEMPLATES_DIR = path.join(__dirname, '..', 'templates');

const LANGUAGE_LABELS: Record<Language, string> = {
    en: 'English',
    es: 'Spanish',
};

export interface GeneratorOptions {
    projectName: string;
    targetDir:   string;
    withClaude:  boolean;
    language:    Language;
}

// npm excluye los .gitignore del paquete publicado, así que el template lo guarda sin el punto
const RENAMED_FILES: Record<string, string> = {
    gitignore: '.gitignore',
};

export function copyDir(src: string, dest: string, vars: Record<string, string> = {}, skip: string[] = []) {
    fs.mkdirSync(dest, { recursive: true });

    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        if (skip.includes(entry.name)) continue;

        const srcPath  = path.join(src, entry.name);
        const destPath = path.join(dest, RENAMED_FILES[entry.name] ?? entry.name);

        if (entry.isDirectory()) {
            copyDir(srcPath, destPath, vars, skip);
        } else {
            let content = fs.readFileSync(srcPath, 'utf-8');
            for (const [key, val] of Object.entries(vars)) {
                content = content.replaceAll(`{{${key}}}`, val);
            }
            fs.mkdirSync(path.dirname(destPath), { recursive: true });
            fs.writeFileSync(destPath, content);
        }
    }
}

export async function generateProject({ projectName, targetDir, withClaude, language }: GeneratorOptions) {
    if (fs.existsSync(targetDir)) {
        throw new Error(`Directory "${projectName}" already exists.`);
    }

    // 1. Copy template files (skip .claude if not needed)
    // DOC_LANGUAGE_LABEL only affects .claude/CLAUDE.md — it tells Claude which language to
    // write user-facing docs (README.md, table DICTIONARY.md) in. The .claude/ prose itself
    // always stays in English, regardless of this choice.
    const skip = withClaude ? [] : ['.claude'];
    const vars = { PROJECT_NAME: projectName, DOC_LANGUAGE_LABEL: LANGUAGE_LABELS[language] };
    copyDir(path.join(TEMPLATES_DIR, 'base'), targetDir, vars, skip);
    console.log(`  ✓ Template files copied${withClaude ? ' (with .claude)' : ''}`);

    // 2. Generate the project README in the chosen language
    fs.writeFileSync(path.join(targetDir, 'README.md'), buildReadme(projectName, language));
    console.log(`  ✓ README.md generated (${LANGUAGE_LABELS[language]})`);

    // 3. Generate package.json with the project name and scripts 
    const pkg = {
        name:    projectName,
        version: '1.0.0',
        private: true,
        scripts: {
            build:    'tsx scripts/build.ts',
            migrate:  'tsx scripts/migrate.ts',
            rollback: 'tsx scripts/rollback.ts',
        },
    };
    fs.writeFileSync(
        path.join(targetDir, 'package.json'),
        JSON.stringify(pkg, null, 2) + '\n',
    );
    console.log('  ✓ package.json generated');

    // 4. Install dependencies (pinned to a major so a new release cannot break the project)
    console.log('  Installing dependencies...');
    execSync('npm install pg@^8', { cwd: targetDir, stdio: 'inherit' });
    execSync('npm install -D tsx@^4 typescript@^5 @types/node@^20 @types/pg@^8', { cwd: targetDir, stdio: 'inherit' });
    console.log('  ✓ Dependencies installed');
}
