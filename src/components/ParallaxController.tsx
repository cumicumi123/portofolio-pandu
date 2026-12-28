"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Parallax berbasis scroll untuk semua elemen ber-atribut `data-parallax`.
 *
 * Atribut:
 * - `data-parallax="<px>"`       total geser simetris (-px/2 → +px/2)
 * - `data-parallax-from="<px>"`  posisi awal (mengalahkan nilai simetris)
 * - `data-parallax-to="<px>"`    posisi akhir (mengalahkan nilai simetris)
 * - `data-parallax-axis="x"`     sumbu horizontal (default: vertikal)
 * - `data-parallax-start/end`    batas ScrollTrigger (default: "top bottom" / "bottom top")
 * - `data-parallax-trigger`      tanda pada elemen induk yang dipakai sebagai trigger
 *
 * Hanya mengubah transform (translate) dan otomatis mati saat reduced motion.
 */
export default function ParallaxController() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const elements = Array.from(
        document.querySelectorAll<HTMLElement>("[data-parallax]"),
      );

      for (const el of elements) {
        const total = Number.parseFloat(el.dataset.parallax ?? "");
        const fromRaw = el.dataset.parallaxFrom;
        const toRaw = el.dataset.parallaxTo;
        const from =
          fromRaw !== undefined && fromRaw !== ""
            ? Number.parseFloat(fromRaw)
            : -total / 2;
        const to =
          toRaw !== undefined && toRaw !== "" ? Number.parseFloat(toRaw) : total / 2;

        if (!Number.isFinite(from) || !Number.isFinite(to)) continue;
        if (from === 0 && to === 0) continue;

        const axis = el.dataset.parallaxAxis === "x" ? "x" : "y";
        const trigger =
          (el.closest("[data-parallax-trigger]") as HTMLElement | null) ?? el;
        const fromVars = axis === "x" ? { x: from } : { y: from };
        const toVars = axis === "x" ? { x: to } : { y: to };

        gsap.fromTo(el, fromVars, {
          ...toVars,
          ease: "none",
          scrollTrigger: {
            trigger,
            start: el.dataset.parallaxStart ?? "top bottom",
            end: el.dataset.parallaxEnd ?? "bottom top",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      }
    });

    const refresh = () => ScrollTrigger.refresh();
    let cancelled = false;

    window.addEventListener("parallax:refresh", refresh);
    window.addEventListener("load", refresh);

    const raf = requestAnimationFrame(refresh);
    document.fonts?.ready
      .then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("parallax:refresh", refresh);
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, []);

  return null;
}
