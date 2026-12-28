"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { site } from "@/data/site";
import {
  focusSection,
  isSectionId,
  scrollToSection,
} from "@/lib/scroll";
import {
  BriefcaseIcon,
  CloseIcon,
  DownloadIcon,
  FolderIcon,
  HomeIcon,
  LayersIcon,
  MailIcon,
  UserIcon,
} from "./Icons";

const links = [
  { id: "tentang", label: "Tentang" },
  { id: "keahlian", label: "Keahlian" },
  { id: "proyek", label: "Proyek" },
  { id: "pengalaman", label: "Pendidikan" },
  { id: "kontak", label: "Kontak" },
];

const certificatesHref = "/sertifikat/";

const bottomLinks = [
  { id: "beranda", label: "Beranda", icon: HomeIcon },
  { id: "tentang", label: "Tentang", icon: UserIcon },
  { id: "keahlian", label: "Keahlian", icon: LayersIcon },
  { id: "proyek", label: "Proyek", icon: FolderIcon },
  { id: "pengalaman", label: "Pendidikan", icon: BriefcaseIcon },
  { id: "kontak", label: "Kontak", icon: MailIcon },
];

/** Ambang scroll (px) sebelum bilah penuh berubah menjadi dynamic island. */
const ISLAND_AT = 48;

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isCertificates =
    pathname === "/sertifikat" || pathname === "/sertifikat/";
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [islandOpen, setIslandOpen] = useState(false);
  const [active, setActive] = useState<string>("");

  const islandToggleRef = useRef<HTMLButtonElement>(null);
  const lastPointerRef = useRef<"mouse" | "touch" | "keyboard">("mouse");
  const suppressFocusOpenRef = useRef(false);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > ISLAND_AT);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Kembali ke atas berarti bilah penuh tampil lagi; island selalu mulai ringkas.
  useEffect(() => {
    if (!scrolled) setIslandOpen(false);
  }, [scrolled]);

  // Sorot bagian yang sedang dibaca (dipakai tautan desktop dan ikon navigasi bawah).
  useEffect(() => {
    if (!isHome) {
      setActive("");
      return;
    }

    const ids = ["beranda", ...links.map((l) => l.id)];
    let raf = 0;

    const compute = () => {
      raf = 0;
      const marker = window.innerHeight * 0.45;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= marker) current = id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atBottom) current = ids[ids.length - 1];
      setActive(current);
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [isHome]);

  // Klik tautan anchor ke salah satu bagian di halaman utama (navbar, CTA hero,
  // footer) digulir mulus sampai judul bagian pas di bawah navbar. Ditangani di
  // level dokumen supaya semua tautan "#bagian" / "/#bagian" konsisten.
  useEffect(() => {
    if (!isHome) return;

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href") ?? "";
      let raw: string | null = null;
      if (href.startsWith("#")) raw = href.slice(1);
      else if (href.startsWith("/#")) raw = href.slice(2);
      if (!raw) return;

      let id: string;
      try {
        id = decodeURIComponent(raw);
      } catch {
        id = raw;
      }
      if (!isSectionId(id)) return;

      event.preventDefault();
      scrollToSection(id, reduce ? "instant" : "smooth");
      focusSection(id);
      if (window.location.hash !== `#${id}`) {
        window.history.pushState(null, "", `#${id}`);
      }
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [isHome, reduce]);

  // Navigasi lintas halaman (mis. dari detail proyek ke /#proyek) bisa kehilangan
  // posisi hash saat hidrasi; lompat ulang setelah halaman siap, tepat ke judul bagian.
  useEffect(() => {
    if (!isHome) return;
    const raw = window.location.hash.slice(1);
    if (!raw) return;

    let id: string;
    try {
      id = decodeURIComponent(raw);
    } catch {
      id = raw;
    }
    if (!isSectionId(id)) return;

    // Matikan smooth scroll sementara supaya lompatan awal (termasuk dari hash
    // bawaan browser sebelum hidrasi) langsung mendarat, tanpa berkelahi posisi.
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    let cancelled = false;
    const jump = () => {
      if (cancelled) return;
      scrollToSection(id, "instant");
    };

    const raf = window.requestAnimationFrame(() => {
      if (!cancelled) window.requestAnimationFrame(jump);
    });
    const timers = [window.setTimeout(jump, 240)];
    const onLoad = () => jump();
    if (document.readyState !== "complete") {
      window.addEventListener("load", onLoad, { once: true });
    }
    document.fonts?.ready.then(jump).catch(() => {});
    const restore = window.setTimeout(() => {
      if (!cancelled) root.style.scrollBehavior = prev;
    }, 900);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(restore);
      window.removeEventListener("load", onLoad);
      root.style.scrollBehavior = prev;
    };
  }, [isHome]);

  const hrefFor = (id: string) => {
    if (id === "beranda") return isHome ? "#beranda" : "/";
    return isHome ? `#${id}` : `/#${id}`;
  };
  const collapseIsland = () => setIslandOpen(false);

  const onIslandPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    lastPointerRef.current = e.pointerType === "mouse" ? "mouse" : "touch";
  };

  const onIslandPointerEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    lastPointerRef.current = "mouse";
    setIslandOpen(true);
  };

  const onIslandPointerLeave = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") setIslandOpen(false);
  };

  const onIslandFocus = () => {
    if (suppressFocusOpenRef.current) {
      suppressFocusOpenRef.current = false;
      return;
    }
    // Di perangkat sentuh, fokus muncul karena tap — buka-tutup lewat tombol saja.
    if (lastPointerRef.current !== "touch") setIslandOpen(true);
  };

  const onIslandBlur = (e: ReactFocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIslandOpen(false);
    }
  };

  const onIslandKeyDownCapture = () => {
    lastPointerRef.current = "keyboard";
  };

  const onIslandKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && islandOpen) {
      e.stopPropagation();
      suppressFocusOpenRef.current = true;
      setIslandOpen(false);
      islandToggleRef.current?.focus();
    }
  };

  return (
    <>
      {/* ---------- Bilah penuh (di atas halaman) ---------- */}
      <header
        data-cursor-hide
        inert={scrolled}
        className={`fixed inset-x-0 top-0 z-50 border-b border-transparent bg-transparent transition-[transform,opacity] duration-300 ${
          !scrolled
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-full opacity-0"
        }`}
      >
        <div className="wrap flex h-16 items-center justify-between gap-4 md:h-[72px]">
          <Link
            href="/"
            aria-label="Pandu Akmal Fauzan — beranda"
            className="font-display text-[1.4rem] font-semibold leading-none tracking-[-0.03em]"
          >
            {site.wordmark}
            <span className="text-amber">.</span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-8 lg:flex">
            {links.map((l) => (
              <a
                key={l.id}
                href={hrefFor(l.id)}
                className="nav-link"
                data-active={isHome && active === l.id}
                aria-current={isHome && active === l.id ? "location" : undefined}
              >
                {l.label}
              </a>
            ))}
            <Link
              href={certificatesHref}
              className="nav-link"
              data-active={isCertificates}
              aria-current={isCertificates ? "page" : undefined}
            >
              Sertifikat
            </Link>
          </nav>

          <a
            href={site.cv.href}
            download={site.cv.filename}
            className="btn btn-primary btn-sm inline-flex"
          >
            Unduh CV
            <DownloadIcon width={16} height={16} />
          </a>
        </div>
        <motion.span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-amber"
          style={{ scaleX: reduce ? scrollYProgress : progress }}
        />
      </header>

      {/* ---------- Dynamic island (desktop, muncul saat halaman digulir) ---------- */}
      <div
        data-cursor-hide
        className="pointer-events-none fixed inset-x-0 top-0 z-50 hidden justify-center px-2 pt-3 sm:px-3 sm:pt-4 lg:flex"
      >
        <div
          inert={!scrolled}
          data-open={islandOpen && scrolled ? "true" : "false"}
          onPointerDown={onIslandPointerDown}
          onPointerEnter={onIslandPointerEnter}
          onPointerLeave={onIslandPointerLeave}
          onFocus={onIslandFocus}
          onBlur={onIslandBlur}
          onKeyDownCapture={onIslandKeyDownCapture}
          onKeyDown={onIslandKeyDown}
          className={`-m-2 p-2 transition-[transform,opacity] duration-300 ease-out sm:-m-3 sm:p-3 ${
            scrolled
              ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
              : "pointer-events-none -translate-y-4 scale-90 opacity-0"
          }`}
        >
          <div className="glass-clear relative flex items-center overflow-hidden rounded-full p-1">
            <Link
              href="/"
              aria-label="Pandu Akmal Fauzan — beranda"
              aria-hidden={islandOpen || undefined}
              tabIndex={islandOpen ? -1 : undefined}
              data-hidden={islandOpen ? "true" : "false"}
              onClick={collapseIsland}
              className="island-wordmark rounded-full font-display text-[1.25rem] font-semibold leading-none tracking-[-0.03em]"
            >
              {site.name}
              <span className="text-amber">.</span>
            </Link>

            <div
              id="nav-island-menu"
              data-open={islandOpen ? "true" : "false"}
              inert={!islandOpen}
              className="island-reveal hidden lg:grid"
            >
              <div className="min-h-0 min-w-0 overflow-hidden">
                <div className="island-menu flex items-center whitespace-nowrap py-0.5 pl-3 pr-1">
                  <nav
                    aria-label="Navigasi utama"
                    className="flex shrink-0 items-center gap-1 px-2"
                  >
                    {links.map((l) => (
                      <a
                        key={l.id}
                        href={hrefFor(l.id)}
                        onClick={collapseIsland}
                        className="island-link"
                        data-active={isHome && active === l.id}
                        aria-current={isHome && active === l.id ? "location" : undefined}
                      >
                        {l.label}
                      </a>
                    ))}
                    <Link
                      href={certificatesHref}
                      onClick={collapseIsland}
                      className="island-link"
                      data-active={isCertificates}
                      aria-current={isCertificates ? "page" : undefined}
                    >
                      Sertifikat
                    </Link>
                  </nav>
                  <span aria-hidden="true" className="mx-1.5 h-5 w-px bg-line-strong" />
                  <a
                    href={site.cv.href}
                    download={site.cv.filename}
                    className="btn btn-primary island-cv"
                  >
                    Unduh CV
                    <DownloadIcon width={15} height={15} />
                  </a>
                </div>
              </div>
            </div>

            <button
              ref={islandToggleRef}
              type="button"
              onClick={() => setIslandOpen((v) => !v)}
              aria-expanded={islandOpen}
              aria-controls="nav-island-menu"
              aria-label={islandOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-paper transition-colors duration-200 hover:bg-paper/10"
            >
              {islandOpen ? (
                <CloseIcon width={16} height={16} />
              ) : (
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber" />
                </span>
              )}
            </button>

            <motion.span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-amber transition-opacity duration-300 ${
                islandOpen ? "opacity-100" : "opacity-0"
              }`}
              style={{ scaleX: reduce ? scrollYProgress : progress }}
            />
          </div>
        </div>
      </div>

      {/* ---------- Navigasi bawah (ponsel & tablet): pill kaca mengambang ---------- */}
      <div
        data-cursor-hide
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] lg:hidden"
      >
        <nav
          aria-label="Navigasi bawah"
          className="bottom-nav pointer-events-auto w-full max-w-[440px] rounded-[32px] p-1.5"
        >
          <ul className="flex h-[60px] items-stretch justify-between gap-0.5">
            {bottomLinks.map((item) => {
              const Icon = item.icon;
              const isActive = isHome && active === item.id;
              return (
                <li key={item.id} className="min-w-0 flex-1">
                  <a
                    href={hrefFor(item.id)}
                    className="bottom-nav-link relative flex h-full items-center justify-center rounded-full"
                    data-active={isActive}
                    aria-current={isActive ? "location" : undefined}
                  >
                    <span className="bottom-nav-icon">
                      <Icon width={23} height={23} />
                    </span>
                    <span className="sr-only">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
}
