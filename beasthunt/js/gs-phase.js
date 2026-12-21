// Presentation-only clocks. No combat constants or gameplay state are changed here.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const GS_STATE_SECONDS = { charge: 1.5, roll: .62, drink: 1.25, hit: .42, stun: 1.25, down: 1.15, dead: 2.3 };
// A heavy blade's clock (2026-12-14): it starts slowly and gathers speed into the
// hit, carries through and comes to rest, then is heaved back. Same end points.
export const GS_WEIGHT_CURVE = { lift: 1.7, carry: 1.6 };
export const gsLift = u => clamp(u, 0, 1) ** GS_WEIGHT_CURVE.lift;
export const gsCarry = u => 1 - (1 - clamp(u, 0, 1)) ** GS_WEIGHT_CURVE.carry;
export const gsSettle = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
// Rising cut: points on the overhead chop clip (seconds), played from low to high.
export const GS_UP = { low: .82, hit: .62, top: .32, gather: .5 };
// When the blade's downswing starts: the last part of the wind-up.
export const gsSwingAt = a => (a?.h0 || 0) * .62;
// Spinning flash timing in clip seconds: the level cut starts from its own
// gathered windup (from), the full charge swaps clips swap s after the first
// hit and enters the spin clip already turning (spinFrom).
export const GS_SWEEP = { from: .45, swap: .12, slamFrom: .55, fullCarry: .6, coil: .55, sink: .4, creep: .04, whip: 2.4 };
export function gsClipName(p) {
  if(p.state==='guard') return 'guard';
  // Charged spinning flash (2026-12-21): the rig's own level cut (h2); a full
  // charge hands over to the rig's own spinning slash for the second cut.
  // Charging coils into the level cut's own windup and holds it (2026-12-21).
  if (p.state === 'charge') return 'h2';
  // Swapped (user 2026-12-21): a full charge's second blow is the jump slam, the third A the spinning slash.
  if (p.state === 'atk' && p.cur?.sweep) return p.cur.full && (p.t || 0) >= p.cur.h0 + GS_SWEEP.swap ? 'heavy' : 'h2';
  // The third A plays the rig's spinning slash (user 2026-12-21, swapped with the full charge's second blow).
  if (p.state === 'atk' && p.combo === 2 && p.cur?.sw === 'v') return 'spin';
  if (p.state === 'atk' && (p.combo === -1 || p.cur?.finisher || p.cur?.charge > 0 && !p.cur?.shot)) return 'heavy';
  // The rising cut plays the overhead chop backwards (2026-12-14).
  if (p.state === 'atk') return p.cur?.sw === 'up' ? 'v' : ['v','h','h2','spin'].includes(p.cur?.sw) ? p.cur.sw : 'other';
  return p.state === 'idle' ? (p.moving ? 'walk' : 'idle') : Object.hasOwn(GS_STATE_SECONDS, p.state) ? p.state : 'idle';
}
export function gsClipTime(p, clip) {
  const end = clip.duration;
  if(p.state==='guard') return end*.5;
  if (p.state === 'idle') return ((p.moving ? (p.walk || 0) / 2.6 : (p.t || 0)) % end + end) % end;
  if (p.state === 'atk' && p.cur && clip.impact) {
    const a=p.cur, t=clamp(p.t,0,a.dur), [hit0,hit1]=clip.impact;
    if(a.sw==='up'){
      // Gathered low (the chop's end), rising fast through the hit, over the head, then down to ready.
      const U=GS_UP,g=a.h0*U.gather;
      if(t<=g) return U.low;
      if(t<=a.h0) return U.low+(U.hit-U.low)*((t-g)/Math.max(a.h0-g,1e-8))**2;
      if(t<=a.h1) return U.hit+(U.top-U.hit)*gsCarry((t-a.h0)/Math.max(a.h1-a.h0,1e-8));
      return U.top*(1-gsSettle((t-a.h1)/Math.max(a.dur-a.h1,1e-8)));
    }
    if(a.sweep){
      const S=GS_SWEEP,swap=a.h0+S.swap;
      if(a.full && t>=swap){
        // The jump slam clip: rise from its gathered stance, land the slam (impact[0]) at h1.
        if(t<=a.h1) return S.slamFrom+(hit0-S.slamFrom)*gsLift((t-swap)/Math.max(a.h1-swap,1e-8));
        return hit0+(end-hit0)*gsSettle((t-a.h1)/Math.max(a.dur-a.h1,1e-8));
      }
      // Weight (user 2026-12-21 "좀 더 무게감있게"): the coil holds and creeps while the
      // weight shifts, then the blade gathers speed late and hard into contact.
      if(t<=a.h0){const u=t/Math.max(a.h0,1e-8),k=S.sink;
        if(u<k) return S.from+S.creep*Math.sin(Math.PI/2*u/k);
        return S.from+S.creep+(hit0-S.from-S.creep)*((u-k)/(1-k))**S.whip;}
      const stop=a.full?swap:a.h1,reach=a.full?S.fullCarry:1;
      if(t<=stop) return hit0+(hit1-hit0)*reach*gsCarry((t-a.h0)/Math.max(stop-a.h0,1e-8));
      return hit1+(end-hit1)*gsSettle((t-a.h1)/Math.max(a.dur-a.h1,1e-8));
    }
    if(t<=a.h0) return hit0*gsLift(t/Math.max(a.h0,1e-8));
    if(t<=a.h1 && a.h1>a.h0) return hit0+(hit1-hit0)*gsCarry((t-a.h0)/(a.h1-a.h0));
    return hit1+(end-hit1)*gsSettle((t-a.h1)/Math.max(a.dur-a.h1,1e-8));
  }
  if(p.state==='charge' && clip.impact) {const u=clamp((p.t||0)/GS_SWEEP.coil,0,1);return GS_SWEEP.from*(1-(1-u)*(1-u));}
  if(p.state==='charge' && clip.windup) return clip.windup[0]+(clip.windup[1]-clip.windup[0])*clamp((p.t||0)/1.5,0,1);
  if(p.state==='charge' && p.clv !== undefined) {
    const level=Math.min(2,Math.floor(p.clv));
    return end * clamp(.16 + level*.27 + Math.min(.18,Math.max(0,p.t-level*.5)*.36),0,1);
  }
  return end * clamp(p.t / (GS_STATE_SECONDS[p.state] || end),0,1);
}

export function chargeVisualState(p){
 const active=p.weapon==='gs'&&p.state==='charge';
 const ratio=active?clamp((p.t||0)/1.5,0,1):0;
 return {active,ratio,stage:active?Math.min(3,Math.floor(ratio*3+1e-5)):-1};
}
