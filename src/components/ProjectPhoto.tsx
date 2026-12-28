import Image from "next/image";
import PhotoPlaceholder from "./PhotoPlaceholder";

type ProjectPhotoProps = {
  /** Path gambar di public/, mis. "/proyek/kabita-purple-team/cover.jpg". */
  src?: string;
  alt?: string;
  position?: string;
  /** Label untuk blok putih saat gambar belum ada. */
  label: string;
  className?: string;
  /**
   * "cover" untuk foto (memenuhi bingkai), "contain" untuk slide/tangkapan
   * layar agar teks tidak terpotong (latar putih).
   */
  fit?: "cover" | "contain";
  sizes?: string;
  priority?: boolean;
  note?: string;
};

/**
 * Foto proyek. Bila `src` kosong, tampil PhotoPlaceholder putih
 * ("foto belum ditambahkan") supaya konten tanpa aset tetap jujur.
 */
export default function ProjectPhoto({
  src,
  alt,
  position = "center",
  label,
  className = "",
  fit = "cover",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  note,
}: ProjectPhotoProps) {
  if (!src) {
    return <PhotoPlaceholder label={label} note={note} className={className} />;
  }

  return (
    <div
      className={`photo-frame relative overflow-hidden ${
        fit === "contain" ? "bg-transparent" : "bg-surface"
      } ${className}`}
    >
      <Image
        src={src}
        alt={alt ?? label}
        fill
        sizes={sizes}
        priority={priority}
        draggable={false}
        className={fit === "contain" ? "object-contain" : "object-cover"}
        style={{ objectPosition: position }}
      />
    </div>
  );
}
