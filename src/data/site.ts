export const site = {
  // TODO: ganti dengan domain final (Vercel atau domain sendiri) sebelum deploy.
  url: "https://pandu-akmal-fauzan.vercel.app",
  name: "Pandu Akmal Fauzan",
  wordmark: "Pandu",
  role: "Mahasiswa TRK, Sekolah Vokasi IPB",
  focus: ["Jaringan", "Keamanan Siber", "IoT", "Machine Learning"],
  heroLead:
    "Saya mengerjakan proyek di bidang jaringan, keamanan siber, IoT, dan machine learning. Mulai dari lab routing dan firewall, deteksi di sisi blue team, sampai kendali LED berbasis fuzzy logic.",
  about: [
    "Mahasiswa Teknologi Rekayasa Komputer di Sekolah Vokasi IPB University dengan IPK 3,78/4,00, berfokus pada infrastruktur jaringan, keamanan siber, dan Internet of Things (IoT). Berpengalaman dalam membangun proyek web frontend yang responsif serta merancang perangkat IoT otomatis, dengan pendekatan analitis dalam memecahkan masalah teknis. Terbuka terhadap peluang magang dan kolaborasi di bidang jaringan, keamanan siber, IoT, dan pengembangan web.",
  ],
  education: {
    program: "TRK",
    school: "Sekolah Vokasi IPB",
  },
  skills: [
    {
      title: "Jaringan",
      en: "Networking",
      summary: "Routing dan segmentasi jaringan di lab.",
      items: ["OSPF", "RIP", "EIGRP", "DHCP", "VLAN Security", "Zone-Based Firewall"],
    },
    {
      title: "Keamanan Siber",
      en: "Cybersecurity",
      summary: "Sisi biru: deteksi dalam latihan purple team.",
      items: ["Blue Team", "Deteksi", "Purple Team"],
    },
    {
      title: "IoT",
      en: "Internet of Things",
      summary: "Sensor, aktuator, dan kendali di perangkat.",
      items: ["ESP32", "Fuzzy Mamdani", "Robotika", "Sensor"],
    },
    {
      title: "Machine Learning",
      en: "Machine Learning",
      summary: "Klasifikasi dan penerapannya di web.",
      items: ["Klasifikasi", "Machine Learning", "Web"],
    },
  ],
  experience: [
    {
      kind: "Pendidikan",
      title: "IPB University",
      detail:
        "Applied Bachelor in Computer Engineering Technology · Juli 2024–sekarang · GPA 3.78/4.00. Mahasiswa aktif Sekolah Vokasi dengan fokus infrastruktur jaringan, keamanan siber, dan Internet of Things (IoT). Mata kuliah relevan: Computer Network Security, Machine Learning, dan Embedded Systems.",
    },
    {
      kind: "Pendidikan Menengah",
      title: "SMAN 3 Jakarta",
      detail:
        "Mathematics and Natural Sciences (MIPA) · Juli 2021–Juni 2024. Lulusan peminatan MIPA dengan dasar kuat dalam logika matematika dan pemecahan masalah analitis.",
    },
  ],
  cv: {
    href: "/cv/pandu-akmal-fauzan.pdf",
    filename: "CV-Pandu-Akmal-Fauzan.pdf",
  },
  contact: {
    lead: "Terbuka untuk magang, kolaborasi proyek, dan diskusi seputar jaringan, keamanan siber, IoT, serta machine learning.",
    links: [
      {
        label: "Email",
        href: "mailto:panduakmal29@gmail.com",
        handle: "panduakmal29@gmail.com",
      },
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/pandu-akmal-fauzan/",
        handle: "pandu-akmal-fauzan",
      },
      {
        label: "GitHub",
        href: "https://github.com/cumicumi123",
        handle: "@cumicumi123",
      },
    ],
  },
} as const;

export type ContactLink = (typeof site.contact.links)[number];
