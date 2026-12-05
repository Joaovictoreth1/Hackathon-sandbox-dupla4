import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const restrictions = [
  { packageName: 'account', forbidden: 'cards' },
  { packageName: 'cards', forbidden: 'account' },
];
const importPattern = /\b(?:from\s*|import\s*\(?|require\s*\()\s*['"]([^'"]+)['"]/g;
const violations = [];

function isForbidden(importPath, importer, forbidden) {
  const namespacedPackage = `@dupla4/${forbidden}`;
  if (importPath === namespacedPackage || importPath.startsWith(`${namespacedPackage}/`)) return true;
  if (/^apps(?:\/|$)/.test(importPath)) return true;
  if (!/^\.{1,2}\//.test(importPath)) return false;
  const target = resolve(dirname(importer), importPath);
  return [join(root, 'packages', forbidden), join(root, 'apps')]
    .some((directory) => target === directory || target.startsWith(directory + sep));
}

async function visit(directory, forbidden) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await visit(path, forbidden);
      continue;
    }
    if (!/\.[jt]sx?$/.test(entry.name)) continue;
    const source = await readFile(path, 'utf8');
    for (const match of source.matchAll(importPattern)) {
      const importPath = match[1];
      if (isForbidden(importPath, path, forbidden)) {
        violations.push(`${relative(root, path)} -> ${importPath}`);
      }
    }
  }
}

for (const { packageName, forbidden } of restrictions) {
  await visit(join(root, 'packages', packageName, 'src'), forbidden);
}

if (violations.length) {
  console.error(`Imports fora das fronteiras dos módulos:\n${violations.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log('Fronteiras dos módulos verificadas.');
}
