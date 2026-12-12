import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import parse from '../../src/parse.ts';
import data from '../fixtures/data.ts';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const fixture = (name: string): string =>
    fs.readFileSync(path.resolve(dirname, '../fixtures/data', name)).toString();

describe('parse', () => {
    it('is a function', () => {
        expect(typeof parse).toBe('function');
    });

    it('parses every JSON fixture', () => {
        for (const json of data.json) {
            const result = parse(json.toString());
            expect(typeof result).toBe('object');
            expect(result).not.toBeNull();
        }
    });

    it('rejects invalid JSON', () => {
        expect(() => parse('&%@')).toThrow();
    });

    it('strips backspace control characters in sb2', () => {
        const result = parse(fixture('217845144_sb2_control_char_in_strings_credit_to_Mr-Dave_test.json'));
        const variables = result.variables as Array<{name: string}>;
        expect(Array.isArray(variables)).toBe(true);
        expect(variables).toHaveLength(1);
        expect(variables[0]?.name).toBe('b-damage');
    });

    it('strips backspace control characters in sb3', () => {
        const result = parse(fixture('217845144_sb3_control_char_in_strings_credit_to_Mr-Dave_test.json'));
        const targets = result.targets as Array<{variables: Record<string, [string, unknown]>}>;
        expect(Array.isArray(targets)).toBe(true);
        expect(targets).toHaveLength(2);
        const variableId = Object.keys(targets[0]?.variables ?? {})[0];
        expect(variableId).toBeDefined();
        const variable = (targets[0]?.variables ?? {})[variableId ?? ''];
        expect(variable?.[0]).toBe('b-damage');
    });

    it('keeps backslashes when stripping backspace control characters', () => {
        const result = parse(JSON.stringify({test: '\\\\\baaa\ba'}));
        expect(result.test).toBe('\\\\aaaa');
    });

    it('does not strip backslashes followed by b', () => {
        const result = parse(JSON.stringify({test: '\\b\b\\\\b'}));
        expect(result.test).toBe('\\b\\\\b');
    });

    it('supports non-standard Scratch 2 JSON', () => {
        const source = `
        {
            // This is a line comment
            /* This is
                        a block comment */
            "something": [
                Infinity,
                -Infinity,
                // Trailing comma should be ignored
                NaN,
            ]
        }
        This is some extra garbage at the end that should be ignored.
        `;
        expect(parse(source)).toEqual({something: [Infinity, -Infinity, NaN]});
    });
});
