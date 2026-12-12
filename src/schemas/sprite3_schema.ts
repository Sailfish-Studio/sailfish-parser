/**
 * Scratch 3.0 sprite schema.
 *
 * JSON schema data, exported as a module so consuming toolchains do not need
 * `resolveJsonModule`.
 */
const schema = {
    "$id": "https://sailfish.studio/schemas/sprite3_schema.json",
    "$schema": "http://json-schema.org/draft-07/schema#",
    "description": "Scratch 3.0 Sprite Schema",
    "type": "object",
    "allOf": [
        {
            "$ref": "sb3_definitions.json#/definitions/sprite"
        },
        {
            "$ref": "sb3_definitions.json#/definitions/target"
        }
    ]
};

export default schema;
