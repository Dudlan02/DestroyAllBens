export function aabb(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function isOffScreen(entity, width, height) {
  return (
    entity.y < -50 ||
    entity.y > height + 50 ||
    entity.x < -50 ||
    entity.x > width + 50
  );
}
