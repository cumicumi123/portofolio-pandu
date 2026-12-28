import raw from "@/data/certificates.json";

export type Certificate = {
  /** ID unik singkat (huruf kecil, tanda hubung). */
  slug: string;
  title: string;
  issuer: string;
  /** Teks bebas, mis. "2026" atau "Nov 2026". */
  date: string;
  category: string;
  description?: string;
  /** Gambar pratinjau di public/sertifikat/, mis. "/sertifikat/nama.jpg". */
  image?: string;
  /** Berkas PDF di public/sertifikat/, mis. "/sertifikat/nama.pdf". */
  file?: string;
  /** Tautan verifikasi kredensial (opsional). */
  credentialUrl?: string;
};

export const certificates: Certificate[] = raw as Certificate[];
