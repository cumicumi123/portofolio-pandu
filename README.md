# Portofolio — Pandu Akmal Fauzan

Website portofolio satu halaman dengan halaman detail proyek dan halaman sertifikat (`/sertifikat/`). Dibangun dengan Next.js 16 (static export), React 19, Tailwind CSS 4, Motion, dan GSAP ScrollTrigger.

## Menjalankan

Butuh Node.js 22+.

```bash
npm install
npm run dev      # pengembangan: http://localhost:3000
npm run build    # build statis ke folder out/
npm run serve    # pratinjau hasil build: http://127.0.0.1:4173
```

## Mengubah konten

Semua konten ada di `src/data/`, tidak perlu menyentuh komponen.

| File | Isi |
| --- | --- |
| `src/data/site.ts` | Nama, peran, ringkasan hero, tentang, keahlian, pengalaman, tautan kontak, URL situs, lokasi CV |
| `src/data/projects.json` | Daftar proyek: judul, kategori, ringkasan, masalah, peran, teknologi, status, hasil, tautan, foto utama (`image`, `imageAlt`), dokumentasi (`media`: label atau `{ label, image, alt }`) |
| `src/data/certificates.json` | Daftar sertifikat untuk halaman `/sertifikat/`: `slug`, `title`, `issuer`, `date`, `category`, `description` (opsional), `image` (opsional), `file` (opsional), `credentialUrl` (opsional) |
| `src/data/gallery.json` | Item galeri dokumentasi horizontal: `label` dan `image` + `alt` (opsional; tanpa `image` tampil blok putih) |

Yang masih perlu diisi:

1. **Sertifikat** — `src/data/certificates.json` sudah berisi 3 sertifikat Cisco (CCNP: Core Networking, CCNA: Switching, Routing, and Wireless Essentials, CCNA: Introduction to Networks) lengkap dengan deskripsi singkat, badge Cisco Networking Academy (`image`, disimpan di `public/sertifikat/`), dan tautan verifikasi Credly (`credentialUrl`). Untuk menambah sertifikat baru, ikuti format item yang ada: simpan gambar badge/sertifikat dan PDF (bila ada) di `public/sertifikat/`, lalu tulis path-nya tanpa `public` (mis. `/sertifikat/foo.jpg`, `/sertifikat/foo.pdf`). Bila `image` kosong, kartu memakai blok putih `PhotoPlaceholder`; bila `file` dan `credentialUrl` kosong, tombol tautan tidak ditampilkan; bila daftar dikosongkan (`[]`), halaman `/sertifikat/` menampilkan panel "Belum ada sertifikat yang ditambahkan.". Contoh satu item:

   ```json
   [
     {
       "slug": "nama-sertifikat",
       "title": "Nama Sertifikat",
       "issuer": "Nama Penerbit",
       "date": "2026",
       "category": "Keamanan Siber",
       "description": "Deskripsi singkat (opsional).",
       "image": "/sertifikat/nama-sertifikat.jpg",
       "file": "/sertifikat/nama-sertifikat.pdf",
       "credentialUrl": "https://contoh-tautan-verifikasi"
     }
   ]
   ```

2. **Proyek** — KABITA sudah lengkap: ringkasan, masalah, peran, hasil, 3 tautan (GitHub, video demo Google Drive, slide presentasi final PDF), foto utama, dan 2 dokumentasi di `public/proyek/kabita-purple-team/`. Empat proyek lain (`mush-sensorix`, `kendali-led-fuzzy-mamdani`, `klasifikasi-level-workout`, `lab-jaringan`) masih perlu `role`, `roleDetail`, `result`, `links`, serta `image`/`imageAlt` dan gambar `media` bila sudah ada; field yang kosong tampil sebagai "Belum diisi" dan blok putih "foto belum ditambahkan".
3. **CV** — ganti `public/cv/pandu-akmal-fauzan.pdf` dengan CV terbaru (saat ini memakai `CV_Pandu_Akmal_Fauzan_EN.pdf`).
4. **URL situs** — ganti `site.url` dengan domain final sebelum deploy, lalu build ulang agar sitemap, robots, dan Open Graph memakai URL yang benar.

## Mengganti blok putih dengan foto

### Foto proyek & galeri

Untuk proyek dan galeri tidak perlu menyentuh komponen: cukup isi data.

- **Foto utama proyek** — isi `image` (path di `public/`, mis. `/proyek/kabita-purple-team/cover-availability.jpg`) dan `imageAlt` di `src/data/projects.json`. Di halaman detail gambar mengisi bingkai 16:9; di accordion beranda dan galeri gambar ditampilkan utuh (`object-contain`) di atas latar putih agar slide/tangkapan layar tidak terpotong. Slide 16:9 cocok untuk semuanya.
- **Dokumentasi proyek** — item `media` boleh berupa string label (blok putih) atau objek `{ "label": "...", "image": "/proyek/.../file.jpg", "alt": "..." }`. Di halaman detail tiap dokumentasi tampil 16:9 dengan caption label.
- **Galeri beranda** — item `src/data/gallery.json` boleh punya `image` dan `alt` (bingkai 4:3, `object-contain`).
- **Sertifikat** — isi `image` di `certificates.json` (bingkai 4:3, `object-contain` di panel putih).

Komponen `src/components/ProjectPhoto.tsx` dipakai bersama untuk proyek & galeri: bila `src` kosong otomatis menampilkan `PhotoPlaceholder`.

### Blok putih lainnya (foto profil)

1. Simpan foto di `public/images/` (mis. `public/images/profil.jpg`).
2. Ganti `<PhotoPlaceholder label="..." className="..." />` dengan `next/image`:

```tsx
import Image from "next/image";

<Image
  src="/images/profil.jpg"
  alt="Foto potret Pandu Akmal Fauzan"
  width={900}
  height={1125}
  className="aspect-[4/5] w-full rounded-[28px] object-cover"
/>
```

Karena situs memakai `output: "export"`, optimasi gambar Next dimatikan (`images.unoptimized`). Kompres foto ke ukuran wajar (lebar 1200–1600 px, format WebP/JPEG) sebelum ditaruh di `public/images/`.

Tempat blok putih saat ini:

- `src/components/About.tsx` — foto potret.
- Proyek & galeri: KABITA sudah bergambar; 4 proyek lain dan 5 item galeri lain masih `PhotoPlaceholder` (lihat bagian "Foto proyek & galeri" di atas).
- `src/app/sertifikat/page.tsx` — gambar pratinjau tiap sertifikat selama field `image` di `certificates.json` belum diisi.

## Animasi

- **Navbar dynamic island (desktop) & navigasi bawah (ponsel/tablet)** — `src/components/Navbar.tsx`:
  - Desktop (≥ 1024px): di atas halaman tampil bilah penuh berisi tautan bagian + tautan halaman **Sertifikat** (`/sertifikat/`); setelah digulir melewati 48 px bilah itu diganti pil mengambang di tengah atas berisi nama lengkap + titik oranye. Saat kursor mengarah ke pil (atau fokus keyboard masuk), nama lengkap memudar dan pil melebar menampilkan semua tautan bagian, tautan Sertifikat, dan tombol Unduh CV; kursor keluar atau Escape membuatnya ringkas lagi. Garis progres scroll hanya muncul saat pil melebar. Di halaman `/sertifikat/`, tautan Sertifikat ditandai aktif (`aria-current="page"`).
  - Ponsel & tablet (< 1024px): tidak memakai dynamic island. Bilah atas (logo + Unduh CV) tampil di atas halaman, lalu navigasi pindah ke bilah bawah tetap gaya x.com berisi 6 ikon (Beranda, Tentang, Keahlian, Proyek, Pengalaman, Kontak) dengan ikon aktif berwarna oranye dan titik penanda. Ikon punya label tersembunyi untuk pembaca layar, area sentuh ±57×64 px, dan `body` diberi padding bawah agar konten terakhir tidak tertutup bilah. Tautan bawah memakai `/#bagian` saat dibuka dari halaman lain (detail proyek, sertifikat). Halaman `/sertifikat/` juga ditautkan dari bagian **Berkas** di footer dan dari kartu CTA di bagian Pengalaman pada halaman utama (terlihat di ponsel maupun desktop).
  - **Lompat ke bagian selalu pas di judul** — `src/lib/scroll.ts`: semua tautan anchor ke bagian di halaman utama (tautan navbar, CTA "Lihat Proyek" di hero, tautan footer, "kembali ke atas" di Kontak) digulir mulus sampai *eyebrow*/awal judul bagian, bukan ke tepi atas section yang punya padding besar. Di desktop judul mendarat ±96 px dari atas (di bawah pil dynamic island), di ponsel/tablet ±24 px. URL hash ikut diperbarui (`history.pushState`), fokus dipindah ke judul untuk pengguna keyboard/screen reader, dan lompatan hash dari halaman detail proyek (`/#proyek`) diulang setelah hidrasi dengan posisi yang sama. Perhitungan memakai `offsetTop` sehingga tidak terpengaruh transform Reveal/parallax yang sedang berjalan.
- **Intro hero** — CSS keyframe (`hero-rise`), selesai di bawah 1,5 detik dan tidak menunggu hidrasi JavaScript.
- **Tema kaca bening (clear glass) di semua kontainer** — `globals.css`: `.glass` (kartu keahlian, panel proyek desktop, kartu proyek mobile, kartu proyek berikutnya, bingkai kartu galeri), `.glass-soft` (chip, kotak peran proyek, tombol filter tidak aktif, baris kontak, tombol ghost), `.glass-clear` (pil dynamic island; bottom nav memakai gaya kaca bening yang sama). Semuanya memakai lapisan putih sangat tipis (kilau diagonal di kiri atas) + `backdrop-filter: blur()` ringan + garis tepi putih tipis, sehingga latar jaringan di belakangnya tembus dan terlihat jelas. Dynamic island memakai tint gelap tipis (0,62 → 0,42) + bayangan teks halus supaya teksnya tetap terbaca di atas konten terang; bottom nav memakai tint 0,58. Foto placeholder tetap putih solid (`PhotoPlaceholder`) sesuai konvensi "foto belum ditambahkan", dan tombol utama tetap amber solid.
- **Scroll reveal** — `src/components/Reveal.tsx` (Motion `whileInView`).
- **Proyek — horizontal accordion** — `src/components/Projects.tsx`: di desktop (≥ 1024px) proyek tampil sebagai panel-panel berdampingan; panel yang disorot kursor atau difokus keyboard melebar (judul vertikal di panel lain tetap terlihat), menampilkan foto, peran, teknologi, dan tautan detail. Klik panel membuka halaman detail proyek. Di ponsel/tablet accordion berubah menjadi tumpukan vertikal yang bisa dibuka-tutup dengan tombol yang punya `aria-expanded`. Filter kategori tetap bekerja di kedua tampilan: saat chip filter diklik, panel yang tidak cocok menyusut mulus (lebar via `flex-grow` + margin + opacity di desktop, tinggi via `grid-template-rows` di ponsel) sementara panel yang cocok melebar/membuka, tanpa lompatan; panel tersembunyi diberi `inert` dan `aria-hidden` agar tidak bisa difokus atau dibaca pembaca layar.
- **Latar interaktif di semua halaman** — `src/components/SiteBackdrop.tsx` + `src/components/NetworkCanvas.tsx`, dipasang sekali di `layout.tsx` sebagai lapisan `fixed` di belakang konten (di bawah navbar & kursor). Titik-titik jaringan dan garisnya memenuhi seluruh layar, bereaksi terhadap kursor (titik & garis berubah amber), dan terlihat di halaman utama, halaman detail proyek, maupun 404; glow amber ada di kanan atas dan kiri bawah. Saat halaman digulir sejauh S px, kamera latar naik `DEPTH × S` (DEPTH 0,2 — 20% dari jarak gulir) dengan jeda halus, dan dunia latar memanjang mengikuti panjang halaman, sehingga latar terus naik perlahan di seluruh halaman (bukan berhenti setelah beberapa layar) sambil kepadatan titik di layar dijaga tetap. Lapisan glow ikut bergeser dengan irama yang sama. Kanvas berhenti saat tab tidak aktif, dan pada `prefers-reduced-motion` latar diam serta hanya menggambar satu bingkai statis.
- **Kursor kustom** — `src/components/CustomCursor.tsx`, hanya perangkat dengan pointer halus dan tanpa reduced motion: panah kursor (isi gelap, garis tepi amber) dengan ujung panah tepat di hotspot pointer dan garis letupan kecil di sekitar ujung saat klik; kursor asli disembunyikan di konten. Di area navbar (`[data-cursor-hide]`: top bar, dynamic island, bottom nav) panah disembunyikan (`opacity-0`, `z-index: 40` di bawah navbar `z-50`) dan kursor asli dikembalikan. Di perangkat sentuh/reduced motion komponen tidak dirender sama sekali.
- **Galeri dokumentasi** — `src/components/ProjectGallery.tsx`: marquee horizontal tanpa awal dan akhir. Kartu berukuran seragam bergeser pelan sendiri terus-menerus (kecepatan diatur lewat `AUTO_SPEED`, saat ini 56 px/detik) dan tidak berhenti saat kursor diarahkan ke atasnya. Loop memakai beberapa salinan kartu identik sehingga lipatan selalu jatuh di kartu yang tampilannya sama persis — tidak ada lompatan, kartu hilang, atau "balik ke awal". Strip sengaja tanpa padding horizontal (full-bleed) supaya saat siklus berulang tidak pernah muncul celah kosong di tepi kiri/kanan layar. Pengguna tetap bisa menggeser lewat seret mouse/sentuh (dengan momentum), tombol ← →, tombol panah keyboard saat galeri difokus, atau trackpad horizontal / Shift + roda mouse; roda mouse vertikal biasa tetap menggulir halaman. Gerak otomatis hanya berhenti saat sedang diseret, saat animasi tombol/momentum berjalan, saat tidak terlihat/tab tidak aktif, atau saat reduced motion.
- **Linimasa pengalaman** — garis progres mengikuti scroll dengan GSAP ScrollTrigger.
- **Parallax scroll** — `src/components/ParallaxController.tsx` (GSAP ScrollTrigger, hanya `translate`):
  - latar hero tertinggal lebih lambat, teks hero naik lebih cepat;
  - foto Tentang bergerak lebih lambat;
  - grid kartu Keahlian bergeser halus sebagai satu kesatuan (semua kartu memakai offset sama sehingga baris dan jarak antar kartu tetap simetris), judul bagian bergeser tipis;
  - pendar oranye di bagian Kontak bergerak mengikuti scroll.
  - Untuk menambah parallax di elemen lain, cukup beri atribut `data-parallax="<px>"` (atau `data-parallax-from`/`data-parallax-to`) — lihat komentar di file tersebut.

Semua animasi dimatikan atau disederhanakan saat `prefers-reduced-motion: reduce` (termasuk parallax). `Reveal` membaca preferensi itu lewat `useSyncExternalStore` dengan snapshot server `false`, sehingga setelah hidrasi konten langsung dirender sebagai `div` biasa tanpa transform (tidak pernah tertahan di keadaan awal `opacity: 0, y: 26`).

## Deploy

Situs ini statis (`out/`), cocok untuk Vercel:

1. Dorong repositori ke GitHub.
2. Impor di Vercel — framework terdeteksi otomatis sebagai Next.js.
3. Atau di Vercel, set Output Directory ke `out` bila memakai pengaturan manual.

## Struktur singkat

```
src/
  app/
    layout.tsx            font, metadata, navbar, footer
    page.tsx              halaman utama (satu halaman)
    proyek/[slug]/page.tsx halaman detail proyek
    sertifikat/page.tsx   halaman daftar sertifikat
    globals.css           token warna, tipografi, komponen
  components/             bagian-bagian halaman
  data/                   konten (site.ts, projects.json, certificates.json, gallery.json)
  lib/projects.ts         tipe dan helper proyek
  lib/certificates.ts     tipe data sertifikat
public/
  cv/                     PDF CV
  sertifikat/             gambar badge & PDF sertifikat
  proyek/kabita-purple-team/  slide dokumentasi KABITA (JPG) & slides.pdf
  og.png                  gambar Open Graph 1200x630
scripts/serve-out.mjs     server statis untuk menguji folder out/
```
