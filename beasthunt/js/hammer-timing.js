// Hammer blow phases (view and sound only), as fractions of a move's h0.
// 0..lift: the hammer is heaved up into the wind-up; lift..swing: the body sinks
// deeper into the load (the "heave-ho" beat); swing..h0: the downswing, body first.
export const HM_PHASE = { lift: .5, swing: .72 };
// The bat swing comes out of a spin that already carries the load.
export const HM_BAT = { lift: .78, swing: .86 };
export const hammerPhase = a => (a?.sw === 'bat' ? HM_BAT : HM_PHASE);
export const hammerSwingAt = a => (a?.h0 || 0) * hammerPhase(a).swing;
