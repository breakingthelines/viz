import { describe, expect, it } from 'vitest';

import { showExportBrand } from './export';

function node(attr: string) {
  return { style: { display: 'none' }, hasAttribute: (a: string) => a === attr };
}

describe('showExportBrand', () => {
  it('shows the footer and wordmark for a capture, then restores them', () => {
    const footer = node('data-block-colophon');
    const brand = node('data-block-brand');
    const el = { querySelectorAll: () => [footer, brand] } as unknown as HTMLElement;
    const restore = showExportBrand(el);
    expect(footer.style.display).toBe('flex');
    expect(brand.style.display).toBe('inline-flex');
    restore();
    expect(footer.style.display).toBe('none');
    expect(brand.style.display).toBe('none');
  });
});
