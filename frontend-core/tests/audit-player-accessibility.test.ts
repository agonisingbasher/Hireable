import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const source = readFileSync(path.resolve(__dirname, '../components/interview/interview-audit-player.tsx'), 'utf8');

describe('Issues #119/#130: audit player', () => {
  it('keeps hours in timestamps at or beyond 3600s', () => {
    expect(source).toContain('Math.floor(seconds / 3600)');
    expect(source).not.toContain('timestamp % 3600');
  });
  it('labels the scrubber and supports a captions track', () => {
    expect(source).toContain('aria-label="Seek recording"');
    expect(source).toContain('kind="captions"');
    expect(source).toContain('captionsUrl');
  });
});
