// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const workflow = readFileSync(new URL('../../.github/workflows/ci.yml', import.meta.url), 'utf8');
const manifest = JSON.parse(
  readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
) as { engines: { node: string } };

describe('CI Node.js bootstrap', () => {
  it('selects a compatible Node major directly instead of requiring a checkout-local version file', () => {
    const setup = workflow.match(/- name: Set up Node\.js\n[\s\S]*?(?=\n {6}- name:|$)/)?.[0];
    expect(setup).toBeDefined();
    const major = setup?.match(/^\s+node-version:\s*['"]?(\d+)['"]?\s*$/m)?.[1];
    expect(major).toBe('22');
    expect(Number(major)).toBe(Number(manifest.engines.node.match(/^>=(\d+)\./)?.[1]));
    expect(setup).not.toContain('node-version-file:');
    expect(setup).toMatch(/^\s+cache: npm\s*$/m);
  });

  it('retains installation, validation, production-build and desktop/mobile browser checks', () => {
    for (const command of [
      'npm ci',
      'npm run check',
      'npm run build',
      'npx playwright install --with-deps chromium',
      'npm run test:e2e',
    ])
      expect(workflow).toContain(`run: ${command}`);
  });
});
