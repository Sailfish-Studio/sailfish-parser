import JSZip from '@sailfish/jszip';
import {describe, expect, it} from 'vitest';
import data from '../fixtures/data.ts';
import {parseProject} from '../helpers.ts';

const expectSprite2 = async (input: Buffer, expectsZip: boolean): Promise<void> => {
    const {error, result} = await parseProject(input, true);
    expect(error).toBeNull();
    expect(Array.isArray(result)).toBe(true);
    expect(result?.[0]?.projectVersion).toBe(2);
    if (expectsZip) {
        expect(result?.[1]).toBeInstanceOf(JSZip);
    } else {
        expect(result?.[1]).toBeNull();
    }
};

describe('sprite2 projects', () => {
    it('parses the default cat sprite', async () => {
        await expectSprite2(data.sprites.default_cat_sprite2, true);
    });

    it('parses the example sprite', async () => {
        await expectSprite2(data.sprites.example_sprite2, true);
    });

    it('parses the banana sprite without sounds', async () => {
        await expectSprite2(data.sprites.bananas_sprite2, true);
    });

    it('parses the nested banana sprite', async () => {
        await expectSprite2(data.sprites.bananas_nested_sprite2, true);
    });

    it('parses the default cat sprite json', async () => {
        await expectSprite2(data.sprites.default_cat_sprite2_json, false);
    });

    it('parses the example sprite json', async () => {
        await expectSprite2(data.sprites.example_sprite2_json, false);
    });
});
