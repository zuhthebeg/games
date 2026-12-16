# 국기특급

Standalone memory game. Serve from the repository root and open /flagtrip/.
Test: node --test flagtrip/game.test.mjs

Shared v1 tickets use the seed and mode only; the sender's choices and record
are not transmitted. Keep codes in sprite order; change the ticket version if
shuffling or board selection changes.

flags.webp: 150 flags from flag-icons 7.8.0 (https://github.com/lipis/flag-icons),
4x3 artwork rendered on white into 384x288 cells, 10 columns, row-major.
Original MIT copyright and permission notice: flag-icons-LICENSE.txt.
Train illustration, ticket design, code and challenge modes are original.

## 같이 타기 / web party

Open /flagtrip/party/ over HTTPS. The display runs rules.mjs and must stay open.
Phones join via QR or invite. See lib/party/README.md.
