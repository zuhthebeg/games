# Greatsword sample audio

- Runtime: `js/audio.js` lazy per-file fetch/decode cache, serial low-priority preload only after explicit GS selection/hunt start, two variants without immediate repetition, ±4% playback-rate and ±4% gain jitter, runtime -3 dB trim, shared 4-voice ceiling (samples and GS synthetic fallbacks). Mute changes the master gain immediately; pause/hide/end/dispose stops loops. No asset requests on initial page load.
- `js/gs-sound.js`: read-only name adapter and per-hunter presentation history. A0/A1/A2 -> light, B3 -> short, B4/spin -> spin, charged release -> release; hit/hitBig -> hit, weak -> weak, break -> part, charge -> numbered stages, guard.broken -> block/break. Slam is triggered by the existing crossedImpact visual boundary, tier-scaled.
- Remote swings/charge stages/roll/slam are inferred from existing interpolated hunter/action presentation, distance falloff to zero at 32m. Remote guard uses the existing view stamina drop while guarding; exact guard success is not replicated as a dedicated event.
- Existing authenticated `rt` hit-claim packets are observed with an independent removable WebSocket message listener, hunt/version/roster/sequence/freshness bounded. Playback waits for the existing view tick. This is audible prediction (like local hit cues), **not a new authoritative hit event**, and it changes no transport handlers, outgoing traffic, HP, simulation or wire state. Weak cue uses existing monster part multiplier.
- Legacy sound events contain no player identity. Local swings are treated as hunter swings only at attack entry; other monster swings keep their synthesizer. Exact attribution when two identical sounds occur at the same fixed tick is not available without changing the prohibited simulation event schema.
- CC0 supplements not used. Model license evidence: LICENSES.md. Generation inputs/selected seed mapping: PROMPTS.md + jobs*.json. Every candidate/final metric: metrics.json / METRICS.md.
- Loop mastering: 80ms wrap crossfade; decoded boundary delta is recorded. This is an objective anti-discontinuity measure, not a listening verdict.

## Listening
Serve the repository root; open `/beasthunt/sfx-test.html`. Click **샘플 준비**, set volume, then compare each variant. Loop buttons play continuously until another loop variant or **모두 정지**. The page is deliberately not linked from game/portal.

**청취 판정은 cocy 필요.** No claim of perceived heaviness, absence of artifacts or good musical/tonal fit is made.

# 배경음악(BGM) 규칙

- 파일 위치: `assets/audio/bgm/`. 이름은 `hunt*.ogg`(사냥곡) 또는 `rage*.ogg`(분노곡), `hub.ogg`(대기실곡).
  - 공용곡: `hunt.ogg`, `hunt-2.ogg`, `hunt-3.ogg` … / `rage.ogg`, `rage-2.ogg` …
  - 몬스터 전용곡: `hunt-<몬스터 한글 이름>.ogg`, `rage-<몬스터 한글 이름>.ogg` (예: `hunt-수정낫.ogg`, `rage-삼두 용암뱀.ogg`).
- 고르는 순서(`js/audio.js` `pickBgm`):
  1. 그 몬스터 전용곡이 있으면 그 곡.
  2. 없으면 공용곡을 사냥마다 돌아가며 사용(직전 사냥과 같은 곡이 연속으로 나오지 않음, `localStorage.beasthunt_bgm_last`).
  3. 분노곡이 하나도 없으면 사냥곡을 계속 틂.
- 몬스터 한글 이름: 가시엄니, 서리갈기, 잿불뿔, 수정낫, 독그물, 폭풍날개, 모우, 뮤턴트, 펌킨헐크, 워록, 모래굴뱀, 성채게, 근원등불, 수렁두꺼비, 번개비늘, 서리상아, 삼두 용암뱀, 수정 거상, 이끼뿔 사슴, 모래꼬리 전갈.
- 파일을 넣은 뒤 `python3 beasthunt/tools/audio/bgm_manifest.py` 를 실행하면 `bgm/manifest.json`(루프 구간·시작 지점·음량 보정)이 갱신되고, 코드 수정 없이 게임에 반영됩니다. 이름 규칙에 안 맞는 파일은 건너뛰고 알려 줍니다. 루프 구간은 자동 계산값이라 들어 보고 어색하면 manifest에서 a/b를 고치면 됩니다.
- manifest를 바꿨으면 `js/audio.js`의 `BGM_STAMP` 값도 올려 캐시를 넘깁니다.

## 2026-12-15 확장 적용 (bh71)

A 대기실/B·D 사냥은 원본+신규 구간 연결120초, E 분노는 기존25초 보존. 선택 음원19개 총4,589,967 bytes. 상세 출처·접합 한계·권리 조건은 selected-20261215/README.md와 LICENSE-NOTES.md 참조. 괴수8종 포효, 속성 스킬6개 발동/명중, 음악전환/음소거/숨김 정리·지연 로드를 연결했다.

검증: node --test beasthunt/test/*.test.mjs (772 중757통과, 수정 전과 동일한15 실패·신규실패0); PLAYWRIGHT_MODULE=<playwright 설치경로> node beasthunt/test/audio-runtime-browser.mjs http://127.0.0.1:8796/beasthunt/ (일반 진입·초기오디오0요청·괴수/스킬샘플·대기실/사냥/분노·메테오/번개 시각효과dispatch·mute/hide/복귀·404대체). 브라우저 테스트의 proc/분노 트리거는 격리 테스트 상태 주입이며 실제 확률 발동까지의 전투 완주·WAN·실기기 청취 검증은 아니다.
