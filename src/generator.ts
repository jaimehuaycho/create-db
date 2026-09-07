import * as fs   from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const TEMPLATES_DIR = path.join(__dirname, '..', 'templates');

export interface GeneratorOptions {
    projectName: string;
    targetDir:   string;
    withClaude:  boolean;
}

export function copyDir(src: string, dest: string, vars: Record<string, string> = {}, skip: string[] = []) {
    fs.mkdirSync(dest, { recursive: true });

    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        if (skip.includes(entry.name)) continue;

        const srcPath  = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);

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

export async function generateProject({ projectName, targetDir, withClaude }: GeneratorOptions) {
    if (fs.existsSync(targetDir)) {
        throw new Error(`Directory "${projectName}" already exists.`);
    }

    // 1. Copy template files (skip .claude if not needed)
    const skip = withClaude ? [] : ['.claude'];
    copyDir(path.join(TEMPLATES_DIR, 'base'), targetDir, { PROJECT_NAME: projectName }, skip);
    console.log(`  ✓ Template files copied${withClaude ? ' (with .claude)' : ''}`);

    // 2. Generate package.json with the project name and scripts (no pinned versions)
    const pkg = {
        name:    projectName,
        version: '1.0.0',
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

    // 3. Install dependencies (latest versions at scaffold time)
    console.log('  Installing dependencies...');
    execSync('npm install pg', { cwd: targetDir, stdio: 'inherit' });
    execSync('npm install -D tsx typescript @types/node @types/pg', { cwd: targetDir, stdio: 'inherit' });
    console.log('  ✓ Dependencies installed');
}
