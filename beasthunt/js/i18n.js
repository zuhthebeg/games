const D = {
  ko: {
settings:"설정",set_sens:"카메라 감도",set_invert:"상하 반전",set_shake:"화면 흔들림",shake_0:"끔",shake_half:"약하게",shake_full:"보통",set_volume:"음량",set_quality:"그래픽",q_auto:"기본",q_low:"저사양",quality_note:"그래픽을 바꾸면 페이지를 다시 불러와요",quality_later:"그래픽은 사냥이 끝난 뒤 적용돼요",set_vibrate:"피격 진동",
qi_diff:"난이도",qi_weak:"약점",qi_break:"부위 파괴",qi_down:"다운",qi_atks:"주요 공격",qi_drops:"얻는 소재",qi_rec:"권장",qi_rec_tier:"단계 이상",qi_rec_low:"장비가 약해요",part_head:"머리",part_body:"몸통",part_legs:"다리",part_arms:"팔",part_tail:"꼬리",
a_bite:"물어뜯기",a_swipe:"할퀴기",a_charge:"돌진",a_stomp:"내려찍기",a_sweep:"휩쓸기",a_leap:"도약 공격",a_spit_ice:"얼음 탄",a_spit_fire:"화염 탄",a_fireball:"화염구",a_breath:"화염 숨결",a_spit_crystal:"수정 탄",a_swipe_scythe:"낫 베기",a_stomp_scythe:"쌍낫 내려찍기",a_sweep_tail:"꼬리 휩쓸기",
r_breaks:"부위 파괴",r_topples:"다운",r_damage:"준 피해",r_weak:"약점 적중",r_next:"다음 강화",r_ready:"강화 가능",r_short:"부족",r_maxed:"최대 강화",to_forge:"대장간으로",
practice_entry:"훈련장 · 2–3분",practice_skip:"그만하기",practice_retry:"다시하기",practice_move:"이동 4m · 회피 1회",practice_attack_gs:"일반 공격 · 강공격을 모아서 놓기",practice_attack_db:"일반 공격 · 쌍검 특수 공격",practice_attack_bow:"일반 사격 · 모아서 놓기",practice_fight:"느린 예고를 보고 훈련 환영을 쓰러뜨려 봐",practice_complete:"훈련 완료 · 귀환하거나 다시하기",practice_failed:"다시 도전해 봐",model_loading:"상대를 불러오는 중…",model_failed:"불러오지 못했어. 다시 시도해 줘",mon_practice:"훈련 환영",
menu:"메뉴",ready:"준비",ready_cancel:"준비 취소",begin:"시작",leave:"나가기",room:"방 코드",copy_link:"링크 복사",waiting:"대기",host:"방장",quick:"빠른 입장",create_room:"방 만들기",join_room:"입장",close:"닫기",rooms:"공개 방",solo:"솔로",
back_lobby:"로비",party: "파티",coop: "협동 · 2–4",version_mismatch: "버전: 불일치",syncing: "동기화 중",connecting: "연결: 대기",hunt_locked: "사냥: 진행 중",disconnected: "연결: 종료",
    sub: '거수 사냥', tab_quest: '의뢰', tab_forge: '대장간', depart: '출발', locked: '잠김', reward: '보수', best: '최고 기록',
    currency: '휘석', ch1: '1장 · 야수', ch2: '2장 · 변이체', ch3: '종장',
    qs_q9: '숲 어귀의 가시엄니가 요즘 들어 유난히 사납다. 첫 사냥으로 숲길을 열자.',
    qs_q10: '설원으로 가는 길을 서리갈기가 막아섰다. 가시엄니 장비로 맞서 길을 뚫자.',
    qs_q11: '화산 기슭의 잿불뿔마저 불을 뿜는다. 야수들이 왜 날뛰는지, 답은 그 너머에 있다.',
    qs_q12: '세 야수를 사납게 만든 빛은 수정 동굴에서 흘러나온다. 동굴의 주인 수정낫을 쓰러뜨리자.',
    qs_q1: '수정낫이 쓰러지자 동굴의 빛이 숲으로 번졌고, 그 빛을 쬔 사람이 모우가 되어 돌아왔다. 가슴에 박힌 심장결정을 거둬 오자.',
    qs_q2: '설원 마을에서도 빛에 물든 자가 나타났다. 뮤턴트를 쓰러뜨리고 두 번째 심장결정을 얻자.',
    qs_q3: '화산 기슭 마을이 펌킨헐크에게 짓밟혔다. 마지막 심장결정까지 모으면 별벼림 장비를 벼릴 수 있다.',
    qs_q7: '변이체들을 이끄는 우두머리 워록이 화산 깊은 곳에서 기다린다. 별벼림 장비로 이 일을 끝내자.',
    q_hunt: '수렵', w_gs: '대검', w_db: '쌍검', w_bow: '활', armor: '방어구',
    t_iron: '철', t_boar: '가시엄니', t_frost: '서리갈기', t_ember: '잿불뿔', t_starforge: '별벼림', t_warrok: '워록', t_crystal: '수정낫',
    mon_bramble: '가시엄니', mon_legacy_frost: '서리갈기', mon_legacy_ember: '잿불뿔', mon_boar: '모우', mon_frost: '뮤턴트', mon_ember: '펌킨헐크', mon_warrok: '워록', mon_reaper: '수정낫', m_b: '가시엄니', m_f: '서리갈기', m_e: '잿불뿔', m_w: '워록', m_c: '수정낫',
    p_hide: '가죽', p_fang: '송곳니', p_horn: '뿔', p_tail: '꼬리', p_gem: '심장결정', p_claw: '완갑', p_blade: '낫날',
    atk: '공격', def: '방어', hp: '체력', upgrade: '강화', max: '최대', equip: '장착', equipped: '장착 중', mats: '소재', none: '없음',
    faint: '기절', brk_head: '머리 파괴', brk_tail: '꼬리 절단', brk_arms: '팔 파괴', brk_legs: '다리 파괴', topple: '넘어뜨림', enrage: '분노', slain: '토벌 완료', timeout: '시간 초과',
    res_win: '퀘스트 클리어', res_fail: '퀘스트 실패', time: '소요 시간', loot: '획득 소재', back: '귀환', resume: '계속', abandon: '포기', paused: '일시정지',
    gold: '골드', record: '신기록', rage: '분노', faints: '기절',
    c_move: '이동', c_atk: '공격', c_heavy: '강공격(홀드)', c_roll: '회피', c_sprint: '달리기', c_potion: '물약', c_lock: '록온', c_cam: '시점',
    k_mouse: '마우스', k_lmb: '좌클릭', k_rmb: '우클릭', k_stick: '스틱', k_drag: '드래그', k_stickfar: '스틱 끝까지',
  },
  en: {
settings:"Settings",set_sens:"Camera sensitivity",set_invert:"Invert vertical",set_shake:"Screen shake",shake_0:"Off",shake_half:"Low",shake_full:"Normal",set_volume:"Volume",set_quality:"Graphics",q_auto:"Default",q_low:"Low",quality_note:"Changing graphics reloads the page",quality_later:"Graphics apply after the hunt",set_vibrate:"Vibrate on hit",
qi_diff:"Difficulty",qi_weak:"Weak point",qi_break:"Breakable",qi_down:"Topple",qi_atks:"Main attacks",qi_drops:"Materials",qi_rec:"Recommended",qi_rec_tier:"tier or higher",qi_rec_low:"Your gear is under-tier",part_head:"Head",part_body:"Body",part_legs:"Legs",part_arms:"Arms",part_tail:"Tail",
a_bite:"Bite",a_swipe:"Claw swipe",a_charge:"Charge",a_stomp:"Slam",a_sweep:"Sweep",a_leap:"Leap",a_spit_ice:"Ice shot",a_spit_fire:"Fire shot",a_fireball:"Fireball",a_breath:"Fire breath",a_spit_crystal:"Crystal shards",a_swipe_scythe:"Scythe slash",a_stomp_scythe:"Twin-scythe slam",a_sweep_tail:"Tail sweep",
r_breaks:"Parts broken",r_topples:"Topples",r_damage:"Damage dealt",r_weak:"Weak-point hits",r_next:"Next upgrade",r_ready:"Ready to upgrade",r_short:"short",r_maxed:"Fully upgraded",to_forge:"To the Forge",
practice_entry:"Practice · 2–3 min",practice_skip:"Leave",practice_retry:"Retry",practice_move:"Move 4m · Dodge once",practice_attack_gs:"Light attack · Hold and release heavy",practice_attack_db:"Light attack · Twin-blade special",practice_attack_bow:"Quick shot · Hold and release charged shot",practice_fight:"Watch the slow tells. Defeat the projection.",practice_complete:"Practice complete · Leave or retry",practice_failed:"Try again",model_loading:"Loading opponent…",model_failed:"Could not load. Please retry.",mon_practice:"Training projection",
menu:"Menu",ready:"Ready",ready_cancel:"Not ready",begin:"Start",leave:"Leave",room:"Room code",copy_link:"Copy link",waiting:"Waiting",host:"Host",quick:"Quick join",create_room:"Create room",join_room:"Join",close:"Close",rooms:"Open rooms",solo:"Solo",
back_lobby:"Lobby",party: "Party",coop: "Co-op · 2–4",version_mismatch: "Version: mismatch",syncing: "Syncing",connecting: "Connection: waiting",hunt_locked: "Hunt: in progress",disconnected: "Connection: lost",
    sub: 'Hunt the Colossi', tab_quest: 'Quests', tab_forge: 'Forge', depart: 'Depart', locked: 'Locked', reward: 'Reward', best: 'Best',
    currency: 'Luma', ch1: 'Ch.1 · Beasts', ch2: 'Ch.2 · The Changed', ch3: 'Finale',
    qs_q9: 'The Bramble at the forest edge has turned savage. Open the forest path with your first hunt.',
    qs_q10: 'Frost blocks the road to the snowfield. Face it in Bramble gear and break through.',
    qs_q11: 'Even Ember on the volcano slopes is spitting fire. Whatever drives the beasts lies beyond it.',
    qs_q12: 'The light that maddens the beasts seeps out of the crystal cave. Bring down its keeper, the Crystal Reaper.',
    qs_q1: 'With the Reaper gone, the cave light spilled into the forest, and someone it touched came back as Maw. Take the heartcrystal lodged in its chest.',
    qs_q2: 'Someone in the snowfield village has changed too. Defeat the Mutant for the second heartcrystal.',
    qs_q3: 'Pumpkinhulk has trampled the village under the volcano. The last heartcrystal lets you forge Starforge gear.',
    qs_q7: 'Warrok, who leads the changed ones, waits deep in the volcano. End this with Starforge gear.',
    q_hunt: 'Hunt', w_gs: 'Greatblade', w_db: 'Twin Fangs', w_bow: 'Bow', armor: 'Armor',
    t_iron: 'Iron', t_boar: 'Bramble', t_frost: 'Frost', t_ember: 'Ember', t_starforge: 'Starforge', t_warrok: 'Warrok', t_crystal: 'Reaper',
    mon_bramble: 'Bramble', mon_legacy_frost: 'Frost', mon_legacy_ember: 'Ember', mon_boar: 'Maw', mon_frost: 'Mutant', mon_ember: 'Pumpkinhulk', mon_warrok: 'Warrok', mon_reaper: 'Crystal Reaper', m_b: 'Bramble', m_f: 'Frost', m_e: 'Ember', m_w: 'Warrok', m_c: 'Reaper',
    p_hide: 'Hide', p_fang: 'Fang', p_horn: 'Horn', p_tail: 'Tail', p_gem: 'Heartcrystal', p_claw: 'Gantlet', p_blade: 'Scythe',
    atk: 'ATK', def: 'DEF', hp: 'HP', upgrade: 'Upgrade', max: 'MAX', equip: 'Equip', equipped: 'Equipped', mats: 'Materials', none: 'None',
    faint: 'Fainted', brk_head: 'Head Broken', brk_tail: 'Tail Severed', brk_arms: 'Arms Broken', brk_legs: 'Legs Broken', topple: 'Toppled', enrage: 'Enraged', slain: 'Target Slain', timeout: 'Time Up',
    res_win: 'Quest Clear', res_fail: 'Quest Failed', time: 'Time', loot: 'Rewards', back: 'Return', resume: 'Resume', abandon: 'Abandon', paused: 'Paused',
    gold: 'Gold', record: 'New Record', rage: 'RAGE', faints: 'Faints',
    c_move: 'Move', c_atk: 'Attack', c_heavy: 'Heavy (hold)', c_roll: 'Dodge', c_sprint: 'Sprint', c_potion: 'Potion', c_lock: 'Lock-on', c_cam: 'Camera',
    k_mouse: 'Mouse', k_lmb: 'LMB', k_rmb: 'RMB', k_stick: 'Stick', k_drag: 'Drag', k_stickfar: 'Stick to edge',
  },
  'zh-TW': {
settings:"設定",set_sens:"鏡頭靈敏度",set_invert:"上下反轉",set_shake:"畫面震動",shake_0:"關閉",shake_half:"減弱",shake_full:"標準",set_volume:"音量",set_quality:"畫質",q_auto:"預設",q_low:"低畫質",quality_note:"變更畫質會重新載入頁面",quality_later:"畫質將在狩獵結束後套用",set_vibrate:"受擊震動",
qi_diff:"難度",qi_weak:"弱點",qi_break:"可破壞部位",qi_down:"倒地",qi_atks:"主要攻擊",qi_drops:"可得素材",qi_rec:"建議",qi_rec_tier:"階以上",qi_rec_low:"裝備等級不足",part_head:"頭部",part_body:"身體",part_legs:"腿部",part_arms:"手臂",part_tail:"尾巴",
a_bite:"撕咬",a_swipe:"爪擊",a_charge:"衝撞",a_stomp:"重砸",a_sweep:"橫掃",a_leap:"飛撲",a_spit_ice:"冰彈",a_spit_fire:"火彈",a_fireball:"火球",a_breath:"火焰吐息",a_spit_crystal:"晶石彈",a_swipe_scythe:"鐮斬",a_stomp_scythe:"雙鐮重劈",a_sweep_tail:"甩尾橫掃",
r_breaks:"部位破壞",r_topples:"倒地",r_damage:"造成傷害",r_weak:"弱點命中",r_next:"下次強化",r_ready:"可以強化",r_short:"不足",r_maxed:"已強化至最高",to_forge:"前往鍛造",
practice_entry:"練習場 · 2–3分鐘",practice_skip:"離開",practice_retry:"重試",practice_move:"移動4公尺 · 迴避一次",practice_attack_gs:"普通攻擊 · 蓄力後放開強攻",practice_attack_db:"普通攻擊 · 雙劍特殊攻擊",practice_attack_bow:"普通射擊 · 蓄力後放開",practice_fight:"觀察緩慢預警，擊倒訓練幻影",practice_complete:"練習完成 · 返回或重試",practice_failed:"再試一次",model_loading:"載入對手中…",model_failed:"載入失敗，請重試",mon_practice:"訓練幻影",
menu:"選單",ready:"準備",ready_cancel:"取消準備",begin:"開始",leave:"離開",room:"房間代碼",copy_link:"複製連結",waiting:"等待",host:"房主",quick:"快速加入",create_room:"建立房間",join_room:"加入",close:"關閉",rooms:"公開房間",solo:"單人",
back_lobby:"大廳",party: "隊伍",coop: "合作 · 2–4",version_mismatch: "版本: 不符",syncing: "同步中",connecting: "連線: 等待",hunt_locked: "狩獵: 進行中",disconnected: "連線: 中斷",
    sub: '巨獸狩獵', tab_quest: '委託', tab_forge: '鍛造', depart: '出發', locked: '未解鎖', reward: '報酬', best: '最佳紀錄',
    currency: '輝石', ch1: '第一章 · 野獸', ch2: '第二章 · 異變者', ch3: '終章',
    qs_q9: '森林入口的棘牙近來格外兇暴。用第一場狩獵打通林道吧。',
    qs_q10: '霜鬃擋住了通往雪原的路。穿上棘牙裝備迎戰，殺出一條路。',
    qs_q11: '連火山山麓的燼角也在噴火。野獸為何發狂，答案就在更深處。',
    qs_q12: '讓野獸發狂的光從水晶洞窟流出。打倒洞窟之主晶鐮魔吧。',
    qs_q1: '晶鐮魔倒下後，洞窟的光漫進森林，被光照到的人化成巨口魔回來了。取回嵌在牠胸口的心晶。',
    qs_q2: '雪原村落也出現了被光侵染的人。打倒變異魔，取得第二顆心晶。',
    qs_q3: '火山山麓的村落被南瓜巨魔踐踏。集齊最後一顆心晶，就能鍛造星鑄裝備。',
    qs_q7: '率領異變者的首領岩魔在火山深處等待。用星鑄裝備了結這一切。',
    q_hunt: '狩獵', w_gs: '大劍', w_db: '雙劍', w_bow: '弓', armor: '防具',
    t_iron: '鐵', t_boar: '棘牙', t_frost: '霜鬃', t_ember: '燼角', t_starforge: '星鑄', t_warrok: '岩魔', t_crystal: '晶鐮',
    mon_bramble: '棘牙', mon_legacy_frost: '霜鬃', mon_legacy_ember: '燼角', mon_boar: '巨口魔', mon_frost: '變異魔', mon_ember: '南瓜巨魔', mon_warrok: '岩魔', mon_reaper: '晶鐮魔', m_b: '棘牙', m_f: '霜鬃', m_e: '燼角', m_w: '岩魔', m_c: '晶鐮',
    p_hide: '皮', p_fang: '利牙', p_horn: '角', p_tail: '尾', p_gem: '心晶', p_claw: '臂甲', p_blade: '鐮刃',
    atk: '攻擊', def: '防禦', hp: '體力', upgrade: '強化', max: '最高', equip: '裝備', equipped: '裝備中', mats: '素材', none: '無',
    faint: '昏厥', brk_head: '頭部破壞', brk_tail: '尾巴切斷', brk_arms: '雙臂破壞', brk_legs: '雙腿破壞', topple: '倒地', enrage: '憤怒', slain: '討伐完成', timeout: '時間到',
    res_win: '任務完成', res_fail: '任務失敗', time: '花費時間', loot: '獲得素材', back: '返回', resume: '繼續', abandon: '放棄', paused: '暫停',
    gold: '金幣', record: '新紀錄', rage: '憤怒', faints: '昏厥',
    c_move: '移動', c_atk: '攻擊', c_heavy: '重擊(長按)', c_roll: '迴避', c_sprint: '奔跑', c_potion: '藥水', c_lock: '鎖定', c_cam: '視角',
    k_mouse: '滑鼠', k_lmb: '左鍵', k_rmb: '右鍵', k_stick: '搖桿', k_drag: '拖曳', k_stickfar: '搖桿推到底',
  },
};
// 2026-12-13 new monsters. Kept apart from the big tables above so each addition stays readable.
Object.assign(D.ko, {
  mon_weaver: '독그물', m_v: '독그물',
  qs_q13: '숲 너머 늪지에 거대한 거미가 그물을 쳤다. 설원으로 가려면 이 늪부터 지나야 한다. 거미줄에 걸리면 발이 느려지니 조심하자.',
  a_bite_fang: '독니 물기', a_stomp_leg: '앞다리 찍기', a_web: '거미줄 발사', a_pool: '독액 웅덩이', a_hop: '덮치기',
});
Object.assign(D.en, {
  mon_weaver: 'Swamp Weaver', m_v: 'Weaver',
  qs_q13: 'Past the forest, a giant spider has strung its webs across the marsh, right on the road to the snowfields. Getting caught in its silk slows you down.',
  a_bite_fang: 'Venom bite', a_stomp_leg: 'Foreleg slam', a_web: 'Web shot', a_pool: 'Venom pool', a_hop: 'Pounce',
});
Object.assign(D['zh-TW'], {
  mon_weaver: '毒網蛛', m_v: '毒網蛛',
  qs_q13: '森林另一頭的沼澤被巨大蜘蛛結滿了網。要前往雪原就得先穿過這片沼澤。被蛛絲纏住會變慢，小心。',
  a_bite_fang: '毒牙咬擊', a_stomp_leg: '前腳重砸', a_web: '蛛網射擊', a_pool: '毒液池', a_hop: '飛撲',
});
const ORDER = ['ko', 'en', 'zh-TW'];
let lang = 'ko';
try {
  const s = localStorage.getItem('beasthunt_lang');
  if (s && D[s]) lang = s; else { const n = (navigator.language || 'ko').toLowerCase(); lang = n.startsWith('ko') ? 'ko' : n.startsWith('zh') ? 'zh-TW' : 'en'; }
} catch (_) { /* default ko */ }
export const t = (k) => (D[lang] && D[lang][k]) || D.en[k] || k;
export const getLang = () => lang;
export function nextLang() { lang = ORDER[(ORDER.indexOf(lang) + 1) % ORDER.length]; try { localStorage.setItem('beasthunt_lang', lang); } catch (_) { /* ignore */ } return lang; }
export const matName = (id) => { const [m, p] = id.split('_'); return t('m_' + m) + ' ' + t('p_' + p); };
export const LANG_LABEL = { ko: '한국어', en: 'English', 'zh-TW': '繁體中文' };
