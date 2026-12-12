import {describe, expect, it} from 'vitest';
import validate from '../../src/validate.ts';
import type {Project} from '../../src/types.ts';
import data from '../fixtures/data.ts';
import {asValidationErrors, catchThrown} from '../helpers.ts';

const asProject = (value: unknown): Project => value as Project;
const json = (buffer: Buffer): Project => asProject(JSON.parse(buffer.toString()));

const makeSprite3 = (blocks: Record<string, unknown>, costumes?: unknown[]): Project => ({
    isStage: false,
    name: 'Sprite1',
    variables: {},
    lists: {},
    broadcasts: {},
    blocks,
    comments: {},
    currentCostume: 0,
    costumes: costumes ?? [{
        assetId: '1'.repeat(32),
        dataFormat: 'png',
        name: 'costume1',
        md5ext: `${'1'.repeat(32)}.png`
    }],
    sounds: [],
    volume: 100,
    visible: true,
    x: 0,
    y: 0,
    size: 100,
    direction: 90,
    draggable: false,
    rotationStyle: 'all around'
});

describe('validate', () => {
    it('accepts a valid sb2 project', () => {
        const result = validate(false, json(data.example.json));
        expect(result.projectVersion).toBe(2);
    });

    it('accepts a valid sprite2', () => {
        const result = validate(true, json(data.sprites.default_cat_sprite2_json));
        expect(result.projectVersion).toBe(2);
    });

    // A valid sb2 project can validate as a sprite2 file, but not the reverse.
    it('rejects a sprite2 as a whole project', () => {
        const error = asValidationErrors(catchThrown(() => validate(false, json(data.sprites.default_cat_sprite2_json))));
        expect(typeof error.validationError).toBe('string');
        expect(Array.isArray(error.sb2Errors)).toBe(true);
    });

    it('reports sb2 errors for an invalid project', () => {
        const error = asValidationErrors(catchThrown(() => validate(false, {foo: 1})));
        expect(typeof error.validationError).toBe('string');
        const sb2Error = error.sb2Errors[0];
        expect(typeof sb2Error?.keyword).toBe('string');
        expect(typeof sb2Error?.instancePath).toBe('string');
        expect(typeof sb2Error?.schemaPath).toBe('string');
        expect(typeof sb2Error?.message).toBe('string');
        expect(typeof sb2Error?.params?.missingProperty).toBe('string');
    });

    it('reports sb2 errors for an invalid sprite', () => {
        const error = asValidationErrors(catchThrown(() => validate(true, {foo: 1})));
        expect(Array.isArray(error.sb2Errors)).toBe(true);
        expect(typeof error.sb2Errors[0]?.params?.missingProperty).toBe('string');
    });

    it('accepts valid layerOrder values', () => {
        expect(() => validate(false, json(data.layerOrderSB3Json))).not.toThrow();
    });

    it('rejects an invalid layerOrder on the stage', () => {
        expect(() => validate(false, json(data.invalidStageLayerSB3Json))).toThrow();
    });

    it('rejects an invalid layerOrder on a sprite', () => {
        expect(() => validate(false, json(data.invalidSpriteLayerSB3Json))).toThrow();
    });

    it('rejects sprites named _stage_', () => {
        expect(() => validate(false, json(data.invalidSpriteNameSB3Json))).toThrow();
    });

    it('lists sb3 errors before sb2 errors', () => {
        const error = asValidationErrors(catchThrown(() => validate(false, {'this object is': 'invalid'})));
        const keys = Object.keys(error);
        expect(keys.indexOf('sb3Errors')).toBeGreaterThanOrEqual(0);
        expect(keys.indexOf('sb2Errors')).toBeGreaterThanOrEqual(0);
        expect(keys.indexOf('sb3Errors')).toBeLessThan(keys.indexOf('sb2Errors'));
    });

    it('uses sb3fix when validation fails', () => {
        const sprite = asProject({
            isStage: false,
            name: 'Sprite1',
            variables: {},
            lists: {},
            broadcasts: {},
            blocks: {},
            comments: {},
            currentCostume: 0,
            costumes: [], // should not be empty; sb3fix adds a costume
            sounds: [],
            volume: 100,
            visible: true,
            x: 0,
            y: 0,
            size: 100,
            direction: 90,
            draggable: false,
            rotationStyle: 'all around'
        });
        const result = validate(true, sprite);
        expect(result.costumes).toHaveLength(1);
    });

    it('accepts sb3 inputs and top level primitives', () => {
        const sprite = makeSprite3({
            a: {
                opcode: 'motion_movesteps',
                next: null,
                parent: null,
                inputs: {
                    NUM: [1, [4, '10']],
                    COLOR: [1, [9, '#ff00ff']],
                    TEXT: [3, 'b', [10, 'hello']],
                    BROADCAST: [1, [11, 'message1', 'id']],
                    VAR: [3, [12, 'my variable', 'id'], [10, '']],
                    LIST: [3, [13, 'my list', 'id'], [10, '']],
                    EMPTY: [1, null]
                },
                fields: {},
                shadow: false,
                topLevel: true,
                x: 0,
                y: 0
            },
            b: [12, 'my variable', 'id', 10, 20],
            c: [13, 'my list', 'id', 10, 20]
        });
        expect(validate(true, sprite).projectVersion).toBe(3);
    });

    it('rejects duplicate costumes', () => {
        const costume = {assetId: '1'.repeat(32), dataFormat: 'png', name: 'costume1', md5ext: `${'1'.repeat(32)}.png`};
        const reordered = {md5ext: `${'1'.repeat(32)}.png`, name: 'costume1', dataFormat: 'png', assetId: '1'.repeat(32)};
        const error = asValidationErrors(catchThrown(() => validate(true, makeSprite3({}, [costume, reordered]))));
        expect(error.sb3Errors[0]?.message).toBe('Duplicate costumes or sounds');
    });

    it('allows costumes that differ only by name', () => {
        const a = {assetId: '1'.repeat(32), dataFormat: 'png', name: 'a'};
        const b = {assetId: '1'.repeat(32), dataFormat: 'png', name: 'b'};
        const result = validate(true, makeSprite3({}, [a, b]));
        expect(result.costumes).toHaveLength(2);
    });

    it('allows NaN and Infinity as numbers', () => {
        const sprite2 = asProject(JSON.parse('{"objName":"Sprite1","costumes":[],"currentCostumeIndex":0,"scratchX":1e400}'));
        expect(sprite2.scratchX).toBe(Infinity);
        expect(validate(true, sprite2).projectVersion).toBe(2);

        const sprite3 = makeSprite3({});
        sprite3.x = Infinity;
        sprite3.y = -Infinity;
        sprite3.direction = NaN;
        expect(validate(true, sprite3).projectVersion).toBe(3);
    });

    it('compares special keys as properties and NaN as unequal for duplicates', () => {
        const assetId = 'a'.repeat(32);
        const costume = (extra: Record<string, unknown>): Record<string, unknown> => Object.assign(
            {assetId, name: 'c1', dataFormat: 'svg', md5ext: `${assetId}.svg`},
            extra
        );
        const cases: Array<{costumes: unknown[]; valid: boolean}> = [
            {costumes: [costume({toString: 1}), costume({toString: 2})], valid: true},
            {costumes: [costume({valueOf: {}}), costume({valueOf: []})], valid: true},
            {costumes: [costume({constructor: {a: 1}}), costume({constructor: {a: 1}})], valid: false},
            {costumes: [costume({rotationCenterX: NaN}), costume({rotationCenterX: NaN})], valid: true}
        ];
        cases.forEach((testCase, index) => {
            let valid = false;
            try {
                validate(true, makeSprite3({}, testCase.costumes));
                valid = true;
            } catch {
                valid = false;
            }
            expect(valid, `case ${index}`).toBe(testCase.valid);
        });
    });
});
