/**
 * Scratch 2.0 sprite schema.
 *
 * JSON schema data, exported as a module so consuming toolchains do not need
 * `resolveJsonModule`.
 */
const schema = {
    "$id": "https://sailfish.studio/schemas/sprite2_schema.json",
    "description": "Scratch 2.0 project schema",
    "type": "object",
    "allOf": [
        {
            "$ref": "sb2_definitions.json#/definitions/sprite_object"
        },
        {
            "type": "object",
            "properties": {
                "scratchX": {
                    "type": "number"
                },
                "scratchY": {
                    "type": "number"
                },
                "scale": {
                    "type": "number"
                },
                "direction": {
                    "type": "number"
                },
                "rotationStyle": {
                    "type": "string"
                },
                "isDraggable": {
                    "type": "boolean"
                },
                "indexInLibrary": {
                    "type": "number"
                },
                "visible": {
                    "type": "boolean"
                },
                "spriteInfo": {
                    "type": "object"
                }
            }
        }
    ]
};

export default schema;
