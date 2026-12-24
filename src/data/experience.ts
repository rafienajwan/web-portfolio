import type { Locale } from "@/lib/locale";

export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
  bullets: string[];
  tags: string[];
  type: "employment" | "internship" | "program";
  i18n: Record<
    Locale,
    {
      role: string;
      company: string;
      period: string;
      description: string;
      bullets: string[];
    }
  >;
}

export const experiences: Experience[] = [
  {
    id: "kerjabaik",
    role: "Fullstack Developer",
    company: "Kerjabaik.ai · Contract",
    period: "December 2026 - Present",
    description:
      "Engaged on a contract basis to deliver fullstack web features and backend services alongside the product engineering team.",
    bullets: [],
    tags: ["Contract"],
    type: "employment",
    i18n: {
      en: {
        role: "Fullstack Developer",
        company: "Kerjabaik.ai · Contract",
        period: "December 2026 - Present",
        description:
          "Engaged on a contract basis to deliver fullstack web features and backend services alongside the product engineering team.",
        bullets: [],
      },
      id: {
        role: "Fullstack Developer",
        company: "Kerjabaik.ai · Kontrak",
        period: "Desember 2026 - Sekarang",
        description:
          "Berkontribusi secara kontrak bersama tim engineering produk dalam pengembangan fitur web fullstack dan layanan backend.",
        bullets: [],
      },
    },
  },
  {
    id: "blacknova",
    role: "Software Engineer",
    company: "BlackNovaAI Solutions · Contract",
    period: "October 2026 - Present",
    description:
      "Engineered and launched Medini CRM end to end for multi-branch clinic operations in production.",
    bullets: [
      "To consolidate fragmented scheduling, clinical records, and billing workflows across clinic branches, built and launched Medini CRM across 20 modules (NestJS, React, MySQL) uniting appointments, clinical notes, billing, and inventory in one platform.",
      "To prevent cross-branch scheduling conflicts, designed and shipped an HQ-managed automated WhatsApp booking workflow, enabling patients to schedule visits across clinic branches without double bookings.",
      "To strengthen tenant isolation and release reliability, remediated 17 high-risk security findings across branch boundaries and structured deployments around 2,200+ automated tests.",
    ],
    tags: ["NestJS", "React", "MySQL"],
    type: "employment",
    i18n: {
      en: {
        role: "Software Engineer",
        company: "BlackNovaAI Solutions · Contract",
        period: "October 2026 - Present",
        description:
          "Engineered and launched Medini CRM end to end for multi-branch clinic operations in production.",
        bullets: [
          "To consolidate fragmented scheduling, clinical records, and billing workflows across clinic branches, built and launched Medini CRM across 20 modules (NestJS, React, MySQL) uniting appointments, clinical notes, billing, and inventory in one platform.",
          "To prevent cross-branch scheduling conflicts, designed and shipped an HQ-managed automated WhatsApp booking workflow, enabling patients to schedule visits across clinic branches without double bookings.",
          "To strengthen tenant isolation and release reliability, remediated 17 high-risk security findings across branch boundaries and structured deployments around 2,200+ automated tests.",
        ],
      },
      id: {
        role: "Software Engineer",
        company: "BlackNovaAI Solutions · Kontrak",
        period: "Oktober 2026 - Sekarang",
        description:
          "Mengembangkan dan meluncurkan Medini CRM secara menyeluruh untuk mendukung operasional klinik multi-cabang di lingkungan produksi.",
        bullets: [
          "Untuk menyatukan proses penjadwalan, rekam medis, dan penagihan yang sebelumnya terpisah antar cabang, membangun dan meluncurkan Medini CRM sebanyak 20 modul (NestJS, React, MySQL) yang mengintegrasikan janji temu, catatan klinis, tagihan, dan inventaris dalam satu sistem.",
          "Untuk menghindari bentrok jadwal pasien lintas cabang, merancang dan menerapkan alur WhatsApp booking otomatis yang dikelola kantor pusat sehingga pasien dapat melakukan reservasi di berbagai cabang tanpa jadwal ganda.",
          "Untuk menjamin isolasi data antar cabang serta keandalan rilis, menyelesaikan 17 temuan keamanan berisiko tinggi dan menata ulang proses deployment berbasis 2.200+ pengujian otomatis.",
        ],
      },
    },
  },
  {
    id: "kamar-pelajar",
    role: "Backend Developer",
    company: "Kamar Pelajar",
    period: "January 2025 - December 2025",
    description:
      "Developed backend room-management services supporting a coworking-space platform.",
    bullets: [
      "Collaborated with the IT Research Team to evaluate technical feasibility and shape new product initiatives for the coworking-space platform.",
      "To support daily space operations inside the core Ruang module, built and delivered room-management CRUD APIs using Go and Gin for consistent, maintainable data handling.",
    ],
    tags: ["Go", "Gin", "REST APIs"],
    type: "employment",
    i18n: {
      en: {
        role: "Backend Developer",
        company: "Kamar Pelajar",
        period: "January 2025 - December 2025",
        description:
          "Developed backend room-management services supporting a coworking-space platform.",
        bullets: [
          "Collaborated with the IT Research Team to evaluate technical feasibility and shape new product initiatives for the coworking-space platform.",
          "To support daily space operations inside the core Ruang module, built and delivered room-management CRUD APIs using Go and Gin for consistent, maintainable data handling.",
        ],
      },
      id: {
        role: "Backend Developer",
        company: "Kamar Pelajar",
        period: "Januari 2025 - Desember 2025",
        description:
          "Mengembangkan layanan backend manajemen ruangan untuk mendukung operasional platform coworking-space.",
        bullets: [
          "Berkolaborasi dengan tim IT Research dalam mengevaluasi kelayakan teknis serta mematangkan konsep produk baru bagi platform coworking-space.",
          "Untuk mendukung operasional pengelolaan ruang pada modul utama Ruang, membangun API CRUD manajemen ruangan menggunakan Go dan Gin secara terstruktur dan konsisten.",
        ],
      },
    },
  },
  {
    id: "flyhigh",
    role: "Backend Developer",
    company: "FlyHigh Sinergi Indonesia",
    period: "March 2025 - June 2025",
    description:
      "Engineered the Laravel and MySQL backend for a career platform serving certified welders and employers.",
    bullets: [
      "To establish a clean data foundation for applicants, employers, and certifications, partnered with the Zenith Team to design the relational database schema and Entity-Relationship Diagram.",
      "To enable secure multi-role access and recruitment workflows, developed Laravel REST APIs covering JWT authentication, role-based access control, certification records, company profiles, job vacancies, and database seeders.",
      "To ensure readiness prior to delivery, executed functional testing across all core backend modules so frontend integration proceeded reliably.",
    ],
    tags: ["Laravel", "MySQL", "JWT", "Role-Based Access"],
    type: "internship",
    i18n: {
      en: {
        role: "Backend Developer",
        company: "FlyHigh Sinergi Indonesia",
        period: "March 2025 - June 2025",
        description:
          "Engineered the Laravel and MySQL backend for a career platform serving certified welders and employers.",
        bullets: [
          "To establish a clean data foundation for applicants, employers, and certifications, partnered with the Zenith Team to design the relational database schema and Entity-Relationship Diagram.",
          "To enable secure multi-role access and recruitment workflows, developed Laravel REST APIs covering JWT authentication, role-based access control, certification records, company profiles, job vacancies, and database seeders.",
          "To ensure readiness prior to delivery, executed functional testing across all core backend modules so frontend integration proceeded reliably.",
        ],
      },
      id: {
        role: "Backend Developer",
        company: "FlyHigh Sinergi Indonesia",
        period: "Maret 2025 - Juni 2025",
        description:
          "Merancang dan membangun backend berbasis Laravel serta MySQL untuk platform karier khusus tenaga welder bersertifikasi.",
        bullets: [
          "Untuk membangun fondasi data pelamar, perusahaan, dan sertifikasi yang terstruktur, bekerja sama dengan tim Zenith merancang skema database relasional serta Entity-Relationship Diagram (ERD).",
          "Untuk mendukung akses multi-peran dan alur rekrutmen yang aman, mengembangkan REST API Laravel mencakup autentikasi JWT, kontrol akses berbasis peran, manajemen sertifikasi, profil perusahaan, lowongan kerja, dan database seeder.",
          "Untuk memastikan kesiapan sebelum serah terima, menjalankan pengujian fungsional di seluruh modul inti backend sehingga integrasi antarmuka berjalan lancar.",
        ],
      },
    },
  },
  {
    id: "bangkit",
    role: "Cloud Computing Cohort",
    company: "Bangkit Academy",
    period: "September 2024 - January 2025",
    description:
      "Completed the MSIB Batch 7 Cloud Computing curriculum and deployed the BiteWise capstone backend.",
    bullets: [
      "Selected among 4,636 participants from more than 45,000 applicants; maintained Ahead of Schedule standing and earned five-star ratings across all Dicoding submissions.",
      "To bring machine-learning nutrition predictions to end users in the BiteWise capstone, integrated ML models into a Node.js and Hapi backend and deployed the live APIs and cloud infrastructure on Google Cloud Platform.",
    ],
    tags: ["Node.js", "Hapi", "Google Cloud Platform"],
    type: "program",
    i18n: {
      en: {
        role: "Cloud Computing Cohort",
        company: "Bangkit Academy",
        period: "September 2024 - January 2025",
        description:
          "Completed the MSIB Batch 7 Cloud Computing curriculum and deployed the BiteWise capstone backend.",
        bullets: [
          "Selected among 4,636 participants from more than 45,000 applicants; maintained Ahead of Schedule standing and earned five-star ratings across all Dicoding submissions.",
          "To bring machine-learning nutrition predictions to end users in the BiteWise capstone, integrated ML models into a Node.js and Hapi backend and deployed the live APIs and cloud infrastructure on Google Cloud Platform.",
        ],
      },
      id: {
        role: "Cloud Computing Cohort",
        company: "Bangkit Academy",
        period: "September 2024 - Januari 2025",
        description:
          "Menyelesaikan jalur pembelajaran Cloud Computing MSIB Batch 7 serta mendeploy backend proyek capstone BiteWise.",
        bullets: [
          "Terpilih sebagai salah satu dari 4.636 peserta dari lebih dari 45.000 pendaftar, mempertahankan status Ahead of Schedule, dan meraih penilaian bintang lima pada seluruh submission Dicoding.",
          "Untuk menghadirkan prediksi nutrisi berbasis machine learning bagi pengguna BiteWise, mengintegrasikan model ML ke dalam backend Node.js dan Hapi serta mendeploy API dan infrastruktur cloud di Google Cloud Platform.",
        ],
      },
    },
  },
];
