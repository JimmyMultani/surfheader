import { describe, expect, it } from 'vitest';
import { createHeaderRule } from '../profiles/factories';
import { compileHeaders } from './headers';
import { RESPONSE_HEADER_PRESETS, applyPreset, isPresetApplied } from './presets';

const preset = (id: string) => RESPONSE_HEADER_PRESETS.find((p) => p.id === id)!;

describe('applyPreset', () => {
  it('appends rows labelled with the preset', () => {
    const rules = applyPreset([], preset('remove-csp'));
    expect(rules).toMatchObject([
      { name: 'Content-Security-Policy', value: '', comment: 'Remove CSP' },
      { name: 'Content-Security-Policy-Report-Only', value: '', comment: 'Remove CSP' },
    ]);
    expect(compileHeaders(rules, 'response')).toEqual([
      { header: 'Content-Security-Policy', operation: 'remove' },
      { header: 'Content-Security-Policy-Report-Only', operation: 'remove' },
    ]);
  });

  it('skips rows already there and overrides earlier rows for the same header', () => {
    const replaced = applyPreset([], preset('replace-csp'));
    const rules = applyPreset(replaced, preset('allow-framing'));
    expect(rules.map((r) => r.name)).toEqual([
      'Content-Security-Policy',
      'X-Frame-Options',
      'Content-Security-Policy',
    ]);
    expect(compileHeaders(rules, 'response')).toEqual([
      { header: 'X-Frame-Options', operation: 'remove' },
      { header: 'Content-Security-Policy', operation: 'remove' },
    ]);
    expect(applyPreset(rules, preset('allow-framing'))).toBe(rules);
  });
});

describe('isPresetApplied', () => {
  it('needs every row present and on', () => {
    const rules = applyPreset([], preset('remove-csp'));
    expect(isPresetApplied(rules, preset('remove-csp'))).toBe(true);
    expect(isPresetApplied(rules, preset('allow-framing'))).toBe(false);
    const disabled = [{ ...rules[0]!, enabled: false }, rules[1]!];
    expect(isPresetApplied(disabled, preset('remove-csp'))).toBe(false);
  });

  it('does not count a row that sends an empty value as a removal', () => {
    const rules = [
      createHeaderRule({ name: 'content-security-policy', sendEmptyValue: true }),
      createHeaderRule({ name: 'Content-Security-Policy-Report-Only' }),
    ];
    expect(isPresetApplied(rules, preset('remove-csp'))).toBe(false);
  });
});

describe('allow-cors preset', () => {
  it('sets wildcard CORS headers', () => {
    expect(compileHeaders(applyPreset([], preset('allow-cors')), 'response')).toEqual([
      { header: 'Access-Control-Allow-Origin', operation: 'set', value: '*' },
      { header: 'Access-Control-Allow-Methods', operation: 'set', value: '*' },
      { header: 'Access-Control-Allow-Headers', operation: 'set', value: '*' },
      { header: 'Access-Control-Expose-Headers', operation: 'set', value: '*' },
    ]);
  });
});
