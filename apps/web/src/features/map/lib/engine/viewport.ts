export interface SceneRect {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function expandRect(rect: SceneRect, factor: number): SceneRect {
  const dx = (rect.maxX - rect.minX) * factor;
  const dy = (rect.maxY - rect.minY) * factor;

  return { minX: rect.minX - dx, minY: rect.minY - dy, maxX: rect.maxX + dx, maxY: rect.maxY + dy };
}

export function rectContains(outer: SceneRect, inner: SceneRect): boolean {
  return (
    inner.minX >= outer.minX &&
    inner.maxX <= outer.maxX &&
    inner.minY >= outer.minY &&
    inner.maxY <= outer.maxY
  );
}

export function rectHas(rect: SceneRect, x: number, y: number): boolean {
  return x >= rect.minX && x <= rect.maxX && y >= rect.minY && y <= rect.maxY;
}
