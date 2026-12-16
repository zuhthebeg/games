package main

import (
	"fmt"
	"math/rand"
	"testing"
	"time"
)

func TestAllFiveCardHands(t *testing.T) {
	var counts [9]int
	for a := 0; a < 48; a++ {
		for b := a + 1; b < 49; b++ {
			for c := b + 1; c < 50; c++ {
				for d := c + 1; d < 51; d++ {
					for e := d + 1; e < 52; e++ {
						counts[five([5]int{a, b, c, d, e})/759375]++
					}
				}
			}
		}
	}
	if counts != [9]int{1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40} {
		t.Fatal(counts)
	}
	if five([5]int{12, 0, 1, 2, 3}) >= five([5]int{0, 1, 2, 3, 4}) {
		t.Fatal("wheel")
	}
}
func fresh(n int) *room {
	r := newRoom()
	for i := 0; i < n; i++ {
		r.players[i] = &player{public: public{Seat: i, Name: fmt.Sprint(i), Stack: 1000, Ready: true}, token: nonce(), seen: time.Now()}
	}
	return r
}
func TestSidePots(t *testing.T) {
	r := fresh(4)
	r.button = 3
	r.board = []int{0, 16, 32, 46, 11}
	for i, p := range r.players {
		p.cards = [2]int{12 - i, 25 - i}
		p.pay([]int{100, 200, 300, 400}[i])
	}
	r.players[1].cards = [2]int{10, 23}
	r.players[2].cards = [2]int{9, 22}
	r.players[3].cards = [2]int{8, 21}
	r.settle()
	for i, w := range []int{1300, 1100, 900, 700} {
		if r.players[i].Stack != w {
			t.Fatal(i, r.players[i])
		}
	}
}
func TestOddChip(t *testing.T) {
	r := fresh(3)
	r.button = 0
	r.board = []int{8, 9, 10, 11, 12}
	for i, p := range r.players {
		p.cards = [2]int{i, i + 3}
		p.pay(11)
	}
	r.players[2].Fold = true
	r.settle()
	if r.players[0].Won != 16 || r.players[1].Won != 17 || r.players[2].Rank != "" {
		t.Fatal("split")
	}
}
func TestPrivacyAndTurn(t *testing.T) {
	now := time.Now()
	r := fresh(3)
	send := func(c command, tv bool, pass bool) state {
		c.Code = r.code
		s, msg := r.handle(c, tv, now)
		if (msg == "") != pass {
			t.Fatal(c.Op, msg)
		}
		return s
	}
	send(command{Op: "start"}, false, false)
	send(command{Op: "start"}, true, true)
	now = now.Add(3 * time.Second)
	tv := send(command{}, true, true)
	p := r.players[tv.Turn]
	stranger := send(command{Token: "stranger"}, false, true)
	if len(tv.Mine)+len(stranger.Mine) != 0 || tv.Token != "" {
		t.Fatal("leak")
	}
	for i, q := range tv.Seats {
		if q != nil && len(q.Show)+len(q.Best) > 0 {
			t.Fatal(i)
		}
	}
	self := send(command{Token: p.token}, false, true)
	if len(self.Mine) != 2 || self.Mine[0] != p.cards[0] {
		t.Fatal(self)
	}
	send(command{Token: r.players[(p.Seat+1)%3].token, Op: "fold", Rev: tv.Rev}, false, false)
	send(command{Token: p.token, Op: "raise", Amount: 39, Rev: tv.Rev}, false, false)
	act := command{Token: p.token, Op: "call", Rev: tv.Rev}
	send(act, false, true)
	send(act, false, false)
	late := r.players[r.turn]
	now = r.deadline
	send(command{Token: late.token, Op: "call", Rev: r.rev}, false, false)
	if !late.Fold {
		t.Fatal("timeout")
	}
}
func TestShortRaise(t *testing.T) {
	r := fresh(3)
	r.price = 100
	r.step = 60
	p := r.players[0]
	p.acted = 60
	p.Bet = 60
	if c, _, h := r.limits(p); c != 40 || h != 0 {
		t.Fatal("reopened too early")
	}
	r.price = 120
	if _, l, _ := r.limits(p); l != 180 {
		t.Fatal(l)
	}
}
func TestTournaments(t *testing.T) {
	rnd := rand.New(rand.NewSource(34891))
	for n := 2; n <= 8; n++ {
		for run := 0; run < 100; run++ {
			r := fresh(n)
			now := time.Now()
			r.start(now)
			for k := 0; r.phase != "champion"; k++ {
				if k > 3000 {
					t.Fatal("stuck", r.phase)
				}
				switch r.phase {
				case "result":
					r.start(now)
				case "play":
					p := r.players[r.turn]
					c, l, h := r.limits(p)
					if p.Fold || p.Stack == 0 || c < 0 {
						t.Fatal("invalid actor")
					}
					op := "call"
					v := 0
					if h > 0 && rnd.Intn(4) == 0 {
						op = "raise"
						v = l + rnd.Intn(h-l+1)
					} else if c > 0 && rnd.Intn(4) == 0 {
						op = "fold"
					}
					if !r.act(op, v, now) {
						t.Fatal(op, v)
					}
				default:
					now = r.deadline
					r.tick(now)
				}
				total := 0
				for _, p := range r.players {
					if p.Stack < 0 {
						t.Fatal("debt")
					}
					total += p.Stack
					if r.phase != "result" && r.phase != "champion" {
						total += p.Total
					}
				}
				if total != n*1000 {
					t.Fatal("chips", n, total, r.phase)
				}
			}
		}
	}
}
