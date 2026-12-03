# StackEye broadcast and watch

The published game (GitHub Pages) keeps existing solo/ranking behavior and HTML, including its existing tracking. Build a separate Workers Static Assets bundle with `node stackeye/watch/build.cjs NEW_DIRECTORY ORIGIN`. It copies an explicit file allowlist and strips wallet, tracking and external metadata from all seven localized play variants. No code or storage is shared across origins at runtime. Broadcast play is explicitly **unranked**. Enter `/stackeye/` on the dedicated origin and opt in to start; nothing connects before clicking the create button.

The watch URL is `/stackeye/watch/#<locale>.<read-key>` on that same dedicated origin. Copy/QR are local, the fragment never reaches HTTP, and the viewer makes only read-capability WebSocket upgrades (no messages, ranking/wallet runtime or storage writes). All routes get CSP response headers, no-referrer, no framing, and opener isolation. The QR encoder is vendored from `qrcode-generator@1.4.4` (MIT; `QR-LICENSE.txt`).

See games-server `stackeye-watch/README.md` for requirements, local validation and ceilings. Do not publish the isolated bundle on `game.cocy.io` or turn on analytics for it.

### Viewer playback

A 120 ms receive buffer smooths motion corrections and steers the visual moving
block into an observed landing. The tower and result are always the host's
confirmed values. Cut geometry comes from adjacent stack widths; miss position
is only a visual estimate because the final moving position is not published.
Do not replay skipped floors. After join/reconnect, a perfect streak multiplier
is withheld until it can be counted from a known floor-zero or non-perfect frame.
Reduced motion keeps the result and stationary perfect text without shake,
falling fragments, or ring motion. No publisher or relay changes are needed.

Run `node --test stackeye/watch/playback.test.mjs` and, with the loopback Worker
running, `node stackeye/watch/effects-e2e.cjs` (Playwright + Chromium). The
browser test adds 90–160 ms to incoming loopback frames and blocks rank writes.
