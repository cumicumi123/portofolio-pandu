"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import NetworkCanvas from "./NetworkCanvas";

/**
 * Kecepatan latar relatif terhadap scroll: 0.2 berarti latar naik 20% dari
 * jarak gulir. Tidak dibatasi per layar — berlaku untuk seluruh panjang
 * halaman, jadi latar terus naik perlahan sampai dasar halaman.
 */
const DEPTH = 0.2;
/** Easing per frame: latar sedikit tertinggal dari scroll lalu menyusul. */
const EASE = 0.16;

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const getReducedMotion = () => window.matchMedia(REDUCED_QUERY).matches;
// Server & hidrasi awal menganggap animasi aktif supaya HTML statis cocok.
const getServerReducedMotion = () => false;

/**
 * Latar titik jaringan yang tetap (fixed) di belakang semua halaman.
 *
 * Konsep kedalaman: dunia latar lebih tinggi dari layar. Saat halaman digulir
 * sejauh S, kamera latar maju DEPTH x S (dengan sedikit jeda), sementara
 * lapisan glow ikut bergeser. Dunia latar bertambah tinggi mengikuti panjang
 * halaman, sehingga gerakan latar berlanjut di seluruh halaman — bukan
 * berhenti setelah satu-dua layar.
 */
export default function SiteBackdrop() {
  const glowRef = useRef<HTMLDivElement>(null);
  /** Posisi kamera latar dalam px dunia (0 = paling atas). */
  const cameraRef = useRef(0);
  /** Tinggi tambahan dunia latar = DEPTH x jarak scroll maksimum halaman. */
  const spanRef = useRef(0);
  const reduce = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const pathname = usePathname();

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;

    // Reduced motion: latar diam di tempat.
    if (reduce) {
      cameraRef.current = 0;
      spanRef.current = 0;
      glow.style.transform = "";
      glow.style.height = "100%";
      return;
    }

    let raf = 0;
    let snapRaf = 0;
    let current = 0;

    const targetFor = () => window.scrollY * DEPTH;

    const measure = () => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const span = Math.round(maxScroll * DEPTH);
      spanRef.current = span;
      glow.style.height = `${window.innerHeight + span}px`;
      return span;
    };

    const apply = () => {
      cameraRef.current = current;
      glow.style.transform = `translate3d(0, ${(-current).toFixed(2)}px, 0)`;
    };

    const tick = () => {
      raf = 0;
      measure();
      const target = targetFor();
      const diff = target - current;
      if (Math.abs(diff) < 0.05) {
        current = target;
        apply();
        return;
      }
      current += diff * EASE;
      apply();
      raf = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    // Posisi awal langsung pas (mis. halaman dibuka dalam keadaan sudah di-scroll).
    const snap = () => {
      measure();
      current = targetFor();
      apply();
    };
    snap();
    // Ulangi setelah frame pertama: router bisa mereset scroll setelah efek jalan.
    snapRaf = requestAnimationFrame(() => {
      snapRaf = 0;
      snap();
    });

    // Tinggi halaman bisa berubah tanpa scroll (accordion proyek, filter, resize).
    const ro = new ResizeObserver(() => {
      measure();
      schedule();
    });
    ro.observe(document.body);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
      if (snapRaf) cancelAnimationFrame(snapRaf);
      glow.style.transform = "";
      glow.style.height = "";
    };
  }, [reduce, pathname]);

  return (
    <div
      aria-hidden="true"
      className="site-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        ref={glowRef}
        className="site-backdrop-layer absolute left-0 top-0 h-full w-full will-change-transform"
      >
        <div className="absolute -right-[14%] -top-[160px] h-[min(880px,135vw)] w-[min(880px,135vw)] rounded-full bg-[radial-gradient(closest-side,rgba(255,178,36,0.18),transparent)]" />
        <div className="absolute -bottom-[200px] -left-[16%] h-[min(820px,130vw)] w-[min(820px,130vw)] rounded-full bg-[radial-gradient(closest-side,rgba(255,178,36,0.1),transparent)]" />
      </div>
      <NetworkCanvas
        className="absolute inset-0"
        cameraRef={cameraRef}
        spanRef={spanRef}
      />
    </div>
  );
}
