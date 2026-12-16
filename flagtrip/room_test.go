package main

import (
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"time"
)

func setup(t *testing.T, n int) (*room, []command, time.Time) {
	r := newRoom()
	now := time.Now()
	cmds := []command{}
	for i := 0; i < n; i++ {
		c := command{Action: "join", Name: string(rune('A' + i)), Code: r.code, Token: nonce()}
		s, msg := r.handle(c, false, now)
		if s.Me != i+1 || msg != "" {
			t.Fatal("join", msg)
		}
		c.Action = "ready"
		r.handle(c, false, now)
		c.Action = ""
		cmds = append(cmds, c)
	}
	return r, cmds, now
}
func TestPrivateAndTimeout(t *testing.T) {
	r, p, now := setup(t, 8)
	if _, msg := r.handle(command{Action: "join", Code: r.code, Name: "9", Token: nonce()}, false, now); msg == "" {
		t.Fatal("9th")
	}
	p[0].Action = "start"
	r.handle(p[0], false, now)
	if r.phase != "lobby" {
		t.Fatal("non-host start")
	}
	r.handle(command{Action: "start"}, true, now)
	s, _ := r.handle(p[0], false, now.Add(4*time.Second))
	if len(s.Seen)+len(s.Answer)+len(s.Board) != 0 {
		t.Fatal("leak")
	}
	now = now.Add(34 * time.Second)
	ids := []int{}
	for _, c := range r.answer {
		ids = append(ids, slices.Index(r.board, c))
	}
	c := p[0]
	c.Action = "save"
	c.Round = 1
	c.Seq = 2
	c.Picks = ids[:3]
	r.handle(c, false, now)
	c.Seq = 1
	c.Picks = nil
	r.handle(c, false, now)
	c.Seq = 3
	c.Picks = []int{0, 0}
	if _, msg := r.handle(c, false, now); msg == "" {
		t.Fatal("duplicate")
	}
	s, _ = r.handle(p[1], false, now)
	if len(s.Picks)+len(s.Answer)+len(s.Seen) > 0 {
		t.Fatal("others")
	}
	s, _ = r.handle(p[0], false, now)
	if len(s.Picks) != 3 {
		t.Fatal("restore")
	}
	c.Action = "submit"
	c.Seq = 4
	c.Picks = ids
	s, _ = r.handle(c, false, now.Add(time.Minute))
	if s.Phase != "review" || s.People[0].Hits != 3 || s.People[0].Score != 3 {
		t.Fatal("late submit")
	}
}
func TestTieAndRematch(t *testing.T) {
	r, p, now := setup(t, 3)
	r.handle(command{Action: "start"}, true, now)
	used := map[int]bool{}
	for i := 1; i <= 4; i++ {
		for _, v := range r.seen {
			if used[v] {
				t.Fatal("repeated")
			}
			used[v] = true
		}
		now = now.Add(34 * time.Second)
		ids := []int{}
		for _, v := range r.answer {
			ids = append(ids, slices.Index(r.board, v))
		}
		for j, c := range p {
			if j == 2 {
				continue
			}
			c.Action = "submit"
			c.Seq = 1
			c.Round = i
			c.Picks = ids
			r.handle(c, false, now)
			c.Seq++
			c.Picks = []int{0, 1, 2, 3, 4}
			r.handle(c, false, now)
		}
		if i == 4 && (r.roster[2].Active || r.phase != "review") {
			t.Fatal("spectator")
		}
		now = now.Add(time.Minute)
		s, _ := r.handle(command{}, true, now)
		if s.Phase != "review" || s.People[0].Hits != 5 || s.People[1].Hits != 5 {
			t.Fatal(i, s)
		}
		r.handle(command{Action: "next", Revision: s.Revision}, true, now)
	}
	if r.phase != "result" || len(r.leaders()) != 2 || r.best() != 15 {
		t.Fatal("tie")
	}
	r.handle(command{Action: "reset", Revision: r.revision}, true, now)
	if r.phase != "lobby" || r.best() != 0 || r.roster[1].Ready {
		t.Fatal("reset")
	}
}
func TestHostOnly(t *testing.T) {
	h := handler(newRoom(), "18773")
	for _, origin := range []string{"http://127.0.0.1:18773", "https://example.org"} {
		r := httptest.NewRequest("POST", "http://127.0.0.1:18773/state", strings.NewReader("{}"))
		r.RemoteAddr = "192.168.1.5:3456"
		r.Header.Set("Origin", origin)
		r.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		if w.Code != 403 {
			t.Fatal("host access")
		}
	}
}
