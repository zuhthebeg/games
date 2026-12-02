/* 탑쌓기 · Stack Eye — 좌우로 움직이는 블록을 한 번에 떨어뜨려 쌓는 게임 */
(function (root) {
  'use strict';

  // ---- 규칙 상수 (월드 단위: 가로 300) ----
  var FIELD = 300;
  var BH = 22;            // 블록 높이
  var BASE_W = 180;       // 시작 폭(최대 폭)
  var PERFECT_TOL = 5;    // 이 이하 오차는 퍼펙트로 스냅
  var REGROW = 6;         // 3연속 퍼펙트부터 퍼펙트마다 회복되는 폭
  var START_SPEED = 150;  // 단위/초
  var SPEED_STEP = 8;
  var MAX_SPEED = 430;
  var TRAVEL_PAD = 40;    // 화면 밖으로 살짝 나갔다 돌아오는 여유

  function speedFor(floor) {
    return Math.min(MAX_SPEED, START_SPEED + SPEED_STEP * floor);
  }

  // 움직이는 블록의 왼쪽 끝 이동 범위. 폭이 넓어도 아래층을 완전히 벗어날 수 있어야 한다.
  function travelBounds(top) {
    var w = top.w;
    return {
      lo: Math.min(-TRAVEL_PAD, top.x - w - 24),
      hi: Math.max(FIELD + TRAVEL_PAD - w, top.x + w + 24)
    };
  }

  // prev: 아래층 {x,w}, cur: 움직이던 블록 {x,w} (cur.w === prev.w)
  function resolveDrop(prev, cur, combo) {
    var off = cur.x - prev.x;
    var err = Math.abs(off);
    if (err <= PERFECT_TOL) {
      var c = combo + 1;
      var w = prev.w, x = prev.x;
      if (c >= 3 && w < BASE_W) {
        var nw = Math.min(BASE_W, w + REGROW);
        x = x - (nw - w) / 2;
        w = nw;
      }
      return { kind: 'perfect', x: x, w: w, err: err, combo: c, cut: null };
    }
    var overlap = prev.w - err;
    if (overlap <= 0) {
      return { kind: 'miss', x: cur.x, w: 0, err: err, combo: 0, cut: { x: cur.x, w: cur.w } };
    }
    if (off > 0) {
      return { kind: 'cut', x: cur.x, w: overlap, err: err, combo: 0, cut: { x: prev.x + prev.w, w: err } };
    }
    return { kind: 'cut', x: prev.x, w: overlap, err: err, combo: 0, cut: { x: cur.x, w: err } };
  }

  // 결과 지표: drops = [{ms, perfect, landed}]
  function summarize(drops, floors, lastSpeed) {
    var landed = drops.filter(function (d) { return d.landed; });
    var perfects = landed.filter(function (d) { return d.perfect; }).length;
    var avgMs = landed.length ? landed.reduce(function (s, d) { return s + d.ms; }, 0) / landed.length : null;
    var best = 0, run = 0;
    landed.forEach(function (d) { run = d.perfect ? run + 1 : 0; if (run > best) best = run; });
    return {
      floors: floors,
      avgMs: avgMs == null ? null : Math.round(avgMs),
      perfectRate: landed.length ? Math.round((perfects / landed.length) * 100) : 0,
      speedX: Math.round((lastSpeed / START_SPEED) * 10) / 10,
      maxCombo: best
    };
  }

  var RANK_RULES_VERSION = 1, RANK_MAX_DROPS = 1000, RANK_MAX_DROP_MS = 600000;
  // Match the v1 replay bounds before a run can compete for a pending slot.
  // The server still independently verifies every submission.
  function rankableRun(floors, log) {
    if (!Number.isInteger(floors) || floors < 1 || floors >= RANK_MAX_DROPS ||
        !Array.isArray(log) || log.length !== floors + 1) return false;
    var top = { x: (FIELD - BASE_W) / 2, w: BASE_W }, combo = 0;
    for (var i = 0; i < log.length; i++) {
      var d = log[i];
      if (!Array.isArray(d) || d.length !== 2) return false;
      var x = d[0], t = d[1];
      if (!Number.isFinite(x) || Math.abs(x * 100 - Math.round(x * 100)) > 1e-6 ||
          !Number.isInteger(t) || t < 0 || t > RANK_MAX_DROP_MS) return false;
      var b = travelBounds(top), start = i % 2 === 0 ? b.lo : b.hi;
      if (x < b.lo - 0.01 || x > b.hi + 0.01 || Math.abs(x - start) > speedFor(i) * (t / 1000 + 0.05) + 1) return false;
      var r = resolveDrop(top, { x: x }, combo);
      if (r.kind === 'miss') return i === floors;
      top = r; combo = r.combo;
    }
    return false;
  }
  function better(a, b) { return !b || a.f > b.f || (a.f === b.f && a.p > b.p); }
  function enqueueRank(s, entry) {
    if (!better(entry, s.sent) || !better(entry, s.pending)) return false;
    // Two slots: the protected original and the best challenger. Coalesce only
    // challengers while offline; a third run never evicts the protected record.
    if (s.pending && !s.fallback) s.fallback = s.pending;
    s.pending = entry;
    return true;
  }
  function settleRank(s, id, state, accepted) {
    if (state === 'later') return;
    if (accepted && better(accepted, s.sent)) s.sent = accepted;
    if (s.pending && s.pending.id === id) s.pending = null;
    if (s.fallback && s.fallback.id === id) s.fallback = null;
    // Even if the POST was for a challenger, only a confirmed score can
    // supersede the protected record (otherwise promote it and retry).
    if (accepted && s.fallback && !better(s.fallback, accepted)) s.fallback = null;
    if (!s.pending && s.fallback) { s.pending = s.fallback; s.fallback = null; }
  }

  var Rules = {
    FIELD: FIELD, BH: BH, BASE_W: BASE_W, PERFECT_TOL: PERFECT_TOL, REGROW: REGROW,
    START_SPEED: START_SPEED, MAX_SPEED: MAX_SPEED, TRAVEL_PAD: TRAVEL_PAD,
    speedFor: speedFor, travelBounds: travelBounds, resolveDrop: resolveDrop, summarize: summarize,
    parseChallenge: parseChallengeQ,
    rankableRun: rankableRun, enqueueRank: enqueueRank, settleRank: settleRank,
    LANGS: ['ko', 'en', 'ja', 'zh-TW', 'es', 'pt', 'id'],
    langPath: function (L) { return L === 'ko' ? '' : (L === 'zh-TW' ? 'zh-tw' : L) + '/'; }
  };
  // 공유 링크로 받은 친구 기록(?c=n). 숫자 1~3자리, 1~999만 받는다.
  function parseChallengeQ(search) {
    var m = /(?:^|[?&])c=([^&#]*)/.exec(search || '');
    if (!m || !/^[0-9]{1,3}$/.test(m[1])) return 0;
    var n = parseInt(m[1], 10);
    return n >= 1 && n <= 999 ? n : 0;
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = Rules; return; }
  if (typeof document === 'undefined') return;

  // ===================== 브라우저 =====================
  // ---- 다국어: ko·en·ja·zh-TW·es·pt·id (언어 결정은 index.html 머리 스크립트) ----
  var LANGS = Rules.LANGS;
  var LANG = LANGS.indexOf(root.STACKEYE_LANG) >= 0 ? root.STACKEYE_LANG : 'ko';
  var LOCALE = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', 'zh-TW': 'zh-TW', es: 'es-ES', pt: 'pt-BR', id: 'id-ID' }[LANG];
  function nf(n, opt) { try { return new Intl.NumberFormat(LOCALE, opt).format(n); } catch (_) { return String(n); } }
  function pct(n) { return nf(n / 100, { style: 'percent', maximumFractionDigits: 0 }); }
  function msx(n) { return n == null ? '–' : nf(n) + ' ms'; }
  var I18N = {
    ko: {
      rank: '랭킹', close: '닫기', anon: '익명', me: '나', rankLoading: '불러오는 중…', rankFail: '랭킹을 불러오지 못했어요',
      rankEmpty: '아직 기록이 없어요. 첫 주인공이 되어 보세요!', rankNone: '아직 내 기록이 없어요. 1층 이상 쌓으면 올라가요',
      myRank: function (r, t) { return '내 순위 ' + nf(r) + '위 / ' + nf(t) + '명'; },
      posted: function (r) { return '랭킹 ' + nf(r) + '위에 올랐어요'; }, postLater: '랭킹 저장은 다음 판이 끝날 때 다시 시도할게요', postRejected: '이 기록은 랭킹에 올릴 수 없어요',
      name: '탑쌓기', sub: '동체시력 챌린지', hint: '탭해서 블록을 떨어뜨려 쌓으세요', start: '탭하여 시작', best: '최고',
      unit: function () { return '층'; }, F: function (n) { return nf(n) + '층'; },
      perfect: '퍼펙트', avg: '평균 타이밍 오차', rate: '퍼펙트 비율', speed: '도달 속도', combo: '최대 연속 퍼펙트',
      retry: '다시 하기', copy: '링크 복사', copied: '링크를 복사했어요', copyFail: '복사하지 못했어요',
      share: '공유하기', shared: '공유했어요', shareFail: '공유하지 못했어요', saveImg: '이미지 저장', imgFail: '이미지를 만들지 못했어요',
      newBest: '최고 기록!', sound: '소리', lang: '언어', cardCta: '이 기록, 넘을 수 있어?',
      chal: function (n) { return '친구 기록 ' + this.F(n) + ' 도전!'; },
      chalBeat: function (n) { return '친구 기록 ' + this.F(n) + ' 돌파! 🎉'; },
      chalTie: function (n) { return '친구 기록 ' + this.F(n) + '과 동점!'; },
      chalLeft: function (n, d) { return '친구 기록 ' + this.F(n) + '까지 ' + this.F(d) + ' 남았어요'; },
      shareText: function (s) { return '탑쌓기 ' + this.F(s.floors) + ' 🎄 퍼펙트 ' + pct(s.perfectRate) + ' · 평균 오차 ' + msx(s.avgMs) + '\n이 기록, 넘을 수 있어?'; }
    },
    en: {
      rank: 'Ranking', close: 'Close', anon: 'Guest', me: 'You', rankLoading: 'Loading…', rankFail: 'Couldn\u2019t load the ranking',
      rankEmpty: 'No records yet. Be the first!', rankNone: 'No record yet. Stack at least 1 floor to get ranked.',
      myRank: function (r, t) { return 'Your rank: #' + nf(r) + ' of ' + nf(t); },
      posted: function (r) { return 'Ranked! You\u2019re #' + nf(r); }, postLater: 'Couldn\u2019t save to the ranking. We\u2019ll retry after your next game.', postRejected: 'This run can\u2019t be ranked.',
      name: 'Stack Eye', sub: 'Reflex stacking challenge', hint: 'Tap to drop the block and stack it', start: 'Tap to start', best: 'Best',
      unit: function (n) { return n === 1 ? 'floor' : 'floors'; }, F: function (n) { return nf(n) + ' ' + this.unit(n); },
      perfect: 'PERFECT', avg: 'Avg. timing error', rate: 'Perfect rate', speed: 'Top speed', combo: 'Best perfect streak',
      retry: 'Play again', copy: 'Copy link', copied: 'Link copied', copyFail: 'Couldn\u2019t copy',
      share: 'Share', shared: 'Shared', shareFail: 'Couldn\u2019t share', saveImg: 'Save image', imgFail: 'Couldn\u2019t make the image',
      newBest: 'New best!', sound: 'Sound', lang: 'Language', cardCta: 'Think you can beat it?',
      chal: function (n) { return 'Your friend hit ' + this.F(n) + '. Beat it!'; },
      chalBeat: function (n) { return 'You beat your friend\u2019s ' + this.F(n) + '! 🎉'; },
      chalTie: function (n) { return 'Tied with your friend at ' + this.F(n) + '!'; },
      chalLeft: function (n, d) { return this.F(d) + ' short of your friend\u2019s ' + nf(n); },
      shareText: function (s) { return 'Stack Eye: ' + this.F(s.floors) + ' 🎄 ' + pct(s.perfectRate) + ' perfect · avg error ' + msx(s.avgMs) + '\nThink you can beat it?'; }
    },
    ja: {
      rank: 'ランキング', close: '閉じる', anon: 'ゲスト', me: 'あなた', rankLoading: '読み込み中…', rankFail: 'ランキングを読み込めませんでした',
      rankEmpty: 'まだ記録がありません。一番乗りを目指そう！', rankNone: 'まだ記録がありません。1段以上積むとランキングに載ります',
      myRank: function (r, t) { return 'あなたの順位 ' + nf(r) + '位 / ' + nf(t) + '人'; },
      posted: function (r) { return 'ランキング ' + nf(r) + '位に入りました'; }, postLater: 'ランキング登録は次のプレイ後にもう一度試します', postRejected: 'この記録はランキングに登録できません',
      name: 'タワー積み', sub: '動体視力チャレンジ', hint: 'タップでブロックを落として積み上げよう', start: 'タップでスタート', best: 'ベスト',
      unit: function () { return '段'; }, F: function (n) { return nf(n) + '段'; },
      perfect: 'パーフェクト', avg: '平均タイミング誤差', rate: 'パーフェクト率', speed: '到達スピード', combo: '最大連続パーフェクト',
      retry: 'もう一度', copy: 'リンクをコピー', copied: 'リンクをコピーしました', copyFail: 'コピーできませんでした',
      share: 'シェア', shared: 'シェアしました', shareFail: 'シェアできませんでした', saveImg: '画像を保存', imgFail: '画像を作れませんでした',
      newBest: 'ベスト更新！', sound: 'サウンド', lang: '言語', cardCta: 'この記録、超えられる？',
      chal: function (n) { return '友だちの記録 ' + this.F(n) + 'に挑戦！'; },
      chalBeat: function (n) { return '友だちの' + this.F(n) + 'を突破！🎉'; },
      chalTie: function (n) { return '友だちと同じ' + this.F(n) + '！'; },
      chalLeft: function (n, d) { return '友だちの' + this.F(n) + 'まであと' + this.F(d); },
      shareText: function (s) { return 'タワー積み ' + this.F(s.floors) + ' 🎄 パーフェクト率 ' + pct(s.perfectRate) + ' · 平均誤差 ' + msx(s.avgMs) + '\nこの記録、超えられる？'; }
    },
    'zh-TW': {
      rank: '排行榜', close: '關閉', anon: '訪客', me: '我', rankLoading: '載入中…', rankFail: '無法載入排行榜',
      rankEmpty: '還沒有人上榜，搶下第一名吧！', rankNone: '還沒有紀錄。疊到 1 層以上就會上榜',
      myRank: function (r, t) { return '我的排名：第 ' + nf(r) + ' 名 / ' + nf(t) + ' 人'; },
      posted: function (r) { return '登上排行榜第 ' + nf(r) + ' 名'; }, postLater: '下一局結束時會再嘗試登上排行榜', postRejected: '這筆紀錄無法登上排行榜',
      name: '疊疊塔', sub: '動態視力挑戰', hint: '點擊放下方塊，一層層往上疊', start: '點擊開始', best: '最高',
      unit: function () { return '層'; }, F: function (n) { return nf(n) + ' 層'; },
      perfect: '完美', avg: '平均時機誤差', rate: '完美比例', speed: '最高速度', combo: '最多連續完美',
      retry: '再玩一次', copy: '複製連結', copied: '已複製連結', copyFail: '無法複製',
      share: '分享', shared: '已分享', shareFail: '無法分享', saveImg: '儲存圖片', imgFail: '無法產生圖片',
      newBest: '新紀錄！', sound: '聲音', lang: '語言', cardCta: '你能超越這個紀錄嗎？',
      chal: function (n) { return '挑戰朋友的 ' + this.F(n) + '！'; },
      chalBeat: function (n) { return '超越朋友的 ' + this.F(n) + '！🎉'; },
      chalTie: function (n) { return '和朋友同為 ' + this.F(n) + '！'; },
      chalLeft: function (n, d) { return '再 ' + this.F(d) + '就追上朋友的 ' + this.F(n); },
      shareText: function (s) { return '疊疊塔 ' + this.F(s.floors) + ' 🎄 完美 ' + pct(s.perfectRate) + ' · 平均誤差 ' + msx(s.avgMs) + '\n你能超越這個紀錄嗎？'; }
    },
    es: {
      rank: 'Ranking', close: 'Cerrar', anon: 'Invitado', me: 'Tú', rankLoading: 'Cargando…', rankFail: 'No se pudo cargar el ranking',
      rankEmpty: 'Aún no hay récords. ¡Sé el primero!', rankNone: 'Aún no tienes récord. Apila al menos 1 piso para entrar.',
      myRank: function (r, t) { return 'Tu puesto: ' + nf(r) + '.º de ' + nf(t); },
      posted: function (r) { return '¡Entraste al ranking! Puesto ' + nf(r); }, postLater: 'No se pudo guardar en el ranking. Lo reintentaremos tras la próxima partida.', postRejected: 'Esta partida no puede entrar al ranking.',
      name: 'Stack Eye', sub: 'Reto de reflejos', hint: 'Toca para soltar el bloque y apilarlo', start: 'Toca para empezar', best: 'Récord',
      unit: function (n) { return n === 1 ? 'piso' : 'pisos'; }, F: function (n) { return nf(n) + ' ' + this.unit(n); },
      perfect: '¡PERFECTO!', avg: 'Desfase medio', rate: 'Tasa de perfectos', speed: 'Velocidad máx.', combo: 'Mejor racha perfecta',
      retry: 'Jugar de nuevo', copy: 'Copiar enlace', copied: 'Enlace copiado', copyFail: 'No se pudo copiar',
      share: 'Compartir', shared: 'Compartido', shareFail: 'No se pudo compartir', saveImg: 'Guardar imagen', imgFail: 'No se pudo crear la imagen',
      newBest: '¡Nuevo récord!', sound: 'Sonido', lang: 'Idioma', cardCta: '¿Puedes superarlo?',
      chal: function (n) { return 'Reto de tu amigo: ' + this.F(n); },
      chalBeat: function (n) { return '¡Superaste a tu amigo (' + this.F(n) + ')! 🎉'; },
      chalTie: function (n) { return '¡Empate con tu amigo: ' + this.F(n) + '!'; },
      chalLeft: function (n, d) { return (d === 1 ? 'Te falta ' : 'Te faltan ') + this.F(d) + ' para los ' + nf(n) + ' de tu amigo'; },
      shareText: function (s) { return 'Stack Eye: ' + this.F(s.floors) + ' 🎄 ' + pct(s.perfectRate) + ' perfectos · desfase medio ' + msx(s.avgMs) + '\n¿Puedes superarlo?'; }
    },
    pt: {
      rank: 'Ranking', close: 'Fechar', anon: 'Convidado', me: 'Você', rankLoading: 'Carregando…', rankFail: 'Não foi possível carregar o ranking',
      rankEmpty: 'Ainda não há recordes. Seja o primeiro!', rankNone: 'Ainda sem recorde. Empilhe pelo menos 1 andar para entrar.',
      myRank: function (r, t) { return 'Sua posição: ' + nf(r) + 'º de ' + nf(t); },
      posted: function (r) { return 'Você entrou no ranking! Posição ' + nf(r); }, postLater: 'Não foi possível salvar no ranking. Vamos tentar de novo após a próxima partida.', postRejected: 'Esta partida não pode entrar no ranking.',
      name: 'Stack Eye', sub: 'Desafio de reflexos', hint: 'Toque para soltar o bloco e empilhar', start: 'Toque para começar', best: 'Recorde',
      unit: function (n) { return n === 1 ? 'andar' : 'andares'; }, F: function (n) { return nf(n) + ' ' + this.unit(n); },
      perfect: 'PERFEITO!', avg: 'Desvio médio', rate: 'Taxa de perfeitos', speed: 'Velocidade máx.', combo: 'Melhor sequência perfeita',
      retry: 'Jogar de novo', copy: 'Copiar link', copied: 'Link copiado', copyFail: 'Não foi possível copiar',
      share: 'Compartilhar', shared: 'Compartilhado', shareFail: 'Não foi possível compartilhar', saveImg: 'Salvar imagem', imgFail: 'Não foi possível criar a imagem',
      newBest: 'Novo recorde!', sound: 'Som', lang: 'Idioma', cardCta: 'Consegue superar?',
      chal: function (n) { return 'Desafio do seu amigo: ' + this.F(n); },
      chalBeat: function (n) { return 'Você superou seu amigo (' + this.F(n) + ')! 🎉'; },
      chalTie: function (n) { return 'Empate com seu amigo: ' + this.F(n) + '!'; },
      chalLeft: function (n, d) { return (d === 1 ? 'Falta ' : 'Faltam ') + this.F(d) + ' para os ' + nf(n) + ' do seu amigo'; },
      shareText: function (s) { return 'Stack Eye: ' + this.F(s.floors) + ' 🎄 ' + pct(s.perfectRate) + ' perfeitos · desvio médio ' + msx(s.avgMs) + '\nConsegue superar?'; }
    },
    id: {
      rank: 'Peringkat', close: 'Tutup', anon: 'Tamu', me: 'Kamu', rankLoading: 'Memuat…', rankFail: 'Gagal memuat peringkat',
      rankEmpty: 'Belum ada rekor. Jadilah yang pertama!', rankNone: 'Belum ada rekor. Tumpuk minimal 1 lantai untuk masuk peringkat.',
      myRank: function (r, t) { return 'Peringkatmu: #' + nf(r) + ' dari ' + nf(t); },
      posted: function (r) { return 'Masuk peringkat! #' + nf(r); }, postLater: 'Belum tersimpan ke peringkat. Akan dicoba lagi setelah permainan berikutnya.', postRejected: 'Permainan ini tidak bisa masuk peringkat.',
      name: 'Stack Eye', sub: 'Tantangan refleks', hint: 'Ketuk untuk menjatuhkan balok dan menumpuknya', start: 'Ketuk untuk mulai', best: 'Terbaik',
      unit: function () { return 'lantai'; }, F: function (n) { return nf(n) + ' lantai'; },
      perfect: 'SEMPURNA', avg: 'Selisih rata-rata', rate: 'Rasio sempurna', speed: 'Kecepatan maks.', combo: 'Rentetan sempurna terbaik',
      retry: 'Main lagi', copy: 'Salin tautan', copied: 'Tautan disalin', copyFail: 'Gagal menyalin',
      share: 'Bagikan', shared: 'Berhasil dibagikan', shareFail: 'Gagal membagikan', saveImg: 'Simpan gambar', imgFail: 'Gagal membuat gambar',
      newBest: 'Rekor baru!', sound: 'Suara', lang: 'Bahasa', cardCta: 'Bisa kalahkan rekor ini?',
      chal: function (n) { return 'Tantangan teman: ' + this.F(n); },
      chalBeat: function (n) { return 'Kamu mengalahkan rekor teman (' + this.F(n) + ')! 🎉'; },
      chalTie: function (n) { return 'Seri dengan teman: ' + this.F(n) + '!'; },
      chalLeft: function (n, d) { return 'Kurang ' + this.F(d) + ' lagi dari rekor teman (' + nf(n) + ')'; },
      shareText: function (s) { return 'Stack Eye: ' + this.F(s.floors) + ' 🎄 ' + pct(s.perfectRate) + ' sempurna · selisih rata-rata ' + msx(s.avgMs) + '\nBisa kalahkan rekor ini?'; }
    }
  };
  var T = I18N[LANG];
  var LANG_NAMES = { ko: '한국어', en: 'English', ja: '日本語', 'zh-TW': '繁體中文', es: 'Español', pt: 'Português', id: 'Bahasa Indonesia' };
  var URL_SHARE = 'https://game.cocy.io/stackeye/' + Rules.langPath(LANG);

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); return true; } catch (_) { return false; } }
  };
  // 공유 링크로 받은 친구 기록(?c=n). 정수 1~999만 받고 화면에는 textContent로만 쓴다.
  var broadcast = document.documentElement.hasAttribute('data-broadcast'), watchChange = function () {};
  var CHAL = parseChallengeQ(root.location && root.location.search);
  var BEST_KEY = 'stackeye_best';
  var SOUND_KEY = 'stackeye_sound';
  var best = parseInt(store.get(BEST_KEY), 10) || 0;
  var soundOn = store.get(SOUND_KEY) !== '0';

  var mqReduce = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(mqReduce && mqReduce.matches); }

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), canvas = $('cv'), ctx = canvas.getContext('2d', { alpha: false });
  var startEl = $('start'), overEl = $('over'), soundBtn = $('sound');

  // ---- 텍스트 채우기 ----
  document.querySelectorAll('[data-t]').forEach(function (el) {
    var v = T[el.getAttribute('data-t')]; if (typeof v === 'string') el.textContent = v;
  });
  $('tName').textContent = T.name;
  $('tSub').textContent = T.sub;
  document.title = T.name + ' · ' + T.sub;
  canvas.setAttribute('aria-label', T.name);
  function renderBest() { $('startBest').textContent = best > 0 ? T.best + ' ' + T.F(best) : ''; }
  renderBest();
  if (CHAL) { $('chal').textContent = T.chal(CHAL); $('chal').hidden = false; }
  var canShare = !!(navigator.share && root.isSecureContext !== false);
  $('share').hidden = !canShare;
  function renderSound() {
    soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', T.sound);
    soundBtn.textContent = soundOn ? '🔊' : '🔇';
  }
  renderSound();

  // ---- 오디오 (합성음, 외부 파일 없음) ----
  var actx = null;
  function audio() {
    if (!soundOn) return null;
    if (!actx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      try { actx = new AC(); } catch (_) { return null; }
    }
    if (actx.state === 'suspended') { try { actx.resume(); } catch (_) {} }
    return actx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    var a = audio(); if (!a) return;
    var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  function sfxPlace() { tone(190, 0.09, 'triangle', 0.14, 120); }
  function sfxPerfect(c) { var f = SCALE[Math.min(SCALE.length - 1, c - 1)]; tone(f, 0.16, 'sine', 0.12); tone(f * 2, 0.12, 'sine', 0.04); }
  function sfxMiss() { tone(260, 0.4, 'sawtooth', 0.07, 70); }
  function buzz(ms) { if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (_) {} } }

  // ---- 상태 ----
  var S = {
    state: 'ready', // ready | play | over
    stack: [],      // [{x,w,hue}]
    cur: null,      // {x,w,dir,v}
    combo: 0,
    drops: [],
    debris: [],
    fx: [],
    camY: 0,
    shake: 0,
    overAt: 0,
    lastSpeed: START_SPEED,
    summary: null
  };

  function hueFor(i) { return (196 + i * 9) % 360; }

  function reset() {
    S.stack = [{ x: (FIELD - BASE_W) / 2, w: BASE_W, hue: hueFor(0) }];
    S.combo = 0; S.drops = []; S.debris = []; S.fx = []; S.shake = 0;
    S.camY = 0; S.summary = null; S.lastSpeed = START_SPEED; S.log = [];
    spawn();
  }
  function floors() { return S.stack.length - 1; }

  function spawn() {
    var top = S.stack[S.stack.length - 1];
    var n = S.stack.length;
    var fromLeft = n % 2 === 1;
    var v = speedFor(n - 1);
    var b = travelBounds(top);
    S.cur = {
      x: fromLeft ? b.lo : b.hi, lo: b.lo, hi: b.hi,
      w: top.w, dir: fromLeft ? 1 : -1, v: v, hue: hueFor(n)
    };
    S.lastSpeed = v;
    S.spawnAt = performance.now();
  }

  function start() {
    reset();
    if (!broadcast) rankRun = { view: syncRankIdentity(), pendingId: null };
    rank.post = '';
    S.state = 'play';
    if (broadcast) { stage.dataset.watchPlaying = '1'; watchChange(); }
    startEl.hidden = true; overEl.hidden = true;
    audio();
    if (typeof root.gtag === 'function') { try { root.gtag('event', 'stackeye_start'); } catch (_) {} }
  }

  function drop() {
    if (S.state !== 'play' || !S.cur) return;
    var top = S.stack[S.stack.length - 1];
    var cur = S.cur;
    // 랭킹 서버가 같은 계산을 재현할 수 있게 위치를 소수 둘째 자리로 맞추고 [위치, 경과 ms]를 남긴다
    cur.x = Math.round(cur.x * 100) / 100;
    if (!broadcast) S.log.push([cur.x, Math.max(0, Math.round(performance.now() - S.spawnAt))]);
    var r = resolveDrop(top, cur, S.combo);
    var ms = (r.err / cur.v) * 1000;
    var level = S.stack.length;
    if (r.kind === 'miss') {
      S.drops.push({ ms: ms, perfect: false, landed: false });
      addDebris(cur.x, cur.w, level, cur.hue, cur.dir);
      S.cur = null;
      gameOver();
      return;
    }
    S.drops.push({ ms: ms, perfect: r.kind === 'perfect', landed: true });
    S.combo = r.combo;
    S.stack.push({ x: r.x, w: r.w, hue: cur.hue });
    if (r.kind === 'cut') {
      addDebris(r.cut.x, r.cut.w, level, cur.hue, r.cut.x > r.x ? 1 : -1);
      sfxPlace(); buzz(8);
      if (!reduced()) S.shake = Math.max(S.shake, 3);
    } else {
      S.fx.push({ kind: 'ring', level: level, x: r.x, w: r.w, t: 0 });
      S.fx.push({ kind: 'text', level: level, x: r.x + r.w / 2, t: 0, combo: S.combo });
      sfxPerfect(S.combo); buzz(18);
    }
    spawn();
    watchChange();
  }

  function addDebris(x, w, level, hue, dir) {
    S.debris.push({
      x: x, y: level * BH, w: w, hue: hue,
      vx: dir * (30 + Math.random() * 40), vy: 40,
      rot: 0, vr: reduced() ? 0 : dir * (1.5 + Math.random() * 2)
    });
  }

  function gameOver() {
    S.state = 'over';
    delete stage.dataset.watchPlaying;
    S.overAt = performance.now();
    sfxMiss(); buzz([30, 40, 30]);
    if (!reduced()) S.shake = 8;
    var sum = summarize(S.drops, floors(), S.lastSpeed);
    S.summary = sum;
    var isBest = sum.floors > best;
    if (isBest) { best = sum.floors; store.set(BEST_KEY, String(best)); }
    if (typeof root.gtag === 'function') { try { root.gtag('event', 'stackeye_end', { floors: sum.floors }); } catch (_) {} }
    if (!broadcast) rankAfterGame(sum, S.log.slice(), rankRun);
    watchChange();
    setTimeout(function () { showOver(sum, isBest); }, reduced() ? 250 : 700);
  }

  function showOver(sum, isBest) {
    if (S.state !== 'over') return;
    $('oFloors').textContent = String(sum.floors);
    $('oUnit').textContent = T.unit(sum.floors);
    $('oBest').textContent = isBest && sum.floors > 0 ? T.newBest : T.best + ' ' + T.F(best);
    $('oBest').className = isBest && sum.floors > 0 ? 'best new' : 'best';
    $('sAvg').textContent = msx(sum.avgMs);
    $('sRate').textContent = pct(sum.perfectRate);
    $('sSpeed').textContent = '×' + nf(sum.speedX, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    $('sCombo').textContent = nf(sum.maxCombo);
    var oc = $('oChal');
    if (CHAL) {
      oc.textContent = sum.floors > CHAL ? T.chalBeat(CHAL) : (sum.floors === CHAL ? T.chalTie(CHAL) : T.chalLeft(CHAL, CHAL - sum.floors));
      oc.hidden = false;
    } else { oc.textContent = ''; oc.hidden = true; }
    setMsg('', '');
    prepareCard(sum);
    if (!broadcast) syncRankIdentity();
    renderRankLine();
    overEl.hidden = false;
    renderBest();
    if (lastKeyboard) { try { $('retry').focus({ preventScroll: true }); } catch (_) {} }
  }

  // ---- 복사 (실제 성공 시에만 완료 표시) ----
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  }
  function setMsg(text, kind) {
    var msg = $('copyMsg');
    msg.textContent = text;
    msg.className = kind ? 'msg ' + kind : 'msg';
  }
  function shareUrl(sum) { return URL_SHARE + (sum.floors > 0 ? '?c=' + sum.floors : ''); }
  function track(name) { if (typeof root.gtag === 'function') { try { root.gtag('event', name); } catch (_) {} } }
  function copyResult() {
    if (!S.summary) return;
    var text = T.shareText(S.summary) + '\n' + shareUrl(S.summary);
    var done = function (ok) {
      setMsg(ok ? T.copied : T.copyFail, ok ? 'ok' : 'err');
      if (ok) track('stackeye_copy');
    };
    setMsg('', '');
    if (navigator.clipboard && navigator.clipboard.writeText && root.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else {
      done(legacyCopy(text));
    }
  }

  // ---- 랭킹: 서버에는 게임 전용 무작위 credential과 판 기록만 보낸다 ----
  var RANK_API = 'https://relay.cocy.io/api/rankings/stackeye';
  var RANK_PREFIX = 'stackeye_private_rank_v2:';
  var rank = { list: null, total: 0, me: null, loading: false, error: false, post: '', postRank: 0 };
  var activeIdentity, rankEpoch = 0, rankRun = null, sending = new Set(), getSequence = 0;
  function hex(bytes) { return Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join(''); }
  function randomHex(n) { return hex(crypto.getRandomValues(new Uint8Array(n))); }
  // The unverified subject is only a local partition selector, never server auth.
  // An unreadable token is not a guest: fail closed until it becomes readable.
  function localIdentity() {
    var tok = store.get('cocy_auth_token') || store.get('accessToken');
    if (!tok) return 'guest';
    try {
      var b = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      var bytes = Uint8Array.from(atob(b), function (c) { return c.charCodeAt(0); });
      var pl = JSON.parse(new TextDecoder().decode(bytes));
      var sub = pl.sub || pl.userId || pl.user_id;
      return typeof sub === 'string' && sub.length && sub.length <= 256 ? JSON.stringify([pl.iss || '', sub]) : null;
    } catch (_) { return null; }
  }
  function syncRankIdentity() {
    var identity = localIdentity();
    if (identity !== activeIdentity) {
      activeIdentity = identity; rankEpoch++;
      Object.assign(rank, { list: null, total: 0, me: null, loading: false, error: false, post: '', postRank: 0 });
      renderRankLine();
      if (!rankPanel.hidden) renderRank();
    }
    return { identity: identity, epoch: rankEpoch };
  }
  function active(view) { var now = syncRankIdentity(); return now.epoch === view.epoch; }
  async function rankKey(identity) {
    if (!identity || !navigator.locks || !root.crypto || !crypto.subtle) return null;
    return RANK_PREFIX + hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(identity))));
  }
  function rankState(key) {
    try {
      var s = JSON.parse(store.get(key));
      if (s && /^[a-f0-9]{64}$/.test(s.secret)) return s;
    } catch (_) {}
    return null;
  }
  // The lock protects short read/modify/write operations across all tabs. Never hold it across fetch.
  function withRankState(key, fn) {
    return navigator.locks.request(key, function () { return fn(rankState(key)); });
  }
  async function rankAfterGame(sum, log, run) {
    try {
      var key = await rankKey(run.view.identity);
      if (!key) return;
      if (!rankableRun(sum.floors, log)) {
        if (sum.floors >= 1 && rankRun === run && active(run.view)) {
          rank.post = 'rejected'; rank.postRank = 0; renderRankLine();
        }
      } else {
        await withRankState(key, function (s) {
          var entry = { id: randomHex(16), f: sum.floors, p: sum.perfectRate, drops: log };
          if (!s) s = { secret: randomHex(32), sent: null, pending: null };
          if (enqueueRank(s, entry) && store.set(key, JSON.stringify(s))) run.pendingId = entry.id;
        });
      }
      // If login changed during play, keep the run in its starting partition, without posting now.
      if (active(run.view)) trySendPending();
    } catch (_) { /* Local play still works if ranking storage/crypto is unavailable. */ }
  }
  function rankFetch(url, options, secret) {
    var headers = options.headers || {};
    if (secret) headers.Authorization = 'Bearer ' + secret;
    return fetch(url, Object.assign({}, options, { headers: headers, credentials: 'omit', redirect: 'error',
      referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout(15000) }));
  }
  function showPost(view, pend, state, place) {
    if (!active(view) || !rankRun || rankRun.view.epoch !== view.epoch || rankRun.pendingId !== pend.id) return;
    rank.post = state; rank.postRank = place || 0; renderRankLine();
  }
  async function trySendPending() {
    var view = syncRankIdentity(), key, claimed = false, next = false, applied = false;
    try {
      key = await rankKey(view.identity);
      if (!key || !active(view) || sending.has(key)) return;
      var s = rankState(key), pend = s && s.pending;
      if (!pend) return;
      sending.add(key); claimed = true;
      showPost(view, pend, 'sending');
      if (!active(view)) return;
      var state = 'later', me = null;
      try {
        var res = await rankFetch(RANK_API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ v: RANK_RULES_VERSION, floors: pend.f, drops: pend.drops }) }, s.secret);
        var j = await res.json().catch(function () { return null; });
        if (res.ok && j && j.success && j.me && Number.isInteger(j.me.rank) && j.me.rank > 0 &&
            Number.isInteger(j.me.floors) && Number.isInteger(j.me.perfect_rate) &&
            !better(pend, { f: j.me.floors, p: j.me.perfect_rate })) {
          state = 'ok'; me = j.me;
        } else if (res.status === 400 || res.status === 413) state = 'rejected';
      } catch (_) {}
      await withRankState(key, function (current) {
        if (!current || current.secret !== s.secret) return;
        settleRank(current, pend.id, state, me && { f: me.floors, p: me.perfect_rate });
        applied = state === 'later' || store.set(key, JSON.stringify(current));
        if (!applied) return;
        next = state !== 'later' && !!current.pending;
        showPost(view, pend, state, me && me.rank);
      });
      if (applied && me && active(view)) {
        getSequence++; rank.list = null; rank.me = null; rank.loading = false;
        if (!rankPanel.hidden) loadRank();
      }
    } catch (_) {
      /* Never reassign or drop pending data after a storage or network error. */
    } finally {
      if (claimed) {
        sending.delete(key);
        var now = syncRankIdentity();
        if (now.identity === view.identity && (next || now.epoch !== view.epoch)) trySendPending();
      }
    }
  }
  function renderRankLine() {
    var el = $('oRank'); if (!el) return;
    var t = rank.post === 'ok' && rank.postRank ? T.posted(rank.postRank) : (rank.post === 'later' ? T.postLater : (rank.post === 'rejected' ? T.postRejected : ''));
    el.textContent = t;
    el.className = 'rankline' + (rank.post === 'ok' ? ' ok' : '');
    el.hidden = !t;
  }
  async function loadRank() {
    var view = syncRankIdentity();
    if (rank.loading || typeof fetch !== 'function') return;
    var seq = ++getSequence;
    rank.loading = true; rank.error = false; renderRank();
    try {
      var key = await rankKey(view.identity), s = key && rankState(key);
      if (!active(view) || seq !== getSequence) return;
      var res = await rankFetch(RANK_API + '?limit=10', {}, s && s.secret);
      var j = await res.json();
      if (!active(view) || seq !== getSequence) return;
      if (!res.ok || !j.success || !Array.isArray(j.rankings)) throw new Error('ranking unavailable');
      rank.list = j.rankings.slice(0, 10); rank.total = j.total | 0; rank.me = j.me || null;
    } catch (_) {
      if (active(view) && seq === getSequence) rank.error = true;
    } finally {
      if (active(view) && seq === getSequence) { rank.loading = false; renderRank(); }
    }
  }
  var rankPanel = $('rankPanel'), rankList = $('rankList'), rankMe = $('rankMe'), rankReturn = null;
  function renderRank() {
    rankList.textContent = '';
    var status = $('rankStatus');
    status.textContent = rank.loading && !rank.list ? T.rankLoading : (rank.error ? T.rankFail : (rank.list && !rank.list.length ? T.rankEmpty : ''));
    status.hidden = !status.textContent;
    (rank.list || []).forEach(function (x) {
      var li = document.createElement('li');
      if (x.is_me) li.className = 'me';
      var no = document.createElement('span'); no.className = 'no'; no.textContent = nf(x.rank);
      var nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = T.anon + (typeof x.alias === 'string' && /^[a-f0-9]{16}$/.test(x.alias) ? '#' + x.alias : '');
      if (x.is_me) { var tag = document.createElement('em'); tag.textContent = T.me; nm.appendChild(tag); }
      var fl = document.createElement('span'); fl.className = 'fl'; fl.textContent = T.F(x.floors | 0);
      var pr = document.createElement('span'); pr.className = 'pr'; pr.textContent = pct(x.perfect_rate | 0);
      li.appendChild(no); li.appendChild(nm); li.appendChild(fl); li.appendChild(pr);
      rankList.appendChild(li);
    });
    rankMe.textContent = rank.list ? (rank.me && rank.me.rank ? T.myRank(rank.me.rank, Math.max(rank.total, rank.me.rank)) + ' · ' + T.F(rank.me.floors | 0) : T.rankNone) : '';
  }
  function openRank() {
    syncRankIdentity();
    rankReturn = document.activeElement;
    rankPanel.hidden = false;
    renderRank();
    loadRank();
    try { $('rankClose').focus({ preventScroll: true }); } catch (_) {}
  }
  function closeRank() {
    rankPanel.hidden = true;
    if (rankReturn && rankReturn.focus) { try { rankReturn.focus({ preventScroll: true }); } catch (_) {} }
  }
  // 이전에 못 보낸 기록이 있으면 페이지를 열 때 한 번 더 보낸다
  if (!broadcast) {
    setTimeout(trySendPending, 1500);
    function refreshRankIdentity() {
      var before = rankEpoch;
      syncRankIdentity();
      if (before !== rankEpoch) {
        if (!rankPanel.hidden) loadRank();
        trySendPending();
      }
    }
    root.addEventListener('storage', function (e) {
      if (e.key === null || e.key === 'cocy_auth_token' || e.key === 'accessToken') refreshRankIdentity();
    });
    root.addEventListener('focus', refreshRankIdentity);
    document.addEventListener('visibilitychange', refreshRankIdentity);
  }

  // ---- 결과 이미지 카드 (1080×1350, 겨울밤 + 눈 + 금별) ----
  var cardBlob = null, cardSum = null;
  var FONT = 'system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","PingFang TC","Hiragino Sans",sans-serif';
  function fitText(c, text, maxW, weight, size) {
    var s = size;
    c.font = weight + ' ' + s + 'px ' + FONT;
    while (s > 12 && c.measureText(text).width > maxW) { s -= 2; c.font = weight + ' ' + s + 'px ' + FONT; }
    return s;
  }
  function drawStar(c, x, y, r, fill) {
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  function drawCard(cv, sum, stack) {
    var CW = 1080, CH = 1350;
    cv.width = CW; cv.height = CH;
    var c = cv.getContext('2d');
    var g = c.createLinearGradient(0, 0, 0, CH);
    g.addColorStop(0, '#0b1533'); g.addColorStop(0.6, '#1b2252'); g.addColorStop(1, '#2a1d4a');
    c.fillStyle = g; c.fillRect(0, 0, CW, CH);
    var seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (var i = 0; i < 90; i++) { c.globalAlpha = 0.25 + rnd() * 0.6; c.fillStyle = '#fff'; var r0 = rnd() * 2.4 + 0.6; c.fillRect(rnd() * CW, rnd() * CH * 0.75, r0, r0); }
    for (var j = 0; j < 70; j++) { c.globalAlpha = 0.5 + rnd() * 0.4; c.beginPath(); c.arc(rnd() * CW, rnd() * CH, rnd() * 4 + 1.5, 0, 6.2832); c.fill(); }
    c.globalAlpha = 1;
    // 눈 덮인 땅
    var GY = 1150;
    var gg = c.createLinearGradient(0, GY, 0, CH);
    gg.addColorStop(0, '#eef4ff'); gg.addColorStop(0.1, '#bccbe8'); gg.addColorStop(1, '#5b6a8f');
    c.fillStyle = gg;
    c.beginPath(); c.moveTo(0, GY + 20); c.quadraticCurveTo(CW * 0.3, GY - 18, CW * 0.55, GY + 4); c.quadraticCurveTo(CW * 0.8, GY + 24, CW, GY - 6); c.lineTo(CW, CH); c.lineTo(0, CH); c.closePath(); c.fill();
    // 탑: 마지막 층들(최대 13개)을 실제 위치·색으로
    var blocks = stack.slice(-13), bh = Math.min(72, Math.floor(400 / Math.max(1, blocks.length))), sc = 2.2, tx = (CW - 300 * sc) / 2;
    var baseY = GY - 4;
    for (var k = 0; k < blocks.length; k++) {
      var b = blocks[k], y = baseY - (k + 1) * bh, x = tx + b.x * sc, w = Math.max(2, b.w * sc);
      c.fillStyle = 'hsl(' + b.hue + ',62%,56%)'; c.fillRect(x, y, w, bh);
      c.fillStyle = 'hsl(' + b.hue + ',75%,76%)'; c.fillRect(x, y, w, bh * 0.18);
      c.fillStyle = 'hsl(' + b.hue + ',55%,40%)'; c.fillRect(x, y + bh * 0.82, w, bh * 0.18);
      c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x, y, w, 3); // 눈 한 줄
    }
    var top = blocks[blocks.length - 1];
    if (top && sum.floors > 0) drawStar(c, tx + (top.x + top.w / 2) * sc, baseY - blocks.length * bh - 34, 30, '#ffd66b');
    // 글자
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = '#ffd66b';
    fitText(c, T.name + ' · ' + T.sub, 900, '800', 44);
    c.fillText(T.name + ' · ' + T.sub, CW / 2, 120);
    c.fillStyle = '#ffffff';
    c.font = '900 230px ' + FONT;
    var num = nf(sum.floors), nw = c.measureText(num).width;
    var unit = T.unit(sum.floors);
    c.font = '800 72px ' + FONT; var uw = c.measureText(unit).width;
    var x0 = CW / 2 - (nw + 14 + uw) / 2;
    c.textAlign = 'left';
    c.font = '900 230px ' + FONT; c.fillText(num, x0, 350);
    c.font = '800 72px ' + FONT; c.fillStyle = '#aab6d6'; c.fillText(unit, x0 + nw + 14, 350);
    // 지표 2칸
    var stats = [[pct(sum.perfectRate), T.rate], [msx(sum.avgMs), T.avg]];
    for (var m = 0; m < 2; m++) {
      var bx = 150 + m * 400, by = 400;
      c.fillStyle = 'rgba(255,255,255,.08)';
      if (c.roundRect) { c.beginPath(); c.roundRect(bx, by, 380, 150, 28); c.fill(); } else c.fillRect(bx, by, 380, 150);
      c.textAlign = 'center'; c.fillStyle = '#f4f7ff';
      c.font = '800 64px ' + FONT; c.fillText(stats[m][0], bx + 190, by + 78);
      c.fillStyle = '#aab6d6'; fitText(c, stats[m][1], 340, '700', 30); c.fillText(stats[m][1], bx + 190, by + 124);
    }
    c.fillStyle = '#ffe9a8'; fitText(c, T.cardCta, 900, '800', 46); c.fillText(T.cardCta, CW / 2, 625);
    c.fillStyle = '#3c4a70'; c.font = '700 34px ' + FONT; c.fillText('game.cocy.io/stackeye', CW / 2, CH - 60);
    return cv;
  }
  function fileName(sum) { return 'stackeye-' + sum.floors + '.png'; }
  function makeCard(sum, cb) {
    try {
      var cv = drawCard(document.createElement('canvas'), sum, S.stack);
      if (!cv.toBlob) { cb(null); return; }
      cv.toBlob(function (b) { cb(b || null); }, 'image/png');
    } catch (_) { cb(null); }
  }
  // 공유창은 사용자 탭 직후에만 열리므로 이미지는 결과 화면이 뜰 때 미리 만든다.
  function prepareCard(sum) {
    cardBlob = null; cardSum = sum;
    makeCard(sum, function (b) { if (cardSum === sum) cardBlob = b; });
  }
  function shareResult() {
    var sum = S.summary; if (!sum || !navigator.share) return;
    var text = T.shareText(sum), url = shareUrl(sum);
    var data = { title: T.name, text: text, url: url };
    if (cardBlob && cardSum === sum && typeof File === 'function' && navigator.canShare) {
      try {
        var file = new File([cardBlob], fileName(sum), { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) data = { title: T.name, text: text + '\n' + url, files: [file] };
      } catch (_) {}
    }
    setMsg('', '');
    var fail = function (e) {
      if (e && e.name === 'AbortError') { setMsg('', ''); return; } // 사용자가 닫은 건 실패가 아니다
      setMsg(T.shareFail, 'err');
    };
    var p;
    try { p = navigator.share(data); } catch (e) { fail(e); return; }
    Promise.resolve(p).then(function () { setMsg(T.shared, 'ok'); track(data.files ? 'stackeye_share_image' : 'stackeye_share'); }, fail);
  }
  function saveImage() {
    var sum = S.summary; if (!sum) return;
    var go = function (b) {
      if (!b) { setMsg(T.imgFail, 'err'); return; }
      var u = URL.createObjectURL(b), a = document.createElement('a');
      a.href = u; a.download = fileName(sum); a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      track('stackeye_save_image');
    };
    setMsg('', '');
    if (cardBlob && cardSum === sum) go(cardBlob); else makeCard(sum, go);
  }

  function retry() {
    if (S.state !== 'over') return;
    if (performance.now() - S.overAt < 450) return;
    start();
  }

  // ---- 입력 ----
  var lastKeyboard = false;
  function act() {
    if (S.state === 'ready') start();
    else if (S.state === 'play') drop();
  }
  stage.addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('button,a,select,label,#rankPanel,#watchPanel')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    lastKeyboard = false;
    if (S.state === 'over') return;
    e.preventDefault();
    act();
  }, { passive: false });
  ['touchstart', 'touchend', 'dblclick', 'gesturestart', 'contextmenu'].forEach(function (ev) {
    stage.addEventListener(ev, function (e) {
      if (e.target.closest && e.target.closest('button,a,select,label,#rankPanel,#watchPanel')) return;
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
  });
  root.addEventListener('keydown', function (e) {
    if ($('watchPanel') && $('watchPanel').open) return;
    if (e.code !== 'Space' && e.key !== ' ' && e.key !== 'Enter') return;
    lastKeyboard = true;
    var ae = document.activeElement;
    if (ae && ae.classList.contains('watch-launch')) return;
    if (ae && ae.tagName === 'BUTTON' && (overEl.contains(ae) || startEl.contains(ae) || rankPanel.contains(ae) || ae === soundBtn)) return; // 버튼 기본 동작
    if (ae && ae.tagName === 'SELECT') return; // 언어 선택 중
    if (!rankPanel.hidden) return; // 랭킹 창이 열려 있을 때는 게임 입력을 받지 않는다
    if (e.repeat) { e.preventDefault(); return; }
    e.preventDefault();
    if (S.state === 'over') retry(); else act();
  });
  $('retry').addEventListener('click', retry);
  $('copy').addEventListener('click', copyResult);
  $('share').addEventListener('click', shareResult);
  if (!broadcast) {
    $('rankBtn').addEventListener('click', openRank);
    $('rankBtn2').addEventListener('click', openRank);
  }
  $('rankClose').addEventListener('click', closeRank);
  rankPanel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closeRank(); } });
  // ---- 언어 수동 전환: 선택을 저장하고 같은 주소(lang 파라미터 제외)로 다시 연다 ----
  var langSel = $('langSel');
  LANGS.forEach(function (code) {
    var o = document.createElement('option');
    o.value = code; o.textContent = LANG_NAMES[code]; o.lang = code === 'zh-TW' ? 'zh-Hant' : code;
    if (code === LANG) o.selected = true;
    langSel.appendChild(o);
  });
  langSel.setAttribute('aria-label', T.lang);
  langSel.addEventListener('change', function () {
    var v = langSel.value;
    if (LANGS.indexOf(v) < 0) return;
    store.set('stackeye_lang', v);
    var q = '';
    try { var sp = new URLSearchParams(root.location.search); sp.delete('lang'); q = sp.toString(); } catch (_) {}
    root.location.replace(root.location.pathname + (q ? '?' + q : '') + root.location.hash);
  });
  $('saveImg').addEventListener('click', saveImage);
  soundBtn.addEventListener('click', function () {
    soundOn = !soundOn; store.set(SOUND_KEY, soundOn ? '1' : '0'); renderSound();
    if (soundOn) tone(660, 0.08, 'sine', 0.08);
    soundBtn.blur();
  });

  // ---- 렌더링 ----
  var W = 0, H = 0, DPR = 1, scale = 1, ox = 0;
  var stars = [], snow = [];
  function resize() {
    var r = stage.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    DPR = Math.min(2, root.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scale = Math.min(W, 460) / FIELD;
    ox = (W - FIELD * scale) / 2;
    stars = []; snow = [];
    var seed = 7;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (var i = 0; i < 70; i++) stars.push({ x: rnd() * W, y: rnd() * H * 2, r: rnd() * 1.3 + 0.3, p: rnd() });
    for (var j = 0; j < 46; j++) snow.push({ x: rnd() * W, y: rnd() * H, r: rnd() * 1.8 + 0.7, v: 14 + rnd() * 26, s: rnd() * 6.28 });
  }
  root.addEventListener('resize', resize);
  resize();

  var GROUND = 70; // 바닥 여백(px)
  function levelTopY(level) { // 해당 층 블록의 윗면 화면 y (px)
    return H - GROUND - (level + 1) * BH * scale + S.camY * scale;
  }
  function sx(x) { return ox + x * scale; }

  function drawBlock(x, y, w, hue, alpha) {
    var px = sx(x), pw = w * scale, ph = BH * scale;
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = 'hsl(' + hue + ',62%,56%)';
    ctx.fillRect(px, y, pw, ph);
    ctx.fillStyle = 'hsl(' + hue + ',75%,74%)';
    ctx.fillRect(px, y, pw, Math.max(2, ph * 0.18));
    ctx.fillStyle = 'hsl(' + hue + ',55%,40%)';
    ctx.fillRect(px, y + ph * 0.82, pw, ph * 0.18);
    ctx.globalAlpha = 1;
  }

  function drawBg(t) {
    var lift = Math.min(1, S.camY / 1400);
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgb(' + Math.round(14 - 8 * lift) + ',' + Math.round(26 - 14 * lift) + ',' + Math.round(58 - 18 * lift) + ')');
    g.addColorStop(1, 'rgb(' + Math.round(38 - 22 * lift) + ',' + Math.round(30 - 14 * lift) + ',' + Math.round(72 - 30 * lift) + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var par = (S.camY * scale * 0.15) % (H * 2);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var y = ((s.y + par) % (H * 2)) - H * 0.2;
      if (y < -4 || y > H) continue;
      var tw = reduced() ? 0.7 : 0.45 + 0.4 * Math.sin(t * 0.0015 + s.p * 9);
      ctx.globalAlpha = tw * (0.35 + lift * 0.6);
      ctx.fillStyle = '#fff';
      ctx.fillRect(s.x, y, s.r, s.r);
    }
    ctx.globalAlpha = 1;
  }

  function drawSnow(dt, t) {
    if (reduced()) return;
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (var i = 0; i < snow.length; i++) {
      var f = snow[i];
      f.y += f.v * dt; f.x += Math.sin(t * 0.0008 + f.s) * 8 * dt;
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
    }
  }

  function drawGround() {
    var y = levelTopY(-1);
    if (y > H) return;
    var g = ctx.createLinearGradient(0, y, 0, H);
    g.addColorStop(0, '#e9f1ff'); g.addColorStop(0.08, '#b9c9e6'); g.addColorStop(1, '#5b6a8f');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, W, H - y + 2);
  }

  function drawHUD() {
    if (S.state === 'ready') return;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = '800 54px system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    ctx.fillText(String(floors()), W / 2, 18);
    if (S.combo >= 2 && S.state === 'play') {
      ctx.font = '700 15px system-ui,-apple-system,sans-serif';
      ctx.fillStyle = '#ffe28a';
      ctx.fillText(T.perfect + ' ×' + S.combo, W / 2, 78);
    }
  }

  var last = 0;
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    // 이동
    if (S.state === 'play' && S.cur) {
      var c = S.cur, lo = c.lo, hi = c.hi;
      c.x += c.dir * c.v * dt;
      if (c.x > hi) { c.x = hi - (c.x - hi); c.dir = -1; }
      if (c.x < lo) { c.x = lo + (lo - c.x); c.dir = 1; }
    }
    // 카메라: 맨 위(움직이는 층)를 화면 38% 높이에
    var lvl = S.stack.length;
    var target = Math.max(0, ((lvl + 1) * BH * scale - H + GROUND + H * 0.38) / scale);
    if (S.state === 'ready') target = 0;
    S.camY += (target - S.camY) * (reduced() ? 1 : Math.min(1, dt * 7));

    drawBg(now);
    ctx.save();
    if (S.shake > 0.1) {
      ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
      S.shake *= Math.pow(0.001, dt);
    } else S.shake = 0;
    drawGround();
    // 보이는 층만
    for (var i = 0; i < S.stack.length; i++) {
      var y = levelTopY(i);
      if (y > H || y + BH * scale < 0) continue;
      var b = S.stack[i];
      drawBlock(b.x, y, b.w, b.hue);
    }
    // 이펙트
    for (var k = S.fx.length - 1; k >= 0; k--) {
      var f = S.fx[k]; f.t += dt;
      var fy = levelTopY(f.level);
      if (f.kind === 'ring') {
        var p = f.t / 0.35; if (p >= 1) { S.fx.splice(k, 1); continue; }
        var grow = (reduced() ? 2 : 3 + p * 12);
        ctx.strokeStyle = 'rgba(255,240,180,' + (1 - p) + ')';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx(f.x) - grow, fy - grow, f.w * scale + grow * 2, BH * scale + grow * 2);
      } else {
        var q = f.t / 0.7; if (q >= 1) { S.fx.splice(k, 1); continue; }
        ctx.globalAlpha = 1 - q;
        ctx.fillStyle = '#fff3b8';
        ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.font = '800 16px system-ui,-apple-system,sans-serif';
        ctx.fillText(f.combo >= 2 ? T.perfect + ' ×' + f.combo : T.perfect, sx(f.x), fy - 6 - (reduced() ? 0 : q * 22));
        ctx.globalAlpha = 1;
      }
    }
    // 움직이는 블록
    if (S.cur && S.state === 'play') drawBlock(S.cur.x, levelTopY(S.stack.length), S.cur.w, S.cur.hue);
    // 잘린 조각
    for (var d = S.debris.length - 1; d >= 0; d--) {
      var p2 = S.debris[d];
      p2.vy -= 900 * dt; p2.y += p2.vy * dt; p2.x += p2.vx * dt; p2.rot += p2.vr * dt;
      var dy = H - GROUND - (p2.y + BH) * scale + S.camY * scale;
      if (dy > H + 80) { S.debris.splice(d, 1); continue; }
      ctx.save();
      var cx = sx(p2.x) + p2.w * scale / 2, cy = dy + BH * scale / 2;
      ctx.translate(cx, cy); ctx.rotate(p2.rot); ctx.translate(-cx, -cy);
      drawBlock(p2.x, dy, p2.w, p2.hue, 0.92);
      ctx.restore();
    }
    ctx.restore();
    drawSnow(dt, now);
    drawHUD();
    requestAnimationFrame(frame);
  }

  reset();
  requestAnimationFrame(function (t) { last = t; frame(t); });

  // Separate allowlist: the watch module never receives S.log, summaries, or ranking identity.
  function watchSnapshot() {
    function block(b) {
      return [Math.round(b.x * 100) / 100, Math.max(0.01, Math.round(b.w * 100) / 100)];
    }
    var floor = floors();
    return { floor: floor, state: S.state, blocks: S.stack.slice(-20).map(block),
      moving: S.state === 'play' && S.cur ? block(S.cur).concat(S.cur.dir) : null,
      perfect: S.state === 'play' && Boolean(S.drops.length && S.drops[S.drops.length - 1].perfect) };
  }
  if (broadcast && $('watchPanel')) {
    import('/stackeye/watch/publisher.js?v=33949a').then(function (m) {
      watchChange = m.mount(LANG, watchSnapshot);
    }).catch(function () {}); // Optional UI; no dependency for solo or rank.
  }

  // 읽기 전용 상태(자동 검증용)
  root.StackEye = Object.freeze({
    snapshot: function () {
      var top = S.stack[S.stack.length - 1];
      return {
        state: S.state, floors: floors(), combo: S.combo,
        top: top ? { x: top.x, w: top.w } : null,
        cur: S.cur ? { x: S.cur.x, w: S.cur.w, dir: S.cur.dir, v: S.cur.v } : null,
        drops: S.drops.slice(), summary: S.summary, best: best,
        challenge: CHAL, cardReady: !!cardBlob, lang: LANG,
        log: S.log.slice(), rankPost: rank.post, rankOpen: !rankPanel.hidden
      };
    },
    rules: Rules
  });
})(typeof window !== 'undefined' ? window : globalThis);
