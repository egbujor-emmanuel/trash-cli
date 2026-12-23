#!/usr/bin/env node
import path from 'node:path';
import process from 'node:process';
import meow from 'meow';
import {globby} from 'globby';
import trash from 'trash';

// Ignore all flags of `rm` program.
const ignoredFlags = [
	'r',
	'f',
	'i',
	'd',
	'P',
	'R',
	'W',
];

const ignoredFlagsConfig = {};
for (const flag of ignoredFlags) {
	ignoredFlagsConfig[flag] = {
		type: 'boolean',
	};
}

const cli = meow(`
	Usage
	  $ trash <path|glob> […]

	Options
	  --dot          Match dotfiles when using glob patterns (remember to quote the glob)
	  --verbose, -v  Print trashed items

	Examples
	  $ trash unicorn.png rainbow.png
	  $ trash '*.png' '!unicorn.png'
`, {
	importMeta: import.meta,
	flags: {
		...ignoredFlagsConfig,
		dot: {
			type: 'boolean',
		},
		verbose: {
			type: 'boolean',
			shortFlag: 'v',
		},
	},
});

if (cli.input.length === 0) {
	console.error('Specify at least one path');
	process.exit(1);
}

// Glob patterns need forward slashes; on Windows a backslash would be treated as an escape character.
const isWindows = process.platform === 'win32';
const patterns = isWindows ? cli.input.map(pattern => pattern.replaceAll('\\', '/')) : cli.input;

const globbed = await globby(patterns, {expandDirectories: false, onlyFiles: false, dot: cli.flags.dot});
const files = isWindows ? globbed.map(file => path.normalize(file)) : globbed;
await trash(files);

if (cli.flags.verbose) {
	for (const file of files) {
		console.log(file);
	}
}
