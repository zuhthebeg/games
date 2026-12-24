# Beasthunt work in progress

One line per running job. Add a line before you start, delete it when your change is on `main`. Rules: `beasthunt-collab.md`.

| Since (KST) | Tool | Area | Files | Quest no. |
|---|---|---|---|---|
| 12-25 00:10 | Claude | 난입 몬스터도 맞으면 어그로·사냥 가능 (selectTarget은 안 건드림) | js/intruder.js, js/intruder-view.js, js/sim.js(updIntruder·피격 부분), js/game.js(intruderTick), js/net/*(이벤트), i18n, test/intruder* | - |
| 12-25 00:40 | Claude | 의뢰 해제 규칙(무기 단계로도 열림)·잠김 조건 표시 | js/data.js(questOpen 부분만), js/main.js(의뢰 카드·재료 출처), js/net/coop.js(의뢰 고르기), i18n 끝, index.html, test/locked-roster·unlock-rank | - |
