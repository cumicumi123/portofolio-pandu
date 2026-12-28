"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/data/site";
import Reveal from "./Reveal";

export default function Experience() {
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const list = listRef.current;
    const fill = fillRef.current;
    if (!list || !fill) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tween = gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: list,
            start: "top 72%",
            end: "bottom 72%",
            scrub: 0.4,
          },
        },
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="pengalaman"
      aria-labelledby="pengalaman-title"
      className="section border-t border-line"
    >
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <p className="eyebrow">Pendidikan</p>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 id="pengalaman-title" className="h2 mt-5">
                Riwayat pendidikan.
              </h2>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="body-copy mt-6 max-w-[34ch] text-muted">
                Pendidikan formal dan fokus pembelajaran.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="relative">
            <span aria-hidden="true" className="timeline-rail">
              <span ref={fillRef} className="timeline-fill" />
            </span>
            <ol ref={listRef} className="space-y-11 md:space-y-14">
              {site.experience.map((item, i) => (
                <li key={item.title} className="relative pl-10 md:pl-12">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 flex h-[15px] w-[15px] items-center justify-center rounded-full border border-amber bg-bg"
                  >
                    <span className="h-[5px] w-[5px] rounded-full bg-amber" />
                  </span>
                  <Reveal delay={0.04 * i}>
                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-amber">
                      {item.kind}
                    </p>
                    <h3 className="h3 mt-2.5">{item.title}</h3>
                    <p className="body-copy mt-2.5 max-w-[54ch] text-paper/75">
                      {item.detail}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
