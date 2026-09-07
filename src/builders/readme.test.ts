import { describe, it, expect } from 'vitest';
import { buildReadme } from './readme';

describe('buildReadme', () => {
    it('defaults to English content', () => {
        const result = buildReadme('my-project-db', 'en');
        expect(result).toContain('# my-project-db');
        expect(result).toContain('PostgreSQL database project generated with');
        expect(result).toContain('Two workflows');
    });

    it('writes Spanish content when requested', () => {
        const result = buildReadme('my-project-db', 'es');
        expect(result).toContain('# my-project-db');
        expect(result).toContain('Proyecto de base de datos PostgreSQL generado con');
        expect(result).toContain('Dos flujos');
        expect(result).not.toContain('Two workflows');
    });
});
