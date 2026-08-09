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
          index="02"
          eyebrow="Selected work"
          title="Built with a clear job to do."
          subtitle="Backend and cloud projects with public repositories, concrete implementation details, and documented technical scope."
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
