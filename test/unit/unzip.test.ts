import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import JSZip from '@sailfish/jszip';
import {describe, expect, it} from 'vitest';
import unzip from '../../src/unzip.ts';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const fixture = (name: string): Buffer => fs.readFileSync(path.resolve(dirname, '../fixtures/data', name));

const fixtures = {
    sb: fixture('_example.sb'),
    sb2: fixture('_example.sb2'),
    zipFakeProjectJSON: fixture('_zipFakeProjectJson.zip'),
    zipNoProjectJSON: fixture('_zipNoProjectJson.zip'),
    sb2Nested: fixture('_nestedFolder.sb2')
};

const ERROR_MESSAGE = 'Failed to unzip and extract project.json';

const rejection = async (promise: Promise<unknown>): Promise<unknown> =>
    promise.then(() => {
        throw new Error('Expected promise to reject');
    }, (error: unknown) => error);

const expectError = async (promise: Promise<unknown>): Promise<string> => {
    const error = await rejection(promise);
    expect(typeof error).toBe('string');
    const message = error as string;
    expect(message.startsWith(ERROR_MESSAGE)).toBe(true);
    return message;
};

describe('unzip', () => {
    it('is a function', () => {
        expect(typeof unzip).toBe('function');
    });

    it('rejects non-zip buffers', async () => {
        await expectError(unzip(fixtures.sb, false));
    });

    it('unzips sb2 projects', async () => {
        const [project, zip] = await unzip(fixtures.sb2, false);
        expect(typeof project).toBe('string');
        expect(() => JSON.parse(project)).not.toThrow();
        expect(zip).toBeInstanceOf(JSZip);
    });

    it('unzips sb2 projects with a nested folder', async () => {
        const [project, zip] = await unzip(fixtures.sb2Nested, false);
        expect(() => JSON.parse(project)).not.toThrow();
        expect(zip).toBeInstanceOf(JSZip);
    });

    it('rejects zips without project.json', async () => {
        await expectError(unzip(fixtures.zipNoProjectJSON, false));
    });

    it('returns fake project.json contents unparsed', async () => {
        const [project, zip] = await unzip(fixtures.zipFakeProjectJSON, false);
        expect(project).toBe('this is not json\n');
        expect(() => JSON.parse(project)).toThrow();
        expect(zip).toBeInstanceOf(JSZip);
    });

    it('rejects random strings', async () => {
        await expectError(unzip('this is not a zip', false));
        await expectError(unzip('this is not a zip', true));
    });

    it('rejects unsupported input types', async () => {
        await expectError(unzip(undefined, false));
        await expectError(unzip(null, false));
        await expectError(unzip(null, true));
        await expectError(unzip({}, false));
        await expectError(unzip({}, true));
    });
});
