import parser from '../src/index.ts';
import type {ParseResult, ParserError, ValidationError, ValidationErrors} from '../src/types.ts';

/** Outcome of the public callback-based parser API. */
export interface ParseOutcome {
    error: ParserError | null;
    result?: ParseResult;
}

/** Run the public parser API and resolve with whatever it reported. */
export const parseProject = (input: Buffer | string, isSprite: boolean): Promise<ParseOutcome> =>
    new Promise(resolve => {
        parser(input, isSprite, (error, result) => resolve({error, result}));
    });

/** Run a function that is expected to throw and return the thrown value. */
export const catchThrown = (fn: () => unknown): unknown => {
    try {
        fn();
    } catch (error) {
        return error;
    }
    throw new Error('Expected function to throw');
};

/** The first item of a non-empty array, with the emptiness check enforced. */
export const first = <T>(items: readonly T[]): T => {
    const item = items[0];
    if (item === undefined) {
        throw new Error('Expected at least one item');
    }
    return item;
};

/** Narrow a thrown value to the parser's validation error object. */
export const asValidationErrors = (value: unknown): ValidationErrors => {
    if (!value || typeof value !== 'object') {
        throw new Error('Expected a validation error object');
    }
    return value as ValidationErrors;
};

/** Narrow a validation error list entry. */
export const errorAt = (errors: ValidationError[], index: number): ValidationError => first(errors.slice(index, index + 1));
