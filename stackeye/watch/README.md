# StackEye broadcast and watch

The published game (GitHub Pages) keeps existing solo/ranking behavior and HTML, including its existing tracking. Build a separate Workers Static Assets bundle with `node stackeye/watch/build.cjs NEW_DIRECTORY ORIGIN`. It copies an explicit file allowlist and strips wallet, tracking and external metadata from all seven localized play variants. No code or storage is shared across origins at runtime. Broadcast play is explicitly **unranked**. Enter `/stackeye/` on the dedicated origin and opt in to start; nothing connects before clicking the create button.

The watch URL is `/stackeye/watch/#<locale>.<read-key>` on that same dedicated origin. Copy/QR are local, the fragment never reaches HTTP, and the viewer makes only read-capability WebSocket upgrades (no messages, ranking/wallet runtime or storage writes). All routes get CSP response headers, no-referrer, no framing, and opener isolation. The QR encoder is vendored from `qrcode-generator@1.4.4` (MIT; `QR-LICENSE.txt`).

See games-server `stackeye-watch/README.md` for requirements, local validation and ceilings. Do not publish the isolated bundle on `game.cocy.io` or turn on analytics for it.
