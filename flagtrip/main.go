package main

import (
	"embed"
	"encoding/json"
	"fmt"
	"github.com/skip2/go-qrcode"
	"net"
	"net/http"
	"os"
	"os/exec"
	"runtime"
	"strings"
	"time"
)

//go:embed flags.webp flag-icons-LICENSE.txt icon.svg engine.js party/room.html party/room.css party/room.js
var files embed.FS

func hosts(port string) []string {
	var out []string
	addrs, _ := net.InterfaceAddrs()
	for _, a := range addrs {
		ip, _, _ := net.ParseCIDR(a.String())
		if ip.To4() != nil && ip.IsPrivate() {
			out = append(out, net.JoinHostPort(ip.String(), port))
		}
	}
	return out
}
func handler(r *room, port string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		remote, _, _ := net.SplitHostPort(req.RemoteAddr)
		ip := net.ParseIP(remote)
		host, hp, _ := net.SplitHostPort(req.Host)
		tv := ip.IsLoopback() && host == "127.0.0.1"
		if hp != port || !tv && (!net.ParseIP(host).IsPrivate() || !ip.IsPrivate() && !ip.IsLoopback()) {
			http.Error(w, "LAN only", 403)
			return
		}
		w.Header().Set("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Cache-Control", "no-store")
		if req.URL.Path == "/state" {
			if req.Method != "POST" || req.Header.Get("Content-Type") != "application/json" || req.Header.Get("Origin") != "http://"+req.Host {
				http.Error(w, "Invalid request", 403)
				return
			}
			var c command
			if json.NewDecoder(http.MaxBytesReader(w, req.Body, 2048)).Decode(&c) != nil {
				http.Error(w, "Invalid request", 400)
				return
			}
			s, msg := r.handle(c, tv, time.Now())
			w.Header().Set("Content-Type", "application/json")
			if msg != "" {
				json.NewEncoder(w).Encode(map[string]string{"Error": msg})
				return
			}
			if tv && s.Phase == "lobby" {
				s.Hosts = hosts(port)
			}
			json.NewEncoder(w).Encode(s)
			return
		}
		if req.URL.Path == "/qr" && tv {
			for _, addr := range hosts(port) {
				if req.URL.Query().Get("addr") == addr {
					b, err := qrcode.Encode("http://"+addr+"/#"+r.code, qrcode.Medium, 384)
					if err != nil {
						break
					}
					w.Header().Set("Content-Type", "image/png")
					w.Write(b)
					return
				}
			}
			http.NotFound(w, req)
			return
		}
		name := req.URL.Path
		switch name {
		case "/":
			name = "party/room.html"
		case "/party/room.css", "/party/room.js", "/icon.svg", "/flags.webp", "/engine.js", "/flag-icons-LICENSE.txt":
			name = strings.TrimPrefix(name, "/")
		default:
			http.NotFound(w, req)
			return
		}
		b, _ := files.ReadFile(name)
		kind := map[string]string{"css": "text/css", "js": "text/javascript", "html": "text/html; charset=utf-8", "webp": "image/webp", "svg": "image/svg+xml", "txt": "text/plain"}
		w.Header().Set("Content-Type", kind[name[strings.LastIndex(name, ".")+1:]])
		w.Write(b)
	})
}
func main() {
	l, e := net.Listen("tcp4", "0.0.0.0:18773")
	if e != nil {
		l, e = net.Listen("tcp4", "0.0.0.0:0")
	}
	if e != nil {
		fmt.Println(e)
		return
	}
	_, port, _ := net.SplitHostPort(l.Addr().String())
	url := "http://127.0.0.1:" + port + "/"
	fmt.Println("FLAG EXPRESS  |  TV:", url, " |  Ctrl+C to stop")
	if len(os.Args) < 2 || os.Args[1] != "--no-open" {
		switch runtime.GOOS {
		case "windows":
			exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
		case "darwin":
			exec.Command("open", url).Start()
		default:
			exec.Command("xdg-open", url).Start()
		}
	}
	server := http.Server{Handler: handler(newRoom(), port), ReadTimeout: 6 * time.Second, WriteTimeout: 10 * time.Second, IdleTimeout: 25 * time.Second}
	fmt.Println(server.Serve(l))
}
