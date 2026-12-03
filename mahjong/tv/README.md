# Mahjong TV (34003)

Opt-in, isolated, unranked Taiwanese Mahjong solo mode. Player: `/mahjong/` on the dedicated Worker, then Start → **TV**. Viewer: QR or copyable `/mahjong/watch/#<read>` link → fullscreen. Tap **TV → End TV** to revoke the link, or disconnect all viewers for automatic full-table fallback. Neither transition mutates the current game, selected tile, timers or pending claim controls. The normal Pages game and multiplayer are unchanged. No mirror stream, camera, capture, account, wallet, rankings or game-server dependency.

TV reuses original SVG tile faces (Wikimedia Commons CC BY-SA 4.0, see original help), table seat ordering, styles and discard/meld/settlement animation primitives. It receives the four seats' public tiles, flower tiles, displayed portions of concealed kongs, winds, scores, round, remaining tile count, active seat and settled result only. No claims/waits or concealed hands, including at settlement. The phone uses original local game rules; viewer never loads the game engine. Live rendering diffs consecutive public states; first frame, late join, round changes and reconnect establish a baseline without replay. Rendering favors the current state rather than queueing events under lag. The relay uses a separate read key and publisher key, only sends accepted validated states, and stores no keys or frames on disk.

## Independent local review

Use clean candidate worktrees and a new dist directory (`dist` may not exist before build). Wrangler 4.170.0, Node 24, Chromium via Playwright, and `jsqr` were used. Local browser test requires `playwright` and `jsqr` resolvable via `NODE_PATH` or an external test setup. Do not use an account on any production verification run.

```sh
G=/absolute/path/to/games-mahjong34003
S=/absolute/path/to/games-server-mahjong34003/mahjong-tv
cmp "$G/mahjong/tv/schema.mjs" "$S/schema.mjs"
node --test "$G/mahjong/tv/project.test.mjs" "$S/index.test.mjs"
node "$G/mahjong/tv/build.cjs" "$S/dist" http://127.0.0.1:8917
(cd "$S" && WRANGLER_SEND_METRICS=false wrangler dev --local --ip 127.0.0.1 --port 8917)
# In another terminal:
MJ_TEST_BET=100 MJ_FRAME_SAMPLE=/tmp/mahjong-100g-public-frames.json node "$G/mahjong/tv/browser.test.cjs"
MJ_TEST_BET=100000 node "$G/mahjong/tv/browser.test.cjs" # original default stake control
```

Browser test selects the stake through Settings and uses natural touch and ordinary game AI with deterministic shuffle, so the full round can take several minutes. It requires a winning settlement (not a draw), compares all four scores and deltas and checks the next round on both screens. The unit suite covers all four legal stakes in both schemas. For a repeat admission test use fresh Wrangler local state if the daily cap was reached. No screenshots are needed.

## Release reviewer only

- Confirm both candidate commit diffs and schema identity. Rebuild into a *new* directory with `https://mahjong-tv.<account-subdomain>.workers.dev`, use it as `mahjong-tv/dist`, and run `wrangler deploy --dry-run --config wrangler.toml` from the isolated server directory. Validate the allowlisted artifact (no `/lib`, analytics, service worker, or unrelated game); compare all tile asset hashes with source.
- If approved, deploy only dedicated `mahjong-tv` Worker/migration from `mahjong-tv/wrangler.toml`; do not deploy the repository root, stackeye-watch, the multiplayer relay, or modify DNS or plan. Verify the real HTTPS/WSS URL manually in independent clients (link, settings, fullscreen, touch discard/call, results, fallback, end and expiry), blocking non-session mutations. Existing Pages `/mahjong/` and multiplayer must remain unchanged. This candidate has **no Pages entry change**; if desired, add a separately reviewed link-only Pages patch after Worker verification, not the candidate source or generated files. Rollback by removing optional entry and disabling only this Worker.
