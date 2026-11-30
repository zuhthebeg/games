// 언어별 공유·검색용 페이지 생성: node stackeye/build-lang-pages.cjs [--check]
// stackeye/index.html(한국어)의 <!-- meta:start --> ~ <!-- meta:end --> 구간만 언어별로 바꿔 /stackeye/<lang>/index.html 로 쓴다.
// 게임 본문은 같고, 화면 언어는 주소(/stackeye/en/ 등)를 기본값으로 삼는다(직접 고른 언어가 있으면 그쪽 우선).
const fs = require('fs');
const path = require('path');
const ROOT = 'https://game.cocy.io/stackeye/';
const PAGES = [
  { code: 'ko', dir: '', html: 'ko', og: 'ko_KR', img: 'og.png',
    title: '탑쌓기 · 동체시력 챌린지 Stack Eye', ogTitle: '탑쌓기 · 동체시력 챌린지',
    desc: '좌우로 움직이는 블록을 타이밍에 맞춰 떨어뜨려 높이 쌓는 동체시력 아케이드. 퍼펙트 연속 보너스, 평균 타이밍 오차·퍼펙트 비율 기록. 설치 없이 브라우저에서 바로.',
    ogDesc: '움직이는 블록을 한 번의 탭으로 쌓아 올려라. 몇 층까지 갈 수 있을까?',
    alt: '탑쌓기 · 동체시력 챌린지 — 블록을 탭 한 번으로 쌓아 올리는 게임' },
  { code: 'en', dir: 'en/', html: 'en', og: 'en_US', img: 'og-en.jpg',
    title: 'Stack Eye · Reflex Stacking Challenge', ogTitle: 'Stack Eye · Reflex Stacking Challenge',
    desc: 'Drop the sliding block at the right moment and stack the tower as high as you can. Perfect-streak bonus, average timing error and perfect-rate stats. Free in your browser, no install.',
    ogDesc: 'Stack the sliding blocks with a single tap. How high can you go?',
    alt: 'Stack Eye — stack sliding blocks with one tap' },
  { code: 'ja', dir: 'ja/', html: 'ja', og: 'ja_JP', img: 'og-ja.jpg',
    title: 'タワー積み · 動体視力チャレンジ Stack Eye', ogTitle: 'タワー積み · 動体視力チャレンジ',
    desc: '左右に動くブロックをタイミングよく落として、高く積み上げる動体視力アーケード。パーフェクト連続ボーナス、平均タイミング誤差とパーフェクト率を記録。インストール不要、ブラウザですぐ遊べます。',
    ogDesc: 'ワンタップでブロックを積み上げろ。何段までいける？',
    alt: 'タワー積み — ワンタップでブロックを積み上げるゲーム' },
  { code: 'zh-TW', dir: 'zh-tw/', html: 'zh-Hant', og: 'zh_TW', img: 'og-zh-tw.jpg',
    title: '疊疊塔 · 動態視力挑戰 Stack Eye', ogTitle: '疊疊塔 · 動態視力挑戰',
    desc: '看準時機放下左右移動的方塊，一層層往上疊的動態視力街機遊戲。連續完美加成，記錄平均時機誤差與完美比例。免安裝，瀏覽器直接玩。',
    ogDesc: '點一下就放下方塊，你能疊到幾層？',
    alt: '疊疊塔 — 點一下就疊起方塊的遊戲' },
  { code: 'es', dir: 'es/', html: 'es', og: 'es_ES', img: 'og-es.jpg',
    title: 'Stack Eye · Reto de reflejos para apilar bloques', ogTitle: 'Stack Eye · Reto de reflejos',
    desc: 'Suelta el bloque en el momento justo y apila la torre lo más alto que puedas. Bonus por racha perfecta y estadísticas de desfase medio y tasa de perfectos. Gratis en el navegador, sin instalar nada.',
    ogDesc: 'Apila los bloques con un solo toque. ¿Hasta dónde llegarás?',
    alt: 'Stack Eye — apila bloques con un solo toque' },
  { code: 'pt', dir: 'pt/', html: 'pt', og: 'pt_BR', img: 'og-pt.jpg',
    title: 'Stack Eye · Desafio de reflexos para empilhar blocos', ogTitle: 'Stack Eye · Desafio de reflexos',
    desc: 'Solte o bloco na hora certa e empilhe a torre o mais alto que conseguir. Bônus por sequência perfeita e estatísticas de desvio médio e taxa de perfeitos. Grátis no navegador, sem instalar nada.',
    ogDesc: 'Empilhe os blocos com um só toque. Até onde você chega?',
    alt: 'Stack Eye — empilhe blocos com um só toque' },
  { code: 'id', dir: 'id/', html: 'id', og: 'id_ID', img: 'og-id.jpg',
    title: 'Stack Eye · Tantangan refleks menumpuk balok', ogTitle: 'Stack Eye · Tantangan refleks',
    desc: 'Jatuhkan balok di saat yang tepat dan tumpuk menara setinggi mungkin. Bonus rentetan sempurna serta catatan selisih rata-rata dan rasio sempurna. Gratis di browser, tanpa instal.',
    ogDesc: 'Tumpuk balok dengan sekali ketuk. Seberapa tinggi kamu bisa?',
    alt: 'Stack Eye — tumpuk balok dengan sekali ketuk' }
];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function meta(p) {
  const url = ROOT + p.dir, img = ROOT + p.img, size = p.img === 'og.png' ? [1200, 630] : [1200, 630];
  const alts = PAGES.map(q => '<link rel="alternate" hreflang="' + q.html + '" href="' + ROOT + q.dir + '">').join('\n')
    + '\n<link rel="alternate" hreflang="x-default" href="' + ROOT + '">';
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: p.title, applicationCategory: 'GameApplication', operatingSystem: 'Any', url, image: img,
    inLanguage: PAGES.map(q => q.html), description: p.desc, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } };
  return [
    '<title>' + esc(p.title) + '</title>',
    '<meta name="description" content="' + esc(p.desc) + '">',
    '<meta name="theme-color" content="#0e1a3a">',
    '<link rel="canonical" href="' + url + '">',
    alts,
    '<link rel="icon" href="/stackeye/icon.svg" type="image/svg+xml">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="' + esc(p.ogTitle) + '">',
    '<meta property="og:description" content="' + esc(p.ogDesc) + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + img + '">',
    '<meta property="og:image:width" content="' + size[0] + '">',
    '<meta property="og:image:height" content="' + size[1] + '">',
    '<meta property="og:image:alt" content="' + esc(p.alt) + '">',
    '<meta property="og:site_name" content="cocy games">',
    '<meta property="og:locale" content="' + p.og + '">',
    PAGES.filter(q => q !== p).map(q => '<meta property="og:locale:alternate" content="' + q.og + '">').join('\n'),
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + esc(p.ogTitle) + '">',
    '<meta name="twitter:description" content="' + esc(p.ogDesc) + '">',
    '<meta name="twitter:image" content="' + img + '">',
    '<meta name="twitter:image:alt" content="' + esc(p.alt) + '">',
    '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>'
  ].join('\n');
}
function render(src, p) {
  const a = src.indexOf('<!-- meta:start -->'), b = src.indexOf('<!-- meta:end -->');
  if (a < 0 || b < a) throw new Error('meta markers missing');
  return src.slice(0, a) + '<!-- meta:start -->\n' + meta(p) + '\n' + src.slice(b)
    .replace(/^/, '')
    .replace(/<html lang="[^"]*">/, '<html lang="' + p.html + '">');
}
function build(check) {
  const dir = __dirname;
  const src0 = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const out = {};
  for (const p of PAGES) {
    let html = render(src0, p);
    html = html.replace(/<html lang="[^"]*">/, '<html lang="' + p.html + '">');
    out[p.dir + 'index.html'] = html;
  }
  const stale = [];
  for (const [rel, html] of Object.entries(out)) {
    const f = path.join(dir, rel);
    const cur = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
    if (cur !== html) { stale.push(rel); if (!check) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); } }
  }
  return stale;
}
module.exports = { PAGES, build };
if (require.main === module) {
  const stale = build(process.argv.includes('--check'));
  console.log(stale.length ? (process.argv.includes('--check') ? 'stale: ' : 'wrote: ') + stale.join(', ') : 'up to date');
  if (stale.length && process.argv.includes('--check')) process.exit(1);
}
