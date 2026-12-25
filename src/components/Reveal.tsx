import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  as?: keyof JSX.IntrinsicElements;
  [key: string]: unknown;
}

/**
 * Fades/slides content into view when it enters the viewport.
 * Respects reduced-motion (shows content immediately).
 * The staggered delay applies only to the entrance — it is cleared afterwards,
 * so interactive hover transitions stay responsive.
 */
export default function Reveal({ children, delay = 0, className, style, as = 'div', ...rest }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [armDelay, setArmDelay] = useState(delay);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      setArmDelay(0);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => setArmDelay(0), delay + 950);
    return () => window.clearTimeout(t);
  }, [visible, delay]);

  const Tag = as as 'div';

  return (
    <Tag
      ref={ref as never}
      className={`reveal ${visible ? 'is-visible' : ''} ${className ?? ''}`}
      style={{ transitionDelay: armDelay ? `${armDelay}ms` : undefined, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
