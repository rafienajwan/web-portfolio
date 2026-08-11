import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import FeaturedProjects from "@/components/FeaturedProjects";
import ExperienceAndAchievements from "@/components/ExperienceAndAchievements";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <ExperienceAndAchievements />
        <FeaturedProjects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
