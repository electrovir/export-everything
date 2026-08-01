import {assert, AssertionError, assertWrap, check} from '@augment-vir/assert';
import {readFileIfExists, writeDirContents} from '@augment-vir/node';
import {describe, extractTestName, it, type UniversalTestContext} from '@augment-vir/test';
import {existsSync} from 'node:fs';
import {mkdir, readFile, rm} from 'node:fs/promises';
import {dirname, join, relative} from 'node:path';
import {runPackageCli} from 'test-as-package';
import {runExportEverythingCli} from './cli.js';
import {repoDirPath, testFilesDirPath} from './file-paths.mock.js';

describe(runExportEverythingCli.name, () => {
    const testCases: {it: string; extraArgs?: ReadonlyArray<string>}[] = [
        {
            it: 'works without extra args',
        },
        {
            it: 'supports custom exclude',
            extraArgs: [
                '--exclude=.ts',
            ],
        },
        {
            it: 'supports custom include',
            extraArgs: [
                '--include=.script.',
                '--include=.mock.',
            ],
        },
    ];

    const dummyFile = 'export {};\n';

    async function runCliTest(
        contextOrForcedPathPath: UniversalTestContext | string,
        binName: string | undefined,
        extraArgs: ReadonlyArray<string> = [],
    ) {
        const indexFilePath: string = check.isString(contextOrForcedPathPath)
            ? contextOrForcedPathPath
            : join(
                  testFilesDirPath,

                  assertWrap
                      .isDefined(extractTestName(contextOrForcedPathPath).split(' > ').slice(-1)[0])
                      .replaceAll(' ', '_'),
                  'index.ts',
              );

        await mkdir(dirname(indexFilePath), {
            recursive: true,
        });
        await writeDirContents(dirname(indexFilePath), {
            'top.ts': dummyFile,
            'ignore.test.ts': dummyFile,
            'ignore.mock.ts': dummyFile,
            'ignore.script.ts': dummyFile,
            nested: {
                'inside.ts': dummyFile,
                'ignore.test.ts': dummyFile,
                'ignore.mock.ts': dummyFile,
                'ignore.script.ts': dummyFile,
            },
        });

        const indexFileContentsBefore = await readFileIfExists(indexFilePath);

        const commandArgs = [
            relative(repoDirPath, indexFilePath),
            ...extraArgs,
        ];

        if (binName) {
            await runPackageCli({
                commandArgs,
                cwd: repoDirPath,
                hookUpToConsole: true,
                rejectOnError: true,
                executableName: binName,
            });
        } else {
            await runExportEverythingCli(commandArgs);
        }

        const indexFileContentsAfter = String(await readFile(indexFilePath));

        assert.strictEquals(indexFileContentsBefore, indexFileContentsAfter);
    }

    function createTestCases(binName: string | undefined) {
        testCases.forEach((testCase) => {
            it(testCase.it, async (testContext) => {
                await runCliTest(testContext, binName, testCase.extraArgs);
            });
        });
    }

    describe('with short bin name', () => {
        createTestCases('ee');
    });
    describe('with long bin name', () => {
        createTestCases('export-everything');
    });
    describe('with direct function', () => {
        createTestCases(undefined);
    });

    it('works with missing index.ts file', async () => {
        const indexTsPath = join(testFilesDirPath, 'missing', 'index.ts');

        try {
            await rm(dirname(indexTsPath), {
                recursive: true,
                force: true,
            });
            assert.isFalse(existsSync(indexTsPath));

            await assert.throws(() => runCliTest(indexTsPath, undefined), {
                matchConstructor: AssertionError,
            });
            await runCliTest(indexTsPath, undefined);
            assert.isTrue(existsSync(indexTsPath));
        } finally {
            await rm(dirname(indexTsPath), {
                recursive: true,
            });
        }
    });
});
