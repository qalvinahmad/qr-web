export type BarcodeFormat = 'CODE128' | 'EAN13' | 'UPC' | 'CODE39';

export type BarcodeInputResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

/** Sample values that are valid for each format (used when switching formats). */
export const BARCODE_SAMPLES: Record<Exclude<BarcodeFormat, 'CODE128' | 'CODE39'>, string> = {
  EAN13: '5901234123457',
  UPC: '123456789012',
};

/**
 * GS1 mod-10 check digit used by EAN-13 and UPC-A.
 * `body` is the number without its check digit (12 digits for EAN-13, 11 for UPC-A).
 */
export function gs1CheckDigit(body: string): number {
  let sum = 0;
  // Weights alternate 3,1,3,1... starting from the rightmost digit of the body.
  for (let i = 0; i < body.length; i++) {
    const digit = Number(body[body.length - 1 - i]);
    sum += digit * (i % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

function normalizeGs1(text: string, bodyLength: number, label: string): BarcodeInputResult {
  const digits = text.replace(/\D/g, '');
  if (digits.length === bodyLength) {
    return { ok: true, value: digits + gs1CheckDigit(digits) };
  }
  if (digits.length === bodyLength + 1) {
    const expected = gs1CheckDigit(digits.slice(0, bodyLength));
    if (Number(digits[bodyLength]) === expected) {
      return { ok: true, value: digits };
    }
    return { ok: false, error: `Invalid ${label} check digit (expected ${expected}).` };
  }
  return {
    ok: false,
    error: `${label} needs ${bodyLength} digits (check digit added automatically) or ${bodyLength + 1} digits.`,
  };
}

/** Validates and normalizes user input so JsBarcode can render it for the given format. */
export function normalizeBarcodeInput(format: BarcodeFormat, text: string): BarcodeInputResult {
  switch (format) {
    case 'EAN13':
      return normalizeGs1(text, 12, 'EAN-13');
    case 'UPC':
      return normalizeGs1(text, 11, 'UPC-A');
    case 'CODE39': {
      const value = text.toUpperCase().replace(/[^0-9A-Z\-. $/+%]/g, '');
      if (!value) {
        return { ok: false, error: 'Code 39 supports A–Z, 0–9 and - . space $ / + %.' };
      }
      return { ok: true, value };
    }
    case 'CODE128':
    default: {
      if (!text) {
        return { ok: false, error: 'Enter some text to encode.' };
      }
      // eslint-disable-next-line no-control-regex -- Code 128 encodes the ASCII range 0–127
      if (/[^\x00-\x7F]/.test(text)) {
        return { ok: false, error: 'Code 128 only supports ASCII characters.' };
      }
      return { ok: true, value: text };
    }
  }
}
