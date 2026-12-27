import type { Metadata } from "next";
import AllProjects from "@/components/AllProjects";
import BackToTop from "@/components/BackToTop";
import Contact from "@/components/Contact";
import Navbar from "@/components/Navbar";
import PetalArcBackdrop from "@/components/PetalArcBackdrop";
import { projects } from "@/data/projects";

const title = "All projects | Anjas";
const names = new Intl.ListFormat("en").format(projects.map(({ name }) => name));
const description = `${names}: projects by Rafie Najwan Anjasmara, a software engineer from Surabaya. Each one links to its code on GitHub.`;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description },
};

export default function ProjectsPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <PetalArcBackdrop />
      <Navbar onHome={false} />
      <main data-i18n-stage="" className="relative z-10">
        <AllProjects />
      </main>
      <Contact />
      <BackToTop />
    </div>
  );
}
