import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Condensed } from "next/font/google";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexCondensed = IBM_Plex_Sans_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-plex-condensed",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Anjas | Software Engineer & Fullstack Developer",
  description:
    "Portfolio of Rafie Najwan Anjasmara (Anjas), a software engineer from Surabaya building fullstack apps, APIs, and cloud systems with React, NestJS, Laravel, and Go.",
  keywords: [
    "software engineer",
    "fullstack developer",
    "backend developer",
    "React",
    "NestJS",
    "Laravel",
    "Go",
    "Indonesia",
    "portfolio",
    "Rafie Najwan Anjasmara",
  ],
  authors: [{ name: "Rafie Najwan Anjasmara" }],
  openGraph: {
    title: "Anjas | Software Engineer & Fullstack Developer",
    description:
      "Fullstack applications, REST APIs, and cloud deployments built with React, NestJS, Laravel, Go, and Google Cloud Platform.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    // TODO: switch back to "summary_large_image" once an OG image and metadataBase exist.
    card: "summary",
    title: "Anjas | Software Engineer & Fullstack Developer",
    description:
      "Fullstack applications, REST APIs, and cloud deployments built with React, NestJS, Laravel, Go, and Google Cloud Platform.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light"){document.documentElement.dataset.theme=t;}else{document.documentElement.dataset.theme="light";}}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`scroll-smooth ${plexSans.variable} ${plexCondensed.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
