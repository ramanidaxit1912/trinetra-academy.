import { useEffect, useState } from 'react';

/**
 * Smooth ease-out numeric counter with tabular-nums stability.
 * Respects OS prefers-reduced-motion automatically.
 */
export default function AnimatedCounter({ value = 0, duration = 650, suffix = '', decimals = 0 }) {
  const numeric = Number(value);
  const isNum = Number.isFinite(numeric);
  const [display, setDisplay] = useState(isNum ? 0 : value);

  useEffect(() => {
    if (!isNum) {
      setDisplay(value);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || duration <= 0) {
      setDisplay(numeric);
      return;
    }

    let rafId = null;
    const start = performance.now();
    const from = 0;
    const delta = numeric - from;

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Natural exponential ease-out: 1 - (1 - t)^3
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + delta * eased;
      setDisplay(t < 1 ? next : numeric);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [numeric, isNum, duration, value]);

  if (!isNum) return <>{value}</>;

  const formatted = decimals > 0
    ? Number(display).toFixed(decimals)
    : Math.round(Number(display)).toLocaleString('en-IN');

  return <span className="tabular-nums">{formatted}{suffix}</span>;
}
