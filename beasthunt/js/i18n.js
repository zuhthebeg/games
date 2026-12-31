const D = {
  ko: {
settings:"설정",set_sens:"카메라 감도",set_invert:"상하 반전",set_shake:"화면 흔들림",shake_0:"끔",shake_half:"약하게",shake_full:"보통",set_volume:"음량",set_sound:"소리 켜기",set_sfx:"효과음",set_music:"배경음악",set_quality:"그래픽",q_auto:"기본",q_low:"저사양",quality_note:"그래픽을 바꾸면 페이지를 다시 불러와요",quality_later:"그래픽은 사냥이 끝난 뒤 적용돼요",set_vibrate:"피격 진동",set_minimap:"작은 지도",
qi_diff:"난이도",qi_weak:"약점",qi_break:"부위 파괴",qi_down:"다운",qi_atks:"주요 공격",qi_drops:"얻는 소재",qi_rec:"권장",qi_rec_tier:"단계 이상",qi_rec_low:"장비가 약해요",part_head:"머리",part_body:"몸통",part_legs:"다리",part_arms:"팔",part_tail:"꼬리",
a_boneChop:'뼈칼 쪼개기',a_crossRift:'십자 불길',a_boneHaft:'자루 치기',a_hotHammer:'불씨 망치',a_seedTrail:'불씨 거두기',a_iceHalo:'빙결 고리',a_iceAxe:'얼음 도끼',a_tuskDig:"엄니 퍼올리기",a_hindKick:"뒷발차기",a_bite:"물어뜯기",a_swipe:"할퀴기",a_charge:"돌진",a_stomp:"내려찍기",a_sweep:"휩쓸기",a_leap:"도약 공격",a_spit_ice:"얼음 탄",a_spit_fire:"화염 탄",a_fireball:"화염구",a_breath:"화염 숨결",a_spit_crystal:"수정 탄",a_swipe_scythe:"낫 베기",a_stomp_scythe:"쌍낫 내려찍기",a_sweep_tail:"꼬리 휩쓸기",
r_breaks:"부위 파괴",r_topples:"다운",r_size:"크기",size_king:"킹 사이즈",size_mini:"미니 사이즈",size_new_max:"최대 기록",size_new_min:"최소 기록",aim_hint:"카메라로 부위를 노려 공격",r_damage:"준 피해",r_weak:"약점 적중",r_next:"다음 강화",r_ready:"강화 가능",r_short:"부족",r_maxed:"최대 강화",to_forge:"대장간으로",
practice_entry:"훈련장 · 2–3분",practice_skip:"그만하기",practice_retry:"다시하기",practice_move:"이동 4m · 회피 1회",practice_attack_gs:"일반 공격 · 강공격을 모아서 놓기",practice_attack_db:"일반 공격 · 쌍검 특수 공격",practice_attack_bow:"일반 사격 · 모아서 놓기",practice_fight:"느린 예고를 보고 훈련 환영을 쓰러뜨려 봐",practice_complete:"훈련 완료 · 귀환하거나 다시하기",practice_failed:"다시 도전해 봐",model_loading:"상대를 불러오는 중…",model_failed:"불러오지 못했어. 다시 시도해 줘",mon_practice:"훈련 환영",
menu:"메뉴",ready:"준비",ready_cancel:"준비 취소",begin:"시작",leave:"나가기",room:"방 코드",qr_invite:"QR로 방 입장",copy_link:"링크 복사",waiting:"대기",host:"방장",quick:"빠른 입장",create_room:"방 만들기",join_room:"입장",close:"닫기",rooms:"공개 방",solo:"솔로",
back_lobby:"로비",party: "파티",coop: "협동 · 2–4",version_mismatch: "버전: 불일치",syncing: "동기화 중",connecting: "연결: 대기",hunt_locked: "사냥: 진행 중", watch_only: "관전만 하기",watch_play: "사냥에 참가",watch_tag: "관전",watching: "관전 중",watch_out: "세 번째 기절 — 남은 사냥꾼을 관전해요",watch_end: "관전 종료",watch_keys: "← → 로 사냥꾼 바꾸기",offer_title: "방장이 다음 사냥을 제안했어요",offer_accept: "수락",offer_decline: "이번엔 관전",offer_waiting: "수락했어요 · 모두 수락하면 바로 출발해요",offer_sent: "제안을 보냈어요 · 모두 수락하면 출발해요",offer_pick: "몬스터를 고르고 시작을 누르면 파티에 제안돼요",offer_go: "모두 수락 — 곧 출발해요",res_again: "같은 몬스터 한 번 더",res_other: "다른 몬스터 고르기",res_wait: "방장의 다음 사냥 제안을 기다려요",kick: "내보내기",kicked: "방장이 방에서 내보냈어요",kicked_sent: "내보냈어요",disconnected: "연결: 종료",
    sub: '거수 사냥', tab_quest: '의뢰', tab_forge: '대장간', depart: '출발', locked: '잠김', reward: '보수', best: '최고 기록',
    board_all: '전체', board_recent: '최근', board_unhunted: '미토벌', board_daily: '일일', board_farm: '파밍', board_filter: '등급·장', currency: '휘석', ch1: '1장 · 야수', ch2: '2장 · 변이체', ch3: '종장',
    qs_q9: '숲 어귀의 가시엄니가 요즘 들어 유난히 사납다. 첫 사냥으로 숲길을 열자.',
    qs_q10: '서리갈기가 꼬리를 들면 얼음이 바깥으로 번진다. 첫 얼음이 깨진 자리로 파고들자.',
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
    faint: '기절', brk_head: '머리 파괴', brk_tail: '꼬리 절단', brk_arms: '팔 파괴', brk_legs: '다리 파괴', topple: '넘어뜨림', enrage: '분노', slain: '토벌 완료', just: '저스트 회피!', just_hint: '저스트 회피 — 지금 공격하면 카운터!', counter: '카운터!', timeout: '시간 초과',
    res_win: '퀘스트 클리어', res_fail: '퀘스트 실패', time: '소요 시간', loot: '획득 소재', back: '귀환', resume: '계속', abandon: '포기', paused: '일시정지',
    gold: '골드', record: '신기록', rage: '분노', faints: '기절',
    c_move: '이동', c_atk: '공격', c_heavy: '강공격(홀드)', c_roll: '회피', c_sprint: '달리기', c_potion: '물약', c_lock: '록온', c_cam: '시점',
    k_mouse: '마우스', k_lmb: '좌클릭', k_rmb: '우클릭', k_stick: '스틱', k_drag: '드래그', k_stickfar: '스틱 끝까지',
  },
  en: {
settings:"Settings",set_sens:"Camera sensitivity",set_invert:"Invert vertical",set_shake:"Screen shake",shake_0:"Off",shake_half:"Low",shake_full:"Normal",set_volume:"Volume",set_sound:"Sound on",set_sfx:"Sound effects",set_music:"Music",set_quality:"Graphics",q_auto:"Default",q_low:"Low",quality_note:"Changing graphics reloads the page",quality_later:"Graphics apply after the hunt",set_vibrate:"Vibrate on hit",set_minimap:"Minimap",
qi_diff:"Difficulty",qi_weak:"Weak point",qi_break:"Breakable",qi_down:"Topple",qi_atks:"Main attacks",qi_drops:"Materials",qi_rec:"Recommended",qi_rec_tier:"tier or higher",qi_rec_low:"Your gear is under-tier",part_head:"Head",part_body:"Body",part_legs:"Legs",part_arms:"Arms",part_tail:"Tail",
a_boneChop:'Bone cleaver',a_crossRift:'Crossfire',a_boneHaft:'Haft bash',a_hotHammer:'Coal hammer',a_seedTrail:'Seed recall',a_iceHalo:'Frost ring',a_iceAxe:'Ice axe',a_tuskDig:"Tusk scoop",a_hindKick:"Hind kick",a_bite:"Bite",a_swipe:"Claw swipe",a_charge:"Charge",a_stomp:"Slam",a_sweep:"Sweep",a_leap:"Leap",a_spit_ice:"Ice shot",a_spit_fire:"Fire shot",a_fireball:"Fireball",a_breath:"Fire breath",a_spit_crystal:"Crystal shards",a_swipe_scythe:"Scythe slash",a_stomp_scythe:"Twin-scythe slam",a_sweep_tail:"Tail sweep",
r_breaks:"Parts broken",r_topples:"Topples",r_size:"Size",size_king:"King size",size_mini:"Mini size",size_new_max:"Largest yet",size_new_min:"Smallest yet",aim_hint:"Aim the camera at a part",r_damage:"Damage dealt",r_weak:"Weak-point hits",r_next:"Next upgrade",r_ready:"Ready to upgrade",r_short:"short",r_maxed:"Fully upgraded",to_forge:"To the Forge",
practice_entry:"Practice · 2–3 min",practice_skip:"Leave",practice_retry:"Retry",practice_move:"Move 4m · Dodge once",practice_attack_gs:"Light attack · Hold and release heavy",practice_attack_db:"Light attack · Twin-blade special",practice_attack_bow:"Quick shot · Hold and release charged shot",practice_fight:"Watch the slow tells. Defeat the projection.",practice_complete:"Practice complete · Leave or retry",practice_failed:"Try again",model_loading:"Loading opponent…",model_failed:"Could not load. Please retry.",mon_practice:"Training projection",
menu:"Menu",ready:"Ready",ready_cancel:"Not ready",begin:"Start",leave:"Leave",room:"Room code",qr_invite:"Scan to join",copy_link:"Copy link",waiting:"Waiting",host:"Host",quick:"Quick join",create_room:"Create room",join_room:"Join",close:"Close",rooms:"Open rooms",solo:"Solo",
back_lobby:"Lobby",party: "Party",coop: "Co-op · 2–4",version_mismatch: "Version: mismatch",syncing: "Syncing",connecting: "Connection: waiting",hunt_locked: "Hunt: in progress", watch_only: "Spectate only",watch_play: "Join the hunt",watch_tag: "Spectator",watching: "Watching",watch_out: "Third faint — now watching the others",watch_end: "Spectating ended",watch_keys: "← → to switch hunter",offer_title: "The host suggests the next hunt",offer_accept: "Accept",offer_decline: "Watch this one",offer_waiting: "Accepted · leaving as soon as everyone accepts",offer_sent: "Offer sent · the hunt starts when everyone accepts",offer_pick: "Pick a monster, then press Start to offer it",offer_go: "Everyone accepted — starting",res_again: "Same monster again",res_other: "Pick another monster",res_wait: "Waiting for the host to suggest the next hunt",kick: "Remove",kicked: "The host removed you from the room",kicked_sent: "Removed",disconnected: "Connection: lost",
    sub: 'Hunt the Colossi', tab_quest: 'Quests', tab_forge: 'Forge', depart: 'Depart', locked: 'Locked', reward: 'Reward', best: 'Best',
    board_all: 'All', board_recent: 'Latest', board_unhunted: 'Unslain', board_daily: 'Daily', board_farm: 'Farm', board_filter: 'Rank / Ch.', currency: 'Luma', ch1: 'Ch.1 · Beasts', ch2: 'Ch.2 · The Changed', ch3: 'Finale',
    qs_q9: 'The Bramble at the forest edge has turned savage. Open the forest path with your first hunt.',
    qs_q10: 'When Frost raises its tail, ice spreads outward. Step onto the first patch after it shatters.',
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
    faint: 'Fainted', brk_head: 'Head Broken', brk_tail: 'Tail Severed', brk_arms: 'Arms Broken', brk_legs: 'Legs Broken', topple: 'Toppled', enrage: 'Enraged', slain: 'Target Slain', just: 'Perfect Dodge!', just_hint: 'Perfect dodge — attack now to counter!', counter: 'Counter!', timeout: 'Time Up',
    res_win: 'Quest Clear', res_fail: 'Quest Failed', time: 'Time', loot: 'Rewards', back: 'Return', resume: 'Resume', abandon: 'Abandon', paused: 'Paused',
    gold: 'Gold', record: 'New Record', rage: 'RAGE', faints: 'Faints',
    c_move: 'Move', c_atk: 'Attack', c_heavy: 'Heavy (hold)', c_roll: 'Dodge', c_sprint: 'Sprint', c_potion: 'Potion', c_lock: 'Lock-on', c_cam: 'Camera',
    k_mouse: 'Mouse', k_lmb: 'LMB', k_rmb: 'RMB', k_stick: 'Stick', k_drag: 'Drag', k_stickfar: 'Stick to edge',
  },
  'zh-TW': {
settings:"設定",set_sens:"鏡頭靈敏度",set_invert:"上下反轉",set_shake:"畫面震動",shake_0:"關閉",shake_half:"減弱",shake_full:"標準",set_volume:"音量",set_sound:"開啟聲音",set_sfx:"音效",set_music:"背景音樂",set_quality:"畫質",q_auto:"預設",q_low:"低畫質",quality_note:"變更畫質會重新載入頁面",quality_later:"畫質將在狩獵結束後套用",set_vibrate:"受擊震動",set_minimap:"小地圖",
qi_diff:"難度",qi_weak:"弱點",qi_break:"可破壞部位",qi_down:"倒地",qi_atks:"主要攻擊",qi_drops:"可得素材",qi_rec:"建議",qi_rec_tier:"階以上",qi_rec_low:"裝備等級不足",part_head:"頭部",part_body:"身體",part_legs:"腿部",part_arms:"手臂",part_tail:"尾巴",
a_boneChop:'骨刀斬',a_crossRift:'十字火痕',a_boneHaft:'柄擊',a_hotHammer:'炭火錘',a_seedTrail:'收焰籽',a_iceHalo:'冰霜環',a_iceAxe:'冰斧',a_tuskDig:"獠牙上挑",a_hindKick:"後踢",a_bite:"撕咬",a_swipe:"爪擊",a_charge:"衝撞",a_stomp:"重砸",a_sweep:"橫掃",a_leap:"飛撲",a_spit_ice:"冰彈",a_spit_fire:"火彈",a_fireball:"火球",a_breath:"火焰吐息",a_spit_crystal:"晶石彈",a_swipe_scythe:"鐮斬",a_stomp_scythe:"雙鐮重劈",a_sweep_tail:"甩尾橫掃",
r_breaks:"部位破壞",r_topples:"倒地",r_size:"體型",size_king:"王者尺寸",size_mini:"迷你尺寸",size_new_max:"最大紀錄",size_new_min:"最小紀錄",aim_hint:"用鏡頭瞄準部位",r_damage:"造成傷害",r_weak:"弱點命中",r_next:"下次強化",r_ready:"可以強化",r_short:"不足",r_maxed:"已強化至最高",to_forge:"前往鍛造",
practice_entry:"練習場 · 2–3分鐘",practice_skip:"離開",practice_retry:"重試",practice_move:"移動4公尺 · 迴避一次",practice_attack_gs:"普通攻擊 · 蓄力後放開強攻",practice_attack_db:"普通攻擊 · 雙劍特殊攻擊",practice_attack_bow:"普通射擊 · 蓄力後放開",practice_fight:"觀察緩慢預警，擊倒訓練幻影",practice_complete:"練習完成 · 返回或重試",practice_failed:"再試一次",model_loading:"載入對手中…",model_failed:"載入失敗，請重試",mon_practice:"訓練幻影",
menu:"選單",ready:"準備",ready_cancel:"取消準備",begin:"開始",leave:"離開",room:"房間代碼",qr_invite:"掃碼加入房間",copy_link:"複製連結",waiting:"等待",host:"房主",quick:"快速加入",create_room:"建立房間",join_room:"加入",close:"關閉",rooms:"公開房間",solo:"單人",
back_lobby:"大廳",party: "隊伍",coop: "合作 · 2–4",version_mismatch: "版本: 不符",syncing: "同步中",connecting: "連線: 等待",hunt_locked: "狩獵: 進行中", watch_only: "只觀戰",watch_play: "參加狩獵",watch_tag: "觀戰",watching: "觀戰中",watch_out: "第三次昏厥 — 改為觀看其他獵人",watch_end: "觀戰結束",watch_keys: "← → 切換獵人",offer_title: "房主提議下一場狩獵",offer_accept: "接受",offer_decline: "這場觀戰",offer_waiting: "已接受 · 全員接受後立即出發",offer_sent: "已發出提議 · 全員接受後出發",offer_pick: "選好魔物後按開始，就會向隊伍提議",offer_go: "全員接受 — 即將出發",res_again: "同一隻再一次",res_other: "選擇其他魔物",res_wait: "等待房主提議下一場狩獵",kick: "請離",kicked: "房主已將你請出房間",kicked_sent: "已請離",disconnected: "連線: 中斷",
    sub: '巨獸狩獵', tab_quest: '委託', tab_forge: '鍛造', depart: '出發', locked: '未解鎖', reward: '報酬', best: '最佳紀錄',
    board_all: '全部', board_recent: '最近', board_unhunted: '未討伐', board_daily: '每日', board_farm: '素材', board_filter: '星級·章節', currency: '輝石', ch1: '第一章 · 野獸', ch2: '第二章 · 異變者', ch3: '終章',
    qs_q9: '森林入口的棘牙近來格外兇暴。用第一場狩獵打通林道吧。',
    qs_q10: '霜鬃翹起尾巴時，冰裂會向外蔓延。第一片冰碎裂後，立刻踏回原地。',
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
    faint: '昏厥', brk_head: '頭部破壞', brk_tail: '尾巴切斷', brk_arms: '雙臂破壞', brk_legs: '雙腿破壞', topple: '倒地', enrage: '憤怒', slain: '討伐完成', just: '極限迴避！', just_hint: '極限迴避 — 立刻攻擊即可反擊！', counter: '反擊！', timeout: '時間到',
    res_win: '任務完成', res_fail: '任務失敗', time: '花費時間', loot: '獲得素材', back: '返回', resume: '繼續', abandon: '放棄', paused: '暫停',
    gold: '金幣', record: '新紀錄', rage: '憤怒', faints: '昏厥',
    c_move: '移動', c_atk: '攻擊', c_heavy: '重擊(長按)', c_roll: '迴避', c_sprint: '奔跑', c_potion: '藥水', c_lock: '鎖定', c_cam: '視角',
    k_mouse: '滑鼠', k_lmb: '左鍵', k_rmb: '右鍵', k_stick: '搖桿', k_drag: '拖曳', k_stickfar: '搖桿推到底',
  },
};
// 2026-12-13 new monsters. Kept apart from the big tables above so each addition stays readable.
Object.assign(D.ko, {
  mon_weaver: '독그물', m_v: '독그물',
  qs_q13: '숲 너머 늪지에 거대한 거미가 그물을 쳤다. 설원으로 가려면 이 늪부터 지나야 한다. 거미줄이 갈라지면 옆으로 빠져라. 분노하면 매듭으로 뛰어든다.',
  a_bite_fang: '독니 물기', a_stomp_leg: '앞다리 찍기', a_web: '거미줄 발사', a_pool: '독액 웅덩이', a_hop: '덮치기',
  n_v_horn: '독그물 독니', n_v_blade: '독그물 갈고리발', n_v_tail: '독그물 독침', part_arms_weaver: '앞다리', part_tail_weaver: '독주머니', brk_tail_weaver: '독침 파괴', brk_arms_weaver: '앞다리 파괴',
  mon_gale: '폭풍날개', m_g: '폭풍날개',
  qs_q14: '설원을 넘으면 바람이 울부짖는 절벽이다. 깃털이 칼날 같은 비룡이 둥지를 틀고 길목을 막았다. 분노하면 양 날개로 번갈아 돌풍을 일으킨다. 첫 돌풍을 옆으로 피한 뒤 그 자리로 돌아가자. 칼깃을 부수면 두 번째 돌풍이 멎고 급강하도 낮아진다.',
  a_bite_beak: '부리 찌르기', a_gust: '돌풍', a_skydive: '급강하', a_feathers: '칼깃 날리기',
  n_g_fang: '폭풍날개 부리', n_g_horn: '폭풍날개 금볏', n_g_blade: '폭풍날개 칼깃', n_g_tail: '폭풍날개 꼬리깃',
  part_head_gale: '금빛 볏', part_arms_gale: '날개깃', part_tail_gale: '꼬리깃', brk_head_gale: '볏 파괴', brk_arms_gale: '날개깃 파괴', brk_tail_gale: '꼬리깃 파괴',
  ch4: '4장 · 근원', t_dune: '모래굴', t_bastion: '성채', t_lantern: '근원빛',
  mon_wyrm: '모래굴뱀', m_d: '모래굴뱀',
  qs_q15: '워록이 쓰러졌는데도 땅이 울린다. 빛은 더 깊은 곳에서 올라오고 있었다. 사막 모래 밑을 헤엄치는 거대한 뱀이 그 길목을 지킨다. 잠행하면 원 밖으로, 분노해 여진이 번지면 다시 안으로. 삽 발톱을 깨면 잠행을 막는다.',
  a_bite_mandible: '세 갈래 턱 물기', a_spit_sand: '모래 탄', a_burrow: '잠행 습격', a_quake: '지진 내려찍기',
  n_d_fang: '모래굴뱀 비늘니', n_d_horn: '모래굴뱀 턱날', n_d_blade: '모래굴뱀 삽발톱', n_d_tail: '모래굴뱀 꼬리드릴',
  part_head_wyrm: '세 갈래 턱', part_arms_wyrm: '삽 발톱', part_tail_wyrm: '꼬리 드릴', brk_head_wyrm: '턱 파괴', brk_arms_wyrm: '발톱 파괴', brk_tail_wyrm: '꼬리 드릴 파괴',
  mon_crab: '성채게', m_k: '성채게',
  qs_q16: '모래굴뱀이 지키던 길은 바닷가로 이어진다. 등에 낡은 요새를 짊어진 거대한 게가 빛나는 파도를 막고 서 있다. 웅크리면 양옆으로 집게가 튀어나온다. 등 뒤로 돌아 성벽을 부수면 포격도 멎는다.',
  a_bite_pincer: '집게 찌르기', a_stomp_claws: '양 집게 내려찍기', a_sweep_claw: '집게 휘두르기', a_shell: '요새 웅크리기', a_mortar: '포탑 포격', a_scuttle: '옆걸음 돌진',
  n_k_fang: '성채게 집게니', n_k_horn: '성채게 눈자루', n_k_blade: '성채게 집게날', n_k_tail: '성채게 성벽돌',
  part_head_crab: '눈자루', part_arms_crab: '집게', part_tail_crab: '등 성채', brk_head_crab: '눈자루 파괴', brk_arms_crab: '집게 파괴', brk_tail_crab: '성벽 파괴',
  mon_lantern: '근원등불', m_l: '근원등불',
  qs_q17: '파도 아래, 빛이 처음 솟아난 심연. 짐승들을 미치게 한 빛은 거대한 심해 아귀의 미끼에서 흘러나오고 있었다. 미끼를 부수면 빛도 약해진다. 체력이 절반 아래로 떨어지면 빛줄기가 앞뒤로 뻗으니 조심하자.',
  a_bite_maw: '심연의 아가리', a_sweep_fan: '꼬리 부채 후려치기', a_beam: '미끼 빛줄기', a_rain: '프리즘 비', a_nova: '빛의 고리',
  n_l_fang: '근원등불 수정이빨', n_l_horn: '근원등불 미끼수정', n_l_blade: '근원등불 지느러미살', n_l_tail: '근원등불 꼬리부채',
  part_head_lantern: '빛 미끼', part_arms_lantern: '지느러미살', part_tail_lantern: '꼬리 부채', brk_head_lantern: '미끼 파괴', brk_arms_lantern: '지느러미 파괴', brk_tail_lantern: '꼬리 부채 파괴',
});
Object.assign(D.en, {
  mon_weaver: 'Swamp Weaver', m_v: 'Weaver',
  qs_q13: 'Past the forest, a giant spider has strung its webs across the marsh, right on the road to the snowfields. Sidestep the forked silk. When enraged, it pounces on the knot.',
  a_bite_fang: 'Venom bite', a_stomp_leg: 'Foreleg slam', a_web: 'Web shot', a_pool: 'Venom pool', a_hop: 'Pounce',
  n_v_horn: 'Weaver Fang', n_v_blade: 'Weaver Hookleg', n_v_tail: 'Weaver Stinger', part_arms_weaver: 'Forelegs', part_tail_weaver: 'Venom sac', brk_tail_weaver: 'Stingers Broken', brk_arms_weaver: 'Forelegs Broken',
  mon_gale: 'Gale Wing', m_g: 'Gale Wing',
  qs_q14: 'Past the snowfields, wind howls along the cliffs. A wyvern with feathers like blades has nested on the pass. In rage it beats one wing, then the other. Step back into the first gust’s path. Break the wing blades to stop the second gust and keep dives low.',
  a_bite_beak: 'Beak strike', a_gust: 'Gale blast', a_skydive: 'Dive bomb', a_feathers: 'Blade feathers',
  n_g_fang: 'Gale Beak', n_g_horn: 'Gale Gold Crest', n_g_blade: 'Gale Blade Feather', n_g_tail: 'Gale Tail Plume',
  part_head_gale: 'Gold crest', part_arms_gale: 'Wing feathers', part_tail_gale: 'Tail fan', brk_head_gale: 'Crest Broken', brk_arms_gale: 'Wing Feathers Broken', brk_tail_gale: 'Tail Fan Broken',
  ch4: 'Ch.4 · The Source', t_dune: 'Dune', t_bastion: 'Bastion', t_lantern: 'Sourcelight',
  mon_wyrm: 'Dune Wyrm', m_d: 'Dune Wyrm',
  qs_q15: 'Warrok has fallen, yet the ground still shakes. The light was rising from somewhere deeper. A giant serpent that swims beneath the desert sand guards the way. Leave the circle when it dives. When enraged, it sends an aftershock — step back inside. Break its spades to stop the dives.',
  a_bite_mandible: 'Triple-jaw bite', a_spit_sand: 'Sand shot', a_burrow: 'Ambush from below', a_quake: 'Quake slam',
  n_d_fang: 'Wyrm Scale Tooth', n_d_horn: 'Wyrm Mandible', n_d_blade: 'Wyrm Spade Claw', n_d_tail: 'Wyrm Tail Drill',
  part_head_wyrm: 'Mandibles', part_arms_wyrm: 'Spade claws', part_tail_wyrm: 'Tail drill', brk_head_wyrm: 'Mandibles Broken', brk_arms_wyrm: 'Claws Broken', brk_tail_wyrm: 'Tail Drill Broken',
  mon_crab: 'Bastion Crab', m_k: 'Bastion Crab',
  qs_q16: 'The road the Dune Wyrm guarded runs on to the shore. A giant crab carrying an old fortress on its back stands against the glowing tide. When it hunkers down, its claws burst out sideways. Get behind it and break the battlements to silence the mortars.',
  a_bite_pincer: 'Pincer jab', a_stomp_claws: 'Double pincer slam', a_sweep_claw: 'Pincer sweep', a_shell: 'Fortress guard', a_mortar: 'Tower mortar', a_scuttle: 'Sideways ram',
  n_k_fang: 'Crab Pincer Tooth', n_k_horn: 'Crab Eye Stalk', n_k_blade: 'Crab Pincer Blade', n_k_tail: 'Crab Battlement Stone',
  part_head_crab: 'Eye stalks', part_arms_crab: 'Pincers', part_tail_crab: 'Back fortress', brk_head_crab: 'Eye Stalks Broken', brk_arms_crab: 'Pincers Broken', brk_tail_crab: 'Battlements Broken',
  mon_lantern: 'Source Lantern', m_l: 'Source Lantern',
  qs_q17: 'Beneath the waves lies the abyss where the light first rose. The light that drove the beasts mad pours from the lure of a giant deep-sea angler. Break the lure and the light weakens. Below half health its beam reaches both ways, so stay alert.',
  a_bite_maw: 'Abyssal maw', a_sweep_fan: 'Tail fan lash', a_beam: 'Lure beam', a_rain: 'Prism rain', a_nova: 'Ring of light',
  n_l_fang: 'Lantern Crystal Fang', n_l_horn: 'Lantern Lure Crystal', n_l_blade: 'Lantern Fin Ray', n_l_tail: 'Lantern Tail Fan',
  part_head_lantern: 'Light lure', part_arms_lantern: 'Fin rays', part_tail_lantern: 'Tail fan', brk_head_lantern: 'Lure Broken', brk_arms_lantern: 'Fins Broken', brk_tail_lantern: 'Tail Fan Broken',
});
Object.assign(D['zh-TW'], {
  mon_weaver: '毒網蛛', m_v: '毒網蛛',
  qs_q13: '森林另一頭的沼澤被巨大蜘蛛結滿了網。要前往雪原就得先穿過這片沼澤。蛛絲分岔時往側面閃。牠發怒時會撲向繩結。',
  a_bite_fang: '毒牙咬擊', a_stomp_leg: '前腳重砸', a_web: '蛛網射擊', a_pool: '毒液池', a_hop: '飛撲',
  n_v_horn: '毒網蛛毒牙', n_v_blade: '毒網蛛鉤爪', n_v_tail: '毒網蛛毒刺', part_arms_weaver: '前腳', part_tail_weaver: '毒囊', brk_tail_weaver: '毒刺破壞', brk_arms_weaver: '前腳破壞',
  mon_gale: '暴風翼', m_g: '暴風翼',
  qs_q14: '越過雪原，就是狂風呼嘯的懸崖。一頭羽毛如刀刃的飛龍在隘口築巢。發怒時雙翼輪流掀起狂風，閃過後折回第一道風走過的地方。打碎翼羽能阻止第二陣風，牠也只能低飛俯衝。',
  a_bite_beak: '喙擊', a_gust: '狂風', a_skydive: '俯衝', a_feathers: '刃羽齊射',
  n_g_fang: '暴風翼喙', n_g_horn: '暴風翼金冠', n_g_blade: '暴風翼刃羽', n_g_tail: '暴風翼尾羽',
  part_head_gale: '金冠', part_arms_gale: '翼羽', part_tail_gale: '尾羽', brk_head_gale: '金冠破壞', brk_arms_gale: '翼羽破壞', brk_tail_gale: '尾羽破壞',
  ch4: '第四章 · 根源', t_dune: '沙穴', t_bastion: '堡壘', t_lantern: '源光',
  mon_wyrm: '沙穴蛇', m_d: '沙穴蛇',
  qs_q15: '沃洛克倒下了，大地卻仍在震動。光是從更深處湧上來的。一條在沙漠沙底游動的巨蛇守在路口。潛沙時離開圓圈，憤怒時再回到圈內避開餘震。破壞鏟爪可阻止潛沙。',
  a_bite_mandible: '三叉顎咬', a_spit_sand: '沙彈', a_burrow: '潛沙突襲', a_quake: '震地重砸',
  n_d_fang: '沙穴蛇鱗牙', n_d_horn: '沙穴蛇顎刃', n_d_blade: '沙穴蛇鏟爪', n_d_tail: '沙穴蛇尾鑽',
  part_head_wyrm: '三叉顎', part_arms_wyrm: '鏟爪', part_tail_wyrm: '尾鑽', brk_head_wyrm: '顎部破壞', brk_arms_wyrm: '鏟爪破壞', brk_tail_wyrm: '尾鑽破壞',
  mon_crab: '堡壘蟹', m_k: '堡壘蟹',
  qs_q16: '沙穴蛇守護的道路通往海岸。一隻背著古老要塞的巨蟹擋在發光的浪潮前。牠縮進殼裡後會向兩側揮鉗。繞到背後擊碎城牆，就能阻止砲擊。',
  a_bite_pincer: '鉗擊', a_stomp_claws: '雙鉗重砸', a_sweep_claw: '鉗掃', a_shell: '要塞防禦', a_mortar: '砲塔轟擊', a_scuttle: '橫行衝撞',
  n_k_fang: '堡壘蟹鉗牙', n_k_horn: '堡壘蟹眼柄', n_k_blade: '堡壘蟹鉗刃', n_k_tail: '堡壘蟹城牆石',
  part_head_crab: '眼柄', part_arms_crab: '巨鉗', part_tail_crab: '背上要塞', brk_head_crab: '眼柄破壞', brk_arms_crab: '巨鉗破壞', brk_tail_crab: '城牆破壞',
  mon_lantern: '源光燈', m_l: '源光燈',
  qs_q17: '浪濤之下，是光最初湧出的深淵。讓野獸發狂的光，正從一條巨大深海鮟鱇的誘餌流出。打碎誘餌，光就會減弱。體力降到一半以下時光束會前後齊射，要小心。',
  a_bite_maw: '深淵巨口', a_sweep_fan: '尾扇橫掃', a_beam: '誘餌光束', a_rain: '稜光雨', a_nova: '光環爆發',
  n_l_fang: '源光燈晶牙', n_l_horn: '源光燈誘餌晶', n_l_blade: '源光燈鰭條', n_l_tail: '源光燈尾扇',
  part_head_lantern: '光之誘餌', part_arms_lantern: '鰭條', part_tail_lantern: '尾扇', brk_head_lantern: '誘餌破壞', brk_arms_lantern: '鰭條破壞', brk_tail_lantern: '尾扇破壞',
});
// Hub redesign (2026-12-13): collapsible quest details and a controls sheet.
Object.assign(D.ko, { more_info: '상세 정보', controls: '조작법' });
Object.assign(D.en, { more_info: 'Details', controls: 'Controls' });
Object.assign(D['zh-TW'], { more_info: '詳細資訊', controls: '操作方式' });
// Game shell (title screen, system menu, button prompts).
Object.assign(D.ko, { press_touch: '화면을 터치해 시작', press_key: '아무 키나 눌러 시작', title_tag: '공격을 읽고 · 구르고 · 베어내라', sys_menu: '메뉴', fullscreen: '전체 화면', fullscreen_off: '전체 화면 끄기', account: '계정', login: '로그인', logout: '로그아웃', guest: '게스트', portal: '게임 목록으로', language: '언어', pr_quest: '의뢰', pr_weapon: '무기', pr_forge: '대장간', pr_menu: '메뉴' });
Object.assign(D.en, { press_touch: 'Tap to start', press_key: 'Press any key', title_tag: 'Read it · Roll · Cut it down', sys_menu: 'Menu', fullscreen: 'Fullscreen', fullscreen_off: 'Exit fullscreen', account: 'Account', login: 'Log in', logout: 'Log out', guest: 'Guest', portal: 'All games', language: 'Language', pr_quest: 'Quest', pr_weapon: 'Weapon', pr_forge: 'Forge', pr_menu: 'Menu' });
Object.assign(D['zh-TW'], { press_touch: '輕觸畫面開始', press_key: '按任意鍵開始', title_tag: '看穿 · 翻滾 · 斬落', sys_menu: '選單', fullscreen: '全螢幕', fullscreen_off: '關閉全螢幕', account: '帳號', login: '登入', logout: '登出', guest: '訪客', portal: '遊戲列表', language: '語言', pr_quest: '委託', pr_weapon: '武器', pr_forge: '鍛造', pr_menu: '選單' });
// Hammer and lance (2026-12-13).
Object.assign(D.ko, { w_hm: '해머', w_ln: '랜스', ko: '기절시켰다!', c_heavy_hm: '홀드: 모아 놓으면 내려찍기 · 더 길게 누르면 회전 → 놓으면 휘둘러 치기', c_heavy_ln: '홀드: 방패 들고 차지 → 놓으면 돌진 찌르기', c_atk_ln: '찌르기 3연',
  practice_attack_hm: '일반 공격 3연 · 강공격 짧게 모으면 내려찍기, 길게 누르면 회전하다 놓으면 휘둘러 치기', practice_attack_ln: '찌르기 3연 · 길게 누르면 가드 · 강공격 모았다 놓으면 돌진' });
Object.assign(D.en, { w_hm: 'Hammer', w_ln: 'Lance', ko: 'Knocked Out!', c_heavy_hm: 'Hold: release to slam · hold longer to spin → release to swing', c_heavy_ln: 'Hold: charge behind the shield → release to dash', c_atk_ln: '3-thrust combo',
  practice_attack_hm: '3-hit combo · Short charge: slam · Long hold: spin, release to swing', practice_attack_ln: '3 thrusts · Hold to guard · Charge heavy, release to dash' });
Object.assign(D['zh-TW'], { w_hm: '鐵鎚', w_ln: '騎槍', ko: '擊暈！', c_heavy_hm: '長按：放開砸地 · 再長按旋轉 → 放開橫掃', c_heavy_ln: '長按：舉盾蓄力 → 放開衝刺突刺', c_atk_ln: '三段突刺',
  practice_attack_hm: '三段普通攻擊 · 短蓄力砸地 · 長按旋轉，放開橫掃', practice_attack_ln: '三段突刺 · 長按防禦 · 蓄力重擊放開衝刺' });
// Armor looks (2026-12-13): what the next forged tier adds to the hunter's body.
Object.assign(D.ko, { look_next: '다음 외형', look_2: '어깨 갑옷', look_3: '강철 팔보호대·테두리', look_4: '겹어깨판·목 보호대', look_5: '금장 장식·보석', look_6: '어깨 가시', look_7: '빛나는 문양', look_8: '머리 장식', look_9: '큰 어깨판·세 번째 가시', look_10: '따라다니는 등불 정령' });
Object.assign(D.en, { look_next: 'Next look', look_2: 'Shoulder plates', look_3: 'Steel bracers and rims', look_4: 'Layered pauldrons and neck guard', look_5: 'Gold trim and gems', look_6: 'Shoulder spikes', look_7: 'Glowing runes', look_8: 'Circlet', look_9: 'Great pauldrons and a third spike', look_10: 'A lantern wisp that follows you' });
Object.assign(D['zh-TW'], { look_next: '下一階外觀', look_2: '肩甲', look_3: '鋼製護腕與鑲邊', look_4: '疊層肩甲與護頸', look_5: '金飾與寶石', look_6: '肩部尖刺', look_7: '發光紋樣', look_8: '頭飾', look_9: '巨型肩甲與第三根尖刺', look_10: '隨身環繞的燈火精靈' });
// Weapon tree (2026-12-13): element lines, node names and the forge's words.
Object.assign(D.ko, { el_none: '속성 없음', el_raw: '무속성', el_poison: '독', el_ice: '얼음', el_thunder: '번개', el_fire: '불', el_crystal: '수정',
  rank_n: '{n}단계', f_now: '지금', f_forge: '만들기', f_strong: '효과 좋은 상대', f_raw_all: '모든 몬스터에 피해 +{n}%', f_iron: '속성 없는 기본 무기', f_need_prev: '{n}단계 무기가 먼저 필요해요',
  f_tree_hint: '단계는 그 단계 몬스터의 소재로, 속성은 속성 결정으로 정해요. 아무 무기로든 한 번 도달한 단계는 결정과 휘석 절반만으로 만들 수 있어요. 약점 속성은 피해가 30% 늘고, 내성 속성은 20% 줄어요.',
  qi_elem: '약점 속성', qi_resist: '내성 속성', qi_el_good: '속성 유리', qi_el_bad: '속성 불리', qi_rec_up: '이상', r_elem: '속성 적중',
  st_thunder: '마비!', st_thunder3: '낙뢰! 하늘에서 벼락', st_poison: '독!', st_poison3: '맹독 구름!', st_fire: '폭발!', st_fire3: '메테오!', st_ice: '둔화!', st_ice3: '완전 빙결!', st_crystal: '수정 공명! 부위 파괴 쉬워짐', st_crystal3: '수정 가시 폭발!',
  g_1: '하급', g_2: '상급', g_3: '최고급', fx: '속성 효과', fx_top: '최고급(11단계~)', fx_big: '한 방 {p}% 확률', fx_bigp: '한 방 확률', doom_on: '맹독! 즉사 카운트다운 시작', doom_kill: '독이 온몸에 퍼졌다! 즉사', doom_hud: '즉사', r_doom: '독 즉사로 끝나 재료를 절반만 얻었어요', r_procs: '속성 발동',
  fx_thunder: '쌓이면 몬스터가 마비돼요', fx3_thunder: '마비 + 하늘에서 벼락이 떨어져요', fx_poison: '쌓이면 독으로 계속 피해를 줘요', fx3_poison: '맹독 구름 + 즉사 카운트다운', fx_fire: '쌓이면 폭발해요', fx3_fire: '폭발 + 하늘에서 메테오가 떨어져요', fx_ice: '쌓이면 몬스터가 느려져요', fx3_ice: '몬스터를 통째로 얼려 멈춰요', fx_crystal: '쌓이면 부위 파괴가 쉬워져요', fx3_crystal: '땅에서 수정 가시가 솟아 부위를 부숴요', fx_up: '상급은 효과가 더 강하고 더 빨리 쌓여요' });
Object.assign(D.en, { el_none: 'No element', el_raw: 'Raw', el_poison: 'Poison', el_ice: 'Ice', el_thunder: 'Thunder', el_fire: 'Fire', el_crystal: 'Crystal',
  rank_n: 'Rank {n}', f_now: 'now', f_forge: 'Forge', f_strong: 'Strong against', f_raw_all: '+{n}% damage against every monster', f_iron: 'The plain starting weapon', f_need_prev: 'Needs a rank {n} weapon first',
  f_tree_hint: 'A rank takes parts of that rank\'s monster; the element takes its crystals. A rank any of your weapons has reached costs only crystals and half the Luma. A weak element deals +30%, a resisted one -20%.',
  qi_elem: 'Weak to', qi_resist: 'Resists', qi_el_good: 'Element fits', qi_el_bad: 'Element resisted', qi_rec_up: 'or higher', r_elem: 'Element hits',
  st_thunder: 'Paralyzed!', st_thunder3: 'Skyfall bolt!', st_poison: 'Poisoned!', st_poison3: 'Venom cloud!', st_fire: 'Blast!', st_fire3: 'Meteor!', st_ice: 'Slowed!', st_ice3: 'Frozen solid!', st_crystal: 'Crystal resonance! Parts break easier', st_crystal3: 'Crystal spikes!',
  g_1: 'Low', g_2: 'High', g_3: 'Top', fx: 'Element effect', fx_top: 'Top grade (rank 11+)', fx_big: 'Big hit, {p}% chance', fx_bigp: 'Big-hit chance', doom_on: 'Venom! Death countdown started', doom_kill: 'The venom took it! Instant death', doom_hud: 'Doom', r_doom: 'The venom finished it, so only half the materials dropped', r_procs: 'Element procs',
  fx_thunder: 'Builds up to paralyze the monster', fx3_thunder: 'Paralysis + a bolt from the sky', fx_poison: 'Builds up to poison it over time', fx3_poison: 'A venom cloud + a death countdown', fx_fire: 'Builds up to explode', fx3_fire: 'Blast + a meteor from the sky', fx_ice: 'Builds up to slow the monster', fx3_ice: 'Freezes the monster solid', fx_crystal: 'Builds up to make parts break easier', fx3_crystal: 'Crystal spikes burst up and break parts', fx_up: 'High grade is stronger and builds up faster' });
Object.assign(D['zh-TW'], { el_none: '無屬性', el_raw: '物理', el_poison: '毒', el_ice: '冰', el_thunder: '雷', el_fire: '火', el_crystal: '晶',
  rank_n: '{n}階', f_now: '目前', f_forge: '鍛造', f_strong: '有效對象', f_raw_all: '對所有魔物傷害 +{n}%', f_iron: '無屬性的基本武器', f_need_prev: '需要先有{n}階武器',
  f_tree_hint: '階級使用該階魔物的素材，屬性使用屬性結晶。任一武器到達過的階級，只需結晶與一半輝石即可打造。弱點屬性傷害 +30%，抗性屬性 -20%。',
  qi_elem: '弱點屬性', qi_resist: '抗性屬性', qi_el_good: '屬性有利', qi_el_bad: '屬性不利', qi_rec_up: '以上', r_elem: '屬性命中',
  st_thunder: '麻痺！', st_thunder3: '天降落雷！', st_poison: '中毒！', st_poison3: '劇毒雲！', st_fire: '爆炸！', st_fire3: '隕石！', st_ice: '減速！', st_ice3: '完全冰凍！', st_crystal: '水晶共鳴！部位更易破壞', st_crystal3: '水晶尖刺爆發！',
  g_1: '下級', g_2: '上級', g_3: '最上級', fx: '屬性效果', fx_top: '最上級（11階起）', fx_big: '大招 {p}% 機率', fx_bigp: '大招機率', doom_on: '劇毒！即死倒數開始', doom_kill: '毒素蔓延全身！即死', doom_hud: '即死', r_doom: '以毒即死結束，素材只得到一半', r_procs: '屬性發動',
  fx_thunder: '累積後使怪物麻痺', fx3_thunder: '麻痺 + 天降落雷', fx_poison: '累積後持續造成毒傷', fx3_poison: '劇毒雲 + 即死倒數', fx_fire: '累積後爆炸', fx3_fire: '爆炸 + 天降隕石', fx_ice: '累積後使怪物減速', fx3_ice: '將怪物整個冰凍', fx_crystal: '累積後部位更容易破壞', fx3_crystal: '地面竄出水晶尖刺破壞部位', fx_up: '上級效果更強、累積更快' });
// Hunt challenges (2026-12-13).
Object.assign(D.ko, { goals: '도전 과제', g_win: '토벌', g_break: '{p} 파괴', g_clean: '기절 없이 토벌', g_new: '달성!', medal: '사냥 훈장', medal_get: '{m} 사냥 훈장 획득' });
Object.assign(D.en, { goals: 'Challenges', g_win: 'Slay it', g_break: 'Break the {p}', g_clean: 'Slay without fainting', g_new: 'Done!', medal: 'Hunt medal', medal_get: '{m} hunt medal earned' });
Object.assign(D['zh-TW'], { goals: '挑戰', g_win: '討伐', g_break: '破壞{p}', g_clean: '零昏厥討伐', g_new: '達成！', medal: '狩獵勳章', medal_get: '獲得{m}狩獵勳章' });
// Arena names and per-hunt weather (2026-12-14).
Object.assign(D.ko, { map_forest: '숲 가장자리', map_snow: '설원', map_volcano: '화산', map_crystal: '수정 동굴', map_swamp: '늪지', map_cliff: '바람 고원', map_dune: '모래 언덕', map_shore: '바위 해안', map_abyss: '근원의 심연',
  wx_clear: '맑음', wx_rain: '비', wx_storm: '뇌우', wx_dusk: '노을', wx_night: '밤', wx_snowfall: '함박눈', wx_ash: '화산재', wx_sandstorm: '모래바람', wx_mist: '짙은 안개', wx_surge: '빛의 파동' });
Object.assign(D.en, { map_forest: 'Forest Edge', map_snow: 'Snowfield', map_volcano: 'Volcano', map_crystal: 'Crystal Cave', map_swamp: 'Marsh', map_cliff: 'Windy Plateau', map_dune: 'Dunes', map_shore: 'Rocky Shore', map_abyss: 'Source Abyss',
  wx_clear: 'Clear', wx_rain: 'Rain', wx_storm: 'Thunderstorm', wx_dusk: 'Sunset', wx_night: 'Night', wx_snowfall: 'Heavy snow', wx_ash: 'Ashfall', wx_sandstorm: 'Sandstorm', wx_mist: 'Thick fog', wx_surge: 'Light surge' });
Object.assign(D['zh-TW'], { map_forest: '森林邊緣', map_snow: '雪原', map_volcano: '火山', map_crystal: '水晶洞窟', map_swamp: '沼澤', map_cliff: '疾風高原', map_dune: '沙丘', map_shore: '岩岸', map_abyss: '本源深淵',
  wx_clear: '晴朗', wx_rain: '雨', wx_storm: '雷雨', wx_dusk: '黃昏', wx_night: '夜晚', wx_snowfall: '大雪', wx_ash: '火山灰', wx_sandstorm: '沙塵暴', wx_mist: '濃霧', wx_surge: '光之波動' });
// Scarf dye (2026-12-14).
Object.assign(D.ko, { dye: '스카프 염색', dye_none: '스카프 없음', dye_need: '훈장 {n}개 필요', dye_next: '훈장 {n}개면 {c}', dye_new: '새 스카프 색: {c}', dye_lance: '랜스 헌터는 아직 스카프를 두르지 않아요.',
  dye_crimson: '진홍', dye_navy: '남색', dye_moss: '이끼', dye_sand: '모래', dye_snow: '설백', dye_gold: '금빛', dye_violet: '보라', dye_sky: '하늘', dye_ember: '불씨', dye_aurora: '오로라' });
Object.assign(D.en, { dye: 'Scarf dye', dye_none: 'No scarf', dye_need: 'Needs {n} medals', dye_next: '{c} at {n} medals', dye_new: 'New scarf colour: {c}', dye_lance: 'The lance hunter does not wear a scarf yet.',
  dye_crimson: 'Crimson', dye_navy: 'Navy', dye_moss: 'Moss', dye_sand: 'Sand', dye_snow: 'Snow', dye_gold: 'Gold', dye_violet: 'Violet', dye_sky: 'Sky', dye_ember: 'Ember', dye_aurora: 'Aurora' });
Object.assign(D['zh-TW'], { dye: '圍巾染色', dye_none: '不戴圍巾', dye_need: '需要 {n} 枚勳章', dye_next: '{n} 枚勳章解鎖{c}', dye_new: '新的圍巾顏色：{c}', dye_lance: '騎槍獵人目前還沒有圍巾。',
  dye_crimson: '緋紅', dye_navy: '深藍', dye_moss: '苔綠', dye_sand: '沙色', dye_snow: '雪白', dye_gold: '金色', dye_violet: '紫羅蘭', dye_sky: '天藍', dye_ember: '餘燼', dye_aurora: '極光' });
// Material trade (2026-12-14).
Object.assign(D.ko, { tr_hunt: '무기 제작은 가죽이나 송곳니가 1개만 부족할 때 교환할 수 있어요.', tr_btn: '모자란 재료 교환하고 만들기 ({n} 휘석)', tr_btn_up: '모자란 재료 교환하고 강화 ({n} 휘석)', tr_short: '휘석 {n} 부족', tr_lock: '{m}: 한 번 사냥한 몬스터의 재료만 교환할 수 있어요', tr_ready: '재료 교환하면 지금 가능 ({n} 휘석)' });
Object.assign(D.en, { tr_hunt: 'Weapon trade: only one missing hide or fang can be bought.', tr_btn: 'Trade for the missing materials and forge ({n} Luma)', tr_btn_up: 'Trade for the missing materials and upgrade ({n} Luma)', tr_short: '{n} Luma short', tr_lock: '{m}: only materials of monsters you have hunted can be traded', tr_ready: 'Ready now with a material trade ({n} Luma)' });
Object.assign(D['zh-TW'], { tr_hunt: '鍛造武器時，僅可補買最後缺少的 1 張皮或 1 顆利牙。', tr_btn: '交換缺少的素材並鍛造（{n} 輝石）', tr_btn_up: '交換缺少的素材並強化（{n} 輝石）', tr_short: '輝石不足 {n}', tr_lock: '{m}：只能交換狩獵過的魔物素材', tr_ready: '交換素材後即可強化（{n} 輝石）' });
// Daily bounties (2026-12-15).
Object.assign(D.ko, { bty: '오늘의 의뢰', bty_fast: '{n}분 안에 사냥', bty_topple: '{n}번 넘어뜨리기', bty_weapon: '{w} 들고 사냥', bty_parts: '부위 {n}곳 파괴', bty_done: '완료', bty_paid: '의뢰 완료' });
Object.assign(D.en, { bty: 'Daily bounty', bty_fast: 'Hunt within {n} min', bty_topple: 'Topple it {n} times', bty_weapon: 'Hunt with the {w}', bty_parts: 'Break {n} parts', bty_done: 'Done', bty_paid: 'Bounty done' });
Object.assign(D['zh-TW'], { bty: '今日委託', bty_fast: '{n} 分鐘內狩獵', bty_topple: '擊倒 {n} 次', bty_weapon: '使用{w}狩獵', bty_parts: '破壞 {n} 個部位', bty_done: '完成', bty_paid: '委託完成' });
// Arena pillars (2026-12-15).
Object.assign(D.ko, { wall_slam: '기둥에 돌진! 넘어뜨림', pillar_hint: '돌진을 기둥으로 유도하면 넘어뜨릴 수 있어요' });
Object.assign(D.en, { wall_slam: 'Pillar slam! Toppled', pillar_hint: 'Lure a charge into a pillar to topple it' });
Object.assign(D['zh-TW'], { wall_slam: '撞上石柱！倒地', pillar_hint: '引誘衝撞撞上石柱即可使其倒地' });
const ORDER = ['ko', 'en', 'zh-TW'];
let lang = 'ko';
try {
  const s = localStorage.getItem('beasthunt_lang');
  if (s && D[s]) lang = s; else { const n = (navigator.language || 'ko').toLowerCase(); lang = n.startsWith('ko') ? 'ko' : n.startsWith('zh') ? 'zh-TW' : 'en'; }
} catch (_) { /* default ko */ }
export const t = (k) => (D[lang] && D[lang][k]) || D.en[k] || k;
export const getLang = () => lang;
export function nextLang() { lang = ORDER[(ORDER.indexOf(lang) + 1) % ORDER.length]; try { localStorage.setItem('beasthunt_lang', lang); } catch (_) { /* ignore */ } return lang; }
// A monster may name its own parts (n_<mat> for a material, part_<part>_<mon> for a body part).
export const tx = (k, alt) => { const s = t(k); return s === k ? t(alt) : s; };
// Material audit (2026-12-13): each monster drops parts named for what it actually has.
// Maw, Mutant and Pumpkinhulk got their own prefixes (m/u/h) instead of the beasts' b/f/e.
Object.assign(D.ko, {
  m_m: '모우', m_u: '뮤턴트', m_h: '펌킨헐크',
  n_m_fang: '모우 이빨', n_m_horn: '모우 턱뼈', n_m_blade: '모우 도끼날',
  n_u_fang: '뮤턴트 발톱', n_u_horn: '뮤턴트 얼음뿔', n_u_blade: '뮤턴트 얼음날',
  n_h_hide: '펌킨헐크 호박껍질', n_h_fang: '펌킨헐크 덩굴', n_h_horn: '펌킨헐크 숯뿔', n_h_blade: '펌킨헐크 망치머리',
  n_b_horn: '가시엄니 엄니', n_w_claw: '워록 식칼 파편',
  n_c_hide: '수정낫 갑각', n_c_fang: '수정낫 결정 파편', n_c_horn: '수정낫 왕관', n_c_tail: '수정낫 꼬리곤봉',
  n_v_hide: '독그물 외피', n_v_fang: '독그물 거미실', n_g_hide: '폭풍날개 깃털', n_d_hide: '모래굴뱀 비늘가죽', n_k_hide: '성채게 껍데기', n_l_hide: '근원등불 비늘',
});
Object.assign(D.en, {
  m_m: 'Maw', m_u: 'Mutant', m_h: 'Pumpkinhulk',
  n_m_fang: 'Maw Tooth', n_m_horn: 'Maw Jawbone', n_m_blade: 'Maw Axe Blade',
  n_u_fang: 'Mutant Claw', n_u_horn: 'Mutant Ice Horn', n_u_blade: 'Mutant Ice Blade',
  n_h_hide: 'Pumpkinhulk Rind', n_h_fang: 'Pumpkinhulk Vine', n_h_horn: 'Pumpkinhulk Char Horn', n_h_blade: 'Pumpkinhulk Maul Head',
  n_b_horn: 'Bramble Tusk', n_w_claw: 'Warrok Cleaver Shard',
  n_c_hide: 'Reaper Carapace', n_c_fang: 'Reaper Crystal Shard', n_c_horn: 'Reaper Crown', n_c_tail: 'Reaper Tail Club',
  n_v_hide: 'Weaver Carapace', n_v_fang: 'Weaver Silk', n_g_hide: 'Gale Down', n_d_hide: 'Wyrm Scale Hide', n_k_hide: 'Crab Shell', n_l_hide: 'Lantern Scale',
});
Object.assign(D['zh-TW'], {
  m_m: '巨口魔', m_u: '變異魔', m_h: '南瓜巨魔',
  n_m_fang: '巨口魔利齒', n_m_horn: '巨口魔顎骨', n_m_blade: '巨口魔斧刃',
  n_u_fang: '變異魔利爪', n_u_horn: '變異魔冰角', n_u_blade: '變異魔冰刃',
  n_h_hide: '南瓜巨魔瓜皮', n_h_fang: '南瓜巨魔藤蔓', n_h_horn: '南瓜巨魔焦角', n_h_blade: '南瓜巨魔錘頭',
  n_b_horn: '棘牙獠牙', n_w_claw: '岩魔砍刀碎片',
  n_c_hide: '晶鐮甲殼', n_c_fang: '晶鐮晶片', n_c_horn: '晶鐮王冠', n_c_tail: '晶鐮尾錘',
  n_v_hide: '毒網蛛外殼', n_v_fang: '毒網蛛蛛絲', n_g_hide: '暴風翼絨羽', n_d_hide: '沙穴蛇鱗皮', n_k_hide: '堡壘蟹甲殼', n_l_hide: '源光燈鱗片',
});
// Chapter 5 (2026-12-13), the echo: the light scattered from the abyss woke an apex in each old region.
Object.assign(D.ko, { ch5: '5장 · 메아리', t_toad: '수렁', look_11: '빛 구슬 두 개',
  mon_toad: '수렁두꺼비', m_a: '수렁두꺼비',
  qs_q18: '근원등불이 쓰러지자 심연의 빛이 흩어져 옛 땅으로 스며들었다. 첫 메아리는 독그물의 늪에서 들려왔다. 늪 밑에서 잠자던 거대한 두꺼비가 깨어난 것이다. 멀리 떨어져 있어도 혀가 닿고, 맞으면 입 앞까지 끌려간다. 땅에 그려지는 혀의 줄을 옆으로 피하자.',
  a_bite_toad: '아가리 물기', a_stomp_hands: '양손 내려찍기', a_sweep_kick: '뒷발 차기', a_tongue: '혀 채찍', a_flop: '배치기', a_bubbles: '독 거품',
  n_a_hide: '수렁두꺼비 혹가죽', n_a_fang: '수렁두꺼비 점액', n_a_horn: '수렁두꺼비 눈썹뿔', n_a_blade: '수렁두꺼비 독발톱', n_a_tail: '수렁두꺼비 독샘',
  part_head_toad: '눈썹뿔', part_arms_toad: '독발톱', part_tail_toad: '독샘', brk_head_toad: '눈썹뿔 파괴', brk_arms_toad: '독발톱 파괴', brk_tail_toad: '독샘 파괴' });
Object.assign(D.en, { ch5: 'Ch.5 · The Echo', t_toad: 'Mire', look_11: 'Twin wisps',
  mon_toad: 'Mire Toad', m_a: 'Mire Toad',
  qs_q18: 'With the Source Lantern fallen, its light scattered and seeped back into the old lands. The first echo comes from the Weaver\'s swamp, where a giant toad has woken beneath the bog. Its tongue reaches hunters far away and drags them to its mouth. Step sideways off the line it draws on the ground.',
  a_bite_toad: 'Gulp', a_stomp_hands: 'Two-hand slam', a_sweep_kick: 'Hind-leg kick', a_tongue: 'Tongue lash', a_flop: 'Belly flop', a_bubbles: 'Venom bubbles',
  n_a_hide: 'Toad Warty Hide', n_a_fang: 'Toad Slime', n_a_horn: 'Toad Brow Horn', n_a_blade: 'Toad Venom Claw', n_a_tail: 'Toad Venom Gland',
  part_head_toad: 'Brow horns', part_arms_toad: 'Venom claws', part_tail_toad: 'Venom glands', brk_head_toad: 'Brow Horns Broken', brk_arms_toad: 'Venom Claws Broken', brk_tail_toad: 'Venom Glands Broken' });
Object.assign(D['zh-TW'], { ch5: '第五章 · 回響', t_toad: '泥沼', look_11: '雙光靈',
  mon_toad: '泥沼蟾蜍', m_a: '泥沼蟾蜍',
  qs_q18: '源光燈倒下後，深淵之光四散，滲回了舊日的土地。第一聲回響來自毒網蛛的沼澤，一隻沉睡在泥沼下的巨大蟾蜍醒了過來。牠的舌頭能打到遠處的獵人，被打中就會被拖到嘴前。看到地上畫出的舌頭軌跡，就往旁邊閃開。',
  a_bite_toad: '吞咬', a_stomp_hands: '雙掌重拍', a_sweep_kick: '後腿踢掃', a_tongue: '長舌鞭', a_flop: '肚皮重壓', a_bubbles: '毒泡',
  n_a_hide: '泥沼蟾蜍疣皮', n_a_fang: '泥沼蟾蜍黏液', n_a_horn: '泥沼蟾蜍眉角', n_a_blade: '泥沼蟾蜍毒爪', n_a_tail: '泥沼蟾蜍毒腺',
  part_head_toad: '眉角', part_arms_toad: '毒爪', part_tail_toad: '毒腺', brk_head_toad: '眉角破壞', brk_arms_toad: '毒爪破壞', brk_tail_toad: '毒腺破壞' });
// Chapter 5: Storm Pangolin (q19).
Object.assign(D.ko, { t_pango: '번개비늘', look_12: '등 뒤 수정 지느러미',
  mon_pangolin: '번개비늘', m_p: '번개비늘',
  qs_q19: '폭풍날개가 떠난 절벽 둥지에 폭풍만 남았다. 그 폭풍이 바위 밑에서 잠자던 거대한 천산갑의 비늘에 깃들었다. 공처럼 몸을 말아 굴러오다 절벽 끝에 튕겨 방향을 바꾸고, 멀리 떨어진 사냥꾼일수록 낙뢰를 더 많이 맞힌다. 사냥꾼끼리 붙어 있으면 번개가 한 사람에게서 다음 사람으로 옮겨 간다.',
  a_bite_rake: '발톱 긁기', a_stomp_plates: '비늘 내려찍기', a_roll: '구르기 돌진', a_bolts: '낙뢰', a_chain: '연쇄 번개',
  n_p_hide: '번개비늘 가죽', n_p_fang: '번개비늘 비늘조각', n_p_horn: '번개비늘 볏', n_p_blade: '번개비늘 굴착발톱', n_p_tail: '번개비늘 꼬리가시',
  part_head_pangolin: '볏', part_arms_pangolin: '굴착발톱', part_tail_pangolin: '꼬리가시', brk_head_pangolin: '낙뢰 봉쇄', brk_arms_pangolin: '구르기 1회로 제한', brk_tail_pangolin: '연쇄 번개 봉쇄' });
Object.assign(D.en, { t_pango: 'Stormscale', look_12: 'Crystal back fins',
  mon_pangolin: 'Storm Pangolin', m_p: 'Storm Pangolin',
  qs_q19: 'The Gale Wing\'s roost on the cliffs is empty, but its storm stayed behind and soaked into the scales of a giant pangolin that slept under the ledges. It curls into a ball and rolls at you, bouncing off the cliff edge to change course, and calls down more lightning the farther away a hunter stands. Hunters who bunch up let its lightning jump from one to the next.',
  a_bite_rake: 'Claw rake', a_stomp_plates: 'Plate slam', a_roll: 'Ricochet roll', a_bolts: 'Lightning strikes', a_chain: 'Chain lightning',
  n_p_hide: 'Pangolin Hide', n_p_fang: 'Pangolin Scale Shard', n_p_horn: 'Pangolin Crest', n_p_blade: 'Pangolin Digging Claw', n_p_tail: 'Pangolin Tail Spine',
  part_head_pangolin: 'Crest', part_arms_pangolin: 'Digging claws', part_tail_pangolin: 'Tail spines', brk_head_pangolin: 'Bolt storm disabled', brk_arms_pangolin: 'Single roll only', brk_tail_pangolin: 'Chain lightning disabled' });
Object.assign(D['zh-TW'], { t_pango: '雷鱗', look_12: '背後水晶鰭',
  mon_pangolin: '雷鱗穿山甲', m_p: '雷鱗穿山甲',
  qs_q19: '疾風翼離開後，懸崖上的巢只剩下風暴。那場風暴附進了睡在岩棚下的巨大穿山甲的鱗片。牠會蜷成球滾過來，撞到懸崖邊就彈開換方向；獵人站得越遠，落下的雷就越多。獵人擠在一起時，閃電會從一個人跳到下一個人身上。',
  a_bite_rake: '爪擊刮', a_stomp_plates: '鱗甲重壓', a_roll: '彈跳滾撞', a_bolts: '落雷', a_chain: '連鎖閃電',
  n_p_hide: '雷鱗穿山甲皮', n_p_fang: '雷鱗穿山甲鱗片', n_p_horn: '雷鱗穿山甲冠', n_p_blade: '雷鱗穿山甲掘爪', n_p_tail: '雷鱗穿山甲尾刺',
  part_head_pangolin: '頭冠', part_arms_pangolin: '掘爪', part_tail_pangolin: '尾刺', brk_head_pangolin: '封鎖落雷', brk_arms_pangolin: '翻滾限一次', brk_tail_pangolin: '封鎖連鎖閃電' });
// Chapter 5: Frost Tusk (q20).
Object.assign(D.ko, { t_tusk: '서리상아', look_13: '뿔 달린 머리띠',
  mon_mammoth: '서리상아', m_z: '서리상아',
  qs_q20: '서리갈기가 다스리던 설원에 새 주인이 나타났다. 털가죽에 얼음이 엉겨 붙은 거대한 매머드다. 엄니 끝마저 얼어붙었다. 코로 사냥꾼을 붙잡아 옆으로 내던지고, 앞발을 세 번 내리찍을 때마다 얼음가시 줄기가 사냥꾼 쪽으로 솟구쳐 온다. 눈보라를 일으키면 주변 사냥꾼을 모두 끌어당긴 뒤 한꺼번에 터뜨린다. 두 귀 아래 빈 원으로 파고들면 눈보라를 피할 수 있다.',
  a_bite_gore: '엄니 들이받기', a_stomp_rear: '앞발 내리찍기', a_sweep_tusk: '엄니 휘두르기', a_trunk: '코로 내던지기', a_stampede: '얼음가시 짓밟기', a_blizzard: '끌어당기는 눈보라',
  n_z_hide: '서리상아 털가죽', n_z_fang: '서리상아 어금니', n_z_horn: '서리상아 언 엄니끝', n_z_blade: '서리상아 얼음정강이', n_z_tail: '서리상아 고드름꼬리',
  part_head_mammoth: '엄니', part_arms_mammoth: '얼음정강이', part_tail_mammoth: '고드름꼬리', brk_head_mammoth: '엄니 파괴 · 휘두르기 봉쇄', brk_arms_mammoth: '정강이 파괴 · 짓밟기 1회', brk_tail_mammoth: '꼬리 절단 · 눈보라 봉쇄' });
Object.assign(D.en, { t_tusk: 'Frost Tusk', look_13: 'Horned circlet',
  mon_mammoth: 'Frost Tusk', m_z: 'Frost Tusk',
  qs_q20: 'The Frost Mane\'s old snowfield has a new master: a giant mammoth with ice crusted in its shaggy coat and frozen points on its tusks. Its trunk grabs a hunter and throws them aside, and each of its three rearing stomps sends a line of ice spikes racing at you. When it raises a blizzard it drags every hunter nearby toward it before the storm bursts, but the two clear circles under its ears are safe.',
  a_bite_gore: 'Tusk gore', a_stomp_rear: 'Rearing stomp', a_sweep_tusk: 'Tusk sweep', a_trunk: 'Trunk throw', a_stampede: 'Ice spike stomps', a_blizzard: 'Pulling blizzard',
  n_z_hide: 'Mammoth Fur', n_z_fang: 'Mammoth Molar', n_z_horn: 'Frozen Tusk Tip', n_z_blade: 'Mammoth Ice Greave', n_z_tail: 'Mammoth Icicle Tail',
  part_head_mammoth: 'Tusks', part_arms_mammoth: 'Ice greaves', part_tail_mammoth: 'Icicle tail', brk_head_mammoth: 'Tusks broken · No sweep', brk_arms_mammoth: 'Greaves broken · One stomp', brk_tail_mammoth: 'Tail broken · No blizzard' });
Object.assign(D['zh-TW'], { t_tusk: '霜牙', look_13: '帶角頭環',
  mon_mammoth: '霜牙猛獁', m_z: '霜牙猛獁',
  qs_q20: '霜鬃曾經統治的雪原來了新主人：一頭毛皮結滿冰霜、連象牙尖都凍住的巨大猛獁。牠會用鼻子抓起獵人甩到一旁，每次抬起前腳重踏三下，冰刺就會沿著地面朝獵人竄來。牠掀起暴風雪時會把附近的獵人全部拉過去，然後一口氣爆開，躲進兩耳下方的空圈就能避開風暴。',
  a_bite_gore: '象牙頂撞', a_stomp_rear: '抬腳重踏', a_sweep_tusk: '象牙橫掃', a_trunk: '鼻子甩擲', a_stampede: '冰刺踐踏', a_blizzard: '牽引暴風雪',
  n_z_hide: '霜牙毛皮', n_z_fang: '霜牙臼齒', n_z_horn: '霜牙凍牙尖', n_z_blade: '霜牙冰脛甲', n_z_tail: '霜牙冰柱尾',
  part_head_mammoth: '象牙', part_arms_mammoth: '冰脛甲', part_tail_mammoth: '冰柱尾', brk_head_mammoth: '象牙破壞 · 封鎖橫掃', brk_arms_mammoth: '冰脛甲破壞 · 踐踏一次', brk_tail_mammoth: '冰柱尾破壞 · 封鎖暴風雪' });
// Chapter 5: Magma Hydra (q21).
Object.assign(D.ko, { t_hydra: '삼두 용암뱀', look_14: '등 뒤 불꽃 고리',
  mon_hydra: '삼두 용암뱀', m_x: '삼두 용암뱀',
  qs_q21: '세 머리가 불을 뿜으면 불길 사이로 함께 돌거나 목 아래 빈 원으로 파고들어라. 긴 불길은 한 줄씩 옆으로 피하고 마지막에 늘어진 목을 노려라. 분노하면 처음 용암 기둥 사이에도 불이 솟는다.',
  a_bite_heads: '머리 물기', a_stomp_rear2: '일어서 내리찍기', a_sweep_lash: '꼬리 후려치기', a_fan: '회전 화염', a_lunge: '연속 불길', a_geyser: '용암 기둥 고리',
  n_x_hide: '용암뱀 현무암비늘', n_x_fang: '용암뱀 독니', n_x_horn: '용암뱀 흑요석뿔', n_x_blade: '용암뱀 흑요석발톱', n_x_tail: '용암뱀 불꼬리가시',
  part_head_hydra: '흑요석뿔', part_arms_hydra: '흑요석발톱', part_tail_hydra: '불꼬리가시', brk_head_hydra: '흑요석뿔 파괴 · 중앙 불길 봉쇄', brk_arms_hydra: '발톱 파괴 · 용암 기둥 봉쇄', brk_tail_hydra: '꼬리 절단 · 후려치기 봉쇄' });
Object.assign(D.en, { t_hydra: 'Magma Hydra', look_14: 'Flame halo',
  mon_hydra: 'Magma Hydra', m_x: 'Magma Hydra',
  qs_q21: 'Turn with the gaps in its breath or slip beneath the necks. Sidestep each long shot, then punish the last low head. In a rage the tail vents lava between the first pillars.',
  a_bite_heads: 'Fang strike', a_stomp_rear2: 'Rearing slam', a_sweep_lash: 'Tail lash', a_fan: 'Wheeling breath', a_lunge: 'Lava volley', a_geyser: 'Geyser rings',
  n_x_hide: 'Hydra Basalt Scale', n_x_fang: 'Hydra Fang', n_x_horn: 'Hydra Obsidian Horn', n_x_blade: 'Hydra Obsidian Claw', n_x_tail: 'Hydra Burning Tail Spike',
  part_head_hydra: 'Obsidian horns', part_arms_hydra: 'Obsidian claws', part_tail_hydra: 'Tail spikes', brk_head_hydra: 'Horns broken · No middle jet', brk_arms_hydra: 'Claws broken · No geysers', brk_tail_hydra: 'Tail severed · No lash' });
Object.assign(D['zh-TW'], { t_hydra: '熔岩三頭', look_14: '背後火焰光環',
  mon_hydra: '熔岩三頭蛇', m_x: '熔岩三頭蛇',
  qs_q21: '跟著火焰間的空隙轉動，或鑽進脖子下的空圈。逐一側閃長火線，反擊最後垂下的頭。狂怒時，尾巴會讓第一圈熔岩柱之間也噴出火焰。',
  a_bite_heads: '咬擊', a_stomp_rear2: '立起重壓', a_sweep_lash: '甩尾', a_fan: '旋轉噴火', a_lunge: '連續噴火', a_geyser: '熔岩柱環',
  n_x_hide: '三頭蛇玄武岩鱗', n_x_fang: '三頭蛇毒牙', n_x_horn: '三頭蛇黑曜石角', n_x_blade: '三頭蛇黑曜石爪', n_x_tail: '三頭蛇燃尾刺',
  part_head_hydra: '黑曜石角', part_arms_hydra: '黑曜石爪', part_tail_hydra: '燃尾刺', brk_head_hydra: '黑曜石角破壞 · 封鎖中央火焰', brk_arms_hydra: '黑曜石爪破壞 · 封鎖熔岩柱', brk_tail_hydra: '燃尾刺破壞 · 封鎖甩尾' });
// Prism Colossus (q22, 2026-12-13).
Object.assign(D.ko, { t_golem: '수정 거상', look_15: '세 번째 등불과 가슴 수정',
  mon_golem: '수정 거상', m_o: '수정 거상',
  qs_q22: '수정 감옥이 솟기 전에 화살표를 따라 빠져나가라. 주먹은 금빛 곡선을 따라 돌아온다. 왕관 조각이 퍼지면 발밑으로 파고들어라. 분노하면 조각이 거꾸로 돈다.',
  a_bite_backhand: '손등 후려치기', a_stomp_fists: '두 주먹 내리찍기', a_sweep_arms: '두 팔 회전', a_cage: '수정 감옥', a_fist: '주먹 발사', a_orbit: '수정 공전',
  n_o_hide: '거상 수정암', n_o_fang: '거상 심장조각', n_o_horn: '거상 왕관수정', n_o_blade: '거상 수정주먹', n_o_tail: '거상 등수정',
  part_head_golem: '왕관 수정', part_arms_golem: '수정 주먹', part_tail_golem: '등 수정', brk_head_golem: '왕관 파괴 · 공전 봉쇄', brk_arms_golem: '주먹 파괴 · 발사 봉쇄', brk_tail_golem: '등 수정 파괴 · 감옥 봉쇄' });
Object.assign(D.en, { t_golem: 'Prism Colossus', look_15: 'Third wisp and heart crystal',
  mon_golem: 'Prism Colossus', m_o: 'Prism Colossus',
  qs_q22: 'Follow the arrow out before the cage rises. Fists return along the gold curves. Slip under the crown shards as they spread. In a rage they reverse on the way in.',
  a_bite_backhand: 'Backhand', a_stomp_fists: 'Double fist slam', a_sweep_arms: 'Spinning arms', a_cage: 'Crystal cage', a_fist: 'Rocket fist', a_orbit: 'Shard orbit',
  n_o_hide: 'Colossus Crystal Rock', n_o_fang: 'Colossus Heart Shard', n_o_horn: 'Colossus Crown Crystal', n_o_blade: 'Colossus Crystal Fist', n_o_tail: 'Colossus Back Crystal',
  part_head_golem: 'Crown crystals', part_arms_golem: 'Crystal fists', part_tail_golem: 'Back crystals', brk_head_golem: 'Crown broken · No orbit', brk_arms_golem: 'Fists broken · No launch', brk_tail_golem: 'Back broken · No cage' });
Object.assign(D['zh-TW'], { t_golem: '水晶巨像', look_15: '第三盞燈與胸前心晶',
  mon_golem: '水晶巨像', m_o: '水晶巨像',
  qs_q22: '沿箭頭在晶柱升起前脫逃。飛拳沿金色弧線飛回。冠晶散開時貼近巨像腳邊，狂怒時碎片會反向轉回。',
  a_bite_backhand: '反手揮擊', a_stomp_fists: '雙拳重擊', a_sweep_arms: '雙臂旋轉', a_cage: '水晶牢籠', a_fist: '火箭拳', a_orbit: '水晶環繞',
  n_o_hide: '巨像水晶岩', n_o_fang: '巨像心晶碎片', n_o_horn: '巨像冠晶', n_o_blade: '巨像水晶拳', n_o_tail: '巨像背晶',
  part_head_golem: '冠晶', part_arms_golem: '水晶拳', part_tail_golem: '背晶', brk_head_golem: '冠晶破壞 · 封鎖環繞', brk_arms_golem: '水晶拳破壞 · 封鎖飛拳', brk_tail_golem: '背晶破壞 · 封鎖牢籠' });
// Mossback Stag (q23) and hunt trophies (2026-12-16)
Object.assign(D.ko, { mon_stag: '이끼뿔 사슴', m_j: '이끼뿔 사슴',
  qs_q23: '가시엄니가 날뛰던 숲의 수호자다. 가시뿌리는 옆으로 피하자. 분노하면 양옆에 꽃이 터지니 뿌리가 지나가면 그 길로 돌아오자. 앞발을 높이 들면 꽃고리 안으로 파고들자. 뿔을 꺾으면 양옆에 꽃이 피지 않고 고리 정면도 열린다.',
  a_bite_antler: '뿔 들이받기', a_stomp_hooves: '앞발 내리찍기', a_sweep_antler: '뿔 휘두르기', a_roots: '발굽 가시뿌리', a_bloom: '이끼꽃 고리',
  n_j_hide: '이끼뿔 털가죽', n_j_fang: '이끼뿔 송곳니', n_j_horn: '이끼뿔 뿔가지', n_j_blade: '이끼뿔 나무껍질 정강이', n_j_tail: '이끼뿔 흰 꼬리털',
  part_head_stag: '뿔', part_arms_stag: '나무껍질 정강이', part_tail_stag: '꼬리털', brk_head_stag: '뿔 파괴', brk_arms_stag: '나무껍질 정강이 파괴', brk_tail_stag: '꼬리털 파괴',
  tro: '사냥 트로피', tro_none: '없음', tro_make: '만들기', tro_wear: '쓰기', tro_off: '벗기', tro_lock: '{m}을(를) 잡으면 열려요', tro_hint: '이긴 몬스터의 소재로 한 번 만들면 언제든 바꿔 쓸 수 있어요. 협동 동료에게도 보여요.', tro_lance: '랜스 사냥꾼은 트로피를 쓰지 않아요.',
  tro_tusks: '가시엄니 엄니 머리띠', tro_antlers: '이끼뿔 관', tro_plume: '폭풍깃 장식', tro_crown: '수정낫 왕관' });
Object.assign(D.en, { mon_stag: 'Mossback Stag', m_j: 'Mossback Stag',
  qs_q23: 'The old guardian of the bramble wood stamps a line of roots. Step aside, then slip back onto the trail before flowers burst on both sides in a rage. When it rears, get inside the ring. Break its antlers to stop the flanking flowers and open the front of the ring.',
  a_bite_antler: 'Antler butt', a_stomp_hooves: 'Hoof slam', a_sweep_antler: 'Antler sweep', a_roots: 'Thorn trail', a_bloom: 'Moss flower ring',
  n_j_hide: 'Mossback Hide', n_j_fang: 'Mossback Tooth', n_j_horn: 'Mossback Tine', n_j_blade: 'Mossback Bark Greave', n_j_tail: 'Mossback Tail Tuft',
  part_head_stag: 'Antlers', part_arms_stag: 'Bark greaves', part_tail_stag: 'Tail tuft', brk_head_stag: 'Antlers Broken', brk_arms_stag: 'Bark Greaves Broken', brk_tail_stag: 'Tail Tuft Broken',
  tro: 'Hunt trophy', tro_none: 'None', tro_make: 'Make', tro_wear: 'Wear', tro_off: 'Take off', tro_lock: 'Opens after you beat the {m}', tro_hint: 'Make one once from a beaten monster\'s parts, then swap any time. Co-op partners see it too.', tro_lance: 'The lance hunter does not wear trophies.',
  tro_tusks: 'Bramble tusk band', tro_antlers: 'Mossback antlers', tro_plume: 'Storm plume', tro_crown: 'Reaper crown' });
Object.assign(D['zh-TW'], { mon_stag: '苔角鹿', m_j: '苔角鹿',
  qs_q23: '荊棘林的守護者踏出一道刺根。往側面閃，暴怒時兩側會開花，等刺根通過就回到原路。牠高抬前蹄時，貼近牠躲開花環。折斷鹿角就能阻止兩側開花，花環正面也會露出缺口。',
  a_bite_antler: '鹿角頂撞', a_stomp_hooves: '前蹄重踏', a_sweep_antler: '鹿角橫掃', a_roots: '刺根小徑', a_bloom: '苔花環',
  n_j_hide: '苔角鹿毛皮', n_j_fang: '苔角鹿牙', n_j_horn: '苔角鹿角枝', n_j_blade: '苔角鹿樹皮脛甲', n_j_tail: '苔角鹿白尾毛',
  part_head_stag: '鹿角', part_arms_stag: '樹皮脛甲', part_tail_stag: '尾毛', brk_head_stag: '鹿角破壞', brk_arms_stag: '樹皮脛甲破壞', brk_tail_stag: '尾毛破壞',
  tro: '狩獵戰利品', tro_none: '無', tro_make: '製作', tro_wear: '戴上', tro_off: '取下', tro_lock: '擊敗{m}後開放', tro_hint: '用擊敗魔物的素材製作一次後即可隨時更換，協力隊友也看得到。', tro_lance: '長槍獵人不戴戰利品。',
  tro_tusks: '荊牙獠牙頭帶', tro_antlers: '苔角之冠', tro_plume: '風暴羽飾', tro_crown: '晶鐮魔王冠' });
// Arena gathering spots (2026-12-16): toasts when a hunter picks one
Object.assign(D.ko, { gat_herb: '약초를 캤어요! 체력 회복', gat_dew: '이슬꽃을 땄어요! 스태미나 가득, 30초 동안 빨리 차요', gat_ore: '단단 광석을 캤어요! 30초 동안 받는 피해 -20%', gat_hint: '빛나는 채집 포인트에 잠깐 서 있으면 캐요' });
Object.assign(D.en, { gat_herb: 'Herb picked! HP restored', gat_dew: 'Dew flower picked! Full stamina, faster refill for 30s', gat_ore: 'Hard ore mined! 20% less damage for 30s', gat_hint: 'Stand on a glowing spot for a moment to gather it' });
Object.assign(D['zh-TW'], { gat_herb: '採到藥草！恢復體力', gat_dew: '採到露珠花！耐力全滿，30秒內回復加快', gat_ore: '挖到堅硬礦石！30秒內受到傷害 -20%', gat_hint: '在發光的採集點站一下就能採集' });
// Material sources (2026-12-17)
Object.assign(D.ko, { src_title: '{m} 얻는 곳', src_sure: '사냥하면 얻어요', src_locked: '아직 잠겨 있어요', src_none: '지금은 얻을 수 있는 사냥이 없어요' }); Object.assign(D.en, { src_title: 'Where to get {m}', src_sure: 'Drops on a hunt', src_locked: 'Still locked', src_none: 'No hunt drops it yet' }); Object.assign(D['zh-TW'], { src_title: '{m} 取得處', src_sure: '狩獵即可取得', src_locked: '尚未解鎖', src_none: '目前沒有狩獵會掉落' });
// Recoverable health (2026-12-17)
Object.assign(D.ko, { red_hint: '붉은 체력은 잠시 맞지 않으면 다시 차올라요' }); Object.assign(D.en, { red_hint: 'Red health flows back if you avoid blows for a moment' }); Object.assign(D['zh-TW'], { red_hint: '紅色體力只要一陣子不挨打就會回來' });
// Crystal Reaper signature pattern (2026-12-17)
Object.assign(D.ko, { a_reap: '수정 낫길' });
Object.assign(D.en, { a_reap: 'Crystal reap' });
Object.assign(D['zh-TW'], { a_reap: '水晶鐮道' });
Object.assign(D.ko, { a_thorn: '가시 돌진' });
Object.assign(D.en, { a_thorn: 'Thorn charge' });
Object.assign(D['zh-TW'], { a_thorn: '荊棘衝撞' });
// Arena vents (2026-12-16): a vent wakes under the monster, then bursts
Object.assign(D.ko, { vent_wake: '분출구가 끓어올라요! 몬스터를 올려 두고 비켜서요', vent_hit: '분출에 휘청인다!' });
Object.assign(D.en, { vent_wake: 'A vent is boiling! Keep the monster on it and step clear', vent_hit: 'The vent blast staggers it!' });
Object.assign(D['zh-TW'], { vent_wake: '噴發口沸騰了！讓魔物留在上面，自己退開', vent_hit: '噴發讓牠踉蹌了！' });
// Hunt charms (2026-12-16): one charm slot in the bag tab
Object.assign(D.ko, { chm: '사냥 부적', chm_none: '없음', chm_make: '만들기', chm_wear: '착용', chm_off: '빼기', chm_lock: '{m}을(를) 잡으면 열려요',
  chm_hint: '부적은 하나만 지닐 수 있어요. 이긴 몬스터의 소재로 한 번 만들면 언제든 바꿔 낄 수 있고, 협동 사냥에서도 효과가 나요.',
  chm_tusk: '엄니 부적', chm_web: '독그물 부적', chm_antler: '이끼뿔 부적', chm_mane: '서리갈기 부적', chm_plume: '폭풍깃 부적', chm_ember: '잿불뿔 부적', chm_scythe: '수정낫 부적',
  chd_tusk: '내 공격의 부위 파괴 누적 +20%', chd_web: '독 공격 피해 절반 (독 웅덩이·꽃 고리·가시 뿌리 등)', chd_antler: '발 묶임 시간 절반, 쓰러져도 빨리 일어남',
  chd_mane: '구르기·강공격·달리기 스태미나 소모 -20%', chd_plume: '구르기 무적 시간 +0.08초 (완벽 회피가 쉬워짐)', chd_ember: '회복약 회복량 +40%', chd_scythe: '최대 체력 +30' });
Object.assign(D.en, { chm: 'Hunt charm', chm_none: 'None', chm_make: 'Make', chm_wear: 'Wear', chm_off: 'Remove', chm_lock: 'Opens after you beat the {m}',
  chm_hint: 'You carry one charm at a time. Make each once from a beaten monster\'s parts, then swap any time. It works in co-op hunts too.',
  chm_tusk: 'Tusk charm', chm_web: 'Web charm', chm_antler: 'Mossback charm', chm_mane: 'Frost mane charm', chm_plume: 'Storm plume charm', chm_ember: 'Ember horn charm', chm_scythe: 'Reaper charm',
  chd_tusk: 'Part-break buildup from your blows +20%', chd_web: 'Half damage from poison attacks (pools, flower rings, thorn roots)', chd_antler: 'Root binding lasts half as long; get up faster when knocked down',
  chd_mane: 'Rolls, heavy attacks and sprinting use 20% less stamina', chd_plume: 'Roll invulnerability +0.08 s (easier perfect dodges)', chd_ember: 'Potions heal 40% more', chd_scythe: 'Max HP +30' });
Object.assign(D['zh-TW'], { chm: '狩獵護符', chm_none: '無', chm_make: '製作', chm_wear: '配戴', chm_off: '取下', chm_lock: '擊敗{m}後開放',
  chm_hint: '一次只能配戴一個護符。用擊敗魔物的素材製作一次後即可隨時更換，協力狩獵也有效。',
  chm_tusk: '獠牙護符', chm_web: '毒網護符', chm_antler: '苔角護符', chm_mane: '霜鬃護符', chm_plume: '風暴羽護符', chm_ember: '燼角護符', chm_scythe: '晶鐮護符',
  chd_tusk: '自己攻擊的部位破壞累積 +20%', chd_web: '毒性攻擊傷害減半（毒池、花環、刺根等）', chd_antler: '束縛時間減半，倒地後更快起身',
  chd_mane: '翻滾、重擊與衝刺的耐力消耗 -20%', chd_plume: '翻滾無敵時間 +0.08 秒（更容易完美迴避）', chd_ember: '回復藥回復量 +40%', chd_scythe: '最大體力 +30' });
// Hub tabs and bag (2026-12-15)
Object.assign(D.ko, { tab_pet: '펫', tab_bag: '가방', bag_other: '기타', bag_empty: '아직 모은 소재가 없어요. 사냥에서 이기면 소재를 얻어요.', bag_note: '소재는 대장간에서 무기·방어구를 만들고 강화하는 데 써요.', pr_tab: '탭 전환' });
Object.assign(D.en, { tab_pet: 'Pets', tab_bag: 'Bag', bag_other: 'Other', bag_empty: 'No materials yet. Win a hunt to collect some.', bag_note: 'Materials are spent at the forge to craft and upgrade gear.', pr_tab: 'Tabs' });
Object.assign(D['zh-TW'], { tab_pet: '寵物', tab_bag: '背包', bag_other: '其他', bag_empty: '還沒有素材。贏得狩獵即可獲得。', bag_note: '素材在鍛造中用來打造與強化裝備。', pr_tab: '切換分頁' });
// Forge redesign (2026-12-25): crystals standing in, reached ranks, element resistance, spare parts.
Object.assign(D.ko, { f_again: '이미 도달한 단계라 결정과 휘석 절반만 들어요.', f_jump: '{a}단계부터 {b}단계까지 한 번에 만들어요. 한 단계씩 만들면 강화를 이어받을 수 있어요.',
  core_swap: '모자란 결정 {n}개는 다른 결정으로 채워요: {m}', core_hint: '모자란 결정은 같은 등급의 다른 속성 결정 2개로 대신할 수 있어요.',
  plus_cap_a: '이 단계 방어구는 +{n}까지예요. {r}단계부터 +{m}까지 열려요.',
  res_title: '속성 저항', res_note: '저항을 올리면 그 속성 몬스터에게 받는 피해가 줄어요. 방어구를 바꿔도 그대로 남아요.', res_line: '{e} 몬스터에게 받는 피해', res_up: '{e} 저항 올리기', res_cap: '지금 방어구로는 {n}단계까지예요. 방어구 {r}단계부터 더 올릴 수 있어요.',
  qi_atk_el: '공격 속성', qi_res: '내 저항 −{p}%', slv_btn: '남는 소재 {n}개를 결정 {m}개로 바꾸기', slv_note: '앞으로 만들 무기, 방어구, 부적, 장식에 쓸 소재는 남겨 둬요.' });
Object.assign(D.en, { f_again: 'A rank you have reached: crystals and half the Luma only.', f_jump: 'Forges ranks {a} to {b} in one go. Forge one rank at a time to carry the plus over.',
  core_swap: 'Other crystals fill in for {n} missing: {m}', core_hint: 'Two crystals of another element at the same grade can stand in for one.',
  plus_cap_a: 'Armor of this tier goes up to +{n}. From tier {r}, up to +{m}.',
  res_title: 'Element resistance', res_note: 'Each level cuts the damage you take from monsters of that element. It stays when you upgrade the armor.', res_line: 'Damage from {e} monsters', res_up: 'Raise {e} resistance', res_cap: 'This armor allows level {n}. The next level opens at armor tier {r}.',
  qi_atk_el: 'Attack element', qi_res: 'your resistance −{p}%', slv_btn: 'Turn {n} spare parts into {m} crystals', slv_note: 'Parts your next weapons, armor, charms and trophies need are kept.' });
Object.assign(D['zh-TW'], { f_again: '已到達過的階級，只需結晶與一半輝石。', f_jump: '一次打造 {a} 至 {b} 階。逐階打造可繼承強化。',
  core_swap: '以其他結晶補足缺少的 {n} 個：{m}', core_hint: '缺少的結晶可用 2 個同級的其他屬性結晶代替。',
  plus_cap_a: '此階防具最多 +{n}。{r} 階起可達 +{m}。',
  res_title: '屬性抗性', res_note: '提升抗性可減少該屬性魔物造成的傷害，升級防具後仍會保留。', res_line: '{e}屬性魔物造成的傷害', res_up: '提升{e}抗性', res_cap: '目前防具最多 {n} 級，防具 {r} 階起可再提升。',
  qi_atk_el: '攻擊屬性', qi_res: '我的抗性 −{p}%', slv_btn: '將 {n} 個多餘素材換成 {m} 個結晶', slv_note: '會保留之後打造武器、防具、護符與裝飾所需的素材。' });
Object.assign(D.ko, { recipe_core: '속성 결정', src_random: '확률 획득' });
Object.assign(D.en, { recipe_core: 'Crystals', src_random: 'Chance drop' });
Object.assign(D['zh-TW'], { recipe_core: '屬性結晶', src_random: '機率掉落' });
for (const [el, ko, en, tw] of [
  ['raw','강철','Steel','鋼鐵'], ['poison','맹독','Venom','劇毒'], ['ice','얼음','Frost','寒冰'],
  ['thunder','번개','Thunder','雷電'], ['fire','화염','Flame','火焰'], ['crystal','광휘','Radiant','輝光'],
]) {
  for (let i=1; i<=3; i++) {
    const k = 'n_core_' + el + i;
    D.ko[k] = ['','하급','중급','상급'][i] + ' ' + ko + ' 결정';
    D.en[k] = en + ' Crystal ' + ['','I','II','III'][i];
    D['zh-TW'][k] = ['','初級','中級','高級'][i] + tw + '結晶';
  }
}
export const matName = (id) => { const [m, p] = id.split('_'), n = t('n_' + id); return n !== 'n_' + id ? n : t('m_' + m) + ' ' + t('p_' + p); };
export const partName = (mon, k) => tx('part_' + k + '_' + mon, 'part_' + k);
export const LANG_LABEL = { ko: '한국어', en: 'English', 'zh-TW': '繁體中文' };
// Endgame (2026-12-14): elite hunts and plus upgrades.
Object.assign(D.ko, { ch6: '강화 사냥', elite_pre: '강화 ', elite_tag: '강화', elite_lock: '5장 수정 거상을 쓰러뜨리면, 한 번 잡은 몬스터를 더 강해진 모습으로 다시 사냥할 수 있어요. 강화석은 강화 사냥에서만 나와요.',
  qs_elite: '빛을 너무 많이 머금고 다시 나타난 {m}. 몸이 단단해졌고, 숨 돌릴 틈 없이 더 빠르게 몰아친다. 쓰러뜨리면 장비를 한계 너머로 벼리는 강화석을 얻는다. 부위를 많이 부술수록, 클수록 더 많이 나온다.',
  n_up_stone: '강화석', stone_more: '부위 파괴·킹 사이즈마다 +1',
  plus_title: '수치 강화', plus_elem: '속성 쌓임', plus_try: '+{n} 강화', plus_rate: '성공 {p}%', plus_ok: '+{n} 강화 성공!', plus_fail: '강화 실패. 장비와 단계는 그대로이고, 다음 성공 확률이 {p}%로 올랐어요.',
  plus_safe: '+5까지는 꼭 성공하고, +6부터는 실패할 수 있어요. 실패해도 장비와 단계는 그대로이고, 다음 확률이 5%씩 올라요.', plus_fx: '속성 효과', plus_strikes: '{n}연타', plus_fxnote: '강화할수록 한 방(메테오·벼락·완전 빙결·수정 가시·맹독) 확률과 위력이 올라요. +6이면 평소 효과가 한 등급, +8부터 한 방이 연달아 떨어져요.', plus_pity: '실패 {n}번 누적: 다음 확률이 올라가 있어요.',
  plus_where: '강화석은 강화 사냥에서 나와요.', plus_where_locked: '강화석은 5장 수정 거상을 쓰러뜨리면 열리는 강화 사냥에서 나와요.',
  plus_maxed: '+10 최대', plus_ready: '+{n} 강화 가능', plus_cap: '이 단계 무기는 +{n}까지예요. {r}단계 무기부터 +{m}까지 열려요.', plus_carry: '만들면 강화 +{n}을 이어받아요', plus_carry_none: '이어받을 강화 없음', plus_capline: '이 단계 강화 상한 +{n}' });
Object.assign(D.en, { ch6: 'Elite Hunts', elite_pre: 'Elite ', elite_tag: 'Elite', elite_lock: 'Bring down the Prism Colossus (Ch.5) to hunt every monster again in a stronger elite form. Only elite hunts drop enhancement stones.',
  qs_elite: 'A {m} swollen with too much light has returned. Its hide is harder and it presses on faster, with barely a pause between attacks. Bring it down for enhancement stones that push your gear past its limit; more broken parts and a larger body pay more.',
  n_up_stone: 'Enhancement Stone', stone_more: '+1 per part broken and for a king',
  plus_title: 'Enhancement', plus_elem: 'Element build-up', plus_try: 'Enhance to +{n}', plus_rate: '{p}% success', plus_ok: 'Enhanced to +{n}!', plus_fail: 'The enhancement failed. Your gear and its level are unchanged, and the next try now has a {p}% chance.',
  plus_safe: 'Up to +5 always succeeds; from +6 a try can fail. A failure never breaks the gear or lowers its level, and adds 5% to the next chance.', plus_fx: 'Element effect', plus_strikes: '×{n} strikes', plus_fxnote: 'Each plus raises the chance and power of the big hit (meteor, sky bolt, full freeze, crystal spikes, venom). At +6 the everyday effect rises a grade; from +8 the big hit comes in a volley.', plus_pity: '{n} failed tries: the next chance is raised.',
  plus_where: 'Enhancement stones come from elite hunts.', plus_where_locked: 'Enhancement stones come from elite hunts, which open after the Prism Colossus (Ch.5).',
  plus_maxed: '+10, the maximum', plus_ready: 'Ready to enhance to +{n}', plus_cap: 'Weapons of this rank go up to +{n}. From rank {r}, up to +{m}.', plus_carry: 'Forging it carries over +{n}', plus_carry_none: 'No plus to carry over', plus_capline: 'plus cap at this rank +{n}' });
Object.assign(D['zh-TW'], { ch6: '強化狩獵', elite_pre: '強化', elite_tag: '強化', elite_lock: '打倒第五章的水晶巨像後，就能以更強的強化型態再次狩獵狩過的魔物。強化石只會在強化狩獵中掉落。',
  qs_elite: '吸收了過多光芒的{m}再次現身。身體更加堅硬，攻擊更快更密。打倒牠能得到讓裝備突破極限的強化石，破壞越多部位、體型越大，掉落越多。',
  n_up_stone: '強化石', stone_more: '每破壞一個部位、王者尺寸 +1',
  plus_title: '數值強化', plus_elem: '屬性累積', plus_try: '強化至 +{n}', plus_rate: '成功率 {p}%', plus_ok: '強化至 +{n} 成功！', plus_fail: '強化失敗。裝備與等級不變，下次成功率提升至 {p}%。',
  plus_safe: '+5 以前必定成功，+6 起可能失敗。失敗也不會損壞裝備或降低等級，下次成功率提升 5%。', plus_fx: '屬性效果', plus_strikes: '{n}連擊', plus_fxnote: '強化越高，大招（隕石、落雷、完全冰凍、水晶尖刺、劇毒）的機率與威力越高。+6 時平時效果提升一級，+8 起大招會連續落下。', plus_pity: '已失敗 {n} 次：下次成功率已提升。',
  plus_where: '強化石來自強化狩獵。', plus_where_locked: '強化石來自打倒第五章水晶巨像後開放的強化狩獵。',
  plus_maxed: '+10 已達上限', plus_ready: '可強化至 +{n}', plus_cap: '此階武器最多 +{n}。{r} 階武器起可達 +{m}。', plus_carry: '製作後繼承強化 +{n}', plus_carry_none: '無可繼承的強化', plus_capline: '此階強化上限 +{n}' });
// Pets (2026-12-15).
Object.assign(D.ko, { pet: '펫', pet_reaper: '수정낫 새끼', pet_lantern: '근원등불 새끼', pet_pangolin: '번개비늘 새끼',
  pet_r_atk: '공격', pet_r_heal: '회복', pet_r_ctl: '방해', pet_on: '데려가기', pet_off: '두고 가기', pet_lvup: 'Lv {n} 달성!',
  pet_lock: '{m}을(를) 한 번 쓰러뜨리면 새끼가 따라와요.',
  pet_note: '승리 +3 · 강화 승리 +4 · 패배 +1 XP｜Lv 5·10 기술 해금 · Lv 20·30 기상 1초씩 단축',
  pet_atk_s0: '수정 물기: 1.5초마다 공격력의 {0}% 피해, 수정 상태이상을 2배로 쌓아요',
  pet_atk_s5: '연속 물기: {0}초마다 세 번 연달아 물어요',
  pet_atk_s10: '수정 폭발: {0}초마다 최고급 수정 효과(부위 파괴 1.8배, 수정 가시)',
  pet_ctl_s0: '번개 침: 원거리 전기 공격, 몬스터를 {0}초 마비({1}초마다)',
  pet_ctl_s5: '넘어뜨리기: 기술 두 번에 한 번은 몬스터를 {0}초 넘어뜨려요',
  pet_ctl_s10: '연쇄 번개: 마비가 두 배로 길어지고 벼락이 같이 떨어져요',
  pet_heal_s0: '치유의 빛: 체력이 {2}% 미만이면 4초 동안 최대 체력의 {0}% 회복({1}초마다)',
  pet_heal_s5: '보호막: 치유할 때 6초 동안 받는 피해 {0}% 감소',
  pet_heal_s10: '되살리기: 사냥마다 한 번, 쓰러질 때 체력 {0}%로 일으켜 줘요',
  pet_down: '펫이 쓰러졌어요', pet_heal: '펫이 치유해 줘요', pet_revive: '펫이 일으켜 줬어요!' });
Object.assign(D.en, { pet: 'Pet', pet_reaper: 'Reaper Whelp', pet_lantern: 'Lantern Whelp', pet_pangolin: 'Pangolin Whelp',
  pet_r_atk: 'Attack', pet_r_heal: 'Heal', pet_r_ctl: 'Disrupt', pet_on: 'Take along', pet_off: 'Leave behind', pet_lvup: 'Reached Lv {n}!',
  pet_lock: 'Beat the {m} once and its whelp follows you.',
  pet_note: 'Win +3 · Elite win +4 · Loss +1 XP. Skills at Lv 5/10. Recover 1 s faster each at Lv 20/30.',
  pet_atk_s0: 'Crystal bite: every 1.5 s for {0}% of your attack, builds crystal twice as fast',
  pet_atk_s5: 'Flurry: three bites in a row every {0} s',
  pet_atk_s10: 'Crystal burst: top-grade crystal every {0} s (part breaks x1.8, spikes)',
  pet_ctl_s0: 'Static dart: ranged zaps; paralyzes the monster {0} s every {1} s',
  pet_ctl_s5: 'Trip: every second skill topples the monster for {0} s',
  pet_ctl_s10: 'Chain storm: paralysis lasts twice as long and a bolt strikes too',
  pet_heal_s0: 'Healing glow: below {2}% HP, heals {0}% of max HP over 4 s (every {1} s)',
  pet_heal_s5: 'Ward: healing also cuts damage taken by {0}% for 6 s',
  pet_heal_s10: 'Rescue: once a hunt, catches a faint and brings you back at {0}% HP',
  pet_down: 'Your pet is down', pet_heal: 'Your pet heals you', pet_revive: 'Your pet picked you up!' });
Object.assign(D['zh-TW'], { pet: '寵物', pet_reaper: '晶鐮幼崽', pet_lantern: '源光燈幼崽', pet_pangolin: '雷鱗幼崽',
  pet_r_atk: '攻擊', pet_r_heal: '治療', pet_r_ctl: '干擾', pet_on: '帶上', pet_off: '留下', pet_lvup: '達到 Lv {n}！',
  pet_lock: '打倒一次{m}，牠的幼崽就會跟著你。',
  pet_note: '勝利 +3 · 強化勝利 +4 · 失敗 +1 XP。Lv 5/10 解鎖技能，Lv 20/30 起身時間各縮短 1 秒。',
  pet_atk_s0: '水晶咬擊：每 1.5 秒造成攻擊力 {0}% 傷害，水晶異常累積兩倍',
  pet_atk_s5: '連咬：每 {0} 秒連咬三次',
  pet_atk_s10: '水晶爆發：每 {0} 秒觸發最高級水晶效果（部位破壞 1.8 倍、水晶尖刺）',
  pet_ctl_s0: '雷針：遠距電擊，每 {1} 秒讓魔物麻痺 {0} 秒',
  pet_ctl_s5: '絆倒：每兩次技能有一次讓魔物倒地 {0} 秒',
  pet_ctl_s10: '連鎖雷暴：麻痺時間加倍，並落下雷擊',
  pet_heal_s0: '治癒之光：體力低於 {2}% 時，4 秒內回復最大體力 {0}%（每 {1} 秒）',
  pet_heal_s5: '護盾：治療時 6 秒內受到傷害減少 {0}%',
  pet_heal_s10: '復甦：每次狩獵一次，倒下時以 {0}% 體力將你扶起',
  pet_down: '寵物倒下了', pet_heal: '寵物正在治療你', pet_revive: '寵物把你扶起來了！' });

// The crystal cavern after the Colossus.
Object.assign(D.ko, {
  mon_moth:'월식나방', m_y:'월식나방', qs_q24:'수정 거상의 가슴이 갈라진 밤, 천장에 매달린 고치들이 빛을 삼켰다. 고리 안에서 첫 빛을 넘긴 뒤 주황 원을 벗어나라. 눈무늬를 깨면 두 번째 폭발은 없다.',
  a_moth_fang:'턱낫', a_moth_slam:'비늘가루 찍기', a_moth_veil:'날개 휘돌기', a_eclipse:'월식', a_shuttle:'교차 비단실',
  n_y_hide:'월식나방 비늘가루',n_y_fang:'월식나방 턱낫',n_y_horn:'월식나방 빗살더듬이',n_y_blade:'월식나방 달비늘',n_y_tail:'월식나방 비단실',n_y_gem:'월식나방 월장석',
  part_head_moth:'빗살더듬이',part_arms_moth:'날개 눈무늬',part_tail_moth:'꼬리날개',brk_head_moth:'더듬이 파괴',brk_arms_moth:'눈무늬 파괴',brk_tail_moth:'꼬리날개 절단',dye_eclipse:'월식',weave_moon:'월식 염색'
});
Object.assign(D.en, {
  mon_moth:'Eclipse Moth', m_y:'Eclipse Moth', qs_q24:'When the Colossus cracked, cocoons in the vault drank its light. Wait inside the ring for the first flash, then leave the orange circle. Shatter the wing eyes to stop the second pulse.',
  a_moth_fang:'Sickle jaws',a_moth_slam:'Dust fall',a_moth_veil:'Veil sweep',a_eclipse:'Eclipse',a_shuttle:'Cross stitch',
  n_y_hide:'Moth Dust',n_y_fang:'Sickle Jaw',n_y_horn:'Feathered Antenna',n_y_blade:'Moon Scale',n_y_tail:'Moon Silk',n_y_gem:'Moonstone',
  part_head_moth:'Antennae',part_arms_moth:'Wing eyes',part_tail_moth:'Streamers',brk_head_moth:'Antennae broken',brk_arms_moth:'Wing eyes broken',brk_tail_moth:'Streamers cut',dye_eclipse:'Eclipse',weave_moon:'Dye Eclipse'
});
Object.assign(D['zh-TW'], {
  mon_moth:'月蝕蛾', m_y:'月蝕蛾', qs_q24:'水晶巨像碎裂那晚，洞頂的繭吞下了餘光。在光環中央躲過第一道光，再閃出橙圈。擊碎翅膀的眼紋就不會有第二次爆炸。',
  a_moth_fang:'鐮顎',a_moth_slam:'鱗粉重擊',a_moth_veil:'迴旋翅',a_eclipse:'月蝕',a_shuttle:'交織絲線',
  n_y_hide:'月蝕蛾鱗粉',n_y_fang:'月蝕蛾鐮顎',n_y_horn:'月蝕蛾羽角',n_y_blade:'月蝕蛾月鱗',n_y_tail:'月蝕蛾月絲',n_y_gem:'月光石',
  part_head_moth:'羽角',part_arms_moth:'翅眼紋',part_tail_moth:'尾翅',brk_head_moth:'羽角破壞',brk_arms_moth:'眼紋破壞',brk_tail_moth:'尾翅斬斷',dye_eclipse:'月蝕',weave_moon:'月蝕染色'
});

Object.assign(D.ko,{pair:'연속 수렵',pair_next:'2차 출발',equipment_pick:'무기 교체',plume_hm:'폭풍깃 해머'});
Object.assign(D.en,{pair:'Double hunt',pair_next:'Second hunt',equipment_pick:'Change weapon',plume_hm:'Gale hammer'});
Object.assign(D['zh-TW'],{pair:'連續狩獵',pair_next:'第二場',equipment_pick:'更換武器',plume_hm:'暴風羽錘'});

Object.assign(D.ko,{kt_block:'받아넘기기',kt_draw_reply:'발도 반격',kt_reply:'돌파 반격',w_kt:'태도',c_heavy_kt:'모아 놓기: 발도 · 피격 직전 놓기: 반격 · 연계 중 짧게: 마무리',c_roll_kt:'제자리: 반격 · 이동 중: 구르기',practice_attack_kt:'일반 공격 · 강공격을 모았다 놓아 발도',c_heavy_db:'짧게: 회전 베기 · 3연타 뒤 회전에서 한 번 더: X자 베기 · 모아 놓기: 난무(스태미나가 바닥날 때까지, B로 멈춤)',practice_attack_db:'일반 공격 · 강격을 모았다 놓아 난무'});
Object.assign(D.en,{kt_block:'Parry',kt_draw_reply:'Draw counter',kt_reply:'Cross-cut',w_kt:'Katana',c_heavy_kt:'Hold: draw cut · Release just before impact: counter · Combo tap: finisher',c_roll_kt:'Neutral: counter · Moving: roll',practice_attack_kt:'Light attack · Hold and release heavy for a draw cut',c_heavy_db:'Tap: spin · Tap again after the 3-hit spin: X cut · Hold and release: flurry (until stamina runs out, B to stop)',practice_attack_db:'Light attack · Hold and release heavy for a flurry'});
Object.assign(D['zh-TW'],{kt_block:'架開',kt_draw_reply:'拔刀反擊',kt_reply:'穿身反擊',w_kt:'太刀',c_heavy_kt:'長按放開：拔刀斬 · 受擊前放開：反擊 · 連段輕按：終結技',c_roll_kt:'原地：反擊 · 移動中：翻滾',practice_attack_kt:'普攻 · 長按重擊後放開使出拔刀斬',c_heavy_db:'輕按：迴旋斬 · 三連後迴旋再按：X字斬 · 蓄力放開：亂舞（耐力耗盡為止，按B停止）',practice_attack_db:'普攻 · 重擊蓄力後放開施展亂舞'});

Object.assign(D.ko,{
 mon_crane:'홍련학',m_r:'홍련학',qs_q25:'월식이 걷히자 화산재 위에 길고 가느다란 발자국이 돌아왔다. 한 발을 들면 정면을 벗어나라. 볏을 부수면 두 번째 쪼기가 멎는다.',
 a_twinpeck:'두 박자 쪼기',a_crane_snap:'부리치기',a_crane_step:'불꽃 발구름',a_crane_fan:'깃털 회오리',
 part_head_crane:'불꽃 볏',part_arms_crane:'깃날',part_tail_crane:'꼬리깃',brk_head_crane:'볏 파괴',brk_arms_crane:'깃날 파괴',brk_tail_crane:'꼬리깃 절단',
 n_r_hide:'홍련학 솜깃',n_r_fang:'홍련학 부리',n_r_horn:'홍련학 불꽃 볏',n_r_blade:'홍련학 깃날',n_r_tail:'홍련학 꼬리깃',n_r_gem:'홍련학 화심석'
});
Object.assign(D.en,{
 mon_crane:'Ember Crane',m_r:'Ember Crane',qs_q25:'The eclipse has lifted. Long tracks cross the ash again. Step aside when the crane raises one leg. Break the crest to stop its second peck.',
 a_twinpeck:'Double peck',a_crane_snap:'Beak snap',a_crane_step:'Cinder step',a_crane_fan:'Quill sweep',
 part_head_crane:'Flame crest',part_arms_crane:'Pinions',part_tail_crane:'Train',brk_head_crane:'Crest broken',brk_arms_crane:'Pinions broken',brk_tail_crane:'Train cut',
 n_r_hide:'Crane Down',n_r_fang:'Crane Beak',n_r_horn:'Crane Crest',n_r_blade:'Crane Pinion',n_r_tail:'Crane Plume',n_r_gem:'Crane Fireheart'
});
Object.assign(D['zh-TW'],{
 mon_crane:'紅蓮鶴',m_r:'紅蓮鶴',qs_q25:'月蝕散去，火山灰上又出現細長的腳印。牠抬起單腳時向側邊閃避。破壞頭冠就能阻止第二啄。',
 a_twinpeck:'二連啄',a_crane_snap:'啄擊',a_crane_step:'焰踏',a_crane_fan:'旋羽',
 part_head_crane:'焰冠',part_arms_crane:'翼刃',part_tail_crane:'尾羽',brk_head_crane:'焰冠破壞',brk_arms_crane:'翼刃破壞',brk_tail_crane:'尾羽切斷',
 n_r_hide:'紅蓮鶴絨羽',n_r_fang:'紅蓮鶴喙',n_r_horn:'紅蓮鶴焰冠',n_r_blade:'紅蓮鶴翼刃',n_r_tail:'紅蓮鶴尾羽',n_r_gem:'紅蓮鶴焰心石'
});

Object.assign(D.ko,{
 mon_atlas:'해루귀',m_t:'해루귀',qs_q26:'홍련학이 떠난 바다에 사라진 등대가 다시 켜졌다. 초록 물길로 피하라. 분노하면 썰물 때 길이 돌아간다. 산호뿔을 깨면 길이 고정되고 앞발 수정을 깨면 썰물이 멎는다.',
 a_highwater:'밀물과 썰물',a_atlas_snap:'암초 부리',a_atlas_step:'해저 진동',a_atlas_fan:'닻꼬리 휩쓸기',
 part_head_atlas:'산호뿔',part_arms_atlas:'앞발 수정',part_tail_atlas:'닻꼬리',brk_head_atlas:'산호뿔 파괴',brk_arms_atlas:'앞발 수정 파괴',brk_tail_atlas:'닻꼬리 절단',
 n_t_hide:'해루귀 등갑',n_t_fang:'해루귀 부리',n_t_horn:'해루귀 산호뿔',n_t_blade:'해루귀 앞발 수정',n_t_tail:'해루귀 닻꼬리',n_t_gem:'해루귀 등대석'
});
Object.assign(D.en,{
 mon_atlas:'Tide Atlas',m_t:'Tide Atlas',qs_q26:'A lost lighthouse wakes beneath the waves. Shelter in the green channels. In rage they shift on the ebb. Break the coral to hold them still or the claw crystals to stop the ebb.',
 a_highwater:'Ebb and flow',a_atlas_snap:'Reef snap',a_atlas_step:'Seabed tremor',a_atlas_fan:'Anchor sweep',
 part_head_atlas:'Coral horns',part_arms_atlas:'Foreclaw crystals',part_tail_atlas:'Anchor tail',brk_head_atlas:'Coral broken',brk_arms_atlas:'Crystals broken',brk_tail_atlas:'Tail severed',
 n_t_hide:'Atlas Shell',n_t_fang:'Atlas Beak',n_t_horn:'Atlas Coral',n_t_blade:'Atlas Prism',n_t_tail:'Atlas Anchor',n_t_gem:'Beacon Stone'
});
Object.assign(D['zh-TW'],{
 mon_atlas:'海樓龜',m_t:'海樓龜',qs_q26:'消失的燈塔在深海再次亮起。躲進綠色水道。狂怒時退潮會使水道轉向。擊碎珊瑚角可固定水道，擊碎前爪水晶可阻止回流。',
 a_highwater:'潮起潮落',a_atlas_snap:'礁岩啄擊',a_atlas_step:'海床震動',a_atlas_fan:'錨尾橫掃',
 part_head_atlas:'珊瑚角',part_arms_atlas:'前爪水晶',part_tail_atlas:'錨尾',brk_head_atlas:'珊瑚角破壞',brk_arms_atlas:'前爪水晶破壞',brk_tail_atlas:'錨尾切斷',
 n_t_hide:'海樓龜甲',n_t_fang:'海樓龜喙',n_t_horn:'海樓龜珊瑚角',n_t_blade:'海樓龜前爪水晶',n_t_tail:'海樓龜錨尾',n_t_gem:'海樓龜燈芯石'
});

// Sand-tail Scorpion (q27, 2026-12-16)
Object.assign(D.ko,{
 mon_scorp:'모래꼬리 전갈',m_s:'모래꼬리 전갈',qs_q27:'모래굴뱀의 길목을 지키는 전갈이다. 두 집게가 들리면 그 사이로 파고들자. 분노하면 집게가 떨어진 뒤 중앙을 찌르니 곧장 옆으로 빠져라. 모래 소용돌이는 터지기 전에 걸어 나오자. 독침을 자르면 연속 찌르기와 독 웅덩이, 두 번째 소용돌이를 막을 수 있다.',
 a_sting:'독침 찌르기',a_whirl:'모래 소용돌이',
 part_head_scorp:'독니',part_arms_scorp:'집게',part_tail_scorp:'독침',brk_head_scorp:'독니 파괴',brk_arms_scorp:'집게 파괴',brk_tail_scorp:'독침 절단',
 n_s_hide:'모래꼬리 등판',n_s_fang:'모래꼬리 독니',n_s_horn:'모래꼬리 이마가시',n_s_blade:'모래꼬리 집게날',n_s_tail:'모래꼬리 독침',n_s_gem:'모래꼬리 호박독'
});
Object.assign(D.en,{
 mon_scorp:'Sand-tail Scorpion',m_s:'Sand-tail Scorpion',qs_q27:'Slip between the raised pincers. In a rage the scorpion stabs down the middle after the slam, so step aside as the claws land. Walk out of the sand pits before they burst. Cut the sting to stop the follow-up, venom pools and the second pit.',
 a_sting:'Sting stab',a_whirl:'Sand whirlpool',
 part_head_scorp:'Fangs',part_arms_scorp:'Pincers',part_tail_scorp:'Sting',brk_head_scorp:'Fangs broken',brk_arms_scorp:'Pincers broken',brk_tail_scorp:'Sting cut',
 n_s_hide:'Sand-tail Plate',n_s_fang:'Sand-tail Fang',n_s_horn:'Sand-tail Brow Spike',n_s_blade:'Sand-tail Pincer',n_s_tail:'Sand-tail Sting',n_s_gem:'Sand-tail Amber Venom'
});
Object.assign(D['zh-TW'],{
 mon_scorp:'沙尾蠍',m_s:'沙尾蠍',qs_q27:'雙螯舉起時，鑽進正中間。牠發怒時會在雙螯落地後往中央突刺，記得立刻往旁邊走。流沙爆開前要走出漩渦。斬斷毒針可阻止追刺、毒池與第二道漩渦。',
 a_sting:'毒針突刺',a_whirl:'流沙漩渦',
 part_head_scorp:'毒牙',part_arms_scorp:'螯',part_tail_scorp:'毒針',brk_head_scorp:'毒牙破壞',brk_arms_scorp:'螯破壞',brk_tail_scorp:'毒針切斷',
 n_s_hide:'沙尾蠍背甲',n_s_fang:'沙尾蠍毒牙',n_s_horn:'沙尾蠍額刺',n_s_blade:'沙尾蠍螯刃',n_s_tail:'沙尾蠍毒針',n_s_gem:'沙尾蠍琥珀毒'
});
Object.assign(D.ko,{ tro_stinger:'모래꼬리 독침 장식' });
Object.assign(D.en,{ tro_stinger:'Sand-tail sting crest' });
Object.assign(D['zh-TW'],{ tro_stinger:'沙尾蠍毒針飾' });
// Hunter spirit (2026-12-16): a third bar that fills from blows and perfect dodges.
Object.assign(D.ko, { spirit: '투지 해방!', spirit_full: '투지가 가득 찼어요 — 해방하면 10초 동안 버텨요', spirit_key: 'F 해방', spirit_key_t: '🔥 해방', c_spirit: '투지 해방' });
Object.assign(D.en, { spirit: 'Spirit Unleashed!', spirit_full: 'Spirit is full: unleash it to stand firm for 10 s', spirit_key: 'F unleash', spirit_key_t: '🔥 unleash', c_spirit: 'Unleash spirit' });
Object.assign(D['zh-TW'], { spirit: '鬥志解放！', spirit_full: '鬥志已滿：解放後 10 秒內屹立不倒', spirit_key: 'F 解放', spirit_key_t: '🔥 解放', c_spirit: '解放鬥志' });
// Potion scaling (2026-12-16): the armor row shows how much one potion heals.
Object.assign(D.ko, { potion_heal: '물약 회복' });
Object.assign(D.en, { potion_heal: 'Potion heal' });
Object.assign(D['zh-TW'], { potion_heal: '藥水回復' });

Object.assign(D.ko,{
 boxer_hint:'착지를 피한 뒤 출발점도 조심하세요',mon_boxer:'빙권캥거루',qs_q74:'착지할 자리부터 벗어나라. 출발점의 얼음은 한 박자 늦게 터진다. 점프 중 섬광탄을 쓰면 추락한다.',a_icebound:'빙하 도약',a_boxer_bite:'서리 잽',a_boxer_stamp:'양발 찍기',part_head_boxer:'이마 결정',part_arms_boxer:'얼음 권갑',part_tail_boxer:'꼬리 쇄빙추',part_legs_boxer:'뒷발',brk_head_boxer:'착지 피해 감소',brk_arms_boxer:'착지 범위 축소',brk_tail_boxer:'출발점 폭발 차단',n_rbx_hide:'설원 모피',n_rbx_fang:'얼음 송곳니',n_rbx_horn:'이마 결정',n_rbx_blade:'얼음 권갑',n_rbx_tail:'쇄빙추',n_rbx_gem:'동결 심장',m_rbx:'빙권캥거루',
 snail_hint:'첫 빛이 꺼진 자리로 피하세요',mon_snail:'일식달팽이',qs_q73:'첫 빛이 꺼진 자리가 다음 피난처다. 꼬리의 해시계를 부수면 두 번째 섬광을 막는다.',a_starwheel:'교차 일식',a_snail_bite:'흑요석 부리',a_snail_stamp:'등껍질 떨구기',part_head_snail:'흑요석 부리',part_arms_snail:'반사판',part_tail_snail:'꼬리 해시계',part_legs_snail:'발주름',brk_head_snail:'광선 피해 감소',brk_arms_snail:'좌우 광선 차단',brk_tail_snail:'두 번째 섬광 차단',n_esn_hide:'흑요석 외피',n_esn_fang:'유리 이빨',n_esn_horn:'황혼 뿔',n_esn_blade:'반사판',n_esn_tail:'해시계',n_esn_gem:'일식석',m_esn:'일식달팽이',
 medusa_hint:'붉은 고리 안쪽으로 파고드세요',mon_medusa:'유리해파리',qs_q72:'붉은 고리가 안으로 좁혀 온다. 갓 밑으로 파고들어 진주핵을 노려라. 뒤쪽 전구를 끊으면 두 번째 방전이 멎는다.',a_jellypulse:'밀물 방전',a_medusa_bite:'진주핵 찌르기',a_medusa_stamp:'촉수 내리치기',part_head_medusa:'진주핵',part_arms_medusa:'전극',part_tail_medusa:'꼬리 전구',part_legs_medusa:'유리 촉수',brk_head_medusa:'방전 피해 감소',brk_arms_medusa:'방전 범위 축소',brk_tail_medusa:'두 번째 방전 차단',n_jm_hide:'유리막',n_jm_fang:'독침',n_jm_horn:'진주핵',n_jm_blade:'쌍전극',n_jm_tail:'꼬리 전구',n_jm_gem:'심해 진주',m_jm:'유리해파리',
 mon_rhino:'자철코뿔소',m_lr:'자철코뿔소',qs_q71:'화포 풍뎅이가 흘린 쇳가루를 핥아 뿔을 키운다. 끌려오는 광석 사이로 피한 뒤, 뿔이 들리면 방금 광석이 지나간 길로 옮겨라.',
 a_polarity:'자극 반전',a_rhino_bite:'뿔 올려치기',a_rhino_stamp:'앞굽 찍기',a_rhino_run:'철갑 돌진',
 part_head_rhino:'자철뿔',part_arms_rhino:'어깨 광맥',part_tail_rhino:'쇠추',part_legs_rhino:'철굽',
 brk_head_rhino:'광석 반사 차단',brk_arms_rhino:'양옆 광석 제거',brk_tail_rhino:'광석 크기 감소',
 n_lr_hide:'돌가죽',n_lr_fang:'철빛 어금니',n_lr_horn:'자철뿔',n_lr_blade:'어깨 광맥',n_lr_tail:'꼬리 쇠추',n_lr_gem:'자극석',tro_fluxhelm:'자철 뿔투구'
});
Object.assign(D.en,{
 boxer_hint:'Dodge the landing, then avoid the takeoff spot',mon_boxer:'Rime Boxer',qs_q74:'Leave the landing circle. The ice at takeoff shatters next. Flash it midair to bring it down.',a_icebound:'Glacial Leap',a_boxer_bite:'Frost Jab',a_boxer_stamp:'Double Kick',part_head_boxer:'Brow gem',part_arms_boxer:'Ice gauntlets',part_tail_boxer:'Tail mace',part_legs_boxer:'Hind paws',brk_head_boxer:'Reduces landing damage',brk_arms_boxer:'Shrinks landing zone',brk_tail_boxer:'Stops delayed blast',n_rbx_hide:'Snow pelt',n_rbx_fang:'Ice fang',n_rbx_horn:'Brow gem',n_rbx_blade:'Ice gauntlets',n_rbx_tail:'Breaker mace',n_rbx_gem:'Frozen heart',m_rbx:'Rime Boxer',
 snail_hint:'Step onto the first ray after it fades',mon_snail:'Eclipse Snail',qs_q73:'Step onto a spent ray to dodge the next. Break the tail dial to cancel the second flash.',a_starwheel:'Crossing Suns',a_snail_bite:'Obsidian Beak',a_snail_stamp:'Shell Drop',part_head_snail:'Obsidian beak',part_arms_snail:'Mirrors',part_tail_snail:'Tail dial',part_legs_snail:'Foot ridges',brk_head_snail:'Lowers ray damage',brk_arms_snail:'Blocks side rays',brk_tail_snail:'Stops second flash',n_esn_hide:'Obsidian skin',n_esn_fang:'Glass tooth',n_esn_horn:'Dusk horn',n_esn_blade:'Mirror',n_esn_tail:'Sundial',n_esn_gem:'Eclipse stone',m_esn:'Eclipse Snail',
 medusa_hint:'Dive inside the red ring',mon_medusa:'Glass Medusa',qs_q72:'The red ring closes in. Dive under the bell and hit its pearl. Break the tail bulb to cancel the second discharge.',a_jellypulse:'Tidal Pulse',a_medusa_bite:'Pearl Thrust',a_medusa_stamp:'Tendril Slam',part_head_medusa:'Pearl core',part_arms_medusa:'Electrodes',part_tail_medusa:'Tail bulb',part_legs_medusa:'Glass tendrils',brk_head_medusa:'Reduces pulse damage',brk_arms_medusa:'Shortens pulse range',brk_tail_medusa:'Cancels second pulse',n_jm_hide:'Glass membrane',n_jm_fang:'Barb',n_jm_horn:'Pearl core',n_jm_blade:'Twin electrodes',n_jm_tail:'Tail bulb',n_jm_gem:'Abyss pearl',m_jm:'Glass Medusa',
 mon_rhino:'Lodestone Rhino',m_lr:'Lodestone Rhino',qs_q71:'It grows its horn by licking up iron filings left by Cannon Scarabs. Slip between the incoming stones. When the horn rises, move onto a path they just cleared.',
 a_polarity:'Pole Reversal',a_rhino_bite:'Horn Toss',a_rhino_stamp:'Hoof Slam',a_rhino_run:'Iron Charge',
 part_head_rhino:'Magnetic horn',part_arms_rhino:'Shoulder veins',part_tail_rhino:'Plummet',part_legs_rhino:'Iron hooves',
 brk_head_rhino:'Stops the return volley',brk_arms_rhino:'Removes both outer stones',brk_tail_rhino:'Shrinks the stones',
 n_lr_hide:'Stone hide',n_lr_fang:'Iron molar',n_lr_horn:'Magnetic horn',n_lr_blade:'Shoulder vein',n_lr_tail:'Tail weight',n_lr_gem:'Pole stone',tro_fluxhelm:'Lodestone Helm'
});
Object.assign(D['zh-TW'],{
 boxer_hint:'避開落地圈，再遠離起跳點',mon_boxer:'冰拳袋鼠',qs_q74:'先離開落地圈，起跳處的冰隨後爆裂。躍起時用閃光彈擊落牠。',a_icebound:'冰河跳躍',a_boxer_bite:'寒霜刺拳',a_boxer_stamp:'雙腳重踏',part_head_boxer:'額晶',part_arms_boxer:'冰拳套',part_tail_boxer:'破冰尾錘',part_legs_boxer:'後足',brk_head_boxer:'降低落地傷害',brk_arms_boxer:'縮小落地範圍',brk_tail_boxer:'阻止起跳處爆裂',n_rbx_hide:'雪原毛皮',n_rbx_fang:'冰牙',n_rbx_horn:'額晶',n_rbx_blade:'冰拳套',n_rbx_tail:'破冰錘',n_rbx_gem:'凍結之心',m_rbx:'冰拳袋鼠',
 snail_hint:'第一道光消失後移入其軌跡',mon_snail:'日蝕蝸牛',qs_q73:'第一道光消失後，移入它的軌跡。破壞尾端日晷可阻止第二次閃光。',a_starwheel:'交錯日蝕',a_snail_bite:'黑曜石喙',a_snail_stamp:'螺殼重壓',part_head_snail:'黑曜石喙',part_arms_snail:'反光鏡',part_tail_snail:'尾部日晷',part_legs_snail:'腹足',brk_head_snail:'降低光束傷害',brk_arms_snail:'阻止兩側光束',brk_tail_snail:'阻止第二次閃光',n_esn_hide:'黑曜外皮',n_esn_fang:'玻璃牙',n_esn_horn:'暮角',n_esn_blade:'反光鏡',n_esn_tail:'日晷',n_esn_gem:'日蝕石',m_esn:'日蝕蝸牛',
 medusa_hint:'衝入紅環內側',mon_medusa:'琉璃水母',qs_q72:'紅環逐漸向內收縮。鑽進傘下攻擊珍珠核，破壞尾燈可阻止第二次放電。',a_jellypulse:'潮汐放電',a_medusa_bite:'珍珠突刺',a_medusa_stamp:'觸鬚重擊',part_head_medusa:'珍珠核',part_arms_medusa:'電極',part_tail_medusa:'尾燈',part_legs_medusa:'琉璃觸鬚',brk_head_medusa:'降低放電傷害',brk_arms_medusa:'縮小放電範圍',brk_tail_medusa:'阻止第二次放電',n_jm_hide:'琉璃膜',n_jm_fang:'毒刺',n_jm_horn:'珍珠核',n_jm_blade:'雙電極',n_jm_tail:'尾燈',n_jm_gem:'深海珍珠',m_jm:'琉璃水母',
 mon_rhino:'磁鐵犀牛',m_lr:'磁鐵犀牛',qs_q71:'舔食砲甲蟲留下的鐵屑來滋養犀角。先躲進被吸回的礦石之間，犀角抬起時再踏上礦石剛通過的路。',
 a_polarity:'磁極逆轉',a_rhino_bite:'挑角',a_rhino_stamp:'鐵蹄重踏',a_rhino_run:'鐵甲衝鋒',
 part_head_rhino:'磁角',part_arms_rhino:'肩部礦脈',part_tail_rhino:'鐵錘',part_legs_rhino:'鐵蹄',
 brk_head_rhino:'阻止礦石反射',brk_arms_rhino:'移除兩側礦石',brk_tail_rhino:'縮小礦石',
 n_lr_hide:'石皮',n_lr_fang:'鐵臼齒',n_lr_horn:'磁角',n_lr_blade:'肩部礦脈',n_lr_tail:'尾錘',n_lr_gem:'磁極石',tro_fluxhelm:'磁角頭盔'
});
Object.assign(D.ko,{
 mon_glider:'극광날다람쥐',m_ag:'극광날다람쥐',qs_q70:'눈처마부엉이의 눈을 피해 극광 속에 숨는다. 두 빛줄기 사이로 파고들어 착지할 원을 벗어나라. 꼬리가 접히면 반격할 때다.',
 a_skyrail:'극광 활공',a_glider_bite:'앞니 찍기',a_glider_stamp:'눈발 차기',a_glider_run:'설원 질주',
 part_head_glider:'귀술',part_arms_glider:'날개가시',part_tail_glider:'붓꼬리',part_legs_glider:'눈발톱',
 brk_head_glider:'착지 충격 제거',brk_arms_glider:'양쪽 빛줄기 제거',brk_tail_glider:'활공 중앙 안전 폭 증가',
 n_ag_hide:'겨울 모피',n_ag_fang:'금빛 앞니',n_ag_horn:'극광 귀술',n_ag_blade:'날개가시',n_ag_tail:'붓꼬리 털',n_ag_gem:'극야의 구슬',tro_polarbrush:'극광 귀장식'
});
Object.assign(D.en,{
 mon_glider:'Aurora Glider',m_ag:'Aurora Glider',qs_q70:'It hides in the northern lights to elude the Drift Owl. Run between the two streaks of light and clear the landing circle. Strike as the tail curls back.',
 a_skyrail:'Aurora Glide',a_glider_bite:'Chisel Bite',a_glider_stamp:'Snow Kick',a_glider_run:'Tundra Dash',
 part_head_glider:'Ear tufts',part_arms_glider:'Wing spurs',part_tail_glider:'Brush',part_legs_glider:'Snow claws',
 brk_head_glider:'Cancels the landing shock',brk_arms_glider:'Extinguishes both light trails',brk_tail_glider:'Widens the safe lane under the glide',
 n_ag_hide:'Winter fur',n_ag_fang:'Golden incisor',n_ag_horn:'Aurora tuft',n_ag_blade:'Wing spur',n_ag_tail:'Brush hair',n_ag_gem:'Polar night pearl',tro_polarbrush:'Aurora Ear Cuffs'
});
Object.assign(D['zh-TW'],{
 mon_glider:'極光飛鼠',m_ag:'極光飛鼠',qs_q70:'為了躲避雪簷鴞，牠藏身在極光中。從兩道光帶之間穿過，避開落地圓圈。尾巴捲起時趁機反擊。',
 a_skyrail:'極光滑翔',a_glider_bite:'門牙咬擊',a_glider_stamp:'踏雪',a_glider_run:'雪原疾走',
 part_head_glider:'耳穗',part_arms_glider:'翼刺',part_tail_glider:'筆尾',part_legs_glider:'雪爪',
 brk_head_glider:'消除落地衝擊',brk_arms_glider:'消除兩道光帶',brk_tail_glider:'擴大滑翔中央的安全區',
 n_ag_hide:'冬毛皮',n_ag_fang:'金色門牙',n_ag_horn:'極光耳穗',n_ag_blade:'翼刺',n_ag_tail:'筆尾毛',n_ag_gem:'極夜寶珠',tro_polarbrush:'極光耳飾'
});
Object.assign(D.ko,{
 mon_basin:'연못등하마',m_bh:'연못등하마',qs_q69:'등에 고인 물에 늪아귀꽃 씨를 싣고 다닌다. 물니 두 줄이 맞물리기 전에 옆으로 빠지고, 턱이 처지면 엄니를 노려라.',
 a_floodjaw:'늪턱 덫',a_basin_bite:'엄니 물기',a_basin_stamp:'진흙 찍기',a_basin_run:'둑길 돌진',
 part_head_basin:'아래엄니',part_arms_basin:'물받이',part_tail_basin:'부채꼬리',part_legs_basin:'진흙발',
 brk_head_basin:'하마 쪽 물니 제거',brk_arms_basin:'먼 쪽 물니 제거',brk_tail_basin:'덫 너비 감소',
 n_bh_hide:'물먹은 가죽',n_bh_fang:'넓은 앞니',n_bh_horn:'하마 엄니',n_bh_blade:'물받이 잎',n_bh_tail:'부채꼬리',n_bh_gem:'등못의 연심',tro_pondlotus:'수련 화관'
});
Object.assign(D.en,{
 mon_basin:'Basin Hippo',m_bh:'Basin Hippo',qs_q69:'Mire Lotus seeds drift in the pond on its back. Slip out sideways before the twin jaws of water close, then strike the tusks as its chin drops.',
 a_floodjaw:'Flood Jaws',a_basin_bite:'Tusk Bite',a_basin_stamp:'Mud Stamp',a_basin_run:'Bank Charge',
 part_head_basin:'Lower tusks',part_arms_basin:'Spillways',part_tail_basin:'Fan tail',part_legs_basin:'Mud feet',
 brk_head_basin:'Stops the row nearest the hippo',brk_arms_basin:'Stops the far row',brk_tail_basin:'Narrows the trap',
 n_bh_hide:'Soaked hide',n_bh_fang:'Broad incisor',n_bh_horn:'Hippo tusk',n_bh_blade:'Spillway leaf',n_bh_tail:'Fan tail',n_bh_gem:'Lotus heart',tro_pondlotus:'Water Lily Crown'
});
Object.assign(D['zh-TW'],{
 mon_basin:'池背河馬',m_bh:'池背河馬',qs_q69:'背上的水池載著沼澤食人花的種子。趁兩排水牙合攏前從側面逃出，等牠垂下下顎再攻擊獠牙。',
 a_floodjaw:'沼顎陷阱',a_basin_bite:'獠牙撕咬',a_basin_stamp:'泥濘重踏',a_basin_run:'河堤衝鋒',
 part_head_basin:'下顎獠牙',part_arms_basin:'集水葉',part_tail_basin:'扇尾',part_legs_basin:'泥足',
 brk_head_basin:'消除靠近河馬的水牙',brk_arms_basin:'消除遠側水牙',brk_tail_basin:'縮小陷阱寬度',
 n_bh_hide:'浸水皮革',n_bh_fang:'寬門牙',n_bh_horn:'河馬獠牙',n_bh_blade:'集水葉',n_bh_tail:'扇尾',n_bh_gem:'池中蓮心',tro_pondlotus:'睡蓮花冠'
});
Object.assign(D.ko,{
 mon_frill:'잿깃도마뱀',m_af:'잿깃도마뱀',qs_q68:'삼두 용암뱀이 남긴 열기를 목깃에 모은다. 목깃을 펼치면 검은 돌기둥 뒤 그늘로 피하고, 고개를 떨구면 코뿔을 노려라.',
 a_sunshade:'잿빛 해오름',a_frill_nip:'송곳 물기',a_frill_stamp:'앞발 찍기',a_frill_run:'잿길 질주',
 part_head_frill:'코뿔',part_arms_frill:'불꽃 목깃',part_tail_frill:'열기꼬리',part_legs_frill:'비늘발',
 brk_head_frill:'가운데 열선 차단',brk_arms_frill:'양옆 열선 차단',brk_tail_frill:'열선 사거리 감소',
 n_af_hide:'잿빛 비늘',n_af_fang:'잿깃 송곳니',n_af_horn:'흑요 코뿔',n_af_blade:'불꽃 목깃',n_af_tail:'열기꼬리',n_af_gem:'화구의 심장',tro_ashdiadem:'잿깃 관'
});
Object.assign(D.en,{
 mon_frill:'Ash Frill',m_af:'Ash Frill',qs_q68:'It stores the heat of the Magma Hydra in its frill. Shelter behind a black pillar when the frill opens. Strike the horn as its head droops.',
 a_sunshade:'Ashen Sunrise',a_frill_nip:'Fang Snap',a_frill_stamp:'Claw Slam',a_frill_run:'Cinder Dash',
 part_head_frill:'Nose horn',part_arms_frill:'Fire frill',part_tail_frill:'Thermal tail',part_legs_frill:'Scaled feet',
 brk_head_frill:'Stops the central beam',brk_arms_frill:'Stops the side beams',brk_tail_frill:'Shortens the beams',
 n_af_hide:'Ash scale',n_af_fang:'Cinder fang',n_af_horn:'Obsidian horn',n_af_blade:'Fire frill',n_af_tail:'Thermal tail',n_af_gem:'Caldera heart',tro_ashdiadem:'Ash Diadem'
});
Object.assign(D['zh-TW'],{
 mon_frill:'灰燼傘蜥',m_af:'灰燼傘蜥',qs_q68:'頸傘蓄積了熔岩三頭蛇留下的熱氣。張傘時躲進黑色石柱的陰影，等牠垂頭再攻擊鼻角。',
 a_sunshade:'灰燼日出',a_frill_nip:'尖牙咬擊',a_frill_stamp:'前爪重擊',a_frill_run:'灰燼疾奔',
 part_head_frill:'鼻角',part_arms_frill:'火焰頸傘',part_tail_frill:'蓄熱尾',part_legs_frill:'鱗足',
 brk_head_frill:'阻斷中央熱線',brk_arms_frill:'阻斷兩側熱線',brk_tail_frill:'縮短熱線射程',
 n_af_hide:'灰燼鱗',n_af_fang:'灰燼尖牙',n_af_horn:'黑曜鼻角',n_af_blade:'火焰頸傘',n_af_tail:'蓄熱尾',n_af_gem:'火山之心',tro_ashdiadem:'灰燼頭冠'
});
Object.assign(D.ko,{
 mon_eel:'등롱장어',m_ge:'등롱장어',qs_q67:'유리너울의 빛을 흉내 내 먹잇감을 꾄다. 이빨이 닫힐 때까지 타원 안에 머물다 그 자리에 붉은빛이 차오르면 옆으로 빠져라.',
 a_undertow:'심해의 아가리',a_eel_snap:'덥석 물기',a_eel_pound:'턱 내리찍기',a_eel_dive:'잠영 돌진',
 part_head_eel:'미끼등',part_arms_eel:'부채지느러미',part_tail_eel:'꼬리등',part_legs_eel:'배지느러미',
 brk_head_eel:'앞뒤 이빨 소멸',brk_arms_eel:'양옆 이빨 소멸',brk_tail_eel:'안쪽 삼키기 차단',
 n_ge_hide:'밤바다 가죽',n_ge_fang:'갈고리이빨',n_ge_horn:'미끼등',n_ge_blade:'부채지느러미',n_ge_tail:'꼬리등',n_ge_gem:'심해 보옥',tro_lurepin:'등롱 머리관'
});
Object.assign(D.en,{
 mon_eel:'Lantern Eel',m_ge:'Lantern Eel',qs_q67:'It mimics the glow of the Glass Ray to lure prey. Wait inside the oval until the teeth snap shut, then step sideways as the center fills with red.',
 a_undertow:'Abyssal Maw',a_eel_snap:'Snap',a_eel_pound:'Jaw Slam',a_eel_dive:'Diving Rush',
 part_head_eel:'Lure',part_arms_eel:'Fan fins',part_tail_eel:'Tail lamp',part_legs_eel:'Pelvic fins',
 brk_head_eel:'Removes front and rear teeth',brk_arms_eel:'Removes teeth on both sides',brk_tail_eel:'Stops the inner gulp',
 n_ge_hide:'Midnight hide',n_ge_fang:'Barbed fang',n_ge_horn:'Lure',n_ge_blade:'Fan fin',n_ge_tail:'Tail lamp',n_ge_gem:'Abyss pearl',tro_lurepin:'Lantern Circlet'
});
Object.assign(D['zh-TW'],{
 mon_eel:'燈籠鰻',m_ge:'燈籠鰻',qs_q67:'模仿琉璃魟的光芒引誘獵物。先待在橢圓中央，等利齒咬合、中央泛紅時再往側面閃開。',
 a_undertow:'深淵巨口',a_eel_snap:'猛咬',a_eel_pound:'下顎重擊',a_eel_dive:'潛泳突進',
 part_head_eel:'誘餌燈',part_arms_eel:'扇鰭',part_tail_eel:'尾燈',part_legs_eel:'腹鰭',
 brk_head_eel:'消除前後利齒',brk_arms_eel:'消除兩側利齒',brk_tail_eel:'阻止中央吞噬',
 n_ge_hide:'夜海皮',n_ge_fang:'鉤牙',n_ge_horn:'誘餌燈',n_ge_blade:'扇鰭',n_ge_tail:'尾燈',n_ge_gem:'深海寶玉',tro_lurepin:'燈籠頭冠'
});
Object.assign(D.ko,{
 mon_yak:'구름들소',m_yk:'구름들소',qs_q66:'벼랑산군이 몰아온 구름을 밀어 새끼가 다닐 길을 낸다. 낮춘 뿔 쪽의 틈으로 구름벽을 통과해 고개를 떨군 들소를 노려라.',
 a_cloudgate:'구름 밀어내기',a_yak_gore:'뿔 올려치기',a_yak_stamp:'굽 찍기',a_yak_rush:'벼랑 돌진',
 part_head_yak:'이마뿔',part_arms_yak:'쟁기뿔',part_tail_yak:'구름꼬리',part_legs_yak:'갈래굽',
 brk_head_yak:'구름벽 중앙 개방',brk_arms_yak:'양옆 구름벽 제거',brk_tail_yak:'구름벽 사거리 감소',
 n_yk_hide:'밤빛 털가죽',n_yk_fang:'갈래굽',n_yk_horn:'이마뿔',n_yk_blade:'쟁기뿔',n_yk_tail:'구름꼬리',n_yk_gem:'운해 보옥',tro_skyhorn:'구름뿔 머리띠'
});
Object.assign(D.en,{
 mon_yak:'Cloud Yak',m_yk:'Cloud Yak',qs_q66:'It clears a path for its calves through clouds driven in by Gale Rams. Slip through the gap by the lowered horn. Strike when its head hangs low.',
 a_cloudgate:'Cloud Plough',a_yak_gore:'Horn Toss',a_yak_stamp:'Hoof Slam',a_yak_rush:'Cliff Rush',
 part_head_yak:'Brow spike',part_arms_yak:'Plough horns',part_tail_yak:'Cloud brush',part_legs_yak:'Split hooves',
 brk_head_yak:'Opens the middle of the wall',brk_arms_yak:'Clears both flanks',brk_tail_yak:'Shortens the cloud wall’s reach',
 n_yk_hide:'Midnight fleece',n_yk_fang:'Split hoof',n_yk_horn:'Brow spike',n_yk_blade:'Plough horn',n_yk_tail:'Cloud brush',n_yk_gem:'Sky pearl',tro_skyhorn:'Cloudhorn Band'
});
Object.assign(D['zh-TW'],{
 mon_yak:'雲海氂牛',m_yk:'雲海氂牛',qs_q66:'牠為幼犢推開山羊王趕來的雲霧。從低垂牛角那側的缺口穿過雲牆，趁牠低頭喘息時反擊。',
 a_cloudgate:'推雲開路',a_yak_gore:'挑角',a_yak_stamp:'重蹄踏擊',a_yak_rush:'山崖衝鋒',
 part_head_yak:'額角',part_arms_yak:'犁角',part_tail_yak:'雲尾',part_legs_yak:'分蹄',
 brk_head_yak:'打開雲牆中央',brk_arms_yak:'消除兩側雲牆',brk_tail_yak:'縮短雲牆射程',
 n_yk_hide:'夜色毛皮',n_yk_fang:'分蹄',n_yk_horn:'額角',n_yk_blade:'犁角',n_yk_tail:'雲尾',n_yk_gem:'雲海寶玉',tro_skyhorn:'雲角頭帶'
});
Object.assign(D.ko,{
 mon_darter:'비단왕잠자리',m_rd:'비단왕잠자리',qs_q65:'뇌전악어가 지나간 늪에서 전기를 모은다. 날개가 솟으면 붉은 원 사이로 비켜라. 첫 불꽃이 사라진 자리로 들어가 숙인 머리를 노려라.',
 a_skimmer:'번개 물수제비',a_darter_nip:'겹턱 물기',a_darter_maul:'갈고리찍기',a_darter_dart:'스쳐날기',
 part_head_darter:'벼락뿔',part_arms_darter:'비단앞날개',part_tail_darter:'꼬리노',part_legs_darter:'가시다리',
 brk_head_darter:'가운데 불꽃 제거',brk_arms_darter:'양옆 불꽃 제거',brk_tail_darter:'세 번째 튐 차단',
 n_rd_hide:'청록갑각',n_rd_fang:'겹턱',n_rd_horn:'벼락뿔',n_rd_blade:'비단앞날개',n_rd_tail:'꼬리노',n_rd_gem:'늪빛 보옥',tro_reedpin:'비단날개 관식'
});
Object.assign(D.en,{
 mon_darter:'Reed Darter',m_rd:'Reed Darter',qs_q65:'It feeds on the charge left in the marsh by Volt Caimans. When the wings rise, step between red discs. Follow the first skip in and strike its lowered head.',
 a_skimmer:'Skipping Lightning',a_darter_nip:'Vice Bite',a_darter_maul:'Hook Slam',a_darter_dart:'Reed Rush',
 part_head_darter:'Thunder crown',part_arms_darter:'Silk forewings',part_tail_darter:'Tail paddles',part_legs_darter:'Barbed legs',
 brk_head_darter:'Cancels the central spark',brk_arms_darter:'Cancels both side sparks',brk_tail_darter:'Stops the third skip',
 n_rd_hide:'Jade shell',n_rd_fang:'Double jaw',n_rd_horn:'Thunder crown',n_rd_blade:'Silk forewing',n_rd_tail:'Tail paddle',n_rd_gem:'Fen jewel',tro_reedpin:'Silkwing Headdress'
});
Object.assign(D['zh-TW'],{
 mon_darter:'錦翼蜻蜓王',m_rd:'錦翼蜻蜓王',qs_q65:'牠在沼澤吸收雷鱷留下的電力。翅膀揚起時躲到紅圈之間。第一道電光彈走後，踏入原地攻擊低垂的頭部。',
 a_skimmer:'雷光打水漂',a_darter_nip:'雙顎咬擊',a_darter_maul:'鉤爪重擊',a_darter_dart:'掠水突進',
 part_head_darter:'雷角',part_arms_darter:'錦前翅',part_tail_darter:'尾槳',part_legs_darter:'刺足',
 brk_head_darter:'消除中央電光',brk_arms_darter:'消除兩側電光',brk_tail_darter:'阻止第三次彈跳',
 n_rd_hide:'翡翠甲',n_rd_fang:'雙顎',n_rd_horn:'雷角',n_rd_blade:'錦前翅',n_rd_tail:'尾槳',n_rd_gem:'沼光寶玉',tro_reedpin:'錦翼頭飾'
});
Object.assign(D.ko,{
 mon_looper:'서리자벌레',m_fl:'서리자벌레',qs_q64:'설겸룡이 벗어 둔 허물 속에서 겨울을 난다. 등이 활처럼 솟으면 붉은 실 사이 빈 마름모로 들어가라. 실이 끊기고 몸이 늘어질 때 실턱을 노려라.',
 a_diamond:'서리실 매듭',a_looper_nip:'실턱 물기',a_looper_maul:'머리찍기',a_looper_dart:'접어달리기',
 part_head_looper:'실턱',part_arms_looper:'얼음빗',part_tail_looper:'꼬리북',part_legs_looper:'갈고리발',
 brk_head_looper:'앞쪽 실 네 줄 제거',brk_arms_looper:'중앙 교차실 제거',brk_tail_looper:'뒤쪽 실 네 줄 제거',
 n_fl_hide:'눈솜털',n_fl_fang:'서리실',n_fl_horn:'실턱',n_fl_blade:'얼음빗',n_fl_tail:'꼬리북',n_fl_gem:'빙잠석',tro_rimeveil:'서리실 이마관'
});
Object.assign(D.en,{
 mon_looper:'Frost Looper',m_fl:'Frost Looper',qs_q64:'It winters in a Sickle Drake’s shed skin. When its back arches, step into an empty diamond between red threads. Strike the spindles as the silk snaps and the body goes slack.',
 a_diamond:'Frost Knot',a_looper_nip:'Spindle Bite',a_looper_maul:'Head Slam',a_looper_dart:'Looping Rush',
 part_head_looper:'Spindles',part_arms_looper:'Ice combs',part_tail_looper:'Tail shuttle',part_legs_looper:'Hooked feet',
 brk_head_looper:'Cuts four forward threads',brk_arms_looper:'Cuts the central cross',brk_tail_looper:'Cuts four rear threads',
 n_fl_hide:'Snow fleece',n_fl_fang:'Frost silk',n_fl_horn:'Spindle',n_fl_blade:'Ice comb',n_fl_tail:'Tail shuttle',n_fl_gem:'Cocoon crystal',tro_rimeveil:'Frost Silk Circlet'
});
Object.assign(D['zh-TW'],{
 mon_looper:'霜尺蠖',m_fl:'霜尺蠖',qs_q64:'躲在雪鐮龍蛻下的皮裡過冬。牠拱起背部時，走進紅絲之間的菱形空格。絲線斷裂、身體鬆弛時攻擊絲顎。',
 a_diamond:'霜絲結',a_looper_nip:'絲顎咬擊',a_looper_maul:'頭槌',a_looper_dart:'屈身突進',
 part_head_looper:'絲顎',part_arms_looper:'冰梳',part_tail_looper:'尾梭',part_legs_looper:'鉤足',
 brk_head_looper:'切斷前方四條絲線',brk_arms_looper:'切斷中央交叉絲線',brk_tail_looper:'切斷後方四條絲線',
 n_fl_hide:'雪絨',n_fl_fang:'霜絲',n_fl_horn:'絲顎',n_fl_blade:'冰梳',n_fl_tail:'尾梭',n_fl_gem:'冰繭石',tro_rimeveil:'霜絲額冠'
});
Object.assign(D.ko,{
 mon_pelican:'노을사다새',m_kp:'노을사다새',qs_q63:'화포 풍뎅이의 알껍질을 건져 먹는 사다새가 불덩이를 토한다. 낙하지점에서 비켜섰다가 날개를 펴면 식은 바위 뒤 푸른 그늘로 들어가라. 날갯깃을 꺾으면 옆에서도 버틸 수 있다.',
 a_kilnwind:'불돌 그늘',a_pelican_nip:'부리 훑기',a_pelican_maul:'내리쪼기',a_pelican_dart:'낮은 활주',
 part_head_pelican:'갈고리부리',part_arms_pelican:'풍절깃',part_tail_pelican:'키깃',part_legs_pelican:'물갈퀴',
 brk_head_pelican:'낙석과 정면 열풍 차단',brk_arms_pelican:'양옆 열풍 차단',brk_tail_pelican:'후방 열풍 차단',
 n_kp_hide:'그을린 솜깃',n_kp_fang:'주머니막',n_kp_horn:'갈고리부리',n_kp_blade:'풍절깃',n_kp_tail:'키깃',n_kp_gem:'노을 호박석',tro_afterglow:'노을 깃관'
});
Object.assign(D.en,{
 mon_pelican:'Kiln Pelican',m_kp:'Kiln Pelican',qs_q63:'This bird sifts Cannon Scarab eggshells from the lava. Dodge the falling clinker. When the wings rise, slip into the blue shade behind the cooled rock. Break the flight feathers for shelter on either flank.',
 a_kilnwind:'Cinder Shadow',a_pelican_nip:'Bill Sweep',a_pelican_maul:'Hammer Peck',a_pelican_dart:'Low Glide',
 part_head_pelican:'Bill hook',part_arms_pelican:'Primaries',part_tail_pelican:'Rudder',part_legs_pelican:'Webbed feet',
 brk_head_pelican:'Stops the rock and front blast',brk_arms_pelican:'Stops both flank blasts',brk_tail_pelican:'Stops the rear blast',
 n_kp_hide:'Singed down',n_kp_fang:'Pouch membrane',n_kp_horn:'Bill hook',n_kp_blade:'Flight quill',n_kp_tail:'Rudder plume',n_kp_gem:'Sunset amber',tro_afterglow:'Afterglow Crest'
});
Object.assign(D['zh-TW'],{
 mon_pelican:'霞羽鵜鶘',m_kp:'霞羽鵜鶘',qs_q63:'啄食火砲金龜蛋殼的鵜鶘吐出了火岩。先避開落點，待牠展翅時躲進冷卻岩石後方的藍色陰影。折斷飛羽便能在兩側避風。',
 a_kilnwind:'火岩之蔭',a_pelican_nip:'長喙橫掃',a_pelican_maul:'重啄',a_pelican_dart:'低空滑行',
 part_head_pelican:'鉤喙',part_arms_pelican:'飛羽',part_tail_pelican:'舵羽',part_legs_pelican:'蹼足',
 brk_head_pelican:'阻止落石與正面熱風',brk_arms_pelican:'阻止兩側熱風',brk_tail_pelican:'阻止後方熱風',
 n_kp_hide:'焦絨羽',n_kp_fang:'喉囊膜',n_kp_horn:'鉤喙',n_kp_blade:'飛羽',n_kp_tail:'舵羽',n_kp_gem:'晚霞琥珀',tro_afterglow:'晚霞羽冠'
});
Object.assign(D.ko,{
 mon_lacquer:'옻칠사슴벌레',m_ls:'옻칠사슴벌레',qs_q62:'호박핥개가 벗긴 나무에서 검붉은 옻이 흐른다. 큰턱이 닫힐 때 빗살의 빈 홈으로 피하고, 등딱지가 들리면 정면 중앙으로 돌아와라. 꼬리빗을 부수면 양옆의 옻줄기가 멎는다.',
 a_vise:'엇물림',a_lacquer_nip:'큰턱 베기',a_lacquer_maul:'뿔찍기',a_lacquer_dart:'턱밀이',
 part_head_lacquer:'옻뿔',part_arms_lacquer:'가지턱',part_tail_lacquer:'꼬리빗',part_legs_lacquer:'가시다리',
 brk_head_lacquer:'가운데 빗살이 사라짐',brk_arms_lacquer:'가까운 빗살과 먼 빗살이 사라짐',brk_tail_lacquer:'양옆 옻줄기를 막음',
 n_ls_hide:'옻칠 등딱지',n_ls_fang:'수액니',n_ls_horn:'옻뿔',n_ls_blade:'가지턱',n_ls_tail:'꼬리빗',n_ls_gem:'금맥 호박',tro_giltfork:'금칠 가지관'
});
Object.assign(D.en,{
 mon_lacquer:'Lacquer Stag Beetle',m_ls:'Lacquer Stag Beetle',qs_q62:'Red lacquer runs down a tree stripped by the Amber Eater. Stand in a notch as the jaws close, then return to the centre in front when the wing cases lift. Break the tail comb to stop both sap jets.',
 a_vise:'Interlock',a_lacquer_nip:'Mandible Cut',a_lacquer_maul:'Horn Strike',a_lacquer_dart:'Jaw Rush',
 part_head_lacquer:'Sap horn',part_arms_lacquer:'Forked jaws',part_tail_lacquer:'Tail comb',part_legs_lacquer:'Spined legs',
 brk_head_lacquer:'Clears the middle tooth',brk_arms_lacquer:'Clears the near and far teeth',brk_tail_lacquer:'Stops both sap jets',
 n_ls_hide:'Lacquered shell',n_ls_fang:'Sap fang',n_ls_horn:'Sap horn',n_ls_blade:'Forked jaw',n_ls_tail:'Tail comb',n_ls_gem:'Gilt amber',tro_giltfork:'Gilt Fork Crown'
});
Object.assign(D['zh-TW'],{
 mon_lacquer:'漆甲鍬形蟲',m_ls:'漆甲鍬形蟲',qs_q62:'被剝去樹皮的樹幹流出暗紅色的漆液。大顎合攏時躲進梳齒空隙，翅鞘抬起時回到正前方中央。破壞尾梳就能阻止兩側的漆流。',
 a_vise:'交錯咬合',a_lacquer_nip:'大顎斬',a_lacquer_maul:'角擊',a_lacquer_dart:'巨顎衝鋒',
 part_head_lacquer:'漆角',part_arms_lacquer:'叉顎',part_tail_lacquer:'尾梳',part_legs_lacquer:'棘足',
 brk_head_lacquer:'消除中間的梳齒',brk_arms_lacquer:'消除最近與最遠的梳齒',brk_tail_lacquer:'阻止兩側的漆流',
 n_ls_hide:'漆甲',n_ls_fang:'樹液牙',n_ls_horn:'漆角',n_ls_blade:'叉顎',n_ls_tail:'尾梳',n_ls_gem:'金脈琥珀',tro_giltfork:'金漆叉冠'
});
Object.assign(D.ko,{
 mon_dancer:'꽃물결민숭이',m_cd:'꽃물결민숭이',qs_q61:'암초수염이 남긴 산호초에서 붉은 치마가 너울댄다. 꽃잎 사이에서 첫 물살을 피한 뒤 방금 터진 꽃잎 안으로 들어가라. 꼬리의 꽃아가미를 깨면 두 번째 물살이 멎는다.',
 a_petalturn:'꽃물 뒤집기',a_dancer_nip:'이빨 물기',a_dancer_maul:'치맛자락 찍기',a_dancer_dart:'미끄럼 돌진',
 part_head_dancer:'빗촉각',part_arms_dancer:'산호돛',part_tail_dancer:'꽃아가미',part_legs_dancer:'너울발',
 brk_head_dancer:'앞 꽃잎이 사라짐',brk_arms_dancer:'양옆 꽃잎이 사라짐',brk_tail_dancer:'두 번째 물살을 막음',
 n_cd_hide:'비단 외투막',n_cd_fang:'조가비 이빨',n_cd_horn:'빗촉각',n_cd_blade:'산호돛',n_cd_tail:'꽃아가미',n_cd_gem:'꽃물 진주',tro_tidalrose:'산호꽃 머리띠'
});
Object.assign(D.en,{
 mon_dancer:'Coral Dancer',m_cd:'Coral Dancer',qs_q61:'A scarlet mantle ripples across the reef left by the Reef Walrus. Wait between the petals, then step onto a spent petal as the tide turns. Break the tail gills to stop the second surge.',
 a_petalturn:'Turning Bloom',a_dancer_nip:'Shell Bite',a_dancer_maul:'Mantle Slam',a_dancer_dart:'Skim',
 part_head_dancer:'Rhinophores',part_arms_dancer:'Coral sails',part_tail_dancer:'Gill plume',part_legs_dancer:'Creeping foot',
 brk_head_dancer:'Clears the front petal',brk_arms_dancer:'Clears both side petals',brk_tail_dancer:'Stops the second surge',
 n_cd_hide:'Silk mantle',n_cd_fang:'Shell tooth',n_cd_horn:'Rhinophore',n_cd_blade:'Coral sail',n_cd_tail:'Gill plume',n_cd_gem:'Tide pearl',tro_tidalrose:'Coral Rose Band'
});
Object.assign(D['zh-TW'],{
 mon_dancer:'花潮海蛞蝓',m_cd:'花潮海蛞蝓',qs_q61:'礁鬚海象留下的珊瑚礁上，緋紅的裙襬隨浪起舞。先在花瓣之間避開第一波，再踏入剛剛炸開的花瓣。破壞尾端的花鰓就能阻止第二波。',
 a_petalturn:'花潮逆轉',a_dancer_nip:'貝齒咬擊',a_dancer_maul:'裙襬重擊',a_dancer_dart:'滑行衝刺',
 part_head_dancer:'櫛狀觸角',part_arms_dancer:'珊瑚帆',part_tail_dancer:'花鰓',part_legs_dancer:'腹足',
 brk_head_dancer:'消除前方花瓣',brk_arms_dancer:'消除兩側花瓣',brk_tail_dancer:'阻止第二波水流',
 n_cd_hide:'絲綢外套膜',n_cd_fang:'貝齒',n_cd_horn:'櫛狀觸角',n_cd_blade:'珊瑚帆',n_cd_tail:'花鰓',n_cd_gem:'花潮珍珠',tro_tidalrose:'珊瑚花髮帶'
});
Object.assign(D.ko,{
 mon_camel:'모래시계낙타',m_hc:'모래시계낙타',qs_q60:'신루여우가 사라진 소금길에 쌍봉이 솟았다. 앞뒤에서 빨려드는 모래를 대각선으로 피하라. 앞발을 구르면 양옆으로 모래가 쏟아진다. 어깨를 깨면 이때 반격할 수 있다.',
 a_hourglass:'모래시계 뒤집기',a_camel_nip:'송곳니 물기',a_camel_maul:'앞굽 찍기',a_camel_dart:'소금길 질주',
 part_head_camel:'소금뿔',part_arms_camel:'어깨 결정',part_tail_camel:'모래솔',part_legs_camel:'두갈래굽',
 brk_head_camel:'앞쪽 모래 흡입 차단',brk_arms_camel:'양옆 모래 분출 차단',brk_tail_camel:'뒤쪽 모래 흡입 차단',
 n_hc_hide:'노을 갈기',n_hc_fang:'사구 송곳니',n_hc_horn:'초승 소금뿔',n_hc_blade:'어깨 결정',n_hc_tail:'모래솔',n_hc_gem:'쌍봉의 심장',tro_saltdial:'사금 모래시계관'
});
Object.assign(D.en,{
 mon_camel:'Hourglass Camel',m_hc:'Hourglass Camel',qs_q60:'Two peaks rise on the salt road in the wake of the Mirage Fox. Move diagonally as sand rushes in from front and rear. A stomp sends it out on both flanks. Break the shoulders to punish the stomp.',
 a_hourglass:'Turn the Glass',a_camel_nip:'Fang Bite',a_camel_maul:'Forefoot Stamp',a_camel_dart:'Salt Road Gallop',
 part_head_camel:'Salt Horns',part_arms_camel:'Shoulder Crystals',part_tail_camel:'Sand Brush',part_legs_camel:'Split Hooves',
 brk_head_camel:'Stops front intake',brk_arms_camel:'Stops both side jets',brk_tail_camel:'Stops rear intake',
 n_hc_hide:'Sunset Fleece',n_hc_fang:'Dune Fang',n_hc_horn:'Salt Crescent',n_hc_blade:'Shoulder Crystal',n_hc_tail:'Sand Brush',n_hc_gem:'Twin Peak Heart',tro_saltdial:'Golden Hourglass Diadem'
});
Object.assign(D['zh-TW'],{
 mon_camel:'沙漏駱駝',m_hc:'沙漏駱駝',qs_q60:'蜃影狐離開後，鹽道上冒出兩座山峰。前後流沙湧來時往斜角閃避。牠一跺腳就會向兩側噴沙，擊破肩晶便能趁機反擊。',
 a_hourglass:'沙漏倒轉',a_camel_nip:'獠牙撕咬',a_camel_maul:'前蹄重踏',a_camel_dart:'鹽道疾馳',
 part_head_camel:'鹽角',part_arms_camel:'肩晶',part_tail_camel:'沙帚尾',part_legs_camel:'雙瓣蹄',
 brk_head_camel:'阻止前方吸沙',brk_arms_camel:'阻止兩側噴沙',brk_tail_camel:'阻止後方吸沙',
 n_hc_hide:'晚霞鬃毛',n_hc_fang:'沙丘獠牙',n_hc_horn:'新月鹽角',n_hc_blade:'肩晶',n_hc_tail:'沙帚尾',n_hc_gem:'雙峰之心',tro_saltdial:'金沙漏冠'
});
Object.assign(D.ko,{
 mon_chameleon:'꽃눈카멜레온',m_pc:'꽃눈카멜레온',qs_q59:'이끼뿔 사슴이 꽃길을 연 숲에 벌 사냥꾼이 왔다. 두 눈이 모이면 혀를 옆으로 피하고, 혀를 거둘 때 입 앞에 터지는 꽃가루를 피해 옆구리를 노려라.',
 a_nectar:'꽃꿀 낚아채기',a_chameleon_nip:'턱 물기',a_chameleon_maul:'꽃뿔 찍기',a_chameleon_dart:'수풀 돌진',
 part_head_chameleon:'꽃뿔',part_arms_chameleon:'어깨꽃잎',part_tail_chameleon:'나선꼬리',part_legs_chameleon:'집게발',
 brk_head_chameleon:'꽃가루 폭발 제거',brk_arms_chameleon:'혀 공격 폭 감소',brk_tail_chameleon:'꽃가루 폭발 범위 감소',
 n_pc_hide:'색동비늘',n_pc_fang:'꽃눈 이빨',n_pc_horn:'세갈래 꽃뿔',n_pc_blade:'어깨꽃잎',n_pc_tail:'나선꼬리',n_pc_gem:'꿀빛 눈동자',tro_budcirclet:'꽃눈 이마관'
});
Object.assign(D.en,{
 mon_chameleon:'Prism Chameleon',m_pc:'Prism Chameleon',qs_q59:'A bee hunter follows the blooms in the wake of Moss Stag. Sidestep when both eyes focus. Flank it as the tongue snaps back: pollen erupts in front of its mouth.',
 a_nectar:'Nectar snatch',a_chameleon_nip:'Jaw snap',a_chameleon_maul:'Casque slam',a_chameleon_dart:'Canopy rush',
 part_head_chameleon:'Flower casque',part_arms_chameleon:'Shoulder petals',part_tail_chameleon:'Coiled tail',part_legs_chameleon:'Gripping feet',
 brk_head_chameleon:'No pollen burst',brk_arms_chameleon:'Narrower tongue strike',brk_tail_chameleon:'Smaller pollen burst',
 n_pc_hide:'Iridescent scales',n_pc_fang:'Prism tooth',n_pc_horn:'Trident bloom',n_pc_blade:'Shoulder petal',n_pc_tail:'Coiled tail',n_pc_gem:'Honey iris',tro_budcirclet:'Bud circlet'
});
Object.assign(D['zh-TW'],{
 mon_chameleon:'花瞳變色龍',m_pc:'花瞳變色龍',qs_q59:'苔角鹿走過的林間百花盛開，引來了獵蜂者。雙眼聚焦時往側邊閃躲，長舌捲回時嘴前會炸開花粉，趁機攻擊側腹。',
 a_nectar:'花蜜掠奪',a_chameleon_nip:'咬擊',a_chameleon_maul:'花角重擊',a_chameleon_dart:'林間突進',
 part_head_chameleon:'花角',part_arms_chameleon:'肩瓣',part_tail_chameleon:'螺旋尾',part_legs_chameleon:'鉗爪',
 brk_head_chameleon:'取消花粉爆炸',brk_arms_chameleon:'縮窄舌擊範圍',brk_tail_chameleon:'縮小花粉爆炸範圍',
 n_pc_hide:'幻彩鱗片',n_pc_fang:'花瞳利齒',n_pc_horn:'三叉花角',n_pc_blade:'肩瓣',n_pc_tail:'螺旋尾',n_pc_gem:'蜜色眼珠',tro_budcirclet:'花瞳額冠'
});
Object.assign(D.ko,{
 mon_sepia:'묵필갑오징어',m_is:'묵필갑오징어',qs_q58:'해루귀의 등대 아래, 빛나는 먹으로 물길을 그려 먹잇감을 몬다. 붉은 굽이 바깥으로 비켜라. 먹물이 지나간 자리를 따라 들어가 분사구를 노려라.',
 a_inkwash:'먹물 한 획',a_sepia_nip:'부리 쪼기',a_sepia_maul:'다리 내려찍기',a_sepia_dart:'분사 돌진',
 part_head_sepia:'분사구',part_arms_sepia:'붓촉수',part_tail_sepia:'꼬리갑',part_legs_sepia:'걷는다리',
 brk_head_sepia:'먹물 잔류 시간 감소',brk_arms_sepia:'먹물 폭 감소',brk_tail_sepia:'두 번째 굽이 제거',
 n_is_hide:'물결무늬 막',n_is_fang:'묵필 부리',n_is_horn:'나팔 분사구',n_is_blade:'쌍붓촉',n_is_tail:'갈래 꼬리갑',n_is_gem:'야광 먹주머니',tro_inkbrush:'묵빛 쌍비녀'
});
Object.assign(D.en,{
 mon_sepia:'Ink Sepia',m_is:'Ink Sepia',qs_q58:'Beneath the beacon of Tide Atlas, a cuttlefish herds prey with luminous ink. Step outside the red bends. Follow the fading stroke back to its siphon.',
 a_inkwash:'Ink stroke',a_sepia_nip:'Beak jab',a_sepia_maul:'Arm slam',a_sepia_dart:'Jet rush',
 part_head_sepia:'Siphon',part_arms_sepia:'Brush clubs',part_tail_sepia:'Cuttlebone',part_legs_sepia:'Walking arms',
 brk_head_sepia:'Shorter ink surge',brk_arms_sepia:'Narrower stroke',brk_tail_sepia:'No second bend',
 n_is_hide:'Rippled mantle',n_is_fang:'Ink Sepia beak',n_is_horn:'Flared siphon',n_is_blade:'Brush tips',n_is_tail:'Forked cuttlebone',n_is_gem:'Luminous ink sac',tro_inkbrush:'Inkwell hairpins'
});
Object.assign(D['zh-TW'],{
 mon_sepia:'墨筆花枝',m_is:'墨筆花枝',qs_q58:'在海樓龜的燈塔下，牠以發光的墨汁畫出水路，驅趕獵物。避開紅色彎道，沿著墨浪退去的路線逼近，攻擊噴水管。',
 a_inkwash:'一筆潑墨',a_sepia_nip:'尖喙啄擊',a_sepia_maul:'腕足重擊',a_sepia_dart:'噴射突進',
 part_head_sepia:'噴水管',part_arms_sepia:'筆鋒觸腕',part_tail_sepia:'尾甲',part_legs_sepia:'步行腕',
 brk_head_sepia:'墨浪持續時間縮短',brk_arms_sepia:'墨痕變窄',brk_tail_sepia:'取消第二道彎',
 n_is_hide:'波紋外膜',n_is_fang:'花枝喙',n_is_horn:'喇叭噴管',n_is_blade:'雙筆鋒',n_is_tail:'分岔尾甲',n_is_gem:'夜光墨囊',tro_inkbrush:'墨光雙簪'
});
Object.assign(D.ko,{
 mon_quill:'풍금호저',m_gq:'풍금호저',qs_q57:'벼랑산군이 잠든 밤, 빈 꼬리가시에 골바람을 받아 연주한다. 발밑에 붉은 줄이 그어지면 한 걸음 물러나라. 첫 가시가 사라진 자리로 돌아가면 두 줄을 피할 수 있다.',
 a_harrow:'가시 악보',a_quill_nip:'앞니 물기',a_quill_maul:'엎어찍기',a_quill_dart:'갈기 돌진',
 part_head_quill:'쐐기앞니',part_arms_quill:'어깨깃',part_tail_quill:'꼬리피리',part_legs_quill:'갈고리발',
 brk_head_quill:'가시 줄이 얇아짐',brk_arms_quill:'가시 줄이 짧아짐',brk_tail_quill:'두 번째 낙침 제거',
 n_gq_hide:'먹빛 모피',n_gq_fang:'호박빛 이빨',n_gq_horn:'쐐기앞니',n_gq_blade:'어깨깃',n_gq_tail:'꼬리피리',n_gq_gem:'바람 구슬',tro_windcomb:'바람깃 빗관'
});
Object.assign(D.en,{
 mon_quill:'Gale Quill',m_gq:'Gale Quill',qs_q57:'When the Gale Ram sleeps, the porcupine plays the cliff wind through its hollow tail quills. Step back from the red line at your feet. Return to the first row as it fades to slip between the next two.',
 a_harrow:'Quill score',a_quill_nip:'Chisel bite',a_quill_maul:'Belly slam',a_quill_dart:'Crest rush',
 part_head_quill:'Incisors',part_arms_quill:'Mantle quills',part_tail_quill:'Tail pipes',part_legs_quill:'Hooked paws',
 brk_head_quill:'Thinner quill rows',brk_arms_quill:'Shorter quill rows',brk_tail_quill:'Cancels second volley',
 n_gq_hide:'Inky pelt',n_gq_fang:'Amber tooth',n_gq_horn:'Chisel incisor',n_gq_blade:'Mantle quill',n_gq_tail:'Tail pipe',n_gq_gem:'Wind pearl',tro_windcomb:'Windcrest Comb'
});
Object.assign(D['zh-TW'],{
 mon_quill:'風琴豪豬',m_gq:'風琴豪豬',qs_q57:'峭壁山君入睡後，牠用中空的尾刺吹奏山風。腳下出現紅線時退一步，等第一排棘刺消失就回到原位，避開接下來的兩排。',
 a_harrow:'棘刺樂譜',a_quill_nip:'門齒咬擊',a_quill_maul:'伏身重擊',a_quill_dart:'鬃刺突進',
 part_head_quill:'楔形門齒',part_arms_quill:'肩刺',part_tail_quill:'尾笛',part_legs_quill:'鉤爪',
 brk_head_quill:'縮窄棘刺帶',brk_arms_quill:'縮短棘刺帶',brk_tail_quill:'取消第二波落刺',
 n_gq_hide:'墨色毛皮',n_gq_fang:'琥珀牙',n_gq_horn:'楔形門齒',n_gq_blade:'肩刺',n_gq_tail:'尾笛',n_gq_gem:'風珠',tro_windcomb:'風羽梳冠'
});
Object.assign(D.ko,{
 mon_newt:'풀무도롱뇽',m_bn:'풀무도롱뇽',qs_q56:'화산 대장간의 식은 용암관에 둥지를 틀고 풀무의 열기를 마신다. 아가미가 벌어지면 가운데로, 입을 벌리면 옆으로 빠져라. 숨을 고를 때 턱을 노려라.',
 a_bellows:'풀무 숨결',a_newt_nip:'불턱 물기',a_newt_maul:'턱 내려찍기',a_newt_dart:'용암 질주',
 part_head_newt:'분화턱',part_arms_newt:'겉아가미',part_tail_newt:'불지느러미',part_legs_newt:'물갈퀴',
 brk_head_newt:'중앙 불길 폭 감소',brk_arms_newt:'양옆 불길 제거',brk_tail_newt:'숨결 사거리 감소',
 n_bn_hide:'흑요석 반점 가죽',n_bn_fang:'숯빛 이빨',n_bn_horn:'분화턱',n_bn_blade:'겉아가미',n_bn_tail:'불지느러미',n_bn_gem:'용암 진주',tro_fronds:'불꽃 귀관'
});
Object.assign(D.en,{
 mon_newt:'Bellows Newt',m_bn:'Bellows Newt',qs_q56:'It nests in cooled lava tubes below the forge, feeding on the heat of the bellows. Stay in the middle when its gills flare, then sidestep when its jaws open. Strike the jaw as it catches its breath.',
 a_bellows:'Bellows breath',a_newt_nip:'Coal bite',a_newt_maul:'Chin slam',a_newt_dart:'Lava dash',
 part_head_newt:'Vent jaw',part_arms_newt:'Gill fans',part_tail_newt:'Flame fin',part_legs_newt:'Webbed feet',
 brk_head_newt:'Narrows the central flame',brk_arms_newt:'Stops both side flames',brk_tail_newt:'Shortens breath range',
 n_bn_hide:'Obsidian hide',n_bn_fang:'Coal fang',n_bn_horn:'Vent jaw',n_bn_blade:'Gill fan',n_bn_tail:'Flame fin',n_bn_gem:'Lava pearl',tro_fronds:'Fire Frond Circlet'
});
Object.assign(D['zh-TW'],{
 mon_newt:'風箱蠑螈',m_bn:'風箱蠑螈',qs_q56:'棲身在火山鍛冶場下冷卻的熔岩管中，吸取風箱的熱氣。外鰓張開時站中間，張嘴時向側面閃避，趁牠喘氣時攻擊下顎。',
 a_bellows:'風箱吐息',a_newt_nip:'炭牙噬咬',a_newt_maul:'下顎重擊',a_newt_dart:'熔岩突進',
 part_head_newt:'噴火顎',part_arms_newt:'外鰓',part_tail_newt:'火鰭',part_legs_newt:'蹼足',
 brk_head_newt:'縮窄中央火焰',brk_arms_newt:'消除兩側火焰',brk_tail_newt:'縮短吐息射程',
 n_bn_hide:'黑曜斑皮',n_bn_fang:'炭牙',n_bn_horn:'噴火顎',n_bn_blade:'外鰓',n_bn_tail:'火鰭',n_bn_gem:'熔岩珍珠',tro_fronds:'焰羽額冠'
});
Object.assign(D.ko,{
 mon_weevil:'단풍거위벌레',m_lw:'단풍거위벌레',qs_q55:'이끼뿔 사슴이 흔든 나무에서 떨어진 잎을 말아 새끼를 감싼다. 치켜든 앞발 쪽에 잎말이 틈이 보인다. 그 틈을 지나 숙인 머리를 노려라.',
 a_leafroll:'잎말이 굴리기',a_weevil_nip:'주둥이 찍기',a_weevil_maul:'겹가위 내리치기',a_weevil_dart:'잎새 돌진',
 part_head_weevil:'잎재단턱',part_arms_weevil:'겹가위',part_tail_weevil:'꼬리송곳',part_legs_weevil:'갈고리발',
 brk_head_weevil:'잎말이 틈 확대',brk_arms_weevil:'짧은 잎말이 제거',brk_tail_weevil:'잎말이 사거리 감소',
 n_lw_hide:'단풍 딱지날개',n_lw_fang:'청록 갈고리',n_lw_horn:'잎재단턱',n_lw_blade:'겹가위',n_lw_tail:'꼬리송곳',n_lw_gem:'가을 이슬',tro_maple:'단풍 비녀'
});
Object.assign(D.en,{
 mon_weevil:'Scroll Weevil',m_lw:'Scroll Weevil',qs_q55:'It wraps its young in leaves shaken loose by the Moss Stag. Look for a gap on the side of the raised claw. Slip between the rolling leaves and strike the bowed head.',
 a_leafroll:'Rolling scrolls',a_weevil_nip:'Snout stab',a_weevil_maul:'Shear slam',a_weevil_dart:'Canopy rush',
 part_head_weevil:'Leaf cutter',part_arms_weevil:'Shears',part_tail_weevil:'Tail awl',part_legs_weevil:'Hooked feet',
 brk_head_weevil:'Widens the gap',brk_arms_weevil:'Removes the short roll',brk_tail_weevil:'Shortens roll range',
 n_lw_hide:'Maple elytron',n_lw_fang:'Teal hook',n_lw_horn:'Leaf cutter',n_lw_blade:'Shears',n_lw_tail:'Tail awl',n_lw_gem:'Autumn dew',tro_maple:'Maple Hairpin'
});
Object.assign(D['zh-TW'],{
 mon_weevil:'楓葉捲葉象鼻蟲',m_lw:'楓葉捲葉象鼻蟲',qs_q55:'牠用苔角鹿搖落的葉子包裹幼蟲。捲葉之間的缺口就在抬起的前足那一側，穿過缺口後趁牠低頭反擊。',
 a_leafroll:'滾動葉捲',a_weevil_nip:'長吻刺擊',a_weevil_maul:'雙剪重擊',a_weevil_dart:'林間突進',
 part_head_weevil:'裁葉顎',part_arms_weevil:'雙剪',part_tail_weevil:'尾錐',part_legs_weevil:'鉤足',
 brk_head_weevil:'擴大葉捲間隙',brk_arms_weevil:'消除短葉捲',brk_tail_weevil:'縮短葉捲射程',
 n_lw_hide:'紅楓鞘翅',n_lw_fang:'青鉤',n_lw_horn:'裁葉顎',n_lw_blade:'雙剪',n_lw_tail:'尾錐',n_lw_gem:'秋露',tro_maple:'楓葉髮簪'
});
Object.assign(D.ko,{
 mon_shrimp:'뇌관새우',m_ps:'뇌관새우',qs_q54:'물돛망둑과 한 굴을 쓰는 파수꾼. 큰집게가 벌어지면 옆으로 비켜라. 물줄기 끝에서 터지는 횡파는 집게 쪽으로 파고들어 피한다. 딱총집게를 부수면 횡파가 멎는다.',
 a_pistol:'딱총 횡파',a_shrimp_nip:'엇물기',a_shrimp_maul:'집게 망치',a_shrimp_dart:'갯벌 돌진',
 part_head_shrimp:'톱이마뿔',part_arms_shrimp:'딱총집게',part_tail_shrimp:'꼬리부채',part_legs_shrimp:'걷는다리',
 brk_head_shrimp:'물줄기 폭 감소',brk_arms_shrimp:'횡파 차단',brk_tail_shrimp:'횡파 길이 감소',
 n_ps_hide:'비취 등갑',n_ps_fang:'홍옥 턱발',n_ps_horn:'톱이마뿔',n_ps_blade:'딱총집게',n_ps_tail:'꼬리부채',n_ps_gem:'물벼락 진주',tro_prawn:'파수꾼의 진주관'
});
Object.assign(D.en,{
 mon_shrimp:'Pistol Sentinel',m_ps:'Pistol Sentinel',qs_q54:'This sentry shares a burrow with the Sail Goby. Sidestep the jet when the big claw opens, then close in to avoid the crosswave at its tip. Break the piston to stop the wave.',
 a_pistol:'Snap and shear',a_shrimp_nip:'Cross pinch',a_shrimp_maul:'Claw hammer',a_shrimp_dart:'Mudflat dash',
 part_head_shrimp:'Saw horn',part_arms_shrimp:'Piston',part_tail_shrimp:'Tail fan',part_legs_shrimp:'Walking legs',
 brk_head_shrimp:'Narrows the jet',brk_arms_shrimp:'Stops the crosswave',brk_tail_shrimp:'Shortens the crosswave',
 n_ps_hide:'Jade carapace',n_ps_fang:'Ruby maxilliped',n_ps_horn:'Saw horn',n_ps_blade:'Piston',n_ps_tail:'Tail fan',n_ps_gem:'Storm pearl',tro_prawn:'Pearl Coronet'
});
Object.assign(D['zh-TW'],{
 mon_shrimp:'雷管蝦',m_ps:'雷管蝦',qs_q54:'與帆鰭彈塗魚共用洞穴的守衛。巨螯張開時往側面閃避水柱，再貼近巨螯避開水柱末端的橫波。擊碎擊錘就能阻止橫波。',
 a_pistol:'鳴螯橫波',a_shrimp_nip:'交錯夾擊',a_shrimp_maul:'巨螯重錘',a_shrimp_dart:'泥灘突進',
 part_head_shrimp:'鋸額角',part_arms_shrimp:'擊錘',part_tail_shrimp:'尾扇',part_legs_shrimp:'步足',
 brk_head_shrimp:'縮小水柱寬度',brk_arms_shrimp:'阻止橫波',brk_tail_shrimp:'縮短橫波',
 n_ps_hide:'翡翠背甲',n_ps_fang:'紅玉顎足',n_ps_horn:'鋸額角',n_ps_blade:'擊錘',n_ps_tail:'尾扇',n_ps_gem:'雷鳴珍珠',tro_prawn:'守衛珍珠冠'
});
Object.assign(D.ko,{
 mon_penguin:'쇄빙황제',m_rp:'쇄빙황제',qs_q53:'설겸룡의 호수에 돌아온 황제가 빙판을 깨서 물고기를 몬다. 가까우면 옆으로, 멀리선 갈라지는 유빙 사이로 피하라. 날개날을 부수면 얼음이 갈라지기 전에 부서진다.',
 a_calving:'유빙 몰이',a_penguin_pick:'쐐기 쪼기',a_penguin_drop:'얼음 내리찍기',a_penguin_sprint:'빙상 질주',
 part_head_penguin:'쇄빙부리',part_arms_penguin:'날개날',part_tail_penguin:'꼬리키',part_legs_penguin:'물갈퀴',
 brk_head_penguin:'유빙 폭 감소',brk_arms_penguin:'유빙 갈라짐 차단',brk_tail_penguin:'유빙 사거리 감소',
 n_rp_hide:'황제의 솜깃',n_rp_fang:'흑빙 발톱',n_rp_horn:'쇄빙부리',n_rp_blade:'날개날',n_rp_tail:'꼬리키',n_rp_gem:'극광 구슬',tro_austral:'황제의 금빛 볏'
});
Object.assign(D.en,{
 mon_penguin:'Rime Emperor',m_rp:'Rime Emperor',qs_q53:'Back on the Sickle Drake’s lake, the emperor cracks the ice to herd fish. Sidestep up close or slip between the floes at range. Break the wing blades to shatter the ice before it forks.',
 a_calving:'Floe drive',a_penguin_pick:'Pick strike',a_penguin_drop:'Ice hammer',a_penguin_sprint:'Glacier sprint',
 part_head_penguin:'Ice pick',part_arms_penguin:'Wing blades',part_tail_penguin:'Rudder',part_legs_penguin:'Webbed feet',
 brk_head_penguin:'Narrows the floes',brk_arms_penguin:'Stops the fork',brk_tail_penguin:'Shortens floe travel',
 n_rp_hide:'Emperor down',n_rp_fang:'Black ice claw',n_rp_horn:'Ice pick',n_rp_blade:'Wing blade',n_rp_tail:'Rudder',n_rp_gem:'Aurora pearl',tro_austral:'Golden Crownfeathers'
});
Object.assign(D['zh-TW'],{
 mon_penguin:'破冰帝企鵝',m_rp:'破冰帝企鵝',qs_q53:'帝企鵝重返雪鐮龍棲息的冰湖，擊碎冰面驅趕魚群。近處往側面閃，遠處走兩塊浮冰之間的空隙。破壞翼刃可讓浮冰在分岔前碎裂。',
 a_calving:'浮冰驅獵',a_penguin_pick:'冰鑿啄擊',a_penguin_drop:'碎冰重擊',a_penguin_sprint:'冰上疾馳',
 part_head_penguin:'破冰喙',part_arms_penguin:'翼刃',part_tail_penguin:'尾舵',part_legs_penguin:'蹼足',
 brk_head_penguin:'縮小浮冰寬度',brk_arms_penguin:'阻止浮冰分岔',brk_tail_penguin:'縮短浮冰射程',
 n_rp_hide:'帝企鵝絨羽',n_rp_fang:'黑冰爪',n_rp_horn:'破冰喙',n_rp_blade:'翼刃',n_rp_tail:'尾舵',n_rp_gem:'極光珠',tro_austral:'帝王金冠羽'
});
Object.assign(D.ko,{
 mon_fennec:'신루여우',m_mf:'신루여우',qs_q52:'종울토가 떠난 모래길에서 커다란 귀로 발소리를 듣고 신기루를 찍는다. 발가락 네 곳이 터지면 그 자리로 옮겨 발바닥을 피해라. 꼬리를 끊으면 두 번째 발구름이 멎는다.',
 a_spoor:'신기루 발자국',a_fennec_nip:'모래니 물기',a_fennec_dig:'모래 파헤치기',a_fennec_dash:'사구 질주',
 part_head_fennec:'메아리귀',part_arms_fennec:'유리 며느리발톱',part_tail_fennec:'노을꼬리',part_legs_fennec:'뒷발',
 brk_head_fennec:'발자국 크기 감소',brk_arms_fennec:'양끝 발가락 제거',brk_tail_fennec:'발바닥 폭발 차단',
 n_mf_hide:'신루여우 털가죽',n_mf_fang:'모래니',n_mf_horn:'메아리귀',n_mf_blade:'유리 며느리발톱',n_mf_tail:'노을꼬리',n_mf_gem:'신기루 구슬',tro_sunears:'노을 여우귀'
});
Object.assign(D.en,{
 mon_fennec:'Mirage Fox',m_mf:'Mirage Fox',qs_q52:'It listens for footfalls on the old Bell Hare trail and stamps a mirage in the sand. Move onto a spent toe before the pad erupts. Sever its tail to cancel the second stomp.',
 a_spoor:'Mirage Print',a_fennec_nip:'Sandbite',a_fennec_dig:'Sand rake',a_fennec_dash:'Dune sprint',
 part_head_fennec:'Echo ears',part_arms_fennec:'Glass dewclaws',part_tail_fennec:'Sunset brush',part_legs_fennec:'Hind paws',
 brk_head_fennec:'Smaller prints',brk_arms_fennec:'Removes outer toes',brk_tail_fennec:'Stops pad eruption',
 n_mf_hide:'Mirage Fox pelt',n_mf_fang:'Sand fang',n_mf_horn:'Echo ear',n_mf_blade:'Glass dewclaw',n_mf_tail:'Sunset brush',n_mf_gem:'Mirage pearl',tro_sunears:'Sunset Ears'
});
Object.assign(D['zh-TW'],{
 mon_fennec:'蜃影狐',m_mf:'蜃影狐',qs_q52:'牠在鳴鐘兔走過的沙道上豎耳聽聲，踩出巨大的幻影。四枚趾印炸開後，移到剛炸過的位置避開掌印。斬斷尾巴可阻止第二次踩踏。',
 a_spoor:'蜃影足跡',a_fennec_nip:'沙牙咬擊',a_fennec_dig:'掘沙爪',a_fennec_dash:'沙丘疾馳',
 part_head_fennec:'回音耳',part_arms_fennec:'琉璃懸爪',part_tail_fennec:'霞尾',part_legs_fennec:'後足',
 brk_head_fennec:'縮小足印',brk_arms_fennec:'消除兩側趾印',brk_tail_fennec:'阻止掌印爆炸',
 n_mf_hide:'蜃影狐毛皮',n_mf_fang:'沙牙',n_mf_horn:'回音耳',n_mf_blade:'琉璃懸爪',n_mf_tail:'霞尾',n_mf_gem:'蜃景珠',tro_sunears:'晚霞狐耳'
});
Object.assign(D.ko,{
 mon_loom:'파현해마',m_hs:'파현해마',qs_q51:'해루귀가 지나는 물길에 꼬리를 걸고 조류를 뜯어 울린다. 세 줄 사이에서 첫 울림을 피한 뒤 방금 울린 자리로 옮겨라. 현지느러미를 부수면 두 번째 울림이 멎는다.',
 a_arpeggio:'엇갈린 울림',a_loom_nip:'송곳니 찌르기',a_loom_dip:'볏 내리찍기',a_loom_glide:'급류 돌진',
 part_head_loom:'조율니',part_arms_loom:'현지느러미',part_tail_loom:'공명 꼬리',part_legs_loom:'배지느러미',
 brk_head_loom:'울림 폭 감소',brk_arms_loom:'두 번째 울림 차단',brk_tail_loom:'울림 길이 감소',
 n_hs_hide:'파현해마 비늘',n_hs_fang:'파현해마 이빨',n_hs_horn:'조율니',n_hs_blade:'현지느러미',n_hs_tail:'공명 꼬리',n_hs_gem:'해명주',tro_lyre:'물결 하프관'
});
Object.assign(D.en,{
 mon_loom:'Harp Steed',m_hs:'Harp Steed',qs_q51:'It anchors its tail in the wake of Tide Atlas and plucks the current. Stand between the three strings, then step onto a spent one. Break its harp fins to silence the reply.',
 a_arpeggio:'Counterpoint',a_loom_nip:'Tusk jab',a_loom_dip:'Crest slam',a_loom_glide:'Riptide rush',
 part_head_loom:'Tuning tusks',part_arms_loom:'Harp fins',part_tail_loom:'Sounding tail',part_legs_loom:'Pelvic fins',
 brk_head_loom:'Narrower strings',brk_arms_loom:'Silences the reply',brk_tail_loom:'Shorter strings',
 n_hs_hide:'Harp Steed scale',n_hs_fang:'Harp Steed tooth',n_hs_horn:'Tuning tusk',n_hs_blade:'Harp fin',n_hs_tail:'Sounding tail',n_hs_gem:'Song pearl',tro_lyre:'Tidal Lyre'
});
Object.assign(D['zh-TW'],{
 mon_loom:'波弦海馬',m_hs:'波弦海馬',qs_q51:'牠以尾巴攀住海流，在海樓龜身後撥水為琴。先站在三道琴弦之間，再移到剛響過的位置。破壞琴鰭可阻止第二次鳴響。',
 a_arpeggio:'交錯鳴響',a_loom_nip:'獠牙刺擊',a_loom_dip:'冠角重擊',a_loom_glide:'激流突進',
 part_head_loom:'調音牙',part_arms_loom:'琴鰭',part_tail_loom:'共鳴尾',part_legs_loom:'腹鰭',
 brk_head_loom:'縮小弦寬',brk_arms_loom:'阻止第二次鳴響',brk_tail_loom:'縮短琴弦',
 n_hs_hide:'波弦海馬鱗',n_hs_fang:'波弦海馬牙',n_hs_horn:'調音牙',n_hs_blade:'琴鰭',n_hs_tail:'共鳴尾',n_hs_gem:'海鳴珠',tro_lyre:'潮汐琴冠'
});
Object.assign(D.ko,{
 mon_slag:'화로검룡',m_sl:'화로검룡',qs_q50:'쇳불멧돼지가 녹인 광석을 먹고 등판에 열을 모은다. 등판이 벌어지면 붉은 원에서 앞뒤로 벗어나라. 꼬리가 땅을 찍으면 불덩이가 좌우로 갈라진다.',
 a_caldera:'갈라지는 화탄',a_slag_crop:'부리 찍기',a_slag_stamp:'앞발 짓밟기',a_slag_ram:'뿔 돌진',
 part_head_slag:'화로뿔',part_arms_slag:'어깨 쐐기',part_tail_slag:'분화침',part_legs_slag:'뒷다리',
 brk_head_slag:'첫 폭발 범위 감소',brk_arms_slag:'갈라진 불덩이 크기 감소',brk_tail_slag:'화탄 분열 차단',
 n_sl_hide:'화로검룡 가죽',n_sl_fang:'화로검룡 이빨',n_sl_horn:'화로뿔',n_sl_blade:'어깨 쐐기',n_sl_tail:'분화침',n_sl_gem:'용심석',tro_crownfire:'잿불 투구'
});
Object.assign(D.en,{
 mon_slag:'Cinder Spine',m_sl:'Cinder Spine',qs_q50:'It feeds on ore melted by the Forge Boar. When its back plates flare, move forward or back out of the red circle. A tail strike splits the fireball to the left and right.',
 a_caldera:'Splitting cinder',a_slag_crop:'Beak snap',a_slag_stamp:'Forefoot slam',a_slag_ram:'Horn rush',
 part_head_slag:'Kiln horn',part_arms_slag:'Shoulder wedge',part_tail_slag:'Rift spike',part_legs_slag:'Hind legs',
 brk_head_slag:'Shrinks the first blast',brk_arms_slag:'Shrinks the rolling cinders',brk_tail_slag:'Stops the cinder from splitting',
 n_sl_hide:'Cinder Spine hide',n_sl_fang:'Cinder Spine tooth',n_sl_horn:'Kiln horn',n_sl_blade:'Shoulder wedge',n_sl_tail:'Rift spike',n_sl_gem:'Emberheart',tro_crownfire:'Cinder Helm'
});
Object.assign(D['zh-TW'],{
 mon_slag:'熔爐劍龍',m_sl:'熔爐劍龍',qs_q50:'牠以熔鐵野豬熔化的礦石為食，將熱量蓄在背板裡。背板張開時，向前或向後離開紅圈。尾巴擊地時，火球會向左右分裂。',
 a_caldera:'分裂火彈',a_slag_crop:'尖喙啄擊',a_slag_stamp:'前足重踏',a_slag_ram:'犄角突進',
 part_head_slag:'爐角',part_arms_slag:'肩楔',part_tail_slag:'裂地棘',part_legs_slag:'後腿',
 brk_head_slag:'縮小初次爆炸範圍',brk_arms_slag:'縮小分裂後的火球',brk_tail_slag:'阻止火球分裂',
 n_sl_hide:'熔爐劍龍皮',n_sl_fang:'熔爐劍龍牙',n_sl_horn:'爐角',n_sl_blade:'肩楔',n_sl_tail:'裂地棘',n_sl_gem:'熔心石',tro_crownfire:'餘燼盔'
});
Object.assign(D.ko,{
 mon_veil:'삼광카멜레온',m_pv:'삼광카멜레온',qs_q49:'벼랑산군이 몰아낸 구름 사이로 햇살이 비치면 두 눈이 한곳을 겨눈다. 붉은 삼각형 밖에서 기다렸다가 섬광이 꺼지면 안으로 파고들어라. 꼬리의 렌즈가 테두리를 태운다.',
 a_prism:'삼각 섬광',a_veil_snap:'턱 물기',a_veil_slap:'앞발 치기',a_veil_skitter:'바위 질주',
 part_head_veil:'일광볏',part_arms_veil:'집광 비늘',part_tail_veil:'나선 렌즈',part_legs_veil:'뒷발',
 brk_head_veil:'첫 삼각형이 작아짐',brk_arms_veil:'타오르는 테두리가 얇아짐',brk_tail_veil:'테두리 섬광 차단',
 n_pv_hide:'삼광카멜레온 가죽',n_pv_fang:'삼광카멜레온 이빨',n_pv_horn:'일광볏',n_pv_blade:'집광 비늘',n_pv_tail:'나선 렌즈',n_pv_gem:'무지갯돌',tro_sundog:'무리해 왕관'
});
Object.assign(D.en,{
 mon_veil:'Prism Veil',m_pv:'Prism Veil',qs_q49:'When the Gale Ram parts the clouds, both eyes lock on in the sunlight. Wait outside the red triangle. Step inside as soon as the flash fades, before the lens in its tail burns the border.',
 a_prism:'Triangle flash',a_veil_snap:'Jaw snap',a_veil_slap:'Palm slam',a_veil_skitter:'Cliff scramble',
 part_head_veil:'Sun crest',part_arms_veil:'Focusing scales',part_tail_veil:'Spiral lens',part_legs_veil:'Hind feet',
 brk_head_veil:'Shrinks the first triangle',brk_arms_veil:'Narrows the burning border',brk_tail_veil:'Cancels the border flash',
 n_pv_hide:'Prism Veil hide',n_pv_fang:'Prism Veil tooth',n_pv_horn:'Sun crest',n_pv_blade:'Focusing scale',n_pv_tail:'Spiral lens',n_pv_gem:'Iris stone',tro_sundog:'Sun Dog Tiara'
});
Object.assign(D['zh-TW'],{
 mon_veil:'三光變色龍',m_pv:'三光變色龍',qs_q49:'風嶺巨羊驅散雲霧，陽光灑落時，變色龍的雙眼就會鎖定獵物。先在紅色三角形外等候，閃光一消失就衝進去，尾部的透鏡隨即會燒灼外框。',
 a_prism:'三角閃光',a_veil_snap:'咬擊',a_veil_slap:'前掌猛拍',a_veil_skitter:'攀岩疾奔',
 part_head_veil:'日光冠',part_arms_veil:'聚光鱗',part_tail_veil:'螺旋透鏡',part_legs_veil:'後足',
 brk_head_veil:'縮小第一次閃光的三角形',brk_arms_veil:'縮窄燃燒的外框',brk_tail_veil:'阻止外框閃光',
 n_pv_hide:'三光變色龍皮',n_pv_fang:'三光變色龍牙',n_pv_horn:'日光冠',n_pv_blade:'聚光鱗',n_pv_tail:'螺旋透鏡',n_pv_gem:'虹彩石',tro_sundog:'幻日冠'
});
Object.assign(D.ko,{
 mon_mole:'별코굴착수',m_st:'별코굴착수',qs_q48:'두 갈퀴가 들리면 고랑 사이에 섰다가, 꼬리를 들 때 옆으로 빠져라. 별코를 땅에 대면 양옆에서 광맥이 맞물린다. 코앞으로 파고들어 탐맥관을 깨라.',
 a_furrow:'광맥 뒤집기',a_mole_nip:'앞니 물기',a_mole_heave:'흙 퍼올리기',a_mole_drill:'굴착 돌진',
 part_head_mole:'탐맥관',part_arms_mole:'수정 갈퀴',part_tail_mole:'울림추',part_legs_mole:'뒷발',
 brk_head_mole:'가로 광맥 차단·가까운 분출 억제',brk_arms_mole:'고랑·가로 광맥 축소, 옆 갈퀴 차단',brk_tail_mole:'가운데 광맥·뒤쪽 꼬리찍기 차단',
 n_st_hide:'별코굴착수 모피',n_st_fang:'별코굴착수 앞니',n_st_horn:'탐맥관',n_st_blade:'수정 갈퀴',n_st_tail:'울림추',n_st_gem:'별심석',tro_lodestar:'길잡이별 이마띠'
});
Object.assign(D.en,{
 mon_mole:'Star Mole',m_st:'Star Mole',qs_q48:'Stand between the claws, then sidestep when the bell rises. When the nose touches down, two ridges pinch from the sides. Close in and break the crest.',
 a_furrow:'Upturned vein',a_mole_nip:'Incisor snap',a_mole_heave:'Earth heave',a_mole_drill:'Boring rush',
 part_head_mole:'Survey crest',part_arms_mole:'Quartz rakes',part_tail_mole:'Chime',part_legs_mole:'Hind paws',
 brk_head_mole:'Stops the crosscut and near eruptions',brk_arms_mole:'Narrows the seams and stops side rakes',brk_tail_mole:'Stops the central seam and rear slam',
 n_st_hide:'Star Mole pelt',n_st_fang:'Star Mole incisor',n_st_horn:'Survey crest',n_st_blade:'Quartz rake',n_st_tail:'Chime',n_st_gem:'Starseed',tro_lodestar:'Lodestar Circlet'
});
Object.assign(D['zh-TW'],{
 mon_mole:'星鼻掘地獸',m_st:'星鼻掘地獸',qs_q48:'雙爪抬起時站在溝間，尾錘舉起時往側邊閃。星鼻貼地時，兩側礦脈會向內夾擊。向前切入擊破探礦冠。',
 a_furrow:'礦脈翻湧',a_mole_nip:'門牙咬擊',a_mole_heave:'掀土',a_mole_drill:'鑽地突進',
 part_head_mole:'探礦冠',part_arms_mole:'水晶耙爪',part_tail_mole:'共鳴錘',part_legs_mole:'後足',
 brk_head_mole:'阻止橫向夾擊與近處噴發',brk_arms_mole:'礦脈變窄，阻止側爪橫掃',brk_tail_mole:'阻止中央礦脈與後方尾擊',
 n_st_hide:'星鼻掘地獸毛皮',n_st_fang:'星鼻掘地獸門牙',n_st_horn:'探礦冠',n_st_blade:'水晶耙爪',n_st_tail:'共鳴錘',n_st_gem:'星心石',tro_lodestar:'引路星額飾'
});
Object.assign(D.ko,{
 mon_goby:'물돛망둑',m_sg:'물돛망둑',qs_q47:'큰 거품이 터지면 그 자리로 돌아와라. 노꼬리를 들고 원 셋을 잇는 역조는 먼 곳부터 터진다. 옆으로 빠져 마지막 물보라 뒤 턱을 노려라.',
 a_spawnfoam:'세 갈래 물거품',a_goby_snap:'갯니 물기',a_goby_slap:'펄 물살치기',a_goby_skip:'물수제비 돌진',
 part_head_goby:'거품 부리',part_arms_goby:'가슴지느러미 가시',part_tail_goby:'노꼬리',part_legs_goby:'배지느러미',
 brk_head_goby:'큰 거품·물기·돌진 범위 감소',brk_arms_goby:'양옆 거품·지느러미 치기 차단',brk_tail_goby:'먼 거품·역조·꼬리치기 차단',
 n_sg_hide:'물돛망둑 비늘',n_sg_fang:'물돛망둑 갯니',n_sg_horn:'거품 부리',n_sg_blade:'가슴지느러미 가시',n_sg_tail:'노꼬리',n_sg_gem:'밀물 진주',tro_tidefin:'밀물 진주관'
});
Object.assign(D.en,{
 mon_goby:'Sail Goby',m_sg:'Sail Goby',qs_q47:'Step back into the first burst to avoid the split. A raised paddle draws three pools in a line, far to near. Sidestep and punish the jaw after the last splash.',
 a_spawnfoam:'Split tide',a_goby_snap:'Reef snap',a_goby_slap:'Mud surge',a_goby_skip:'Skip rush',
 part_head_goby:'Foam bill',part_arms_goby:'Fin spurs',part_tail_goby:'Paddle tail',part_legs_goby:'Pelvic fins',
 brk_head_goby:'Shrinks the burst, bite and rush',brk_arms_goby:'Stops side bubbles and fin slaps',brk_tail_goby:'Stops the far bubble, backwash and tail slap',
 n_sg_hide:'Sail Goby scale',n_sg_fang:'Sail Goby tooth',n_sg_horn:'Foam bill',n_sg_blade:'Fin spur',n_sg_tail:'Paddle tail',n_sg_gem:'Tidal pearl',tro_tidefin:'Tidal Pearl Crown'
});
Object.assign(D['zh-TW'],{
 mon_goby:'帆鰭彈塗魚',m_sg:'帆鰭彈塗魚',qs_q47:'大泡破裂後回到原處避開分裂的泡沫。槳尾抬起，三圈連線時會由遠而近爆開。側閃，等最後一道水花過後再打下顎。',
 a_spawnfoam:'三分潮沫',a_goby_snap:'礁牙咬擊',a_goby_slap:'泥潮拍擊',a_goby_skip:'水漂突進',
 part_head_goby:'泡沫喙',part_arms_goby:'胸鰭刺',part_tail_goby:'槳尾',part_legs_goby:'腹鰭',
 brk_head_goby:'縮小大泡、咬擊與突進範圍',brk_arms_goby:'阻止兩側小泡與鰭擊',brk_tail_goby:'阻止遠處小泡、逆流與甩尾',
 n_sg_hide:'帆鰭彈塗魚鱗',n_sg_fang:'帆鰭彈塗魚牙',n_sg_horn:'泡沫喙',n_sg_blade:'胸鰭刺',n_sg_tail:'槳尾',n_sg_gem:'漲潮珍珠',tro_tidefin:'潮珠冠'
});
Object.assign(D.ko,{
 mon_eater:'호박핥개',m_ae:'호박핥개',qs_q46:'송진실은 옆으로 피하고, 앞발을 든 쪽으로 휘어 돌아올 때 안으로 파고들어라. 회수 뒤나 분노 중 실을 크게 휘두르면 코밑이 안전하다.',
 a_resin:'송진실 낚아채기',a_eater_hook:'갈고리 긁기',a_eater_dig:'송진 훑기',a_eater_run:'코밀이 돌진',
 part_head_eater:'호박 콧날',part_arms_eater:'송진 갈고리',part_tail_eater:'수액솔 꼬리',part_legs_eater:'뒷다리',
 brk_head_eater:'직선 송진실·코밀이 폭 감소',brk_arms_eater:'회수 폭 감소·옆갈퀴와 실 휘두르기 차단',brk_tail_eater:'실 회수·꼬리치기 차단',
 n_ae_hide:'호박핥개 갈기',n_ae_fang:'호박핥개 코뼈',n_ae_horn:'호박 콧날',n_ae_blade:'송진 갈고리',n_ae_tail:'수액솔 꼬리',n_ae_gem:'봉인된 여왕개미',tro_copal:'송진실 머리띠'
});
Object.assign(D.en,{
 mon_eater:'Amber Eater',m_ae:'Amber Eater',qs_q46:'Sidestep the resin cast, then cut inside the returning loop on the raised paw’s side. After a return or in a rage, slip under its snout to escape the wide sweep.',
 a_resin:'Resin cast',a_eater_hook:'Hook rake',a_eater_dig:'Resin rake',a_eater_run:'Snout rush',
 part_head_eater:'Amber ridge',part_arms_eater:'Resin hooks',part_tail_eater:'Sap brush',part_legs_eater:'Hind legs',
 brk_head_eater:'Narrows the cast and snout rush',brk_arms_eater:'Narrows the return and stops side hooks and filament sweeps',brk_tail_eater:'Stops the return and brush slap',
 n_ae_hide:'Amber Eater mane',n_ae_fang:'Amber Eater nasal bone',n_ae_horn:'Amber ridge',n_ae_blade:'Resin hook',n_ae_tail:'Sap brush',n_ae_gem:'Queen ant in amber',tro_copal:'Copal Fillet'
});
Object.assign(D['zh-TW'],{
 mon_eater:'琥珀食蟻獸',m_ae:'琥珀食蟻獸',qs_q46:'側閃松脂絲，趁絲往抬爪側彎回時切入。收絲後或暴怒時若大幅橫掃，躲進鼻下即可。',
 a_resin:'松脂絲回鉤',a_eater_hook:'鉤爪撕抓',a_eater_dig:'刮脂',a_eater_run:'長吻突進',
 part_head_eater:'琥珀鼻刃',part_arms_eater:'松脂鉤爪',part_tail_eater:'樹液刷尾',part_legs_eater:'後腿',
 brk_head_eater:'縮小直射與鼻衝範圍',brk_arms_eater:'縮小回勾範圍，阻止側爪與甩絲',brk_tail_eater:'阻止回勾與甩尾',
 n_ae_hide:'琥珀食蟻獸鬃毛',n_ae_fang:'琥珀食蟻獸鼻骨',n_ae_horn:'琥珀鼻刃',n_ae_blade:'松脂鉤爪',n_ae_tail:'樹液刷尾',n_ae_gem:'琥珀中的蟻后',tro_copal:'松脂絲頭帶'
});
Object.assign(D.ko,{
 mon_owl:'눈처마부엉이',m_do:'눈처마부엉이',qs_q45:'눈보라는 푸른 날개 그늘에서 피하고, 붉어지면 중앙으로 돌아와라. 눈처마 뒤나 분노 중 양쪽 눈벽이 좁혀 오면 한쪽을 뚫고 굴러라.',
 a_eaves:'무너지는 눈처마',a_owl_peck:'부리 쪼기',a_owl_slam:'눈깃 치기',a_owl_glide:'설원 활공',
 part_head_owl:'얼음 눈썹',part_arms_owl:'처마깃',part_tail_owl:'눈부채꼬리',part_legs_owl:'갈고리발',
 brk_head_owl:'정면 눈보라 폭 감소',brk_arms_owl:'바깥 눈보라·옆날개 치기·눈벽 차단',brk_tail_owl:'그늘의 낙설·뒤꼬리 치기 차단',
 n_do_hide:'눈처마부엉이 솜깃',n_do_fang:'눈처마부엉이 부리',n_do_horn:'얼음 눈썹',n_do_blade:'처마깃',n_do_tail:'눈부채꼬리',n_do_gem:'설야의 동공',tro_snowtuft:'설야 귀깃관'
});
Object.assign(D.en,{
 mon_owl:'Drift Owl',m_do:'Drift Owl',qs_q45:'Shelter in blue, then return to the middle when it turns red. After the cornice falls or in a rage, roll through either closing wall of snow.',
 a_eaves:'Falling cornice',a_owl_peck:'Hooked peck',a_owl_slam:'Snowplume strike',a_owl_glide:'Snow glide',
 part_head_owl:'Ice brow',part_arms_owl:'Cornice quills',part_tail_owl:'Snow fan',part_legs_owl:'Talons',
 brk_head_owl:'Narrows the middle squall',brk_arms_owl:'Stops outer squalls, wing strikes and closing walls',brk_tail_owl:'Stops falling snow in the shadows and tail strikes',
 n_do_hide:'Drift Owl down',n_do_fang:'Drift Owl beak',n_do_horn:'Ice brow',n_do_blade:'Cornice quill',n_do_tail:'Snow fan',n_do_gem:'Winter night eye',tro_snowtuft:'Night Tuft Crown'
});
Object.assign(D['zh-TW'],{
 mon_owl:'雪簷鴞',m_do:'雪簷鴞',qs_q45:'躲進藍色翼影，轉紅時切回中央。雪簷崩落後或暴怒時，往任一側翻滾穿過夾擊的雪牆。',
 a_eaves:'雪簷崩落',a_owl_peck:'鉤喙啄擊',a_owl_slam:'雪羽拍擊',a_owl_glide:'雪原滑翔',
 part_head_owl:'冰眉',part_arms_owl:'雪簷羽',part_tail_owl:'雪扇尾',part_legs_owl:'鉤爪',
 brk_head_owl:'縮窄正面風雪',brk_arms_owl:'阻止外側風雪、側翼拍擊與雪牆',brk_tail_owl:'阻止翼影落雪與尾擊',
 n_do_hide:'雪簷鴞絨羽',n_do_fang:'雪簷鴞喙',n_do_horn:'冰眉',n_do_blade:'雪簷羽',n_do_tail:'雪扇尾',n_do_gem:'雪夜之瞳',tro_snowtuft:'雪夜耳羽冠'
});
Object.assign(D.ko,{
 mon_cobra:'사금코브라',m_sun:'사금코브라',qs_q44:'빛은 앞, 양옆, 뒤 순서다. 해시계 직후나 분노 중 금빛 부채가 돌면 안쪽 그늘로 파고들어 목주름을 깨라.',
 a_sundial:'불볕 해시계',a_cobra_fang:'송곳 물기',a_cobra_slam:'사금 휘두르기',a_cobra_glide:'모래 질주',
 part_head_cobra:'금관뿔',part_arms_cobra:'눈무늬 목주름',part_tail_cobra:'방울꼬리',part_legs_cobra:'똬리',
 brk_head_cobra:'정면 빛과 찍기 폭 감소',brk_arms_cobra:'측면 공격·회전광 차단',brk_tail_cobra:'후방 빛·방울치기 차단',
 n_sun_hide:'사금코브라 허물',n_sun_fang:'사금코브라 송곳니',n_sun_horn:'금관뿔',n_sun_blade:'눈무늬 목주름',n_sun_tail:'방울꼬리',n_sun_gem:'한낮의 눈',tro_suneye:'태양눈 이마장식'
});
Object.assign(D.en,{
 mon_cobra:'Sun Cobra',m_sun:'Sun Cobra',qs_q44:'Flares strike front, sides, then rear. After the sundial or in a rage, slip inside the sweeping golden fan and break the hood.',
 a_sundial:'Scorching sundial',a_cobra_fang:'Fang snap',a_cobra_slam:'Gold-dust sweep',a_cobra_glide:'Sand dash',
 part_head_cobra:'Diadem',part_arms_cobra:'Eyed hood',part_tail_cobra:'Rattle',part_legs_cobra:'Coils',
 brk_head_cobra:'Narrows the front flare and slam',brk_arms_cobra:'Stops flank attacks and the sweeping ray',brk_tail_cobra:'Stops the rear flare and rattle strike',
 n_sun_hide:'Sun Cobra skin',n_sun_fang:'Sun Cobra fang',n_sun_horn:'Gilded horn',n_sun_blade:'Eyed hood',n_sun_tail:'Rattle',n_sun_gem:'Eye of noon',tro_suneye:'Sun Eye Circlet'
});
Object.assign(D['zh-TW'],{
 mon_cobra:'砂金眼鏡蛇',m_sun:'砂金眼鏡蛇',qs_q44:'日光依序灼燒前方、兩側與後方。日晷結束後或暴怒時，鑽進金光掃不到的內圈，擊破頸褶。',
 a_sundial:'烈日之晷',a_cobra_fang:'尖牙咬擊',a_cobra_slam:'砂金揮擊',a_cobra_glide:'沙地突進',
 part_head_cobra:'金冠角',part_arms_cobra:'眼紋頸褶',part_tail_cobra:'響尾',part_legs_cobra:'蛇身',
 brk_head_cobra:'縮小前方日光與重擊範圍',brk_arms_cobra:'阻止側擊與旋轉光束',brk_tail_cobra:'阻止後方日光與響尾擊',
 n_sun_hide:'砂金蛇蛻',n_sun_fang:'砂金蛇牙',n_sun_horn:'金冠角',n_sun_blade:'眼紋頸褶',n_sun_tail:'響尾',n_sun_gem:'正午之眼',tro_suneye:'日眼額飾'
});
Object.assign(D.ko,{
 mon_shark:'잿귀상어',m_kh:'잿귀상어',qs_q43:'불벽은 가운데로 피하라. 압착 직후나 분노 중 머리 양끝이 금빛으로 찍히면, 가운데가 터지기 전에 찍힌 자리로 옮겨 쐐기돌을 깨라.',
 a_press:'불가마 압착',a_shark_fang:'톱니 물기',a_shark_slam:'잿더미 찍기',a_shark_glide:'잿더미 활주',
 part_head_shark:'쐐기돌',part_arms_shark:'가슴날',part_tail_shark:'갈래꼬리',part_legs_shark:'배지느러미',
 brk_head_shark:'찍기 폭 감소·중앙 분출 차단',brk_arms_shark:'불벽과 측면 베기 차단',brk_tail_shark:'후방 분출과 꼬리 찍기 차단',
 n_kh_hide:'잿귀상어 가죽',n_kh_fang:'잿귀상어 톱니',n_kh_horn:'쐐기돌',n_kh_blade:'가슴날',n_kh_tail:'갈래꼬리',n_kh_gem:'화구의 눈',tro_smokeglass:'흑요 망치관'
});
Object.assign(D.en,{
 mon_shark:'Kiln Hammerhead',m_kh:'Kiln Hammerhead',qs_q43:'Slip between the closing walls. After a press or in a rage, watch for twin gold marks. Step onto a spent mark before the middle erupts and break the wedge.',
 a_press:'Kiln press',a_shark_fang:'Saw bite',a_shark_slam:'Ash slam',a_shark_glide:'Ash slide',
 part_head_shark:'Wedge',part_arms_shark:'Fin blades',part_tail_shark:'Forked tail',part_legs_shark:'Pelvic fins',
 brk_head_shark:'Narrows strikes and stops the central vent',brk_arms_shark:'Stops walls and fin cuts',brk_tail_shark:'Stops rear jets and tail slams',
 n_kh_hide:'Kiln shark skin',n_kh_fang:'Saw tooth',n_kh_horn:'Hammer wedge',n_kh_blade:'Fin blade',n_kh_tail:'Forked tail',n_kh_gem:'Caldera eye',tro_smokeglass:'Obsidian Hammer Crown'
});
Object.assign(D['zh-TW'],{
 mon_shark:'灰燼雙髻鯊',m_kh:'灰燼雙髻鯊',qs_q43:'從火牆中間穿過。夾擊後或暴怒時，若槌頭兩端亮起金光，等槌落下再移到落點，避開中央噴發並擊破楔石。',
 a_press:'熔爐夾擊',a_shark_fang:'鋸齒撕咬',a_shark_slam:'灰燼重擊',a_shark_glide:'滑灰衝刺',
 part_head_shark:'楔石',part_arms_shark:'胸鰭刃',part_tail_shark:'叉尾',part_legs_shark:'腹鰭',
 brk_head_shark:'縮小槌擊範圍並阻止中央噴發',brk_arms_shark:'阻止火牆與側斬',brk_tail_shark:'阻止後方噴發與尾擊',
 n_kh_hide:'灰燼鯊皮',n_kh_fang:'鋸齒鯊牙',n_kh_horn:'楔石',n_kh_blade:'胸鰭刃',n_kh_tail:'叉尾',n_kh_gem:'火口之眼',tro_smokeglass:'黑曜槌冠'
});
Object.assign(D.ko,{
 mon_mandrill:'북채원',m_sm:'북채원',qs_q42:'두 고리는 속에 섰다가 첫 박이 끝나면 테두리로 옮겨라. 한 주먹에 금빛 이중 테가 뜨면 반대다. 찍은 자리로 돌아와 북영지를 깨라.',
 a_drum:'포자 두드림',a_mandrill_fang:'송곳니 물기',a_mandrill_slam:'포자 찍기',a_mandrill_crawl:'네발 돌진',
 part_head_mandrill:'붉은 볏',part_arms_mandrill:'북영지',part_tail_mandrill:'고사리 꼬리',part_legs_mandrill:'뒷발',
 brk_head_mandrill:'고리 바깥 폭 감소',brk_arms_mandrill:'안쪽 폭발과 한 손 찍기 차단',brk_tail_mandrill:'후방 포자와 꼬리 찍기 차단',
 n_sm_hide:'북채원 모피',n_sm_fang:'북채원 송곳니',n_sm_horn:'붉은 볏 조각',n_sm_blade:'북영지',n_sm_tail:'고사리 꼬리',n_sm_gem:'숲의 맥박',tro_bracket:'영지 부채관'
});
Object.assign(D.en,{
 mon_mandrill:'Spore Mandrill',m_sm:'Spore Mandrill',qs_q42:'Start inside either ring and step onto its spent rim. A golden double rim around one fist reverses it: step back into the impact and break the bracket.',
 a_drum:'Spore drums',a_mandrill_fang:'Fang bite',a_mandrill_slam:'Spore slam',a_mandrill_crawl:'Knuckle rush',
 part_head_mandrill:'Red crest',part_arms_mandrill:'Drum brackets',part_tail_mandrill:'Fern tail',part_legs_mandrill:'Hind feet',
 brk_head_mandrill:'Rims shrink',brk_arms_mandrill:'Stops core bursts and single fists',brk_tail_mandrill:'Stops rear spores and tail slams',
 n_sm_hide:'Mandrill pelt',n_sm_fang:'Mandrill fang',n_sm_horn:'Red crest shard',n_sm_blade:'Drum bracket',n_sm_tail:'Fern tail',n_sm_gem:'Forest pulse',tro_bracket:'Bracket fan crown'
});
Object.assign(D['zh-TW'],{
 mon_mandrill:'靈芝鼓魈',m_sm:'靈芝鼓魈',qs_q42:'雙環先站圈內，再走到外緣。若單拳出現金色雙邊，順序就反過來：等拳落下再切回中心，打破鼓靈芝。',
 a_drum:'孢子雙鼓',a_mandrill_fang:'獠牙咬擊',a_mandrill_slam:'孢子重擊',a_mandrill_crawl:'四足猛衝',
 part_head_mandrill:'紅冠',part_arms_mandrill:'鼓靈芝',part_tail_mandrill:'蕨尾',part_legs_mandrill:'後足',
 brk_head_mandrill:'外環縮小',brk_arms_mandrill:'阻止中心爆發與單拳重擊',brk_tail_mandrill:'阻止後方孢子與尾擊',
 n_sm_hide:'鼓魈毛皮',n_sm_fang:'鼓魈獠牙',n_sm_horn:'紅冠碎片',n_sm_blade:'鼓靈芝',n_sm_tail:'蕨尾',n_sm_gem:'森林脈搏',tro_bracket:'靈芝扇冠'
});
Object.assign(D.ko,{
 mon_caiman:'뇌전악어',m_vc:'뇌전악어',qs_q41:'붉은 물길 사이로 비켜라. 번개 직후나 분노 중에는 턱을 닫고 돛이 기운 쪽으로 전류를 흘린다. 반대쪽으로 피하거나 턱 앞으로 되돌아가라.',
 a_fork:'갈래 번개',a_caiman_fang:'악어턱',a_caiman_slam:'수렁 내리찍기',a_caiman_crawl:'급류 돌진',
 part_head_caiman:'쌍뿔',part_arms_caiman:'전극 발톱',part_tail_caiman:'꼬리돛',part_legs_caiman:'뒷발',
 brk_head_caiman:'정면 먼 물길 차단',brk_arms_caiman:'측면 발톱과 물기 후 방전 차단',brk_tail_caiman:'꼬리 찍기와 후방 방전 차단',
 n_vc_hide:'뇌전악어 가죽',n_vc_fang:'뇌전악어 이빨',n_vc_horn:'쌍뿔 조각',n_vc_blade:'전극 발톱',n_vc_tail:'꼬리돛',n_vc_gem:'늪의 섬광',tro_stormfin:'뇌광 지느러미관'
});
Object.assign(D.en,{
 mon_caiman:'Volt Caiman',m_vc:'Volt Caiman',qs_q41:'Stand between red channels. After lightning or in a rage, its bite sends a current toward the tilted sail. Dodge the other way or step back in after the snap.',
 a_fork:'Forked lightning',a_caiman_fang:'Jaw snap',a_caiman_slam:'Mire slam',a_caiman_crawl:'Torrent rush',
 part_head_caiman:'Twin horns',part_arms_caiman:'Arc claws',part_tail_caiman:'Tail sail',part_legs_caiman:'Hind feet',
 brk_head_caiman:'Far centre channel cut',brk_arms_caiman:'Stops side rakes and lateral currents',brk_tail_caiman:'Stops tail slams and rear discharges',
 n_vc_hide:'Caiman hide',n_vc_fang:'Caiman tooth',n_vc_horn:'Twin horn shard',n_vc_blade:'Arc claw',n_vc_tail:'Tail sail',n_vc_gem:'Marsh flash',tro_stormfin:'Stormfin crown'
});
Object.assign(D['zh-TW'],{
 mon_caiman:'雷帆鱷',m_vc:'雷帆鱷',qs_q41:'避開紅色水道。放電後或暴怒時，牠咬合後會向背帆傾斜的一側傳電。往反方向閃，或等巨顎合上再切回去。',
 a_fork:'岔流閃電',a_caiman_fang:'巨顎咬擊',a_caiman_slam:'泥沼重擊',a_caiman_crawl:'激流突進',
 part_head_caiman:'雙角',part_arms_caiman:'電極爪',part_tail_caiman:'尾帆',part_legs_caiman:'後足',
 brk_head_caiman:'阻斷正前方遠處水道',brk_arms_caiman:'阻止側爪與側向放電',brk_tail_caiman:'阻止尾擊與後方放電',
 n_vc_hide:'雷帆鱷皮',n_vc_fang:'雷帆鱷牙',n_vc_horn:'雙角碎片',n_vc_blade:'電極爪',n_vc_tail:'尾帆',n_vc_gem:'澤中閃光',tro_stormfin:'雷光鰭冠'
});
Object.assign(D.ko,{
 mon_sickle:'설겸룡',m_sd:'설겸룡',qs_q39:'빙판은 터진 칸으로 옮겨 피하라. 첫 줄 가운데에 머물거나 녀석이 분노하면 십자로 얼음을 가른다. 붉은 선을 비킨 뒤 푸른 가로선에서 벗어나라.',
 a_floe:'갈라지는 빙판',a_sickle_fang:'갈고리 물기',a_sickle_slam:'쌍낫 찍기',a_sickle_crawl:'눈보라 질주',
 part_head_sickle:'불꽃볏',part_arms_sickle:'얼음낫',part_tail_sickle:'서리깃',part_legs_sickle:'뒷발',
 brk_head_sickle:'가장 먼 줄 해제',brk_arms_sickle:'옆걸기·두 번째 낫 차단',brk_tail_sickle:'가까운 줄·뒤깃치기 차단',
 n_sd_hide:'설겸룡 솜깃',n_sd_fang:'설겸룡 송곳니',n_sd_horn:'불꽃볏 조각',n_sd_blade:'얼음낫',n_sd_tail:'서리깃',n_sd_gem:'얼어붙은 새벽',tro_frostcomb:'서리볏 관'
});
Object.assign(D.en,{
 mon_sickle:'Sickle Drake',m_sd:'Sickle Drake',qs_q39:'Step onto spent ice to dodge the second burst. A crosscut follows if you linger at the near centre or enrage the drake. Sidestep the red cut, then move off the blue crosscut.',
 a_floe:'Splitting floes',a_sickle_fang:'Hook bite',a_sickle_slam:'Twin sickles',a_sickle_crawl:'Snow rush',
 part_head_sickle:'Flame crest',part_arms_sickle:'Ice sickles',part_tail_sickle:'Frost plumes',part_legs_sickle:'Hind feet',
 brk_head_sickle:'Far row cleared',brk_arms_sickle:'Stops hooks and the second cut',brk_tail_sickle:'Clears the near row and stops tail strikes',
 n_sd_hide:'Drake down',n_sd_fang:'Sickle Drake fang',n_sd_horn:'Flame crest shard',n_sd_blade:'Ice sickle',n_sd_tail:'Frost plume',n_sd_gem:'Frozen dawn',tro_frostcomb:'Frostcomb crown'
});
Object.assign(D['zh-TW'],{
 mon_sickle:'雪鐮龍',m_sd:'雪鐮龍',qs_q39:'移到已爆裂的冰格躲開第二擊。停在近排中央或惹怒雪鐮龍時，牠會劃出十字，側身閃開紅線，再離開藍色橫線。',
 a_floe:'碎裂冰原',a_sickle_fang:'鉤喙咬擊',a_sickle_slam:'雙鐮重擊',a_sickle_crawl:'暴雪衝刺',
 part_head_sickle:'焰冠',part_arms_sickle:'冰鐮',part_tail_sickle:'霜羽',part_legs_sickle:'後腳',
 brk_head_sickle:'移除最遠一排',brk_arms_sickle:'阻止側鉤與第二鐮',brk_tail_sickle:'移除近排並阻止尾擊',
 n_sd_hide:'雪鐮龍絨羽',n_sd_fang:'雪鐮龍獠牙',n_sd_horn:'焰冠碎片',n_sd_blade:'冰鐮',n_sd_tail:'霜羽',n_sd_gem:'凍結黎明',tro_frostcomb:'霜羽焰冠'
});
Object.assign(D.ko,{
 mon_scarab:'화포 풍뎅이',m_cs:'화포 풍뎅이',qs_q40:'화포 풍뎅이가 불타는 알을 퍼붓는 용암 들판이다. 포신 뒤를 피하고 알 사이로 파고들어라. 포격 직후나 분노했을 때는 두 앞발이 떨어진 뒤 가운데를 뿔로 퍼 올린다.',
 a_brood:'알 포격',a_scarab_gore:'뿔 들이받기',a_scarab_slam:'앞발 내려찍기',a_scarab_ram:'뿔 돌진',
 part_head_scarab:'코뿔',part_arms_scarab:'가시 앞발',part_tail_scarab:'꽁무니 포신',part_legs_scarab:'다리',
 brk_head_scarab:'알 폭발 지연·연속 뿔치기 차단',brk_arms_scarab:'양발 찍기와 옆긁기 차단',brk_tail_scarab:'알 하나 줄고 뒤 폭발 멎음',
 n_cs_hide:'흑요 겉날개',n_cs_fang:'화포 풍뎅이 턱',n_cs_horn:'코뿔 조각',n_cs_blade:'가시 앞발',n_cs_tail:'포신 파편',n_cs_gem:'불씨 알',tro_magmahorn:'용암뿔 관',
 brood_hint:'포신이 들렸다! 붉은 원에서 벗어나고 뒤에 서지 마라'
});
Object.assign(D.en,{
 mon_scarab:'Cannon Scarab',m_cs:'Cannon Scarab',qs_q40:'Dodge the rear blast and slip between the eggs. After a volley or in a rage, the beetle plants both claws, then scoops up the ground between them with its horn.',
 a_brood:'Brood volley',a_scarab_gore:'Horn gore',a_scarab_slam:'Foreleg slam',a_scarab_ram:'Horn charge',
 part_head_scarab:'Horn',part_arms_scarab:'Spiked forelegs',part_tail_scarab:'Rear cannon',part_legs_scarab:'Legs',
 brk_head_scarab:'Slows fuses and stops the follow-up scoop',brk_arms_scarab:'Stops twin digs and side rakes',brk_tail_scarab:'One egg fewer, no back blast',
 n_cs_hide:'Obsidian wing case',n_cs_fang:'Cannon Scarab mandible',n_cs_horn:'Horn shard',n_cs_blade:'Spiked foreleg',n_cs_tail:'Barrel fragment',n_cs_gem:'Ember egg',tro_magmahorn:'Magma horn circlet',
 brood_hint:'The barrel is up! Leave the red circles and keep out from behind it'
});
Object.assign(D['zh-TW'],{
 mon_scarab:'火砲金龜',m_cs:'火砲金龜',qs_q40:'避開尾砲爆風，從火卵之間切入。砲擊後或暴怒時，牠會先砸下雙爪，再用角挑起中央的獵人。',
 a_brood:'卵砲齊射',a_scarab_gore:'犄角頂撞',a_scarab_slam:'前足重擊',a_scarab_ram:'犄角衝鋒',
 part_head_scarab:'犄角',part_arms_scarab:'棘刺前足',part_tail_scarab:'尾部砲管',part_legs_scarab:'腳',
 brk_head_scarab:'延遲卵爆炸並阻止追擊上挑',brk_arms_scarab:'阻止雙爪重擊與側掃',brk_tail_scarab:'少一顆卵、後方爆炸停止',
 n_cs_hide:'黑曜鞘翅',n_cs_fang:'火砲金龜顎',n_cs_horn:'犄角碎片',n_cs_blade:'棘刺前足',n_cs_tail:'砲管碎片',n_cs_gem:'餘燼之卵',tro_magmahorn:'熔岩角冠',
 brood_hint:'砲管抬起了！離開紅圈，別站在牠身後'
});
Object.assign(D.ko,{
 mon_chord:'종유익',m_cb:'종유익',qs_q38:'공명귀를 깨면 동굴 끝에서 울음이 돌아오지 않는다. 분노해 발밑에 붉은 원이 뜨면 벗어났다가, 푸른 고리가 번질 때 빈 가운데로 돌아와라.',
 a_sonar:'거꾸로 울리는 동굴',a_chord_fang:'덧니 물기',a_chord_slam:'날개 찍기',a_chord_crawl:'갈고리 질주',
 part_head_chord:'공명귀',part_arms_chord:'날개갈고리',part_tail_chord:'수정꼬리',part_legs_chord:'뒷발',
 brk_head_chord:'메아리 차단',brk_arms_chord:'옆걸기 차단, 질주·음파 폭 감소',brk_tail_chord:'고리 반향·꼬리찍기 차단, 첫 울음 단축',
 n_cb_hide:'종유익 날개막',n_cb_fang:'종유익 송곳니',n_cb_horn:'공명귀 조각',n_cb_blade:'날개갈고리',n_cb_tail:'꼬리 수정',n_cb_gem:'동굴의 울림',tro_echowing:'메아리 날개관'
});
Object.assign(D.en,{
 mon_chord:'Chord Bat',m_cb:'Chord Bat',qs_q38:'Break the ears to silence the returning call. In rage, step off the red mark, then return to the empty centre when the blue ring appears.',
 a_sonar:'Cavern call',a_chord_fang:'Fang snap',a_chord_slam:'Wing pound',a_chord_crawl:'Hook rush',
 part_head_chord:'Singing ears',part_arms_chord:'Wing hooks',part_tail_chord:'Crystal tail',part_legs_chord:'Hind feet',
 brk_head_chord:'No returning echo',brk_arms_chord:'Stops side hooks, narrows rush and calls',brk_tail_chord:'Stops ring echoes and tail strikes, shortens calls',
 n_cb_hide:'Chord Bat wing web',n_cb_fang:'Chord Bat fang',n_cb_horn:'Singing ear shard',n_cb_blade:'Wing hook',n_cb_tail:'Tail crystal',n_cb_gem:'Cavern heart',tro_echowing:'Echo wing circlet'
});
Object.assign(D['zh-TW'],{
 mon_chord:'鐘乳蝠',m_cb:'鐘乳蝠',qs_q38:'擊碎雙耳可阻斷洞底的回音。狂怒時先離開腳下的紅圈，藍環出現後再回到空心處。',
 a_sonar:'空洞迴響',a_chord_fang:'獠牙啃咬',a_chord_slam:'翼擊',a_chord_crawl:'鉤爪疾奔',
 part_head_chord:'共鳴耳',part_arms_chord:'翼鉤',part_tail_chord:'水晶尾',part_legs_chord:'後腳',
 brk_head_chord:'阻斷回音',brk_arms_chord:'阻止側鉤，縮小衝刺與音波範圍',brk_tail_chord:'阻止環狀回響與尾擊，縮短第一聲射程',
 n_cb_hide:'鐘乳蝠翼膜',n_cb_fang:'鐘乳蝠獠牙',n_cb_horn:'共鳴耳碎片',n_cb_blade:'翼鉤',n_cb_tail:'尾水晶',n_cb_gem:'洞窟之音',tro_echowing:'迴音翼冠'
});
Object.assign(D.ko,{
 mon_walrus:'암초수염',m_rw:'암초수염',qs_q37:'쌍상아를 부수면 파도 가운데 길이 열린다. 분노해 한쪽 산호날을 들면 옆으로 물살이 밀려온다. 물살을 향해 굴러 산호날을 노려라.',
 a_breaker:'방파제 붕괴',a_walrus_hook:'상아 후리기',a_walrus_slam:'지느러미 찍기',a_walrus_slide:'뱃살 미끄럼',
 part_head_walrus:'쌍상아',part_arms_walrus:'산호날',part_tail_walrus:'부채꼬리',part_legs_walrus:'앞지느러미',
 brk_head_walrus:'파도 중앙 통로 개방',brk_arms_walrus:'횡파·옆치기 차단, 정면 파도 폭 감소',brk_tail_walrus:'꼬리치기·짧은 미끄럼 차단, 파도 사거리 감소',
 n_rw_hide:'암초수염 가죽',n_rw_fang:'암초수염 어금니',n_rw_horn:'물결 상아',n_rw_blade:'붉은 산호날',n_rw_tail:'부채꼬리 막',n_rw_gem:'해류 진주',tro_reefcrown:'물결 산호관'
});
Object.assign(D.en,{
 mon_walrus:'Reef Walrus',m_rw:'Reef Walrus',qs_q37:'Break the tusks to open a path through the surf. When it raises one coral blade in rage, roll into the sideways wave and strike that blade.',
 a_breaker:'Breakwater',a_walrus_hook:'Tusk hook',a_walrus_slam:'Flipper smash',a_walrus_slide:'Belly slide',
 part_head_walrus:'Twin tusks',part_arms_walrus:'Coral blades',part_tail_walrus:'Tail fan',part_legs_walrus:'Foreflippers',
 brk_head_walrus:'Wave splits in two',brk_arms_walrus:'Stops crosswaves and side hooks, narrows surf',brk_tail_walrus:'Stops tail slaps and short slides, shortens surf',
 n_rw_hide:'Reef Walrus hide',n_rw_fang:'Reef Walrus molar',n_rw_horn:'Tide tusk',n_rw_blade:'Red coral blade',n_rw_tail:'Tail web',n_rw_gem:'Current pearl',tro_reefcrown:'Tide coral crown'
});
Object.assign(D['zh-TW'],{
 mon_walrus:'礁鬚海象',m_rw:'礁鬚海象',qs_q37:'擊碎雙牙能讓浪潮中央露出通路。狂怒時若舉起單側珊瑚刃，迎著橫浪翻滾，再反擊珊瑚刃。',
 a_breaker:'潰堤巨浪',a_walrus_hook:'長牙橫掃',a_walrus_slam:'鰭足重擊',a_walrus_slide:'滑腹衝撞',
 part_head_walrus:'長牙',part_arms_walrus:'珊瑚刃',part_tail_walrus:'扇尾',part_legs_walrus:'前鰭',
 brk_head_walrus:'巨浪中央開路',brk_arms_walrus:'阻止橫浪與側擊，縮小正面浪寬',brk_tail_walrus:'阻止甩尾與短滑，縮短浪程',
 n_rw_hide:'礁鬚海象皮',n_rw_fang:'礁鬚臼齒',n_rw_horn:'潮汐長牙',n_rw_blade:'紅珊瑚刃',n_rw_tail:'扇尾膜',n_rw_gem:'洋流珍珠',tro_reefcrown:'潮汐珊瑚冠'
});
Object.assign(D.ko,{
 mon_lotus:'늪아귀꽃',m_ml:'늪아귀꽃',qs_q36:'발밑의 꽃과 이어지는 뿌리를 피해라. 분노해 양쪽 가시를 들면 가운데서 기다렸다가 가시가 찍힌 자리로 빠져라. 꽃턱이 닫히면 반격할 기회다.',
 a_germinate:'발자국 개화',a_lotus_trap:'꽃잎 물기',a_lotus_slam:'꽃턱 내리찍기',a_lotus_dash:'뿌리 질주',
 part_head_lotus:'포획 꽃잎',part_arms_lotus:'갈고리 가시',part_tail_lotus:'씨방',part_legs_lotus:'지지뿌리',
 brk_head_lotus:'개화·꽃턱 범위 감소',brk_arms_lotus:'양쪽 가시·옆치기 차단, 뿌리 폭 감소',brk_tail_lotus:'뿌리 추격·뒤쪽 씨방 찍기 차단',
 n_ml_hide:'왁스잎',n_ml_fang:'꽃니',n_ml_horn:'포획 꽃잎',n_ml_blade:'갈고리 가시',n_ml_tail:'늪꽃 씨방',n_ml_gem:'새벽 화분석',tro_dawnseed:'새벽꽃 이마관'
});
Object.assign(D.en,{
 mon_lotus:'Mire Lotus',m_ml:'Mire Lotus',qs_q36:'Avoid the blooms and the roots linking them to the flower. In rage, wait between the raised thorns, step onto their spent ground, then strike the closing maw.',
 a_germinate:'Footfall bloom',a_lotus_trap:'Petal trap',a_lotus_slam:'Calyx slam',a_lotus_dash:'Root rush',
 part_head_lotus:'Trap petals',part_arms_lotus:'Hook thorns',part_tail_lotus:'Seed pod',part_legs_lotus:'Stilt roots',
 brk_head_lotus:'Smaller blooms and narrower jaws',brk_arms_lotus:'No thorn trap or side hook, narrower roots',brk_tail_lotus:'Stops returning roots and rear pod strikes',
 n_ml_hide:'Waxy leaf',n_ml_fang:'Lotus fang',n_ml_horn:'Trap petal',n_ml_blade:'Hook thorn',n_ml_tail:'Lotus pod',n_ml_gem:'Dawn pollen gem',tro_dawnseed:'Dawnflower circlet'
});
Object.assign(D['zh-TW'],{
 mon_lotus:'沼澤噬蓮',m_ml:'沼澤噬蓮',qs_q36:'避開腳下的花與相連的根。狂怒時等兩側的刺落地，再移到刺落下的位置。趁花顎閉合時反擊。',
 a_germinate:'足跡開花',a_lotus_trap:'花瓣咬擊',a_lotus_slam:'花顎重擊',a_lotus_dash:'飛根突進',
 part_head_lotus:'捕食花瓣',part_arms_lotus:'鉤刺',part_tail_lotus:'蓮蓬',part_legs_lotus:'支柱根',
 brk_head_lotus:'縮小開花與花顎範圍',brk_arms_lotus:'封住雙刺和側鉤，根變窄',brk_tail_lotus:'封住追擊根與後方種莢重擊',
 n_ml_hide:'蠟葉',n_ml_fang:'花牙',n_ml_horn:'捕食花瓣',n_ml_blade:'鉤刺',n_ml_tail:'沼蓮蓮蓬',n_ml_gem:'曙光花粉石',tro_dawnseed:'曉花額冠'
});
Object.assign(D.ko,{
 mon_ram:'벼랑산군',m_grm:'벼랑산군',qs_q35:'좁혀 오는 바람을 향해 굴러라. 분노해 앞굽을 들면 푸른 길 반대쪽으로 빠져라. 굽이 닿고 바람이 옆으로 흐를 때 뿔이 빈다.',
 a_crosswind:'협곡 조이기',a_ram_hook:'뿔 쳐올리기',a_ram_slam:'굽 내리찍기',a_ram_dash:'산등성이 돌진',
 part_head_ram:'회오리뿔',part_arms_ram:'앞다리 가시',part_tail_ram:'꼬리 날개',part_legs_ram:'발굽',
 brk_head_ram:'가운데 안전 통로 생성·옆뿔 공격 차단',brk_arms_ram:'바람 피해 감소·앞굽 옆바람 차단',brk_tail_ram:'바람·뒷발차기 사거리 감소',
 n_grm_hide:'산군 양털',n_grm_fang:'산군 앞니',n_grm_horn:'회오리뿔',n_grm_blade:'청록 가시',n_grm_tail:'바람 꼬리깃',n_grm_gem:'풍혈석',tro_windcrest:'쌍바람 뿔관'
});
Object.assign(D.en,{
 mon_ram:'Gale Ram',m_grm:'Gale Ram',qs_q35:'Roll into the closing walls. In rage, watch the raised hoof and sidestep away from the blue strip. Hit the horns as the gust sweeps past.',
 a_crosswind:'Canyon vise',a_ram_hook:'Horn toss',a_ram_slam:'Hoof slam',a_ram_dash:'Ridge rush',
 part_head_ram:'Spiral horns',part_arms_ram:'Foreleg spurs',part_tail_ram:'Tail vanes',part_legs_ram:'Hooves',
 brk_head_ram:'Safe centre lane, no side hook',brk_arms_ram:'Weaker walls, no hoof gust',brk_tail_ram:'Shorter gusts and kicks',
 n_grm_hide:'Ram fleece',n_grm_fang:'Ram incisor',n_grm_horn:'Spiral horn',n_grm_blade:'Teal spur',n_grm_tail:'Wind vane',n_grm_gem:'Gale stone',tro_windcrest:'Twin gale crown'
});
Object.assign(D['zh-TW'],{
 mon_ram:'風嶺巨羊',m_grm:'風嶺巨羊',qs_q35:'朝夾擊的風牆翻滾。狂怒時留意高舉的前蹄，往藍色風道的反方向閃。趁側風掠過時攻擊雙角。',
 a_crosswind:'峽谷夾擊',a_ram_hook:'角挑',a_ram_slam:'重蹄踏擊',a_ram_dash:'山脊突進',
 part_head_ram:'螺旋角',part_arms_ram:'前腿棘刺',part_tail_ram:'尾翼',part_legs_ram:'蹄',
 brk_head_ram:'中央出現安全通道、封住側挑',brk_arms_ram:'風牆傷害降低、封住側風',brk_tail_ram:'風牆與後踢射程縮短',
 n_grm_hide:'巨羊毛',n_grm_fang:'巨羊門牙',n_grm_horn:'螺旋角',n_grm_blade:'青碧棘刺',n_grm_tail:'風尾羽',n_grm_gem:'風穴石',tro_windcrest:'雙風角冠'
});
Object.assign(D.ko,{
 mon_opal:'나선패',m_on:'나선패',qs_q34:'회전광은 바짝 붙어 피하라. 분노하면 양쪽 갈고리 사이에서 기다렸다가, 가운데가 파랗게 빛나면 옆으로 빠져라. 뒷거울을 깨면 푸른 빛이 끊긴다.',
 a_helix:'쌍거울 회전광',a_opal_pinch:'갈고리 집기',a_opal_slam:'촉수 내리찍기',a_opal_jet:'분사 돌진',
 part_head_opal:'이마 렌즈',part_arms_opal:'수정 갈고리',part_tail_opal:'뒷거울',part_legs_opal:'받침팔',
 brk_head_opal:'회전광 약화·푸른 빛 사거리 감소',brk_arms_opal:'회전광 사거리 감소·양갈래 찍기 차단',brk_tail_opal:'뒤쪽 회전광·푸른 빛 차단',
 n_on_hide:'진주막',n_on_fang:'나선패 부리',n_on_horn:'호박빛 렌즈',n_on_blade:'수정 갈고리',n_on_tail:'뒷거울 조각',n_on_gem:'나선 진주',tro_whorl:'진주 나선장식'
});
Object.assign(D.en,{
 mon_opal:'Opal Nautilus',m_on:'Opal Nautilus',qs_q34:'Step inside the mirror sweep. In rage, wait between the hooks, then step aside when the middle turns blue. Break the rear mirror to stop the blue beam.',
 a_helix:'Mirror sweep',a_opal_pinch:'Hook pinch',a_opal_slam:'Tentacle slam',a_opal_jet:'Jet rush',
 part_head_opal:'Brow lens',part_arms_opal:'Crystal hooks',part_tail_opal:'Rear mirror',part_legs_opal:'Walking arms',
 brk_head_opal:'Weaker sweep, shorter blue beam',brk_arms_opal:'Shorter sweep, no twin slam',brk_tail_opal:'No rear sweep or blue beam',
 n_on_hide:'Pearl mantle',n_on_fang:'Nautilus beak',n_on_horn:'Amber lens',n_on_blade:'Crystal hook',n_on_tail:'Mirror shard',n_on_gem:'Spiral pearl',tro_whorl:'Pearl whorl'
});
Object.assign(D['zh-TW'],{
 mon_opal:'螺光鸚鵡螺',m_on:'螺光鸚鵡螺',qs_q34:'貼身避開旋光。狂怒時先站在雙鉤之間，中央亮起藍光再往旁閃。擊碎後鏡即可封住藍光。',
 a_helix:'雙鏡旋光',a_opal_pinch:'鉤爪夾擊',a_opal_slam:'觸手重擊',a_opal_jet:'噴射突進',
 part_head_opal:'額鏡',part_arms_opal:'水晶鉤',part_tail_opal:'後鏡',part_legs_opal:'步足',
 brk_head_opal:'旋光減弱、藍光射程縮短',brk_arms_opal:'旋光射程縮短、封住雙鉤重擊',brk_tail_opal:'封住後方旋光與藍光',
 n_on_hide:'珍珠外膜',n_on_fang:'鸚鵡螺喙',n_on_horn:'琥珀透鏡',n_on_blade:'水晶鉤',n_on_tail:'後鏡碎片',n_on_gem:'螺旋珍珠',tro_whorl:'珍珠螺旋髮飾'
});

Object.assign(D.ko,{
 mon_jade:'비취공작',m_jp:'비취공작',qs_q33:'붉은 깃비는 줄 사이로 피하라. 분노 돌진 뒤엔 양쪽 청록색 줄이 닫힌다. 지나간 자리 한가운데로 돌아오거나 날갯가시를 꺾어라.',
 a_plumage:'다섯 줄 깃비',a_jade_peck:'갈고리 쪼기',a_jade_hammer:'깃날 후려치기',a_jade_flight:'날갯날 돌진',
 part_head_jade:'금빛 볏',part_arms_jade:'날개 가시',part_tail_jade:'가운데 눈깃',part_legs_jade:'다리',
 brk_head_jade:'깃비 피해 감소',brk_arms_jade:'양 끝 깃비·날개 회수타 차단',brk_tail_jade:'중앙 깃비·뒤치기 차단',
 n_jp_hide:'비취 솜깃',n_jp_fang:'공작 갈고리부리',n_jp_horn:'금빛 볏',n_jp_blade:'비취 날개 가시',n_jp_tail:'공작 눈깃',n_jp_gem:'비취 눈동자석',tro_ocelli:'세눈깃 비녀'
});
Object.assign(D.en,{
 mon_jade:'Jade Peacock',m_jp:'Jade Peacock',qs_q33:'Slip between the red volleys. After a raging rush, step back into the middle of its trail before the turquoise lines snap shut. Breaking the wing spurs stops the snap.',
 a_plumage:'Fivefold volley',a_jade_peck:'Hooked peck',a_jade_hammer:'Plume lash',a_jade_flight:'Spur rush',
 part_head_jade:'Gold crest',part_arms_jade:'Wing spurs',part_tail_jade:'Central plumes',part_legs_jade:'Legs',
 brk_head_jade:'Weaker quills',brk_arms_jade:'No outer lanes or return strikes',brk_tail_jade:'No central lane or rear lash',
 n_jp_hide:'Jade down',n_jp_fang:'Peacock beak',n_jp_horn:'Gold crest',n_jp_blade:'Jade spur',n_jp_tail:'Peacock plume',n_jp_gem:'Jade eye stone',tro_ocelli:'Three-eye hairpin'
});
Object.assign(D['zh-TW'],{
 mon_jade:'翡翠孔雀',m_jp:'翡翠孔雀',qs_q33:'避開紅線上的箭羽。狂怒突進後，趁兩側青綠線收攏前回到正中，或先折斷翼刺。',
 a_plumage:'五列箭羽',a_jade_peck:'鉤喙啄擊',a_jade_hammer:'翎羽橫擊',a_jade_flight:'翼刺突進',
 part_head_jade:'金冠',part_arms_jade:'翼刺',part_tail_jade:'中央眼羽',part_legs_jade:'腿',
 brk_head_jade:'箭羽傷害降低',brk_arms_jade:'封住外側箭羽與收翼反擊',brk_tail_jade:'封住中央箭羽與甩尾',
 n_jp_hide:'翡翠絨羽',n_jp_fang:'孔雀鉤喙',n_jp_horn:'金冠',n_jp_blade:'翡翠翼刺',n_jp_tail:'孔雀眼羽',n_jp_gem:'翡翠眼石',tro_ocelli:'三眼羽簪'
});

Object.assign(D.ko,{
 mon_forge:'쇳불멧돼지',m_fb:'쇳불멧돼지',qs_q32:'엄니가 찍으면 십자, 퍼올리면 대각선으로 쇳물이 터진다. 분노한 놈의 돌진 뒤엔 노란 고랑까지 벗어나라. 꼬리를 자르면 고랑이 식는다.',
 a_smelting:'십자 쇳물',a_forge_hook:'엄니 걸기',a_forge_crush:'모루찍기',a_forge_rush:'불길 돌진',
 part_head_forge:'쇳물 엄니',part_arms_forge:'어깨 철갑',part_tail_forge:'꼬리추',part_legs_forge:'뒷다리',
 brk_head_forge:'대각선 분출 차단',brk_arms_forge:'분출 거리 감소',brk_tail_forge:'쇳물 피해 감소 · 고랑 분출 차단',
 n_fb_hide:'쇳불 강모피',n_fb_fang:'쇳불 이빨',n_fb_horn:'쇳물 엄니',n_fb_blade:'쇳불 철갑',n_fb_tail:'쇳불 꼬리추',n_fb_gem:'쇳불 노심석',tro_kiln:'쌍엄니 이마관'
});
Object.assign(D.en,{
 mon_forge:'Forge Boar',m_fb:'Forge Boar',qs_q32:'Tusks split the ground in a cross, then diagonally. After a raging charge, clear the amber furrow. Sever the tail to keep it cold.',
 a_smelting:'Molten cross',a_forge_hook:'Tusk hook',a_forge_crush:'Anvil drop',a_forge_rush:'Furnace charge',
 part_head_forge:'Smelting tusks',part_arms_forge:'Shoulder plates',part_tail_forge:'Tail weight',part_legs_forge:'Hind legs',
 brk_head_forge:'No diagonal blast',brk_arms_forge:'Shorter jets',brk_tail_forge:'Weaker jets, no burning furrow',
 n_fb_hide:'Forge Boar bristles',n_fb_fang:'Forge Boar tooth',n_fb_horn:'Smelting tusk',n_fb_blade:'Forge Boar plate',n_fb_tail:'Forge Boar tail weight',n_fb_gem:'Furnace core',tro_kiln:'Twin tusk circlet'
});
Object.assign(D['zh-TW'],{
 mon_forge:'熔鐵野豬',m_fb:'熔鐵野豬',qs_q32:'獠牙砸出十字鐵水，再挑起斜向噴發。狂怒衝鋒後避開金黃溝槽，切斷尾巴就能阻止溝槽噴火。',
 a_smelting:'十字鐵水',a_forge_hook:'獠牙鉤擊',a_forge_crush:'鐵砧重擊',a_forge_rush:'熔爐衝鋒',
 part_head_forge:'熔鐵獠牙',part_arms_forge:'肩甲',part_tail_forge:'尾錘',part_legs_forge:'後腿',
 brk_head_forge:'阻止斜向噴發',brk_arms_forge:'噴發距離縮短',brk_tail_forge:'鐵水減傷、阻止溝槽噴火',
 n_fb_hide:'熔鐵剛毛皮',n_fb_fang:'熔鐵野豬牙',n_fb_horn:'熔鐵獠牙',n_fb_blade:'熔鐵肩甲',n_fb_tail:'熔鐵尾錘',n_fb_gem:'熔爐核心',tro_kiln:'雙牙額冠'
});

Object.assign(D.ko,{
 mon_rime:'설흔표',m_rl:'설흔표',qs_q31:'발자국은 최근 것부터 언다. 분노한 설흔표는 달리던 길 앞까지 다시 뛴다. 첫 착지 뒤 푸른 발자국을 벗어나 옆구리를 노려라.',
 a_trace:'발자국 사냥',a_rime_fang:'빙아 물기',a_rime_paw:'눈발 내려치기',a_rime_chase:'설원 추격',
 part_head_rime:'얼음 송곳니',part_arms_rime:'앞발 가시',part_tail_rime:'서리꼬리',part_legs_rime:'뒷다리',
 brk_head_rime:'발자국 피해 감소 · 물기 축소',brk_arms_rime:'발자국·착지 범위 감소',brk_tail_rime:'첫 발자국만 폭발 · 재도약 차단',
 n_rl_hide:'설흔표 반점모피',n_rl_fang:'설흔표 이빨',n_rl_horn:'설흔표 빙아',n_rl_blade:'설흔표 발가시',n_rl_tail:'설흔표 꼬리결정',n_rl_gem:'설흔표 설심석',tro_earfrost:'서리 귀관'
});
Object.assign(D.en,{
 mon_rime:'Rime Lynx',m_rl:'Rime Lynx',qs_q31:'Your newest tracks freeze first. An enraged lynx will leap ahead of a running hunter. After it lands, step off the blue print and strike its flank.',
 a_trace:'Backtrail',a_rime_fang:'Sabre bite',a_rime_paw:'Snowfall slam',a_rime_chase:'Snowfield pursuit',
 part_head_rime:'Sabres',part_arms_rime:'Forepaw spurs',part_tail_rime:'Frost brush',part_legs_rime:'Hind legs',
 brk_head_rime:'Weaker eruptions, shorter bite',brk_arms_rime:'Smaller marks and landings',brk_tail_rime:'One eruption, no second leap',
 n_rl_hide:'Rime Lynx spotted pelt',n_rl_fang:'Rime Lynx tooth',n_rl_horn:'Rime Lynx sabre',n_rl_blade:'Rime Lynx spur',n_rl_tail:'Rime Lynx tail crystal',n_rl_gem:'Rime Lynx snowheart',tro_earfrost:'Frost ear crown'
});
Object.assign(D['zh-TW'],{
 mon_rime:'雪痕豹',m_rl:'雪痕豹',qs_q31:'最新的腳印會先結冰。狂怒的雪痕豹會再跳向奔跑者前方。第一次落地後，閃開藍色腳印，攻擊側腹。',
 a_trace:'足跡狩獵',a_rime_fang:'冰牙咬擊',a_rime_paw:'雪掌重擊',a_rime_chase:'雪原追獵',
 part_head_rime:'冰牙',part_arms_rime:'前爪棘刺',part_tail_rime:'霜尾',part_legs_rime:'後腿',
 brk_head_rime:'足跡傷害降低、咬擊縮小',brk_arms_rime:'足跡與落地範圍縮小',brk_tail_rime:'僅第一個腳印爆發、無再跳',
 n_rl_hide:'雪痕豹斑皮',n_rl_fang:'雪痕豹牙',n_rl_horn:'雪痕豹冰牙',n_rl_blade:'雪痕豹爪刺',n_rl_tail:'雪痕豹尾晶',n_rl_gem:'雪痕豹雪心石',tro_earfrost:'霜耳冠'
});

Object.assign(D.ko,{
 mon_orchid:'홍련사마귀',m_n:'홍련사마귀',qs_q30:'늪의 연꽃 사이에 숨었다. 쌍낫은 가운데서 피하고 꽃뿔이 빛나면 옆으로. 분노하면 푸른 쪽 낫이 다시 벤다. 꽃봉오리나 낫을 부숴 끊어라.',
 a_shear:'쌍낫과 꽃침',a_orchid_jab:'턱니 찌르기',a_orchid_slam:'꽃잎 내려치기',a_orchid_dash:'갈대밭 질주',
 part_head_orchid:'꽃뿔',part_arms_orchid:'쌍낫',part_tail_orchid:'꽃봉오리',part_legs_orchid:'잎다리',
 brk_head_orchid:'가운데 찌르기 소멸',brk_arms_orchid:'낫 폭 감소 · 되베기 차단',brk_tail_orchid:'꽃침 단축 · 되베기 차단',
 n_n_hide:'홍련사마귀 날개막',n_n_fang:'홍련사마귀 턱니',n_n_horn:'홍련사마귀 꽃뿔',n_n_blade:'홍련사마귀 낫날',n_n_tail:'홍련사마귀 꽃봉오리',n_n_gem:'홍련사마귀 이슬석',tro_lotus:'홍련 비녀'
});
Object.assign(D.en,{
 mon_orchid:'Orchid Mantis',m_n:'Orchid Mantis',qs_q30:'It hides in the lotus beds. Stand between the sickles, then sidestep the glowing crest. In rage the blue lane is cut again. Break the bud or blades to stop it.',
 a_shear:'Twin cuts and thorn',a_orchid_jab:'Mandible jab',a_orchid_slam:'Petal slam',a_orchid_dash:'Reed rush',
 part_head_orchid:'Crest',part_arms_orchid:'Sickles',part_tail_orchid:'Flower bud',part_legs_orchid:'Leaf legs',
 brk_head_orchid:'No centre thrust',brk_arms_orchid:'Narrow cuts, no recut',brk_tail_orchid:'Short thrust, no recut',
 n_n_hide:'Orchid Mantis wing',n_n_fang:'Orchid Mantis jaw',n_n_horn:'Orchid Mantis crest',n_n_blade:'Orchid Mantis sickle',n_n_tail:'Orchid Mantis bud',n_n_gem:'Orchid Mantis dew stone',tro_lotus:'Lotus hairpin'
});
Object.assign(D['zh-TW'],{
 mon_orchid:'紅蓮螳螂',m_n:'紅蓮螳螂',qs_q30:'牠藏在蓮花間。雙鐮落下時站在中央，花角發光就側閃。狂怒時藍色一側會再斬，破壞花苞或雙鐮即可阻止。',
 a_shear:'雙鐮花刺',a_orchid_jab:'顎牙突刺',a_orchid_slam:'花瓣重擊',a_orchid_dash:'蘆葦疾奔',
 part_head_orchid:'花角',part_arms_orchid:'雙鐮',part_tail_orchid:'花苞',part_legs_orchid:'葉足',
 brk_head_orchid:'中央突刺消失',brk_arms_orchid:'雙鐮縮窄、無回斬',brk_tail_orchid:'花刺縮短、無回斬',
 n_n_hide:'紅蓮螳螂翅膜',n_n_fang:'紅蓮螳螂顎牙',n_n_horn:'紅蓮螳螂花角',n_n_blade:'紅蓮螳螂鐮刃',n_n_tail:'紅蓮螳螂花苞',n_n_gem:'紅蓮螳螂露石',tro_lotus:'紅蓮髮簪'
});

Object.assign(D.ko,{
 mon_bell:'종울토',m_q:'종울토',qs_q29:'먼 곳부터 세 번 울린다. 분노하면 금빛 메아리가 양옆을 번갈아 친다. 꼬리를 자르면 메아리가, 종귀를 깨면 마지막 울림이 멎는다.',
 a_chime:'세 번의 땅울림',a_bell_nip:'앞니 찍기',a_bell_slam:'금동 발차기',a_bell_dash:'모래 두 뜀',
 part_head_bell:'종귀',part_arms_bell:'금동 앞발',part_tail_bell:'방울꼬리',part_legs_bell:'뒷다리',
 brk_head_bell:'마지막 울림 소멸',brk_arms_bell:'땅울림 범위 감소',brk_tail_bell:'금빛 메아리 소멸',
 n_q_hide:'종울토 솜털',n_q_fang:'종울토 앞니',n_q_horn:'종울토 귀울림판',n_q_blade:'종울토 금동발톱',n_q_tail:'종울토 꼬리방울',n_q_gem:'종울토 공명석',tro_charmbell:'사막 방울관'
});
Object.assign(D.en,{
 mon_bell:'Bell Hare',m_q:'Bell Hare',qs_q29:'Three tolls, far to near. In rage, golden echoes alternate sides. Cut the tail to silence the echoes, or break the ears to cancel the last toll.',
 a_chime:'Triple toll',a_bell_nip:'Chisel bite',a_bell_slam:'Brass kick',a_bell_dash:'Double bound',
 part_head_bell:'Bell ears',part_arms_bell:'Brass paws',part_tail_bell:'Bell tail',part_legs_bell:'Hind legs',
 brk_head_bell:'Last toll silenced',brk_arms_bell:'Smaller tremors',brk_tail_bell:'Golden echoes silenced',
 n_q_hide:'Bell Hare down',n_q_fang:'Bell Hare incisor',n_q_horn:'Bell Hare resonator',n_q_blade:'Bell Hare brass claw',n_q_tail:'Bell Hare tail bell',n_q_gem:'Bell Hare echo stone',tro_charmbell:'Dune Bell Crown'
});
Object.assign(D['zh-TW'],{
 mon_bell:'鳴鐘兔',m_q:'鳴鐘兔',qs_q29:'地鳴由遠而近響三次。狂怒時金色迴音交替襲擊兩側。斬尾可消除迴音，擊破鐘耳可消除最後一響。',
 a_chime:'三重地鳴',a_bell_nip:'門牙咬擊',a_bell_slam:'銅爪踢擊',a_bell_dash:'沙丘二連跳',
 part_head_bell:'鐘耳',part_arms_bell:'銅爪',part_tail_bell:'鈴尾',part_legs_bell:'後腿',
 brk_head_bell:'最後一響消失',brk_arms_bell:'地鳴範圍縮小',brk_tail_bell:'金色迴音消失',
 n_q_hide:'鳴鐘兔絨毛',n_q_fang:'鳴鐘兔門牙',n_q_horn:'鳴鐘兔共鳴板',n_q_blade:'鳴鐘兔銅爪',n_q_tail:'鳴鐘兔尾鈴',n_q_gem:'鳴鐘兔回音石',tro_charmbell:'沙漠鈴冠'
});

// GlassRay: the two colours name the organs regardless of the hunter's viewpoint.
Object.assign(D.ko,{
 mon_ray:'유리너울',m_i:'유리너울',qs_q28:'해루귀의 등대가 심해의 가오리를 불렀다. 푸른 장막이 지나간 자리로 옮겨 붉은빛과 분노의 보라색 원을 피하라. 빛샘 하나를 깨면 그쪽 장막과 보라색 원이 사라진다.',
 a_refraction:'접히는 빛의 장막',a_ray_snap:'물결 입질',a_ray_spin:'비단꼬리 회전',a_ray_glide:'활공 돌진',
 part_head_ray:'푸른빛샘',part_arms_ray:'붉은빛샘',part_tail_ray:'비단꼬리',part_legs_ray:'막날개',
 brk_head_ray:'푸른 장막 소멸',brk_arms_ray:'붉은 장막 소멸',brk_tail_ray:'비단꼬리 절단',
 n_i_hide:'유리너울 진주막',n_i_fang:'유리너울 빗살니',n_i_horn:'유리너울 푸른 렌즈',n_i_blade:'유리너울 붉은 렌즈',n_i_tail:'유리너울 비단술',n_i_gem:'유리너울 심해진주',tro_halo:'두빛 너울관'
});
Object.assign(D.en,{
 mon_ray:'Glass Ray',m_i:'Glass Ray',qs_q28:'The Atlas beacon drew a ray from the depths. Step behind the blue veil to evade red and the violet circle in rage. Break either lamp to erase its veil and the circle.',
 a_refraction:'Folding veils',a_ray_snap:'Ripple bite',a_ray_spin:'Silk sweep',a_ray_glide:'Glide rush',
 part_head_ray:'Blue lamp',part_arms_ray:'Red lamp',part_tail_ray:'Silk tail',part_legs_ray:'Fins',
 brk_head_ray:'Blue veil extinguished',brk_arms_ray:'Red veil extinguished',brk_tail_ray:'Silk tail severed',
 n_i_hide:'Ray Nacre',n_i_fang:'Ray Comb',n_i_horn:'Blue Lens',n_i_blade:'Red Lens',n_i_tail:'Ray Tassel',n_i_gem:'Abyss Pearl',tro_halo:'Twinlight diadem'
});
Object.assign(D['zh-TW'],{
 mon_ray:'琉璃魟',m_i:'琉璃魟',qs_q28:'海樓龜的燈塔引來深海巨魟。移到藍幕掃過之處，避開紅幕與狂怒時的紫圈。擊碎任一光腺可消除該側光幕與紫圈。',
 a_refraction:'折光雙幕',a_ray_snap:'波紋咬擊',a_ray_spin:'絲尾迴旋',a_ray_glide:'滑翔衝撞',
 part_head_ray:'藍光腺',part_arms_ray:'紅光腺',part_tail_ray:'絲尾',part_legs_ray:'翼鰭',
 brk_head_ray:'藍幕消散',brk_arms_ray:'紅幕消散',brk_tail_ray:'絲尾切斷',
 n_i_hide:'琉璃魟珠膜',n_i_fang:'琉璃魟梳齒',n_i_horn:'藍色透鏡',n_i_blade:'紅色透鏡',n_i_tail:'琉璃魟絲穗',n_i_gem:'深海珍珠',tro_halo:'雙光冠'
});

// Tech roll (2026-12-17): a dodge press rolls out of a knockdown.
Object.assign(D.ko, { tech: '낙법', tech_hint: '넘어졌을 때 회피를 누르면 낙법으로 바로 굴러 일어나요' }); Object.assign(D.en, { tech: 'Tech roll', tech_hint: 'Knocked down? Press dodge to roll straight back up' }); Object.assign(D['zh-TW'], { tech: '受身', tech_hint: '被擊倒時按迴避，可立刻翻滾起身' });
// Pre-hunt meal (2026-12-17).
Object.assign(D.ko, { meal_title: '사냥 전 식사', meal_cost: '한 끼 {n} 휘석 · 다음 사냥 한 번', meal_ready: '준비됨 · 출발하면 먹어요 (다시 누르면 환불)', meal_stew: '고기 스튜', meal_dango: '꿀 경단', meal_broth: '약초 국밥', meal_jerky: '철갑 육포', meal_d_jerky: '받는 피해 -12%', meal_d_stew: '최대 체력 +30', meal_d_dango: '스태미나 회복 30% 빠르게', meal_d_broth: '붉은 체력 회복 2배 빠르게' });
Object.assign(D.en, { meal_title: 'Pre-hunt meal', meal_cost: '{n} Luma a meal · next hunt only', meal_ready: 'Ready · eaten when you depart (tap again to refund)', meal_stew: 'Hearty stew', meal_dango: 'Honey dango', meal_broth: 'Herb broth', meal_jerky: 'Ironbark jerky', meal_d_jerky: 'Damage taken -12%', meal_d_stew: 'Max health +30', meal_d_dango: 'Stamina refills 30% faster', meal_d_broth: 'Red health flows back twice as fast' });
Object.assign(D['zh-TW'], { meal_title: '狩獵前用餐', meal_cost: '一餐 {n} 輝石 · 僅限下一場狩獵', meal_ready: '已備好 · 出發時享用（再按一次退款）', meal_stew: '燉肉', meal_dango: '蜂蜜糰子', meal_broth: '藥草湯飯', meal_jerky: '鐵甲肉乾', meal_d_jerky: '受到傷害 -12%', meal_d_stew: '最大體力 +30', meal_d_dango: '耐力恢復加快 30%', meal_d_broth: '紅色體力恢復速度 2 倍' });
// Rolling boulder (2026-12-18): lean on the edge boulder to roll it through the middle.
Object.assign(D.ko, { bd_roll: '바위를 굴렸다!', bd_hit: '바위에 깔려 넘어졌다!', bd_hint: '바위 뒤에 잠깐 서 있으면 밀어 굴려요. 몬스터를 길 위로 유인해요' });
Object.assign(D.en, { bd_roll: 'Boulder rolling!', bd_hit: 'Flattened by the boulder!', bd_hint: 'Stand behind the boulder for a moment to roll it. Lure the monster into its path' });
Object.assign(D['zh-TW'], { bd_roll: '巨石滾動了！', bd_hit: '被巨石壓倒了！', bd_hint: '在巨石後方站一會兒就能推動它，把魔物引到它的路線上' });
// Mutant's ice coat (2026-12-18): it freezes itself over; break the coat and it topples.
Object.assign(D.ko, { a_icecoat: '얼음 갑옷', coat_on: '뮤턴트가 얼음 갑옷을 둘렀다! 피해가 절반, 깨면 넘어져요', coat_brk: '얼음 갑옷을 깼다! 넘어짐', coat_off: '얼음 갑옷이 녹았다' });
Object.assign(D.en, { a_icecoat: 'Ice coat', coat_on: 'The Mutant froze itself over! Half damage, break it to topple it', coat_brk: 'Ice coat shattered! Toppled', coat_off: 'The ice coat melted' });
Object.assign(D['zh-TW'], { a_icecoat: '冰甲', coat_on: '變異體披上了冰甲！傷害減半，打碎就會倒地', coat_brk: '冰甲碎了！倒地', coat_off: '冰甲融化了' });
// Topple finisher (2026-12-18, round #24).
Object.assign(D.ko, { fin_go: '결정타!', fin_hit: '결정타 적중!', fin_hint: '몬스터가 쓰러지면 머리 근처에서 강공격: 모으지 않고 바로 최대 힘 결정타(쓰러질 때마다 한 번)' });
Object.assign(D.en, { fin_go: 'Finisher!', fin_hit: 'Finisher landed!', fin_hint: 'When the monster topples, press heavy near its head: a full-power finisher with no charge (once per topple)' });
Object.assign(D['zh-TW'], { fin_go: '終結一擊！', fin_hit: '終結一擊命中！', fin_hint: '魔物倒地時在頭部附近按重攻擊：不用蓄力的全力終結一擊（每次倒地一次）' });
// Shock trap (2026-12-18, round #25).
Object.assign(D.ko, { trap_title: '번개 덫', trap_cost: '{n} 휘석 · 다음 혼자 사냥에 하나', trap_ready: '준비됨 · 혼자 사냥에 가져가요 (다시 누르면 환불)', trap_name: '번개 덫', trap_d: '발밑에 설치, 몬스터가 밟으면 5초 묶임(결정타 가능)', trap_set: '번개 덫 설치! 1초 뒤 작동', trap_hit: '번개 덫에 걸렸다! 지금 결정타', c_trap: '번개 덫 설치' });
Object.assign(D.en, { trap_title: 'Shock trap', trap_cost: '{n} Luma · one for your next solo hunt', trap_ready: 'Ready · taken on your next solo hunt (tap again to refund)', trap_name: 'Shock trap', trap_d: 'Set at your feet; a monster that steps on it is held 5 s (finisher open)', trap_set: 'Shock trap set! Live in 1 s', trap_hit: 'Caught in the shock trap! Finisher now', c_trap: 'Set shock trap' });
Object.assign(D['zh-TW'], { trap_title: '雷擊陷阱', trap_cost: '{n} 輝石 · 下一場單人狩獵一個', trap_ready: '已備好 · 下一場單人狩獵帶上（再按一次退款）', trap_name: '雷擊陷阱', trap_d: '設在腳下，魔物踩到會被定住 5 秒（可終結一擊）', trap_set: '雷擊陷阱已設置！1 秒後啟動', trap_hit: '踩中雷擊陷阱！快終結一擊', c_trap: '設置雷擊陷阱' });
// Blast pods (pod.js, 2026-12-18, map round #30).
Object.assign(D.ko, { pod_hint: '빛나는 불씨 꼬투리를 치면 잠시 뒤 터져요. 몬스터를 끌어들이거나 돌진하게 하세요', pod_lit: '꼬투리가 부풀어요! 터지기 전에 물러나세요', pod_hit: '불씨 꼬투리가 터졌다!', pod_down: '돌진하다 꼬투리를 터뜨려 쓰러졌다!' });
Object.assign(D.en, { pod_hint: 'Hit a glowing blast pod and it bursts a moment later. Lure the monster onto it, or let it charge through', pod_lit: 'The pod is swelling! Step back before it bursts', pod_hit: 'The blast pod burst on it!', pod_down: 'It charged into a pod and went down!' });
Object.assign(D['zh-TW'], { pod_hint: '打發光的爆裂莢，片刻後就會炸開。把魔物引過去，或讓牠衝過去', pod_lit: '莢果在膨脹！炸開前快退開', pod_hit: '爆裂莢炸開了！', pod_down: '衝撞時撞爆莢果而倒地！' });
// Flash orb (flash.js, 2026-12-18, round #29).
Object.assign(D.ko, { rank_score: '사냥 등급 · {n}점', rank_new: '최고 등급!', rank_parts: '속도 {t} · 기절 {f} · 부위 파괴 {p}' });
Object.assign(D.en, { rank_score: 'Hunt rank · {n} pts', rank_new: 'New best!', rank_parts: 'Speed {t} · Faints {f} · Breaks {p}' });
Object.assign(D['zh-TW'], { rank_score: '狩獵評級 · {n} 分', rank_new: '最佳評級！', rank_parts: '速度 {t} · 昏厥 {f} · 部位破壞 {p}' });
Object.assign(D.ko, { sw_hint: '떠다니는 빛나비 떼를 지나가면 잡혀요: 주황 회복, 하늘 빨라짐, 초록 스태미나', sw_heal: '주황 빛나비! 체력이 조금 차요', sw_swift: '하늘 빛나비! 30초 동안 빨라져요', sw_vigor: '초록 빛나비! 30초 동안 스태미나가 빨리 차요' });
Object.assign(D.en, { sw_hint: 'Run through a drifting glow-moth swarm to catch it: amber heals, cyan speeds you up, green restores stamina', sw_heal: 'Amber moths! A little health back', sw_swift: 'Cyan moths! Faster for 30 s', sw_vigor: 'Green moths! Stamina refills faster for 30 s' });
Object.assign(D['zh-TW'], { sw_hint: '穿過飄浮的光蛾群就能抓到：橙色回復、青色加速、綠色回體力', sw_heal: '橙色光蛾！回復少量體力', sw_swift: '青色光蛾！30 秒內變快', sw_vigor: '綠色光蛾！30 秒內體力回得更快' });
Object.assign(D.ko, { oil_title: '약점 오일', oil_cost: '하나 {n} 휘석 · 다음 혼자 사냥에 최대 2개', oil_name: '약점 오일', oil_d: '바르면 60초 동안 무기가 그 몬스터의 가장 큰 약점 속성으로 들어가요', c_oil: '약점 오일 바르기', oil_none: '이 몬스터는 약점 속성이 없어요', oil_off: '오일이 닳았다', oil_on_fire: '불 오일을 발랐다! 60초 동안 약점 공격', oil_on_ice: '얼음 오일을 발랐다! 60초 동안 약점 공격', oil_on_thunder: '번개 오일을 발랐다! 60초 동안 약점 공격', oil_on_poison: '독 오일을 발랐다! 60초 동안 약점 공격', oil_on_crystal: '수정 오일을 발랐다! 60초 동안 약점 공격' });
Object.assign(D.en, { oil_title: 'Weakness oil', oil_cost: '{n} Luma each · up to 2 for your next solo hunt', oil_name: 'Weakness oil', oil_d: 'Coat your weapon for 60 s with the element this monster is weakest to', c_oil: 'Apply weakness oil', oil_none: 'This monster has no elemental weakness', oil_off: 'The oil wore off', oil_on_fire: 'Fire oil on! Hitting its weakness for 60 s', oil_on_ice: 'Ice oil on! Hitting its weakness for 60 s', oil_on_thunder: 'Thunder oil on! Hitting its weakness for 60 s', oil_on_poison: 'Poison oil on! Hitting its weakness for 60 s', oil_on_crystal: 'Crystal oil on! Hitting its weakness for 60 s' });
Object.assign(D['zh-TW'], { oil_title: '弱點油', oil_cost: '每瓶 {n} 輝石 · 下一場單人狩獵最多 2 瓶', oil_name: '弱點油', oil_d: '塗上後 60 秒內武器帶有該魔物最弱的屬性', c_oil: '塗抹弱點油', oil_none: '這隻魔物沒有屬性弱點', oil_off: '油效果消失了', oil_on_fire: '塗上火油！60 秒內攻擊弱點', oil_on_ice: '塗上冰油！60 秒內攻擊弱點', oil_on_thunder: '塗上雷油！60 秒內攻擊弱點', oil_on_poison: '塗上毒油！60 秒內攻擊弱點', oil_on_crystal: '塗上晶油！60 秒內攻擊弱點' });
Object.assign(D.ko, { flash_title: '섬광 구슬', flash_cost: '하나 {n} 휘석 · 다음 혼자 사냥에 최대 2개', flash_ready: '{n}/{m}개 준비됨 · 더 사려면 누르고, 가득 차면 누를 때 환불', flash_name: '섬광 구슬', flash_d: '던져서 눈앞에서 터뜨리면 잠깐 눈이 멀어 멈춤, 날고 있으면 떨어짐. 쓸수록 짧아져요', flash_hit: '섬광! 몬스터가 눈이 멀었다', flash_down: '섬광에 눈이 멀어 떨어졌다!', flash_miss: '섬광이 눈에 닿지 않았다', c_flash: '섬광 구슬 던지기' });
Object.assign(D.ko, { bomb_title: '대폭탄', bomb_cost: '하나 {n} 휘석 · 다음 혼자 사냥에 최대 2개', bomb_name: '대폭탄', bomb_d: '발 앞에 놓으면 3초 뒤 터져 몬스터 체력 5%(덫에 걸렸거나 쓰러졌으면 8%)를 깎아요. 가까이 있으면 나도 다쳐요', c_bomb: '대폭탄 놓기', bomb_set: '대폭탄을 놓았다! 3초 뒤 터져요', bomb_wait: '먼저 놓은 대폭탄이 아직 타고 있어요', bomb_hit: '대폭탄이 몬스터를 흔들었다!', bomb_big: '꼼짝 못 하는 몬스터에 대폭탄 직격!', bomb_miss: '대폭탄이 빗나갔어요' });
Object.assign(D.en, { bomb_title: 'Barrel bomb', bomb_cost: '{n} Luma each · up to 2 for your next solo hunt', bomb_name: 'Barrel bomb', bomb_d: 'Set it down and it blows 3s later, taking 5% of the monster\'s health (8% if trapped or down). It hurts you too if you stay close', c_bomb: 'Set barrel bomb', bomb_set: 'Barrel bomb set! It blows in 3s', bomb_wait: 'The last barrel is still burning', bomb_hit: 'The barrel bomb rocks it!', bomb_big: 'Direct blast on a pinned monster!', bomb_miss: 'The barrel bomb missed' });
Object.assign(D['zh-TW'], { bomb_title: '大桶炸彈', bomb_cost: '每個 {n} 輝石 · 下次單人狩獵最多 2 個', bomb_name: '大桶炸彈', bomb_d: '放在腳前，3 秒後爆炸，削去魔物 5% 體力（被陷阱困住或倒地時 8%）。靠太近自己也會受傷', c_bomb: '放置大桶炸彈', bomb_set: '放下大桶炸彈！3 秒後爆炸', bomb_wait: '上一個炸彈還在燃燒', bomb_hit: '大桶炸彈震撼了魔物！', bomb_big: '直擊動彈不得的魔物！', bomb_miss: '大桶炸彈沒有命中' });
Object.assign(D.ko, { prep_title: '사냥 준비', prep_none: '준비한 것 없음 · 눌러서 식사·덫·도구 고르기' });
Object.assign(D.en, { prep_title: 'Hunt prep', prep_none: 'Nothing packed · tap to pick a meal, trap or tools' });
Object.assign(D['zh-TW'], { prep_title: '狩獵準備', prep_none: '尚未準備 · 點擊選擇料理、陷阱或道具' });
Object.assign(D.en, { flash_title: 'Flash orb', flash_cost: '{n} Luma each · up to 2 for your next solo hunt', flash_ready: '{n}/{m} ready · tap to buy more; when full, tap to refund', flash_name: 'Flash orb', flash_d: 'Burst it in front of a monster to blind it briefly; a flier falls. Each use is shorter', flash_hit: 'Flash! The monster is blinded', flash_down: 'Blinded by the flash, it falls!', flash_miss: 'The flash missed its eyes', c_flash: 'Throw a flash orb' });
Object.assign(D['zh-TW'], { flash_title: '閃光珠', flash_cost: '每顆 {n} 輝石 · 下一場單人狩獵最多 2 顆', flash_ready: '已備好 {n}/{m} 顆 · 再按可多買，滿了再按退款', flash_name: '閃光珠', flash_d: '在魔物眼前炸開可讓牠短暫失明停住，飛行中會墜落。越用越短', flash_hit: '閃光！魔物失明了', flash_down: '被閃光照瞎而墜落！', flash_miss: '閃光沒照到眼睛', c_flash: '投擲閃光珠' });
// Mud pools (mud.js, 2026-12-18).
Object.assign(D.ko, { mud_stuck: '몬스터가 진창에 박혔다!', mud_hint: '진창에선 모두 느려져요. 돌진하는 몬스터가 빠지면 잠깐 박혀요' });
Object.assign(D.en, { mud_stuck: 'The monster is stuck in the mud!', mud_hint: 'Everyone wades slowly through mud. A charging monster that runs in gets stuck for a moment' });
Object.assign(D['zh-TW'], { mud_stuck: '魔物陷進泥沼了！', mud_hint: '在泥沼裡大家都會變慢。衝鋒的魔物衝進來會陷住片刻' });
Object.assign(D.ko, { dive_hint: '달리다가 회피하면 몸을 날려요. 더 멀리, 더 오래 피하지만 엎어졌다 일어나요' });
Object.assign(D.en, { dive_hint: 'Dodge while sprinting to dive. It goes farther and dodges longer, but you land flat and must get up' });
Object.assign(D['zh-TW'], { dive_hint: '奔跑中迴避會飛撲。撲得更遠、無敵更久，但會趴倒再起身' });
// Maw's forage (sim.js FORAGE, 2026-12-18).
Object.assign(D.ko, { fg_go: '모우가 약초를 먹으러 간다! 먹는 동안 머리를 3번 치면 목이 막혀요', fg_choke: '모우가 목이 막혀 쓰러졌다!', fg_done: '모우가 약초를 먹고 기운을 차렸다' });
Object.assign(D.en, { fg_go: 'The Maw runs off to eat! Hit its head 3 times while it eats to make it choke', fg_choke: 'The Maw chokes and goes down!', fg_done: 'The Maw ate its fill and recovered' });
Object.assign(D['zh-TW'], { fg_go: '巨口魔跑去吃草藥了！在牠進食時打頭 3 下就會噎住', fg_choke: '巨口魔噎住倒下了！', fg_done: '巨口魔吃飽恢復了體力' });
Object.assign(D.ko, { guts_tag: '버티기', guts: '버텼다! 체력 1로 살아남았어요 (한 번 쓰면 기절 뒤 다시 생겨요)' });
Object.assign(D.en, { guts_tag: 'Guts', guts: 'You held on! Survived on 1 HP (comes back after a faint)' });
Object.assign(D['zh-TW'], { guts_tag: '硬撐', guts: '撐住了！以 1 點體力活下來（昏厥後會重新恢復）' });
Object.assign(D.ko, { a_stance: '반격 자세', stance_on: '워록이 반격 자세를 잡았다! 머리 말고 치면 반격해요. 머리를 세게 치거나 기다리세요', stance_counter: '워록의 반격! 불길이 퍼져요', stance_brk: '반격 자세를 깼다! 워록이 넘어졌다', stance_open: '워록이 기다리다 빈틈을 보였다' });
Object.assign(D.en, { a_stance: 'Counter stance', stance_on: 'Warrok takes a counter stance! Hit anything but the head and it strikes back. Hit the head hard, or wait', stance_counter: 'Warrok counters! Fire spreads out', stance_brk: 'Stance broken! Warrok topples', stance_open: 'Warrok waited too long and left an opening' });
Object.assign(D['zh-TW'], { a_stance: '反擊架勢', stance_on: '岩魔擺出反擊架勢！打頭以外的部位會被反擊。用力打頭，或等待', stance_counter: '岩魔反擊！火焰擴散', stance_brk: '破解反擊架勢！岩魔倒地', stance_open: '岩魔等太久露出破綻' });
Object.assign(D.ko, { cloud: '클라우드 저장', cloud_guest: '로그인하면 진행이 계정에 저장돼 다른 기기에서도 이어져요', cloud_on: '켜짐', cloud_checking: '확인 중…', cloud_saving: '저장 중…', cloud_error: '연결이 안 돼요. 이 기기에는 그대로 저장돼요', cloud_choice: '어느 진행을 쓸지 골라 주세요', cloud_paused: '나중에 고르기로 해서 잠시 멈췄어요', cloud_adopting: '계정의 진행을 불러오는 중…', cloud_toobig: '저장이 너무 커서 올리지 못했어요', cloud_now: '지금 저장', cloud_ask: '이 계정에 다른 기기에서 저장한 진행이 있어요. 어느 쪽을 쓸까요?', cloud_ask_up: '이 기기 진행은 다른 계정으로 저장하던 거예요. 지금 계정에 올릴까요?', cloud_saved_at: '계정:', cloud_this_device: '이 기기', cloud_clears: '클리어', cloud_use_cloud: '계정 진행 불러오기', cloud_keep_device: '이 기기 진행으로 덮어쓰기', cloud_upload: '이 계정에 올리기', cloud_later: '나중에' });
Object.assign(D.en, { cloud: 'Cloud save', cloud_guest: 'Sign in to keep your progress on your account and carry it to other devices', cloud_on: 'On', cloud_checking: 'Checking…', cloud_saving: 'Saving…', cloud_error: 'Can’t reach the server. Progress is still saved on this device', cloud_choice: 'Choose which progress to keep', cloud_paused: 'Paused until you choose', cloud_adopting: 'Loading your account’s progress…', cloud_toobig: 'Save too large to upload', cloud_now: 'Save now', cloud_ask: 'This account has progress saved on another device. Which one do you want?', cloud_ask_up: 'This device’s progress was saved with another account. Upload it to this one?', cloud_saved_at: 'Account:', cloud_this_device: 'This device', cloud_clears: 'clears', cloud_use_cloud: 'Load account progress', cloud_keep_device: 'Overwrite with this device', cloud_upload: 'Upload to this account', cloud_later: 'Later' });
Object.assign(D['zh-TW'], { cloud: '雲端存檔', cloud_guest: '登入後進度會存到帳號，換裝置也能繼續', cloud_on: '開啟', cloud_checking: '確認中…', cloud_saving: '儲存中…', cloud_error: '無法連線，進度仍存在此裝置', cloud_choice: '請選擇要使用的進度', cloud_paused: '已暫停，稍後再選', cloud_adopting: '正在載入帳號進度…', cloud_toobig: '存檔過大，無法上傳', cloud_now: '立即儲存', cloud_ask: '此帳號有其他裝置儲存的進度，要使用哪一個？', cloud_ask_up: '此裝置的進度原本存在其他帳號，要上傳到目前帳號嗎？', cloud_saved_at: '帳號：', cloud_this_device: '此裝置', cloud_clears: '次通關', cloud_use_cloud: '載入帳號進度', cloud_keep_device: '以此裝置覆蓋', cloud_upload: '上傳到此帳號', cloud_later: '稍後' });
// Exhaustion (round 2026-12-21): toast when a rage runs out.
Object.assign(D.ko, { beast_tired: '지쳤다! 한동안 느려져요 — 몰아칠 기회' });
Object.assign(D.en, { beast_tired: 'Exhausted! It slows down for a while — press the attack' });
Object.assign(D['zh-TW'], { beast_tired: '筋疲力盡！暫時變慢了 — 趁機猛攻' });
// Lance shield-bash counter stun (2026-12-21).
Object.assign(D.ko, { rise_stun:'올려베기! 몬스터가 기절했다', bash_stun: '방패치기! 몬스터가 기절했다' });
Object.assign(D.en, { rise_stun:'Rising cut! Stunned!', bash_stun: 'Shield bash! The monster is stunned' });
Object.assign(D['zh-TW'], { rise_stun:'上撩斬！魔物暈眩了', bash_stun: '盾擊！魔物暈眩了' });
// Lance dodge-in-place guard hint (2026-12-21).
Object.assign(D.ko, { c_roll_ln: '회피 · 방향 없이 누르고 있으면 방패 막기' });
Object.assign(D.en, { c_roll_ln: 'Dodge · Hold with no direction: shield guard' });
Object.assign(D['zh-TW'], { c_roll_ln: '迴避 · 不按方向長按：舉盾防禦' });
// Capture tranquilliser (2026-12-21, item round).
Object.assign(D.ko, { tranq_title: '포획 마취약', tranq_cost: '{n} 휘석 · 다음 혼자 사냥에 하나', tranq_name: '포획 마취약', tranq_d: '체력 25% 이하인 몬스터가 번개 덫에 걸리면 잠재워 포획해요. 보상 25% 추가', cap_hint: '지금 덫에 걸면 포획할 수 있어요', cap_go: '마취약이 들어갔다! 곧 잠들어요', captured: '포획 완료!', r_capture: '포획 보너스' });
Object.assign(D.en, { tranq_title: 'Capture tranq', tranq_cost: '{n} Luma · one for your next solo hunt', tranq_name: 'Capture tranq', tranq_d: 'When a beast at or below 25% health is caught in your shock trap, it falls asleep and is captured. +25% reward', cap_hint: 'Trap it now to capture it', cap_go: 'The tranq is in! It will fall asleep soon', captured: 'Captured!', r_capture: 'Capture bonus' });
Object.assign(D['zh-TW'], { tranq_title: '捕獲麻醉藥', tranq_cost: '{n} 輝石 · 下一場單人狩獵一個', tranq_name: '捕獲麻醉藥', tranq_d: '體力 25% 以下的魔物被雷擊陷阱困住時會睡著並被捕獲，獎勵多 25%', cap_hint: '現在用陷阱困住就能捕獲', cap_go: '麻醉藥生效了！牠快睡著了', captured: '捕獲完成！', r_capture: '捕獲獎勵' });
// Field goals (2026-12-24, content round #74).
Object.assign(D.ko, { fg_start: '현장 목표! 몬스터 체력 아래를 보세요', fg_won: '현장 목표 달성! 보상이 더해져요', fg_lost: '현장 목표를 놓쳤다', fg_hits: '{n}번 때리기', fg_weak: '약점 {n}번 맞히기', fg_clean: '맞지 않고 {n}번 때리기', fg_brk: '부위 하나 부수기', r_field: '현장 목표' });
Object.assign(D.en, { fg_start: 'Field goal! Check under the monster bar', fg_won: 'Field goal met! Bonus added', fg_lost: 'Field goal missed', fg_hits: 'Land {n} hits', fg_weak: 'Hit weak spots {n} times', fg_clean: 'Land {n} hits untouched', fg_brk: 'Break a part', r_field: 'Field goals' });
Object.assign(D['zh-TW'], { fg_start: '現場目標！請看魔物體力條下方', fg_won: '達成現場目標！已加上獎勵', fg_lost: '錯過了現場目標', fg_hits: '命中 {n} 次', fg_weak: '命中弱點 {n} 次', fg_clean: '不被打中命中 {n} 次', fg_brk: '破壞一個部位', r_field: '現場目標' });
// Mega potion (2026-12-23, item round #68).
Object.assign(D.ko, { mega_title: '큰 회복약', mega_cost: '하나 {n} 휘석 · 다음 혼자 사냥에 최대 2개', mega_name: '큰 회복약', mega_d: '물약 버튼 그대로. 체력이 절반 이하일 때(또는 물약이 없을 때) 마시면 물약 2.2배 회복에 스태미나도 가득', mega_drink: '큰 회복약! 기운이 넘친다', mega_tag: '큰 회복약 {n}' });
Object.assign(D.en, { mega_title: 'Mega potion', mega_cost: '{n} Luma each · up to 2 for your next solo hunt', mega_name: 'Mega potion', mega_d: 'Same potion button. Drunk at half health or below (or with no potions left), it heals 2.2× a potion and fills stamina', mega_drink: 'Mega potion! Full of strength', mega_tag: 'Mega {n}' });
Object.assign(D['zh-TW'], { mega_title: '大回復藥', mega_cost: '每瓶 {n} 輝石 · 下一場單人狩獵最多 2 瓶', mega_name: '大回復藥', mega_d: '同一個藥水按鈕。體力一半以下（或沒有藥水）時喝下，回復藥水的 2.2 倍並補滿耐力', mega_drink: '大回復藥！力量湧現', mega_tag: '大回復藥 {n}' });
// Hunt prep tab (user 2026-12-21: the folded list was too short on a phone).
Object.assign(D.ko, { tab_prep: '준비' });
Object.assign(D.en, { tab_prep: 'Prep' });
Object.assign(D['zh-TW'], { tab_prep: '準備' });
// Wild hive (map round #53).
Object.assign(D.ko, { hive_hint: '나무에 매달린 벌집을 치거나 쏘면 떨어져서, 벌떼가 가까운 몬스터를 덮쳐요', hive_drop: '벌집이 떨어졌다!', hive_bees: '벌떼가 몬스터를 덮쳤다! 한동안 둔해져요' });
Object.assign(D.en, { hive_hint: 'Hit or shoot the hive hanging from the tree: it drops, and the swarm goes for a nearby monster', hive_drop: 'The hive fell!', hive_bees: 'The swarm is on the monster! It slows for a while' });
Object.assign(D['zh-TW'], { hive_hint: '打或射樹上的蜂巢，它會掉下來，蜂群會撲向附近的魔物', hive_drop: '蜂巢掉下來了！', hive_bees: '蜂群撲向魔物！牠會遲鈍一陣子' });
Object.assign(D.ko, { mat_pick: '빛나는 소재를 주웠다! 이기면 보상에 더해져요', r_picked: '주운 소재', brk_drop_hint: '부위가 부서지면 빛나는 소재가 떨어져요. 40초 안에 주우세요' });
Object.assign(D.en, { mat_pick: 'Picked up a glowing material! Added to the reward if you win', r_picked: 'Picked up', brk_drop_hint: 'Broken parts drop a glowing material. Pick it up within 40 s' });
Object.assign(D['zh-TW'], { mat_pick: '撿到發光的素材！獲勝時加入報酬', r_picked: '撿到的素材', brk_drop_hint: '部位被破壞會掉出發光素材，40秒內撿起' });
// Intruder of an elite hunt (intruder.js): {i} = the beast that broke in, {m} = the quarry.
Object.assign(D.ko, { iv_warn: '{i} 난입!', iv_clash: '서로 싸우는 중! 지금 피해 +20%', iv_l: '{m} 쓰러짐! 지금이 기회', iv_w: '{i} 퇴각! {m}도 지쳤다', r_shed: '{i}의 흔적', iv_prov: '{i}, 헌터를 노린다! 잡을 수 있다', iv_dead: '{i} 토벌! {m}도 기가 꺾였다', iv_x: '{i}, 물러났다', r_felled: '{i} 토벌' });
Object.assign(D.en, { iv_warn: '{i} breaks in!', iv_clash: 'They fight! Your damage +20%', iv_l: '{m} is down! Strike now', iv_w: '{i} retreats! {m} is spent', r_shed: 'Left by {i}', iv_prov: '{i} turns on you! It can be hunted', iv_dead: '{i} is slain! {m} loses heart', iv_x: '{i} backs off', r_felled: '{i} slain' });
Object.assign(D['zh-TW'], { iv_warn: '{i}闖入！', iv_clash: '互鬥中！現在傷害+20%', iv_l: '{m}倒下！趁現在', iv_w: '{i}撤退！{m}也累了', r_shed: '{i}留下的素材', iv_prov: '{i}盯上獵人了！可以狩獵', iv_dead: '{i}討伐！{m}也氣勢受挫', iv_x: '{i}退走了', r_felled: '{i}討伐' });
Object.assign(D.ko, { rec_hit: '최대 한 방', rec_chain: '연속 타격', rec_new: '새 기록!', rec_best: '최고 {n}' });
Object.assign(D.en, { rec_hit: 'Biggest blow', rec_chain: 'Hit chain', rec_new: 'New best!', rec_best: 'best {n}' });
Object.assign(D['zh-TW'], { rec_hit: '最大一擊', rec_chain: '連續命中', rec_new: '新紀錄！', rec_best: '最佳 {n}' });
// Why a quest card is locked (user 2026-12-25); lock_beat and lock_rank are shown together.
Object.assign(D.ko, { lock_beat: '{m} 토벌', lock_rank: '또는 {n}단계 무기', lock_elite: '본편에서 먼저 토벌' });
Object.assign(D.en, { lock_beat: 'Beat {m}', lock_rank: 'or own a rank {n} weapon', lock_elite: 'Beat it in the story first' });
Object.assign(D['zh-TW'], { lock_beat: '討伐{m}', lock_rank: '或持有{n}階武器', lock_elite: '先在主線討伐' });
// Win streak (#89).
Object.assign(D.ko, { strk_row: '연승', strk_now: '{n}연승', strk_next: '다음 승리 +{p}%', strk_broke: '연승 끝 ({n}연승)' });
Object.assign(D.en, { strk_row: 'Win streak', strk_now: '{n} in a row', strk_next: 'next win +{p}%', strk_broke: 'Streak ended ({n} in a row)' });
Object.assign(D['zh-TW'], { strk_row: '連勝', strk_now: '{n}連勝', strk_next: '下次勝利 +{p}%', strk_broke: '連勝中斷（{n}連勝）' });
Object.assign(D.ko, { mst_row: '{w} 숙련', mst_lv: 'Lv{n}', mst_up: '레벨 업!', mst_need: '다음까지 {n}승', mst_max: '최고 레벨' });
Object.assign(D.en, { mst_row: '{w} mastery', mst_lv: 'Lv{n}', mst_up: 'Level up!', mst_need: '{n} wins to next', mst_max: 'max level' });
Object.assign(D['zh-TW'], { mst_row: '{w}熟練', mst_lv: 'Lv{n}', mst_up: '升級！', mst_need: '再{n}勝升級', mst_max: '最高等級' });
Object.assign(D.ko, { vine_hint: '가시덩굴이에요. 몬스터를 유인해 밟게 하면 덩굴이 다리를 잠깐 묶어요', vine_snare: '가시덩굴이 몬스터를 묶었다!' });
Object.assign(D.en, { vine_hint: 'Thorn vines: lure the monster across them and they bind its legs for a moment', vine_snare: 'The thorn vines caught the monster!' });
Object.assign(D['zh-TW'], { vine_hint: '荊棘藤蔓：引誘魔物踩上去，藤蔓會短暫纏住牠的腿', vine_snare: '荊棘藤蔓纏住了魔物！' });
// Enhancement show (2026-12-27).
Object.assign(D.ko, { fs_ok: '강화 성공!', fs_max: '최대 강화 달성!', fs_fail: '강화 실패', fs_keep: '장비와 강화 단계는 그대로예요', fs_next: '다음 성공 확률', fs_skip: '터치하면 바로 결과를 봐요', fs_close: '터치하면 대장간으로 돌아가요' });
Object.assign(D.en, { fs_ok: 'Enhanced!', fs_max: 'Fully enhanced!', fs_fail: 'Enhancement failed', fs_keep: 'Your gear and its level are unchanged', fs_next: 'Next chance', fs_skip: 'Tap to skip to the result', fs_close: 'Tap to return to the forge' });
Object.assign(D['zh-TW'], { fs_ok: '強化成功！', fs_max: '達到最高強化！', fs_fail: '強化失敗', fs_keep: '裝備與強化等級不變', fs_next: '下次成功率', fs_skip: '點一下直接看結果', fs_close: '點一下回到鍛造' });

Object.assign(D['ko'], {
  "bench_weapon": "무기",
  "bench_armor": "방어구",
  "bench_charm": "부적",
  "bench_trophy": "트로피",
  "bench_dye": "염색",
  "slot_buff": "전투 효과 · 트로피와 동시 착용",
  "slot_look": "머리 장식 · 능력치 변화 없음 · 동료에게도 보여요",
  "pet_bramble": "가시엄니 새끼",
  "pet_rhino": "자철코뿔소 새끼",
  "pet_stag": "이끼뿔사슴 새끼",
  "pet_basin": "연못등하마 새끼",
  "pet_penguin": "쇄빙황제 새끼",
  "pet_shrimp": "뇌관새우 새끼",
  "trait_bramble": "Lv 5 연속 물기 대기시간 −5초",
  "trait_rhino": "Lv 10 수정 폭발 대기시간 −20초",
  "trait_stag": "체력 60% 미만부터 회복",
  "trait_basin": "회복량 +20%",
  "trait_penguin": "기본 마비 시간 +0.25초",
  "trait_shrimp": "방해 기술 대기시간 −3초"
});

Object.assign(D['en'], {
  "bench_weapon": "Weapon",
  "bench_armor": "Armor",
  "bench_charm": "Charm",
  "bench_trophy": "Trophy",
  "bench_dye": "Dye",
  "slot_buff": "Combat bonus · Compatible with trophies",
  "slot_look": "Headwear only · No stat changes · Visible in co-op",
  "pet_bramble": "Bramble pup",
  "pet_rhino": "Lodestone calf",
  "pet_stag": "Mossback fawn",
  "pet_basin": "Pond hippo calf",
  "pet_penguin": "Icebreaker chick",
  "pet_shrimp": "Pistol shrimp fry",
  "trait_bramble": "Lv 5 flurry cooldown −5 s",
  "trait_rhino": "Lv 10 burst cooldown −20 s",
  "trait_stag": "Heals below 60% HP",
  "trait_basin": "Healing +20%",
  "trait_penguin": "Base paralysis +0.25 s",
  "trait_shrimp": "Disrupt cooldown −3 s"
});

Object.assign(D['zh-TW'], {
  "bench_weapon": "武器",
  "bench_armor": "防具",
  "bench_charm": "護符",
  "bench_trophy": "戰利品",
  "bench_dye": "染色",
  "slot_buff": "戰鬥加成 · 可同時佩戴戰利品",
  "slot_look": "頭部裝飾 · 不影響能力 · 隊友也看得到",
  "pet_bramble": "荊牙幼崽",
  "pet_rhino": "磁角犀幼崽",
  "pet_stag": "苔角幼鹿",
  "pet_basin": "池背河馬幼崽",
  "pet_penguin": "破冰帝企鵝寶寶",
  "pet_shrimp": "雷鳴蝦幼崽",
  "trait_bramble": "Lv 5 連咬冷卻 −5 秒",
  "trait_rhino": "Lv 10 水晶爆發冷卻 −20 秒",
  "trait_stag": "體力低於 60% 開始治療",
  "trait_basin": "治療量 +20%",
  "trait_penguin": "基礎麻痺時間 +0.25 秒",
  "trait_shrimp": "干擾技冷卻 −3 秒"
});

Object.assign(D['ko'], {"try_on": "착용 미리보기", "try_close": "닫기", "try_prev": "이전 장식", "try_next": "다음 장식", "try_turn": "회전", "try_face": "얼굴 확대", "try_bust": "상반신", "try_drag": "드래그해서 회전", "try_worn": "착용 중", "try_unowned": "미보유"});

Object.assign(D['en'], {"try_on": "Try on", "try_close": "Close", "try_prev": "Previous", "try_next": "Next", "try_turn": "Rotate", "try_face": "Close-up", "try_bust": "Upper body", "try_drag": "Drag to rotate", "try_worn": "Equipped", "try_unowned": "Not owned"});

Object.assign(D['zh-TW'], {"try_on": "試戴", "try_close": "關閉", "try_prev": "上一件", "try_next": "下一件", "try_turn": "旋轉", "try_face": "臉部特寫", "try_bust": "上半身", "try_drag": "拖曳旋轉", "try_worn": "佩戴中", "try_unowned": "未擁有"});
