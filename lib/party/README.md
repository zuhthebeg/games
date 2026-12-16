# Browser party rooms

Open /pockettable/ or /flagtrip/party/ on HTTPS (localhost for development).
The display tab runs the game. Do not close it or let the device sleep.
The URL fragment of a phone invite pins the display ECDH public key. Each
phone keeps a separate room key in localStorage; the display keeps the
room snapshot and its own private key in sessionStorage for same-tab reload.
The existing rt relay broadcasts AES-GCM envelopes, not cards or picks.
Only room members should receive the invite. The display owner must be
trusted: they control the dealer/game and can inspect its local memory.
No accounts, payments or external QR service. Room keys are not passwords.

Run node --test flagtrip/game.test.mjs lib/party/party.test.mjs.
The browser engines replace the earlier desktop hosts. Do not publish ZIPs.
