import raw from "@/data/projects.json";

export type ProjectLink = {
  label: string;
  href: string;
};

/** Item dokumentasi: label selalu ada; gambar opsional. */
export type ProjectMedia = {
  label: string;
  image?: string;
  alt?: string;
  fit?: "cover" | "contain";
};

export type Project = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  problem: string;
  role: string;
  roleDetail: string;
  tech: string[];
  status: string;
  result: string;
  links: ProjectLink[];
  /** Foto utama (path di public/). Kosong = tampil PhotoPlaceholder. */
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  imageFit?: "cover" | "contain";
  detailImage?: string;
  detailImageAlt?: string;
  media: ProjectMedia[];
};

/** Di projects.json, media boleh berupa string (label) atau objek. */
type RawProject = Omit<Project, "media"> & {
  media: (string | ProjectMedia)[];
};

export const projects: Project[] = (raw as RawProject[]).map((p) => ({
  ...p,
  media: p.media.map((m) => (typeof m === "string" ? { label: m } : m)),
}));

export const categories = [
  "Semua",
  ...Array.from(new Set(projects.map((p) => p.category))),
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getNextProject(slug: string): Project {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}
