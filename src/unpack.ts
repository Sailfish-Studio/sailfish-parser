import unzip from './unzip.ts';
import type {ProjectZip} from './types.ts';

const TYPE_ERROR = 'Input must be a Buffer or a string.';
const LEGACY_ERROR = 'Parser only supports Scratch 2.X and above';

/** Coerce supported input shapes into a Buffer, preserving the legacy error. */
const toBuffer = (input: unknown): Buffer => {
    if (Buffer.isBuffer(input)) {
        return input;
    }
    if (typeof input === 'string') {
        return Buffer.from(input);
    }
    if (Array.isArray(input)) {
        return Buffer.from(input as number[]);
    }
    if (input instanceof ArrayBuffer) {
        return Buffer.from(new Uint8Array(input));
    }
    if (ArrayBuffer.isView(input)) {
        return Buffer.from(input.buffer, input.byteOffset, input.byteLength);
    }
    throw TYPE_ERROR;
};

/**
 * If input is a buffer, transforms it into a UTF-8 string. Zip inputs are
 * extracted and decoded. String inputs are passed through unchanged.
 *
 * @param input Project data
 * @param isSprite Whether the input should be treated as a sprite (true) or a
 * whole project (false)
 * @returns The project JSON string and the zip archive (null for plain JSON)
 */
export default async function unpack(
    input: unknown,
    isSprite: boolean
): Promise<[string, ProjectZip | null]> {
    if (typeof input === 'string') {
        return [input, null];
    }

    let buffer: Buffer;
    try {
        buffer = toBuffer(input);
    } catch {
        throw TYPE_ERROR;
    }

    // Determine format from the byte signature; the file suffix is unreliable
    // and MIME information is unavailable when loading projects over the network.
    // https://en.wikipedia.org/wiki/List_of_file_signatures
    const signature = buffer.subarray(0, 3).join(' ');
    const isLegacy = signature.startsWith('83 99 114');
    const isZip = signature.startsWith('80 75');

    if (isLegacy) {
        throw LEGACY_ERROR;
    }
    if (!isZip) {
        // The native TextDecoder handles much larger values than the JavaScript
        // polyfill for Buffer.toString('utf-8'), particularly in Chrome.
        return [new TextDecoder().decode(buffer), null];
    }

    return unzip(buffer, isSprite);
}
