// -----------------------------------------------------------------------------
// Device type: BAYROL POOL CONTROLLER (pH, redox, water temperature).
// One device per configured controller id (`cid`), read from the Bayrol cloud.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { createBayrolClient } from '../bayrol.js';
import { isConfigured } from '../config.js';

export const DEVICE_TYPE = 'controller';
export const PARAMETER_OUT_OF_RANGE_TRIGGER = 'parameter_out_of_range';
export const CONTROLLER_OFFLINE_TRIGGER = 'controller_offline';

const logger = createLogger({ name: DEVICE_TYPE });

// Feature keys, kept in one place so discovery, polling and widgets agree.
export const FEATURE = { PH: 'ph', REDOX: 'redox', TEMPERATURE: 'temperature' };

const client = createBayrolClient();

// What the monitor last saw, to fire an event on the CHANGE only (an alert
// every poll would flood the scenes).
const outOfRange = new Set();
let offline = false;
let lastMeasurements = null;

/** Last values read, `null` before the first successful read. */
export const getLastMeasurements = () => lastMeasurements;

/** The thresholds of a measured parameter, from the config. */
function limits(config) {
  return {
    [FEATURE.PH]: { min: config.ph_min, max: config.ph_max },
    [FEATURE.REDOX]: { min: config.orp_min, max: config.orp_max },
  };
}

export const controller = {
  key: DEVICE_TYPE,
  sceneTriggers: [PARAMETER_OUT_OF_RANGE_TRIGGER, CONTROLLER_OFFLINE_TRIGGER],

  /** Gladys keys the device on the controller id: it never changes. */
  deviceExternalId(gladys, config) {
    return gladys.externalIds(DEVICE_TYPE, config.cid).device;
  },

  buildDevice(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, config.cid);
    return {
      name: 'Bayrol pool controller',
      external_id: ids.device,
      // The user's own interval is applied by the poller (see createPoller).
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'pH',
          external_id: ids.feature(FEATURE.PH),
          category: DEVICE_FEATURE_CATEGORIES.PH_SENSOR,
          type: DEVICE_FEATURE_TYPES.PH_SENSOR.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.PH,
          min: 0,
          max: 14,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Redox (ORP)',
          external_id: ids.feature(FEATURE.REDOX),
          category: DEVICE_FEATURE_CATEGORIES.ORP_SENSOR,
          type: DEVICE_FEATURE_TYPES.ORP_SENSOR.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.MILLI_VOLT,
          min: 0,
          max: 1200,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Water temperature',
          external_id: ids.feature(FEATURE.TEMPERATURE),
          category: DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
          type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.CELSIUS,
          min: -10,
          max: 60,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  // Manifest action: a button in the Configuration screen.
  actions: {
    async test_connection(gladys, { config }) {
      const { ph, redox, temperature } = await readAndPublish(gladys, config);
      return {
        en: `Bayrol connection OK: pH ${ph ?? '?'}, ${redox ?? '?'} mV, ${temperature ?? '?'} °C.`,
        fr: `Connexion Bayrol OK : pH ${ph ?? '?'}, ${redox ?? '?'} mV, ${temperature ?? '?'} °C.`,
        de: `Bayrol-Verbindung OK: pH ${ph ?? '?'}, ${redox ?? '?'} mV, ${temperature ?? '?'} °C.`,
        es: `Conexión con Bayrol correcta: pH ${ph ?? '?'}, ${redox ?? '?'} mV, ${temperature ?? '?'} °C.`,
      };
    },
  },

  async onPoll(gladys, config) {
    await readAndPublish(gladys, config);
  },
};

/**
 * Read the cloud, publish the states and fire the scene events.
 * Resolves the measurements; rejects when the cloud cannot be read (after
 * firing `controller_offline` once).
 */
export async function readAndPublish(gladys, config, bayrol = client) {
  if (!isConfigured(config)) {
    throw new Error('Not configured: fill in the e-mail, the password and the controller id');
  }
  const ids = gladys.externalIds(DEVICE_TYPE, config.cid);
  let measurements;
  try {
    measurements = await bayrol.fetchMeasurements(config);
  } catch (err) {
    logger.warn(`Bayrol read failed: ${err.message}`);
    if (!offline) {
      offline = true;
      await gladys.publishSceneEvent(CONTROLLER_OFFLINE_TRIGGER, {
        device: ids.device,
        reason: err.message,
      });
    }
    throw err;
  }
  offline = false;
  lastMeasurements = { ...measurements, at: Date.now() };

  const states = Object.values(FEATURE)
    .filter((key) => measurements[key] !== null)
    .map((key) => ({
      device_feature_external_id: ids.feature(key),
      state: measurements[key],
    }));
  await gladys.publishStates(states);

  for (const [parameter, { min, max }] of Object.entries(limits(config))) {
    const value = measurements[parameter];
    if (value === null) continue;
    const bad = value < min || value > max;
    if (bad && !outOfRange.has(parameter)) {
      outOfRange.add(parameter);
      await gladys.publishSceneEvent(PARAMETER_OUT_OF_RANGE_TRIGGER, {
        device: ids.device,
        parameter,
        direction: value < min ? 'low' : 'high',
        value,
        min,
        max,
      });
    } else if (!bad) {
      outOfRange.delete(parameter);
    }
  }
  return measurements;
}

/** Parameters currently out of their range, for the widget. */
export const currentAlerts = () => [...outOfRange];

/** Reset the in-memory monitor (tests). */
export function resetMonitor() {
  outOfRange.clear();
  offline = false;
  lastMeasurements = null;
}
