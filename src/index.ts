import unpack from './unpack.ts';
import parse from './parse.ts';
import validate from './validate.ts';
import type {ParseResult, ParserCallback, Project, ProjectZip} from './types.ts';

type InternalResult = [Project, ProjectZip | null];

const promisify = <T>(fn: (input: unknown, isSprite: boolean) => Promise<T>) =>
    (input: unknown, isSprite: boolean): Promise<T> => fn(input, isSprite);

const unpackAsync = promisify(unpack);
const parseAsync = (input: string): Promise<Project> => Promise.resolve(parse(input));

/**
 * Unpacks, parses, validates, and analyzes project files. If successful, will
 * return a valid project object with appended metadata.
 *
 * @param input Buffer or string representing the project
 * @param isSprite Whether this is a sprite (true) or a whole project (false)
 * @param callback Returns error or project data
 */
const validateProject = (input: Buffer | string, isSprite: boolean, callback: ParserCallback): void => {
    unpackAsync(input, isSprite)
        .then(unpackedProject => parseAsync(unpackedProject[0])
            .then(parsed => validate(isSprite, parsed))
            .then(validatedProject => [validatedProject, unpackedProject[1]] as InternalResult))
        .then(result => callback(null, result), callback);
};

export default validateProject;
