import SectionContainer from "./SectionContainer";
import SectionHeading from "./SectionHeading";
import ProjectCard from "./ProjectCard";
import { projects } from "@/data/projects";

export default function FeaturedProjects() {
  const featured = projects.filter((p) => p.featured);

  return (
    <div className="border-y border-line bg-surface-low">
      <SectionContainer id="projects">
        <SectionHeading
          title="Featured Projects"
          subtitle="Selected work from academic, program, and independent projects."
        />

        <div className="grid items-stretch gap-6 md:grid-cols-2">
          {featured.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </SectionContainer>
    </div>
  );
}
