"use client";

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

type Node = {
  x: number;
  /** Posisi vertikal dalam koordinat dunia latar (bukan layar). */
  y: number;
  vx: number;
  vy: number;
  r: number;
  base: number;
};

type NetworkCanvasProps = {
  className?: string;
  /**
   * Posisi kamera vertikal (px dunia) yang dibagikan dari SiteBackdrop.
   * Dunia latar setinggi layar + span; kamera 0 = puncak dunia.
   */
  cameraRef?: RefObject<number>;
  /** Tinggi tambahan dunia latar di bawah layar (px). */
  spanRef?: RefObject<number>;
};

const PAPER = "244, 241, 232";
const AMBER = "255, 178, 36";
const LINK = 146;
const POINTER = 190;
/** Batas atas jumlah titik agar tetap ringan di halaman yang sangat panjang. */
const MAX_NODES = 340;

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const getReducedMotion = () => window.matchMedia(REDUCED_QUERY).matches;
// Server & hidrasi awal menganggap animasi aktif supaya HTML statis cocok.
const getServerReducedMotion = () => false;

export default function NetworkCanvas({
  className = "",
  cameraRef,
  spanRef,
}: NetworkCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const localCamera = useRef(0);
  const localSpan = useRef(0);
  const reduce = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const camera = cameraRef ?? localCamera;
    const span = spanRef ?? localSpan;

    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let raf = 0;
    let last = 0;
    let inView = true;
    let visible = !document.hidden;

    const pointer = { x: -9999, y: -9999, active: false };

    /** Tinggi dunia latar = layar + tambahan span dari panjang halaman. */
    const worldH = () => height + Math.max(0, span.current ?? 0);
    /** Kamera di-clamp ke [0, span] supaya dunia selalu menutup layar. */
    const cameraY = () =>
      Math.min(Math.max(camera.current ?? 0, 0), Math.max(0, span.current ?? 0));

    /** Jumlah titik di layar sebelum dunia diperpanjang (sama seperti dulu). */
    const baseCount = () =>
      Math.min(110, Math.max(34, Math.round((width * height) / 19000)));

    /** Jumlah titik untuk seluruh dunia; kepadatan di layar tetap sama. */
    const targetCount = () => {
      const wh = worldH();
      return Math.min(
        MAX_NODES,
        Math.max(baseCount(), Math.round((baseCount() * wh) / Math.max(1, height))),
      );
    };

    const makeNode = (wh: number): Node => ({
      x: Math.random() * width,
      y: Math.random() * wh,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: 1.4 + Math.random() * 1.6,
      base: 0.5 + Math.random() * 0.35,
    });

    const seed = () => {
      const wh = worldH();
      nodes = Array.from({ length: targetCount() }, () => makeNode(wh));
    };

    /** Sesuaikan jumlah titik saat dunia memanjang/memendek (accordion, filter). */
    const syncCount = () => {
      const want = targetCount();
      if (nodes.length === want) return;
      const wh = worldH();
      if (nodes.length < want) {
        while (nodes.length < want) nodes.push(makeNode(wh));
      } else {
        nodes.length = want;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const cam = cameraY();

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ay = a.y - cam;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const by = b.y - cam;
          // Kedua ujung di luar layar pada sisi yang sama: garis tak terlihat.
          if ((ay < -2 && by < -2) || (ay > height + 2 && by > height + 2)) {
            continue;
          }
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK * LINK) continue;
          const d = Math.sqrt(d2);
          const t = 1 - d / LINK;
          const near =
            pointer.active &&
            (Math.hypot(a.x - pointer.x, ay - pointer.y) < POINTER ||
              Math.hypot(b.x - pointer.x, by - pointer.y) < POINTER);
          ctx.strokeStyle = near
            ? `rgba(${AMBER}, ${0.55 * t})`
            : `rgba(${PAPER}, ${0.3 * t})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(a.x, ay);
          ctx.lineTo(b.x, by);
          ctx.stroke();
        }
      }

      if (pointer.active) {
        for (const n of nodes) {
          const ny = n.y - cam;
          if (ny < -POINTER || ny > height + POINTER) continue;
          const d = Math.hypot(n.x - pointer.x, ny - pointer.y);
          if (d < POINTER) {
            const t = 1 - d / POINTER;
            ctx.strokeStyle = `rgba(${AMBER}, ${0.72 * t})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(n.x, ny);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        const ny = n.y - cam;
        if (ny < -20 || ny > height + 20) continue;
        const d = pointer.active
          ? Math.hypot(n.x - pointer.x, ny - pointer.y)
          : Infinity;
        const t = d < POINTER ? 1 - d / POINTER : 0;
        ctx.beginPath();
        ctx.arc(n.x, ny, n.r + t * 1.4, 0, Math.PI * 2);
        ctx.fillStyle =
          t > 0
            ? `rgba(${AMBER}, ${Math.min(1, 0.6 + t * 0.45)})`
            : `rgba(${PAPER}, ${n.base})`;
        ctx.fill();
      }
    };

    const step = (now: number) => {
      const dt = Math.min(34, now - last || 16.67);
      last = now;
      const k = dt / 16.67;
      syncCount();
      const wh = worldH();
      for (const n of nodes) {
        n.x += n.vx * k;
        n.y += n.vy * k;
        if (n.x < -12) n.x = width + 12;
        else if (n.x > width + 12) n.x = -12;
        if (n.y < -12) n.y = wh + 12;
        else if (n.y > wh + 12) n.y = -12;
      }
      draw();
      raf = requestAnimationFrame(step);
    };

    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const start = () => {
      if (reduce || raf || !inView || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      draw();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= -40 &&
        pointer.y >= -40 &&
        pointer.x <= width + 40 &&
        pointer.y <= height + 40;
      if (reduce) draw();
    };

    const onLeave = () => {
      pointer.active = false;
      if (reduce) draw();
    };

    const onVisibility = () => {
      visible = !document.hidden;
      if (visible) start();
      else stop();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    if (reduce) {
      return () => ro.disconnect();
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduce, cameraRef, spanRef]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
