import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBayrolClient, parseMeasurements, parseValue } from '../src/bayrol.js';

const PAGE = `<body><div><div class="tab_data_link"><div><h1>7,24</h1></div>
<div><h1>715 mV</h1></div><div><h1>26.5 °C</h1></div></div></div></body>`;

const creds = { email: 'a@b.c', password: 'secret', cid: '123' };

function fakeFetch(pages) {
  const calls = [];
  const impl = async (url, init = {}) => {
    calls.push({ url, init });
    const next = pages.shift();
    return {
      status: next.status ?? 200,
      ok: (next.status ?? 200) < 400,
      headers: { getSetCookie: () => next.cookies ?? [] },
      text: async () => next.body ?? '',
    };
  };
  return { impl, calls };
}

test('parseValue reads decimals with a comma or a unit', () => {
  assert.equal(parseValue('7,24'), 7.24);
  assert.equal(parseValue('715 mV'), 715);
  assert.equal(parseValue('--'), null);
});

test('parseMeasurements maps the headings to pH, redox and temperature', () => {
  assert.deepEqual(parseMeasurements(PAGE), { ph: 7.24, redox: 715, temperature: 26.5 });
});

test('the client logs in, then reads the page with the session cookie', async () => {
  const { impl, calls } = fakeFetch([
    { status: 302, cookies: ['PHPSESSID=abc; path=/'] },
    { body: PAGE },
  ]);
  const client = createBayrolClient({ fetchImpl: impl });
  assert.equal((await client.fetchMeasurements(creds)).ph, 7.24);
  assert.match(calls[0].init.body, /username=a%40b.c/);
  assert.equal(calls[1].init.headers.cookie, 'PHPSESSID=abc');
  assert.match(calls[1].url, /cid=123$/);
});

test('the client logs in again when the session expired', async () => {
  const { impl, calls } = fakeFetch([
    { status: 302, cookies: ['S=1'] },
    { body: PAGE },
    { body: '<form id="form_login"></form>' },
    { status: 302, cookies: ['S=2'] },
    { body: PAGE },
  ]);
  const client = createBayrolClient({ fetchImpl: impl });
  await client.fetchMeasurements(creds);
  await client.fetchMeasurements(creds);
  assert.equal(calls.length, 5);
  assert.equal(calls[4].init.headers.cookie, 'S=2');
});

test('a refused login and an empty page are reported', async () => {
  const refused = createBayrolClient({ fetchImpl: fakeFetch([{ status: 200 }]).impl });
  await assert.rejects(refused.fetchMeasurements(creds), /login refused/);
  const empty = createBayrolClient({
    fetchImpl: fakeFetch([{ cookies: ['S=1'] }, { body: '<html></html>' }]).impl,
  });
  await assert.rejects(empty.fetchMeasurements(creds), /controller id/);
});
