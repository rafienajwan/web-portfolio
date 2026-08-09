export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
  bullets: string[];
  tags: string[];
  type: "internship" | "program";
}

export const experiences: Experience[] = [
  {
    id: "kamar-pelajar",
    role: "Backend Developer Intern",
    company: "Kamar Pelajar",
    period: "January 2025 - February 2026",
    description:
      "Backend internship for a coworking-space room-management platform.",
    bullets: [
      "Developed core room-management APIs using Go and the Gin framework.",
      "Collaborated with the Research Team to turn room-management requirements into backend endpoints.",
    ],
    tags: ["Go", "Gin", "RESTful API"],
    type: "internship",
  },
  {
    id: "flyhigh",
    role: "Backend Developer Intern",
    company: "FlyHigh Sinergi Indonesia",
    period: "March 2025 - June 2025",
    description:
      "Backend internship for a welder career platform built with Laravel and MySQL.",
    bullets: [
      "Built APIs for JWT authentication, user and certification data, company models and routes, job vacancy controllers, and seeders.",
      "Implemented role-based access for welder, administrator, and guest workflows.",
      "Ran functional tests across the platform's backend flows.",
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
      "Cloud Computing learning program and BiteWise capstone project.",
    bullets: [
      "Selected as one of 4,636 participants from more than 45,000 applicants and completed the program ahead of schedule.",
      "Earned five-star ratings on all Dicoding submissions.",
      "Integrated machine-learning models into a Node.js and Hapi backend, then deployed APIs and cloud infrastructure to Google Cloud Platform for BiteWise.",
    ],
    tags: ["Node.js", "Hapi", "Google Cloud Platform"],
    type: "program",
  },
];
