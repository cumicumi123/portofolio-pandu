import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import { site } from "@/data/site";
import { ArrowRight, CertificateIcon } from "./Icons";

export default function About() {
  return (
    <section id="tentang" aria-labelledby="tentang-title" className="section">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <div
            data-parallax="60"
            className="relative mx-auto w-full max-w-[420px] lg:mx-0 lg:max-w-none"
          >
            <div className="photo-frame relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-surface">
              <Image
                src="/profil/pandu-akmal-fauzan.jpeg"
                alt="Pandu Akmal Fauzan mengenakan toga wisuda dan memegang ijazah."
                fill
                sizes="(min-width: 1024px) 34vw, 92vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-7 lg:pt-2">
          <Reveal>
            <p className="eyebrow">Tentang</p>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 id="tentang-title" className="h2 mt-5 max-w-[16ch]">
                Saya Pandu Akmal Fauzan.
            </h2>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="mt-7 space-y-5">
              {site.about.map((p) => (
                <p key={p.slice(0, 28)} className="body-copy max-w-[58ch] text-paper/80">
                  {p}
                </p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.18}>
            <Link
              href="/sertifikat/"
              className="glass group mt-9 flex max-w-[58ch] items-center justify-between gap-5 rounded-[24px] p-5 transition-colors duration-300 hover:border-amber/40 md:gap-6 md:p-6"
            >
              <span className="flex min-w-0 items-center gap-4 md:gap-5">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-amber/40 bg-amber/10 text-amber md:h-14 md:w-14">
                  <CertificateIcon width={22} height={22} />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-medium uppercase tracking-[0.16em] text-amber">
                    Sertifikat
                  </span>
                  <span className="mt-1.5 block font-display text-xl font-semibold leading-tight tracking-[-0.02em] text-balance md:text-2xl">
                    Lihat sertifikat &amp; pelatihan saya
                  </span>
                </span>
              </span>
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong text-paper transition-colors duration-200 group-hover:border-amber group-hover:bg-amber group-hover:text-amber-ink"
              >
                <ArrowRight width={16} height={16} />
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
