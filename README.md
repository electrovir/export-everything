# export-everything

Dumps all exports to a provided `index.ts` (or really whatever name you provide) file, with some good defaults (like ignoring `.test.` files).

Full reference docs: https://electrovir.github.io/export-everything

## Install

Global install is recommended (but not required):

```sh
npm i -g export-everything
```

## CLI Usage

`ee src/index.ts`

```
NAME
    ee
    export-everything

SYNOPSIS
    ee [options] <index-path>
    export-everything [options] <index-path>

POSITIONAL ARGUMENTS
    <index-path>                Path to the index file which all exports should be dumped to. (required; type: string)

OPTIONS
    (All option keys are case-insensitive; snake_case, camelCase, and kebab-case variants are accepted.)

    --exclude <string>          A pattern for files path to exclude from exports. Setting any custom exclude or include patterns will disable the default include and exclude patterns.  (repeatable; type: string; value required)
    --help                      Print this help message.
    --include <string>          A pattern for file paths to include in export. Setting any custom exclude or include patterns will disable the default include and exclude patterns.  (repeatable; type: string; value required)
```

## API Usage

<!-- example-link: src/api.example.ts -->

```TypeScript
import {exportEverything} from 'export-everything';

await exportEverything('src/index.ts');
```
