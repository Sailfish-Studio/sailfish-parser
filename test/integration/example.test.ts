import JSZip from '@sailfish/jszip';
import {describe, expect, it} from 'vitest';
import data from '../fixtures/data.ts';
import {parseProject} from '../helpers.ts';

describe('example project', () => {
    it('rejects .sb files', async () => {
        const {error, result} = await parseProject(data.example.sb, false);
        expect(typeof error).toBe('string');
        expect(result).toBeUndefined();
    });

    it('parses sb2', async () => {
        const {error, result} = await parseProject(data.example.sb2, false);
        expect(error).toBeNull();
        expect(Array.isArray(result)).toBe(true);
        expect(typeof result?.[0]?.info).toBe('object');
        expect(result?.[1]).toBeInstanceOf(JSZip);
    });

    it('parses json buffers', async () => {
        const {error, result} = await parseProject(data.example.json, false);
        expect(error).toBeNull();
        expect(typeof result?.[0]?.info).toBe('object');
        expect(result?.[1]).toBeNull();
    });

    it('parses json strings', async () => {
        const {error, result} = await parseProject(data.example.json.toString('utf-8'), false);
        expect(error).toBeNull();
        expect(typeof result?.[0]?.info).toBe('object');
        expect(result?.[1]).toBeNull();
    });

    it('rejects invalid empty project archives', async () => {
        const {error, result} = await parseProject(data.example.invalidEmpty, false);
        expect(typeof error).toBe('string');
        expect((error as string).startsWith('Failed to unzip and extract project.json, with error: ')).toBe(true);
        expect(result).toBeUndefined();
    });
});
