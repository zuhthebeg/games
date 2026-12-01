import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const root=new URL('../',import.meta.url);
const i18n=fs.readFileSync(new URL('i18n.js',root),'utf8');
const LOCALES=['','en/','es/','id/','ja/','ko/','pt/','tw/'];
function block(lang){
  const i=i18n.indexOf('\n  '+lang+': {');
  assert.ok(i>0,'locale block missing: '+lang);
  const j=i18n.indexOf("\n  },",i);
  assert.ok(j>i,'locale block unterminated: '+lang);
  return i18n.slice(i,j);
}
function entry(lang,key){
  const b=block(lang);
  const m=b.match(new RegExp('\\n\\s*'+key+": '((?:[^'\\\\]|\\\\.)*)'"));
  assert.ok(m,'entry missing: '+lang+'.'+key);
  return m[1];
}

// VM-R15: en first screen must answer the three objections before the mic ask.
// tw (54% visit->rec_start on 2026-11-29) states scope/10s/no-signup/no-upload above the CTA;
// en (7% on direct+threads) stated time only and buried privacy below the button.
test('en heroSub keeps the 10 second promise', () => {
  assert.match(entry('en','heroSub'), /10 seconds/i);
});
test('en heroSub states no upload', () => {
  assert.match(entry('en','heroSub'), /no upload/i);
});
test('en heroSub states no sign-up above the CTA', () => {
  assert.match(entry('en','heroSub'), /no sign-up/i);
});
test('en heroSub compresses the three facts into one line, like tw', () => {
  const sub=entry('en','heroSub');
  const first=sub.split('<br>')[0];
  assert.match(first, /10 seconds/i);
  assert.match(first, /no sign-up/i);
  assert.match(first, /no upload/i);
  assert.ok(first.replace(/<[^>]+>/g,'').length<=40, 'first line must stay one visual line at 390px: '+first);
});
test('en tipIntro still explains the device guarantee below the CTA', () => {
  const tip=entry('en','tipIntro');
  assert.match(tip, /never leaves your device/i);
  assert.match(tip, /this phone/i);
  assert.match(tip, /no backing track/i);
});
test('en first screen puts the subcopy before the start button', () => {
  const html=fs.readFileSync(new URL('index.html',root),'utf8');
  const sub=html.indexOf('id="t-herosub"');
  const btn=html.indexOf('id="btn-start"');
  assert.ok(sub>0&&btn>0);
  assert.ok(sub<btn,'t-herosub must render before btn-start');
});
test('other locale first-screen copy is untouched by the en edit', () => {
  assert.match(entry('tw','heroSub'), /免註冊/);
  assert.match(entry('tw','heroSub'), /錄音不上傳/);
  assert.match(entry('ko','heroSub'), /10초만/);
  assert.match(entry('ja','heroSub'), /10秒/);
  assert.match(entry('es','heroSub'), /10 segundos/);
  assert.match(entry('pt','heroSub'), /10 segundos/);
  assert.match(entry('id','heroSub'), /10 detik/);
  for (const l of ['ko','ja','es','pt','id','tw']) assert.doesNotMatch(entry(l,'heroSub'), /no sign-up/i);
});
test('changed i18n.js content ships with one bumped cache-busting version on all 8 pages', () => {
  const vers=LOCALES.map(p=>{
    const h=fs.readFileSync(new URL(p+'index.html',root),'utf8');
    const m=h.match(/i18n\.js\?v=([A-Za-z0-9]+)/);
    assert.ok(m,'i18n.js version query missing on /'+p);
    return m[1];
  });
  assert.equal(new Set(vers).size, 1, 'all 8 pages must share one i18n.js version: '+vers.join(','));
  assert.notEqual(vers[0], '20261120rq1', 'i18n.js content changed; the version query must be bumped or caches serve stale copy');
});
