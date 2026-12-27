import DeskObject from "./DeskObject";
import ProjectShowcase from "./ProjectShowcase";
import { galleryProjects } from "@/data/projects";

export default function FeaturedProjects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative w-full py-10 sm:py-14"
    >
      <DeskObject name="drive" side="right" down={0.42} width={230} tilt={-30} />
      <DeskObject name="headphones" side="left" down={0.9} width={250} />
      <DeskObject name="headphones" left="14.5%" down={0.955} width={120} tilt={-6} />
      <ProjectShowcase projects={galleryProjects} />
    </section>
  );
}
