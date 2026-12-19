import { language } from '../songquiz/lang.mjs'
const data = new Map([
  ['활동 점수', ['Activity points', '活動分數']],
  [
    '활동 점수가 있는 참가자야.',
    ['Undo activity points before removing this player.', '請先撤銷該玩家的活動分數。'],
  ],
  [
    '3문제 · 30초씩 5턴. 정답 5점 · 가장 가까운 오답 2점, 아무도 못 맞히면 3점!',
    [
      '3 puzzles, 5 turns of 30s each. Solve for 5; closest miss gets 2, or 3 if nobody solves.',
      '3 題，每題 5 回合、每回合 30 秒。答對得 5 分，最接近的錯答得 2 分，無人答對則得 3 分！',
    ],
  ],
  [
    '한 명씩 20초! 내 폰에서 탑을 쌓고 TV에서 함께 봐.',
    ['20 seconds each. Stack on your phone and watch on TV.', '每人 20 秒，在手機上疊方塊，大螢幕同步轉播。'],
  ],
  ['음악 → 국기 → 탑쌓기 순서로 진행해.', ['Music → Flags → Tower Stack', '音樂 → 國旗 → 疊疊塔']],
  [
    '한 장 보고 베팅 · 5장 이상으로 21이면 딜러 블랙잭도 이겨.',
    [
      'Bet after seeing one card. A 21 with 5+ cards beats even a dealer blackjack.',
      '看一張牌再下注。集滿 5 張以上湊成 21 點，連莊家黑傑克都能贏！',
    ],
  ],
  [
    '7장 중 가장 강한 5장 · 최대 5판. 7명부터 버리기 생략, 마지막 패가 부족하면 공용 1장.',
    [
      'Best 5 of 7 · up to 5 hands. With 7+ players, no discard. Last card shared only if needed.',
      '七選五，最多 5 局。7 人以上不棄牌，牌不夠時最後一張共用。',
    ],
  ],
  [
    '블랙잭 → 홀덤 → 세븐포커 · 각각 최대 5판',
    [
      'Blackjack → Hold’em → Seven-card Stud · up to 5 hands each',
      '21 點 → 德州撲克 → 七張梭哈，各最多 5 局',
    ],
  ],
  [
    '음악 → 국기 → 블랙잭 → 홀덤 순서로 자동 진행해. TV는 확장 화면으로 연결해 줘.',
    [
      'Music → Flags → Blackjack → Hold’em. Use an extended desktop for TV.',
      '音樂 → 國旗 → 21 點 → 德州撲克。請將電視設為延伸螢幕。',
    ],
  ],
  ['TV를 확장 화면으로 연결해 줘.', ['Use the TV as an extended display.', '請將電視設為延伸螢幕。']],
  ['TV에서 본 국기를 기억해 줘.', ['Remember the flags you see on TV.', '記住大螢幕上的國旗。']],
  [
    '각 5판 · 최종 칩 순위로 적립. 1인 연습은 이긴 판마다 1점.',
    [
      '5 hands each. Final chip rank scores points. Solo: 1 point per win.',
      '各 5 局，依最終籌碼排名計分。單人練習每贏一局得 1 分。',
    ],
  ],
  [
    '앞선 입력을 확인 중이야. 잠시 후 다시 눌러 줘.',
    ['Still processing. Try again in a moment.', '上一個操作處理中，請稍後再試。'],
  ],
  ['최고', ['Best', '最高']],
  ['층', [' floors', ' 層']],
  ['점', [' pts', ' 分']],
  [
    '이 브라우저에서는 모임 기록을 보존할 수 없어.',
    ['This browser can’t save your party.', '這個瀏覽器無法儲存聚會紀錄。'],
  ],
  ['관전 중', ['Spectating', '觀戰中']],
  ['닉네임', ['Nickname', '暱稱']],
  ['참가', ['Join', '加入']],
  ['준비 완료 ✓', ['Ready ✓', '已準備 ✓']],
  ['준비하기', ['Ready up', '準備好了']],
  ['현장', ['In person', '現場']],
  ['재연결 대기', ['Reconnecting', '等待重新連線']],
  ['준비 ✓', ['Ready ✓', '準備 ✓']],
  ['입장', ['Joined', '已加入']],
  ['참가 취소', ['Remove player', '移除玩家']],
  ['참가 QR', ['Join QR', '加入用 QR 碼']],
  ['초대 링크 복사', ['Copy invite link', '複製邀請連結']],
  ['이 PC로 참가', ['Join on this PC', '用這台電腦加入']],
  ['이름 또는 팀명', ['Player or team', '姓名或隊名']],
  ['추가', ['Add', '新增']],
  ['게임', ['Game', '遊戲']],
  ['탑쌓기', ['Tower Stack', '疊疊塔']],
  ['단어 온도', ['Word Heat', '猜詞溫度計']],
  ['3종 연속 · 음악 → 국기 → 탑쌓기', ['Music → Flags → Tower', '音樂 → 國旗 → 疊疊塔']],
  ['뮤직버저 → 국기특급', ['Music Buzzer → Flag Express', '音樂搶答 → 國旗快車']],
  ['블랙잭 → 홀덤 포커', ['Blackjack → Hold’em', '21 點 → 德州撲克']],
  ['블랙잭', ['Blackjack', '21 點']],
  ['홀덤 포커', ['Texas Hold’em', '德州撲克']],
  ['세븐포커', ['Seven-card Stud', '七張梭哈']],
  ['카드 3종 · 블랙잭 → 홀덤 → 세븐포커', ['Blackjack → Hold’em → Stud', '21 點 → 德州撲克 → 七張梭哈']],
  [
    '4종 연속 · 음악 → 국기 → 블랙잭 → 홀덤',
    ['Music → Flags → Blackjack → Hold’em', '音樂 → 國旗 → 21 點 → 德州撲克'],
  ],
  ['뮤직버저만', ['Music Buzzer', '音樂搶答']],
  ['국기특급만', ['Flag Express', '國旗快車']],
  ['선곡', ['Playlist', '選曲']],
  ['출제 방식', ['Puzzle type', '出題方式']],
  ['일반 · 한 단어', ['Classic · 1 word', '經典 · 一個詞']],
  ['무한 조합 · 두 단어', ['Remix · 2 words', '無限組合 · 兩個詞']],
  ['직접 출제', ['Custom words', '自己出題']],
  ['단어 출처', ['Word sources', '詞庫來源']],
  ['정답 1~3개 · 쉼표로 구분', ['1–3 answers, comma-separated', '輸入 1～3 個答案，用逗號分隔']],
  ['1인 연습 시작', ['Start solo practice', '開始單人練習']],
  ['파티 시작', ['Start party', '開始派對']],
  ['점수 더하기', ['Add points', '加分']],
  ['현장 게임 등수 기록', ['Record in-person results', '記錄現場遊戲名次']],
  ['등수', ['Place', '名次']],
  ['확인 후 반영', ['Review & save', '確認並儲存']],
  ['직전 기록 취소', ['Undo last result', '撤銷上一場']],
  ['경기 ·', [' games ·', ' 場 ·']],
  ['까지', [' end', ' 截止']],
  ['우리 점수판', ['Scoreboard', '計分板']],
  ['대기실 ·', ['Lobby ·', '大廳 ·']],
  ['경기별 기록', ['Game history', '各場紀錄']],
  ['· 취소됨', ['· Undone', '· 已撤銷']],
  ['칩', [' chips', ' 籌碼']],
  ['등', [' place', ' 名']],
  ['점 · 연장', [' pts · OT ', ' 分 · 加賽 ']],
  ['곡', [' songs', ' 首']],
  ['진행자가 모임을 준비하고 있어.', ['The host is setting up.', '主持人正在準備中。']],
  ['모임 점수판', ['Party scoreboard', '派對計分板']],
  ['얼마나 놀까?', ['How long is the party?', '要玩到什麼時候？']],
  ['기간', ['Duration', '期間']],
  ['오늘 자정까지', ['Until midnight', '今天午夜']],
  ['이번 일요일까지', ['Through Sunday', '本週日結束']],
  ['종료 시각 지정', ['Set an end time', '自訂結束時間']],
  ['등수로 적립', ['Points by rank', '按名次計分']],
  ['자유 점수', ['Custom points', '自由計分']],
  ['시작', ['Start', '開始']],
  [
    '이 브라우저에 최근 모임 하나를 저장해. 중간에 껐다가 같은 기기에서 이어갈 수 있어.',
    [
      'The latest party is saved in this browser. Resume here on this device.',
      '此瀏覽器會保留最近一次聚會，可在同一台裝置上繼續。',
    ],
  ],
  ['경기　/　누적 점수', [' games / total points', ' 場 / 累計分數']],
  ['다음은', ['Up next: ', '下一場：']],
  ['모임 종료', ['Party over', '聚會結束']],
  ['연습 결과', ['Practice results', '練習結果']],
  ['종합 순위', ['Overall standings', '總排名']],
  ['곧 자동으로 시작해.', ['Starting automatically…', '即將自動開始…']],
  ['참가자 재연결을 기다리고 있어.', ['Waiting for players to reconnect.', '等待玩家重新連線。']],
  ['연습 기록 비우고 대기실로', ['Clear practice & return', '清除練習分數並返回']],
  ['대기실로', ['Back to lobby', '返回大廳']],
  ['뮤직버저', ['Music Buzzer', '音樂搶答']],
  ['정답자 없음', ['No correct answers', '無人答對']],
  ['초', ['s', ' 秒']],
  ['이 곡은 건너뛸게.', ['Skipping this song.', '跳過這首歌。']],
  ['재생 준비 중…', ['Getting ready…', '準備播放中…']],
  ['재생 문제 · 곡 제외', ['Playback issue · skip', '播放異常 · 跳過']],
  ['국기특급', ['Flag Express', '國旗快車']],
  ['연장전', ['Tiebreaker', '加賽']],
  ['TV를 봐 줘', ['Watch the TV', '看大螢幕']],
  ['정답 공개', ['Answers', '公布答案']],
  ['제출 완료', ['Submitted', '已送出']],
  ['연장전 관전', ['Watching tiebreaker', '觀看加賽']],
  ['명 제출', [' submitted', ' 人已送出']],
  ['번', [' option', ' 號']],
  ['제출하기', ['Submit', '送出']],
  [
    '티오가 진행할게. 먼저 모임 기간을 정해 줘.',
    ['I’m Tio, your host. Set the party duration.', '我是主持人 Tio，先選聚會時間吧！'],
  ],
  ['현장 경기 결과를 기록해 줘.', ['Enter your in-person results.', '請記錄現場遊戲結果。']],
  [
    'QR을 찍고 폰에서 준비를 눌러 줘.',
    ['Scan the QR code and tap Ready on your phone.', '掃描 QR 碼，然後在手機上按準備。'],
  ],
  ['이번 경기는 끝! 다음은', ['Game over! Next:', '這場結束！下一場：']],
  ['블록이 겹칠 때 폰을 눌러 줘.', ['Tap your phone when the blocks line up.', '方塊重疊時點一下手機。']],
  ['TV에 나오는 국기 열 개를 기억해 줘.', ['Remember the ten flags on TV.', '記住螢幕上出現的十面國旗。']],
  ['폰에서 카드를 확인해 줘.', ['Check your cards on your phone.', '在手機上看自己的牌。']],
  ['종합', ['Overall:', '總排名：']],
  ['점으로 1위!', [' points to win!', ' 分奪冠！']],
  ['정산한 경기가 없어.', ['No results yet.', '還沒有比賽結果。']],
  ['연습 끝! 총', ['Practice complete! Total:', '練習結束！總共']],
  ['점이야.', [' points.', ' 分。']],
  [
    '폰에서 노래 제목을 먼저 맞혀 줘!',
    ['Be first to pick the song title on your phone!', '快在手機上搶答歌名！'],
  ],
  ['정답!', [' got it!', ' 答對了！']],
  ['정답은', ['Answer:', '答案是']],
  ['최종 점수를 볼게.', ['Let’s see the final scores.', '來看看最後的分數！']],
  ['다음 곡 갈게.', ['Next song!', '下一首！']],
  ['재생할 수 없는 곡이야.', ['This song is unavailable.', '這首歌無法播放。']],
  ['음악을 듣고 폰에서 골라 줘.', ['Listen and choose on your phone.', '聽音樂，在手機上選歌名。']],
  ['온도를 공개할게!', ['Let’s see the temperatures!', '公布溫度！']],
  ['제시된 주제에서 한 단어씩 적어 줘.', ['Guess one word from the category.', '看主題，每人猜一個詞。']],
  ['다음 힌트를 확인해 봐.', ['Check the next clue.', '看看下一個提示。']],
  ['님 차례! 폰에서 쌓아 줘.', [', your turn! Stack on your phone.', '，換你了！在手機上疊方塊。']],
  ['님 도전 중 · 떨어져도 계속 쌓아!', [' is stacking. Missed? Keep going!', ' 挑戰中！掉了也能繼續疊。']],
  ['시간 종료! 최고', ['Time! Best:', '時間到！最高']],
  ['층!', [' floors!', ' 層！']],
  ['공동 선두만 연장전!', ['Tied leaders only!', '只有並列第一的玩家加賽！']],
  ['국기 열 개를 기억해 줘.', ['Remember ten flags.', '記住十面國旗。']],
  ['화면에 집중!', ['Eyes on the screen!', '看大螢幕！']],
  ['봤던 국기 다섯 개를 골라 줘.', ['Pick five flags you saw.', '選出五面看過的國旗。']],
  ['개', [' correct', ' 面']],
  ['턴　제출', [' turns · in', ' 回合　已送出']],
  ['경기 중단', ['Stop game', '中止本場']],
  ['안녕, 오늘 진행은 티오가 맡을게.', ['Hi, I’m Tio, your host!', '嗨，我是今天的主持人 Tio！']],
  ['한 번 모이면,', ['Scan once.', '掃一次，']],
  ['끝까지 한 방.', ['Play all night.', '玩整晚。']],
  [
    '음악과 국기 퀴즈부터 블랙잭·홀덤·세븐포커까지.',
    ['Music, flags, cards, tower stacking and word games.', '猜歌、國旗、撲克、疊疊塔、猜詞。'],
  ],
  ['티오가 진행하고 점수를 모아 줄게.', ['I’ll host and keep score.', '我來主持，幫大家計分。']],
  ['QR 파티 만들기 · 1인 연습 가능', ['Create QR party · solo welcome', '建立 QR 派對 · 也能單人練習']],
  ['점수판만 열기', ['Scoreboard only', '只開計分板']],
  ['지난 모임 이어가기', ['Resume last party', '繼續上次聚會']],
  ['마지막 기록 보기', ['View last results', '查看上次紀錄']],
  [
    '새 모임의 첫 저장 시 기존 이어하기가 교체돼. 계속할까?',
    ['Saving a new party will replace the last one. Continue?', '新聚會會取代上次的存檔。要繼續嗎？'],
  ],
  ['이미 열려 있는 진행 창으로 돌아가 줘.', ['Return to the open host window.', '請回到已開啟的主持視窗。']],
  ['저장 공간 부족', ['Not enough storage.', '儲存空間不足。']],
  ['단어장 복구 중…', ['Restoring dictionary…', '正在還原詞庫…']],
  [
    '단어장을 불러오지 못했어. 새로고침해 줘.',
    ['Dictionary unavailable. Refresh and retry.', '無法載入詞庫，請重新整理。'],
  ],
  [
    '서로 다른 한글 단어 1~3개를 2~12글자로 적어 줘.',
    ['Enter 1–3 different words from the word list.', '請從詞庫選 1～3 個不同的詞。'],
  ],
  [
    '단어장 준비 중… 처음 한 번 약 19MB',
    ['Loading dictionary… About 19 MB the first time.', '正在載入詞庫，首次約 19 MB。'],
  ],
  [
    '사전에 없는 정답이 있어. 다른 단어로 바꿔 줘.',
    ['Answer not in dictionary. Choose another.', '題目不在詞庫中，請換一個詞。'],
  ],
  ['선곡 중…', ['Picking songs…', '選曲中…']],
  [
    '이 주제의 곡이 부족해. 다른 주제를 골라 줘.',
    ['Too few songs. Pick another theme.', '歌曲不足，請換個主題。'],
  ],
  [
    '단어장을 불러오지 못했어. 다시 시작해 줘.',
    ['Couldn’t load dictionary. Try again.', '詞庫載入失敗，請再試一次。'],
  ],
  [
    '곡 목록이나 YouTube에 연결할 수 없어. 국기특급만 선택할 수도 있어.',
    ['Can’t load songs or YouTube. Try Flag Express.', '無法載入歌曲或 YouTube，先玩國旗快車吧。'],
  ],
  [
    '일곱 턴 안에 두 단어를 찾아. 단어 하나를 내면 두 온도가 나와. 정답은 각각 5점이야.',
    [
      'Find both words in seven turns. Each guess shows two temperatures. Each answer earns five points.',
      '七回合內猜出兩個詞，每猜一次會顯示兩個溫度。每個答案 5 分。',
    ],
  ],
  [
    '한 문제에 다섯 턴이야. 정답은 모두 5점. 가장 가까운 오답은 2점, 정답자가 없으면 3점이야. 한 문제에 점수는 한 번만 받아.',
    [
      'Five turns. Solve for 5. Closest miss gets 2, or 3 if nobody solves. Score once per puzzle.',
      '每題五回合。答對 5 分，最接近的錯答 2 分，無人答對則 3 分。每題只計分一次。',
    ],
  ],
  ['번째 문제,', [' · turn', ' 題，第']],
  ['번째 턴이야.', ['.', ' 回合。']],
  [
    '한 명씩 20초야. 내 차례에 폰에서 탑을 눌러. 겹친 부분만 남고, 연속 퍼펙트 세 번부터 폭이 늘어. 떨어져도 최고층은 남아.',
    [
      'You have 20 seconds. Tap to stack. Only overlaps stay. Three perfect drops in a row start restoring width. Your best height counts.',
      '每人 20 秒，點手機疊方塊。只留下重疊部分。連續三次完美就開始恢復寬度，記最高層數。',
    ],
  ],
  ['차례 · 남은 시간', [' is playing ·', ' 挑戰中 · 剩下']],
  ['초.', ['s left.', ' 秒。']],
  ['번째 판.', [' hands.', ' 局。']],
  ['한 장 버리고', ['Discard one card, then', '先棄一張牌，再']],
  [
    '한 장을 공개해. 공개패가 강한 사람부터 베팅하고, 일곱 장 중 가장 좋은 다섯 장으로 겨뤄. 동점은 팟을 나눠.',
    [
      'Reveal one card. Strongest visible hand bets first. Best five of seven wins. Ties split the pot.',
      '亮出一張牌。明牌最大者先下注，七張選五張比大小，平手平分底池。',
    ],
  ],
  [
    '손패 두 장과 공용 카드로 가장 강한 다섯 장을 만들어.',
    [
      'Make your best five-card hand with two hole cards and the board.',
      '用兩張底牌和公牌組成最強的五張牌。',
    ],
  ],
  [
    '같은 숫자나 문자 두 장이면 베팅액을 한 번 더 걸고 스플릿할 수 있어. 분할한 두 장 21은 일반 21이야. 21을 넘지 않고 딜러를 이겨. 5장 이상으로 21이면 딜러 블랙잭도 이겨.',
    [
      'Match the bet to split a pair. A split 21 isn’t blackjack. Beat the dealer without going over 21. A 21 with five or more cards beats blackjack.',
      '同點數對子可再下同額注分牌。分牌後的 21 點不算黑傑克。別超過 21 點，比莊家大就贏。五張以上湊成 21 點還能贏黑傑克。',
    ],
  ],
  ['이긴 판마다 1점.', ['One point per win.', '每贏一局得 1 分。']],
  ['최종 칩 순위로 점수를 받아.', ['Points depend on final chip rank.', '依最終籌碼排名計分。']],
  ['연장전.', ['Tiebreaker.', '加賽。']],
  ['연장', ['Tiebreak', '加賽']],
  ['아직 참가자가 없어.', ['No players yet.', '還沒有人加入。']],
  ['기록이 없어.', ['No results yet.', '暫無紀錄。']],
  [
    '단어 온도는 획득한 점수, 탑쌓기는 최고층이 점수야. 맞힌 곡과 국기 하나당 1점, 카드 게임은 이긴 판마다 1점. 대기실로 돌아오면 연습 점수는 초기화돼.',
    [
      'Word Heat uses its score, Tower uses best height. One point per song, flag or hand won. Practice resets in the lobby.',
      '猜詞看得分，疊塔看最高層。每首歌、每面旗或每局牌勝出得一分。回大廳練習分數會歸零。',
    ],
  ],
  ['기록할 점수를 입력하고 확인해 줘.', ['Enter scores and confirm.', '輸入分數並確認。']],
  [
    '4명이면 1등부터 3, 2, 1, 0점. 동점은 해당 순위 점수를 나눠 가져.',
    [
      'With four players: 3, 2, 1, 0 points in order. Ties share the points.',
      '四人依序得 3、2、1、0 分。平手平分名次分數。',
    ],
  ],
  [
    '30초 안에 노래 제목을 제일 먼저 맞히면 1점. 기회는 한 번이야.',
    [
      'First correct title within 30 seconds wins one point. One try per song.',
      '30 秒內第一位猜對歌名的人得 1 分，每首歌只能答一次。',
    ],
  ],
  [
    'TV에서 본 국기 다섯 개를 폰에서 고르고 제출해 줘. 하나당 1점이야.',
    ['Submit five flags you saw on TV. One point each.', '用手機選出大螢幕上看過的五面國旗，每面 1 分。'],
  ],
  ['곡 중', [' songs,', ' 首中完成']],
  ['곡 완료.', [' played.', ' 首。']],
  ['라운드.', [' rounds.', ' 回合。']],
  ['지금까지', ['Completed:', '目前完成']],
  ['경기를 마쳤어.', [' games.', ' 場。']],
  ['게임 시작은 진행 노트북에서 가능해.', ['Start games on the host laptop.', '請在主持電腦上開始遊戲。']],
  [
    '지금 판을 끝내고 대기실에서 시작해 줘.',
    ['Finish this game first, then start in the lobby.', '先結束這一場，再從大廳開始。'],
  ],
  [
    '“현재 순위”, “종합 점수”, “규칙”이나 “진행 상황”을 물어봐.',
    ['Ask about scores, total points, rules or progress.', '可以問排名、總分、規則或進度。'],
  ],
  [
    '남은 문제는 자동 출제돼. 출제자는 정답을 아니까 관전해 줘.',
    [
      'Blank rounds are generated. The host knows the answers and should sit out.',
      '剩下的題目會自動產生，出題者請觀戰。',
    ],
  ],
  [
    '3문제 · 7턴 안에 두 단어를 찾아. 하나당 5점!',
    ['3 puzzles · solve both words in 7 turns, 5 points each!', '3 題，每題 7 回合猜兩個詞，各 5 分！'],
  ],
  ['반영할까?', ['Save these scores?', '確認計分？']],
  ['남은 칩을 모두 걸까?', ['Go all in?', '要全下嗎？']],
  ['진행 중인 경기만 취소할까?', ['Stop the current game only?', '只中止這一場？']],
  ['이 곡을 점수에서 제외할까?', ['Exclude this song from scoring?', '這首歌不計分嗎？']],
  ['마지막 점수 반영을 취소할까?', ['Undo the last result?', '撤銷上一場結果？']],
  ['로열 플러시', ['Royal flush', '皇家同花順']],
  ['하이 카드', ['High card', '高牌']],
  ['원페어', ['One pair', '一對']],
  ['투페어', ['Two pair', '兩對']],
  ['트리플', ['Three of a kind', '三條']],
  ['스트레이트', ['Straight', '順子']],
  ['플러시', ['Flush', '同花']],
  ['풀하우스', ['Full house', '葫蘆']],
  ['포카드', ['Four of a kind', '鐵支']],
  ['스트레이트 플러시', ['Straight flush', '同花順']],
  ['뒷면', ['Face down', '暗牌']],
  [
    '폰에서 버릴 카드 한 장을 골라 줘.',
    ['Pick a card to discard on your phone.', '在手機上選一張要棄掉的牌。'],
  ],
  ['상대에게 보여줄 카드 한 장을 골라 줘.', ['Choose one card to show everyone.', '選一張要亮出的牌。']],
  ['마지막 카드야.', ['Last card.', '最後一張。']],
  ['다음 카드를 펼칠게.', ['Next card.', '發下一張牌。']],
  ['마지막은 공용 카드!', ['Last card is shared!', '最後一張是公牌！']],
  ['마지막 베팅!', ['Final bets!', '最後一輪下注！']],
  ['차례야.', [' to act.', ' 行動。']],
  ['승리!', [' wins!', ' 獲勝！']],
  [
    '베팅 마감! 폰에서 뒷장을 확인해 줘.',
    ['Bets closed! Check your hidden card.', '下注結束！在手機上查看暗牌。'],
  ],
  ['첫 장을 보고 베팅해 줘.', ['See your first card, then bet.', '先看第一張牌，再下注。']],
  [
    '딜러 차례야. 곧 뒷장을 공개할게.',
    ['Dealer’s turn. Revealing the hidden card.', '輪到莊家，準備翻開暗牌。'],
  ],
  ['공용 카드를 펼칠게.', ['Revealing the board.', '準備翻開公牌。']],
  ['이번 판은 이긴 사람이 없어.', ['No winners this hand.', '這一局沒有人贏。']],
  ['폴드', ['Fold', '棄牌']],
  ['내 패', ['My hand', '我的手牌']],
  ['올인', ['All in', '全下']],
  ['버릴 카드', ['Discard', '棄掉']],
  ['공개할 카드', ['Reveal', '亮出']],
  ['한 장 선택', ['Pick one', '選一張']],
  ['선택 완료', ['Locked in', '已選好']],
  ['비공개', ['Hidden', '暗牌']],
  ['공개', ['Visible', '明牌']],
  ['콜', ['Call', '跟注']],
  ['체크', ['Check', '過牌']],
  ['레이즈', ['Raise', '加注']],
  ['베팅', ['Bet', '下注']],
  ['하프', ['Half', '一半']],
  ['내 칩', ['My chips', '我的籌碼']],
  ['· 총 베팅', ['· Total bet', '· 總下注']],
  ['· 베팅', ['· Bet', '· 下注']],
  ['한 장 더', ['Hit', '要牌']],
  ['멈추기', ['Stand', '停牌']],
  ['더블', ['Double', '加倍']],
  ['스플릿 +', ['Split +', '分牌 +']],
  ['팟', ['Pot', '底池']],
  ['버리기', ['Discard', '棄牌']],
  ['첫 공개', ['First reveal', '首次亮牌']],
  ['마지막 공용패', ['Shared river', '最後一張共用']],
  ['장', [' cards', ' 張']],
  ['·　블라인드', ['· Blinds', '· 盲注']],
  ['딜러', ['Dealer', '莊家']],
  ['선택 중', ['Choosing', '選擇中']],
  ['대기', ['Waiting', '等待']],
  ['합계', ['Total', '合計']],
  ['스플릿', ['Split', '分牌']],
  ['관전', ['Watching', '觀戰']],
  ['5장+ 21!', ['5+ card 21!', '五張以上 21 點！']],
  ['블랙잭!', ['Blackjack!', '黑傑克！']],
  ['정산', ['Results', '結算']],
  ['내 차례 ·', ['Your turn ·', '輪到你 ·']],
  ['종료', ['Time', '結束']],
  ['도전 중', [' is playing', ' 挑戰中']],
  ['다음은 내 차례야.', ['You’re next.', '下一位是你。']],
  ['잠시 기다려 줘.', ['Hang tight.', '請稍候。']],
  ['내 기록', ['My best', '我的紀錄']],
  ['블록 놓기', ['Drop block', '放下方塊']],
  ['잠시 후 시작', ['Get ready', '準備開始']],
  ['다시 도전!', ['Try again!', '再來！']],
  ['탑을 탭해서 놓기', ['Tap the tower to drop', '點塔放下方塊']],
  ['● 실시간 중계', ['● Live', '● 即時轉播']],
  ['이번 턴에는 더 낼 수 없어.', ['Already submitted this turn.', '這回合已送出。']],
  [
    '사전에 없는 단어야. 다른 단어를 적어 줘.',
    ['Not in the dictionary. Try another word.', '詞庫中沒有這個詞，換一個試試。'],
  ],
  ['이미 나온 단어야. 다른 단어를 적어 줘.', ['Already guessed. Try another.', '這個詞出現過了，換一個吧。']],
  ['떠오르는 단어', ['Enter a word', '輸入一個詞']],
  ['추측 단어', ['Guess', '猜詞']],
  ['제출', ['Submit', '送出']],
  ['턴', [' turns', ' 回合']],
  ['정답', ['Answer', '答案']],
  ['동시 공개', ['Reveal', '同步揭曉']],
  ['내 답 ·', ['My guess ·', '我的答案 ·']],
  [
    '한 번에 한 단어! A와 B를 모두 찾아 줘.',
    ['One guess at a time. Find A and B!', '每次猜一個詞，找出 A 和 B！'],
  ],
  [
    '한 단어씩 적어 줘. 전원이 내면 동시에 열려.',
    ['One word each. Answers appear together.', '每人猜一個詞，全員送出後一起揭曉。'],
  ],
  ['창 숨김 · 대기', ['Tab hidden · paused', '視窗隱藏 · 暫停']],
  ['음악 재생 중', ['Music playing', '音樂播放中']],
  ['안내 중', ['Speaking', '播報中']],
  ['한 문장 듣는 중', ['Listening once', '聆聽一句話']],
  ['● 듣고 있어 · 7초', ['● Listening · 7s', '● 聆聽中 · 7 秒']],
  ['● “MC” 또는 “티오” 대기', ['● Say “MC” or “Tio”', '● 請說「MC」或「主持人」']],
  ['마이크 준비 중', ['Preparing mic', '準備麥克風']],
  ['응, 듣고 있어! 무엇을 도와줄까?', ['I’m listening. What do you need?', '我在聽，想問什麼？']],
  ['다시 “MC”나 “티오”라고 불러 줘.', ['Say “MC” or “Tio” again.', '請再叫一次「MC」或「主持人」。']],
  ['소리 끄기', ['Mute', '靜音']],
  [
    '응! 한 문장 모드야. 마이크를 다시 누르고 바로 질문해 줘.',
    ['Tap the mic again and ask one question.', '請再按一下麥克風，直接問一句話。'],
  ],
  [
    '마이크 권한과 한국어 인식 지원을 확인해 줘.',
    ['Check mic permissions and English recognition.', '請檢查麥克風權限和中文語音辨識支援。'],
  ],
  ['마이크를 시작하지 못했어.', ['Couldn’t start the mic.', '無法啟用麥克風。']],
  ['마이크 켜기', ['Enable mic', '開啟麥克風']],
  ['카드를 나눠 줄게.', ['Dealing cards.', '準備發牌。']],
  ['소리 켜기', ['Enable sound', '開啟聲音']],
  ['티오가 진행할게.', ['I’m Tio, your host.', '由我 Tio 來主持！']],
  [
    '음악 또는 안내가 끝나면 켜 줘.',
    ['Wait for the music or announcement to finish.', '等音樂或播報結束再開啟。'],
  ],
  ['한국어 인식 확인 중…', ['Checking English recognition…', '檢查中文語音辨識中…']],
  [
    '기기에 한국어 음성 인식 팩을 내려받을까?',
    ['Download the on-device English speech pack?', '要下載裝置端中文語音包嗎？'],
  ],
  [
    '한국어 인식 팩 설치를 마친 뒤 다시 눌러 줘.',
    ['Try again after installing the English speech pack.', '安裝中文語音包後請再試一次。'],
  ],
  ['마이크 끄기', ['Mic off', '關閉麥克風']],
  [
    '기기 내 한국어 인식이 지원되지 않아. 브라우저의 외부 음성 서비스로 주변 소리까지 전송될 수 있어. 참석자 동의를 받고 지금 한 문장만 말할까?',
    [
      'On-device English recognition is unavailable. The browser may send background sound to an external speech service. With everyone’s consent, capture one phrase now?',
      '無法使用裝置端中文辨識。瀏覽器可能將周遭聲音傳給外部語音服務。取得大家同意後，要辨識一句話嗎？',
    ],
  ],
  [
    '기기 내 한국어 인식을 쓸 수 없어. 채팅으로 말해 줘.',
    ['On-device recognition unavailable. Type instead.', '無法使用裝置端辨識，請改用文字。'],
  ],
  ['안내가 끝난 뒤 다시 눌러 줘.', ['Try after the announcement.', '播報結束後再試。']],
  ['한 문장 듣는 중 · 취소', ['Listening once · cancel', '聆聽一句 · 取消']],
  ['카드를 확인해 줘.', ['Check your cards.', '請確認手牌。']],
  ['아직 무득점이야.', ['No points yet.', '還沒有人得分。']],
  ['점으로 공동 선두!', [' points, tied for first!', ' 分，並列第一！']],
  ['점 차 선두!', [' points ahead!', ' 分領先！']],
  ['현장 경기', ['In-person game', '現場遊戲']],
  ['타이틀·싱글', ['Title tracks & singles', '主打歌與單曲']],
  ['종료된 모임이야.', ['Party closed.', '聚會已結束。']],
  ['기간을 확인해 줘.', ['Check the end time.', '請確認結束時間。']],
  [
    '이름 중복 또는 정원 초과 (1~8자)',
    ['Name taken, invalid name (1–8 characters) or room full.', '暱稱重複、字數不符（1～8 字）或已滿員。'],
  ],
  ['참가자만 조작할 수 있어.', ['Players only.', '僅限參賽者操作。']],
  ['현재 경기에서 사용할 수 없어.', ['Not available in this game.', '本場無法使用。']],
  ['잘못된 입력이야.', ['Invalid input.', '輸入錯誤。']],
  ['먼저 참가해 줘.', ['Join first.', '請先加入。']],
  ['정수로 입력해 줘.', ['Enter a whole number.', '請輸入整數。']],
  ['각 참가자의 등수를 입력해 줘.', ['Enter a rank for each player.', '請輸入每位玩家的名次。']],
  ['참가자 1~8명이 모두 준비해야 해.', ['All players must be ready (1–8).', '需 1～8 人全員準備好。']],
  ['게임을 선택해 줘.', ['Choose a game.', '請選擇遊戲。']],
  ['다른 주제를 골라 줘.', ['Choose a different theme.', '請選其他主題。']],
  ['단어장을 준비해 줘.', ['Load the dictionary first.', '請先載入詞庫。']],
  ['이번 선택은 끝났어.', ['Selection closed.', '選擇已結束。']],
  ['지금은 다른 사람 차례야.', ['It’s someone else’s turn.', '現在是別人的回合。']],
  ['이미 지나간 블록이야.', ['This block is gone.', '這個方塊已經落下。']],
  ['블록 시간을 다시 확인해 줘.', ['Check block timing.', '請確認落下時間。']],
  ['연습봇', ['Practice bot', '練習對手']],
  ['연습봇2', ['Practice bot 2', '練習對手 2']],
  ['이번 판의 선택을 확인해 줘.', ['Check your action for this hand.', '請確認本局操作。']],
  ['노트북에서 ▶ 재생을 눌러 줘.', ['Press ▶ on the laptop.', '請在電腦按 ▶ 播放。']],
  ['티오의 파티룸 · COCY', ['Tio’s Party Room · COCY', 'Tio 的派對房 · COCY']],
  ['블랙잭 딜러 목소리', ['Blackjack dealer voice', '21 點荷官語音']],
  ['딜러 · English', ['Dealer · English', '荷官 · 英文']],
  ['딜러 · 한국어 여성', ['Dealer · Korean F', '荷官 · 韓文女聲']],
  ['딜러 · 한국어 남성', ['Dealer · Korean M', '荷官 · 韓文男聲']],
  ['TV 창 열기', ['Open TV', '開啟大螢幕']],
  ['TIO　/　파티 MC', ['TIO / PARTY MC', 'TIO / 派對主持']],
  ['파티룸 준비 중…', ['Preparing your party…', '正在準備派對…']],
  ['티오에게 물어보기 · 지금 몇 점이야?', ['Ask Tio · Who’s winning?', '問 Tio · 現在誰領先？']],
  ['티오에게 말하기', ['Ask Tio', '問 Tio']],
  ['전송', ['Send', '送出']],
  ['티오에게 이렇게 말해 봐', ['Try asking Tio', '可以這樣問 Tio']],
  ['MC 목소리', ['MC voice', '主持人聲音']],
  [
    '“티오야, 지금 누가 이겨?” · “티오야, 규칙 알려줘”',
    ['“MC, who’s winning?” · “MC, explain the rules”', '「主持人，現在誰領先？」·「主持人，說明規則」'],
  ],
  [
    '노트북에서 “MC” 또는 “티오”를 부르고 응답음 뒤 7초 안에 질문해 봐. “MC, 블랙잭 시작해” · “MC님,',
    [
      'On the laptop, say “MC” or “Tio”. Ask within 7 seconds of the chime. Try “MC, start blackjack”,',
      '在電腦前喊「MC」或「主持人」，聽到提示音後 7 秒內提問。試試「主持人，開始二十一點」、',
    ],
  ],
  [
    '세븐포커 하자” · “MC, 탑쌓기 시작해” · “MC, 단어 온도 하자”',
    [
      '“MC, play Seven-card Stud”, “MC, start Tower Stack” or “MC, start Word Heat”.',
      '「開始七張梭哈」、「開始疊疊塔」或「開始猜詞」。',
    ],
  ],
  [
    '한국어 팩은 듣기용이고, 딜러 선택은 블랙잭 녹음만 바꿔요. 음악과 안내 음성이 나올 땐 마이크가',
    [
      'Speech packs are for recognition. Dealer voices are for blackjack only. The mic pauses during music and announcements.',
      '語音包用於辨識，荷官語音只用於 21 點。播放音樂或播報時，麥克風會暫停。',
    ],
  ],
  [
    '쉬어요. 채팅은 언제든 가능해요. 폰에서는 내 화면에만 답이 보여요.',
    ['You can always type. Answers on your phone are private.', '隨時都能打字，手機上的回覆只有自己看得到。'],
  ],
  ['버스트', ['Bust', '爆牌']],
  ['스탠드', ['Stand', '停牌']],
  ['다섯 장 이상 21', ['5+ card 21', '五張以上 21 點']],
  ['히트', ['Hit', '要牌']],
  ['두 번째 패', ['Second hand', '第二手']],
  ['자동 멈춤', ['Auto stand', '自動停牌']],
  ['금액과 차례를 확인해 주세요.', ['Check amount and turn.', '請確認金額與回合。']],
  ['지금은 할 수 없어요.', ['Not available now.', '現在無法操作。']],
  ['화면이 바뀌었어요. 다시 확인해 주세요.', ['Screen changed, try again.', '畫面已更新，請再試一次。']],
  ['5장+ 21', ['5+ card 21', '五張以上 21 點']],
])
export function resolveLang(search, saved, device) {
  const code = new URLSearchParams(search).get('lang') || saved || device || 'ko'
  return language(code).lang
}
let saved
try {
  saved = localStorage.getItem('tio.lang') || localStorage.getItem('portal_lang')
} catch {}
export const lang =
  typeof window === 'undefined' ? 'ko' : resolveLang(location.search, saved, navigator.language)
export const speechLang = lang === 'ko' ? 'ko-KR' : lang === 'en' ? 'en-US' : 'zh-TW'
export const songs = language(lang)
export function t(k, locale = lang) {
  if (locale === 'ko' || !k) return k
  return data.get(k)?.[locale === 'en' ? 0 : 1] ?? language(locale).t(k)
}
export function cardLabel(v) {
  if (!v || lang === 'ko') return v
  return v.replace(/[가-힣]+(?: 장 이상 21)?/g, (x) => t(x))
}
export function initLanguage() {
  document.documentElement.lang = lang
  const picker = document.getElementById('locale')
  picker.value = lang
  if (!location.hash.startsWith('#tv=') && new URLSearchParams(location.search).has('lang')) {
    try {
      localStorage.setItem('tio.lang', lang)
    } catch {}
  }
  picker.onchange = () => {
    const u = new URL(location.href)
    u.searchParams.set('lang', picker.value)
    try {
      localStorage.setItem('tio.lang', picker.value)
    } catch {}
    location.replace(u)
  }
  if (lang === 'ko') return
  const local = (x) =>
    x
      .split('\n')
      .map((v) => (v.trim() ? v.replace(v.trim(), () => t(v.trim())) : v))
      .join('\n')
  for (const el of document.querySelectorAll('title,header *,main *')) {
    for (const attr of ['aria-label', 'placeholder'])
      if (el.hasAttribute(attr)) el.setAttribute(attr, t(el.getAttribute(attr)))
    for (const node of el.childNodes) if (node.nodeType === 3) node.nodeValue = local(node.nodeValue)
  }
}
