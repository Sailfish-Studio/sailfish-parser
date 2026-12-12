import Ajv, {type ValidateFunction} from 'ajv';
import sb2Definitions from './schemas/sb2_definitions.ts';
import sb3Definitions from './schemas/sb3_definitions.ts';
import sb2Schema from './schemas/sb2_schema.ts';
import sb3Schema from './schemas/sb3_schema.ts';
import sprite2Schema from './schemas/sprite2_schema.ts';
import sprite3Schema from './schemas/sprite3_schema.ts';

/** Schema pairs for each supported project format. */
export const SCHEMAS = {
    sb2: {project: sb2Schema, sprite: sprite2Schema},
    sb3: {project: sb3Schema, sprite: sprite3Schema}
} as const;

/** Shared definition documents, exported for schema self-checks. */
export const DEFINITIONS = [sb2Definitions, sb3Definitions] as const;

/** All schema documents, exported for schema self-checks. */
export const ALL_SCHEMAS = [
    sb2Definitions,
    sb3Definitions,
    sb2Schema,
    sprite2Schema,
    sb3Schema,
    sprite3Schema
] as const;

/**
 * Create an ajv instance configured for the parser's intentionally open-ended
 * schemas.
 *
 * @param options Additional ajv options
 * @returns Configured ajv instance
 */
export const createAjv = (options: ConstructorParameters<typeof Ajv>[0] = {}): Ajv => new Ajv({
    // The schemas intentionally use open-ended tuples and union types.
    strictTuples: false,
    strictTypes: false,
    allowUnionTypes: true,
    // NaN and Infinity are valid numbers. Projects can contain them, e.g.
    // JSON.parse turns 1e400 into Infinity.
    strictNumbers: false,
    schemas: [
        sb2Definitions,
        sb3Definitions,
        sb2Schema,
        sprite2Schema,
        sb3Schema,
        sprite3Schema
    ],
    ...options
});

let ajv: Ajv | null = null;
const compiled = new Map<string, ValidateFunction>();

const getAjv = (): Ajv => {
    ajv ??= createAjv();
    return ajv;
};

/**
 * Get (and cache) the compiled validator for a project format and target kind.
 *
 * @param version Project version (2 or 3)
 * @param isSprite Whether to validate a single sprite instead of a project
 * @returns ajv validate function
 */
export const getValidator = (version: 2 | 3, isSprite: boolean): ValidateFunction => {
    const key = `${version}:${isSprite ? 'sprite' : 'project'}`;
    let validator = compiled.get(key);
    if (!validator) {
        const schema = isSprite ? SCHEMAS[`sb${version}` as 'sb2' | 'sb3'].sprite
            : SCHEMAS[`sb${version}` as 'sb2' | 'sb3'].project;
        const resolved = getAjv().getSchema(schema.$id);
        if (!resolved) {
            throw new Error(`Failed to compile schema: ${schema.$id}`);
        }
        validator = resolved;
        compiled.set(key, validator);
    }
    return validator;
};
