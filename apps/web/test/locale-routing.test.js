import { describe, expect, it } from 'vitest';
import { routing } from '../src/i18n/routing.js';

describe('locale routing', () => {
  it('defines Indonesian as default with English available', () => {
    expect(routing.defaultLocale).toBe('id');
    expect(routing.locales).toEqual(['id', 'en']);
  });
});
