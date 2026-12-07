// input.js — keyboard and mouse: move with WASD or arrows, Space to pass,
// K or click to shoot, Shift to sprint, M to mute, R to restart, Enter to start.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    moveX: 0,
    moveY: 0,
    sprint: false,
    passPressed: false,
    shootPressed: false,
    shootAim: null, // {x, y} in canvas coords when the mouse aims a shot
    startPressed: false,
    restartPressed: false,
    mutePressed: false,
  };

  const MOVE_KEYS = {
    KeyW: [0, -1],
    ArrowUp: [0, -1],
    KeyS: [0, 1],
    ArrowDown: [0, 1],
    KeyA: [-1, 0],
    ArrowLeft: [-1, 0],
    KeyD: [1, 0],
    ArrowRight: [1, 0],
  };

  function recomputeMove() {
    let x = 0;
    let y = 0;
    for (const [code, [dx, dy]] of Object.entries(MOVE_KEYS)) {
      if (input.keys.has(code)) {
        x += dx;
        y += dy;
      }
    }
    const len = Math.hypot(x, y);
    input.moveX = len > 0 ? x / len : 0;
    input.moveY = len > 0 ? y / len : 0;
    input.sprint = input.keys.has('ShiftLeft') || input.keys.has('ShiftRight');
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    input.keys.add(e.code);
    if (e.code === 'Space') input.passPressed = true;
    if (e.code === 'KeyK') input.shootPressed = true;
    if (e.code === 'Enter') input.startPressed = true;
    if (e.code === 'KeyR') input.restartPressed = true;
    if (e.code === 'KeyM') input.mutePressed = true;
    recomputeMove();
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
    recomputeMove();
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
    recomputeMove();
  });

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    input.shootAim = { x, y };
    input.shootPressed = true;
  });

  return input;
}

// Edge-triggered actions are consumed once per frame by the game loop.
export function consume(input, name) {
  const value = input[name];
  input[name] = false;
  return value;
}
