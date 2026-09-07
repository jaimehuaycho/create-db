#!/usr/bin/env node
import * as p    from '@clack/prompts';
import * as path from 'path';
import { generateProject } from './generator';

async function main() {
    console.log();
    p.intro('create-db');

    const projectName = await p.text({
        message:     'Project name',
        placeholder: 'my-project-db',
        validate:    (v) => !v.trim() ? 'Project name is required.' : undefined,
    });
    if (p.isCancel(projectName)) { p.cancel('Cancelled.'); process.exit(0); }

    const useClaude = await p.confirm({
        message: 'Will you use Claude Code in this project?',
        initialValue: true,
    });
    if (p.isCancel(useClaude)) { p.cancel('Cancelled.'); process.exit(0); }

    const name      = projectName as string;
    const targetDir = path.join(process.cwd(), name);

    p.log.step('Scaffolding database project...');
    console.log();

    try {
        await generateProject({ projectName: name, targetDir, withClaude: useClaude as boolean });
    } catch (err) {
        p.log.error(String(err));
        process.exit(1);
    }

    console.log();
    p.outro(
        `Done! Next steps:\n\n` +
        `  cd ${name}\n` +
        `  cp .env.example .env\n` +
        `  # Fill in your DB credentials\n` +
        `  npm run build`,
    );
}

main().catch(console.error);
