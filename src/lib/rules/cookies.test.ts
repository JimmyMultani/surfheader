import { describe, expect, it } from 'vitest';
import { createCookieRule } from '../profiles/factories';
import { getActiveCookies, getCookieProblem, mergeCookies } from './cookies';

const cookie = (name: string, value = '1') => createCookieRule({ name, value });

describe('getCookieProblem', () => {
  it('accepts blank rows and valid cookies', () => {
    expect(getCookieProblem(cookie('', ''))).toBeNull();
    expect(getCookieProblem(cookie('session_id', 'abc=def,1'))).toBeNull();
    expect(getCookieProblem(cookie('flag', ''))).toBeNull();
  });

  it('flags missing or invalid names and values that would break the header', () => {
    expect(getCookieProblem(cookie('', 'x'))?.field).toBe('name');
    expect(getCookieProblem(cookie('a b'))?.field).toBe('name');
    expect(getCookieProblem(cookie('a=b'))?.field).toBe('name');
    expect(getCookieProblem(cookie('a', 'x; y=1'))?.field).toBe('value');
    expect(getCookieProblem(cookie('a', 'x\ny'))?.field).toBe('value');
  });
});

describe('getActiveCookies', () => {
  it('skips disabled, blank, and invalid cookies', () => {
    const active = getActiveCookies([
      cookie('a'),
      createCookieRule({ name: 'b', enabled: false }),
      cookie('', ''),
      cookie('c d'),
    ]);
    expect(active.map((c) => c.name)).toEqual(['a']);
  });
});

describe('mergeCookies', () => {
  const cookies = [cookie(' a ', '1'), cookie('b', '2')];

  it('appends to the browser cookies when no row targets the header', () => {
    const headers = [{ header: 'X-A', operation: 'set' as const, value: '1' }];
    expect(mergeCookies(headers, cookies)).toEqual([
      ...headers,
      { header: 'Cookie', operation: 'append', value: 'a=1; b=2' },
    ]);
  });

  it('adds after a row that sets or appends the header', () => {
    expect(mergeCookies([{ header: 'cookie', operation: 'set', value: 'x=0' }], cookies)).toEqual([
      { header: 'cookie', operation: 'set', value: 'x=0; a=1; b=2' },
    ]);
    expect(mergeCookies([{ header: 'Cookie', operation: 'append', value: '' }], cookies)).toEqual([
      { header: 'Cookie', operation: 'append', value: 'a=1; b=2' },
    ]);
  });

  it('sends only these cookies when a row removes the header', () => {
    expect(mergeCookies([{ header: 'Cookie', operation: 'remove' }], cookies)).toEqual([
      { header: 'Cookie', operation: 'set', value: 'a=1; b=2' },
    ]);
  });

  it('leaves headers alone without active cookies', () => {
    const headers = [{ header: 'Cookie', operation: 'remove' as const }];
    expect(mergeCookies(headers, [cookie('', '')])).toBe(headers);
  });
});
