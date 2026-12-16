# Beast Hunt next update backlog — raw weapons and monster variants

Source: co cy 6290148363, Telegram #34631 (2026-12-15 23:48 KST).
Status: PLAN ONLY. Explicitly excluded from current combo/HUD/ally-FX release. Finish, independently review, deploy and verify the current work first; do not silently merge these gameplay changes into it.

## User requests captured
- Monster elemental resistance variants, including a monster resistant to every element so raw/physical weapons have a meaningful use.
- Quests with two monsters, making a single-element weapon less universally optimal.
- Raise raw weapon base damage because raw has no elemental effects.
- Raw weapon spectacle: an enormous version of the equipped weapon descends from above; bow gets arrow rain.

## Recommended design direction (numbers and activation not finalized)
1. All-element HIGH resistance, not absolute immunity: ordinary physical hit zones remain hittable, with clear pre-quest resistance indicators. Keep variants readable through names/appearance and avoid random hidden immunity. Start with a small authored variant set rather than combinatorial copies.
2. Two-monster hunts with contrasting elemental weaknesses, independent HP/status/aggro and clear target lock, quest completion only after both required targets. Treat simultaneous two-large-monster combat as a separate simulation/authority/performance change, not merely two models drawn around the existing single monster state. Sequential encounters can be a lower-risk prototype, but do not relabel that as simultaneous hunting.
3. Tune same-rank/same-plus raw base attack upward, measured against elemental direct damage AND status/proc damage, KO, uptime and two-target conditions. Goal: raw consistently competitive across mixed/resistant targets; matching elemental weapon still rewards exploiting a real weakness. No attack percentage is approved yet.
4. Weapon-identity spectacle: greatsword = giant descending blade, hammer = giant crushing hammer, lance = descending lance, dual blades = paired blades, bow = compact arrow rain. Reserve for meaningful activation (proposed finisher or bounded impact gauge), not every normal hit. Activation, chance/gauge, actual extra damage vs cosmetic-only effect remain open design decisions. Do not introduce a hidden proc or damage multiplier based on this backlog alone.
5. Count any added raw proc damage in the total damage budget; raw base buff plus a full elemental-strength proc must not accidentally double-buff raw into the universal best choice. Keep hit zones meaningful.
6. Friendlyownership cyan markers and caster-only limited camera response; never use incoming red flash/party hit reactions. Preserve visibility of enemy telegraphs, bound rain/mesh count, support lowFX/reduced-motion.

## Future acceptance gates
- Same-rank/plus comparisons against neutral, matching weakness, all-element resistant and two-monster sets; compare sustained and burst damage, stagger/KO and resource use.
- Independent per-monster target identity, weak parts, pending status attacks and death/loot/quest settlement, bounded projectile unique-contact rules; no accidental double proc/loot or missing target completion.
- Solo/owner/host/snapshot/reconnect authority and actual two-client journeys; mobile performance and allied-vs-enemy effect recognition.
- Design approval for numeric tuning, activation and quest details before implementation. No code, damage values, quests, assets, account configuration or production state changed for this item.

## Additional next-update requests #34632 — plan only
- Potions: recover a proportion of current maximum HP instead of fixed50HP. Also scale recovery-per-second so highHP hunters do not wait longer for the same percentage. Suggestedstartingpoint40% maxHP per potion forbalancing (NOTfinal); compute accepted amountonceatconsumption, capmaxHP, preservecurrentdrinkwindup/interruption/onebottletransaction, cannotrefundonreconnect orheaphealbygear-swapping. Comparelow/highHP andsolo/host/guest beforefinalnumbers.
- Multiplayer lobby loadout UX: allow switching owned weapons/element/upgrade selection while staying in the same waiting room and post-hunt lobby. Show current/nextquest weakness+partyloadouts next to an equipmentbutton. Broadcast validated loadout changes, clear that playerready and require reconfirmation; departure freezes hostvalidated loadout/plan and closes late-swap race. No mid-hunt swap or inventoryduplication.
- Anti-air/anti-roll knockdown: playerreportsflyingmonsterdoesnotfall; do notcallverifiedbuguntilrepro. Stablebase sim.meleeHit rejects m.air outright, so merelyaddingknockdowncondition wouldnotmakeaircontactpossible. Designactualreachable meleecontact andheight/part eligibility first; nonbow weaponhit in qualifyingflight/rollingstate causeslanding/topple, cancelsremainingdangerousattackzones andsyncsstate once. Bow explicitlyexcludedincludingarrows/dodgeshots; pet/proc/DoTshouldnotbypassownerweaponeligibility. Suggestedimpactthreshold/cooldown preventspermanenttopple, detailsneedapproval. Groundcontactoutsideeligiblewindows unchanged. Testeachweapon/monstermotion/part atheightboundaries andrealhostauthority, notonlyvisualfall.

## Quest board UX #34638 — AFTER current other work, plan only
Goal: return hunters to their latest useful content without a long low-rank clearedquest scroll.
- Separate Daily tab/section from main progression and repeatable hunts; show dailycompletion/refreshstate distinctly, neverburydailyamongmainquests.
- Default Recommended/Continue view prioritizes latestunlocked/frontierquest, lastselectedrelevantquest, thenunfinishedavailablequests. Newlyunlocked/uncompletedcontent remains discoverable. Do notsortlockedlastquestaboveusablecontent.
- Rank/chapter filters or tabs plus compact questcards, not oneever-growingvertical list. Preserve selectedrank/questperplayer; firstmigrationdefaultsbestavailableprogress withoutmodifyingclears.
- Alreadyclearedlowerquests move to explicit Completed/All/Materials-farming view, NOTdeleted: earliermonstermaterials remain obtainable andusercanchooseoldquests. Add drops/weakness/cleared marker tocards.
- Daily, mainprogression, elite/highrank and completed-farming categories mustnotduplicateorhidequestsincorrectly; consistent solo/co-ophostselection. Inlobby changingselectedquest preservesroom, clearsreadinessasrequired, showspartyupdatedtarget.
- Mobilefriendlyrankcontrol, smallboundedscrollwithinfilteredcategory and visible Depart button; do notresetuserchosenquestonbackgroundrefresh/rerender. Keyboard/accessibility labels and390pxlayouttests.
- This request is queued after currentcombo/HUD/allyFXrelease; no current runtime/HTML/CSS/questunlock/orderchanged whilecapturingit.
