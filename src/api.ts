import {match, mergePropertyArrays, replaceExtension} from '@augment-vir/common';
import {joinFilesToDir, readDirRecursive, writeFileAndDir} from '@augment-vir/node';
import {existsSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';
import {dirname, relative, resolve} from 'node:path';

/**
 * Default filter options for {@link exportEverything}.
 *
 * @category Internal
 */
export const defaultFilterOptions: FilterOptions = {
    include: [
        /\.ts$/,
    ],
    exclude: [
        '.mock.',
        '.test.',
        '.script.',
        '.example.',
        '.snapshot.',
    ],
};

/**
 * Filter options type for {@link exportEverything}.
 *
 * @category Internal
 */
export type FilterOptions = {
    include: (string | RegExp)[];
    exclude: (string | RegExp)[];
};

/**
 * Lists all exports for files in the same directory (recursively) as the given index path, taking
 * into account filter options.
 *
 * @category Internal
 */
export async function getAllExports(
    indexPath: string,
    /**
     * If any options are provided here, the defaults are not used.
     *
     * @default defaultFilterOptions
     */
    filterOptions?: Partial<FilterOptions> | undefined,
): Promise<string[]> {
    const mergedFilterOptions: FilterOptions = mergePropertyArrays(defaultFilterOptions, {
        exclude: [],
        include: [],
        ...filterOptions,
    });
    const dirPath = dirname(indexPath);

    const stringUserIncludes = (filterOptions?.include || []).map((include) => String(include));
    const fixedExclude = stringUserIncludes.length
        ? mergedFilterOptions.exclude.filter(
              (exclude) => !stringUserIncludes.includes(String(exclude)),
          )
        : mergedFilterOptions.exclude;

    const stringUserExcludes = (filterOptions?.exclude || []).map((exclude) => String(exclude));
    const fixedInclude = stringUserExcludes.length
        ? mergedFilterOptions.include.filter(
              (include) => !stringUserExcludes.includes(String(include)),
          )
        : mergedFilterOptions.include;

    const allChildren = joinFilesToDir(dirPath, await readDirRecursive(dirPath));

    return allChildren.filter((child) => {
        return (
            child !== indexPath &&
            fixedInclude.some((pattern) => match(child, pattern)) &&
            fixedExclude.every((pattern) => !match(child, pattern))
        );
    });
}

/**
 * Creates an export line for the given child path, relative to the given index path.
 *
 * @category Internal
 */
export function createExportLine({
    childPath,
    indexPath,
}: {
    indexPath: string;
    childPath: string;
}): string {
    const relativePath = relative(
        dirname(indexPath),
        replaceExtension({
            path: childPath,
            newExtension: '.js',
        }),
    );

    /* node:coverage ignore next 1: covering edge case of relative path prefixes. */
    return `export * from '${relativePath.startsWith('.') ? '' : './'}${relativePath}';`;
}

/**
 * Get all exports for the given index file path and write them to that file.
 *
 * @category API
 */
export async function exportEverything(
    indexPath: string,
    /**
     * If any options are provided here, the defaults are not used.
     *
     * @default defaultFilterOptions
     */
    filterOptions?: Partial<FilterOptions> | undefined,
) {
    indexPath = resolve(indexPath);
    if (!existsSync(indexPath)) {
        await writeFileAndDir(indexPath, '');
    }

    const allExports = await getAllExports(indexPath, filterOptions);
    const fileContents: string =
        allExports
            .map((childPath) =>
                createExportLine({
                    childPath,
                    indexPath,
                }),
            )
            .join('\n') || 'export {};';

    await writeFile(indexPath, fileContents + '\n');
}
