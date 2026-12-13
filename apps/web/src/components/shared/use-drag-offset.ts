import { type PointerEvent, type RefObject, useRef, useState } from "react";

const DRAG_THRESHOLD_PX = 5;
const EDGE_MARGIN_PX = 8;

interface Offset {
  x: number;
  y: number;
}

interface DragStart {
  pointer: Offset;
  origin: Offset;
  moved: boolean;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function useDragOffset(containerRef: RefObject<HTMLElement | null>) {
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [nearLeft, setNearLeft] = useState(false);
  const [nearTop, setNearTop] = useState(false);
  const offsetRef = useRef(offset);
  const dragRef = useRef<DragStart | null>(null);
  const draggedRef = useRef(false);

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointer: { x: event.clientX, y: event.clientY },
      origin: offsetRef.current,
      moved: false,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    const container = containerRef.current;
    if (!drag || !container) return;

    const deltaX = event.clientX - drag.pointer.x;
    const deltaY = event.clientY - drag.pointer.y;
    if (!drag.moved && Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD_PX) return;
    drag.moved = true;
    setDragging(true);

    const rect = container.getBoundingClientRect();
    const baseLeft = rect.left - offsetRef.current.x;
    const baseTop = rect.top - offsetRef.current.y;
    const next = {
      x: clamp(
        drag.origin.x + deltaX,
        EDGE_MARGIN_PX - baseLeft,
        window.innerWidth - rect.width - EDGE_MARGIN_PX - baseLeft,
      ),
      y: clamp(
        drag.origin.y + deltaY,
        EDGE_MARGIN_PX - baseTop,
        window.innerHeight - rect.height - EDGE_MARGIN_PX - baseTop,
      ),
    };
    offsetRef.current = next;
    setOffset(next);
    setNearLeft(baseLeft + next.x + rect.width / 2 < window.innerWidth / 2);
    setNearTop(baseTop + next.y + rect.height / 2 < window.innerHeight / 2);
  }

  function onPointerUp() {
    draggedRef.current = dragRef.current?.moved ?? false;
    dragRef.current = null;
    setDragging(false);
  }

  function consumeDrag() {
    const wasDragged = draggedRef.current;
    draggedRef.current = false;
    return wasDragged;
  }

  return {
    offset,
    dragging,
    nearLeft,
    nearTop,
    consumeDrag,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  };
}
