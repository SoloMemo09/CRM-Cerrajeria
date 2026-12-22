import { describe, expect, it } from 'vitest';
import { escapeHtml, formatPrice, productImageUrl } from '../js/lib/format.js';

describe('format helpers', () => {
  it('escapes HTML special characters', () => {
    expect(escapeHtml('<script>"x" & \'y\'</script>')).toBe(
      '&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;',
    );
    expect(escapeHtml(null)).toBe('');
  });

  it('formats prices as two-decimal currency', () => {
    expect(formatPrice(120)).toBe('$120.00');
    expect(formatPrice('29.5')).toBe('$29.50');
    expect(formatPrice('no-numero')).toBe('$0.00');
  });

  it('builds product image URLs with encoded file names', () => {
    expect(productImageUrl('Carcasa de Spark')).toBe('img/Carcasa%20de%20Spark.jpg');
    expect(productImageUrl('  Chip 4D63  ')).toBe('img/Chip%204D63.jpg');
    expect(productImageUrl('')).toBe('img/llaves.jpg');
  });
});
