import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { DESK_OBJECTS } from "@/data/desk";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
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
    // The picture is app/opengraph-image.jpg. Vercel fills in the site address for it;
    // any other host needs metadataBase set to the public address.
    card: "summary_large_image",
    title: "Anjas | Software Engineer & Fullstack Developer",
    description:
      "Fullstack applications, REST APIs, and cloud deployments built with React, NestJS, Laravel, Go, and Google Cloud Platform.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const initScript = `(function(){document.documentElement.dataset.js="";if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="loading";try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=(t==="dark"||t==="light")?t:"light";var l=localStorage.getItem("portfolio-locale");if(l==="id"||l==="en"){document.documentElement.dataset.locale=l;document.documentElement.lang=l;}if(document.documentElement.dataset.intro&&location.pathname==="/")${JSON.stringify(DESK_OBJECTS)}.forEach(function(n){var k=document.createElement("link");k.rel="preload";k.as="image";k.type="image/webp";k.href="/assets/desk/"+n+"-"+document.documentElement.dataset.theme+".webp";document.head.appendChild(k);});}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-locale="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`scroll-smooth ${plusJakarta.variable} ${bricolage.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
