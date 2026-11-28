export function createAnimationState({ reducedMotion = false } = {}) {
  return {
    playing: !reducedMotion,
    rotating: true,
    snowing: true,
    speed: 1,
    theme: 'classic',
    angle: 0.35,
    time: 0,
    dragging: false,
  };
}

export function advanceAnimation(state, deltaSeconds) {
  if (!state.playing || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
  // Never catch up an inactive tab or a suspended device in one frame.
  const delta = Math.min(deltaSeconds, 0.1);
  state.time += delta;
  if (state.rotating && !state.dragging) {
    state.angle += delta * 0.16 * state.speed;
  }
}
