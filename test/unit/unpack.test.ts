import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import JSZip from '@sailfish/jszip';
import {describe, expect, it} from 'vitest';
import unpack from '../../src/unpack.ts';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const fixture = (name: string): Buffer => fs.readFileSync(path.resolve(dirname, '../fixtures/data', name));

const fixtures = {
    sb: fixture('_example.sb'),
    sb2: fixture('_example.sb2'),
    json: fixture('_example.json')
};

const rejection = async (promise: Promise<unknown>): Promise<unknown> =>
    promise.then(() => {
        throw new Error('Expected promise to reject');
    }, (error: unknown) => error);

describe('unpack', () => {
    it('is a function', () => {
        expect(typeof unpack).toBe('function');
    });

    it('rejects .sb (Scratch 1.4) files', async () => {
        expect(await rejection(unpack(fixtures.sb, false))).toBe('Parser only supports Scratch 2.X and above');
    });

    it('unpacks sb2 files into JSON and a zip', async () => {
        const [project, zip] = await unpack(fixtures.sb2, false);
        expect(typeof project).toBe('string');
        expect(() => JSON.parse(project)).not.toThrow();
        expect(zip).toBeInstanceOf(JSZip);
    });

    it('does not unpack an sb2 as a sprite', async () => {
        const error = await rejection(unpack(fixtures.sb2, true));
        expect(typeof error).toBe('string');
    });

    it('unpacks JSON buffers', async () => {
        const [project, zip] = await unpack(fixtures.json, false);
        expect(typeof project).toBe('string');
        expect(() => JSON.parse(project)).not.toThrow();
        expect(zip).toBeNull();
    });

    it('unpacks UTF-8 strings', async () => {
        const [project, zip] = await unpack(fixtures.json.toString('utf-8'), false);
        expect(() => JSON.parse(project)).not.toThrow();
        expect(zip).toBeNull();
    });

    it('passes invalid strings through', async () => {
        const [project, zip] = await unpack('this is not json', false);
        expect(() => JSON.parse(project)).toThrow();
        expect(zip).toBeNull();
    });

    it('rejects unsupported input types', async () => {
        for (const input of [undefined, null, {}, false]) {
            expect(await rejection(unpack(input, false))).toBe('Input must be a Buffer or a string.');
        }
    });
});
