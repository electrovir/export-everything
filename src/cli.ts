import {FlagRequirement, parseArgs} from 'cli-vir';
import {exportEverything, type FilterOptions} from './api.js';

/**
 * Runs the export everything CLI directly.
 *
 * @category CLI
 */
export async function runExportEverythingCli(
    /**
     * Raw CLI args passed to the CLI args parser. This does not need to include the package's bin
     * name.
     */
    rawArgs: ReadonlyArray<string>,
    /** Should be the `import.meta` from the entry-point script file. */
    importMeta?: Readonly<Pick<ImportMeta, 'filename'>> | undefined,
) {
    const args = parseArgs(
        rawArgs,
        {
            indexPath: {
                description: 'Path to the index file which all exports should be dumped to.',
                position: 0,
                required: true,
            },
            exclude: {
                description: 'A pattern for files paths to exclude from exports.',
                flag: {
                    allowMultiple: true,
                    valueRequirement: FlagRequirement.Required,
                },
            },
            include: {
                description: 'A pattern for file paths to include in exports.',
                flag: {
                    allowMultiple: true,
                    valueRequirement: FlagRequirement.Required,
                },
            },
        },
        {
            importMeta: importMeta || {
                filename: 'cli.script.js',
            },
            binName: [
                'ee',
                'export-everything',
            ],
        },
    );

    const filterOptions: Partial<FilterOptions> = {};
    if (args.exclude.length) {
        filterOptions.exclude = args.exclude;
    }
    if (args.include.length) {
        filterOptions.include = args.include;
    }

    await exportEverything(
        args.indexPath,
        Object.keys(filterOptions).length ? filterOptions : undefined,
    );
}
