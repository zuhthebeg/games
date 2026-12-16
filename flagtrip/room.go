package main

import (
	"crypto/rand"
	"encoding/hex"
	"math/big"
	"slices"
	"strings"
	"sync"
	"time"
	"unicode"
)

func nonce() string { var b [16]byte; rand.Read(b[:]); return hex.EncodeToString(b[:]) }
func shuffle(a []int) {
	for i := len(a) - 1; i > 0; i-- {
		j, err := rand.Int(rand.Reader, big.NewInt(int64(i+1)))
		if err != nil {
			panic(err)
		}
		a[i], a[j.Int64()] = a[j.Int64()], a[i]
	}
}

type player struct {
	ID                  int
	Name                string
	Score, Bonus        int
	Ready, Active, Done bool
	token               string
	picks               []int
	seq                 int
	last                time.Time
}
type room struct {
	sync.Mutex
	code, phase               string
	num, nextID, revision     int
	roster                    []*player
	deck, seen, board, answer []int
	end                       time.Time
}
type command struct {
	Action, Name, Code, Token string
	Round, Seq, ID, Revision  int
	Picks                     []int
}
type public struct {
	ID                          int
	Name                        string
	Score, Bonus                int
	Ready, Active, Done, Online bool
	Hits                        int
}
type state struct {
	Phase, Code                                 string
	Round, Revision, Me, Seq                    int
	Left                                        int64
	People                                      []public
	Seen, Board, Answer, Picks, Counts, Winners []int
	Hosts                                       []string
}

func newRoom() *room { return &room{code: nonce()[:10], phase: "lobby"} }
func (r *room) start(now time.Time) {
	if r.num == 0 {
		r.deck = make([]int, 150)
		for i := range r.deck {
			r.deck[i] = i
		}
		shuffle(r.deck)
	}
	r.num++
	r.revision++
	r.seen = slices.Clone(r.deck[:10])
	r.board = slices.Clone(r.deck[10:30])
	r.deck = r.deck[30:]
	targets := slices.Clone(r.seen)
	shuffle(targets)
	r.board = append(r.board, targets[:5]...)
	shuffle(r.board)
	r.answer = nil
	for _, c := range r.seen {
		if slices.Contains(r.board, c) {
			r.answer = append(r.answer, c)
		}
	}
	for _, p := range r.roster {
		p.Done = false
		p.picks = nil
		p.seq = 0
		p.Active = r.num <= 3 || p.Score == r.best()
	}
	r.phase = "count"
	r.end = now.Add(3 * time.Second)
}
func (r *room) best() int {
	v := 0
	for _, p := range r.roster {
		v = max(v, p.Score)
	}
	return v
}
func (r *room) leaders() []int {
	best, bns := r.best(), 0
	for _, p := range r.roster {
		if p.Score == best {
			bns = max(bns, p.Bonus)
		}
	}
	var ids []int
	for _, p := range r.roster {
		if p.Score == best && p.Bonus == bns {
			ids = append(ids, p.ID)
		}
	}
	return ids
}
func (r *room) hits(p *player) int {
	n := 0
	for _, i := range p.picks {
		if slices.Contains(r.answer, r.board[i]) {
			n++
		}
	}
	return n
}
func (r *room) finish() {
	if r.phase != "pick" {
		return
	}
	for _, p := range r.roster {
		if p.Active {
			p.Done = true
			if r.num == 4 {
				p.Bonus = r.hits(p)
			} else {
				p.Score += r.hits(p)
			}
		}
	}
	r.phase = "review"
	r.end = time.Time{}
	r.revision++
}

// Only the host clock advances a round. Never stretch a deadline on refresh.
func (r *room) advance(now time.Time) {
	for !r.end.IsZero() && !now.Before(r.end) {
		switch r.phase {
		case "count":
			r.phase = "watch"
			d := 30
			if r.num == 4 {
				d = 10
			}
			r.end = r.end.Add(time.Duration(d) * time.Second)
		case "watch":
			r.phase = "pick"
			d := 60
			if r.num == 4 {
				d = 30
			}
			r.end = r.end.Add(time.Duration(d) * time.Second)
		case "pick":
			r.finish()
		default:
			return
		}
	}
}
func (r *room) handle(c command, tv bool, now time.Time) (state, string) {
	r.Lock()
	defer r.Unlock()
	r.advance(now)
	var me *player
	if !tv {
		if c.Code != r.code {
			return state{}, "초대 주소가 달라요. TV의 QR을 다시 찍어 주세요."
		}
		if len(c.Token) != 32 {
			return state{}, "잘못된 참가 코드예요."
		}
		for _, p := range r.roster {
			if p.token == c.Token {
				me = p
				break
			}
		}
		if c.Action == "join" && me == nil {
			if r.phase != "lobby" {
				return state{}, "이미 출발했어요. 다음 판에 탑승해 주세요."
			}
			if len(r.roster) >= 8 {
				return state{}, "만석이에요."
			}
			name := strings.TrimSpace(c.Name)
			if len([]rune(name)) < 1 || len([]rune(name)) > 8 || strings.IndexFunc(name, func(x rune) bool { return !unicode.IsPrint(x) }) >= 0 {
				return state{}, "별명은 1~8자로 입력해 주세요."
			}
			for _, p := range r.roster {
				if strings.EqualFold(name, p.Name) {
					return state{}, "이미 있는 별명이에요."
				}
			}
			r.nextID++
			me = &player{ID: r.nextID, Name: name, token: c.Token, Active: true}
			r.roster = append(r.roster, me)
		}
		if me == nil {
			return state{Phase: "join"}, ""
		}
		me.last = now
		switch c.Action {
		case "ready":
			if r.phase == "lobby" {
				me.Ready = true
			}
		case "leave":
			if r.phase == "lobby" {
				r.roster = slices.DeleteFunc(r.roster, func(p *player) bool { return p == me })
				return state{Phase: "join"}, ""
			}
		case "save", "submit":
			if r.phase == "pick" && r.num == c.Round && me.Active && !me.Done && c.Seq > me.seq {
				if len(c.Picks) > 5 || c.Action == "submit" && len(c.Picks) != 5 {
					return state{}, "5개를 선택해 주세요."
				}
				for j, i := range c.Picks {
					if i < 0 || i >= 25 || slices.Contains(c.Picks[:j], i) {
						return state{}, "잘못된 선택이에요."
					}
				}
				me.seq = c.Seq
				me.picks = slices.Clone(c.Picks)
				me.Done = c.Action == "submit"
				if !slices.ContainsFunc(r.roster, func(p *player) bool { return p.Active && !p.Done }) {
					r.finish()
				}
			}
		}
	} else if c.Revision == r.revision {
		switch c.Action {
		case "remove":
			if r.phase == "lobby" {
				r.roster = slices.DeleteFunc(r.roster, func(p *player) bool { return p.ID == c.ID })
			}
		case "start":
			if r.phase == "lobby" {
				if len(r.roster) < 2 || slices.ContainsFunc(r.roster, func(p *player) bool { return !p.Ready || now.Sub(p.last) > 5*time.Second }) {
					return state{}, "두 명 이상 모두 준비해 주세요."
				}
				r.start(now)
			}
		case "next":
			if r.phase == "review" {
				if r.num < 3 || r.num == 3 && len(r.leaders()) > 1 {
					r.start(now)
				} else {
					r.phase = "result"
					r.revision++
				}
			}
		case "reset":
			r.phase = "lobby"
			r.num = 0
			r.revision++
			r.end = time.Time{}
			for _, p := range r.roster {
				p.Score = 0
				p.Bonus = 0
				p.Ready = false
				p.Active = true
				p.Done = false
				p.seq = 0
				p.picks = nil
			}
		}
	}
	s := state{Phase: r.phase, Round: r.num, Revision: r.revision, Left: max(0, r.end.Sub(now).Milliseconds())}
	if tv {
		s.Code = r.code
		if r.phase == "watch" || r.phase == "count" {
			s.Seen = r.seen
		}
	}
	if me != nil {
		s.Me = me.ID
		s.Picks = slices.Clone(me.picks)
		s.Seq = me.seq
	}
	if r.phase == "pick" || r.phase == "review" {
		s.Board = r.board
	}
	if r.phase == "review" {
		s.Answer = r.answer
		s.Counts = make([]int, 5)
		for _, p := range r.roster {
			for _, i := range p.picks {
				if j := slices.Index(r.answer, r.board[i]); j >= 0 {
					s.Counts[j]++
				}
			}
		}
	}
	if r.phase == "result" {
		s.Winners = r.leaders()
	}
	for _, p := range r.roster {
		a := public{ID: p.ID, Name: p.Name, Score: p.Score, Bonus: p.Bonus, Ready: p.Ready, Active: p.Active, Done: p.Done, Online: now.Sub(p.last) <= 5*time.Second}
		if r.phase == "review" {
			a.Hits = r.hits(p)
		}
		s.People = append(s.People, a)
	}
	return s, ""
}
