import { Braces, Cloud, Lightbulb } from "lucide-react";
import SectionContainer from "./SectionContainer";

const principles = [
  {
    title: "Backend First",
    description:
      "Robust API endpoints, efficient queries, maintainable structure, and clean code principles.",
    icon: Braces,
  },
  {
    title: "Cloud-Aware",
    description:
      "Containerized deployment, infrastructure as code, and optimized cloud architectures.",
    icon: Cloud,
  },
  {
    title: "Product-Minded",
    description:
      "Understanding the business problems to implement technical solutions that scale along with user workflows.",
    icon: Lightbulb,
  },
];

export default function About() {
  return (
    <div className="bg-canvas" id="about">
      <SectionContainer>
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <div className="max-w-xl">
            <p className="mb-3 text-[11px] font-semibold uppercase text-action">
              Engineering principles
            </p>
            <h2 className="text-2xl font-semibold leading-tight text-foreground sm:text-[28px]">
              How I Work
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-foreground-muted sm:text-[15px]">
              I like working on the part of software that users rarely see but
              always depend on: APIs, databases, deployment flows, and system
              reliability. My recent work connects backend services, cloud
              deployment, and data flows into usable product workflows.
            </p>
          </div>

          <ul
            data-principles-region
            className="border-y border-line sm:grid sm:grid-cols-3"
          >
            {principles.map((item) => {
              const Icon = item.icon;

              return (
                <li
                  key={item.title}
                  data-engineering-principle
                  className="border-b border-line py-6 last:border-b-0 sm:border-b-0 sm:border-r sm:px-6 sm:last:border-r-0 sm:first:pl-0 sm:last:pr-0"
                >
                  <Icon
                    aria-hidden="true"
                    className="mb-5 h-5 w-5 text-action"
                  />
                  <h3 className="text-[15px] font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                    {item.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </SectionContainer>
    </div>
  );
}
