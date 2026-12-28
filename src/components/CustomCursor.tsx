"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const FINE_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const getReducedMotion = () => window.matchMedia(REDUCED_QUERY).matches;
// Server & hidrasi awal menganggap animasi aktif supaya HTML statis cocok.
const getServerReducedMotion = () => false;

/** Panah kursor; ujung panah berada tepat di hotspot pointer. */
function ArrowIcon() {
  return (
    <svg
      className="cursor-arrow-svg"
      viewBox="-14 -18 46 48"
      aria-hidden="true"
      focusable="false"
    >
      {/* Garis klik: muncul sesaat di sekitar ujung panah saat pointer ditekan. */}
      <g className="cursor-burst">
        <line x1="-5.8" y1="-2.5" x2="-9.1" y2="-4" />
        <line x1="-0.9" y1="-8.6" x2="-2.1" y2="-12.5" />
        <line x1="7.5" y1="-7.5" x2="10" y2="-10.9" />
        <line x1="13.6" y1="-1.1" x2="18.4" y2="-1.4" />
      </g>
      <path
        className="cursor-arrow-body"
        d="M2 2 L2 24.5 L8.2 18.8 L12.4 27.3 L16 25.6 L12 16.9 L20.4 16.9 Z"
      />
    </svg>
  );
}

export default function CustomCursor() {
  const reduce = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const [enabled, setEnabled] = useState(false);
  // Awalnya tersembunyi sampai pointer pertama kali bergerak.
  const [hidden, setHidden] = useState(true);
  const [burst, setBurst] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const burstTimer = useRef<number | null>(null);

  // Aktif hanya di perangkat berpointer presisi dan tidak reduced motion.
  useEffect(() => {
    if (reduce) {
      setEnabled(false);
      return;
    }
    if (!window.matchMedia(FINE_QUERY).matches) return;
    setEnabled(true);
  }, [reduce]);

  useEffect(() => {
    if (!enabled) return;
    const cursor = cursorRef.current;
    if (!cursor) return;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    let raf = 0;
    let x = -100;
    let y = -100;

    const apply = () => {
      raf = 0;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const clearBurstTimer = () => {
      if (burstTimer.current !== null) {
        window.clearTimeout(burstTimer.current);
        burstTimer.current = null;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      x = e.clientX;
      y = e.clientY;
      const target = e.target instanceof Element ? e.target : null;
      const hide = Boolean(target?.closest("[data-cursor-hide]"));
      setHidden((prev) => (prev === hide ? prev : hide));
      if (!raf) raf = requestAnimationFrame(apply);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      clearBurstTimer();
      setBurst(true);
    };

    const releaseBurst = () => {
      clearBurstTimer();
      burstTimer.current = window.setTimeout(() => {
        burstTimer.current = null;
        setBurst(false);
      }, 180);
    };

    const onLeave = () => {
      clearBurstTimer();
      setBurst(false);
      setHidden(true);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", releaseBurst, { passive: true });
    window.addEventListener("pointercancel", releaseBurst, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", releaseBurst);
      window.removeEventListener("pointercancel", releaseBurst);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      clearBurstTimer();
      if (raf) cancelAnimationFrame(raf);
      root.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-burst={burst ? "true" : "false"}
      className={`cursor-arrow pointer-events-none fixed left-0 top-0 z-40 transition-opacity duration-150 ${
        hidden ? "opacity-0" : "opacity-100"
      }`}
    >
      <ArrowIcon />
    </div>
  );
}
