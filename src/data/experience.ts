export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
  bullets: string[];
  tags: string[];
  type: "employment" | "internship" | "program";
}

export const experiences: Experience[] = [
  {
    id: "kerjabaik",
    role: "Fullstack Developer",
    company: "Kerjabaik.ai · Contract",
    period: "December 2026 - Present",
    description: "Fullstack product engineering on a contract basis.",
    bullets: [],
    tags: ["Contract"],
    type: "employment",
  },
  {
    id: "blacknova",
    role: "Software Engineer",
    company: "BlackNovaAI Solutions · Contract",
    period: "October 2026 - Present",
    description:
      "End-to-end engineering for Medini CRM, a multi-branch clinic platform running live in production.",
    bullets: [
      "Built and launched Medini CRM across 20 modules (NestJS, React, MySQL), bringing appointments, clinical notes, billing, and inventory into one system for multi-branch clinics.",
      "Shipped an automated WhatsApp booking flow managed from HQ, letting patients schedule across clinic branches without double bookings.",
      "Resolved 17 high-risk security findings to keep branch data isolated and rebuilt releases around 2,200+ automated tests so deployments stay reliable.",
    ],
    tags: ["NestJS", "React", "MySQL"],
    type: "employment",
  },
  {
    id: "kamar-pelajar",
    role: "Backend Developer",
    company: "Kamar Pelajar",
    period: "January 2025 - December 2025",
    description:
      "Backend development for a coworking-space platform's room-management product.",
    bullets: [
      "Collaborated with the IT Research Team to explore and develop new product ideas for a coworking-space platform.",
      "Developed core room-management CRUD APIs using Go and Gin for the platform's main Ruang module.",
    ],
    tags: ["Go", "Gin", "REST APIs"],
    type: "employment",
  },
  {
    id: "flyhigh",
    role: "Backend Developer",
    company: "FlyHigh Sinergi Indonesia",
    period: "March 2025 - June 2025",
    description:
      "Backend development for a welder-focused career platform built with Laravel and MySQL.",
    bullets: [
      "Collaborated with the Zenith Team and designed the platform's database schema and Entity-Relationship Diagram.",
      "Developed REST APIs for JWT authentication, role-based access, user and certification management, company data, route management, job vacancies, and database seeders.",
      "Completed functional testing across the platform's core backend modules before delivery.",
    ],
    tags: ["Laravel", "MySQL", "JWT", "Role-Based Access"],
    type: "internship",
  },
  {
    id: "bangkit",
    role: "Cloud Computing Cohort",
    company: "Bangkit Academy",
    period: "September 2024 - January 2025",
    description:
      "Cloud Computing learning path in MSIB Batch 7, including the BiteWise capstone project.",
    bullets: [
      "Selected as one of 4,636 participants from more than 45,000 applicants and maintained Ahead of Schedule status.",
      "Earned five-star ratings on all Dicoding submissions throughout the program.",
      "Integrated machine-learning models into a Node.js and Hapi backend, then deployed APIs and cloud infrastructure to Google Cloud Platform for BiteWise.",
    ],
    tags: ["Node.js", "Hapi", "Google Cloud Platform"],
    type: "program",
  },
];
