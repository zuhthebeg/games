// Build only this allowlist into a NEW dedicated Worker Static Assets directory.
const fs = require('node:fs');
const path = require('node:path');
const { PAGES } = require('../build-lang-pages.cjs');
const [target, publicOrigin] = process.argv.slice(2);
if (!target || !publicOrigin) throw Error('Usage: node stackeye/watch/build.cjs NEW_DIRECTORY ORIGIN');
const origin = new URL(publicOrigin);
if (origin.origin !== publicOrigin || !(/^https:\/\/stackeye-watch\.[a-z0-9-]+\.workers\.dev$/.test(publicOrigin) ||
    /^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/.test(publicOrigin))) throw Error('Expected the dedicated workers.dev origin or loopback');
const ws = (origin.protocol === 'https:' ? 'wss://' : 'ws://') + origin.host;
const dir = path.resolve(target);
fs.mkdirSync(dir); // refuses existing output, including stale/unreviewed assets
const input = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');
function put(rel, text) {
  const dest = path.join(dir, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, text);
}
function replace(text, pattern, value) {
  if (!text.match(pattern)) throw Error('Missing build marker: ' + pattern);
  return text.replace(pattern, value);
}
const fragment = input('broadcast.fragment');
const notices = {
  ko: '관전용 플레이 · 랭킹에 반영되지 않아요', en: 'Broadcast play · Unranked', ja: '観戦用プレイ・ランキング対象外',
  'zh-TW': '觀戰模式・不列入排行榜', es: 'Modo de emisión · Sin clasificación', pt: 'Modo de transmissão · Sem ranking', id: 'Mode siaran · Tanpa peringkat'
};
for (const page of PAGES) {
  let html = input(`../${page.dir}index.html`);
  html = replace(html, /<html /, '<html data-broadcast ');
  html = replace(html, /<script[^\n]+googletagmanager[^\n]+\n/, '');
  html = replace(html, /<!-- meta:start -->[\s\S]*?<!-- meta:end -->/, `<title>${page.title}</title>\n<meta name="robots" content="noindex,nofollow"><link rel="icon" href="/stackeye/icon.svg">`);
  html = replace(html, /<script src="\/lib\/shared-wallet[^\n]+\n/, '<link rel="stylesheet" href="/stackeye/watch/broadcast.css">\n');
  html = replace(html, /  var N=[\s\S]*?(?=\}\)\(\);)/, '');
  html = replace(html, /(<button id="sound"[^\n]+\n)/, '$1  <button id="watchLive" class="snd watch-launch" type="button" hidden></button>\n');
  html = replace(html, /(<label class="langsel"[^\n]+\n\s*<\/div>)/, `$1\n    <p class="hint">${notices[page.code]}</p>\n    <button id="watchStart" type="button" class="pill watch-launch" hidden></button>`);
  html = replace(html, /(<p class="msg"[^\n]+\n)/, '$1      <button id="watchOver" type="button" class="pill watch-launch" hidden></button>\n');
  html = html.replace(/(<button id="rankBtn2?" )/g, '$1hidden ');
  html = replace(html, /(<\/main>|<\/div>)(\n<script src="\/stackeye\/game\.js[^\n]+)/, `$1\n${fragment}$2`);
  html = replace(html, /\/stackeye\/game\.js\?v=[^" ]+/, '/stackeye/game.js?v=33949a');
  if (/gtag|googletag|shared-wallet|https?:|<script[^>]+src="(?!\/stackeye\/game\.js)/i.test(html)) throw Error('Unexpected external reference');
  // Externalize the one trusted locale bootstrap; scripts never need unsafe-inline.
  html = replace(html, /<script>([\s\S]*?)<\/script>/, (_, js) => {
    put('stackeye/locale.js', js); return '<script src="/stackeye/locale.js"></script>';
  });
  put(`stackeye/${page.dir}index.html`, html);
}
put('stackeye/watch/index.html', input('viewer.template'));
for (const f of ['publisher.js','viewer.js','playback.mjs','viewer.css','broadcast.css','transport.js','strings.js','qrcode.js','QR-LICENSE.txt']) put(`stackeye/watch/${f}`, input(f));
for (const f of ['game.js','icon.svg']) put(`stackeye/${f}`, input('../' + f));
put('_headers', `/*\n  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self' ${ws}/v1/stackeye/socket; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'\n  Referrer-Policy: no-referrer\n  Cross-Origin-Opener-Policy: same-origin\n  Cross-Origin-Resource-Policy: same-origin\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  X-Robots-Tag: noindex, nofollow\n`);
console.log('Isolated StackEye assets built');
