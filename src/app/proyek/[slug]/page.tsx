import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNextProject, getProject, projects } from "@/lib/projects";
import ProjectPhoto from "@/components/ProjectPhoto";
import Reveal from "@/components/Reveal";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@/components/Icons";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Proyek tidak ditemukan" };

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/proyek/${project.slug}/` },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.summary,
      url: `/proyek/${project.slug}/`,
    },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const next = getNextProject(project.slug);

  return (
    <main id="konten" className="pb-20 pt-28 md:pb-28 md:pt-36">
      <article className="wrap">
        <Link
          href="/#proyek"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-amber"
        >
          <ArrowLeft width={16} height={16} />
          Semua proyek
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-amber px-3 py-1 text-xs font-semibold text-amber-ink">
            {project.category}
          </span>
          <span className="chip">{project.status}</span>
        </div>

        <h1 className="display mt-6 max-w-[22ch] text-[clamp(2.4rem,6vw,4.75rem)] leading-[0.95]">
          {project.title}
        </h1>
        <p className="lead mt-6 max-w-[58ch] text-paper/80">{project.summary}</p>

        <ProjectPhoto
          src={project.detailImage ?? project.image}
          alt={project.detailImageAlt ?? project.imageAlt}
          position={project.imagePosition}
          label={`${project.title} — foto utama`}
          className="mt-10 aspect-[16/9] w-full rounded-[28px]"
          fit="contain"
          sizes="(min-width: 1400px) 1280px, 92vw"
          priority
        />

        <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-4">
            <dl className="space-y-6 border-t border-line pt-6">
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                  Peran
                </dt>
                <dd className="mt-2 text-[1.05rem] leading-snug text-paper/90">
                  {project.role || (
                    <span className="text-paper/55">Belum diisi</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                  Status
                </dt>
                <dd className="mt-2 text-[1.05rem] text-paper/90">
                  {project.status}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                  Kategori
                </dt>
                <dd className="mt-2 text-[1.05rem] text-paper/90">
                  {project.category}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                  Teknologi
                </dt>
                <dd className="mt-3">
                  <ul className="flex flex-wrap gap-2">
                    {project.tech.map((t) => (
                      <li key={t} className="chip">
                        {t}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </aside>

          <div className="space-y-12 lg:col-span-8">
            <Reveal>
              <h2 className="h3">Masalah</h2>
              <p className="body-copy mt-4 max-w-[60ch] text-paper/80">
                {project.problem}
              </p>
            </Reveal>
            <Reveal>
              <h2 className="h3">Peran &amp; kontribusi</h2>
              <p className="body-copy mt-4 max-w-[60ch] text-paper/80">
                {project.roleDetail || (
                  <span className="text-paper/55">Belum diisi.</span>
                )}
              </p>
            </Reveal>
            <Reveal>
              <h2 className="h3">Hasil</h2>
              <p className="body-copy mt-4 max-w-[60ch] text-paper/80">
                {project.result || (
                  <span className="text-paper/55">Belum diisi.</span>
                )}
              </p>
            </Reveal>
            <Reveal>
              <h2 className="h3">Tautan</h2>
              {project.links.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {project.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-[1.05rem] text-paper underline decoration-line-strong underline-offset-4 transition-colors hover:text-amber hover:decoration-amber"
                      >
                        {link.label}
                        <ArrowUpRight width={16} height={16} />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-paper/55">Belum ada tautan.</p>
              )}
            </Reveal>
          </div>
        </div>

        <section aria-labelledby="dokumentasi-proyek" className="mt-20 md:mt-24">
          <h2 id="dokumentasi-proyek" className="h3">
            Dokumentasi
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 md:gap-5">
            {project.media.map((item) => (
              <figure key={item.label}>
                <ProjectPhoto
                  src={item.image}
                  alt={item.alt}
                  label={item.label}
                  className="aspect-video w-full rounded-3xl"
                  fit={item.fit ?? "contain"}
                  sizes="(min-width: 640px) 45vw, 92vw"
                />
                {item.image ? (
                  <figcaption className="mt-3 px-1 text-sm text-paper/70">
                    {item.label}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        </section>
      </article>

      <nav aria-label="Proyek berikutnya" className="wrap mt-20 md:mt-24">
        <Link
          href={`/proyek/${next.slug}`}
          className="glass group block rounded-[28px] p-8 transition-colors duration-300 hover:border-amber/50 md:p-12"
        >
          <p className="text-sm text-muted">Proyek berikutnya</p>
          <div className="mt-3 flex items-end justify-between gap-6">
            <span className="h3 max-w-[24ch] transition-colors duration-200 group-hover:text-amber">
              {next.title}
            </span>
            <span
              aria-hidden="true"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line-strong transition-colors duration-200 group-hover:border-amber group-hover:bg-amber group-hover:text-amber-ink"
            >
              <ArrowRight />
            </span>
          </div>
        </Link>
      </nav>
    </main>
  );
}
