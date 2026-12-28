/** Bagian yang dituju menu navigasi (id section di halaman utama). */
export const SECTION_IDS = [
  "beranda",
  "tentang",
  "keahlian",
  "proyek",
  "pengalaman",
  "kontak",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export function isSectionId(id: string): id is SectionId {
  return (SECTION_IDS as readonly string[]).includes(id);
}

/**
 * Jarak tepi atas viewport ke eyebrow/awal judul bagian setelah lompat.
 * Desktop: di bawah pil dynamic island (bawah pil ± 70px).
 * Ponsel/tablet: rapat ke atas karena bilah atas sudah tersembunyi saat scroll.
 */
const DESKTOP_OFFSET = 96;
const MOBILE_OFFSET = 24;

/**
 * Posisi layout elemen relatif terhadap dokumen. Memakai offsetTop (bukan
 * getBoundingClientRect) supaya tidak terpengaruh transform animasi Reveal
 * atau parallax yang sedang berjalan.
 */
function layoutTop(el: HTMLElement): number {
  let y = 0;
  let node: HTMLElement | null = el;
  while (node) {
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return y;
}

function headingOf(section: HTMLElement): HTMLElement {
  return section.querySelector<HTMLElement>(".eyebrow") ?? section;
}

/** Posisi scroll (px) agar judul bagian mendarat pas di bawah navbar. */
export function sectionScrollTop(id: string): number | null {
  if (id === "beranda") return 0;
  if (!isSectionId(id)) return null;
  const section = document.getElementById(id);
  if (!section) return null;

  const desktop = window.matchMedia("(min-width: 1024px)").matches;
  const offset = desktop ? DESKTOP_OFFSET : MOBILE_OFFSET;
  const raw = layoutTop(headingOf(section)) - offset;
  const max = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  return Math.round(Math.max(0, Math.min(raw, max)));
}

export function scrollToSection(
  id: string,
  behavior: ScrollBehavior = "smooth",
): boolean {
  const top = sectionScrollTop(id);
  if (top === null) return false;
  window.scrollTo({ top, behavior });
  return true;
}

/** Pindahkan fokus ke judul bagian agar pengguna keyboard/screen reader langsung di sana. */
export function focusSection(id: string): void {
  const section = document.getElementById(id);
  if (!section) return;
  const target = id === "beranda" ? section : headingOf(section);
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}
