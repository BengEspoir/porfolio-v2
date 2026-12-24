"use client";

import { useEffect, useRef } from "react";
import styles from "./motion.module.css";

type Props = { value: number; suffix?: string; duration?: number };

/** One-shot visual number animation; assistive technology always reads the final value. */
export function CountUp({ value, suffix = "", duration = 1000 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !Number.isSafeInteger(value) || value < 1 || !("IntersectionObserver" in window)) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const final = String(value);
    if (media.matches) return;
    let frame = 0;
    let cancelled = false;
    const settle = () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      el.textContent = final;
    };
    const onPreference = () => { if (media.matches) settle(); };
    media.addEventListener("change", onPreference);
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      if (cancelled || media.matches) return;
      const start = performance.now();
      const step = (now: number) => {
        if (cancelled) return;
        const progress = Math.min(1, (now - start) / Math.max(1, duration));
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(1 + Math.floor((value - 1) * eased));
        if (progress < 1) frame = requestAnimationFrame(step);
        else el.textContent = final;
      };
      el.textContent = "1";
      frame = requestAnimationFrame(step);
    }, { threshold: 0.25 });
    observer.observe(el);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", onPreference);
      settle();
    };
  }, [value, duration]);

  return (
    <span className={styles.metric}>
      <span className="be-sr-only">{value}{suffix}</span>
      <span aria-hidden="true" className={styles.metricVisual}>
        <span className={styles.metricSizer}>{value}</span>
        <span ref={ref} className={styles.metricNumber}>{value}</span>
      </span>
      <span aria-hidden="true">{suffix}</span>
    </span>
  );
}
