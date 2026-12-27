import ProjectShowcase from "./ProjectShowcase";
import { galleryProjects } from "@/data/projects";

export default function FeaturedProjects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative w-full py-10 sm:py-14"
    >
      <ProjectShowcase projects={galleryProjects} />
    </section>
  );
}
