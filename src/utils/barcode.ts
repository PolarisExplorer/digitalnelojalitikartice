import JsBarcode from 'jsbarcode';
import bwipjs from 'bwip-js';
import type { BarcodeFormat } from '../types/card';

export const SUPPORTED_FORMATS: {
  value: BarcodeFormat;
  label: string;
  is2D: boolean;
  hint: string;
}[] = [
  { value: 'EAN-13', label: 'EAN-13', is2D: false, hint: '12 ili 13 cifara (standardni maloprodajni)' },
  { value: 'EAN-8', label: 'EAN-8', is2D: false, hint: '7 ili 8 cifara (kratki maloprodajni)' },
  { value: 'Code 128', label: 'Code 128', is2D: false, hint: 'Slova, brojevi i simboli (najčešći)' },
  { value: 'Code 39', label: 'Code 39', is2D: false, hint: 'Velika slova, brojevi i - . $ / + %' },
  { value: 'UPC-A', label: 'UPC-A', is2D: false, hint: '11 ili 12 cifara' },
  { value: 'UPC-E', label: 'UPC-E', is2D: false, hint: '6, 7 ili 8 cifara' },
  { value: 'ITF', label: 'ITF', is2D: false, hint: 'Paran broj cifara (Interleaved 2 of 5)' },
  { value: 'QR Code', label: 'QR Code', is2D: true, hint: '2D QR kod (tekst, broj ili link)' },
  { value: 'Data Matrix', label: 'Data Matrix', is2D: true, hint: '2D matrični kod' },
  { value: 'PDF417', label: 'PDF417', is2D: true, hint: '2D složeni bar-kod' },
  { value: 'Aztec', label: 'Aztec', is2D: true, hint: '2D Aztec kod' }
];

export function is2DFormat(format: BarcodeFormat): boolean {
  return format === 'QR Code' || format === 'Data Matrix' || format === 'PDF417' || format === 'Aztec';
}

const JSBARCODE_FORMAT_MAP: Record<string, string> = {
  'EAN-13': 'EAN13',
  'EAN-8': 'EAN8',
  'Code 128': 'CODE128',
  'Code 39': 'CODE39',
  'UPC-A': 'UPC',
  'UPC-E': 'UPCE',
  ITF: 'ITF'
};

const BWIP_FORMAT_MAP: Record<BarcodeFormat, string> = {
  'EAN-13': 'ean13',
  'EAN-8': 'ean8',
  'Code 128': 'code128',
  'Code 39': 'code39',
  'UPC-A': 'upca',
  'UPC-E': 'upce',
  ITF: 'interleaved2of5',
  'QR Code': 'qrcode',
  'Data Matrix': 'datamatrix',
  PDF417: 'pdf417',
  Aztec: 'azteccode'
};

/**
 * Validates whether a card number matches the selected barcode format.
 * Preserves exact leading zeros and never mutates the input string.
 */
export function validateBarcodeValue(value: string, format: BarcodeFormat): string | null {
  const trimmed = value;
  if (!trimmed) {
    return 'Broj kartice ne može biti prazan.';
  }

  switch (format) {
    case 'EAN-13':
      if (!/^\d{12,13}$/.test(trimmed)) {
        return 'EAN-13 zahteva tačno 12 ili 13 cifara.';
      }
      return null;
    case 'EAN-8':
      if (!/^\d{7,8}$/.test(trimmed)) {
        return 'EAN-8 zahteva tačno 7 ili 8 cifara.';
      }
      return null;
    case 'UPC-A':
      if (!/^\d{11,12}$/.test(trimmed)) {
        return 'UPC-A zahteva tačno 11 ili 12 cifara.';
      }
      return null;
    case 'UPC-E':
      if (!/^\d{6,8}$/.test(trimmed)) {
        return 'UPC-E zahteva 6 do 8 cifara.';
      }
      return null;
    case 'ITF':
      if (!/^\d+$/.test(trimmed) || trimmed.length % 2 !== 0) {
        return 'ITF zahteva paran broj cifara.';
      }
      return null;
    case 'Code 39':
      if (!/^[0-9A-Z\-. $/+%]+$/.test(trimmed)) {
        return 'Code 39 podržava samo velika slova (A-Z), cifre i znakove - . $ / + %.';
      }
      return null;
    default:
      return null;
  }
}

/**
 * Renders a barcode into an SVG string (for 1D via JsBarcode and 2D via bwip-js).
 * Preserves exact value including leading zeros.
 */
export function renderBarcodeToSvg(value: string, format: BarcodeFormat): string {
  if (!value) {
    throw new Error('Broj kartice je prazan.');
  }

  if (!is2DFormat(format)) {
    const jsbFormat = JSBARCODE_FORMAT_MAP[format];
    if (jsbFormat && typeof document !== 'undefined') {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      JsBarcode(svg, value, {
        format: jsbFormat,
        displayValue: false,
        margin: 12,
        width: 2.2,
        height: 96,
        background: '#ffffff',
        lineColor: '#000000',
        flat: false
      });
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      svg.style.maxWidth = '100%';
      svg.style.height = 'auto';
      return new XMLSerializer().serializeToString(svg);
    }
  }

  // 2D formats (and non-DOM fallback) via bwip-js
  const bcid = BWIP_FORMAT_MAP[format];
  const svg = bwipjs.toSVG({
    bcid,
    text: value,
    scale: is2DFormat(format) ? 4 : 3,
    paddingwidth: 4,
    paddingheight: 4,
    backgroundcolor: 'ffffff',
    barcolor: '000000'
  });

  return svg;
}
