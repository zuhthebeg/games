# StackEye watch client

Publisher UI is opt-in and takes only the explicitly mapped frame from `game.js`. The spectator page does not import `game.js`, wallet, ranking, or analytics. The fragment contains only locale and read capability; it stays in the browser URL so the viewer can reload. Clipboard and QR are local. The QR encoder is vendored from the npm `qrcode-generator@1.4.4` tarball (MIT; see `QR-LICENSE.txt`), unmodified except for the appended ESM export and whitespace normalization.

See the standalone `games-server/stackeye-watch/README.md` for loopback tests and operational requirements.
