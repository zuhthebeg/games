// Hammer charge stages (2026-12-23, hit-feel round #70, view only). Since #57 how long B is held
// picks the hammer's swing (short: side swing, a third: rising upswing, two thirds: jump slam),
// but nothing showed where the hold stood, so the swing that came out was a guess. Now the hold
// gets the same reading as the greatsword, bow and katana: an amber ring at the feet fills over
// the charge time and pulses as each swing unlocks, then once more at full power. When the hold
// turns into the spin (held past spinAt) the ring goes, since the spin has its own swing.
import { WTYPES } from 'bh/data';
import { GSChargeFX } from './gs-charge.js?v=20261117mt1';
export const HM_CHARGE = Object.freeze({ color: 0xffb347 });
export function hmChargeVisualState(p) {
  const H = WTYPES.hm.heavy, t = p?.t || 0;
  const active = p?.weapon === 'hm' && p.state === 'charge' && t < H.spinAt - 1e-9;
  const ratio = active ? Math.max(0, Math.min(1, t / H.charge)) : 0;
  return { active, ratio, stage: active ? Math.min(3, Math.floor(ratio * 3 + 1e-5)) : -1 };
}
export class HmChargeFX extends GSChargeFX {
  constructor(scene, low = false, mobile = false, reduced = false) { super(scene, low, mobile, HM_CHARGE.color); this.reduced = reduced; this.group.name = 'hm-charge-fx'; this.ring.scale.setScalar(.85); }
  update(p, H, dt, clock) {
    const state = hmChargeVisualState(p);
    const out = super.update({ ...p, weapon: state.active ? 'gs' : 'hm', state: state.active ? 'charge' : 'idle', t: state.ratio * 1.5 }, H, dt, this.reduced ? 0 : clock);
    if (this.reduced) { this.uniforms.pulse.value = 0; if (this.particles) this.particles.visible = false; }
    return { ...out, ...state };
  }
}
// Installed by main.js beside the other charge adapters; game.js and the sim stay as they are.
export function attachHmChargePresentation(hunt) {
  const low = /[?&]lowfx=1/.test(location.search), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const effects = new Map(), sync = hunt.syncHunter.bind(hunt), dispose = hunt.dispose.bind(hunt);
  hunt.hmChargeEffects = effects;
  hunt.syncHunter = function (p, H, dt, cache = this) {
    sync(p, H, dt, cache);
    for (const [actor, fx] of effects) if (actor.root.parent !== hunt.scene) { fx.dispose(); effects.delete(actor); }
    if (p.weapon !== 'hm') { const fx = effects.get(H); if (fx) { fx.dispose(); effects.delete(H); } return; }
    let fx = effects.get(H); if (!fx) { fx = new HmChargeFX(hunt.scene, low, hunt.in.isTouch, reduced); effects.set(H, fx); }
    const st = fx.update(hunt.paused || hunt.over || document.hidden ? { ...p, state: 'idle' } : p, H, dt, hunt.clock);
    if (p.id === hunt.localId && st.pulse && !low && !reduced) hunt.fovPunch = Math.max(hunt.fovPunch || 0, .5 + st.stage * .35);
  };
  hunt.dispose = function () { for (const fx of effects.values()) fx.dispose(); effects.clear(); dispose(); };
}
