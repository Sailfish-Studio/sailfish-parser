import Ajv, {type ValidateFunction} from 'ajv';
import {describe, expect, it} from 'vitest';
import {ALL_SCHEMAS, SCHEMAS, createAjv, getValidator} from '../../src/validators.ts';
import data from '../fixtures/data.ts';

const requireValidator = (validator: ValidateFunction | undefined): ValidateFunction => {
    if (!validator) {
        throw new Error('Expected ajv to return a validator');
    }
    return validator;
};

describe('schemas', () => {
    it('are all valid draft-07 schemas', () => {
        const ajv = new Ajv();
        expect(ALL_SCHEMAS).toHaveLength(6);
        for (const schema of ALL_SCHEMAS) {
            expect(ajv.validateSchema(schema), schema.$id).toBe(true);
            expect(ajv.errors, schema.$id).toBeNull();
        }
    });

    it('compiled validators behave the same as freshly compiled ajv validators', () => {
        const ajv = createAjv();
        const pairs = [
            ['sb2 project', getValidator(2, false), requireValidator(ajv.getSchema(SCHEMAS.sb2.project.$id))],
            ['sb2 sprite', getValidator(2, true), requireValidator(ajv.getSchema(SCHEMAS.sb2.sprite.$id))],
            ['sb3 project', getValidator(3, false), requireValidator(ajv.getSchema(SCHEMAS.sb3.project.$id))],
            ['sb3 sprite', getValidator(3, true), requireValidator(ajv.getSchema(SCHEMAS.sb3.sprite.$id))]
        ] as const;
        expect(pairs).toHaveLength(4);

        const inputs: unknown[] = [];
        for (const buffer of data.json) {
            const input = JSON.parse(buffer.toString()) as Record<string, unknown>;
            inputs.push(input);
            if (Array.isArray(input.targets)) {
                const targets = input.targets as Array<Record<string, unknown>>;
                inputs.push({...input, targets: targets.map(target => ({...target, costumes: []}))});
                inputs.push({...input, targets: targets.map(target => ({...target, name: 5}))});
            }
            if (Array.isArray(input.children)) {
                inputs.push({...input, children: 5});
            }
            if ('objName' in input) {
                inputs.push({...input, objName: 5});
            }
        }
        inputs.push({foo: 1}, {}, null, 4, 'string', []);

        inputs.forEach((input, index) => {
            for (const [type, compiled, live] of pairs) {
                expect(compiled(input), `${type} result ${index}`).toBe(live(input));
                expect(compiled.errors, `${type} errors ${index}`).toEqual(live.errors);
            }
        });
    });
});
