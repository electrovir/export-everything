#!/usr/bin/env node

import {runExportEverythingCli} from './cli.js';

await runExportEverythingCli(process.argv, import.meta);
