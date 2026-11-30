
import { describe, it, expect } from 'vitest';

import {
  validatePhoto,
  validateUpload,
  MAX_FILE_BYTES
} from './validation.js';

const file = (type = 'image/jpeg', size = 100) => ({
  type,
  size,
  name: 'test.jpg'
});

describe('Photo validation', () => {
  it('accepts supported images', () => {
    expect(validatePhoto(file())).toBeNull();
  });

  it('rejects unsupported formats', () => {
    expect(validatePhoto(file('image/gif')))
      .toMatch(/JPG, PNG/);
  });

  it('rejects files larger than 8 MB', () => {
    expect(validatePhoto(file('image/jpeg', MAX_FILE_BYTES + 1)))
      .toMatch(/8 MB/);
  });

  it('rejects empty files', () => {
    expect(validatePhoto(file('image/jpeg', 0)))
      .toMatch(/empty/);
  });
});

describe('Upload validation', () => {
  it('requires a visitor name', () => {
    expect(validateUpload(' ', [file()], true))
      .toMatch(/name/);
  });

  it('requires at least one photo', () => {
    expect(validateUpload('Sam', [], true))
      .toMatch(/at least one/);
  });

  it('requires consent', () => {
    expect(validateUpload('Sam', [file()], false))
      .toMatch(/consent/);
  });

  it('accepts valid uploads', () => {
    expect(validateUpload('Sam', [file()], true))
      .toBeNull();
  });

  it('rejects more than 8 photos', () => {
    const files = Array.from({ length: 9 }, () => file());

    expect(validateUpload('Sam', files, true))
      .toMatch(/no more than 8/);
  });
});
