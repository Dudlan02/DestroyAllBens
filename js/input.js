const keys = new Set();
const justPressed = new Set();

export function initInput() {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!keys.has(e.code)) {
      justPressed.add(e.code);
    }
    keys.add(e.code);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  window.addEventListener('blur', () => {
    keys.clear();
  });
}

export function isDown(code) {
  return keys.has(code);
}

export function wasPressed(code) {
  return justPressed.has(code);
}

export function clearJustPressed() {
  justPressed.clear();
}

export function getMovement() {
  let dx = 0;
  if (isDown('ArrowLeft') || isDown('KeyA')) dx -= 1;
  if (isDown('ArrowRight') || isDown('KeyD')) dx += 1;
  return dx;
}

export function wantsFire() {
  return isDown('Space');
}

export function wantsPause() {
  return wasPressed('KeyP') || wasPressed('Escape');
}
