import type { Locale } from "@/lib/locale";

export type ProjectId = "medic" | "orchestrator" | "bitewise" | "floou";

/** A real capture from the running project, stored under /public/assets/projects. */
export interface ProjectMedia {
  src: string;
  width: number;
  height: number;
  alt: Record<Locale, string>;
}

export interface Project {
  id: ProjectId;
  name: string;
  tech: string[];
  repo: string;
  /** Without captures, the card shows the project's system outline instead. */
  media?: ProjectMedia[];
  /** Shown under the captures when someone else made what they show. */
  mediaCredit?: Record<Locale, string>;
}

export interface OutlineNode {
  role: string;
  tech: string;
}

export interface ProjectOutline {
  nodes: [OutlineNode, OutlineNode, OutlineNode];
  note?: string;
}

// Each outline restates facts from the project's tech list; nothing here is invented.
export const projectOutlines: Record<ProjectId, ProjectOutline> = {
  medic: {
    nodes: [
      { role: "UI", tech: "Inertia.js, Vue.js" },
      { role: "App", tech: "Laravel 12, Jetstream" },
      { role: "Data", tech: "PostgreSQL" },
    ],
  },
  orchestrator: {
    nodes: [
      { role: "Controller", tech: "FastAPI" },
      { role: "Workers", tech: "Docker SDK" },
      { role: "Services", tech: "Containers" },
    ],
    note: "Also uses Redis, Nginx, and Docker Compose",
  },
  bitewise: {
    nodes: [
      { role: "Client", tech: "Capstone app" },
      { role: "API", tech: "Node.js" },
      { role: "Data", tech: "Firestore" },
    ],
    note: "Built for Google Cloud Platform",
  },
  floou: {
    nodes: [
      { role: "Client", tech: "API consumers" },
      { role: "API", tech: "Laravel 12, Sanctum" },
      { role: "Data", tech: "MySQL" },
    ],
  },
};

/** Strongest first: the first project opens the gallery. */
export const projects: Project[] = [
  {
    id: "medic",
    name: "Medic E-Commerce",
    tech: ["Laravel 12", "Inertia.js", "Vue.js", "PostgreSQL", "Jetstream", "Sanctum"],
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
  },
  {
    id: "orchestrator",
    name: "Mini Orchestrator",
    tech: ["Python 3.12", "FastAPI", "Docker SDK", "Redis", "Docker Compose", "Nginx"],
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
  },
  {
    id: "bitewise",
    name: "BiteWise",
    tech: ["Node.js", "JavaScript", "Firestore", "Google Cloud Platform"],
    repo: "https://github.com/rafienajwan/BiteWise-C242-PS475",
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
  },
  {
    id: "floou",
    name: "Floou API",
    tech: ["Laravel 12", "PHP", "Laravel Sanctum", "MySQL", "RESTful API"],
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
    mediaCredit: { en: "Web client by the Floou team", id: "Klien web oleh tim Floou" },
  },
];
