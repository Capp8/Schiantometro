import { useEffect, useRef, useState } from 'react';

const DURATION = 700;

/** Fa scorrere un numero verso il nuovo valore. */
export function useTween(target: number): number {
  const [value, setValue] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    const set = (v: number) => {
      current.current = v;
      setValue(v);
    };
    if (from === target) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return set(target);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(t) {
      const p = Math.min(1, Math.max(0, (t - start) / DURATION));
      set(p === 1 ? target : from + (target - from) * (1 - (1 - p) ** 3));
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return value;
}
