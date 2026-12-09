import { useCallback, useEffect, useRef, useState } from 'react';

function findScrollParent(el: HTMLElement | null): HTMLElement | Window {
  let node: HTMLElement | null = el?.parentElement ?? null;
  while (node) {
    const style = window.getComputedStyle(node);
    const oy = style.overflowY;
    if ((oy === 'auto' || oy === 'scroll') && node.scrollHeight > node.clientHeight + 2) {
      return node;
    }
    node = node.parentElement;
  }
  return window;
}

/**
 * Tracks 0..1 scroll progress of a sticky/tall section inside either
 * SiteStudioModal's scroll container OR window (standalone mode).
 * mode = 'sticky': 0 when section top hits container top, 1 when section bottom hits container bottom.
 * mode = 'enter':  0 when section top enters container bottom, 1 when section center reaches container center.
 */
export function useScrollProgress(
  ref: React.RefObject<HTMLElement | null>,
  mode: 'sticky' | 'enter' = 'sticky',
  disabled = false
): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (disabled) {
      setProgress(0);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const scroller = findScrollParent(el);
    let raf = 0;

    const compute = () => {
      raf = 0;
      const target = ref.current;
      if (!target) return;

      const rect = target.getBoundingClientRect();
      let viewTop = 0;
      let viewHeight = window.innerHeight;

      if (scroller !== window) {
        const sr = (scroller as HTMLElement).getBoundingClientRect();
        viewTop = sr.top;
        viewHeight = sr.height;
      }

      const localTop = rect.top - viewTop;
      let raw = 0;

      if (mode === 'sticky') {
        const travel = Math.max(1, rect.height - viewHeight);
        raw = -localTop / travel;
      } else {
        const start = viewHeight * 0.95;
        const end = viewHeight * 0.25;
        raw = (start - localTop) / Math.max(1, start - end);
      }

      const clamped = Math.max(0, Math.min(1, raw));
      setProgress((prev) => (Math.abs(prev - clamped) > 0.004 ? clamped : prev));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };

    compute();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref, mode, disabled]);

  return progress;
}

/**
 * Scoped smooth-scroll helper for inner sites so clicking buttons inside
 * SiteStudioModal ALWAYS scrolls the active modal instance, never a duplicate
 * miniature preview card in the background DOM, and never corrupts `#/work/...` hashes.
 */
export function useScopedScroll() {
  const rootRef = useRef<HTMLDivElement>(null);

  const scrollToSection = useCallback((section: string) => {
    const root = rootRef.current;
    if (!root) return;
    const target = root.querySelector<HTMLElement>(`[data-sec="${section}"]`);
    if (!target) return;

    const scroller = findScrollParent(target);
    if (scroller === window) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      const container = scroller as HTMLElement;
      const cRect = container.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const offset = tRect.top - cRect.top + container.scrollTop - 12;
      container.scrollTo({ top: Math.max(0, offset), behavior: 'smooth' });
    }
  }, []);

  return { rootRef, scrollToSection };
}
