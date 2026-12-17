import { describe, expect, it } from 'vitest';
import { resolveDensity } from './types';

describe('resolveDensity', () => {
  it('draws the retired chat density as an article', () => {
    expect(resolveDensity('chat')).toBe('article');
    expect(resolveDensity('article')).toBe('article');
    expect(resolveDensity(undefined)).toBe('article');
  });

  it('keeps the picker tile', () => {
    expect(resolveDensity('tile')).toBe('tile');
  });
});
