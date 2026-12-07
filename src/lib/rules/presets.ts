import { createHeaderRule } from '../profiles/factories';
import type { HeaderRule } from '../profiles/types';

/**
 * A shortcut that adds common header rows. Browsers can only set or remove a
 * whole header, so presets work on entire policies rather than single CSP
 * directives.
 */
export interface HeaderPreset {
  id: string;
  label: string;
  description: string;
  /** Rows to add; an empty value removes the header. */
  headers: { name: string; value: string }[];
}

export const CSP = 'Content-Security-Policy';
const CSP_REPORT_ONLY = 'Content-Security-Policy-Report-Only';

/** Allows scripts, styles, and connections from anywhere, including inline code and `eval`. */
export const PERMISSIVE_CSP = "default-src * data: blob: 'unsafe-inline' 'unsafe-eval'";

export const RESPONSE_HEADER_PRESETS: HeaderPreset[] = [
  {
    id: 'remove-csp',
    label: 'Remove CSP',
    description: 'Drop the Content Security Policy, so the page can load and run anything.',
    headers: [
      { name: CSP, value: '' },
      { name: CSP_REPORT_ONLY, value: '' },
    ],
  },
  {
    id: 'replace-csp',
    label: 'Replace CSP',
    description: 'Swap in your own policy, starting from one that allows everything.',
    headers: [{ name: CSP, value: PERMISSIVE_CSP }],
  },
  {
    id: 'allow-framing',
    label: 'Allow framing',
    description: 'Let any site embed the page by dropping X-Frame-Options and the CSP.',
    headers: [
      { name: 'X-Frame-Options', value: '' },
      { name: CSP, value: '' },
    ],
  },
  {
    id: 'allow-cors',
    label: 'Allow CORS',
    description: 'Let any site read responses, with any method and headers (not with credentials).',
    headers: [
      { name: 'Access-Control-Allow-Origin', value: '*' },
      { name: 'Access-Control-Allow-Methods', value: '*' },
      { name: 'Access-Control-Allow-Headers', value: '*' },
      { name: 'Access-Control-Expose-Headers', value: '*' },
    ],
  },
];

function hasRow(rules: HeaderRule[], header: HeaderPreset['headers'][number]): boolean {
  const name = header.name.toLowerCase();
  return rules.some(
    (r) =>
      r.enabled &&
      r.name.trim().toLowerCase() === name &&
      r.value === header.value &&
      (header.value !== '' || !r.sendEmptyValue),
  );
}

/** Whether every row the preset would add is already there and on. */
export function isPresetApplied(rules: HeaderRule[], preset: HeaderPreset): boolean {
  return preset.headers.every((header) => hasRow(rules, header));
}

/**
 * Appends the preset's rows, skipping ones already present. Later rows win, so
 * the preset overrides earlier rows for the same header.
 */
export function applyPreset(rules: HeaderRule[], preset: HeaderPreset): HeaderRule[] {
  const added = preset.headers
    .filter((header) => !hasRow(rules, header))
    .map(({ name, value }) => createHeaderRule({ name, value, comment: preset.label }));
  return added.length > 0 ? [...rules, ...added] : rules;
}
