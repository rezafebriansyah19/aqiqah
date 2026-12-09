import fs from 'node:fs';
import path from 'node:path';

const ignoredDirectories = new Set(['.git', '.npm-cache', '.next', 'coverage', 'node_modules']);
const forbiddenExtensions = new Set(['.ts', '.tsx', '.mts', '.cts']);
const violations = [];

function inspect(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) inspect(fullPath);
      continue;
    }

    if (forbiddenExtensions.has(path.extname(entry.name)) || entry.name === 'tsconfig.json') {
      violations.push(fullPath);
    }
  }
}

inspect(process.cwd());

if (violations.length > 0) {
  console.error('TypeScript files/configuration are not allowed:');
  for (const violation of violations) console.error(`- ${violation}`);
  process.exitCode = 1;
} else {
  console.log('JavaScript-only source check passed.');
}
