// Keyboard, mouse and touch: one place that turns presses into the
// intents the game reads (jump, slide, hide, restart, pause, mute).

/** The intents a frame may carry: jump, slide held, hide held, restart, pause, mute. */
export function makeInput() {
  const keys = new Set();
  const state = {
    jumpPressed: false,
    slideHeld: false,
    hideHeld: false,
    restartPressed: false,
    pausePressed: false,
    mutePressed: false,
  };

  function onKeyDown(event) {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      state.jumpPressed = true;
      event.preventDefault();
    }
    if (event.code === 'ArrowDown' || event.code === 'KeyS') state.slideHeld = true;
    if (event.code === 'KeyH') state.hideHeld = true;
    if (event.code === 'KeyR' || event.code === 'Enter') state.restartPressed = true;
    if (event.code === 'KeyP' || event.code === 'Escape') state.pausePressed = true;
    if (event.code === 'KeyM') state.mutePressed = true;
  }

  function onKeyUp(event) {
    keys.delete(event.code);
    if (event.code === 'ArrowDown' || event.code === 'KeyS') state.slideHeld = false;
    if (event.code === 'KeyH') state.hideHeld = false;
  }

  function onPointerDown(event) {
    // A click or tap jumps; a click on the lower half slides instead.
    const rect = event.currentTarget.getBoundingClientRect();
    const y = (event.clientY - rect.top) / rect.height;
    if (y > 0.62) state.slideHeld = true;
    else state.jumpPressed = true;
  }

  function onPointerUp() {
    state.slideHeld = false;
  }

  /** Read this frame's intents, then clear the one-shot ones. */
  function read() {
    const out = { ...state };
    state.jumpPressed = false;
    state.restartPressed = false;
    state.pausePressed = false;
    state.mutePressed = false;
    return out;
  }

  /** Attach the listeners to the window and the canvas. */
  function attach(canvas) {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
  }

  return { read, attach };
}
