import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anjas | Backend Developer",
  description:
    "Portfolio of Rafie Najwan Anjasmara, a backend developer from Surabaya working with REST APIs, databases, and Google Cloud Platform.",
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
    title: "Anjas | Backend Developer",
    description:
      "Backend development experience and projects across REST APIs, databases, and cloud deployment.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anjas | Backend Developer",
    description:
      "Backend development experience and projects across REST APIs, databases, and cloud deployment.",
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
