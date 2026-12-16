package main

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"math/big"
	"strings"
	"sync"
	"time"
)

type public struct {
	Name                                string
	Seat, Stack, Bet, Total, Won, Dealt int
	Fold, Ready, Online                 bool
	Action, Rank                        string
	Show, Best                          []int
}
type player struct {
	public
	token        string
	seen         time.Time
	cards        [2]int
	score, acted int
}
type room struct {
	sync.Mutex
	code, phase                                         string
	players                                             map[int]*player
	board, deck                                         []int
	button, bbSeat, turn, hand, blind, price, step, rev int
	deadline                                            time.Time
}
type command struct {
	Code, Token, Op, Name string
	Seat, Amount, Rev     int
}
type state struct {
	Hosts                                                            []string
	Phase, Token, Code                                               string
	Seats                                                            [8]*public
	Board, Mine                                                      []int
	Me, Hand, Button, Turn, Seconds, Blind, Pot, Rev, Call, Min, Max int
}

func nonce() string { var b [16]byte; rand.Read(b[:]); return hex.EncodeToString(b[:]) }
func draw(n int) int {
	v, e := rand.Int(rand.Reader, big.NewInt(int64(n)))
	if e != nil {
		panic(e)
	}
	return int(v.Int64())
}
func newRoom() *room {
	return &room{code: nonce()[:10], players: map[int]*player{}, phase: "lobby", turn: -1, button: -1}
}
func (r *room) alive() int {
	n := 0
	for _, p := range r.players {
		if p.Stack > 0 {
			n++
		}
	}
	return n
}
func (r *room) live() int {
	n := 0
	for _, p := range r.players {
		if !p.Fold {
			n++
		}
	}
	return n
}
func (r *room) next(i int, ok func(*player) bool) int {
	for n := 0; n < 8; n++ {
		i = (i + 1) % 8
		if p := r.players[i]; p != nil && ok(p) {
			return i
		}
	}
	return -1
}
func playing(p *player) bool { return !p.Fold }
func (p *player) pay(n int)  { n = min(n, p.Stack); p.Stack -= n; p.Total += n; p.Bet += n }
func (r *room) start(now time.Time) {
	r.hand++
	r.blind = 20 << min(9, (r.hand-1)/4)
	r.price = r.blind
	r.step = r.blind
	r.board = nil
	r.deck = make([]int, 52)
	for i := range r.deck {
		j := draw(i + 1)
		r.deck[i] = r.deck[j]
		r.deck[j] = i
	}
	for _, p := range r.players {
		p.public = public{Name: p.Name, Seat: p.Seat, Stack: p.Stack, Fold: p.Stack == 0}
		p.score = 0
		p.acted = -1
	}
	if r.hand == 1 {
		r.button = r.next(draw(8), playing)
		for n := draw(r.live()); n > 0; n-- {
			r.button = r.next(r.button, playing)
		}
	} else {
		r.button = r.next(r.button, playing)
	}
	sb := r.next(r.button, playing)
	if r.live() == 2 {
		sb = r.button
		if r.hand > 1 {
			sb = r.next(r.next(r.bbSeat, playing), playing)
			r.button = sb
		}
	}
	r.bbSeat = r.next(sb, playing)
	for k := 0; k < 2; k++ {
		i := r.button
		for n := 0; n < r.live(); n++ {
			i = r.next(i, playing)
			r.players[i].cards[k] = r.deck[0]
			r.deck = r.deck[1:]
		}
	}
	r.players[sb].pay(r.blind / 2)
	r.players[sb].Action = "SB"
	r.players[r.bbSeat].pay(r.blind)
	r.players[r.bbSeat].Action = "BB"
	r.phase = "deal"
	r.turn = -1
	r.deadline = now.Add(time.Duration(2*r.live()+1) * 300 * time.Millisecond)
}
func (r *room) others(p *player) bool {
	for _, q := range r.players {
		if q != p && !q.Fold && q.Stack > 0 {
			return true
		}
	}
	return false
}
func (r *room) limits(p *player) (int, int, int) {
	call := min(r.price-p.Bet, p.Stack)
	mx := p.Bet + p.Stack
	if !r.others(p) || mx <= r.price || p.acted >= 0 && r.price-p.acted < r.step {
		return call, 0, 0
	}
	return call, min(r.price+r.step, mx), mx
}
func (r *room) advance(after int, now time.Time) {
	if r.live() == 1 {
		r.settle()
		return
	}
	r.turn = r.next(after, func(p *player) bool { return !p.Fold && p.Stack > 0 && (p.Bet < r.price || p.acted < 0 && r.others(p)) })
	if r.turn >= 0 {
		r.phase = "play"
		r.deadline = now.Add(20 * time.Second)
		return
	}
	if len(r.board) == 5 {
		r.settle()
		return
	}
	r.phase = "reveal"
	r.deadline = now.Add(1500 * time.Millisecond)
}
func (r *room) act(op string, amount int, now time.Time) bool {
	p := r.players[r.turn]
	call, lo, hi := r.limits(p)
	switch op {
	case "fold":
		p.Fold = true
		p.Action = "폴드"
	case "call":
		p.pay(call)
		p.Action = "체크"
		if call > 0 {
			p.Action = fmt.Sprint("콜 ", call)
		}
	case "raise":
		if hi == 0 || amount < lo || amount > hi {
			return false
		}
		p.pay(amount - p.Bet)
		p.Action = fmt.Sprint("레이즈 ", amount)
		if r.price == 0 {
			p.Action = fmt.Sprint("베팅 ", amount)
		}
		r.step = max(r.step, amount-r.price)
		r.price = amount
	default:
		return false
	}
	if p.Stack == 0 {
		p.Action = fmt.Sprint("올인 ", p.Bet)
	}
	p.acted = r.price
	r.advance(r.turn, now)
	return true
}
func (r *room) tick(now time.Time) {
	if now.Before(r.deadline) {
		return
	}
	switch r.phase {
	case "deal":
		r.advance(r.bbSeat, now)
	case "play":
		if r.players[r.turn].Bet < r.price {
			r.act("fold", 0, now)
		} else {
			r.act("call", 0, now)
		}
	case "reveal":
		n := 1
		if len(r.board) == 0 {
			n = 3
		}
		r.board = append(r.board, r.deck[1:1+n]...)
		r.deck = r.deck[1+n:]
		r.price = 0
		r.step = r.blind
		for _, p := range r.players {
			p.Bet = 0
			p.acted = -1
			if !p.Fold && p.Stack > 0 {
				p.Action = ""
			}
		}
		r.advance(r.button, now)
	default:
		return
	}
	r.rev++
}
func (r *room) handle(c command, tv bool, now time.Time) (state, string) {
	r.Lock()
	defer r.Unlock()
	r.tick(now)
	s := state{Me: -1}
	var me *player
	if tv {
		s.Code = r.code
	} else {
		if c.Code != r.code {
			return s, "TV의 QR을 다시 찍어 주세요"
		}
		for _, p := range r.players {
			if p.token == c.Token {
				me = p
				me.seen = now
				s.Me = p.Seat
			}
		}
	}
	if c.Op != "" {
		if c.Rev != r.rev && c.Op != "join" && c.Op != "ready" {
			return s, "화면이 바뀌었어요. 다시 확인해 주세요"
		}
		switch {
		case c.Op == "join" && !tv && me == nil && r.phase == "lobby":
			name := strings.TrimSpace(c.Name)
			if len([]rune(name)) < 1 || len([]rune(name)) > 8 || strings.ContainsAny(name, "\n\r\t") {
				return s, "이름은 1~8글자예요"
			}
			for _, p := range r.players {
				if p.Name == name {
					return s, "다른 이름을 써 주세요"
				}
			}
			if c.Seat < 0 || c.Seat >= 8 || r.players[c.Seat] != nil {
				return s, "이미 찬 자리예요"
			}
			me = &player{public: public{Seat: c.Seat, Name: name, Stack: 1000}, token: nonce(), seen: now}
			r.players[c.Seat] = me
			s.Me = c.Seat
			s.Token = me.token
		case tv && c.Op == "remove" && r.phase == "lobby":
			delete(r.players, c.Seat)
		case tv && c.Op == "start" && r.phase == "lobby" && len(r.players) >= 2:
			for _, p := range r.players {
				if !p.Ready || now.Sub(p.seen) > 5*time.Second {
					return s, "모두 접속하고 준비하면 시작할 수 있어요"
				}
			}
			r.start(now)
		case tv && c.Op == "next" && r.phase == "result":
			r.start(now)
		case tv && c.Op == "reset" && (r.phase == "champion" || r.phase == "result"):
			r.hand = 0
			r.phase = "lobby"
			r.board = nil
			r.button = -1
			r.blind = 0
			for _, p := range r.players {
				p.public = public{Name: p.Name, Seat: p.Seat, Stack: 1000}
			}
		case !tv && me != nil && c.Op == "ready" && r.phase == "lobby":
			me.Ready = c.Amount == 1
		case !tv && me != nil && r.phase == "play" && r.turn == me.Seat:
			if !r.act(c.Op, c.Amount, now) {
				return s, "금액과 차례를 확인해 주세요"
			}
		default:
			return s, "지금은 할 수 없어요"
		}
		r.rev++
	}
	s.Phase = r.phase
	s.Hand = r.hand
	s.Board = append([]int(nil), r.board...)
	s.Button = r.button
	s.Turn = r.turn
	s.Rev = r.rev
	s.Blind = r.blind
	s.Seconds = max(0, int(r.deadline.Sub(now).Milliseconds()+999)/1000)
	done := r.phase == "champion" || r.phase == "result"
	n := 2 * r.live()
	if r.phase == "deal" {
		n = max(0, n-int(r.deadline.Sub(now)/(300*time.Millisecond)))
	}
	i := r.button
	for _, p := range r.players {
		v := p.public
		v.Online = now.Sub(p.seen) < 5*time.Second
		s.Seats[p.Seat] = &v
		s.Pot += p.Total
		if done && p.Rank != "" {
			v.Show = p.cards[:]
		}
		if p.Total > 0 || !p.Fold || p.Stack > 0 {
			v.Dealt = 2
		}
		if r.phase == "deal" || r.phase == "lobby" {
			v.Dealt = 0
		}
	}
	if r.phase == "deal" {
		for ; n > 0; n-- {
			i = r.next(i, playing)
			s.Seats[i].Dealt++
		}
	}
	if me != nil {
		s.Mine = append([]int(nil), me.cards[:s.Seats[me.Seat].Dealt]...)
		if r.turn == me.Seat {
			s.Call, s.Min, s.Max = r.limits(me)
		}
	}
	return s, ""
}
