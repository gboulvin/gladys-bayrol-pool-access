import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, isConfigured, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the text fields and coerces numeric strings', () => {
  const config = normalizeConfig({ email: ' a@b.c ', cid: ' 42 ', ph_max: '7,8', orp_min: '600' });
  assert.equal(config.email, 'a@b.c');
  assert.equal(config.cid, '42');
  assert.equal(config.ph_max, DEFAULT_CONFIG.ph_max, 'an unparsable number falls back');
  assert.equal(config.orp_min, 600);
});

test('isConfigured needs the e-mail, the password and the cid', () => {
  assert.equal(isConfigured(normalizeConfig()), false);
  assert.equal(isConfigured(normalizeConfig({ email: 'a@b.c', password: 'x' })), false);
  assert.equal(isConfigured(normalizeConfig({ email: 'a@b.c', password: 'x', cid: '1' })), true);
});
