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

// Glob patterns need forward slashes; a backslash is an escape character there.
const toPattern = pattern => path.sep === '\\' ? pattern.replaceAll('\\', '/') : pattern;
const toNativePath = file => path.sep === '\\' ? path.normalize(file) : file;

const patterns = cli.input.map(pattern => toPattern(pattern));
const matches = await globby(patterns, {expandDirectories: false, onlyFiles: false, dot: cli.flags.dot});
const files = matches.map(file => toNativePath(file));
await trash(files);

if (cli.flags.verbose) {
	for (const file of files) {
		console.log(file);
	}
}
