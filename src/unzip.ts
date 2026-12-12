import JSZip from '@sailfish/jszip';
import type {ProjectZip} from './types.ts';

const UNZIP_ERROR = 'Failed to unzip and extract project.json, with error: ';

/**
 * Unpack a zip file into its project JSON and the archive itself.
 *
 * @param input Zip file contents
 * @param isSprite Whether the archive is a single sprite (sprite.json) or a
 * whole project (project.json)
 * @returns The project JSON string and the zip archive
 */
export default async function unzip(
    input: unknown,
    isSprite: boolean
): Promise<[string, ProjectZip]> {
    try {
        const zip = await JSZip.loadAsync(input as Parameters<typeof JSZip.loadAsync>[0]);
        // Look for the JSON file in the root or in a subdirectory; assumes there
        // is only one sprite or project JSON in the zip file.
        const pattern = isSprite ? /^([^/]*\/)?sprite\.json$/ : /^([^/]*\/)?project\.json$/;
        const file = zip.file(pattern)[0];
        if (file) {
            const project = await file.async('string');
            return [project, zip];
        }
        throw UNZIP_ERROR + 'missing project or sprite json';
    } catch (error) {
        if (typeof error === 'string' && error.startsWith(UNZIP_ERROR)) {
            throw error;
        }
        throw UNZIP_ERROR + String(error);
    }
}
