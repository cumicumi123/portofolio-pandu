"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import gsap from "gsap";
import { useReducedMotion } from "motion/react";
import galleryRaw from "@/data/gallery.json";
import ProjectPhoto from "./ProjectPhoto";
import { ArrowLeft, ArrowRight } from "./Icons";

type GalleryItem = { label: string; image?: string; alt?: string };

const items = galleryRaw as GalleryItem[];
const TRACK_ID = "galeri-dokumentasi";
const AUTO_SPEED = 56; // px per detik
const MIN_COPIES = 3;
const MAX_COPIES = 5;

const navButton =
  "inline-flex h-12 w-12 items-center justify-center rounded-full border border-line-strong text-paper transition-colors duration-200 hover:border-amber hover:bg-amber hover:text-amber-ink disabled:pointer-events-none disabled:border-line disabled:text-muted disabled:opacity-45";

type Metrics = {
  period: number;
  clientWidth: number;
  step: number;
};

type DragState = {
  active: boolean;
  pointerId: number;
  lastX: number;
  lastT: number;
  velocity: number;
};

/**
 * Galeri dokumentasi: marquee horizontal tanpa awal dan akhir.
 *
 * - Strip berisi beberapa salinan kartu yang identik; posisi dilipat modulo
 *   satu periode sehingga lipatan selalu jatuh di kartu yang tampilannya sama
 *   persis (tidak ada lompatan / balik ke awal).
 * - Bergerak pelan sendiri terus-menerus (AUTO_SPEED), tidak berhenti saat
 *   kursor diarahkan ke atasnya.
 * - Strip sengaja tanpa padding horizontal dan track full-bleed: setiap titik
 *   lipatan (modulo satu periode) selalu menampilkan kartu yang sama persis
 *   di posisi yang sama, termasuk di tepi kiri/kanan layar — tidak pernah ada
 *   celah kosong atau kartu yang "menempel" di gutter saat siklus berulang.
 * - Tetap bisa digeser: seret mouse/sentuh (dengan momentum), tombol ← →,
 *   panah keyboard saat fokus, atau trackpad horizontal / Shift + roda mouse.
 * - Berhenti hanya saat sedang diseret, saat animasi tombol/momentum aktif,
 *   saat tidak terlihat/tab tidak aktif, atau saat reduced motion.
 */
export default function ProjectGallery() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  const reduce = useReducedMotion();
  const [copies, setCopies] = useState(MIN_COPIES);

  const posRef = useRef(0);
  const metricsRef = useRef<Metrics>({ period: 0, clientWidth: 0, step: 0 });
  const dragRef = useRef<DragState>({
    active: false,
    pointerId: -1,
    lastX: 0,
    lastT: 0,
    velocity: 0,
  });
  const tweeningRef = useRef(false);
  const idleUntilRef = useRef(0);
  const tweenProxy = useRef({ pos: 0 });

  const render = useCallback(() => {
    const strip = stripRef.current;
    const { period } = metricsRef.current;
    if (!strip || period <= 0) return;

    const offset = ((posRef.current % period) + period) % period;
    strip.style.transform = `translate3d(${-offset}px, 0, 0)`;
  }, []);

  const measure = useCallback(() => {
    const el = trackRef.current;
    const strip = stripRef.current;
    if (!el || !strip) return;

    const firstCard = strip.querySelector<HTMLElement>(".gallery-card");
    if (!firstCard) return;

    const gap = Number.parseFloat(getComputedStyle(strip).columnGap) || 0;
    const cardWidth = firstCard.getBoundingClientRect().width;
    const period = items.length * (cardWidth + gap);
    const clientWidth = el.clientWidth;

    // Satu layar penuh harus selalu tertutup pada offset mana pun di dalam
    // satu periode; minimal 3 salinan supaya ada cadangan di kiri dan kanan.
    const needed = Math.min(
      MAX_COPIES,
      Math.max(
        MIN_COPIES,
        Math.ceil((period + clientWidth + gap) / Math.max(1, period)),
      ),
    );

    metricsRef.current = {
      period,
      clientWidth,
      step: cardWidth + gap,
    };

    setCopies((prev) => (prev === needed ? prev : needed));
    render();
  }, [render]);

  const animateTo = useCallback(
    (target: number, duration: number, ease: string) => {
      const proxy = tweenProxy.current;
      gsap.killTweensOf(proxy);
      proxy.pos = posRef.current;

      if (reduce || duration <= 0) {
        posRef.current = target;
        tweeningRef.current = false;
        render();
        idleUntilRef.current = performance.now() + 800;
        return;
      }

      tweeningRef.current = true;
      gsap.to(proxy, {
        pos: target,
        duration,
        ease,
        onUpdate: () => {
          posRef.current = proxy.pos;
          render();
        },
        onComplete: () => {
          tweeningRef.current = false;
          idleUntilRef.current = performance.now() + 1000;
        },
        onInterrupt: () => {
          tweeningRef.current = false;
        },
      });
    },
    [reduce, render],
  );

  const stepBy = (dir: 1 | -1) => {
    const { step } = metricsRef.current;
    if (step <= 0) return;
    animateTo(posRef.current + dir * step, reduce ? 0 : 0.55, "power3.out");
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    }
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;

    if (tweeningRef.current) {
      gsap.killTweensOf(tweenProxy.current);
      tweeningRef.current = false;
    }

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastT: performance.now(),
      velocity: 0,
    };

    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // abaikan bila pointer sudah tidak aktif
    }
    el.classList.add("is-dragging");
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;

    const now = performance.now();
    const dt = now - d.lastT;
    const dx = e.clientX - d.lastX;

    if (dt > 0) {
      const v = dx / dt; // px per ms
      d.velocity = d.velocity * 0.55 + v * 0.45;
    }

    d.lastX = e.clientX;
    d.lastT = now;
    posRef.current -= dx;
    render();
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const el = trackRef.current;
    const d = dragRef.current;
    if (!el || !d.active || e.pointerId !== d.pointerId) return;

    d.active = false;
    el.classList.remove("is-dragging");
    if (el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }

    const now = performance.now();
    const v = cancelled || now - d.lastT > 90 ? 0 : d.velocity;

    if (!cancelled && !reduce && Math.abs(v) > 0.18) {
      const extra = Math.max(-520, Math.min(520, -v * 220));
      animateTo(posRef.current + extra, 0.6, "power3.out");
    } else {
      idleUntilRef.current = now + 800;
    }
  };

  // Ukur periode loop & jumlah salinan; ukur ulang saat ukuran berubah.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    measure();

    const raf = requestAnimationFrame(() => measure());
    let cancelled = false;
    document.fonts?.ready
      .then(() => {
        if (!cancelled) measure();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [measure]);

  // Trackpad horizontal / Shift + roda mouse menggeser galeri.
  // Roda vertikal biasa dibiarkan menggulir halaman seperti normal.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const shiftWheel = e.shiftKey && e.deltaX === 0 && e.deltaY !== 0;
      if (!horizontal && !shiftWheel) return;

      const dx = horizontal ? e.deltaX : e.deltaY;
      if (dx === 0) return;

      e.preventDefault();
      const unit =
        e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientWidth : 1;
      idleUntilRef.current = performance.now() + 1000;
      posRef.current += dx * unit;
      render();
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [render]);

  // Gerak otomatis: hanya berhenti saat diseret, saat tween tombol/momentum
  // aktif, saat tidak terlihat, atau tab tidak aktif. Hover tidak menghentikan.
  useEffect(() => {
    if (reduce) return;
    const el = trackRef.current;
    if (!el) return;

    let raf = 0;
    let last = 0;
    let inView = true;

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(50, last ? now - last : 16.7);
      last = now;

      const canAuto =
        inView &&
        !document.hidden &&
        !dragRef.current.active &&
        !tweeningRef.current &&
        now >= idleUntilRef.current;

      if (canAuto) {
        posRef.current += (AUTO_SPEED * dt) / 1000;
        render();
      }

      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      },
      { threshold: 0.01 },
    );
    io.observe(el);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (inView) start();
    };
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduce, render]);

  useEffect(
    () => () => {
      gsap.killTweensOf(tweenProxy.current);
    },
    [],
  );

  const sets = Array.from({ length: copies }, (_, i) => i);

  return (
    <section
      id="dokumentasi"
      aria-labelledby="dokumentasi-title"
      className="section border-t border-line"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-6">
          <div className="min-w-0">
            <p className="eyebrow">Dokumentasi</p>
            <h2 id="dokumentasi-title" className="h2 mt-5 max-w-[15ch]">
              Cuplikan dokumentasi proyek.
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              aria-label="Geser galeri ke kiri"
              aria-controls={TRACK_ID}
              onClick={() => stepBy(-1)}
              className={navButton}
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              aria-label="Geser galeri ke kanan"
              aria-controls={TRACK_ID}
              onClick={() => stepBy(1)}
              className={navButton}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>

      <div
        id={TRACK_ID}
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Galeri dokumentasi proyek, geser ke samping"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endDrag(e, false)}
        onPointerCancel={(e) => endDrag(e, true)}
        className="gallery-track mt-9 md:mt-11"
      >
        <div ref={stripRef} className="gallery-strip">
          {sets.map((copyIndex) =>
            items.map((item) => (
              <article
                key={`${copyIndex}-${item.label}`}
                className="gallery-card"
                aria-hidden={copyIndex > 0 ? true : undefined}
              >
                <ProjectPhoto
                  src={item.image}
                  alt={item.alt}
                  label={item.label}
                  fit="contain"
                  sizes="(min-width: 768px) 27vw, 78vw"
                  className="aspect-[4/3] w-full rounded-[18px]"
                />
              </article>
            )),
          )}
        </div>
      </div>
    </section>
  );
}
