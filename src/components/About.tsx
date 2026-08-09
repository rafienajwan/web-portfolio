import { Braces, Database, TestTube2 } from "lucide-react";
import SectionContainer from "./SectionContainer";

const principles = [
  {
    title: "API Contracts",
    description:
      "Define routes, validation, authentication, and response contracts before adding complexity.",
    icon: Braces,
  },
  {
    title: "Data & Access",
    description:
      "Model relationships deliberately and keep authorization rules close to business rules.",
    icon: Database,
  },
  {
    title: "Tested Delivery",
    description:
      "Test core flows, document integration points, and keep deployment steps repeatable.",
    icon: TestTube2,
  },
];

export default function About() {
  return (
    <div className="bg-canvas" id="about">
      <SectionContainer>
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <div className="max-w-xl">
            <p className="mb-3 text-[11px] font-semibold uppercase text-action">
              Background
            </p>
            <h2 className="text-2xl font-semibold leading-tight text-foreground sm:text-[28px]">
              Backend Work in Practice
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-foreground-muted sm:text-[15px]">
              My work includes room-management APIs at Kamar Pelajar, Laravel
              services for a welder career platform at FlyHigh, and backend and
              cloud integration for BiteWise during Bangkit Academy. I focus on
              clear API contracts, database structure, and deployment work.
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
