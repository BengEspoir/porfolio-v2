"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./motion.module.css";

type Props = { children: ReactNode; className?: string };

/**
 * An initial group-level reveal. The semantic content is rendered visibly even
 * without JavaScript; the observer introduces a short one-shot entrance.
 * Layered hero and per-line reveals will have their own reviewed components.
 */
export function Reveal({ children, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        if (!reduced.matches) element.dataset.revealed = "true";
        observer.disconnect();
      }
    }, { threshold: 0.05 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={[styles.reveal, className].filter(Boolean).join(" ")}>{children}</div>;
}
