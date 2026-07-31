import SectionContainer from "./SectionContainer";
import TechPill from "./TechPill";
import { workAreas } from "@/data/workAreas";

export default function WorkAreas() {
  return (
    <div className="border-y border-line bg-surface-low" id="work">
      <SectionContainer className="py-14 lg:py-16">
        <div className="mb-8 grid gap-3 sm:grid-cols-[0.8fr_1.2fr] sm:items-end">
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase text-project-cyan">
              Working stack
            </p>
            <h2 className="text-2xl font-semibold text-foreground sm:text-[28px]">
              Technical Ecosystem
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-foreground-muted sm:justify-self-end">
            Technologies I have used across backend services, databases,
            deployment, and system integration work.
          </p>
        </div>

        <ul
          data-stack-region
          className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-4"
        >
          {workAreas.map((area) => (
            <li
              key={area.id}
              data-stack-group
              className="border-b border-line py-5 sm:px-5 sm:odd:border-r sm:first:pl-0 lg:border-b-0 lg:border-r lg:odd:border-r lg:last:border-r-0 lg:last:pr-0"
            >
              <h3 className="mb-4 text-sm font-semibold text-foreground">
                {area.title}
              </h3>

              <div className="flex flex-wrap gap-2">
                {area.tags.map((tag) => (
                  <TechPill key={tag} label={tag} variant="subtle" />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </SectionContainer>
    </div>
  );
}
