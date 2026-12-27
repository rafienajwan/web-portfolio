import type { Locale } from "@/lib/locale";

export interface Achievement {
  id: string;
  title: string;
  period: string;
  description: string;
  href?: string;
  i18n: Record<
    Locale,
    {
      title: string;
      period: string;
      description: string;
    }
  >;
}

export const achievements: Achievement[] = [
  {
    id: "google-cloud-badges",
    title: "Google Cloud Skills Boost Badges",
    period: "September 2024 - February 2025",
    description: "Completed hands-on Google Cloud learning paths and skill badges.",
    href: "https://www.cloudskillsboost.google/public_profiles/2686f6bd-874d-4263-8664-e3ef03729b83",
    i18n: {
      en: {
        title: "Google Cloud Skills Boost Badges",
        period: "September 2024 - February 2025",
        description: "Completed hands-on Google Cloud learning paths and skill badges.",
      },
      id: {
        title: "Google Cloud Skills Boost Badges",
        period: "September 2024 - Februari 2025",
        description: "Menyelesaikan jalur pembelajaran praktik dan skill badge Google Cloud.",
      },
    },
  },
  {
    id: "idcamp-backend",
    title: "IDCamp Back-End Developer Intermediate and Expert Class Awardee",
    period: "January 2025 - June 2025",
    description:
      "Selected for the Intermediate and Expert Back-End Developer scholarship classes.",
    i18n: {
      en: {
        title: "IDCamp Back-End Developer Intermediate and Expert Class Awardee",
        period: "January 2025 - June 2025",
        description:
          "Selected for the Intermediate and Expert Back-End Developer scholarship classes.",
      },
      id: {
        title: "Penerima Beasiswa IDCamp Back-End Developer Menengah & Mahir",
        period: "Januari 2025 - Juni 2025",
        description:
          "Terpilih mengikuti kelas beasiswa Back-End Developer tingkat Menengah dan Mahir.",
      },
    },
  },
  {
    id: "idcamp-data",
    title: "IDCamp Data Scientist Intermediate and Expert Class Awardee",
    period: "January 2026 - June 2026",
    description:
      "Selected for the Intermediate and Expert Data Scientist scholarship classes.",
    i18n: {
      en: {
        title: "IDCamp Data Scientist Intermediate and Expert Class Awardee",
        period: "January 2026 - June 2026",
        description:
          "Selected for the Intermediate and Expert Data Scientist scholarship classes.",
      },
      id: {
        title: "Penerima Beasiswa IDCamp Data Scientist Menengah & Mahir",
        period: "Januari 2026 - Juni 2026",
        description:
          "Terpilih mengikuti kelas beasiswa Data Scientist tingkat Menengah dan Mahir.",
      },
    },
  },
];
