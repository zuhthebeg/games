"""Reassign four-key lanes offline. Run from rhythmproto after chart generation."""
import json
import re
from pathlib import Path


def assign(notes):
    # Keep the cheapest path to each pair of recent thumb positions.
    # Expire old positions so the state count stays bounded in long songs.
    states = {(None, None): (0, None)}
    for note in notes:
        start = round(note['t'] * 1000)
        duration = round(note.get('d', 0) * 1000)
        next_states = {}
        for hands, (score, path) in states.items():
            for lane in range(4):
                hand = lane // 2
                cost = score + (lane != note['lane']) * 3
                if hands[hand]:
                    end, prev, held = hands[hand]
                    gap = start - end
                    if gap < (180 if held else 170 if lane == prev else 130):
                        continue
                    # Favor alternation over rapid thumb shifts and jacks.
                    cost += max(0, 235 - gap) / 8
                    if lane == prev and gap < 320:
                        cost += 2
                if duration and lane in (1, 2):
                    cost += 1
                new = [p if p and p[0] + 320 > start else None for p in hands]
                new[hand] = (start + duration, lane, bool(duration))
                key = tuple(new)
                if key not in next_states or cost < next_states[key][0]:
                    next_states[key] = cost, (lane, path)
        if not next_states:
            raise ValueError(f"re-author rhythm near {start}ms; both thumbs occupied")
        states = next_states
    _, path = min(states.values(), key=lambda item: item[0])
    for note in reversed(notes):
        note['lane'], path = path


def rewrite(file):
    text = file.read_text()
    chart = json.loads(text)
    notes = chart['notes']
    assert all('l6' in n for n in notes), 'preserve expert lanes first'
    assign([n for n in notes if n['s'] >= min(chart['levels'][lv] for lv in ('easy','normal','hard'))])
    lanes = iter(n['lane'] for n in notes)
    result = re.sub(r'("lane"\s*:\s*)[0-3]', lambda m: m[1]+str(next(lanes)), text)
    assert json.loads(result) == chart
    if result != text:
        file.write_text(result)


if __name__ == '__main__':
    for file in Path('.').glob('chart-*.json'):
        rewrite(file)
