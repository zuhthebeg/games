// Presentation only. Never write predictions or timers back to the simulation.
const unit = x => Math.min(1, Math.max(0,x));
export function damageTrail(prev, value, now) {
  const hp = unit(value);
  if (!prev || now < prev.time || hp > prev.hp) return {hp, top:hp, time:now, peak:hp};
  if (hp < prev.hp) return {hp, top:prev.top, peak:prev.top, time:now};
  const u = unit((now-prev.time-.19)/.32);
  return {...prev,top:hp+(prev.peak-hp)*(1-u)*(1-u)};
}

export function evadeLeft(p) {
  if (!p || p.state==='dead' || p.state==='down') return 0;
  return Math.max(0, p.state==='roll' ? p.inv || 0 : 0, p.dodgeSafe || 0);
}

export function improvedTime(old, seconds) {
  if (!Number.isFinite(old) || !(old>seconds) || old>=1e9 || !(seconds>=0)) return '';
  return old-seconds < .01 ? '<0.01s' : '−' + (old-seconds).toFixed(2) + 's';
}

function add(parent, name) {
  const el = parent.ownerDocument.createElement('span');
  el.className = name; el.setAttribute('aria-hidden','true'); parent.appendChild(el);
  return el;
}

export class CombatFeel {
  constructor(root, el, quiet) {
    this.quiet = quiet;
    this.bars = [el.hp,el.mon,el.ivFill].map((fill,i)=>fill?.parentElement ?
      {el:add(fill.parentElement,'lost-hp'+(i?'':' self-loss'))}:null);
    this.evade = add(root,'evade-window');
    this.volley = add(el.mon.parentElement.parentElement,'strike-order');
    this.evade.hidden = this.volley.hidden = true;
    this.strikes = new Map();
  }
  bar(i,value,time) {
    const bar=this.bars[i];
    if (!bar) return;
    if (!Number.isFinite(value)) { bar.prev=null; bar.el.hidden=true; return; }
    if (bar.prev && bar.prev.hp===value && bar.prev.top===value) return;
    const prev = bar.prev = damageTrail(bar.prev,value,time);
    const diff = prev.top-prev.hp;
    bar.el.hidden = diff <= 0;
    if (diff>0) {
      bar.el.style.left = (prev.hp*100)+'%';
      bar.el.style.width = ((this.quiet ? prev.peak-prev.hp : diff)*100)+'%';
    }
  }
  roll(p, point) {
    const left=evadeLeft(p), el=this.evade;
    if (!left) { el.hidden=true; this.max=0; return; }
    this.max=Math.max(this.max||0,left);
    el.hidden=!point || Math.abs(point.z)>1;
    if (!el.hidden) {
      el.style.left=(50+50*point.x)+'%'; el.style.top=(50-50*point.y)+'%';
      el.style.setProperty('--arc', (this.quiet ? 360 : 360*left/this.max)+'deg');
    }
  }
  charge(e,now) {
    if (e.elem!=='thunder' || e.grade!==3) return;
    const entry={n:Math.max(1,Math.min(3,e.n|0)),hit:0,until:now+(e.delay||.35)+.7+Math.max(0,Math.min(2,(e.n|0)-1))*.5};
    this.strikes.set(e.playerId,entry);
    this.show(entry);
  }
  contact(e,now) {
    if (!e.cls?.split(' ').includes('el-thunder') || !e.cls.startsWith('proc') || !(e.damage>0)) return;
    const entry=this.strikes.get(e.playerId);
    if (!entry || entry.until<now || entry.hit>=entry.n) return;
    entry.hit++;
    if(entry.hit===entry.n) entry.until=now+.31;
    this.show(entry);
  }
  show(entry) {
    this.current=entry;
    this.volley.hidden=false;
    this.volley.textContent='ϟ '+ '◆'.repeat(entry.hit)+'◇'.repeat(entry.n-entry.hit);
  }
  tick(now) {
    for(const [id,s] of this.strikes) if(s.until<=now) this.strikes.delete(id);
    if (this.current && this.current.until<=now) {
      this.current=null; this.volley.hidden=true;
      for (const next of this.strikes.values()) this.show(next);
    }
  }
  dispose() {
    this.bars.forEach(b=>b?.el.remove()); this.evade.remove(); this.volley.remove(); this.strikes.clear();
  }
}
