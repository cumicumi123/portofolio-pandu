"use client";

import NetworkCanvas from "./NetworkCanvas";

/**
 * Latar titik jaringan yang hanya mengisi section Hero.
 * Dipasang di dalam Hero (absolute), bukan fixed di seluruh halaman.
 */
export default function HeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="hero-backdrop pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div className="absolute -right-[14%] -top-[160px] h-[min(880px,135vw)] w-[min(880px,135vw)] rounded-full bg-[radial-gradient(closest-side,rgba(255,178,36,0.18),transparent)]" />
      <div className="absolute -left-[16%] bottom-[6%] h-[min(820px,130vw)] w-[min(820px,130vw)] rounded-full bg-[radial-gradient(closest-side,rgba(255,178,36,0.1),transparent)]" />
      <NetworkCanvas className="absolute inset-0" />
    </div>
  );
}
