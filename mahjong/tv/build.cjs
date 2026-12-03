// Build an isolated, unranked solo player and public table; untouched normal routes.
const fs = require('node:fs'), path = require('node:path');
const [dest, origin] = process.argv.slice(2);
if (!dest || !/^(https:\/\/mahjong-tv\.[a-z0-9-]+\.workers\.dev|http:\/\/(127\.0\.0\.1|localhost):\d+)$/.test(origin || '')) throw Error('Usage: node mahjong/tv/build.cjs NEW_DIRECTORY DEDICATED_OR_LOOPBACK_ORIGIN');
const read = n => fs.readFileSync(path.join(__dirname,n),'utf8');
const put = (n, s) => { const f=path.join(dest,n); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f,s); };
let source = read('../index.html');
function replace(s, marker, text) {
  if (!s.includes(marker) || s.indexOf(marker) !== s.lastIndexOf(marker)) throw Error('Expected one hook: '+marker);
  return s.replace(marker, () => text);
}
const range = (s,a,b) => { const start=s.indexOf(a), end=s.indexOf(b,start); if(start<0 || end<0)throw Error('Missing source block '+a); return s.slice(start,end); };
const css = range(source,'<style>','</style>').slice(7);
const code = range(source,'<script>\nconst TE','</script>');
const i18n = range(code,'const TE','function setLang');
// Reuse the original table visual primitives and tile face renderer; no game code on TV.
const table = range(source,'  <div id="opponent-areas">','  <div id="player-area">').replace(/^.*class="cpu-hand".*\n/gm,'');
const tileHelpers = range(i18n,'const TE','// ── 국제화') +
  range(code,'function suit(id)','function isFlower(id)') + range(code,'function tileClass','function sortHand') +
  range(code,'const I18N=','function t(').split('\n').slice(0,-1).join('\n') + '\n' + range(code,'const YNAME','function yakuNormKey');
let game = code.slice(9);
game = replace(game,'  _dealAnim=true;render();scheduleNext(dealer);','  window.MjTv?.deal();_dealAnim=true;render();scheduleNext(dealer);');
game = replace(game,'  G=null;selTile=null;applyBgm();','  window.MjTv?.end();G=null;selTile=null;applyBgm();');
game = replace(game,'  const xr=awardXP(winnerIdx===0,tai,result.yaku);','  window.MjTv?.won(winnerIdx,discarderIdx,tai,result.yaku,bet,G.players.map((p,i)=>p.score-pre[i]));\n  const xr=awardXP(winnerIdx===0,tai,result.yaku);');
game = replace(game,"  document.getElementById('result-title').textContent=t('draw');","  window.MjTv?.draw();\n  document.getElementById('result-title').textContent=t('draw');");
game = replace(game,'  renderDiscards();renderPlayer();','  renderDiscards();renderPlayer();\n  if(!MP.active)window.MjTv?.update(G, LANG);');
// Remove all wallet/ranking write sites from this derived player, independently of CSP.
for (const line of game.split('\n').filter(l=>l.includes('GameRankings.submit(')||l.includes('SharedWallet.addGold(')||l.includes("startMahjongDO();}catch(e){console.error('startMahjongDO'"))) game=replace(game,line,'');
const layout = range(source,'<body>','<script>\nconst TE').replace(/^.*onclick="openMultiplayer\(\)".*\n/gm,'');
const startMarker = '<div id="lv-line"';
const player = replace(layout,startMarker,'<p id="mj-local"></p>\n  '+startMarker);
const roundMarker = '    <button id="fs-btn"';
const header = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow"><link rel="icon" href="/mahjong/icon.svg"><link rel="stylesheet" href="/mahjong/tv/original.css"><link rel="stylesheet" href="/mahjong/tv/tv.css">';
fs.mkdirSync(dest);
put('mahjong/index.html',header+'<title>대만 마작 · TV</title></head>'+replace(player,roundMarker,'    <button class="fs-btn" id="tv-launch" type="button">TV</button>\n'+roundMarker)+read('pair.fragment')+'<script src="/mahjong/tv/solo.js"></script><script type="module" src="/mahjong/tv/publisher.mjs"></script></body></html>');
put('mahjong/watch/index.html', header+'<title>대만 마작 · 공개 탁자</title></head>'+replace(read('viewer.template'),'<!-- ORIGINAL_TABLE -->',table)+'</body></html>');
put('mahjong/tv/solo.js',game);
put('mahjong/tv/original.css',css);
// Helpers have their own locale scope on the TV; never load solo.js there.
put('mahjong/tv/original.mjs',tileHelpers.replace(/let LANG=.*\n/, '')+'\nlet LANG="ko"; const _LK=()=>LANG==="zh-TW"?"zhTW":LANG; export function locale(l){LANG=l;}\nexport { I18N, wind, td, tileClass, suitCls, tileFace, yName };');
for(const name of ['schema.mjs','project.mjs','socket.mjs','publisher.mjs','viewer.mjs','qrcode.js','QR-LICENSE.txt','tv.css','strings.mjs']) put('mahjong/tv/'+name,read(name));
fs.copyFileSync(path.join(__dirname,'../icon.svg'), path.join(dest,'mahjong/icon.svg'));
for (const name of ['tiles','voice','sounds']) {
  const dir=path.join(__dirname,'..',name);
  if(!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) if (/^[\w-]+\.(svg|mp3)$/.test(f)) put(`mahjong/${name}/${f}`,fs.readFileSync(path.join(dir,f)));
}
const ws = origin.replace(/^http/,'ws');
put('_headers',`/*\n  Content-Security-Policy: default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self' ${ws}/v1/mahjong-tv/socket; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'\n  Referrer-Policy: no-referrer\n  Cross-Origin-Opener-Policy: same-origin\n  Cross-Origin-Resource-Policy: same-origin\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  X-Robots-Tag: noindex, nofollow\n`);
console.log('Isolated Mahjong assets built');
