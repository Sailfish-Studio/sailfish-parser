# @sailfish/parser

Parse, unpack and validate Scratch project files (`.sb2`, `.sb3`, `.sprite2`,
`.sprite3` and project JSON). Projects are validated against the SB3 schema
first and the SB2 schema second; invalid projects are given to
[`@sailfish/sb3fix`](https://github.com/Sailfish-Studio/sailfish-sb3fix) as a
last resort before the original validation error is reported.

## API

```js
import parser from '@sailfish/parser';
import fs from 'node:fs';

const buffer = fs.readFileSync('/path/to/project.sb3');
parser(buffer, false, (error, result) => {
    if (error) {
        // string for unpack/parse failures, or an object with
        // `validationError`, `sb3Errors` and `sb2Errors` for schema failures
        return;
    }
    const [project, zip] = result;
    console.log(project.projectVersion); // 2 or 3
});
```

`parser(input, isSprite, callback)` accepts a `Buffer` or a `string`. Pass
`isSprite = false` for a whole project and `true` for a single sprite. On
success the callback receives `[project, zip]`, where `zip` is the backing
archive (or `null` when the input was plain JSON). The validated project has
`projectVersion` set to `2` or `3`.

Validation errors are objects of the form:

```js
{
    validationError: 'Could not parse as a valid SB2 or SB3 project.',
    sb3Errors: [{keyword, instancePath, schemaPath, message, params}],
    sb2Errors: [{keyword, instancePath, schemaPath, message, params}]
}
```

Projects can contain non-finite numbers (`NaN`, `Infinity`) because the SB2/SB3
formats allow them; the internal `@sailfish/json` parser preserves them.

## Development

```bash
bun install
bun run typecheck
bun run test
bun run lint
```

## License

This Source Code Form is subject to the terms of the Mozilla Public License,
v. 2.0. A copy of the license is available in [LICENSE](LICENSE). This program is
based on the MIT-licensed `scratch-parser` by the MIT Media Lab; the original
copyright notice is reproduced in [LICENSE](LICENSE).
