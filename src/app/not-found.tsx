import Link from "next/link";
import { ArrowRight } from "@/components/Icons";

export default function NotFound() {
  return (
    <main id="konten" className="flex min-h-[82svh] items-center pt-28">
      <div className="wrap">
        <p className="eyebrow">404</p>
        <h1 className="h2 mt-5 max-w-[14ch]">Halaman tidak ditemukan.</h1>
        <p className="lead mt-5 max-w-[42ch] text-muted">
          Tautan mungkin sudah berubah atau halaman ini belum pernah ada.
        </p>
        <Link href="/" className="btn btn-primary mt-8">
          <ArrowRight className="-rotate-180" />
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}
