import { describe, expect, it } from 'vitest';
import { BARCODE_SAMPLES, gs1CheckDigit, normalizeBarcodeInput } from './barcode';

describe('gs1CheckDigit', () => {
  it('computes EAN-13 check digits', () => {
    expect(gs1CheckDigit('590123412345')).toBe(7);
    expect(gs1CheckDigit('400638133393')).toBe(1);
  });

  it('computes UPC-A check digits', () => {
    expect(gs1CheckDigit('03600029145')).toBe(2);
    expect(gs1CheckDigit('12345678901')).toBe(2);
  });
});

describe('normalizeBarcodeInput', () => {
  it('keeps the built-in samples valid', () => {
    expect(normalizeBarcodeInput('EAN13', BARCODE_SAMPLES.EAN13)).toEqual({ ok: true, value: '5901234123457' });
    expect(normalizeBarcodeInput('UPC', BARCODE_SAMPLES.UPC)).toEqual({ ok: true, value: '123456789012' });
  });

  it('appends the EAN-13 check digit to 12-digit input', () => {
    expect(normalizeBarcodeInput('EAN13', '123456789012')).toEqual({ ok: true, value: '1234567890128' });
  });

  it('ignores non-digit separators in EAN-13 input', () => {
    expect(normalizeBarcodeInput('EAN13', '4 006381 333931')).toEqual({ ok: true, value: '4006381333931' });
  });

  it('rejects a wrong EAN-13 check digit', () => {
    const result = normalizeBarcodeInput('EAN13', '4006381333932');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('expected 1');
  });

  it('rejects EAN-13 input of the wrong length', () => {
    expect(normalizeBarcodeInput('EAN13', '12345').ok).toBe(false);
  });

  it('appends the UPC-A check digit to 11-digit input', () => {
    expect(normalizeBarcodeInput('UPC', '03600029145')).toEqual({ ok: true, value: '036000291452' });
  });

  it('uppercases Code 39 input and strips unsupported characters', () => {
    expect(normalizeBarcodeInput('CODE39', 'hello_world-1')).toEqual({ ok: true, value: 'HELLOWORLD-1' });
    expect(normalizeBarcodeInput('CODE39', '___').ok).toBe(false);
  });

  it('accepts ASCII text for Code 128 and rejects empty or non-ASCII text', () => {
    expect(normalizeBarcodeInput('CODE128', 'https://example.com')).toEqual({ ok: true, value: 'https://example.com' });
    expect(normalizeBarcodeInput('CODE128', '').ok).toBe(false);
    expect(normalizeBarcodeInput('CODE128', 'café').ok).toBe(false);
  });
});
