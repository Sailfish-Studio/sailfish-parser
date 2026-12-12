import JSZip from '@sailfish/jszip';
import {describe, expect, it} from 'vitest';
import data from '../fixtures/data.ts';
import {asValidationErrors, parseProject} from '../helpers.ts';

describe('comments in sb3', () => {
    it('parses comments', async () => {
        const {error, result} = await parseProject(data.sb3_comments.comments, false);
        expect(error).toBeNull();
        expect(Array.isArray(result)).toBe(true);
        const project = result?.[0];
        expect(typeof project).toBe('object');
        expect(project?.projectVersion).toBe(3);
        expect(result?.[1]).toBeInstanceOf(JSZip);

        const targets = project?.targets as Array<{comments: Record<string, unknown>}>;
        expect(typeof targets[0]?.comments).toBe('object');
        expect(Object.values(targets[0]?.comments ?? {})).toHaveLength(1);
        expect(typeof targets[1]?.comments).toBe('object');
        expect(Object.values(targets[1]?.comments ?? {})).toHaveLength(6);
    });

    it('rejects invalid comments', async () => {
        const {error, result} = await parseProject(data.sb3_comments.invalid_comments, false);
        expect(typeof error).toBe('object');
        expect(result).toBeUndefined();
        const validation = asValidationErrors(error);
        expect(typeof validation.validationError).toBe('string');
        const validationError = validation.sb3Errors[0];
        expect(typeof validationError?.keyword).toBe('string');
        expect(typeof validationError?.instancePath).toBe('string');
        expect(validationError?.instancePath).toMatch(/^\/targets\/1\/comments\/.+\/width$/);
        expect(typeof validationError?.schemaPath).toBe('string');
        expect(validationError?.message).toBe('must be number');
    });
});
