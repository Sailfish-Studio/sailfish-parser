import * as sb3fix from '@sailfish/sb3fix';
import {getValidator} from './validators.ts';
import type {Project, Target, ValidationError, ValidationErrors} from './types.ts';

/**
 * Deep equality for parsed JSON values. NaN is not equal to itself. Keys such as
 * "constructor" or "toString" are compared like any other property.
 */
const deepEqual = (a: unknown, b: unknown): boolean => {
    if (a === b) {
        return true;
    }
    const aIsArray = Array.isArray(a);
    if (aIsArray !== Array.isArray(b)) {
        return false;
    }
    if (aIsArray) {
        const arrayA = a as unknown[];
        const arrayB = b as unknown[];
        return arrayA.length === arrayB.length &&
            arrayA.every((item, index) => deepEqual(item, arrayB[index]));
    }
    if (a instanceof Object && b instanceof Object) {
        const recordA = a as Record<string, unknown>;
        const recordB = b as Record<string, unknown>;
        const keys = Object.keys(recordA);
        return keys.length === Object.keys(recordB).length && keys.every(key => (
            Object.prototype.hasOwnProperty.call(recordB, key) && deepEqual(recordA[key], recordB[key])
        ));
    }
    return false;
};

/**
 * Linear-time duplicate asset check.
 *
 * Background: ajv's `uniqueItems: true` is O(n^2) with respect to the number of
 * items in the list. For projects that had thousands of costumes in a single
 * sprite that was millions of uniqueness checks for no reason.
 */
const hasDuplicate = (items: unknown[]): boolean => {
    const groups = new Map<string, unknown[]>();
    for (const item of items) {
        const record = (item ?? {}) as {assetId?: unknown; name?: unknown};
        const key = `${String(record.assetId)}/${String(record.name)}`;
        const group = groups.get(key);
        if (!group) {
            groups.set(key, [item]);
        } else if (group.some(other => deepEqual(item, other))) {
            return true;
        } else {
            group.push(item);
        }
    }
    return false;
};

/** True if any target has identical costumes or sounds. */
const hasDuplicateAssets = (isSprite: boolean, input: Project): boolean => {
    const targets: Target[] = isSprite ? [input as Target] : (input.targets ?? []);
    return targets.some(target => hasDuplicate(target.costumes ?? []) || hasDuplicate(target.sounds ?? []));
};

const toValidationErrors = (errors: unknown): ValidationError[] =>
    (Array.isArray(errors) ? errors : []) as ValidationError[];

/**
 * Validate a parsed project against the SB3 and SB2 schemas, in that order.
 *
 * @param isSprite Whether the input is a single sprite
 * @param input Parsed project or sprite
 * @returns The input with `projectVersion` set
 * @throws {ValidationErrors} When the input is neither valid SB3 nor SB2
 */
export const validate = (isSprite: boolean, input: Project): Project => {
    const validateSb3 = getValidator(3, isSprite);
    let isValidSb3 = validateSb3(input);
    let sb3Errors = toValidationErrors(validateSb3.errors);
    if (isValidSb3 && hasDuplicateAssets(isSprite, input)) {
        isValidSb3 = false;
        sb3Errors = [{message: 'Duplicate costumes or sounds'}];
    }
    if (isValidSb3) {
        input.projectVersion = 3;
        return input;
    }

    const validateSb2 = getValidator(2, isSprite);
    if (validateSb2(input)) {
        input.projectVersion = 2;
        return input;
    }

    const validationErrors: ValidationErrors = {
        validationError: 'Could not parse as a valid SB2 or SB3 project.',
        sb3Errors,
        sb2Errors: toValidationErrors(validateSb2.errors)
    };
    throw validationErrors;
};

/**
 * Validate a project, falling back to sb3fix when validation fails.
 *
 * @param isSprite Whether the input is a single sprite
 * @param input Parsed project or sprite
 * @returns The validated (possibly repaired) input with `projectVersion` set
 * @throws {ValidationErrors} The original validation error when repairs fail
 */
export const validateOrFix = (isSprite: boolean, input: Project): Project => {
    try {
        return validate(isSprite, input);
    } catch (error) {
        try {
            const fixed = sb3fix.fixJSON(input, {platform: 'scratch'}) as Project;
            return validate(isSprite, fixed);
        } catch {
            // The original validation error is the most useful one.
            throw error;
        }
    }
};

export default validateOrFix;
