import PetalArcBackdrop from "@/components/PetalArcBackdrop";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import ExperienceAndAchievements from "@/components/ExperienceAndAchievements";
import FeaturedProjects from "@/components/FeaturedProjects";
import Contact from "@/components/Contact";
import BackToTop from "@/components/BackToTop";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <PetalArcBackdrop />
      <Navbar />
      <main data-i18n-stage="" className="relative z-10">
        <Hero />
        <About />
        <ExperienceAndAchievements />
        <FeaturedProjects />
      </main>
      <Contact />
      <BackToTop />
    </div>
  );
}
