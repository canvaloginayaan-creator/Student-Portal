import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Global GPU-accelerated click feedback engine:
 * 1) Renders a crisp expanding monochrome pulse ring at every click/tap coordinate.
 * 2) When clicking any button, link, tab, or interactive card, renders a smooth
 *    radial light-wave ripple clipped to that element's exact rounded geometry
 *    without mutating React-owned DOM nodes.
 */
export function GlobalClickFeedback() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:9998;overflow:hidden;';
    document.body.appendChild(layer);

    const handlePointerDown = (e: PointerEvent) => {
      // Only primary button / touch
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      const x = e.clientX;
      const y = e.clientY;

      // 1. Cursor pulse ring + center spark
      const ring = document.createElement('span');
      ring.className = 'portal-click-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      layer.appendChild(ring);
      ring.addEventListener('animationend', () => ring.remove(), { once: true });

      const core = document.createElement('span');
      core.className = 'portal-click-core';
      core.style.left = `${x}px`;
      core.style.top = `${y}px`;
      layer.appendChild(core);
      core.addEventListener('animationend', () => core.remove(), { once: true });

      // 2. Clipped surface ripple inside clicked interactive element
      const el = (e.target as HTMLElement | null)?.closest?.(
        'button:not(:disabled), a[href], [role="button"], summary, label'
      ) as HTMLElement | null;

      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.width < 1200 && rect.height < 600) {
          const computed = window.getComputedStyle(el);
          const mask = document.createElement('div');
          mask.style.cssText = `
            position: fixed;
            left: ${rect.left}px;
            top: ${rect.top}px;
            width: ${rect.width}px;
            height: ${rect.height}px;
            border-radius: ${computed.borderRadius || '12px'};
            overflow: hidden;
            pointer-events: none;
          `;

          const size = Math.max(rect.width, rect.height) * 1.15;
          const wave = document.createElement('span');
          wave.className = 'portal-surface-ripple';
          wave.style.width = `${size}px`;
          wave.style.height = `${size}px`;
          wave.style.left = `${x - rect.left}px`;
          wave.style.top = `${y - rect.top}px`;

          mask.appendChild(wave);
          layer.appendChild(mask);
          wave.addEventListener('animationend', () => mask.remove(), { once: true });
        }
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      layer.remove();
    };
  }, []);

  return null;
}

/**
 * Wraps route outlets so every sidebar/shortcut/link navigation smoothly
 * animates incoming pages and cascades direct child sections.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  return (
    <div
      key={location.pathname}
      className="portal-page-shell animate-page-enter"
    >
      {children}
    </div>
  );
}
