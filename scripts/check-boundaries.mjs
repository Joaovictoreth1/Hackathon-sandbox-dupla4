import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const restrictions = [
  { packageName: 'account', forbidden: /@dupla4\/cards/ },
  { packageName: 'cards', forbidden: /@dupla4\/account/ },
];
const importPattern = /(?:from\s*|import\s*\()\s*['"]([^'"]+)['"]/g;
const violations = [];

async function visit(directory, packageName) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await visit(path, packageName);
      continue;
    }
    if (!/\.[jt]sx?$/.test(entry.name)) continue;
    const source = await readFile(path, 'utf8');
    for (const match of source.matchAll(importPattern)) {
      const importPath = match[1];
      if (
        restrictions.find((item) => item.packageName === packageName)?.forbidden.test(importPath) ||
        /^apps(?:\/|$)/.test(importPath)
      ) {
        violations.push(`${relative(root, path)} -> ${importPath}`);
      }
    }
  }
}

for (const { packageName } of restrictions) {
  await visit(join(root, 'packages', packageName, 'src'), packageName);
}

if (violations.length) {
  console.error(`Imports fora das fronteiras dos módulos:\n${violations.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log('Fronteiras dos módulos verificadas.');
}
