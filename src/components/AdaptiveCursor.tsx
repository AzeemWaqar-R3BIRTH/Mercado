import { useEffect, useRef, useState } from 'react';
import { CURSOR_COLORS, pickCursorThemeFromStack, type CursorTheme } from '../utils/cursorTheme';

export function AdaptiveCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [theme, setTheme] = useState<CursorTheme>('light');
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fineMq.matches || reducedMq.matches) return;

    setEnabled(true);
    document.body.classList.add('has-custom-cursor');

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;
    let lastSampleTime = 0;

    const sampleThemeAt = (x: number, y: number) => {
      if (typeof document.elementsFromPoint !== 'function') return;
      const stack = document.elementsFromPoint(x, y);
      const candidates = stack
        .filter((el) => el !== ringRef.current && el !== dotRef.current)
        .slice(0, 8)
        .map((el) => {
          const explicit = (el as HTMLElement).dataset?.cursorTheme ?? null;
          const style = window.getComputedStyle(el);
          return {
            explicitTheme: explicit,
            backgroundColor: style.backgroundColor,
          };
        });
      setTheme(pickCursorThemeFromStack(candidates));
    };

    const handleMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }

      const now = performance.now();
      if (now - lastSampleTime > 55) {
        lastSampleTime = now;
        sampleThemeAt(targetX, targetY);
      }
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    const animateRing = () => {
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${pressed ? 0.78 : 1})`;
      }
      rafId = requestAnimationFrame(animateRing);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = requestAnimationFrame(animateRing);

    return () => {
      document.body.classList.remove('has-custom-cursor');
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [pressed]);

  if (!enabled) return null;

  const colors = CURSOR_COLORS[theme];

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[90] h-8 w-8 rounded-full border-[1.5px] transition-opacity duration-150"
        style={{
          borderColor: colors.ring,
          opacity: visible ? 1 : 0,
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[91] h-1.5 w-1.5 rounded-full transition-opacity duration-150"
        style={{
          backgroundColor: colors.dot,
          opacity: visible ? 1 : 0,
        }}
      />
    </>
  );
}
