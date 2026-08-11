import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import WorkAreas from "@/components/WorkAreas";
import FeaturedProjects from "@/components/FeaturedProjects";
import ExperienceAndAchievements from "@/components/ExperienceAndAchievements";
import CurrentFocus from "@/components/CurrentFocus";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <div id="now">
          <CurrentFocus />
          <WorkAreas />
        </div>
        <FeaturedProjects />
        <ExperienceAndAchievements />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
