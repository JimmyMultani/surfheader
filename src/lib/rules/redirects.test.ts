import { describe, expect, it } from 'vitest';
import { createRedirectRule } from '../profiles/factories';
import type { RedirectRule } from '../profiles/types';
import { compileRedirect, getActiveRedirects, getRedirectProblem } from './redirects';

const prefix = (from: string, to: string) => createRedirectRule({ from, to });
const regex = (from: string, to: string) => createRedirectRule({ from, to, regex: true });

/** Applies a compiled redirect the way the browser would (JS regex semantics are close enough). */
function apply(rule: RedirectRule, url: string): string | null {
  const { regexFilter, regexSubstitution } = compileRedirect(rule);
  const match = new RegExp(regexFilter).exec(url);
  if (!match) return null;
  return regexSubstitution.replace(/\\(\\|\d)/g, (_, c: string) =>
    c === '\\' ? '\\' : (match[Number(c)] ?? ''),
  );
}

describe('compileRedirect', () => {
  it('keeps the rest of the URL after a prefix, escaping regex characters', () => {
    const rule = prefix('https://api.example.com', 'http://localhost:3000');
    expect(apply(rule, 'https://api.example.com/v1/users?x=1')).toBe(
      'http://localhost:3000/v1/users?x=1',
    );
    expect(apply(rule, 'https://apiXexample.com/v1')).toBeNull();
    expect(apply(rule, 'https://other.test/?u=https://api.example.com')).toBeNull();
  });

  it('turns $1 groups into the browser syntax in regex mode', () => {
    const rule = regex('^https://(\\w+)\\.prod\\.test/(.*)', 'http://localhost/$1/$2');
    expect(compileRedirect(rule).regexSubstitution).toBe('http://localhost/\\1/\\2');
    expect(apply(rule, 'https://shop.prod.test/cart')).toBe('http://localhost/shop/cart');
  });

  it('keeps literal backslashes in the target', () => {
    expect(compileRedirect(prefix('https://a.test', 'https://b.test/\\x')).regexSubstitution).toBe(
      'https://b.test/\\\\x\\1',
    );
  });
});

describe('getRedirectProblem', () => {
  it('accepts blank rows and valid redirects', () => {
    expect(getRedirectProblem(prefix('', ''))).toBeNull();
    expect(getRedirectProblem(prefix('https://a.test', 'http://localhost:3000'))).toBeNull();
    expect(getRedirectProblem(regex('^https://a\\.test/(.*)', 'http://b/$1'))).toBeNull();
  });

  it('flags missing schemes, loops, and bad regexes', () => {
    expect(getRedirectProblem(prefix('a.test', 'http://b.test'))?.field).toBe('from');
    expect(getRedirectProblem(prefix('https://a.test', 'localhost'))?.field).toBe('to');
    expect(getRedirectProblem(prefix('http://localhost', 'http://localhost:3000'))).toEqual({
      field: 'to',
      message: 'This would redirect in a loop',
    });
    expect(getRedirectProblem(regex('(?!x)', 'http://b'))?.field).toBe('from');
    expect(getRedirectProblem(regex('^a', ''))?.field).toBe('to');
  });
});

describe('getActiveRedirects', () => {
  it('skips disabled, blank, and invalid redirects', () => {
    const active = getActiveRedirects([
      prefix('https://a.test', 'http://b.test'),
      createRedirectRule({ from: 'https://c.test', to: 'http://d.test', enabled: false }),
      prefix('', ''),
      prefix('nope', 'http://e.test'),
    ]);
    expect(active).toHaveLength(1);
  });
});
