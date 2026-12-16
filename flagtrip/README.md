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

## 같이 타기 / local party

The download landing page is party/index.html. The downloadable host embeds
party/room.{html,css,js}, flags.webp, icon.svg, the flag license and engine.js.
Launch FlagTrip on the TV computer. The host browser uses 127.0.0.1. Phones
open the displayed LAN URL with its per-room fragment. No relay, login, WAN,
analytics or server-side disk state. Use trusted private networks only: HTTP
on private IPv4, not TLS. Closing the executable ends the room. The TV tab
should stay visible. An idle or broken phone does not pause the clock.

Development: Go 1.27, go test ., go vet ./..., node --test game.test.mjs.
Build from this directory with CGO_ENABLED=0 GOOS=windows GOARCH=amd64
go build -trimpath -buildvcs=false -ldflags="-s -w" -o FlagTrip.exe .
For Linux use GOOS=linux and output FlagTrip. Use --no-open when testing.
Each archive also includes party/사용법.txt as README.txt, the Go license,
the pinned go-qrcode module license and flag-icons-LICENSE.txt.
Update both links and SHA256SUMS.txt together. Retain the v1 country order.
