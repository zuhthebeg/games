
const WORKER = 'wss://relay-do-poc.zuhejbeg.workers.dev';
const GT = 'wordheat';
const $ = (id) => document.getElementById(id);
const view = $('view');
const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
/* 탭마다 독립 신분. 한 기기에서 두 탭으로도 한 판이 되고, 새로고침은 같은 신분을 유지한다. */
function tabUid(){
  let u = '';
  try { u = sessionStorage.getItem('wh_uid') || ''; } catch(e){}
  if (!u){ u = 'u-' + Math.random().toString(36).slice(2,10); try { sessionStorage.setItem('wh_uid', u); } catch(e){} }
  return u;
}
function newCode(){ let s=''; for(let i=0;i<5;i++) s+=ALPH[Math.floor(Math.random()*ALPH.length)]; return s; }
function heatColor(s){ if(s>=90) return '#ff6b4d'; if(s>=75) return '#ff9d4d'; if(s>=60) return '#ffce62'; if(s>=45) return '#d6d85f'; if(s>=25) return '#8fd0a0'; return '#6fb6ff'; }
function heatWord(s){ if(s>=90) return '거의 정답'; if(s>=75) return '아주 가까움'; if(s>=60) return '가까움'; if(s>=45) return '조금 관련'; if(s>=25) return '약한 신호'; return '거의 무관'; }

const DATA = { meta:null, vocab:null, idx:null, rows:{} };
async function loadData(){
  if (DATA.meta) return;
  const [m, v] = await Promise.all([
    fetch('./ko/meta.json').then(r=>r.json()),
    fetch('./ko/vocab.txt').then(r=>r.text())
  ]);
  DATA.meta = m;
  DATA.vocab = v.split('\n').filter(Boolean);
  DATA.idx = new Map();
  DATA.vocab.forEach((w,i)=>{ if(!DATA.idx.has(w)) DATA.idx.set(w,i); });
}
async function loadRow(si){
  if (DATA.rows[si]) return DATA.rows[si];
  const b = await fetch('./ko/rows/'+si+'.bin').then(r=>r.arrayBuffer());
  DATA.rows[si] = new Uint8Array(b);
  return DATA.rows[si];
}

function emptyRound(){ return { sc:false, hints:[], hd:false, gr:[], gd:false, rv:null }; }
const S = {
  nick: (localStorage.getItem('wh_nick')||'').slice(0,12),
  code: null, net: null, peer: null, connected: false,
  roster: [], ready: false,
  my: { v:0, nick:'', envDone:false, rounds:{1:emptyRound(),2:emptyRound()}, adv:{1:false,2:false} },
  op: null,
  env: null, secretIdx:{1:null,2:null}, row:{1:null,2:null}, usedSlots:[],
  pendingGuess: null, chat: [], msg:'', msgErr:false, screen:'home'
};

function curRound(){
  const o = S.op;
  if (S.my.adv[1] && o && o.adv && o.adv[1]) return 2;
  return 1;
}
function isFinal(){ const o=S.op; return !!(S.my.adv[2] && o && o.adv && o.adv[2]); }
function phase(r){
  const o = S.op; if(!o) return 'secret';
  const a = S.my.rounds[r], b = o.rounds && o.rounds[r] ? o.rounds[r] : emptyRound();
  if (!(a.sc && b.sc)) return 'secret';
  if (!(a.hd && b.hd)) return 'hint';
  if (!(a.gd && b.gd)) return 'guess';
  return 'reveal';
}
function attackPts(r){
  const o=S.op; if(!o||!o.rounds||!o.rounds[r]) return 0;
  const gr=o.rounds[r].gr||[]; const i=gr.findIndex(g=>g.ok);
  const base = i===0?6 : i===1?3 : i===2?1 : 0;
  return base * (r===2?2:1);
}
function defensePts(r){
  const gr=S.my.rounds[r].gr||[]; let p=0;
  gr.forEach((g,i)=>{ if(!g.ok) p += (i+1); });
  return p * (r===2?2:1);
}
function totals(){
  let mine=0, theirs=0;
  for (const r of [1,2]){
    mine += attackPts(r) + defensePts(r);
    const o=S.op;
    if (o && o.rounds && o.rounds[r]){
      const mygr=S.my.rounds[r].gr||[]; const i=mygr.findIndex(g=>g.ok);
      theirs += (i===0?6:i===1?3:i===2?1:0) * (r===2?2:1);
      const ogr=o.rounds[r].gr||[]; let p=0; ogr.forEach((g,k)=>{ if(!g.ok) p+=(k+1); });
      theirs += p * (r===2?2:1);
    }
  }
  return [mine, theirs];
}

/* ---------- net ---------- */
function bump(){ S.my.v++; pushBoard(true); render(); }
function send(o){ if (S.net) S.net.sendRt(o); }
/* 숨긴 단어는 양쪽 추리가 끝난 라운드에서만 공개한다. */
function pubBoard(){
  const b = { v:S.my.v, nick:S.my.nick, envDone:S.my.envDone, adv:{1:S.my.adv[1],2:S.my.adv[2]}, rounds:{} };
  for (const r of [1,2]){
    const a = S.my.rounds[r];
    const o = (S.op && S.op.rounds && S.op.rounds[r]) || null;
    const bothDone = !!(a.gd && o && o.gd);
    b.rounds[r] = { sc:a.sc, hints:a.hints, hd:a.hd, gr:a.gr, gd:a.gd,
      rv: bothDone ? (a.rv||null) : null, top: bothDone ? (a.top||null) : null };
  }
  return b;
}
let _lastSent = '';
function pushBoard(force){
  if (!S.net) return;
  const b = pubBoard();
  const j = JSON.stringify(b);
  if (!force && j === _lastSent) return;
  _lastSent = j;
  send({t:'b', b});
}
function connect(code){
  S.code = code;
  S.my.nick = S.nick || '플레이어';
  history.replaceState(null,'','?r='+encodeURIComponent(code));
  S.net = new MultiplayerWSClient({ workerBase: WORKER, room: code, userId: tabUid(), nickname: S.my.nick, gameType: GT });
  S.net.onOpen = () => { S.connected = true; setNet('연결됨','live'); S.net.setReady(true); pushBoard(true); render(); };
  S.net.onReconnecting = () => { S.connected=false; setNet('재연결 중…','off'); };
  S.net.onReconnected = () => { S.connected=true; setNet('연결됨','live'); S.net.setReady(true); pushBoard(true); };
  S.net.onRoster = (d) => {
    S.roster = d.players || [];
    const mine = S.net.getMyUserId();
    const other = S.roster.find(p=>p.user!==mine);
    S.peer = other ? other.user : null;
    if (other) pushBoard(true);
    render();
  };
  S.net.onPresence = () => { pushBoard(true); };
  S.net.onRt = (from, d) => { if (from === S.net.getMyUserId()) return; onMsg(from, d); };
  S.net.onRoomClosed = () => { setNet('방이 닫혔습니다','off'); };
  setInterval(()=>{ if (S.connected) pushBoard(true); }, 3000);
  setInterval(()=>{ if (S.pendingGuess) send(S.pendingGuess); }, 1500);
}
function setNet(txt, cls){ const n=$('net'); if(n){ n.textContent=txt; n.className='pill'+(cls?' '+cls:''); } }

async function onMsg(from, d){
  if (!d || !d.t) return;
  if (d.t==='b'){
    const b = d.b;
    /* 같은 보드는 3초마다 다시 온다. 바뀐 게 없으면 다시 그리지 않아야 입력 중인 글자가 지워지지 않는다. */
    const j = JSON.stringify(b);
    if (j === S.opJson) return;
    if (S.op && (b.v||0) < (S.op.v||0)) return;
    S.op = b; S.opJson = j;
    if (S.pendingGuess){
      const r = S.pendingGuess.r;
      const gr = (S.op.rounds && S.op.rounds[r] && S.op.rounds[r].gr) || [];
      if (gr.some(g=>g.w===S.pendingGuess.w)) { S.pendingGuess = null; S.msg=''; }
    }
    pushBoard(false);
    render();
  } else if (d.t==='g'){
    await scoreGuess(d.r, d.w);
  } else if (d.t==='c'){
    S.chat.push({n:(S.op&&S.op.nick)||'상대', m:String(d.m).slice(0,160)});
    if (S.chat.length>40) S.chat.shift();
    render();
  }
}

async function scoreGuess(r, w){
  const rd = S.my.rounds[r];
  if (rd.gd || rd.gr.length>=3) return;
  if (rd.gr.some(g=>g.w===w)) return;
  const si = S.secretIdx[r]; if (si===null) return;
  const secret = DATA.meta.secrets[si];
  const row = await loadRow(si);
  const i = DATA.idx.get(w);
  const s = (i===undefined) ? 0 : row[i];
  const ok = (w === secret);
  rd.gr.push({w, s, ok});
  if (ok || rd.gr.length>=3){ rd.gd = true; rd.rv = secret; rd.top = DATA.meta.reveal[secret]||[]; }
  bump();
}

/* ---------- actions ---------- */
function flash(m, err){ S.msg=m; S.msgErr=!!err; render(); }
function pickEnvelope(i){ S.env=i; S.my.envDone=true; bump(); }
async function pickSecret(slot){
  const r = curRound();
  if (S.usedSlots.includes(slot)) return;
  const si = S.env*5 + slot;
  S.secretIdx[r] = si;
  await loadRow(si);
  S.usedSlots.push(slot);
  S.my.rounds[r].sc = true;
  S.msg=''; bump();
}
async function submitHint(w){
  const r = curRound(); const rd = S.my.rounds[r];
  if (rd.hd) return;
  w = (w||'').trim();
  if (!w) return;
  if (!DATA.idx.has(w)) return flash('단어장에 없는 단어예요. 다른 명사를 써 보세요.', true);
  const secret = DATA.meta.secrets[S.secretIdx[r]];
  if (w===secret) return flash('숨긴 단어 자체는 힌트로 낼 수 없어요.', true);
  if (w.includes(secret) || secret.includes(w)) return flash('숨긴 단어가 그대로 드러나는 힌트예요.', true);
  if (rd.hints.some(h=>h.w===w)) return flash('이미 낸 힌트예요.', true);
  const row = await loadRow(S.secretIdx[r]);
  const s = row[DATA.idx.get(w)];
  rd.hints.push({w, s});
  if (s>=90){ rd.hd=true; flash('유사도 '+s+'. 너무 가까워서 힌트가 끝났어요.', false); }
  else if (rd.hints.length>=5){ rd.hd=true; flash('힌트 5개를 모두 썼어요.', false); }
  else flash('유사도 '+s+' · '+heatWord(s), false);
  bump();
}
function endHints(){ const r=curRound(); S.my.rounds[r].hd=true; S.msg=''; bump(); }
function submitGuess(w){
  const r=curRound(); const o=S.op; if(!o) return;
  const ord = (o.rounds&&o.rounds[r]&&o.rounds[r].gr)||[];
  if (o.rounds&&o.rounds[r]&&o.rounds[r].gd) return;
  w=(w||'').trim(); if(!w) return;
  if (!DATA.idx.has(w)) return flash('단어장에 없는 단어예요.', true);
  if (ord.some(g=>g.w===w)) return flash('이미 낸 추측이에요.', true);
  if (S.pendingGuess) return flash('앞의 추측을 전송 중이에요…', false);
  S.pendingGuess = {t:'g', r, w};
  send(S.pendingGuess);
  flash('추측 전송 중…', false);
}
function advance(){ const r=curRound(); S.my.adv[r]=true; S.msg=''; bump(); }
function sendChat(m){ m=(m||'').trim().slice(0,160); if(!m) return; S.chat.push({n:'나',m}); if(S.chat.length>40)S.chat.shift(); send({t:'c',m}); render(); }

/* ---------- render ---------- */
function hintList(items, showMeter){
  if (!items.length) return '<p class="wait">아직 없음</p>';
  return '<ul class="list">'+items.map(h=>'<li><span class="w">'+esc(h.w)+'</span>'+
    (showMeter?'<span class="meter"><i style="width:'+Math.max(4,h.s)+'%;background:'+heatColor(h.s)+'"></i></span>':'')+
    '<span class="s" style="color:'+heatColor(h.s)+'">'+h.s+'</span></li>').join('')+'</ul>';
}
function guessList(items){
  if (!items.length) return '<p class="wait">아직 없음</p>';
  return '<ul class="list">'+items.map(g=>'<li><span class="w">'+esc(g.w)+'</span><span class="s" style="color:'+(g.ok?'var(--ok)':heatColor(g.s))+'">'+(g.ok?'정답':g.s)+'</span></li>').join('')+'</ul>';
}
function chatCard(){
  return '<div class="card"><h2 style="margin:0 0 6px">방 안 대화</h2><div class="chat" id="chatBox">'+
    (S.chat.length?S.chat.map(c=>'<p><b>'+esc(c.n)+'</b> '+esc(c.m)+'</p>').join(''):'<p class="wait">이 방에서만 보이고 저장되지 않습니다.</p>')+
    '</div><form id="chatForm" class="row" style="margin-top:8px"><input id="chatIn" maxlength="160" placeholder="메시지" autocomplete="off"><button type="submit" style="flex:0 0 72px">전송</button></form></div>';
}

/* 화면을 다시 그려도 입력 중인 글자·포커스는 유지한다. */
const KEEP = ['nick','joinCode','hi','gi','chatIn'];
function render(){
  const kept = {}; let focus = null, selS = null, selE = null;
  KEEP.forEach(id=>{ const el=$(id); if (el) kept[id]=el.value; });
  const ae = document.activeElement;
  if (ae && KEEP.includes(ae.id)) { focus = ae.id; try { selS = ae.selectionStart; selE = ae.selectionEnd; } catch(e){} }
  draw();
  KEEP.forEach(id=>{ const el=$(id); if (el && kept[id] !== undefined && kept[id] !== '') el.value = kept[id]; });
  if (focus){ const el=$(focus); if (el){ el.focus({preventScroll:true}); try { if (selS!==null) el.setSelectionRange(selS, selE); } catch(e){} } }
}
function draw(){
  const bar = $('scorebar');
  if (S.screen==='home' || !S.op){ bar.classList.add('hid'); } else { bar.classList.remove('hid'); }
  if (!bar.classList.contains('hid')){
    const [m,t]=totals();
    $('myScore').textContent=m; $('opScore').textContent=t; $('roundNo').textContent=curRound();
    $('myName').textContent=(S.my.nick||'나').slice(0,8); $('opName').textContent=((S.op&&S.op.nick)||'상대').slice(0,8);
  }
  if (S.screen==='home'){ renderHome(); return; }
  if (!S.op){ renderWait(); return; }
  if (isFinal()){ renderFinal(); return; }
  if (!S.my.envDone || !S.op.envDone){ renderEnvelope(); return; }
  const r = curRound(), p = phase(r);
  if (p==='secret') renderSecret(r);
  else if (p==='hint') renderHint(r);
  else if (p==='guess') renderGuess(r);
  else renderReveal(r);
}

function renderHome(){
  const pre = new URLSearchParams(location.search).get('r')||'';
  view.innerHTML = '<div class="card"><h2 style="margin-top:0">친구와 1:1</h2>'+
   '<p>서로 단어를 하나씩 숨기고, 유사도 힌트만 보고 상대의 단어를 맞히는 한국어 단어 심리전입니다. 한 판 2라운드, 5~8분.</p>'+
   '<input id="nick" maxlength="12" placeholder="내 이름 (예: 수진)" value="'+esc(S.nick)+'" style="margin-bottom:8px">'+
   '<button id="mk" style="width:100%">방 만들어 초대하기</button>'+
   '<div class="row" style="margin-top:8px"><input id="joinCode" maxlength="5" placeholder="초대 코드" autocapitalize="characters" value="'+esc(pre)+'" style="text-transform:uppercase"><button class="ghost" id="jn" style="flex:0 0 94px">참가</button></div>'+
   '<p class="msg'+(S.msgErr?' err':'')+'">'+esc(S.msg)+'</p></div>'+
   '<div class="card"><h2 style="margin-top:0">한 줄 규칙</h2><p>봉투에서 명사 5개를 받아 하나를 숨깁니다 → 관련 단어를 힌트로 내면 유사도가 상대에게 공개됩니다 → 상대 힌트를 보고 상대 단어를 3번 안에 맞힙니다.</p></div>';
  $('mk').onclick = () => { saveNick(); start(newCode()); };
  $('jn').onclick = () => { const c=($('joinCode').value||'').trim().toUpperCase(); if(c.length<4) return flash('초대 코드를 확인해 주세요.', true); saveNick(); start(c); };
  function saveNick(){ S.nick=($('nick').value||'').trim().slice(0,12)||'플레이어'; localStorage.setItem('wh_nick',S.nick); }
}
async function start(code){
  S.msg=''; S.screen='room';
  view.innerHTML='<div class="card"><p class="wait">단어 데이터를 준비하는 중…</p></div>';
  try { await loadData(); } catch(e){ S.screen='home'; return flash('데이터를 불러오지 못했습니다. 새로고침해 주세요.', true); }
  connect(code); render();
}
function renderWait(){
  const link = location.origin+location.pathname+'?r='+S.code;
  view.innerHTML='<div class="card"><h2 style="margin-top:0">친구를 초대하세요</h2>'+
   '<div class="code">'+esc(S.code)+'</div>'+
   '<div class="row"><button id="cp">링크 복사</button><button class="ghost" id="sh">공유</button></div>'+
   '<p class="wait" id="lk" style="word-break:break-all">'+esc(link)+'</p>'+
   '<p class="wait">상대가 들어오면 바로 시작합니다. 접속 '+(S.roster.length||1)+'명.</p></div>'+chatCard();
  $('cp').onclick = async () => { try{ await navigator.clipboard.writeText(link); flash('링크를 복사했어요.',false);}catch(e){ flash('복사가 안 되면 아래 링크를 길게 눌러 복사하세요.',true);} };
  $('sh').onclick = () => { if(navigator.share) navigator.share({title:'단어 온도 1:1', text:'같이 한 판?', url:link}).catch(()=>{}); else flash('이 브라우저는 공유를 지원하지 않아요.',true); };
  wireChat();
}
function renderEnvelope(){
  const envs = DATA.meta.envelopes;
  let html='<div class="card"><h2 style="margin-top:0">봉투를 고르세요</h2><p>봉투마다 서로 다른 분야의 명사 5개가 들어 있어요. 내 봉투는 상대에게 보이지 않습니다.</p><div class="grid">';
  envs.forEach((e,i)=>{ html+='<button class="choice" data-e="'+i+'" aria-pressed="'+(S.env===i)+'">봉투 '+(i+1)+'<small>명사 5개</small></button>'; });
  html+='</div>';
  if (S.my.envDone){ html+='<p class="wait" style="margin-top:10px">내 봉투: '+esc(envs[S.env].join(' · '))+'</p>'; }
  html+='<p class="wait">'+(S.my.envDone?(S.op.envDone?'시작합니다…':'상대가 고르는 중…'):'봉투를 선택해 주세요.')+'</p></div>'+chatCard();
  view.innerHTML=html;
  if (!S.my.envDone) view.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>pickEnvelope(+b.dataset.e));
  wireChat();
}
function renderSecret(r){
  const words = DATA.meta.envelopes[S.env];
  let html='<div class="card"><h2 style="margin-top:0">'+r+'라운드 · 숨길 단어</h2><p>이 5개 중 하나를 숨깁니다. 이미 쓴 단어는 다시 못 씁니다.</p><div class="grid">';
  words.forEach((w,i)=>{ const used=S.usedSlots.includes(i); html+='<button class="choice" data-s="'+i+'"'+(used?' disabled':'')+'>'+esc(w)+(used?'<small>사용함</small>':'')+'</button>'; });
  html+='</div>';
  if (S.my.rounds[r].sc) html+='<p class="wait" style="margin-top:10px">선택 완료. 상대를 기다리는 중…</p>';
  html+='</div>'+chatCard();
  view.innerHTML=html;
  if (!S.my.rounds[r].sc) view.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>pickSecret(+b.dataset.s));
  wireChat();
}
function renderHint(r){
  const rd=S.my.rounds[r]; const op=S.op.rounds[r]||emptyRound();
  const secret = DATA.meta.secrets[S.secretIdx[r]];
  let html='<div class="card"><h2 style="margin-top:0">'+r+'라운드 · 수비 (힌트 '+rd.hints.length+'/5)</h2>'+
   '<p>내 단어: <span class="secret">'+esc(secret)+'</span><br><span class="wait">관련 단어를 힌트로 내세요. 90 이상이면 힌트가 끝납니다.</span></p>';
  if (!rd.hd){
    html+='<form id="hf" class="row"><input id="hi" maxlength="12" placeholder="힌트 단어" autocomplete="off" enterkeyhint="send"><button type="submit" style="flex:0 0 84px">제출</button></form>'+
      '<button class="ghost" id="he" style="width:100%;margin-top:8px;min-height:42px">힌트 그만 내기</button>';
  } else {
    html+='<p class="wait">내 힌트는 끝났어요. '+(op.hd?'':'상대를 기다리는 중…')+'</p>';
  }
  html+='<p class="msg'+(S.msgErr?' err':'')+'">'+esc(S.msg)+'</p>'+hintList(rd.hints,true)+'</div>';
  html+='<div class="card"><h2 style="margin-top:0">상대의 힌트</h2>'+hintList(op.hints||[],true)+
    '<p class="wait">'+(op.hd?'상대 힌트 종료':'상대가 힌트를 내는 중…')+'</p></div>'+chatCard();
  view.innerHTML=html;
  const f=$('hf'); if(f){ f.onsubmit=e=>{ e.preventDefault(); const v=$('hi').value; $('hi').value=''; submitHint(v); }; }
  const he=$('he'); if(he) he.onclick=endHints;
  wireChat();
}
function renderGuess(r){
  const op=S.op.rounds[r]||emptyRound(); const rd=S.my.rounds[r];
  const mine = op.gr||[]; const done = !!op.gd;
  let html='<div class="card"><h2 style="margin-top:0">'+r+'라운드 · 공격 ('+mine.length+'/3)</h2>'+
   '<p>상대의 힌트를 보고 상대의 숨은 단어를 맞히세요. 1차 '+(r===2?12:6)+'점 · 2차 '+(r===2?6:3)+'점 · 3차 '+(r===2?2:1)+'점.</p>'+
   hintList(op.hints||[],true)+'</div>';
  html+='<div class="card">';
  if (!done){
    html+='<form id="gf" class="row"><input id="gi" maxlength="12" placeholder="상대의 단어는?" autocomplete="off" enterkeyhint="send"><button type="submit" style="flex:0 0 84px">추측</button></form>';
  } else {
    html+='<p class="wait">내 추리는 끝났어요. '+(rd.gd?'':'상대를 기다리는 중…')+'</p>';
  }
  html+='<p class="msg'+(S.msgErr?' err':'')+'">'+esc(S.msg)+'</p>'+guessList(mine)+'</div>';
  html+='<div class="card"><h2 style="margin-top:0">상대의 추리 (내 단어)</h2>'+guessList(rd.gr||[])+
    '<p class="wait">'+(rd.gd?'상대 추리 종료':'상대가 추리하는 중…')+'</p></div>'+chatCard();
  view.innerHTML=html;
  const f=$('gf'); if(f){ f.onsubmit=e=>{ e.preventDefault(); const v=$('gi').value; $('gi').value=''; submitGuess(v); }; }
  wireChat();
}
function renderReveal(r){
  const op=S.op.rounds[r]||emptyRound(); const rd=S.my.rounds[r];
  const mineGot=(op.gr||[]).some(g=>g.ok); const theyGot=(rd.gr||[]).some(g=>g.ok);
  let html='<div class="card"><h2 style="margin-top:0">'+r+'라운드 결과</h2>'+
   '<p>내 단어 <span class="secret">'+esc(rd.rv||'')+'</span> · 상대 단어 <span class="secret">'+(op.rv?esc(op.rv):'<span class="wait">공개 중…</span>')+'</span></p>'+
   '<p>공격 '+attackPts(r)+'점 ('+(mineGot?'맞힘':'실패')+') · 수비 '+defensePts(r)+'점 ('+(theyGot?'뚫림':'막음')+')</p>';
  if (rd.top&&rd.top.length) html+='<p class="wait">내 단어와 가까운 단어: '+esc(rd.top.slice(0,8).join(', '))+'</p>';
  html+='<button id="nx" style="width:100%;margin-top:6px">'+(r===1?'2라운드로':'최종 결과 보기')+'</button>';
  if (S.my.adv[r]) html+='<p class="wait">상대를 기다리는 중…</p>';
  html+='</div>'+chatCard();
  view.innerHTML=html;
  const nx=$('nx'); if(nx){ nx.disabled=!!S.my.adv[r]; nx.onclick=advance; }
  wireChat();
}
function renderFinal(){
  const [m,t]=totals();
  const verdict = m>t?'승리':(m<t?'패배':'무승부');
  view.innerHTML='<div class="card"><h2 style="margin-top:0">최종 '+verdict+'</h2>'+
   '<p style="font-size:1.1rem;color:var(--ink)">'+esc(S.my.nick)+' <b style="color:var(--warm)">'+m+'</b> : <b style="color:var(--warm)">'+t+'</b> '+esc((S.op&&S.op.nick)||'상대')+'</p>'+
   [1,2].map(r=>'<p class="wait">'+r+'라운드 — 내 단어 '+esc(S.my.rounds[r].rv||'-')+' / 상대 단어 '+esc((S.op.rounds[r]||{}).rv||'-')+' · 공격 '+attackPts(r)+' · 수비 '+defensePts(r)+'</p>').join('')+
   '<button id="again" style="width:100%;margin-top:8px">새 방으로 다시</button></div>'+chatCard();
  $('again').onclick=()=>{ location.href=location.pathname; };
  wireChat();
}
function wireChat(){
  const f=$('chatForm'); if(!f) return;
  f.onsubmit=e=>{ e.preventDefault(); const i=$('chatIn'); const v=i.value; i.value=''; sendChat(v); };
  const box=$('chatBox'); if(box) box.scrollTop=box.scrollHeight;
}

/* ---------- boot ---------- */
$('howto').onclick=()=>$('tut').showModal();
$('tutClose').onclick=()=>$('tut').close();
if (!localStorage.getItem('wh_tut')){ try{$('tut').showModal();}catch(e){} localStorage.setItem('wh_tut','1'); }
render();
