// The public stream has no event log, time stamps or run IDs. Infer cosmetic
// effects only across adjacent live frames; neither prediction nor animation
// ever changes the host's confirmed stack, score or result.
export const BUFFER_MS = 120;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mod = (x, n) => ((x % n) + n) % n;
const ease = x => x * x * (3 - 2 * x);

function motion(frame, at, previousPhase) {
  if (!frame.moving) return null;
  const [x, width, dir] = frame.moving, [topX] = frame.blocks.at(-1);
  const lo = Math.min(-40, topX - width - 24), hi = Math.max(340 - width, topX + width + 24);
  const span = hi - lo, period = 2 * span;
  const phase = dir > 0 ? x - lo : period - (x - lo);
  const offset = previousPhase == null ? 0 : mod(previousPhase - phase + span, period) - span;
  return { lo, span, period, phase, offset, at, speed: Math.min(430, 150 + 8 * frame.floor) };
}
function phaseAt(m, now) {
  const age = clamp(now - m.at, 0, 9000);
  return mod(m.phase + age * m.speed / 1000 + m.offset * (1 - ease(Math.min(1, age / 180))), m.period);
}
function position(m, now) {
  const p = phaseAt(m, now);
  return [m.lo + Math.min(p, m.period - p), p < m.span ? 1 : -1];
}
function dropBetween(prev, next, trajectory, at) {
  if (prev?.state !== 'play' || !trajectory) return null;
  const [x, w] = prev.blocks.at(-1);
  if (next.state === 'play' && next.floor === prev.floor + 1) {
    const [landX, landW] = next.blocks.at(-1);
    if (next.perfect) return { kind: 'perfect', level: next.floor, x: landX, w: landW, aim: x };
    const cut = Math.round((w - landW) * 100) / 100;
    if (cut <= 0) return null;
    const right = landX > x;
    return { kind: 'cut', level: next.floor, x: right ? x + w : x - cut,
      w: cut, dir: right ? 1 : -1, aim: right ? landX : x - cut };
  }
  if (next.state === 'over' && next.floor === prev.floor) {
    // The final horizontal position is not published. Use the nearest miss
    // side of the predicted block; the game-over decision is the host's.
    const [guess] = position(trajectory, at);
    const dir = guess < x ? -1 : 1;
    const aim = dir < 0 ? Math.min(guess, x - w) : Math.max(guess, x + w);
    return { kind: 'miss', level: prev.floor + 1, x: aim, w, dir, aim };
  }
  return null;
}

export function playback() {
  let queue = [], frame = null, trajectory = null, combo = null;
  return {
    reset() { queue = []; frame = trajectory = combo = null; },
    push(next, now) { queue.push({ next, at: now + BUFFER_MS }); },
    get pending() { return queue.length > 0; },
    advance(now, baseline, update) {
      while (queue.length && (baseline || queue[0].at <= now)) {
        const { next, at } = queue.shift();
        const same = frame?.state === 'play' && next.state === 'play' && next.floor === frame.floor;
        const fresh = !baseline && now - at < BUFFER_MS && (!queue.length || queue[0].at > now);
        const effect = fresh ? dropBetween(frame, next, trajectory, at) : null;
        if (next.state !== 'play' || next.floor === 0) combo = 0;
        else if (!same) {
          if (next.perfect) combo = frame?.state === 'play' && next.floor === frame.floor + 1 && combo != null ? combo + 1 : null;
          else combo = 0;
        }
        if (effect?.kind === 'perfect') effect.combo = combo;
        trajectory = motion(next, baseline ? now : at, same && trajectory ? phaseAt(trajectory, at) : null);
        frame = next;
        update(next, effect, at);
      }
    },
    movingX(now, reduced) {
      if (!trajectory) return null;
      if (reduced) return frame.moving[0];
      const [x] = position(trajectory, now);
      const impending = queue[0];
      if (!impending) return x;
      const effect = dropBetween(frame, impending.next, trajectory, impending.at);
      if (!effect) return x;
      const amount = ease(clamp(1 - (impending.at - now) / BUFFER_MS, 0, 1));
      return x + (effect.aim - x) * amount;
    }
  };
}
