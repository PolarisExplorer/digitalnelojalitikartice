import { BrowserMultiFormatReader } from '@zxing/browser';
import { BarcodeFormat as ZXingFormat, DecodeHintType } from '@zxing/library';
import type { BarcodeFormat } from '../types/card';

export interface ScanResult {
  text: string;
  format: BarcodeFormat;
}

const ALL_ZXING_FORMATS = [
  ZXingFormat.EAN_13,
  ZXingFormat.EAN_8,
  ZXingFormat.CODE_128,
  ZXingFormat.CODE_39,
  ZXingFormat.UPC_A,
  ZXingFormat.UPC_E,
  ZXingFormat.ITF,
  ZXingFormat.QR_CODE,
  ZXingFormat.DATA_MATRIX,
  ZXingFormat.PDF_417,
  ZXingFormat.AZTEC
];

export function mapZXingFormat(zxingFormat: ZXingFormat): BarcodeFormat {
  switch (zxingFormat) {
    case ZXingFormat.EAN_13:
      return 'EAN-13';
    case ZXingFormat.EAN_8:
      return 'EAN-8';
    case ZXingFormat.CODE_128:
      return 'Code 128';
    case ZXingFormat.CODE_39:
      return 'Code 39';
    case ZXingFormat.UPC_A:
      return 'UPC-A';
    case ZXingFormat.UPC_E:
      return 'UPC-E';
    case ZXingFormat.ITF:
      return 'ITF';
    case ZXingFormat.QR_CODE:
      return 'QR Code';
    case ZXingFormat.DATA_MATRIX:
      return 'Data Matrix';
    case ZXingFormat.PDF_417:
      return 'PDF417';
    case ZXingFormat.AZTEC:
      return 'Aztec';
    default:
      return 'Code 128';
  }
}

export function createConfiguredReader(): BrowserMultiFormatReader {
  const hints = new Map();
  hints.set(DecodeHintType.POSSIBLE_FORMATS, ALL_ZXING_FORMATS);
  hints.set(DecodeHintType.TRY_HARDER, true);
  return new BrowserMultiFormatReader(hints);
}

/**
 * Decodes a barcode or QR code from an image File (e.g. gallery photo or screenshot).
 */
export async function decodeBarcodeFromFile(file: File): Promise<ScanResult> {
  const reader = createConfiguredReader();
  const objectUrl = URL.createObjectURL(file);
  try {
    const result = await reader.decodeFromImageUrl(objectUrl);
    return {
      text: result.getText(),
      format: mapZXingFormat(result.getBarcodeFormat())
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
