import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { resetMonitor } from '../src/devices/controller.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);

test('refresh_measurements reads the cloud and returns the declared outputs', async (t) => {
  resetMonitor();
  t.mock.method(globalThis, 'fetch', async (url) => {
    const login = String(url).includes('login');
    return {
      status: login ? 302 : 200,
      ok: true,
      headers: { getSetCookie: () => (login ? ['S=1'] : []) },
      text: async () => '<h1>7,3</h1><h1>720</h1><h1>25.5</h1>',
    };
  });
  const gladys = createFakeGladys();
  const config = normalizeConfig({ email: 'a@b.c', password: 'x', cid: '77' });
  const outputs = await SCENE_ACTIONS.refresh_measurements(gladys, { config });
  assert.deepEqual(outputs, { ph: 7.3, redox: 720, temperature: 25.5 });
  const declared = manifest.scene_actions
    .find((a) => a.key === 'refresh_measurements')
    .outputs.map((o) => o.key);
  for (const key of Object.keys(outputs)) assert.ok(declared.includes(key), key);
});

test('refresh_measurements fails when the integration is not configured', async () => {
  await assert.rejects(
    SCENE_ACTIONS.refresh_measurements(createFakeGladys(), { config: normalizeConfig() }),
    /Not configured/,
  );
});

test('the trigger data only carries declared keys', async () => {
  resetMonitor();
  const { readAndPublish } = await import('../src/devices/controller.js');
  const gladys = createFakeGladys();
  const config = normalizeConfig({ email: 'a@b.c', password: 'x', cid: '77' });
  await readAndPublish(gladys, config, {
    fetchMeasurements: async () => ({ ph: 9, redox: 700, temperature: 20 }),
  });
  const { key, data } = gladys.fake.sceneEvents[0];
  const trigger = manifest.scene_triggers.find((entry) => entry.key === key);
  const declared = [...trigger.fields, ...trigger.variables].map((entry) => entry.key);
  for (const [name, value] of Object.entries(data)) {
    assert.ok(declared.includes(name), `data.${name} is not declared`);
    assert.ok(value === null || typeof value !== 'object');
  }
  resetMonitor();
});
