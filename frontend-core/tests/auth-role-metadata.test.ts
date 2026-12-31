import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const authStoreSource = readFileSync(
  path.resolve(__dirname, '../stores/auth-store.ts'),
  'utf8',
);

describe('Issue #141: auth fallback role metadata', () => {
  it('never derives a role from user-editable user_metadata', () => {
    expect(authStoreSource).not.toContain('user_metadata?.role');
  });

  it('derives the fallback role from server-controlled app_metadata', () => {
    expect(authStoreSource).toContain('app_metadata?.role');
  });
});
