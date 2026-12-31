import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { describe, it, expect, afterEach } from 'vitest';
import { copyDir, generateProject } from './generator';

describe('copyDir', () => {
    let tmpRoot: string;

    afterEach(() => {
        if (tmpRoot) fs.rmSync(tmpRoot, { recursive: true, force: true });
    });

    function makeSrc(): string {
        tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'create-db-copydir-'));
        const src = path.join(tmpRoot, 'src');
        fs.mkdirSync(path.join(src, '.claude'), { recursive: true });
        fs.mkdirSync(path.join(src, 'schema'), { recursive: true });
        fs.writeFileSync(path.join(src, '.claude', 'CLAUDE.md'), '# {{PROJECT_NAME}}\n');
        fs.writeFileSync(path.join(src, 'schema', 'init.sql'), '-- schema for {{PROJECT_NAME}}\n');
        fs.writeFileSync(path.join(src, '.env.example'), 'DB_NAME=your_database\n');
        return src;
    }

    it('copies nested directories and dotfiles', () => {
        const src = makeSrc();
        const dest = path.join(tmpRoot, 'dest');

        copyDir(src, dest);

        expect(fs.existsSync(path.join(dest, '.claude', 'CLAUDE.md'))).toBe(true);
        expect(fs.existsSync(path.join(dest, 'schema', 'init.sql'))).toBe(true);
        expect(fs.existsSync(path.join(dest, '.env.example'))).toBe(true);
    });

    it('substitutes {{VAR}} placeholders in file contents', () => {
        const src = makeSrc();
        const dest = path.join(tmpRoot, 'dest');

        copyDir(src, dest, { PROJECT_NAME: 'my-project-db' });

        const claudeMd = fs.readFileSync(path.join(dest, '.claude', 'CLAUDE.md'), 'utf-8');
        const initSql = fs.readFileSync(path.join(dest, 'schema', 'init.sql'), 'utf-8');
        expect(claudeMd).toBe('# my-project-db\n');
        expect(initSql).toBe('-- schema for my-project-db\n');
    });

    it('writes the base template gitignore as .gitignore', () => {
        tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'create-db-copydir-'));
        const dest = path.join(tmpRoot, 'dest');

        copyDir(path.join(__dirname, '..', 'templates', 'base'), dest);

        expect(fs.readFileSync(path.join(dest, '.gitignore'), 'utf-8')).toContain('.env');
        expect(fs.existsSync(path.join(dest, 'gitignore'))).toBe(false);
    });

    it('skips entries named in the skip list', () => {
        const src = makeSrc();
        const dest = path.join(tmpRoot, 'dest');

        copyDir(src, dest, {}, ['.claude']);

        expect(fs.existsSync(path.join(dest, '.claude'))).toBe(false);
        expect(fs.existsSync(path.join(dest, 'schema', 'init.sql'))).toBe(true);
    });
});

describe('generateProject', () => {
    let tmpRoot: string;

    afterEach(() => {
        if (tmpRoot) fs.rmSync(tmpRoot, { recursive: true, force: true });
    });

    it('rejects when the target directory already exists, before touching npm', async () => {
        tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'create-db-generate-'));
        const targetDir = path.join(tmpRoot, 'existing-project');
        fs.mkdirSync(targetDir);

        await expect(generateProject({
            projectName: 'existing-project',
            targetDir,
            withClaude:  true,
            language:    'en',
        })).rejects.toThrow(/already exists/);
    });
});
