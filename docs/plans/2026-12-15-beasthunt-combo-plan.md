# Beast Hunt Combo Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Ship approved all-weapon three-normal/branch combos, weapon identities, comboHUD and stronger truthful weak-hit impact.
**Architecture:** Data-authored deterministic combat plus read-only presentation. Keep authority checks and existing save contract. Explicit moveIDs for every new branch with validation.
**Tech Stack:** buildless JavaScript ESmodules, Three.js, node:test, Playwright, GitHubPages.

## Task1 Data and GS (parent)
Files data.js/sim.js/net/claims.js/protocol.js; new test/combo-v2.test.mjs. Redtests: three normal progression, A-B/AA-B/AAA-B distinct, holdcharge unchanged, inputonepending nottruncatinghitwindow. Define nodes3/4/5 branch, increasingcoefficient/cost/recovery, emit comboStage when starting authored move and preserve player snapshotfields. Update GS procedural/motion mapping for new lastnode without changingGLBs. Test then commit isolated changes.
## Task2 Weapon identities (parent, after1)
Bow actual firedarrow→rollshot at roll time with captured shotyaw+power,1perroll/cooldown/stamina, moveId rollshot validated. Lance lightnodes3/4/5 shelled combo, ammo capacity based on weapon node, recharge after interval, empty fallback, no frontend-only ammo; wire/sample claims budget and rollback. Hammer tickevery.35,max4*5%=20%, nominalsamecharge finalbudget, onlyconsumeonhit, no stackingelement/KO; explicit spinclaim bounded. DB3normal with multihit third,3 distinct heavybranches. Redtests eachfeature before implementation and snapshot/claim adversarialtests.
## Task3 HUD (independent child)
Create js/combo-hud.js + test/combo-hud.test.mjs only. mount/update/event/dispose API, localactor actualhit sum/counter separate stage, reset/timeout, finisher after actualhit, weakpulse and CSS reducedmotion. Child cannot edit game/main/index or sim; parent wires event/pstate.
## Task4 Integration presentation (parent after1-3)
Files game.js/main.js/index.html and motion adapters. Hook UIevent after localactualhits excludespet/proc, stage from combo metadata/pstate, call update eachframe/clear end. Add weakclass damage styling truthful existingweak notnewRNG. Update closedgeneration coherent allconsumers and expectationstrings, notbinary/goldenoracles.
## Task5 Verification and review
Save baseline fullsuite on exact e4766957 realGitworktree. Run node --test --test-reporter=tap beasthunt/test/*.test.mjs; classify intentionalcombat delta pertest and keep unrelatedassertions. Indep spec thenqualityreview/fix. Native actualkeyboard and touch, local2client transport, no startup/lifecycle/mute regressions. Check gitdiff and preserveotherchanges. Nonforce mainpush only aftergates. Wait publisherSHA/ordinaryentry update before newassets; exactruntime+UI bytes then ordinarylivefeaturepath. Reportremaininguntestedlayers honestly.
