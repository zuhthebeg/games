# Beasthunt work in progress

One line per running job. Add a line before you start, delete it when your change is on `main`. Rules: `beasthunt-collab.md`.

| Since (KST) | Tool | Area | Files | Quest no. |
|---|---|---|---|---|
| 12-25 00:10 | Claude | 난입 몬스터도 맞으면 어그로·사냥 가능 (selectTarget은 안 건드림) | js/intruder.js, js/intruder-view.js, js/sim.js(updIntruder·피격 부분), js/game.js(intruderTick), js/net/*(이벤트), i18n, test/intruder* | - |
| 12-25 00:18 | Claude (활 피해·표적 스레드) | 활 거리별 피해, 협동 표적 고르기(selectTarget) | js/bow-range.js, js/data.js(bow), js/sim.js(selectTarget 81~110줄·updMon 표적 갱신), tests | - |
