import SectionContainer from "./SectionContainer";
import SectionHeading from "./SectionHeading";
import ProjectCard from "./ProjectCard";
import { projects } from "@/data/projects";

export default function FeaturedProjects() {
  const featured = projects.filter((p) => p.featured);

  return (
    <div className="bg-[#111827]" id="projects">
      <SectionContainer>
        <SectionHeading
          title="Featured Projects"
          subtitle="Selected work from academic, program, and independent projects."
        />

        <div className="grid gap-5 md:grid-cols-2">
          {featured.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
      </SectionContainer>
    </div>
  );
}
