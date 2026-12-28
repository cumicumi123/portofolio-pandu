import type { CSSProperties } from "react";
import { ArrowRight, DownloadIcon } from "./Icons";
import HeroBackdrop from "./HeroBackdrop";
import { site } from "@/data/site";

const rise = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Hero() {
  return (
    <section
      id="beranda"
      aria-labelledby="hero-title"
      data-parallax-trigger="hero"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-24 md:pt-28"
    >
      <HeroBackdrop />

      <div
        data-parallax="72"
        data-parallax-from="0"
        data-parallax-to="-72"
        data-parallax-start="top top"
        data-parallax-end="bottom top"
        className="wrap relative z-10 flex flex-1 flex-col justify-center pb-12 md:pb-16"
      >
        <p className="hero-rise eyebrow" style={rise(0)}>
          {site.role}
        </p>

        <h1
          id="hero-title"
          className="display mt-6 text-[clamp(3rem,9.4vw,8.5rem)] leading-[0.9]"
        >
          <span className="hero-rise block" style={rise(1)}>
            Pandu
          </span>
          <span className="hero-rise block" style={rise(2)}>
            Akmal Fauzan<span className="text-amber">.</span>
          </span>
        </h1>

        <div className="mt-8 grid gap-7 md:mt-11 md:grid-cols-12 md:items-end md:gap-10">
          <p
            className="hero-rise lead max-w-[56ch] text-paper/85 md:col-span-7"
            style={rise(3)}
          >
            {site.heroLead}
          </p>
          <div
            className="hero-rise flex flex-wrap gap-3 md:col-span-5 md:justify-end"
            style={rise(4)}
          >
            <a href="#proyek" className="btn btn-primary">
              Lihat Proyek
              <ArrowRight />
            </a>
            <a
              href={site.cv.href}
              download={site.cv.filename}
              className="btn btn-ghost"
            >
              <DownloadIcon />
              Unduh CV
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
