import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const source = readFileSync(path.resolve(__dirname, '../app/not-found.tsx'), 'utf8');

describe('Issue #146: 404 link semantics', () => {
  it('uses Button asChild so the link is the single tab stop', () => {
    expect(source).toContain('<Button asChild');
    expect(source).toContain('<Link href="/dashboard">');
  });
});
