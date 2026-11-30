import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DEVICE_BLUEPRINTS, buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import {
  CONTROLLER_OFFLINE_TRIGGER,
  FEATURE,
  PARAMETER_OUT_OF_RANGE_TRIGGER,
  controller,
  currentAlerts,
  readAndPublish,
  resetMonitor,
} from '../src/devices/controller.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({ email: 'a@b.c', password: 'x', cid: '123' });
const reading = (ph, redox, temperature) => ({
  fetchMeasurements: async () => ({ ph, redox, temperature }),
});
const failing = {
  fetchMeasurements: async () => {
    throw new Error('down');
  },
};

test('no device is discovered until the account is configured', () => {
  const gladys = createFakeGladys();
  assert.deepEqual(buildDiscoveredDevices(gladys, normalizeConfig()), []);
  assert.equal(buildDiscoveredDevices(gladys, config).length, DEVICE_BLUEPRINTS.length);
});

test('the device external id derives from the controller id', async () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(device.external_id, gladys.externalIds('controller', '123').device);
  await gladys.publishDiscoveredDevices([device]);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      assert.ok(feature.name, 'name');
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max), 'min/max');
      assert.ok(feature.min <= feature.max);
      assert.equal(typeof feature.read_only, 'boolean');
      assert.equal(typeof feature.has_feedback, 'boolean');
    }
  }
});

test('the polled device uses a valid poll frequency', () => {
  const device = controller.buildDevice(createFakeGladys(), config);
  assert.equal(device.should_poll, true);
  assert.ok(Object.values(DEVICE_POLL_FREQUENCIES).includes(device.poll_frequency));
});

test('readAndPublish publishes the three states', async () => {
  resetMonitor();
  const gladys = createFakeGladys();
  await readAndPublish(gladys, config, reading(7.2, 700, 26));
  const ids = gladys.externalIds('controller', '123');
  assert.equal(gladys.fake.lastState(ids.feature(FEATURE.PH)), 7.2);
  assert.equal(gladys.fake.lastState(ids.feature(FEATURE.REDOX)), 700);
  assert.equal(gladys.fake.lastState(ids.feature(FEATURE.TEMPERATURE)), 26);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('an out-of-range value fires one event until it comes back', async () => {
  resetMonitor();
  const gladys = createFakeGladys();
  await readAndPublish(gladys, config, reading(8.1, 700, 26));
  await readAndPublish(gladys, config, reading(8.2, 700, 26));
  assert.equal(gladys.fake.sceneEvents.length, 1, 'fired once');
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, PARAMETER_OUT_OF_RANGE_TRIGGER);
  assert.equal(data.parameter, 'ph');
  assert.equal(data.direction, 'high');
  assert.deepEqual(currentAlerts(), ['ph']);
  await readAndPublish(gladys, config, reading(7.2, 700, 26));
  assert.deepEqual(currentAlerts(), []);
  await readAndPublish(gladys, config, reading(6.5, 700, 26));
  assert.equal(gladys.fake.sceneEvents.length, 2, 'fires again after recovery');
  assert.equal(gladys.fake.sceneEvents[1].data.direction, 'low');
});

test('a failed read fires controller_offline once and rethrows', async () => {
  resetMonitor();
  const gladys = createFakeGladys();
  await assert.rejects(readAndPublish(gladys, config, failing), /down/);
  await assert.rejects(readAndPublish(gladys, config, failing), /down/);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, CONTROLLER_OFFLINE_TRIGGER);
  await readAndPublish(gladys, config, reading(7.2, 700, 26));
  await assert.rejects(readAndPublish(gladys, config, failing), /down/);
  assert.equal(gladys.fake.sceneEvents.length, 2, 'a new outage fires again');
});

test('an unconfigured integration refuses to read', async () => {
  await assert.rejects(readAndPublish(createFakeGladys(), normalizeConfig()), /Not configured/);
});

test('the poller reads at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const device = { external_id: controller.deviceExternalId(gladys, config) };
  let reads = 0;
  const original = controller.onPoll;
  controller.onPoll = async () => {
    reads += 1;
  };
  try {
    const pollDevice = createPoller();
    const slow = { ...config, poll_frequency: 300 };
    assert.equal(await pollDevice(gladys, device, slow), true);
    for (let minute = 1; minute < 5; minute += 1) {
      t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
      assert.equal(await pollDevice(gladys, device, slow), false);
    }
    t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES - 50);
    assert.equal(await pollDevice(gladys, device, slow), true);
    assert.equal(reads, 2);
  } finally {
    controller.onPoll = original;
  }
});
