// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// `gladys-assistant-integration.json`. This module provides defaults and
// normalizes the received object, so the rest of the code never has to deal
// with `undefined` or with numbers that arrived as strings from a form.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  email: '',
  password: '',
  cid: '',
  // Alert thresholds: usual targets of a private pool (pH 7.0-7.6, 650-800 mV).
  ph_min: 7.0,
  ph_max: 7.6,
  orp_min: 650,
  orp_max: 800,
  // Seconds between two reads of the Bayrol cloud. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 300,
};

const toNumber = (value, fallback) => {
  const number = Number(value ?? fallback);
  return Number.isFinite(number) ? number : fallback;
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    cid: String(raw.cid ?? '').trim(),
    ph_min: toNumber(raw.ph_min, DEFAULT_CONFIG.ph_min),
    ph_max: toNumber(raw.ph_max, DEFAULT_CONFIG.ph_max),
    orp_min: toNumber(raw.orp_min, DEFAULT_CONFIG.orp_min),
    orp_max: toNumber(raw.orp_max, DEFAULT_CONFIG.orp_max),
    poll_frequency: toNumber(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}

/** True when the credentials and the controller id are all filled in. */
export function isConfigured(config) {
  return Boolean(config.email && config.password && config.cid);
}
