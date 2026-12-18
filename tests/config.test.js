import { describe, expect, it } from 'vitest';
import { buildQuery, DEFAULT_API_URL, normalizeServerUrl } from '../src/config.js';

describe('normalizeServerUrl', () => {
  it('removes trailing slashes and surrounding spaces', () => {
    expect(normalizeServerUrl('  http://localhost:8000///  ')).toBe('http://localhost:8000');
  });

  it('supports HTTPS addresses', () => {
    expect(normalizeServerUrl('https://api.example.test/')).toBe('https://api.example.test');
  });

  it('rejects invalid addresses', () => {
    expect(() => normalizeServerUrl('not a url')).toThrow('корректный адрес');
    expect(() => normalizeServerUrl('ftp://example.test')).toThrow('http://');
    expect(() => normalizeServerUrl('')).toThrow('Укажите адрес');
  });

  it('uses the local server as the default', () => {
    expect(DEFAULT_API_URL).toBe('http://127.0.0.1:8000');
  });
});

describe('buildQuery', () => {
  it('encodes search and category parameters', () => {
    expect(buildQuery({ search: 'настольная лампа', category: 'Дом и быт' }))
      .toBe('?search=%D0%BD%D0%B0%D1%81%D1%82%D0%BE%D0%BB%D1%8C%D0%BD%D0%B0%D1%8F+%D0%BB%D0%B0%D0%BC%D0%BF%D0%B0&category=%D0%94%D0%BE%D0%BC+%D0%B8+%D0%B1%D1%8B%D1%82');
  });

  it('skips empty values and returns empty string without filters', () => {
    expect(buildQuery({ search: '', category: null, status: undefined })).toBe('');
    expect(buildQuery({ status: 'available' })).toBe('?status=available');
  });
});
