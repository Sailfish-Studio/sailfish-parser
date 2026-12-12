import * as ExtendedJSON from '@sailfish/json';
import type {Project} from './types.ts';

const BACKSPACE = /(\\+)(b|u0008)/g;

/**
 * Convert the unpacked JSON string into a project object.
 *
 * The input may contain control characters (currently the backspace) that need
 * to be stripped. SB2 and SB3 JSON encode the same character differently
 * (`\u0008` and `\b`), so both spellings are handled. See LLK/scratch-vm#1077
 * and LLK/scratch-parser#56.
 *
 * @param input Stringified JSON object
 * @returns Parsed project
 */
export default function parse(input: string): Project {
    try {
        return ExtendedJSON.parse(input.replace(
            BACKSPACE,
            (match: string, backslash: string, code: string): string => {
                // An odd number of backslashes means a real backspace character
                // follows; drop only the control character and keep the rest.
                if (backslash.length % 2) {
                    return match.replace(`\\${code}`, '');
                }
                // Even number of backslashes: they are literal backslashes
                // followed by "b" / "u0008", so keep everything.
                return match;
            }
        )) as Project;
    } catch (error) {
        throw String(error);
    }
}
