import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { certificates, type Certificate } from "@/lib/certificates";
import { site } from "@/data/site";
import PhotoPlaceholder from "@/components/PhotoPlaceholder";
import Reveal from "@/components/Reveal";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CertificateIcon,
  DownloadIcon,
} from "@/components/Icons";

const description =
  "Sertifikat, pelatihan, dan pencapaian Pandu Akmal Fauzan di bidang jaringan, keamanan siber, IoT, dan machine learning.";

export const metadata: Metadata = {
  title: "Sertifikat",
  description,
  alternates: { canonical: "/sertifikat/" },
  openGraph: {
    type: "website",
    title: "Sertifikat — Pandu Akmal Fauzan",
    description,
    url: "/sertifikat/",
  },
};

function CertificateCard({ cert }: { cert: Certificate }) {
  const hasLinks = Boolean(cert.file || cert.credentialUrl);

  return (
    <article className="glass group flex h-full flex-col overflow-hidden rounded-[28px] p-3 transition-colors duration-300 hover:border-amber/40">
      {cert.image ? (
        <div className="photo-frame flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[20px] p-5 md:p-6">
          <Image
            src={cert.image}
            alt={`Sertifikat ${cert.title}${cert.issuer ? ` dari ${cert.issuer}` : ""}`}
            width={600}
            height={600}
            className="h-full w-full object-contain"
          />
        </div>
      ) : (
        <PhotoPlaceholder
          label={`${cert.title} — sertifikat`}
          note="gambar sertifikat belum ditambahkan"
          className="aspect-[4/3] w-full rounded-[20px]"
        />
      )}

      <div className="flex flex-1 flex-col px-4 pb-5 pt-6 md:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip chip-amber">{cert.category}</span>
          {cert.date ? (
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
              {cert.date}
            </span>
          ) : null}
        </div>

        <h3 className="mt-4 font-display text-[clamp(1.35rem,2vw,1.85rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-balance">
          {cert.title}
        </h3>
        {cert.issuer ? (
          <p className="mt-2.5 text-[0.975rem] text-paper/75">{cert.issuer}</p>
        ) : null}
        {cert.description ? (
          <p className="body-copy mt-3 max-w-[48ch] text-paper/75">
            {cert.description}
          </p>
        ) : null}

        {hasLinks ? (
          <div className="mt-auto flex flex-wrap gap-3 pt-6">
            {cert.file ? (
              <a
                href={cert.file}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm"
              >
                Lihat sertifikat
                <ArrowUpRight width={16} height={16} />
              </a>
            ) : null}
            {cert.credentialUrl ? (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm"
              >
                Verifikasi kredensial
                <ArrowUpRight width={16} height={16} />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

export default function CertificatesPage() {
  const count = certificates.length;

  return (
    <main id="konten" className="pb-20 pt-28 md:pb-28 md:pt-36">
      <div className="wrap">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-amber"
        >
          <ArrowLeft width={16} height={16} />
          Kembali ke beranda
        </Link>

        <div className="mt-8">
          <p className="eyebrow">Sertifikat</p>
          <h1 className="display mt-5 max-w-[16ch] text-[clamp(2.5rem,6.2vw,5rem)] leading-[0.95]">
            Sertifikat <span className="text-amber">&amp;</span> pelatihan.
          </h1>
          <p className="lead mt-6 max-w-[54ch] text-paper/80">
            Dokumen pembelajaran dan pencapaian yang saya kumpulkan di bidang
            jaringan, keamanan siber, IoT, dan machine learning.
          </p>
        </div>

        {count > 0 ? (
          <section
            aria-labelledby="daftar-sertifikat"
            className="mt-12 md:mt-16"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
              <h2
                id="daftar-sertifikat"
                className="text-xs font-medium uppercase tracking-[0.16em] text-muted"
              >
                Daftar sertifikat
              </h2>
              <p className="text-sm text-muted">{count} sertifikat</p>
            </div>

            <ul className="mt-6 grid gap-5 md:grid-cols-2">
              {certificates.map((cert, i) => (
                <li key={cert.slug}>
                  <Reveal delay={0.05 * (i % 2)} className="h-full">
                    <CertificateCard cert={cert} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <Reveal className="mt-12 md:mt-16">
            <div className="glass overflow-hidden rounded-[28px] p-7 md:p-12">
              <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-[48ch]">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-amber/40 bg-amber/10 text-amber">
                    <CertificateIcon width={26} height={26} />
                  </span>
                  <h2 className="h3 mt-6">
                    Belum ada sertifikat yang ditambahkan.
                  </h2>
                  <p className="body-copy mt-3 text-paper/75">
                    Sertifikat dan dokumen pelatihan akan tampil di halaman ini
                    begitu tersedia. Sementara itu, silakan lihat proyek atau
                    unduh CV.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/#proyek" className="btn btn-primary">
                    Lihat proyek
                    <ArrowRight />
                  </Link>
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
          </Reveal>
        )}
      </div>
    </main>
  );
}
