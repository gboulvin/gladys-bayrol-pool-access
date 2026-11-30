// -----------------------------------------------------------------------------
// Bayrol Pool Access cloud client.
//
// Bayrol publishes no official API: like the community Home Assistant setups,
// this reads the web view of the Pool Access portal. It logs in with the form
// of the portal (e-mail + password), keeps the session cookie in memory, and
// parses the measurements page of the controller (`cid`). The page lists the
// values as big headings: pH, redox (mV), then water temperature (°C).
//
// Nothing is written to disk and the credentials are never logged.
// -----------------------------------------------------------------------------

const BASE_URL = 'https://www.bayrol-poolaccess.de/webview';
const LOGIN_URL = `${BASE_URL}/p/login.php`;
const DATA_URL = `${BASE_URL}/getdata.php`;
const REQUEST_TIMEOUT_MS = 20_000;

/** Parse "7,24", "7.24 pH", "715 mV", "26.5 °C" into a number (or null). */
export function parseValue(text) {
  const match = String(text ?? '')
    .replace(',', '.')
    .match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

/**
 * Extract the measurements from the HTML of the data page.
 * @returns {{ ph: number|null, redox: number|null, temperature: number|null }}
 */
export function parseMeasurements(html) {
  const headings = [...String(html).matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
    parseValue(m[1].replace(/<[^>]*>/g, '')),
  );
  return { ph: headings[0] ?? null, redox: headings[1] ?? null, temperature: headings[2] ?? null };
}

const isLoginPage = (html) => /id=["']?form_login/i.test(html);

/**
 * Create a client. `fetchImpl` is injectable so the tests never touch the
 * network.
 */
export function createBayrolClient({ fetchImpl = (...args) => globalThis.fetch(...args) } = {}) {
  let cookie = '';

  async function request(url, init = {}) {
    return fetchImpl(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      ...init,
      headers: { ...(cookie ? { cookie } : {}), ...init.headers },
    });
  }

  async function login({ email, password }) {
    const response = await request(LOGIN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ username: email, password, autologin: 'None' }).toString(),
    });
    const cookies = response.headers.getSetCookie?.() ?? [];
    cookie = cookies.map((entry) => entry.split(';')[0]).join('; ');
    if (response.status >= 400) {
      throw new Error(`Bayrol login failed (HTTP ${response.status})`);
    }
    if (!cookie) {
      throw new Error('Bayrol login refused: check the e-mail and the password');
    }
  }

  async function getPage(cid) {
    const response = await request(`${DATA_URL}?cid=${encodeURIComponent(cid)}`);
    if (response.status >= 300 && response.status < 400) {
      return null; // redirected to the login page: the session expired
    }
    if (!response.ok) {
      throw new Error(`Bayrol data request failed (HTTP ${response.status})`);
    }
    const html = await response.text();
    return isLoginPage(html) ? null : html;
  }

  return {
    /** Read the measurements, logging in first (or again) when needed. */
    async fetchMeasurements({ email, password, cid }) {
      let html = cookie ? await getPage(cid) : null;
      if (html === null) {
        await login({ email, password });
        html = await getPage(cid);
      }
      if (html === null) {
        throw new Error('Bayrol login refused: check the e-mail and the password');
      }
      const measurements = parseMeasurements(html);
      if (Object.values(measurements).every((value) => value === null)) {
        throw new Error('No measurement found: check the controller id (cid)');
      }
      return measurements;
    },
  };
}
