import JSZip from '@sailfish/jszip';
import {describe, expect, it} from 'vitest';
import data from '../fixtures/data.ts';
import {parseProject} from '../helpers.ts';

describe('stress', () => {
    it('rejects every sb fixture', async () => {
        for (const input of data.sb) {
            const {error} = await parseProject(input, false);
            expect(typeof error).toBe('string');
        }
    });

    it('parses every sb2 fixture', async () => {
        for (const input of data.sb2) {
            const {error, result} = await parseProject(input, false);
            expect(error).toBeNull();
            expect(typeof result?.[0]?.info).toBe('object');
            expect(result?.[1]).toBeInstanceOf(JSZip);
        }
    });

    it('parses every sb3 fixture', async () => {
        for (const input of data.sb3) {
            const {error, result} = await parseProject(input, false);
            expect(error).toBeNull();
            expect(Array.isArray(result?.[0]?.targets)).toBe(true);
            expect(result?.[1]).toBeInstanceOf(JSZip);
        }
    });

    it('parses every json fixture (buffers)', async () => {
        for (const input of data.json) {
            const {error, result} = await parseProject(input, false);
            expect(error).toBeNull();
            const projectVersion = result?.[0]?.projectVersion;
            expect(typeof projectVersion).toBe('number');
            if (projectVersion === 2) {
                expect(typeof result?.[0]?.info).toBe('object');
            } else if (projectVersion === 3) {
                expect(result?.[0]?.info).toBeUndefined();
            }
            expect(result?.[1]).toBeNull();
        }
    });

    it('parses every json fixture (strings)', async () => {
        for (const input of data.json) {
            const {error, result} = await parseProject(input.toString('utf-8'), false);
            expect(error).toBeNull();
            expect(typeof result?.[0]?.projectVersion).toBe('number');
            expect(result?.[1]).toBeNull();
        }
    });
});
