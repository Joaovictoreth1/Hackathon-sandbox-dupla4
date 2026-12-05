import { ESLint } from 'eslint';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

it.each([
  ['account', '../card/CardPage'],
  ['account', '@dupla4/card'],
  ['card', '../account/AccountPage'],
  ['card', '@dupla4/account'],
])('impede que %s importe %s', async (module, target) => {
  const cwd = fileURLToPath(new URL('../../../../', import.meta.url));
  const eslint = new ESLint({ cwd });
  const [result] = await eslint.lintText(`import feature from '${target}'; export default feature;`, {
    filePath: `apps/web/src/modules/${module}/fitness.ts`,
  });
  expect(result.messages.map((message) => message.ruleId)).toContain('no-restricted-imports');
});
