import PetalArcBackdrop from "@/components/PetalArcBackdrop";
import Navbar from "@/components/Navbar";
import Opening from "@/components/Opening";
import Hero from "@/components/Hero";
import About from "@/components/About";
import WorkExperience from "@/components/WorkExperience";
import Badges from "@/components/Badges";
import FeaturedProjects from "@/components/FeaturedProjects";
import Contact from "@/components/Contact";
import BackToTop from "@/components/BackToTop";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <PetalArcBackdrop />
      <Navbar />
      <main data-i18n-stage="" className="relative z-10">
        <Opening />
        <Hero />
        <FeaturedProjects />
        <WorkExperience />
        <Badges />
        <About />
      </main>
      <Contact />
      <BackToTop />
    </div>
  );
}
