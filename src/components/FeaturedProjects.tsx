import ProjectShowcase from "./ProjectShowcase";
import { projects } from "@/data/projects";

export default function FeaturedProjects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative w-full py-10 sm:py-14"
    >
      <ProjectShowcase projects={projects} />
    </section>
  );
}
