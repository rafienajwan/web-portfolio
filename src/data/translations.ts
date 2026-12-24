import type { Locale } from "@/lib/locale";
import type { ProjectCategory, ProjectId } from "./projects";

export interface UiCopy {
  nav: {
    focus: string;
    experience: string;
    projects: string;
    contact: string;
    openCv: string;
    backToTop: string;
    openMenu: string;
    closeMenu: string;
    themeLabel: string;
    mobileThemeLabel: string;
    light: string;
    dark: string;
    languageLabel: string;
  };
  hero: {
    headline: string;
    intro: string;
    cta: string;
    roleLine: string;
    previewKind: string;
    links: {
      github: string;
      linkedin: string;
      cv: string;
    };
  };
  about: {
    heading: string;
    subtitle: string;
    pillars: [
      { title: string; body: string },
      { title: string; body: string },
    ];
  };
  experience: {
    heading: string;
    subtitle: string;
    publicProfile: string;
  };
  projects: {
    heading: string;
    subtitle: string;
    filterLabel: string;
    filters: Record<"All" | ProjectCategory, string>;
    emptyTitle: string;
    emptyBody: string;
    showAll: string;
    viewRepo: (name: string) => string;
    prev: string;
    next: string;
    pause: string;
    resume: string;
    pauseAria: string;
    resumeAria: string;
    showProject: (name: string) => string;
    architectureLabel: string;
  };
  contact: {
    heading: string;
    subtitle: string;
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
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
      themeLabel: "Color theme",
      mobileThemeLabel: "Mobile color theme",
      light: "Light",
      dark: "Dark",
      languageLabel: "Language",
    },
    hero: {
      headline: "Software engineer building fullstack apps, APIs, and cloud systems.",
      intro:
        "I'm Anjas (Rafie Najwan Anjasmara) in Surabaya. I build web applications, backend APIs, and cloud systems that product teams rely on every day.",
      cta: "See selected work",
      roleLine: "Software Engineer · Fullstack Developer · Surabaya, Indonesia",
      previewKind: "Marketplace system",
      links: {
        github: "GitHub",
        linkedin: "LinkedIn",
        cv: "Open CV",
      },
    },
    about: {
      heading: "Core focus",
      subtitle:
        "Delivering products from web interfaces and API contracts through cloud deployment.",
      pillars: [
        {
          title: "Fullstack web and APIs",
          body: "Building multi-role web applications, clean relational schemas, and structured APIs that keep daily operations fast and maintainable.",
        },
        {
          title: "Cloud and delivery",
          body: "Packaging services with Docker, cloud infrastructure, and automated release pipelines so deployments remain predictable and ready to scale.",
        },
      ],
    },
    experience: {
      heading: "Work experience",
      subtitle:
        "Key engineering contributions structured around the problem addressed, actions taken, and outcomes delivered.",
      publicProfile: "Public profile",
    },
    projects: {
      heading: "Selected projects",
      subtitle:
        "Use the left and right arrows, or swipe, to review the context, architecture, and repository of each project.",
      filterLabel: "Filter projects by category",
      filters: {
        All: "All",
        Fullstack: "Fullstack",
        Infrastructure: "Infrastructure",
        "APIs & Cloud": "APIs & Cloud",
      },
      emptyTitle: "No projects in this category yet",
      emptyBody: "Switch back to All to view every featured project.",
      showAll: "Show all projects",
      viewRepo: (name) => `View repository for ${name}`,
      prev: "Previous project",
      next: "Next project",
      pause: "Pause",
      resume: "Resume",
      pauseAria: "Pause auto-rotation",
      resumeAria: "Resume auto-rotation",
      showProject: (name) => `Show ${name}`,
      architectureLabel: "System flow",
    },
    contact: {
      heading: "Let's work together",
      subtitle:
        "Based in Surabaya and available for software engineering and fullstack roles.",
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
      openMenu: "Buka menu navigasi",
      closeMenu: "Tutup menu navigasi",
      themeLabel: "Tema warna",
      mobileThemeLabel: "Tema warna mobile",
      light: "Terang",
      dark: "Gelap",
      languageLabel: "Bahasa",
    },
    hero: {
      headline: "Software engineer untuk aplikasi web, API, dan sistem cloud.",
      intro:
        "Saya Anjas (Rafie Najwan Anjasmara) di Surabaya. Saya membangun aplikasi web, API backend, dan sistem cloud yang andal untuk mendukung operasional produk.",
      cta: "Lihat proyek pilihan",
      roleLine: "Software Engineer · Fullstack Developer · Surabaya, Indonesia",
      previewKind: "Sistem marketplace",
      links: {
        github: "GitHub",
        linkedin: "LinkedIn",
        cv: "Lihat CV",
      },
    },
    about: {
      heading: "Fokus utama",
      subtitle:
        "Menangani pengembangan produk secara menyeluruh, mulai dari antarmuka web, perancangan API, hingga deployment di cloud.",
      pillars: [
        {
          title: "Web fullstack & API",
          body: "Membangun aplikasi web multi-peran, struktur basis data relasional, dan API terstruktur agar operasional harian tetap cepat serta mudah dirawat.",
        },
        {
          title: "Cloud & deployment",
          body: "Menyiapkan container Docker, infrastruktur cloud, dan alur rilis otomatis agar proses deployment tetap konsisten serta siap berkembang.",
        },
      ],
    },
    experience: {
      heading: "Pengalaman kerja",
      subtitle:
        "Ringkasan kontribusi teknis bersama tim produk, disusun berdasarkan konteks masalah, tindakan yang dilakukan, dan hasil yang dicapai.",
      publicProfile: "Lihat profil publik",
    },
    projects: {
      heading: "Proyek pilihan",
      subtitle:
        "Gunakan panah kiri-kanan atau geser kartu untuk meninjau konteks masalah, arsitektur sistem, dan repositori tiap proyek.",
      filterLabel: "Filter proyek berdasarkan kategori",
      filters: {
        All: "Semua",
        Fullstack: "Fullstack",
        Infrastructure: "Infrastruktur",
        "APIs & Cloud": "API & Cloud",
      },
      emptyTitle: "Belum ada proyek di kategori ini",
      emptyBody: "Kembali ke Semua untuk melihat seluruh proyek pilihan.",
      showAll: "Tampilkan semua proyek",
      viewRepo: (name) => `Lihat repositori ${name}`,
      prev: "Proyek sebelumnya",
      next: "Proyek berikutnya",
      pause: "Jeda",
      resume: "Lanjut",
      pauseAria: "Jeda putar otomatis",
      resumeAria: "Lanjutkan putar otomatis",
      showProject: (name) => `Tampilkan ${name}`,
      architectureLabel: "Alur sistem",
    },
    contact: {
      heading: "Mari bekerja sama",
      subtitle:
        "Berdomisili di Surabaya dan terbuka untuk peluang peran software engineer maupun fullstack developer.",
      copy: "Salin",
      copied: "Tersalin",
      copyAria: "Salin alamat email",
      copiedAria: "Alamat email tersalin",
      sendEmail: "Kirim email",
      location: "Surabaya, Indonesia",
    },
  },
};

export interface LocalizedProjectText {
  tabLabel: string;
  kind: string;
  scope: string;
  impact: string;
  modules: string[];
  note?: string;
}

export const projectTranslations: Record<Locale, Record<ProjectId, LocalizedProjectText>> = {
  en: {
    medic: {
      tabLabel: "Medic E-Commerce",
      kind: "Marketplace system",
      scope:
        "Medical suppliers and buyers needed one organized platform to transact reliably. Built a multi-vendor marketplace covering catalogs, cart, checkout, invoices, and analytics for customers, vendors, and administrators.",
      impact: "Unified three distinct user roles into one structured ordering and tracking workflow.",
      modules: ["Customer", "Vendor", "Admin", "Checkout", "Invoices", "Analytics"],
    },
    orchestrator: {
      tabLabel: "Mini Orchestrator",
      kind: "Thesis prototype",
      scope:
        "Small teams running real-time services often face steep operational overhead with full orchestration suites. Built a lightweight controller-worker prototype that schedules containers, monitors heartbeats, and automatically restarts or reschedules failing services.",
      impact: "Enabled automated container recovery without full Kubernetes complexity.",
      modules: ["Scheduling", "Heartbeats", "Deploy", "Restart", "Reschedule"],
      note: "Powered by Redis, Nginx, and Docker Compose",
    },
    bitewise: {
      tabLabel: "BiteWise",
      kind: "Bangkit capstone",
      scope:
        "Users working toward healthier eating habits needed a straightforward way to log meals and follow nutrition targets. Built the backend API and cloud setup connecting user profiles, nutrition logs, and progress reports.",
      impact: "Delivered a live cloud-hosted backend supporting end-to-end capstone evaluation.",
      modules: ["User data", "Nutrition tracking", "Progress reporting"],
      note: "Deployed on Google Cloud Platform",
    },
    floou: {
      tabLabel: "Floou API",
      kind: "Laravel API",
      scope:
        "An online plant store needed a dependable backend for its catalog and order operations. Developed a structured REST API covering authentication, product management, order workflows, reviews, notifications, admin tools, and image handling.",
      impact: "Provided client applications with one consistent API across customer and admin flows.",
      modules: ["Auth", "Products", "Orders", "Reviews", "Notifications", "Admin", "Images"],
    },
  },
  id: {
    medic: {
      tabLabel: "Medic E-Commerce",
      kind: "Sistem marketplace",
      scope:
        "Pemasok alat kesehatan dan pembeli membutuhkan satu platform transaksi yang terstruktur. Membangun marketplace multi-vendor mencakup katalog, keranjang, checkout, invoice, serta analitik bagi pembeli, vendor, dan admin.",
      impact: "Menyatukan tiga peran pengguna ke dalam satu alur pemesanan dan pemantauan yang rapi.",
      modules: ["Pembeli", "Vendor", "Admin", "Checkout", "Invoice", "Analitik"],
    },
    orchestrator: {
      tabLabel: "Mini Orchestrator",
      kind: "Prototipe skripsi",
      scope:
        "Tim kecil yang menjalankan layanan real-time kerap menghadapi beban operasional tinggi saat memakai orkestrator penuh. Merancang prototipe controller-worker ringan untuk penjadwalan container, pemantauan heartbeat, serta restart dan reschedule otomatis.",
      impact: "Menjaga layanan tetap pulih otomatis tanpa kompleksitas penuh Kubernetes.",
      modules: ["Penjadwalan", "Heartbeat", "Deploy", "Restart", "Reschedule"],
      note: "Didukung Redis, Nginx, dan Docker Compose",
    },
    bitewise: {
      tabLabel: "BiteWise",
      kind: "Capstone Bangkit",
      scope:
        "Pengguna yang ingin menjaga pola makan memerlukan cara praktis untuk mencatat asupan dan target nutrisi harian. Membangun API backend serta infrastruktur cloud untuk profil pengguna, pelacakan nutrisi, dan laporan progres.",
      impact: "Menghadirkan backend cloud yang aktif beroperasi untuk kebutuhan evaluasi capstone.",
      modules: ["Data pengguna", "Pelacakan nutrisi", "Laporan progres"],
      note: "Berjalan di Google Cloud Platform",
    },
    floou: {
      tabLabel: "Floou API",
      kind: "API Laravel",
      scope:
        "Toko tanaman daring membutuhkan backend terstruktur untuk katalog dan pengelolaan pesanan. Mengembangkan REST API mencakup autentikasi, manajemen produk, alur pesanan, ulasan, notifikasi, operasi admin, serta pengelolaan gambar.",
      impact: "Menyediakan satu API yang konsisten bagi aplikasi pelanggan maupun admin toko.",
      modules: ["Autentikasi", "Produk", "Pesanan", "Ulasan", "Notifikasi", "Admin", "Gambar"],
    },
  },
};
