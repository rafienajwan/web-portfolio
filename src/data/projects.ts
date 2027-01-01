import type { MascotVariant } from "@/components/SectionMascot";
import type { Locale } from "@/lib/locale";

/** A real capture from the running project, stored under /public/assets/projects. */
export interface ProjectMedia {
  src: string;
  width: number;
  height: number;
  alt: Record<Locale, string>;
}

export interface Project {
  id: string;
  name: string;
  type: Record<Locale, string>;
  period: Record<Locale, string>;
  /** What it does, and what was built. */
  about: Record<Locale, string>;
  /** Only when it was made with others. */
  team?: Record<Locale, string>;
  tech: string[];
  /** The longer list on the home page, where it differs. */
  cardTech?: string[];
  repo: string;
  /** The first one stands for the project on the projects page. */
  media: ProjectMedia[];
  /** Stands with the captures when they need a word: who made what they show, or where its data comes from. */
  caption?: Record<Locale, string>;
  sticker?: MascotVariant;
}

/** The cards of the home page, in their order. Each also needs a text in translations.ts. */
export const galleryIds = ["medic", "orchestrator", "bitewise", "floou", "mirage"] as const;
export type GalleryId = (typeof galleryIds)[number];

/** Every project of the projects page, strongest first. A new one is one more entry here. */
export const projects: Project[] = [
  {
    id: "mirage",
    name: "MIRAGE",
    type: { en: "API security prototype", id: "Prototipe keamanan API" },
    period: { en: "May 2026 - November 2026", id: "Mei 2026 - November 2026" },
    about: {
      en: "A gateway that scores incoming API requests and sends suspicious ones to a decoy, with a live security dashboard. Built the whole gateway and most of the dashboard, with one teammate.",
      id: "Gateway yang menilai permintaan API dan mengalihkan yang mencurigakan ke sistem umpan, dengan dashboard keamanan langsung. Membangun seluruh gateway dan sebagian besar dashboard, bersama satu rekan.",
    },
    team: { en: "With one teammate", id: "Bersama satu rekan" },
    tech: ["Python", "FastAPI", "PostgreSQL", "Next.js", "Docker"],
    repo: "https://github.com/rafienajwan/mirage",
    media: [
      {
        src: "/assets/projects/mirage-dashboard.webp",
        width: 1600,
        height: 1000,
        alt: {
          en: "MIRAGE security dashboard with request totals, decoy redirects, a traffic chart, and a risk score",
          id: "Dashboard keamanan MIRAGE berisi jumlah permintaan, pengalihan ke sistem umpan, grafik trafik, dan skor risiko",
        },
      },
      {
        src: "/assets/projects/mirage-triage.webp",
        width: 1200,
        height: 750,
        alt: {
          en: "List of suspicious actors to review, grouped by the paths they asked for",
          id: "Daftar pelaku mencurigakan untuk ditinjau, dikelompokkan menurut path yang mereka minta",
        },
      },
      {
        src: "/assets/projects/mirage-activity.webp",
        width: 1200,
        height: 750,
        alt: {
          en: "Recent requests with their risk, the decoy environments, and alerts about redirects to a decoy",
          id: "Permintaan terbaru beserta risikonya, lingkungan umpan, dan peringatan tentang pengalihan ke umpan",
        },
      },
    ],
    caption: { en: "Dashboard with local test traffic", id: "Dashboard dengan trafik uji lokal" },
    sticker: "decoy",
  },
  {
    id: "medic",
    name: "Medic E-Commerce",
    type: { en: "Laravel and Vue marketplace", id: "Marketplace Laravel dan Vue" },
    period: { en: "November 2025 - June 2026", id: "November 2025 - Juni 2026" },
    about: {
      en: "A marketplace for medical equipment where customers, vendors, and admins each have their own pages. Covers the catalog, checkout with stock checks, PDF invoices, and sales reports.",
      id: "Marketplace alat kesehatan dengan halaman sendiri untuk pembeli, vendor, dan admin. Mencakup katalog, checkout dengan pengecekan stok, invoice PDF, dan laporan penjualan.",
    },
    tech: ["Laravel", "Vue.js", "Inertia.js", "PostgreSQL", "Tailwind CSS"],
    cardTech: ["Laravel 12", "Inertia.js", "Vue.js", "PostgreSQL", "Jetstream", "Sanctum"],
    repo: "https://github.com/rafienajwan/medic-ecommerce",
    media: [
      {
        src: "/assets/projects/medic-catalog.webp",
        width: 1600,
        height: 1000,
        alt: {
          en: "Medic E-Commerce product catalog with search, category filter, and medical products with prices",
          id: "Katalog produk Medic E-Commerce dengan pencarian, filter kategori, dan alat kesehatan beserta harganya",
        },
      },
      {
        src: "/assets/projects/medic-vendor-dashboard.webp",
        width: 1200,
        height: 750,
        alt: {
          en: "Vendor dashboard showing product and order totals, revenue, and recent products",
          id: "Dashboard vendor berisi jumlah produk dan pesanan, pendapatan, serta produk terbaru",
        },
      },
      {
        src: "/assets/projects/medic-admin-reports.webp",
        width: 1200,
        height: 750,
        alt: {
          en: "Admin report with revenue, order count, payment methods, and order status",
          id: "Laporan admin berisi pendapatan, jumlah pesanan, metode pembayaran, dan status pesanan",
        },
      },
    ],
    sticker: "parcel",
  },
  {
    id: "orchestrator",
    name: "Mini Orchestrator",
    type: { en: "Thesis prototype", id: "Prototipe skripsi" },
    period: { en: "April 2026 - June 2026", id: "April 2026 - Juni 2026" },
    about: {
      en: "Schedules containers across workers and watches their health. Restarts a service that fails, or moves it to another worker.",
      id: "Menjadwalkan container ke beberapa worker dan memantau kesehatannya. Layanan yang gagal dijalankan ulang atau dipindahkan ke worker lain.",
    },
    tech: ["Python", "FastAPI", "Docker", "Redis", "Nginx"],
    cardTech: ["Python 3.12", "FastAPI", "Docker SDK", "Redis", "Docker Compose", "Nginx"],
    repo: "https://github.com/rafienajwan/orchestrator-thesis",
    media: [
      {
        src: "/assets/projects/orchestrator-self-healing.webp",
        width: 1920,
        height: 1200,
        alt: {
          en: "Terminal showing a service restarted after failed health checks, then moved to a healthy worker",
          id: "Terminal menampilkan layanan yang dimulai ulang setelah health check gagal, lalu dipindahkan ke worker yang sehat",
        },
      },
    ],
    sticker: "container",
  },
  {
    id: "floou",
    name: "Floou API",
    type: { en: "Laravel REST API", id: "REST API Laravel" },
    period: { en: "June 2025 - June 2026", id: "Juni 2025 - Juni 2026" },
    about: {
      en: "The API behind an online plant store: products, orders, reviews, and admin tools. The store and its admin pages use the same API.",
      id: "API untuk toko tanaman daring: produk, pesanan, ulasan, dan alat admin. Toko dan halaman adminnya memakai API yang sama.",
    },
    tech: ["Laravel", "PHP", "Sanctum", "MySQL"],
    cardTech: ["Laravel 12", "PHP", "Laravel Sanctum", "MySQL", "RESTful API"],
    repo: "https://github.com/rafienajwan/floou",
    media: [
      {
        src: "/assets/projects/floou-catalog.webp",
        width: 1600,
        height: 1000,
        alt: {
          en: "Floou plant catalog loaded from the API",
          id: "Katalog tanaman Floou yang dimuat dari API",
        },
      },
      {
        src: "/assets/projects/floou-order-history.webp",
        width: 1200,
        height: 750,
        alt: {
          en: "Floou order history with pending, confirmed, and completed orders",
          id: "Riwayat pesanan Floou dengan status pending, confirmed, dan completed",
        },
      },
      {
        src: "/assets/projects/floou-api.webp",
        width: 1200,
        height: 750,
        alt: {
          en: "Terminal showing Floou API responses for a plant, store totals, and customer orders",
          id: "Terminal menampilkan respons API Floou untuk tanaman, total toko, dan pesanan pelanggan",
        },
      },
    ],
    caption: { en: "Web client by the Floou team", id: "Klien web oleh tim Floou" },
    sticker: "sprout",
  },
  {
    id: "bitewise",
    name: "BiteWise",
    type: { en: "Node.js API", id: "API Node.js" },
    period: { en: "November 2024 - January 2025", id: "November 2024 - Januari 2025" },
    about: {
      en: "A team app for logging meals and following nutrition targets. Built its backend: profiles, meals, and daily nutrient totals.",
      id: "Aplikasi tim untuk mencatat makanan dan mengikuti target nutrisi. Membangun backend-nya: profil, makanan, dan total nutrisi harian.",
    },
    team: { en: "Team capstone", id: "Capstone tim" },
    tech: ["Node.js", "Hapi", "Firestore"],
    cardTech: ["Node.js", "JavaScript", "Firestore", "Google Cloud Platform"],
    repo: "https://github.com/rafienajwan/BiteWise-C242-PS475/tree/cloud-computing",
    media: [
      {
        src: "/assets/projects/bitewise-food-log.webp",
        width: 1920,
        height: 1200,
        alt: {
          en: "Terminal showing the BiteWise API logging grilled chicken to lunch and returning daily nutrient totals",
          id: "Terminal menampilkan API BiteWise mencatat ayam panggang ke makan siang dan menghitung total nutrisi harian",
        },
      },
    ],
    sticker: "bowl",
  },
  {
    id: "wedding",
    name: "Wedding Invitation",
    type: { en: "Next.js website", id: "Situs web Next.js" },
    period: { en: "July 2026 - September 2026", id: "Juli 2026 - September 2026" },
    about: {
      en: "A digital invitation for a real wedding, with the couple's story, event details, a gallery, and guest wishes. Built the main story screens and the read-only archive that keeps it open after the event, with one teammate.",
      id: "Undangan digital untuk pernikahan sungguhan, dengan cerita pasangan, detail acara, galeri, dan ucapan tamu. Membangun layar cerita utama dan arsip baca-saja yang membuatnya tetap bisa dibuka setelah acara, bersama satu rekan.",
    },
    team: { en: "With one teammate", id: "Bersama satu rekan" },
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"],
    repo: "https://github.com/jettt017/WeddingInvitations",
    media: [
      {
        src: "/assets/projects/wedding-main.webp",
        width: 1600,
        height: 1000,
        alt: {
          en: "Main screen of the wedding invitation on a desktop, a phone-shaped page framed by leaves and flowers",
          id: "Layar utama undangan pernikahan di desktop, halaman berbentuk ponsel berbingkai daun dan bunga",
        },
      },
    ],
    caption: { en: "The archived site, after the event", id: "Situs arsip, setelah acara" },
  },
];

export const galleryProjects = galleryIds.map((id) => {
  const project = projects.find((item) => item.id === id);
  if (!project) throw new Error(`Missing project data for "${id}".`);
  return { ...project, id };
});
export type GalleryProject = (typeof galleryProjects)[number];
