import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import {parseProject} from '../helpers.ts';

const dirname = path.dirname(fileURLToPath(import.meta.url));

describe('non-scalar variables', () => {
    it('preserves object and array variable values', async () => {
        const fixture = fs.readFileSync(path.resolve(dirname, '../fixtures/non_scalar_variables.json'), 'utf-8');
        const {error, result} = await parseProject(fixture, false);
        expect(error).toBeNull();
        const targets = result?.[0]?.targets as Array<{variables: Record<string, unknown>; lists: Record<string, unknown>}>;
        const variables = targets[0]?.variables ?? {};
        const lists = targets[0]?.lists ?? {};
        expect(Object.values(variables)[0]).toEqual([
            'object',
            {hello: 'world'}
        ]);
        expect(Object.values(lists)[0]).toEqual([
            'list of objects',
            [{a: 1}, {b: 2}]
        ]);
    });
});
