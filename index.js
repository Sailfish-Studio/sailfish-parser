import unpack from './lib/unpack.js';
import parse from './lib/parse.js';
import validate from './lib/validate.js';

// 回调式 API 用 Promise 包一层，替代 pify 依赖。
const promisify = fn => (...args) => new Promise((resolve, reject) => {
    fn(...args, (error, result) => (error ? reject(error) : resolve(result)));
});

const unpackAsync = promisify(unpack);
const parseAsync = promisify(parse);
const validateAsync = promisify(validate);

/**
 * Unpacks, parses, validates, and analyzes Scratch projects. If successful,
 * will return a valid Scratch project object with appended metadata.
 * @param {Buffer | string} input    Buffer or string representing project
 * @param {boolean}         isSprite Whether this is a sprite (true) or whole project (false)
 * @param {Function}        callback Returns error or project data
 */
const validateProject = (input, isSprite, callback) => {
    unpackAsync(input, isSprite)
        .then(unpackedProject => parseAsync(unpackedProject[0])
            .then(parsed => validateAsync(isSprite, parsed))
            .then(validatedProject => [validatedProject, unpackedProject[1]]))
        .then(result => callback(null, result), callback);
};

export default validateProject;
