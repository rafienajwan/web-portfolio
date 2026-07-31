import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jasss | Backend & Cloud Developer",
  description:
    "Portfolio of Jasss, a backend-focused developer from Indonesia building reliable APIs, cloud-ready services, and dependable systems.",
  keywords: [
    "backend developer",
    "cloud engineer",
    "API development",
    "Indonesia",
    "portfolio",
    "Rafie Najwan Anjasmara",
  ],
  authors: [{ name: "Rafie Najwan Anjasmara" }],
  openGraph: {
    title: "Jasss | Backend & Cloud Developer",
    description:
      "Backend-focused portfolio covering APIs, cloud deployment, databases, and systems engineering projects.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jasss | Backend & Cloud Developer",
    description:
      "Backend-focused portfolio covering APIs, cloud deployment, databases, and systems engineering projects.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased">{children}</body>
    </html>
  );
}
