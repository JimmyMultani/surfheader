import type { RedirectRule } from '../profiles/types';
import { isSupportedRegex } from './urlFilters';

export interface RedirectProblem {
  field: 'from' | 'to';
  message: string;
}

export interface CompiledRedirect {
  /** RE2 regex matched against the request URL. */
  regexFilter: string;
  /** Replacement URL, where `\1`–`\9` insert capture groups. */
  regexSubstitution: string;
}

/** A URL with a scheme, as printable ASCII (browsers send URLs encoded). */
const URL_PREFIX = /^[a-z][a-z0-9+.-]*:\/\/[\x21-\x7e]+$/i;

const RE2_SPECIAL = /[\\^$.|?*+()[\]{}]/g;

/** Why a redirect can't be used, or `null` if it's fine (or still blank). */
export function getRedirectProblem(redirect: RedirectRule): RedirectProblem | null {
  const from = redirect.from.trim();
  const to = redirect.to.trim();
  if (from === '' && to === '') return null;

  if (redirect.regex) {
    if (!isSupportedRegex(from)) return { field: 'from', message: 'Unsupported regex' };
    if (to === '') return { field: 'to', message: 'Enter where to redirect' };
    return null;
  }

  if (!URL_PREFIX.test(from)) {
    return { field: 'from', message: 'Enter a URL starting with a scheme, like https://' };
  }
  if (!URL_PREFIX.test(to)) {
    return { field: 'to', message: 'Enter a URL starting with a scheme, like http://' };
  }
  if (to.startsWith(from)) {
    return { field: 'to', message: 'This would redirect in a loop' };
  }
  return null;
}

/**
 * Turns a redirect into a `declarativeNetRequest` regex and substitution.
 *
 * - Prefix mode keeps everything after the prefix: `https://api.example.com`
 *   → `http://localhost:3000` sends `/v1/users?x=1` along.
 * - Regex mode uses the user's regex; `$1`-style references in the target
 *   become the browser's `\1` syntax.
 */
export function compileRedirect(redirect: RedirectRule): CompiledRedirect {
  const from = redirect.from.trim();
  const to = redirect.to.trim().replace(/\\/g, '\\\\');

  if (redirect.regex) {
    return { regexFilter: from, regexSubstitution: to.replace(/\$(\d)/g, '\\$1') };
  }
  return {
    regexFilter: `^${from.replace(RE2_SPECIAL, '\\$&')}(.*)$`,
    regexSubstitution: `${to}\\1`,
  };
}

/** Enabled, complete, valid redirects, compiled. Invalid ones would make the browser reject every rule. */
export function getActiveRedirects(redirects: RedirectRule[]): CompiledRedirect[] {
  return redirects
    .filter((r) => r.enabled && r.from.trim() !== '' && getRedirectProblem(r) === null)
    .map(compileRedirect);
}
