import SectionContainer from "./SectionContainer";
import SectionHeading from "./SectionHeading";
import ProjectCard from "./ProjectCard";
import { projects } from "@/data/projects";

export default function FeaturedProjects() {
  const featured = projects.filter((p) => p.featured);

  return (
    <div className="bg-canvas">
      <SectionContainer id="projects">
        <SectionHeading
          index="02"
          eyebrow="Selected work"
          title="Built with a clear job to do."
          subtitle="Backend and cloud projects with public repositories, concrete implementation details, and documented technical scope."
        />

        <div className="grid items-start gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-x-12 lg:gap-y-20">
          {featured.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </SectionContainer>
    </div>
  );
}
