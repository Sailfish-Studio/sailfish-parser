import JSZip from '@sailfish/jszip';
import {describe, expect, it} from 'vitest';
import data from '../fixtures/data.ts';
import {parseProject} from '../helpers.ts';

describe('empty projects', () => {
    it('rejects .sb files', async () => {
        const {error, result} = await parseProject(data.empty.sb, false);
        expect(typeof error).toBe('string');
        expect(result).toBeUndefined();
    });

    it('parses sb2', async () => {
        const {error, result} = await parseProject(data.empty.sb2, false);
        expect(error).toBeNull();
        expect(Array.isArray(result)).toBe(true);
        const project = result?.[0];
        expect(typeof project?.info).toBe('object');
        expect(result?.[1]).toBeInstanceOf(JSZip);
    });

    it('parses json buffers', async () => {
        const {error, result} = await parseProject(data.empty.json, false);
        expect(error).toBeNull();
        expect(typeof result?.[0]?.info).toBe('object');
        expect(result?.[1]).toBeNull();
    });

    it('parses json strings', async () => {
        const {error, result} = await parseProject(data.empty.json.toString('utf-8'), false);
        expect(error).toBeNull();
        expect(typeof result?.[0]?.info).toBe('object');
        expect(result?.[1]).toBeNull();
    });
});
