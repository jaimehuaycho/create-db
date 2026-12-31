#!/usr/bin/env node
// PreToolUse hook (Edit|Write). Exit 2 blocks the edit and stderr is sent back to Claude.
const path = require('path');
const { execFileSync } = require('child_process');

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('end', () => {
    let event;
    try { event = JSON.parse(input); } catch { process.exit(0); } // never break the session on bad input

    const filePath = event.tool_input && event.tool_input.file_path;
    if (!filePath) process.exit(0);

    const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
    const rel  = path.relative(root, path.resolve(root, filePath)).split(path.sep).join('/');
    const base = path.basename(rel);

    const block = (reason) => {
        process.stderr.write(`Blocked: ${rel}. ${reason}\n`);
        process.exit(2);
    };

    if (/^\.env(\..+)?$/.test(base) && base !== '.env.example') {
        block('It holds secrets. Change .env.example and ask the user to update their .env.');
    }
    if (rel === 'db-output.sql' || rel === 'migrations/registry.sql') {
        block('Generated file: run `npm run build`.');
    }
    if (rel === 'package-lock.json') block('Generated file: use npm.');

    // A committed migration may already be applied on a teammate's database.
    if (/^migrations\/[^/]+\/(up|down)\.sql$/.test(rel) && isCommitted(root, rel)) {
        block('Committed migrations are immutable. Create a new one with /new-migration.');
    }

    process.exit(0);
});

function isCommitted(root, rel) {
    try {
        execFileSync('git', ['cat-file', '-e', `HEAD:./${rel}`], { cwd: root, stdio: 'ignore' });
        return true;
    } catch {
        return false; // new file, or not a git repository yet
    }
}
