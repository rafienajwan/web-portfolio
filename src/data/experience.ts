import type { Locale } from "@/lib/locale";

interface ExperienceText {
  role: string;
  company: string;
  period: string;
  description: string;
  /** Most important first: only the first two show until the visitor asks for more. */
  bullets: string[];
}

export interface Experience {
  id: string;
  tags: string[];
  i18n: Record<Locale, ExperienceText>;
}

export const experiences: Experience[] = [
  {
    id: "kerjabaik",
    tags: [],
    i18n: {
      en: {
        role: "Fullstack Developer",
        company: "Kerjabaik.ai · Contract",
        period: "December 2026 - Present",
        description:
          "Building fullstack web features and backend services with the product engineering team.",
        bullets: [],
      },
      id: {
        role: "Fullstack Developer",
        company: "Kerjabaik.ai · Kontrak",
        period: "Desember 2026 - Sekarang",
        description:
          "Mengerjakan fitur web fullstack dan layanan backend bersama tim engineering produk.",
        bullets: [],
      },
    },
  },
  {
    id: "blacknova",
    tags: ["NestJS", "React", "MySQL"],
    i18n: {
      en: {
        role: "Software Engineer",
        company: "BlackNovaAI Solutions · Contract",
        period: "October 2026 - Present",
        description:
          "Built Medini CRM end to end and launched it into production for multi-branch clinic operations.",
        bullets: [
          "Replaced separate scheduling, records, and billing workflows with one platform: 23 modules for appointments, clinical notes, billing, and inventory.",
          "Designed the automated WhatsApp booking flow that head office manages, so patients can book across branches with double-booking checks.",
          "Worked on 27 security findings, 8 of them critical or high, including data isolation between branches. All 8 are closed, and releases are structured around 10,000+ automated tests.",
        ],
      },
      id: {
        role: "Software Engineer",
        company: "BlackNovaAI Solutions · Kontrak",
        period: "Oktober 2026 - Sekarang",
        description:
          "Membangun Medini CRM secara menyeluruh dan meluncurkannya ke produksi untuk operasional klinik multi-cabang.",
        bullets: [
          "Menggantikan alur penjadwalan, rekam medis, dan penagihan yang terpisah dengan satu platform: 23 modul untuk janji temu, catatan klinis, tagihan, dan inventaris.",
          "Merancang alur WhatsApp booking otomatis yang dikelola kantor pusat, sehingga pasien bisa reservasi lintas cabang dengan pengecekan jadwal ganda.",
          "Menangani 27 temuan keamanan, 8 di antaranya kritis atau tinggi, termasuk isolasi data antar cabang. Kedelapannya sudah ditutup, dan rilis ditata berbasis 10.000+ pengujian otomatis.",
        ],
      },
    },
  },
  {
    id: "flyhigh",
    tags: ["Laravel", "MySQL", "JWT", "Role-Based Access"],
    i18n: {
      en: {
        role: "Backend Developer",
        company: "FlyHigh Sinergi Indonesia",
        period: "March 2025 - June 2025",
        description: "Backend for a career platform that serves certified welders and employers.",
        bullets: [
          "Built Laravel REST APIs for JWT authentication, role-based access, certification records, company profiles, and job vacancies.",
          "Designed the relational schema and ERD with the Zenith Team, covering applicants, employers, and certifications.",
          "Ran functional tests across all core backend modules before frontend integration.",
        ],
      },
      id: {
        role: "Backend Developer",
        company: "FlyHigh Sinergi Indonesia",
        period: "Maret 2025 - Juni 2025",
        description: "Backend untuk platform karier bagi welder bersertifikasi dan perusahaan.",
        bullets: [
          "Membangun REST API Laravel untuk autentikasi JWT, akses berbasis peran, data sertifikasi, profil perusahaan, dan lowongan kerja.",
          "Merancang skema relasional dan ERD bersama tim Zenith, mencakup pelamar, perusahaan, dan sertifikasi.",
          "Menjalankan pengujian fungsional di seluruh modul inti backend sebelum integrasi frontend.",
        ],
      },
    },
  },
  {
    id: "kamar-pelajar",
    tags: ["Go", "REST APIs"],
    i18n: {
      en: {
        role: "Backend Developer",
        company: "Kamar Pelajar · Internship",
        period: "January 2025 - March 2025",
        description: "Backend for room management on a coworking-space platform.",
        bullets: [
          "Built the room-management APIs for Ruang, the platform's core module, in Go.",
          "Worked with the IT Research Team on the technical feasibility of new product ideas.",
        ],
      },
      id: {
        role: "Backend Developer",
        company: "Kamar Pelajar · Magang",
        period: "Januari 2025 - Maret 2025",
        description: "Backend manajemen ruangan untuk platform coworking-space.",
        bullets: [
          "Membangun API manajemen ruangan untuk Ruang, modul inti platform, dengan Go.",
          "Bekerja dengan tim IT Research menilai kelayakan teknis ide produk baru.",
        ],
      },
    },
  },
  {
    id: "bangkit",
    tags: ["Node.js", "Hapi", "Google Cloud Platform"],
    i18n: {
      en: {
        role: "Cloud Computing Cohort",
        company: "Bangkit Academy",
        period: "September 2024 - January 2025",
        description:
          "Completed the MSIB Batch 7 Cloud Computing track and deployed the BiteWise capstone backend.",
        bullets: [
          "One of 4,636 participants selected from more than 45,000 applicants. Kept Ahead of Schedule standing and earned five stars on every Dicoding submission.",
          "Connected machine-learning nutrition predictions to a Node.js and Hapi backend, then deployed the APIs on Google Cloud Platform.",
        ],
      },
      id: {
        role: "Cloud Computing Cohort",
        company: "Bangkit Academy",
        period: "September 2024 - Januari 2025",
        description:
          "Menyelesaikan jalur Cloud Computing MSIB Batch 7 dan mendeploy backend capstone BiteWise.",
        bullets: [
          "Satu dari 4.636 peserta terpilih dari lebih dari 45.000 pendaftar. Menjaga status Ahead of Schedule dan meraih bintang lima di semua submission Dicoding.",
          "Menghubungkan prediksi nutrisi machine learning ke backend Node.js dan Hapi, lalu mendeploy API-nya di Google Cloud Platform.",
        ],
      },
    },
  },
];
