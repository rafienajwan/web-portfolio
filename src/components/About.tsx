import Reveal from "./Reveal";
import { workAreas } from "@/data/workAreas";

export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="focus-heading"
      className="relative w-full py-10 sm:py-14"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        <Reveal>
          <div className="liquid-glass rounded-3xl p-6 sm:p-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <h2
                id="focus-heading"
                className="font-display text-[28px] font-bold leading-tight tracking-[-0.015em] text-foreground sm:text-4xl"
              >
                Core focus
              </h2>
              <p className="max-w-[52ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                End-to-end product engineering from web interfaces and API contracts to cloud
                deployment.
              </p>
            </div>

            <div className="mt-7 grid border-y border-line lg:grid-cols-[1.37fr_1fr]">
              <div className="border-b border-line py-6 lg:border-b-0 lg:border-r lg:pr-8">
                <h3 className="text-[15px] font-semibold text-foreground sm:text-base">
                  Fullstack web and APIs
                </h3>
                <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                  Multi-role web interfaces, REST APIs, authentication, and relational schemas
                  built with React, NestJS, Laravel, Vue.js, and Go.
                </p>
              </div>

              <div className="py-6 lg:pl-8">
                <h3 className="text-[15px] font-semibold text-foreground sm:text-base">
                  Cloud and delivery
                </h3>
                <p className="mt-2 max-w-[46ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                  Containerized services and deployment work using Docker, Google Cloud Platform,
                  Nginx, and GitHub Actions.
                </p>
              </div>
            </div>

            <ul
              data-stack-region
              className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {workAreas.map((area) => (
                <li key={area.id} data-stack-group className="min-w-0">
                  <h3 className="text-[13px] font-semibold text-accent sm:text-sm">
                    {area.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-foreground-secondary sm:text-sm">
                    {area.tags.join(", ")}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
