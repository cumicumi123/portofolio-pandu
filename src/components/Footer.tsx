import Link from "next/link";
import { site } from "@/data/site";

const sections = [
  { id: "tentang", label: "Tentang" },
  { id: "keahlian", label: "Keahlian" },
  { id: "proyek", label: "Proyek" },
  { id: "pengalaman", label: "Pendidikan" },
  { id: "kontak", label: "Kontak" },
];

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="wrap py-12 md:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <Link
              href="/"
              aria-label="Pandu Akmal Fauzan — beranda"
              className="inline-block font-display text-2xl font-semibold leading-none tracking-[-0.03em]"
            >
              {site.wordmark}
              <span className="text-amber">.</span>
            </Link>
            <p className="mt-4 max-w-[40ch] text-[0.95rem] leading-relaxed text-muted">
              {site.role}. {site.focus.join(", ")}.
            </p>
          </div>

          <nav aria-label="Navigasi footer" className="md:col-span-3">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
              Bagian
            </p>
            <ul className="mt-4 space-y-2.5">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`/#${s.id}`}
                    className="text-[0.95rem] text-paper/80 transition-colors hover:text-amber"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
              Berkas
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link
                  href="/sertifikat/"
                  className="text-[0.95rem] text-paper/80 transition-colors hover:text-amber"
                >
                  Sertifikat
                </Link>
              </li>
              <li>
                <a
                  href={site.cv.href}
                  download={site.cv.filename}
                  className="text-[0.95rem] text-paper/80 transition-colors hover:text-amber"
                >
                  Unduh CV (PDF)
                </a>
              </li>
              <li>
                <Link
                  href="/#proyek"
                  className="text-[0.95rem] text-paper/80 transition-colors hover:text-amber"
                >
                  Semua proyek
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p>© 2026 {site.name}.</p>
          <p>Dibangun dengan Next.js, Tailwind CSS, Motion, dan GSAP.</p>
        </div>
      </div>
    </footer>
  );
}
