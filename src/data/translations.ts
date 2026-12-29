import type { Locale } from "@/lib/locale";
import type { GalleryId } from "./projects";

export interface UiCopy {
  nav: {
    focus: string;
    experience: string;
    projects: string;
    contact: string;
    openCv: string;
    backToTop: string;
    toHome: string;
    openMenu: string;
    closeMenu: string;
    themeLabel: string;
    mobileThemeLabel: string;
    light: string;
    dark: string;
    languageLabel: string;
  };
  opening: {
    enter: string;
  };
  hero: {
    headline: string;
    intro: string;
    cta: string;
    roleLine: string;
    links: {
      github: string;
      linkedin: string;
      cv: string;
    };
  };
  about: {
    heading: string;
    subtitle: string;
    ribbonStop: string;
    ribbonStart: string;
    pillars: [
      { title: string; body: string },
      { title: string; body: string },
    ];
  };
  experience: {
    heading: string;
    subtitle: string;
    showMore: (count: number) => string;
    showLess: string;
  };
  badges: {
    heading: string;
    subtitle: string;
    publicProfile: string;
  };
  projects: {
    heading: string;
    subtitle: string;
    galleryLabel: string;
    previous: string;
    next: string;
    pause: string;
    resume: string;
    showProject: (name: string) => string;
    showCapture: (position: number, total: number) => string;
    repoLink: string;
    viewAll: string;
  };
  allProjects: {
    heading: string;
    subtitle: string;
    back: string;
  };
  contact: {
    heading: string;
    subtitle: string;
    invitation: string;
    copy: string;
    copied: string;
    copyAria: string;
    copiedAria: string;
    sendEmail: string;
    location: string;
  };
}

export const uiCopy: Record<Locale, UiCopy> = {
  en: {
    nav: {
      focus: "Focus",
      experience: "Experience",
      projects: "Projects",
      contact: "Contact",
      openCv: "Open CV",
      backToTop: "Anjas - back to top",
      toHome: "Anjas - home page",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
      themeLabel: "Color theme",
      mobileThemeLabel: "Mobile color theme",
      light: "Light",
      dark: "Dark",
      languageLabel: "Language",
    },
    opening: {
      enter: "Enter the site",
    },
    hero: {
      headline: "Software engineer building fullstack apps, APIs, and cloud systems.",
      intro:
        "I'm Anjas. I build Medini CRM with a small team: appointments, patient records, and billing for a clinic with several branches.",
      cta: "See selected work",
      roleLine: "Software Engineer · Fullstack Developer · Surabaya, Indonesia",
      links: {
        github: "GitHub",
        linkedin: "LinkedIn",
        cv: "Open CV",
      },
    },
    about: {
      heading: "Core focus",
      subtitle: "What I work on, and the tools I build it with.",
      ribbonStop: "Stop the row of tools",
      ribbonStart: "Let the row of tools move",
      pillars: [
        {
          title: "Fullstack web and APIs",
          body: "Web apps where every role has its own workflow: customers, vendors, and admins in Medic E-Commerce, branches and head office in Medini CRM. Behind them are relational schemas and APIs in NestJS, Laravel, and Go.",
        },
        {
          title: "Cloud and delivery",
          body: "I package services with Docker and automate their releases. The BiteWise backend is built for Google Cloud Platform, and my thesis prototype schedules containers and restarts the ones that fail.",
        },
      ],
    },
    experience: {
      heading: "Work experience",
      subtitle: "Roles and training since 2024, newest first.",
      showMore: (count) => `Show ${count} more`,
      showLess: "Show less",
    },
    badges: {
      heading: "Badges and certifications",
      subtitle: "Cloud training, and scholarship classes in back-end and data science.",
      publicProfile: "Public profile",
    },
    projects: {
      heading: "Selected projects",
      subtitle:
        "A medical marketplace, a container orchestrator, a nutrition app backend, a plant shop API, and an API security gateway. Each one links to its code.",
      galleryLabel: "Project gallery",
      previous: "Previous project",
      next: "Next project",
      pause: "Stop the projects from moving by themselves",
      resume: "Let the projects move by themselves",
      showProject: (name) => `Show ${name}`,
      showCapture: (position, total) => `Show picture ${position} of ${total}`,
      repoLink: "View code on GitHub",
      viewAll: "View all projects",
    },
    allProjects: {
      heading: "All projects",
      subtitle: "Backend and fullstack work, with the code for each project on GitHub.",
      back: "Back to the home page",
    },
    contact: {
      heading: "Need a software engineer?",
      subtitle:
        "I'm based in Surabaya and available for software engineering and fullstack roles.",
      invitation:
        "Tell me what your team is trying to solve, and I'll reply with how I would build it.",
      copy: "Copy",
      copied: "Copied",
      copyAria: "Copy email address",
      copiedAria: "Email copied to clipboard",
      sendEmail: "Send an email",
      location: "Surabaya, Indonesia",
    },
  },
  id: {
    nav: {
      focus: "Fokus",
      experience: "Pengalaman",
      projects: "Proyek",
      contact: "Kontak",
      openCv: "Lihat CV",
      backToTop: "Anjas - kembali ke atas",
      toHome: "Anjas - beranda",
      openMenu: "Buka menu navigasi",
      closeMenu: "Tutup menu navigasi",
      themeLabel: "Tema warna",
      mobileThemeLabel: "Tema warna mobile",
      light: "Terang",
      dark: "Gelap",
      languageLabel: "Bahasa",
    },
    opening: {
      enter: "Masuk ke halaman",
    },
    hero: {
      headline: "Software engineer untuk aplikasi web, API, dan sistem cloud.",
      intro:
        "Saya Anjas. Saya membangun Medini CRM bersama tim kecil: janji temu, data pasien, dan tagihan untuk klinik dengan beberapa cabang.",
      cta: "Lihat proyek pilihan",
      roleLine: "Software Engineer · Fullstack Developer · Surabaya, Indonesia",
      links: {
        github: "GitHub",
        linkedin: "LinkedIn",
        cv: "Lihat CV",
      },
    },
    about: {
      heading: "Fokus utama",
      subtitle: "Yang saya kerjakan, dan alat yang saya pakai untuk membangunnya.",
      ribbonStop: "Hentikan barisan teknologi",
      ribbonStart: "Jalankan barisan teknologi",
      pillars: [
        {
          title: "Web fullstack & API",
          body: "Aplikasi web dengan alur kerja sendiri untuk tiap peran: pembeli, vendor, dan admin di Medic E-Commerce, cabang dan kantor pusat di Medini CRM. Di baliknya ada skema relasional dan API dengan NestJS, Laravel, dan Go.",
        },
        {
          title: "Cloud & deployment",
          body: "Saya mengemas layanan dengan Docker dan mengotomatiskan rilisnya. Backend BiteWise dibangun untuk Google Cloud Platform, dan prototipe skripsi saya menjadwalkan container serta menjalankan ulang yang gagal.",
        },
      ],
    },
    experience: {
      heading: "Pengalaman kerja",
      subtitle: "Peran dan pelatihan sejak 2024, dari yang terbaru.",
      showMore: (count) => `Tampilkan ${count} lagi`,
      showLess: "Tampilkan lebih sedikit",
    },
    badges: {
      heading: "Badge dan sertifikasi",
      subtitle: "Pelatihan cloud, serta kelas beasiswa back-end dan data science.",
      publicProfile: "Lihat profil publik",
    },
    projects: {
      heading: "Proyek pilihan",
      subtitle:
        "Marketplace alat kesehatan, orkestrator container, backend aplikasi nutrisi, API toko tanaman, dan gateway keamanan API. Semuanya menyertakan tautan ke kodenya.",
      galleryLabel: "Galeri proyek",
      previous: "Proyek sebelumnya",
      next: "Proyek berikutnya",
      pause: "Hentikan pergantian proyek otomatis",
      resume: "Jalankan pergantian proyek otomatis",
      showProject: (name) => `Tampilkan ${name}`,
      showCapture: (position, total) => `Tampilkan gambar ${position} dari ${total}`,
      repoLink: "Lihat kode di GitHub",
      viewAll: "Lihat semua proyek",
    },
    allProjects: {
      heading: "Semua proyek",
      subtitle: "Proyek backend dan fullstack, dengan kode masing-masing di GitHub.",
      back: "Kembali ke beranda",
    },
    contact: {
      heading: "Butuh software engineer?",
      subtitle:
        "Saya berdomisili di Surabaya dan terbuka untuk peran software engineer maupun fullstack developer.",
      invitation:
        "Ceritakan masalah yang ingin diselesaikan tim Anda, dan saya akan membalas dengan cara saya membangunnya.",
      copy: "Salin",
      copied: "Tersalin",
      copyAria: "Salin alamat email",
      copiedAria: "Alamat email tersalin",
      sendEmail: "Kirim email",
      location: "Surabaya, Indonesia",
    },
  },
};

/** What the card on the home page says. The projects page has its own texts in projects.ts. */
export interface ProjectCardText {
  kind: string;
  scope: string;
  impact: string;
}

export const projectTranslations: Record<Locale, Record<GalleryId, ProjectCardText>> = {
  en: {
    medic: {
      kind: "Multi-vendor marketplace",
      scope:
        "A marketplace for medical equipment and healthcare products. Customers, vendors, and administrators each get their own workflow, from catalog, cart, and checkout to invoices and analytics.",
      impact: "All three roles work on the same orders, from checkout to delivery.",
    },
    orchestrator: {
      kind: "Thesis prototype",
      scope:
        "Full orchestration suites are a lot to operate for a small team running real-time services. I built a lightweight controller and workers that schedule containers and watch their heartbeats.",
      impact: "Services that fail are restarted or rescheduled automatically, without running full Kubernetes.",
    },
    bitewise: {
      kind: "Bangkit capstone",
      scope:
        "A team project: an app for logging meals and following nutrition targets. I worked on the backend API and cloud setup for user profiles, daily nutrient tracking, and goal estimates.",
      impact: "The backend was built for Google Cloud.",
    },
    floou: {
      kind: "Laravel REST API",
      scope:
        "The backend for an online plant store: authentication, products, orders, reviews, notifications, admin tools, and image handling.",
      impact: "Customer and admin flows use the same API.",
    },
    mirage: {
      kind: "API security prototype",
      scope:
        "A gateway that scores incoming API requests and sends suspicious ones to a decoy, with a live security dashboard.",
      impact: "Built the whole gateway and most of the dashboard, with one teammate.",
    },
  },
  id: {
    medic: {
      kind: "Marketplace multi-vendor",
      scope:
        "Marketplace untuk alat dan produk kesehatan. Pembeli, vendor, dan admin punya alur kerja masing-masing, dari katalog, keranjang, dan checkout sampai invoice dan analitik.",
      impact: "Ketiga peran mengerjakan pesanan yang sama, dari checkout sampai diterima.",
    },
    orchestrator: {
      kind: "Prototipe skripsi",
      scope:
        "Orkestrator penuh terlalu berat dikelola tim kecil yang menjalankan layanan real-time. Saya membangun controller dan worker ringan yang menjadwalkan container dan memantau heartbeat-nya.",
      impact: "Layanan yang gagal otomatis di-restart atau dijadwalkan ulang, tanpa Kubernetes penuh.",
    },
    bitewise: {
      kind: "Capstone Bangkit",
      scope:
        "Proyek tim: aplikasi untuk mencatat makanan dan mengikuti target nutrisi. Saya mengerjakan API backend dan infrastruktur cloud untuk profil pengguna, pelacakan nutrisi harian, dan estimasi target.",
      impact: "Backend-nya dibangun untuk Google Cloud.",
    },
    floou: {
      kind: "REST API Laravel",
      scope:
        "Backend untuk toko tanaman daring: autentikasi, produk, pesanan, ulasan, notifikasi, alat admin, dan pengelolaan gambar.",
      impact: "Alur pelanggan dan admin memakai API yang sama.",
    },
    mirage: {
      kind: "Prototipe keamanan API",
      scope:
        "Gateway yang menilai permintaan API dan mengalihkan yang mencurigakan ke sistem umpan, dengan dashboard keamanan langsung.",
      impact: "Membangun seluruh gateway dan sebagian besar dashboard, bersama satu rekan.",
    },
  },
};
