import { Braces, CloudCog } from "lucide-react";
import SectionContainer from "./SectionContainer";

const workProfiles = [
  {
    title: "Backend Development",
    description:
      "REST APIs, authentication, relational data, and business workflows built with Go, Laravel, and Node.js.",
    icon: Braces,
  },
  {
    title: "Cloud & Delivery",
    description:
      "Containerized services and deployment work using Docker, Google Cloud Platform, Nginx, and GitHub Actions.",
    icon: CloudCog,
  },
];

export default function About() {
  return (
    <div id="about" className="bg-surface-low">
      <SectionContainer>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase text-action">About</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-foreground sm:text-[40px]">
              Backend work from API contracts to deployment.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-foreground-muted sm:text-[15px]">
              I&apos;m Rafie Najwan Anjasmara, an Informatics graduate with
              experience across room-management APIs, a career-platform
              backend, and cloud integration for the BiteWise capstone.
            </p>
          </div>

          <ul className="border-t border-line">
            {workProfiles.map((profile) => {
              const Icon = profile.icon;

              return (
                <li
                  key={profile.title}
                  data-about-strength
                  className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-4 border-b border-line py-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-card border border-line-strong bg-surface text-action">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      {profile.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground-muted">
                      {profile.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </SectionContainer>
    </div>
  );
}
