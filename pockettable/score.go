package main

// Cards: suit * 13 + rank (2..A). Compare category then kickers in base 15.
var ranks = []string{"하이 카드", "원페어", "투페어", "트리플", "스트레이트", "플러시", "풀하우스", "포카드", "스트레이트 플러시"}

func five(c [5]int) int {
	var count [15]int
	flush := true
	for _, v := range c {
		count[v%13+2]++
		flush = flush && v/13 == c[0]/13
	}
	var key [5]int
	n, k := 0, 0
	for m := 4; m >= 1; m-- {
		for i := 14; i >= 2; i-- {
			if count[i] == m {
				key[n] = i
				n++
			}
		}
	}
	switch count[key[0]] {
	case 4:
		k = 7
	case 3:
		k = 3
		if count[key[1]] == 2 {
			k = 6
		}
	case 2:
		k = 1
		if count[key[1]] == 2 {
			k = 2
		}
	default:
		if flush {
			k = 5
		}
		if key[0]-key[4] == 4 || (key[0] == 14 && key[1] == 5) {
			if key[1] == 5 && key[0] == 14 {
				key = [5]int{5, 4, 3, 2, 14}
			}
			k = 4
			if flush {
				k = 8
			}
		}
	}
	for _, v := range key {
		k = k*15 + v
	}
	return k
}
func best(cards []int) (int, []int) {
	score := 0
	var win []int
	for i := 0; i < 7; i++ {
		for j := i + 1; j < 7; j++ {
			var a [5]int
			n := 0
			for p, v := range cards {
				if p != i && p != j {
					a[n] = v
					n++
				}
			}
			if s := five(a); s > score {
				score = s
				win = a[:]
			}
		}
	}
	return score, win
}

// Each layer contains chips matched at the same depth. Walk clockwise
// after the button so that odd chips go to the first eligible winners.
func (r *room) settle() {
	show := r.live() > 1
	for _, p := range r.players {
		if !p.Fold && show {
			p.score, p.Best = best(append(p.cards[:2:2], r.board...))
			p.Rank = ranks[p.score/759375]
			if p.score/759375 == 8 && p.score/50625%15 == 14 {
				p.Rank = "로열 플러시"
			}
		}
	}
	for prev := 0; ; {
		level := 0
		for _, p := range r.players {
			if p.Total > prev && (level == 0 || p.Total < level) {
				level = p.Total
			}
		}
		if level == 0 {
			break
		}
		var winners []*player
		amount, high := 0, -1
		for n := 1; n <= 8; n++ {
			p := r.players[(r.button+n)%8]
			if p == nil || p.Total < level {
				continue
			}
			amount += level - prev
			if p.Fold {
				continue
			}
			if p.score > high {
				high = p.score
				winners = nil
			}
			if p.score == high {
				winners = append(winners, p)
			}
		}
		if amount == level-prev { // Uncalled excess is returned, not a pot won.
			for _, p := range r.players {
				if p.Total == level {
					p.Stack += amount
					p.Total -= amount
					p.Bet -= min(amount, p.Bet)
				}
			}
		} else {
			for i, p := range winners {
				v := amount / len(winners)
				if i < amount%len(winners) {
					v++
				}
				p.Stack += v
				p.Won += v
			}
		}
		prev = level
	}
	r.phase = "result"
	r.turn = -1
	if r.alive() == 1 {
		r.phase = "champion"
	}
}
