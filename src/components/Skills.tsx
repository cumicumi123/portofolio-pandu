import Reveal from "./Reveal";
import { site } from "@/data/site";

export default function Skills() {
  return (
    <section
      id="keahlian"
      aria-labelledby="keahlian-title"
      className="section border-t border-line"
    >
      <div className="wrap">
        <div data-parallax="36">
          <Reveal>
            <p className="eyebrow">Keahlian</p>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 id="keahlian-title" className="h2 mt-5">
              Empat bidang yang saya tekuni.
            </h2>
          </Reveal>
        </div>

        {/* Parallax dipasang pada seluruh grid, bukan per kartu, supaya baris
            dan jarak antar kartu tetap simetris di semua posisi scroll. */}
        <ul
          data-parallax="24"
          className="mt-10 grid gap-4 md:mt-12 md:grid-cols-2 md:gap-5"
        >
          {site.skills.map((s, i) => (
            <li key={s.title}>
              <Reveal delay={0.05 * i} className="h-full">
                <article className="skill-card glass group relative flex h-full flex-col overflow-hidden rounded-3xl p-7 transition-colors duration-300 hover:border-amber/40 md:p-8">
                  <div className="relative flex items-start justify-between gap-4">
                    <span className="font-display text-sm font-semibold text-amber">
                      0{i + 1}
                    </span>
                    <span className="text-xs uppercase tracking-[0.16em] text-muted">
                      {s.en}
                    </span>
                  </div>
                  <h3 className="h3 relative mt-8">{s.title}</h3>
                  <p className="body-copy relative mt-3 max-w-[40ch] text-paper/75">
                    {s.summary}
                  </p>
                  <ul className="relative mt-6 flex flex-wrap gap-2">
                    {s.items.map((item) => (
                      <li key={item} className="chip">
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
