// Katana draw charge (2026-12-23, hit-feel round #66, view only). Holding B sheathes the katana
// and loads the draw cut, and the cut grows with the load, but the hold showed nothing besides
// the pose: no way to tell a half draw from a full one. Now it gets the same reading as the
// greatsword and the bow: a ring at the feet fills in pale steel blue with three pulses, and at a
// full load a short white glint runs along the scabbard at the hip, so the release can be timed.
import { WTYPES } from 'bh/data';
import { GSChargeFX } from './gs-charge.js?v=20261117mt1';
export const KT_CHARGE = Object.freeze({ color: 0x9fe8ff, glint: 1.7 });
export function ktChargeVisualState(p) {
  const active = p?.weapon === 'kt' && p.state === 'charge';
  const ratio = active ? Math.max(0, Math.min(1, (p.t || 0) / WTYPES.kt.heavy.charge)) : 0;
  return { active, ratio, stage: active ? Math.min(3, Math.floor(ratio * 3 + 1e-5)) : -1 };
}
export class KtChargeFX extends GSChargeFX {
  constructor(scene, low = false, mobile = false, reduced = false) { super(scene, low, mobile, KT_CHARGE.color); this.reduced = reduced; this.group.name = 'kt-charge-fx'; this.ring.scale.setScalar(.75); }
  update(p, H, dt, clock) {
    const state = ktChargeVisualState(p);
    // Reuse the greatsword ring on its own 1.5 s timeline; the katana's ratio drives it.
    const out = super.update({ ...p, weapon: state.active ? 'gs' : 'kt', t: state.ratio * 1.5 }, H, dt, this.reduced ? 0 : clock);
    if (this.reduced) { this.uniforms.pulse.value = 0; if (this.particles) this.particles.visible = false; }
    return { ...out, ...state, full: state.active && state.stage >= 3 && !!out.pulse };
  }
}
// Installed by main.js beside the greatsword and bow adapters; game.js and the sim stay as they are.
export function attachKtChargePresentation(hunt) {
  const low = /[?&]lowfx=1/.test(location.search), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const effects = new Map(), sync = hunt.syncHunter.bind(hunt), dispose = hunt.dispose.bind(hunt);
  hunt.ktChargeEffects = effects;
  hunt.syncHunter = function (p, H, dt, cache = this) {
    sync(p, H, dt, cache);
    for (const [actor, fx] of effects) if (actor.root.parent !== hunt.scene) { fx.dispose(); effects.delete(actor); }
    if (p.weapon !== 'kt') { const fx = effects.get(H); if (fx) { fx.dispose(); effects.delete(H); } return; }
    let fx = effects.get(H); if (!fx) { fx = new KtChargeFX(hunt.scene, low, hunt.in.isTouch, reduced); effects.set(H, fx); }
    const st = fx.update(hunt.paused || hunt.over || document.hidden ? { ...p, state: 'idle' } : p, H, dt, hunt.clock);
    if (p.id === hunt.localId && st.pulse && !low && !reduced) hunt.fovPunch = Math.max(hunt.fovPunch || 0, .4 + st.stage * .3);
    if (st.full) {
      // Full load: a white glint along the scabbard at the left hip.
      const yaw = p.yaw || 0, x = (p.x || 0) + Math.cos(yaw) * .32 + Math.sin(yaw) * .1, z = (p.z || 0) - Math.sin(yaw) * .32 + Math.cos(yaw) * .1;
      hunt.slashes?.spawn(x, .95, z, 0xffffff, KT_CHARGE.glint, .15, .22);
      hunt.slashes?.spawn(x, .95, z, KT_CHARGE.color, KT_CHARGE.glint * .7, .15, .3);
    }
  };
  hunt.dispose = function () { for (const fx of effects.values()) fx.dispose(); effects.clear(); dispose(); };
}
