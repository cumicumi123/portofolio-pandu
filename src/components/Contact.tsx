import Reveal from "./Reveal";
import { ArrowRight, ArrowUpRight, DownloadIcon } from "./Icons";
import { site } from "@/data/site";

type ContactRow = { label: string; href: string; handle: string };

const contactLinks: ContactRow[] = site.contact.links.map((l) => ({ ...l }));

export default function Contact() {
  return (
    <section
      id="kontak"
      aria-labelledby="kontak-title"
      className="section overflow-hidden border-t border-line"
    >
      <div className="wrap relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow">Kontak</p>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 id="kontak-title" className="h2 mt-5 max-w-[14ch]">
                Punya proyek atau peluang magang? Mari bicara.
              </h2>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="lead mt-6 max-w-[46ch] text-paper/80">
                {site.contact.lead}
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={site.cv.href}
                  download={site.cv.filename}
                  className="btn btn-primary"
                >
                  <DownloadIcon />
                  Unduh CV
                </a>
                <a href="#beranda" className="btn btn-ghost">
                  Kembali ke atas
                  <ArrowRight className="-rotate-90" />
                </a>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <ul className="space-y-3">
              {contactLinks.map((link, i) => {
                const external = link.href.startsWith("http");
                return (
                  <li key={link.label}>
                    <Reveal delay={0.05 * i}>
                      {link.href ? (
                        <a
                          href={link.href}
                          target={external ? "_blank" : undefined}
                          rel={external ? "noopener noreferrer" : undefined}
                          className="contact-row glass-soft group flex items-center justify-between gap-4 rounded-2xl border border-white/20 px-4 py-4 md:px-5"
                        >
                          <span className="min-w-0">
                            <span className="block text-sm text-muted">
                              {link.label}
                            </span>
                            <span className="mt-1 block truncate font-display text-xl font-semibold tracking-[-0.02em] transition-transform duration-200 group-hover:translate-x-1 md:text-2xl">
                              {link.handle || link.label}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong transition-colors duration-200 group-hover:border-amber group-hover:bg-amber group-hover:text-amber-ink"
                          >
                            {external ? <ArrowUpRight /> : <ArrowRight />}
                          </span>
                        </a>
                      ) : (
                        <div className="glass-soft flex items-center justify-between gap-4 rounded-2xl border border-white/20 px-4 py-4 md:px-5">
                          <span>
                            <span className="block text-sm text-muted">
                              {link.label}
                            </span>
                            <span className="mt-1 block font-display text-xl font-semibold tracking-[-0.02em] text-paper/55 md:text-2xl">
                              Belum diisi
                            </span>
                          </span>
                        </div>
                      )}
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
