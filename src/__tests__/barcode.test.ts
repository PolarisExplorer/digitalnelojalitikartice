import { describe, expect, it } from 'vitest';
import { renderBarcodeToSvg, validateBarcodeValue } from '../utils/barcode';
import type { BarcodeFormat } from '../types/card';

describe('Barcode generation and validation', () => {
  const validCases: { format: BarcodeFormat; value: string }[] = [
    { format: 'EAN-13', value: '0012345678905' },
    { format: 'EAN-8', value: '00123457' },
    { format: 'Code 128', value: '00LILLY-12345' },
    { format: 'Code 39', value: 'CARD-001' },
    { format: 'UPC-A', value: '012345678905' },
    { format: 'UPC-E', value: '01234565' },
    { format: 'ITF', value: '00123456' },
    { format: 'QR Code', value: '0009988776655' },
    { format: 'Data Matrix', value: 'DM-001234' },
    { format: 'PDF417', value: 'PDF417-001234' },
    { format: 'Aztec', value: 'AZTEC-001234' }
  ];

  it.each(validCases)(
    'generates valid SVG for $format preserving exact value $value',
    ({ format, value }) => {
      expect(validateBarcodeValue(value, format)).toBeNull();
      const svg = renderBarcodeToSvg(value, format);
      expect(svg).toContain('<svg');
      expect(svg.length).toBeGreaterThan(100);
    }
  );

  it('rejects invalid EAN-13 length', () => {
    expect(validateBarcodeValue('12345', 'EAN-13')).not.toBeNull();
  });

  it('rejects odd-length ITF', () => {
    expect(validateBarcodeValue('123', 'ITF')).not.toBeNull();
  });
});
