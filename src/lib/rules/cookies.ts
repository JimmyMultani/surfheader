import type { CookieRule } from '../profiles/types';
import { isValidHeaderName, isValidHeaderValue } from './headers';
import type { ModifyHeaderInfo } from './types';

export interface CookieProblem {
  field: 'name' | 'value';
  message: string;
}

/** Why a cookie can't be sent, or `null` if it's fine (or still blank). */
export function getCookieProblem(cookie: CookieRule): CookieProblem | null {
  const name = cookie.name.trim();
  if (name === '' && cookie.value === '') return null;
  if (name === '') return { field: 'name', message: 'Enter a cookie name' };
  // Cookie names are HTTP tokens, the same characters as header names.
  if (!isValidHeaderName(name)) {
    return { field: 'name', message: 'Names can\'t contain spaces or ()<>@,;:\\"/[]?={}' };
  }
  // A `;` would start another cookie; control characters would break the header.
  if (cookie.value.includes(';') || !isValidHeaderValue(cookie.value)) {
    return { field: 'value', message: "Values can't contain ; or line breaks" };
  }
  return null;
}

/** Enabled, named, valid cookies. */
export function getActiveCookies(cookies: CookieRule[]): CookieRule[] {
  return cookies.filter((c) => c.enabled && c.name.trim() !== '' && getCookieProblem(c) === null);
}

/**
 * Adds a profile's cookies to its request header changes. Cookies go after any
 * the request already has, so a header row for `Cookie` keeps working:
 *
 * - no row: append to the browser's own cookies.
 * - a row that sets or appends: add the cookies after its value.
 * - a row that removes the header: send only these cookies.
 */
export function mergeCookies(
  requestHeaders: ModifyHeaderInfo[],
  cookies: CookieRule[],
): ModifyHeaderInfo[] {
  const active = getActiveCookies(cookies);
  if (active.length === 0) return requestHeaders;
  const pairs = active.map((c) => `${c.name.trim()}=${c.value}`).join('; ');

  const index = requestHeaders.findIndex((h) => h.header.toLowerCase() === 'cookie');
  if (index === -1) {
    return [...requestHeaders, { header: 'Cookie', operation: 'append', value: pairs }];
  }

  const existing = requestHeaders[index]!;
  const merged: ModifyHeaderInfo =
    existing.operation === 'remove'
      ? { header: existing.header, operation: 'set', value: pairs }
      : {
          ...existing,
          value: existing.value ? `${existing.value}; ${pairs}` : pairs,
        };
  return requestHeaders.map((h, i) => (i === index ? merged : h));
}
