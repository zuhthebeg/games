// VM-R10: real Chromium CORS proof that the analytics beacon is a *simple*
// cross-origin request and therefore needs no OPTIONS preflight.
//
// Why this matters: `visit` is the only funnel event emitted during initial page
// load (cold connection, user may leave immediately). Every other funnel event
// fires later on a warm connection. If each beacon needs a CORS preflight, the
// load-time beacon is the one most likely to be lost -- which is exactly the
// shape seen in production aggregates (rec_start > visit).
//
// Method: the real voicematch pages are served from one loopback port and the
// event endpoint from a *different* loopback port, so Chromium applies genuine
// cross-origin CORS rules. The only substitution is the endpoint host:port in
// EV_API; the beacon code path (sendBeacon + Blob type, fetch fallback headers)
// is the shipped source, unmodified.
//
// Optional argv[2] is a directory containing downloaded voicematch/{locale/}index.html
// for release replay.
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const pwModule = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const chromium = pwModule.chromium || (pwModule.default && pwModule.default.chromium);

const vmDir = fileURLToPath(new URL('../', import.meta.url));
const htmlDir = process.argv[2] ? join(resolve(process.argv[2]), 'voicematch') : vmDir;
const REAL_EV_API = 'https://relay.cocy.io/api/voicematch/event';

// CORS-safelisted request content types (Fetch standard). Anything else forces
// a preflight on a cross-origin POST.
const SAFELISTED = ['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'];
const essence = (value) => String(value || '').split(';')[0].trim().toLowerCase();
const isSafelisted = (value) => SAFELISTED.includes(essence(value));

const MIME = {
  '.js': 'application/javascript', '.mjs': 'application/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.onnx': 'application/octet-stream',
  '.html': 'text/html; charset=utf-8',
};
const extOf = (p) => {const i = p.lastIndexOf('.'); return i < 0 ? '' : p.slice(i).toLowerCase();};

// ---- endpoint origin: records every request, including preflights ----
const received = [];
const endpoint = createServer((req, res) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    received.push({
      method: req.method,
      url: req.url,
      origin: req.headers.origin || null,
      contentType: req.headers['content-type'] || null,
      requestedMethod: req.headers['access-control-request-method'] || null,
      requestedHeaders: req.headers['access-control-request-headers'] || null,
      body: Buffer.concat(chunks).toString('utf8'),
    });
    // Mirror the production handler's shape: permissive CORS, always 204.
    res.writeHead(204, {
      'Access-Control-Allow-Origin': req.headers.origin || '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      Vary: 'Origin',
    });
    res.end();
  });
});
await new Promise((done) => endpoint.listen(0, '127.0.0.1', done));
const endpointPort = endpoint.address().port;
const endpointBase = `http://127.0.0.1:${endpointPort}`;
const localEvApi = `${endpointBase}/api/voicematch/event`;

// ---- page origin: serves the real pages with only EV_API repointed ----
const LOCALES = new Set(['ko', 'en', 'ja', 'es', 'pt', 'tw', 'id']);
const pageServer = createServer(async (req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0]);
  const trimmed = path.replace(/^\/+|\/+$/g, '');
  try {
    // page requests: "/" and "/<locale>/"
    if (trimmed === '' || LOCALES.has(trimmed)) {
      const file = trimmed ? join(htmlDir, trimmed, 'index.html') : join(htmlDir, 'index.html');
      let html = await readFile(file, 'utf8');
      assert.ok(html.includes(REAL_EV_API), `${trimmed || 'root'}: production EV_API constant missing`);
      html = html.split(REAL_EV_API).join(localEvApi);
      res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
      res.end(html);
      return;
    }
    // every other path is a real asset served from the real voicematch dir.
    // locale pages reference assets absolutely as /voicematch/<asset>.
    const asset = trimmed.startsWith('voicematch/') ? trimmed.slice('voicematch/'.length) : trimmed;
    const body = await readFile(join(vmDir, asset));
    res.writeHead(200, {'Content-Type': MIME[extOf(asset)] || 'application/octet-stream'});
    res.end(body);
  } catch {
    res.writeHead(404, {'Content-Type': 'text/plain'});
    res.end('not found');
  }
});
await new Promise((done) => pageServer.listen(0, '127.0.0.1', done));
const pagePort = pageServer.address().port;
const pageBase = `http://127.0.0.1:${pagePort}`;
assert.notEqual(pagePort, endpointPort, 'page and endpoint must be distinct origins');

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: [
    // dead proxy for every non-loopback host; the two fixture origins are loopback
    '--proxy-server=http://127.0.0.1:9', '--proxy-bypass-list=127.0.0.1',
    '--disable-quic',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
  ],
});

const rows = [];
// The real pages also reference fonts/GTM/ranking APIs. Those are *attempted* and
// then killed by the dead proxy, so nothing leaves the machine; what must be zero
// is any off-origin request that actually succeeded, and any request at all to the
// real production event endpoint.
let checks = 0, clicks = 0, pageErrors = 0;
let offOriginAttempted = 0, offOriginSucceeded = 0, realEndpointRequests = 0;
const eq = (actual, expected, label) => {assert.deepEqual(actual, expected, label); checks++;};
const ok = (value, label) => {assert.ok(value, label); checks++;};

try {
  for (const lang of ['', 'ko', 'en', 'ja', 'es', 'pt', 'tw', 'id']) {
    const tag = lang || 'root';
    received.length = 0;
    const context = await browser.newContext({viewport: {width: 390, height: 844}});
    const page = await context.newPage();
    const pageErrorTexts = [];
    page.on('pageerror', (err) => {pageErrors++; pageErrorTexts.push(String(err && err.message));});
    const isLocal = (url) => url.startsWith(pageBase) || url.startsWith(endpointBase)
      || url.startsWith('data:') || url.startsWith('blob:') || url === 'about:blank';
    page.on('request', (req) => {
      const url = req.url();
      if (url.startsWith(REAL_EV_API)) realEndpointRequests++;
      if (!isLocal(url)) offOriginAttempted++;
    });
    page.on('response', (res) => {
      if (!isLocal(res.url())) offOriginSucceeded++;
    });

    await page.goto(`${pageBase}/${lang ? lang + '/' : ''}`, {waitUntil: 'load'});
    // give the load-time beacon time to be delivered
    await page.waitForFunction(() => true);
    await page.waitForTimeout(400);

    eq(pageErrorTexts, [], `${tag}: no page errors before probing`);

    // --- the load-time visit beacon arrived ---
    const visits = received.filter((r) => r.method === 'POST' && r.body.includes('"ev":"visit"'));
    eq(visits.length, 1, `${tag}: exactly one visit POST delivered`);
    const visit = visits[0];
    eq(visit.url, '/api/voicematch/event', `${tag}: visit hit the event endpoint path`);
    eq(JSON.parse(visit.body).ev, 'visit', `${tag}: visit body parses as JSON server-side`);
    ok(visit.origin === pageBase, `${tag}: visit carries the page Origin`);

    // --- THE POINT: no preflight for any beacon ---
    const preflights = received.filter((r) => r.method === 'OPTIONS');
    eq(preflights.length, 0, `${tag}: zero CORS preflights (got ${preflights.map((p) => p.requestedHeaders).join('|')})`);
    ok(isSafelisted(visit.contentType), `${tag}: visit Content-Type "${visit.contentType}" is CORS-safelisted`);

    // --- later in-session events behave identically ---
    const before = received.length;
    await page.evaluate(() => {
      vmEv('rec_start'); vmEv('analyze_done'); vmEv('result_view'); vmEv('share');
    });
    clicks += 4;
    await page.waitForTimeout(400);
    const later = received.slice(before);
    const laterPosts = later.filter((r) => r.method === 'POST');
    eq(laterPosts.length, 4, `${tag}: four later funnel beacons delivered`);
    eq(later.filter((r) => r.method === 'OPTIONS').length, 0, `${tag}: later beacons also preflight-free`);
    for (const row of laterPosts) {
      ok(isSafelisted(row.contentType), `${tag}: later Content-Type "${row.contentType}" is CORS-safelisted`);
      const parsed = JSON.parse(row.body);
      ok(typeof parsed.ev === 'string' && typeof parsed.loc === 'string' && typeof parsed.ref === 'string',
        `${tag}: later beacon body keeps ev/loc/ref only`);
      eq(Object.keys(parsed).sort(), ['ev', 'loc', 'ref'], `${tag}: no extra fields (no PII) in beacon body`);
    }
    // fire-and-forget beacons have no guaranteed arrival order; assert the set
    eq(laterPosts.map((r) => JSON.parse(r.body).ev).sort(),
      ['analyze_done', 'rec_start', 'result_view', 'share'],
      `${tag}: all four later funnel events arrived exactly once`);

    // --- fetch fallback (no sendBeacon) is also preflight-free ---
    const fallbackBefore = received.length;
    await page.evaluate(() => {
      delete navigator.sendBeacon;
      Object.defineProperty(navigator, 'sendBeacon', {value: undefined, configurable: true});
      vmEv('login_tap');
    });
    clicks += 1;
    await page.waitForTimeout(400);
    const fallback = received.slice(fallbackBefore);
    eq(fallback.filter((r) => r.method === 'OPTIONS').length, 0, `${tag}: fetch fallback preflight-free`);
    const fallbackPost = fallback.find((r) => r.method === 'POST');
    ok(fallbackPost, `${tag}: fetch fallback POST delivered`);
    ok(isSafelisted(fallbackPost.contentType), `${tag}: fallback Content-Type "${fallbackPost.contentType}" is CORS-safelisted`);
    eq(JSON.parse(fallbackPost.body).ev, 'login_tap', `${tag}: fallback body intact`);

    rows.push({
      page: tag,
      posts: received.filter((r) => r.method === 'POST').length,
      preflights: received.filter((r) => r.method === 'OPTIONS').length,
      contentTypes: [...new Set(received.filter((r) => r.method === 'POST').map((r) => r.contentType))],
    });
    await context.close();
  }

  eq(pageErrors, 0, 'no page errors across all eight pages');
  eq(offOriginSucceeded, 0, 'no off-origin request ever got a response');
  eq(realEndpointRequests, 0, 'the real production event endpoint was never contacted');
  eq(rows.length, 8, 'all eight pages exercised');
  eq(rows.reduce((n, r) => n + r.preflights, 0), 0, 'zero preflights in total');
  console.log(JSON.stringify({unit: 'VM-R10', rows, checks, clicks, pageErrors,
    offOriginAttempted, offOriginSucceeded, realEndpointRequests}, null, 1));
  console.log(`PASS beacon-preflight: 8/8 pages, ${checks} checks, ${clicks} scripted event calls, 0 preflights`);
} finally {
  await browser.close();
  endpoint.close();
  pageServer.close();
}
