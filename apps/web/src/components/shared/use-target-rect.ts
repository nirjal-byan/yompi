import { useEffect, useState } from "react";

export interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function measure(target: string): TargetRect | null {
  const elements = document.querySelectorAll(`[data-tour="${target}"]`);

  for (const element of elements) {
    const { top, left, width, height } = element.getBoundingClientRect();
    if (width > 0 && height > 0) return { top, left, width, height };
  }

  return null;
}

export function useTargetRect(target: string | undefined): TargetRect | null {
  const [state, setState] = useState<{ target?: string; rect: TargetRect | null }>({ rect: null });

  useEffect(() => {
    if (!target) return;

    const update = () => setState({ target, rect: measure(target) });
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      update();
    });
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, [target]);

  return target && state.target === target ? state.rect : null;
}
