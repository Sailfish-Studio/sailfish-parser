import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.resolve(dirname, './data');

const read = (file: string): Buffer => fs.readFileSync(path.resolve(dataDirectory, file));

/** All regular files in a directory with the given extension, as buffers. */
const readAll = (directory: string, extension: string): Buffer[] => {
    const full = directory === dataDirectory ? directory : path.resolve(dataDirectory, directory);
    return fs.readdirSync(full, {withFileTypes: true})
        .filter(entry => entry.isFile() && entry.name.endsWith(extension))
        .map(entry => fs.readFileSync(path.resolve(full, entry.name)));
};

/** Fixture projects used by the parser tests. */
export default {
    empty: {
        sb: read('_empty.sb'),
        sb2: read('_empty.sb2'),
        json: read('_empty.json')
    },
    example: {
        sb: read('_example.sb'),
        sb2: read('_example.sb2'),
        json: read('_example.json'),
        invalidEmpty: read('invalid/_invalidEmpty.sb2')
    },
    sprites: {
        default_cat_sprite2: read('_default_cat.sprite2'),
        default_cat_sprite2_json: read('_default_cat.sprite2json'),
        example_sprite2: read('_example_sprite.sprite2'),
        example_sprite2_json: read('_example_sprite.sprite2json'),
        bananas_sprite2: read('_bananas.sprite2'),
        bananas_nested_sprite2: read('_bananas_nested.sprite2')
    },
    sb3_comments: {
        comments: read('_comments.sb3'),
        invalid_comments: read('invalid/_invalid_comments.sb3')
    },
    sb: readAll(dataDirectory, '.sb'),
    sb2: readAll(dataDirectory, '.sb2'),
    sb3: readAll(dataDirectory, '.sb3'),
    json: readAll(dataDirectory, '.json'),
    sprite2: readAll(dataDirectory, '.sprite2'),
    layerOrderSB3Json: read('_layer_ordering.json'),
    invalidStageLayerSB3Json: read('invalid/_invalid_stage_layer.json'),
    invalidSpriteLayerSB3Json: read('invalid/_invalid_sprite_layer.json'),
    invalidSpriteNameSB3Json: read('invalid/_invalid_spriteNamed_stage_.json')
};
