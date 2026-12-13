import Reveal from "./Reveal";
import ProjectShowcase from "./ProjectShowcase";
import { projects } from "@/data/projects";

export default function FeaturedProjects() {
  const featured = projects.filter((p) => p.featured);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative w-full py-10 sm:py-14"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        <Reveal>
          <ProjectShowcase projects={featured} />
        </Reveal>
      </div>
    </section>
  );
}
