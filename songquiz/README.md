# 뮤직버저

DJ: /songquiz/ → 방 만들기. 1–8 phones via QR or share. The playback device shows the
official player (including its video title), so do not mirror that screen
to contestants. DJs can join via QR too: select their name on the lobby display to allow that phone to request the next track after settlement. Keep this tab open and visible. No media proxy or downloads.

The browser reads ../voicematch/catalog.json on the DJ device. picks.mjs provides a hand-selected,
video-ID keyed list of title tracks/singles and signature songs. These tags
override broad artist genres. Keep links to original catalog entries. Never infer release year from added
or a YouTube upload date. Only known titles mapped by video ID are eligible
for a decade. IDs in
groups.mjs override noisy display names. Review additions before tagging.
A themed set takes up to eight featured singles and two other picks per
block, then fills vacancies from that theme only. The default shelf only
includes featured singles. Artist rotation applies within each tier.
Examples for era checks: [KARA](https://kara20th.com/history/2009/?lang=ko),
[Brown Eyed Girls](https://www.melon.com/artist/detail.htm?artistId=181694),
[KBS](https://www.youtube.com/watch?v=50PS92huw7s).

The DJ tab keeps the deck and judges guesses in arrival order. Each phone
gets only the public scores, its own selection, and the shuffled titles;
the index and artist are released at settlement. Timer starts at the first
PLAYING event. The DJ can discard an unavailable video without scoring.
See [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference)
and [player parameters](https://developers.google.com/youtube/player_parameters).
Tests: node --test songquiz/*.test.mjs lib/party/*.test.mjs

### Verified shelves
- Melon domestic YE chart: https://www.melon.com/chart/age/list.htm?idx=1&chartType=YE&chartDate=2023&chartGenre=KPOP (change year, 1996–2025).
  chart.mjs records only chart membership evidence for matched local entries; it is not a live chart or a full chart dump. Exclude ambiguous artist/title matches. Selected rank is a verified year, not necessarily the all-time peak.
- Title tracks require an explicit title badge in the corresponding song row at https://www.melon.com/album/detail.htm?albumId=11127145 (replace ID with recorded album ID). Unverified tracks, including broad lead picks, are not eligible. Do not infer title status from chart rank. Recheck both mappings when changing video IDs.
- Per DJ origin: last 240 started video IDs, shared across Party MC and standalone. Unheard answers first, then oldest first. Never store the unused queue as heard.
