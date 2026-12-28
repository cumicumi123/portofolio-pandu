"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { categories, projects, type Project } from "@/lib/projects";
import ProjectPhoto from "./ProjectPhoto";
import Reveal from "./Reveal";
import { ArrowRight } from "./Icons";

const pad = (n: number) => String(n).padStart(2, "0");

function ProjectMeta({ project }: { project: Project }) {
  return (
    <>
      <div className="glass-soft mt-4 rounded-xl border border-white/20 px-4 py-3">
        <p className="text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-amber">
          Peran
        </p>
        <p className="mt-1 line-clamp-2 text-sm leading-snug text-paper/85">
          {project.role || "Belum diisi"}
        </p>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {project.tech.map((t) => (
          <li key={t} className="chip">
            {t}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<string>("Semua");
  const [openSlug, setOpenSlug] = useState<string>(projects[0].slug);

  const filtered = useMemo(
    () =>
      filter === "Semua"
        ? projects
        : projects.filter((p) => p.category === filter),
    [filter],
  );

  // Tinggi halaman berubah setelah filter selesai dianimasikan;
  // minta ScrollTrigger menghitung ulang posisi parallax.
  useEffect(() => {
    const id = window.setTimeout(() => {
      window.dispatchEvent(new Event("parallax:refresh"));
    }, 700);
    return () => window.clearTimeout(id);
  }, [filter]);

  const handleFilter = (category: string) => {
    setFilter(category);
    const next =
      category === "Semua"
        ? projects
        : projects.filter((p) => p.category === category);
    if (!next.some((p) => p.slug === openSlug)) {
      setOpenSlug(next[0]?.slug ?? "");
    }
  };

  const countFor = (category: string) =>
    category === "Semua"
      ? projects.length
      : projects.filter((p) => p.category === category).length;

  return (
    <section
      id="proyek"
      aria-labelledby="proyek-title"
      className="section border-t border-line"
    >
      <div className="wrap">
        <div data-parallax="36">
          <Reveal>
            <p className="eyebrow">Proyek</p>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 id="proyek-title" className="h2 mt-5">
              Proyek yang sudah saya kerjakan.
            </h2>
          </Reveal>
        </div>

        <Reveal delay={0.14}>
          <div
            role="group"
            aria-label="Saring proyek berdasarkan kategori"
            className="mt-10 flex flex-wrap gap-2 md:mt-12"
          >
            {categories.map((category) => {
              const isActive = filter === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleFilter(category)}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "border-amber bg-amber text-amber-ink"
                      : "glass-soft border-white/25 text-paper/80 hover:border-amber hover:text-paper"
                  }`}
                >
                  {category}
                  <span
                    className={`text-xs tabular-nums ${
                      isActive ? "text-amber-ink/70" : "text-muted"
                    }`}
                  >
                    {countFor(category)}
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* ---------- Desktop: horizontal accordion ---------- */}
        <Reveal delay={0.16} className="hidden lg:block">
          <ul
            aria-label="Daftar proyek"
            className="projects-accordion mt-10 flex xl:mt-12"
          >
            {projects.map((project, i) => {
              const visible =
                filter === "Semua" || project.category === filter;
              const isOpen = openSlug === project.slug;
              const position = filtered.findIndex(
                (p) => p.slug === project.slug,
              );
              return (
                <li
                  key={project.slug}
                  data-visible={visible ? "true" : "false"}
                  data-open={isOpen ? "true" : "false"}
                  inert={!visible}
                  aria-hidden={visible ? undefined : true}
                  className="h-full"
                >
                    <Link
                      href={`/proyek/${project.slug}`}
                      aria-label={`Lihat detail proyek: ${project.title}`}
                      data-open={isOpen ? "true" : "false"}
                      onPointerEnter={() => {
                        if (visible) setOpenSlug(project.slug);
                      }}
                      onFocus={() => {
                        if (visible) setOpenSlug(project.slug);
                      }}
                      className="project-panel group"
                    >
                      {/* Tampilan strip saat panel tertutup */}
                      <span
                        aria-hidden="true"
                        className="panel-strip absolute inset-0 flex flex-col items-center justify-between py-6"
                      >
                        <span className="font-display text-sm font-semibold text-amber">
                          {pad(position >= 0 ? position + 1 : i + 1)}
                        </span>
                        <span className="flex min-h-0 flex-1 items-center py-5">
                          <span className="panel-vertical-title">
                            {project.title}
                          </span>
                        </span>
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-strong text-paper transition-colors duration-200 group-hover:border-amber group-hover:bg-amber group-hover:text-amber-ink">
                          <ArrowRight width={16} height={16} />
                        </span>
                      </span>

                      {/* Tampilan panel saat terbuka */}
                      <div className="panel-open absolute inset-0 flex">
                        <div className="relative flex w-[42%] shrink-0 p-3 xl:w-[45%]">
                          <ProjectPhoto
                            src={project.image}
                            alt={project.imageAlt ?? project.title}
                            position={project.imagePosition}
                            label={`${project.title} — foto utama`}
                            fit={project.imageFit ?? "cover"}
                            sizes="(min-width: 1024px) 30vw, 90vw"
                            className="h-full w-full rounded-[20px]"
                          />
                          <span className="absolute left-6 top-6 rounded-full bg-amber px-3 py-1 text-xs font-semibold text-amber-ink">
                            {project.category}
                          </span>
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col overflow-hidden px-6 py-6 xl:px-8 xl:py-8">
                          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                            {project.status}
                          </p>
                          <h3 className="mt-3 font-display text-[clamp(1.35rem,2vw,2.05rem)] font-semibold leading-[1.03] tracking-[-0.025em] text-balance">
                            {project.title}
                          </h3>
                          <p className="mt-3 line-clamp-3 text-[0.975rem] leading-relaxed text-paper/75">
                            {project.summary}
                          </p>

                          <ProjectMeta project={project} />

                          <span className="mt-auto inline-flex items-center gap-2.5 pt-4 text-sm font-semibold text-amber">
                            Lihat detail proyek
                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-amber text-amber-ink transition-transform duration-200 group-hover:translate-x-1">
                              <ArrowRight width={16} height={16} />
                            </span>
                          </span>
                        </div>
                      </div>
                    </Link>
                </li>
              );
            })}
          </ul>
        </Reveal>

        {/* ---------- Mobile / tablet: vertical accordion ---------- */}
        <Reveal delay={0.16} className="mt-8 lg:hidden">
          <ul className="project-mobile-list">
            {projects.map((project, i) => {
              const visible =
                filter === "Semua" || project.category === filter;
              const isOpen = openSlug === project.slug;
              const position = filtered.findIndex(
                (p) => p.slug === project.slug,
              );
              const panelId = `proyek-panel-${project.slug}`;
              return (
                <li
                  key={project.slug}
                  className="project-mobile-item"
                  data-visible={visible ? "true" : "false"}
                  inert={!visible}
                  aria-hidden={visible ? undefined : true}
                >
                  <div className="project-mobile-clip">
                  <article className="glass overflow-hidden rounded-[24px]">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenSlug(project.slug)}
                        className="flex w-full items-center gap-4 px-5 py-4 text-left"
                      >
                        <span className="font-display text-sm font-semibold text-amber">
                          {pad(position >= 0 ? position + 1 : i + 1)}
                        </span>
                        <span className="min-w-0 flex-1 font-display text-lg font-semibold leading-tight tracking-[-0.02em]">
                          {project.title}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                            isOpen
                              ? "rotate-90 border-amber bg-amber text-amber-ink"
                              : "border-line-strong text-paper"
                          }`}
                        >
                          <ArrowRight width={16} height={16} />
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      data-open={isOpen ? "true" : "false"}
                      inert={!isOpen}
                      className="project-mobile-panel"
                    >
                      <div className="min-h-0 overflow-hidden">
                        <div className="px-3 pb-5">
                          <ProjectPhoto
                            src={project.image}
                            alt={project.imageAlt ?? project.title}
                            position={project.imagePosition}
                            label={`${project.title} — foto utama`}
                            fit={project.imageFit ?? "cover"}
                            sizes="(min-width: 640px) 560px, 92vw"
                            className="aspect-[16/10] w-full rounded-[18px]"
                          />
                          <div className="mt-4 px-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="chip chip-amber">
                                {project.category}
                              </span>
                              <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                                {project.status}
                              </span>
                            </div>
                            <p className="mt-3 text-[0.975rem] leading-relaxed text-paper/75">
                              {project.summary}
                            </p>

                            <ProjectMeta project={project} />

                            <Link
                              href={`/proyek/${project.slug}`}
                              className="btn btn-primary btn-sm mt-5"
                            >
                              Lihat detail proyek
                              <ArrowRight width={16} height={16} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
