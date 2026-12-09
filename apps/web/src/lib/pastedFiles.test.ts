import { describe, expect, it } from 'vitest';
import { pastedFileName } from './pastedFiles';

describe('pastedFileName', () => {
  it('names screenshots by time and order, with the right extension', () => {
    const when = new Date(2026, 11, 7, 14, 32);
    expect(pastedFileName('image/png', when, 0)).toBe('screenshot-2026-12-07-1432-1.png');
    expect(pastedFileName('image/jpeg', when, 1)).toBe('screenshot-2026-12-07-1432-2.jpg');
    expect(pastedFileName('image/unknown', when, 0)).toBe('screenshot-2026-12-07-1432-1.png');
  });
});
