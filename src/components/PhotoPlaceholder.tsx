type PhotoPlaceholderProps = {
  label: string;
  className?: string;
  note?: string;
};

/**
 * Blok putih penanda foto/dokumentasi yang belum ditambahkan.
 * Ganti komponen ini dengan <Image /> saat foto asli sudah tersedia.
 */
export default function PhotoPlaceholder({
  label,
  className = "",
  note = "foto belum ditambahkan",
}: PhotoPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={`${label}. ${note}.`}
      className={`photo-ph ${className}`}
    >
      <span className="photo-ph-label">{label}</span>
      <span className="photo-ph-note">{note}</span>
    </div>
  );
}
