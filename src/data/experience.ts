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
          "Building web features with the product team, from the screens people use to the services behind them.",
        bullets: [],
      },
      id: {
        role: "Fullstack Developer",
        company: "Kerjabaik.ai · Kontrak",
        period: "Desember 2026 - Sekarang",
        description:
          "Mengerjakan fitur web bersama tim produk, dari tampilan yang dipakai pengguna sampai layanan di baliknya.",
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
          "Building Medini CRM with a small team: bookings, patient records, and billing for a multi-branch clinic.",
        bullets: [
          "Built the doctor-to-counter flow the clinic asked for, so finished treatments reach the cashier ready to bill.",
          "For patients who visit different branches, built shared records and booking checks that help staff recognize them and spot double bookings.",
          "Developed a staff chat assistant to cut manual entry: it imports Excel schedules and books appointments, asking for confirmation before saving.",
        ],
      },
      id: {
        role: "Software Engineer",
        company: "BlackNovaAI Solutions · Kontrak",
        period: "Oktober 2026 - Sekarang",
        description:
          "Membangun Medini CRM bersama tim kecil: janji temu, data pasien, dan tagihan untuk klinik multi-cabang.",
        bullets: [
          "Membangun alur dari dokter ke kasir sesuai permintaan klinik, sehingga perawatan yang selesai langsung siap ditagih.",
          "Untuk pasien yang datang ke cabang berbeda, membangun data bersama dan pengecekan jadwal agar staf mengenali mereka dan melihat jadwal bentrok.",
          "Mengembangkan asisten chat staf untuk mengurangi input manual: mengimpor jadwal Excel dan membuat janji temu, dengan konfirmasi sebelum disimpan.",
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
        company: "FlyHigh Sinergi Indonesia · Internship",
        period: "March 2025 - June 2025",
        description:
          "Part of the team behind a career platform for welders, handling jobs, certification, and sign-in.",
        bullets: [
          "Built job listings and certification programs for welders looking for work, who can apply online and see whether they were accepted.",
          "Set up one sign-in with separate admin access, ready for the teammates building the screens to connect across the website.",
        ],
      },
      id: {
        role: "Backend Developer",
        company: "FlyHigh Sinergi Indonesia · Magang",
        period: "Maret 2025 - Juni 2025",
        description:
          "Bagian dari tim platform karier untuk welder, menangani lowongan kerja, sertifikasi, dan login.",
        bullets: [
          "Membangun lowongan kerja dan program sertifikasi untuk welder yang mencari pekerjaan, tempat mereka mendaftar online dan melihat apakah diterima.",
          "Menyiapkan satu sistem login dengan akses admin terpisah, siap dihubungkan ke seluruh website oleh rekan tim yang mengerjakan tampilan.",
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
        description:
          "Backend work on a service for planning group events.",
        bullets: [
          "Built the event service groups needed to plan activities, so organizers can create, list, change, and remove events with dates and a repeat schedule.",
          "Designed how events and their sessions are stored, with times and participant limits, giving the team a shared base and sample data to build on.",
        ],
      },
      id: {
        role: "Backend Developer",
        company: "Kamar Pelajar · Magang",
        period: "Januari 2025 - Maret 2025",
        description:
          "Pengembangan backend untuk layanan perencanaan acara kelompok.",
        bullets: [
          "Membangun layanan acara yang dibutuhkan grup untuk merencanakan kegiatan, sehingga penyelenggara bisa membuat, melihat, mengubah, dan menghapus acara beserta tanggal dan jadwal berulangnya.",
          "Merancang penyimpanan acara dan sesinya, lengkap dengan waktu dan batas peserta, sehingga tim punya dasar bersama dan data contoh untuk melanjutkan pekerjaan.",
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
          "Completed MSIB Batch 7 Cloud Computing and built the Google Cloud backend of BiteWise, a team nutrition app.",
        bullets: [
          "Built the system that logs meals for the app, helping people manage what they eat with goals suggested by teammates' models.",
          "Selected as one of 4,636 from more than 45,000 applicants, then finished ahead of schedule with five stars on every project.",
        ],
      },
      id: {
        role: "Cloud Computing Cohort",
        company: "Bangkit Academy",
        period: "September 2024 - Januari 2025",
        description:
          "Menyelesaikan Cloud Computing MSIB Batch 7 dan membangun backend Google Cloud untuk BiteWise, aplikasi nutrisi buatan tim.",
        bullets: [
          "Membangun sistem pencatat makanan untuk aplikasi itu, membantu orang mengatur makanannya dengan target dari model buatan rekan tim.",
          "Terpilih sebagai satu dari 4.636 peserta dari lebih dari 45.000 pendaftar, lalu selesai lebih cepat dengan bintang lima di semua tugas.",
        ],
      },
    },
  },
];
