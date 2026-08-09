import { ArrowDownRight, ArrowRight, Mail, Terminal } from "lucide-react";
import Button from "./Button";

const profileRows = [
  { label: "role", value: '"Backend developer"' },
  { label: "focus", value: '["APIs", "cloud", "data"]' },
  { label: "stack", value: '["Go", "Laravel", "Node.js"]' },
];

const profileFacts = [
  { label: "Based in", value: "Surabaya, Indonesia" },
  { label: "Education", value: "Informatics graduate" },
  { label: "Recent role", value: "Backend Developer" },
];

export default function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="w-full pb-0 pt-24 sm:pb-12 sm:pt-28 lg:flex lg:min-h-[calc(100svh-8rem)] lg:items-center lg:py-16"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.28fr)_minmax(320px,0.72fr)] lg:items-center lg:gap-16">
          <div className="min-w-0">
            <div className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase text-foreground-muted">
              <span className="h-2 w-2 shrink-0 rounded-full bg-status" aria-hidden="true" />
              Open to backend opportunities
            </div>

            <h1
              id="hero-title"
              data-hero-title
              className="max-w-[820px] text-[44px] font-bold leading-[0.98] text-foreground sm:text-[68px] lg:text-[88px]"
            >
              <span className="block">Anjas builds</span>
              <span className="block text-action">backend systems.</span>
            </h1>

            <p className="mt-6 max-w-[610px] text-sm leading-relaxed text-foreground-muted sm:text-base sm:leading-7">
              I&apos;m Rafie Najwan Anjasmara, an Informatics graduate working
              across REST APIs, relational data, and cloud deployment with Go,
              Laravel, Node.js, MySQL, and Google Cloud Platform.
            </p>

            <div className="mt-7 flex w-full flex-row flex-wrap gap-2 sm:w-auto">
              <Button
                href="#projects"
                variant="primary"
                className="grow basis-full min-[360px]:basis-[132px] sm:grow-0"
              >
                View Work
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                href="#contact"
                variant="secondary"
                className="grow basis-full min-[360px]:basis-[132px] sm:grow-0"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Contact
              </Button>
            </div>

            <ul
              data-hero-facts
              className="mt-9 grid border-y border-line sm:grid-cols-3"
            >
              {profileFacts.map((fact) => (
                <li
                  key={fact.label}
                  data-hero-fact
                  className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-line py-3 last:border-b-0 sm:block sm:border-b-0 sm:border-r sm:px-5 sm:first:pl-0 sm:last:border-r-0"
                >
                  <span className="text-[11px] uppercase text-foreground-subtle">
                    {fact.label}
                  </span>
                  <span className="text-xs font-semibold text-foreground-secondary sm:mt-1 sm:block">
                    {fact.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <aside
            data-hero-profile
            data-hero-media
            data-media-state="technical-fallback"
            aria-label="Technical profile placeholder for a future portrait"
            className="relative flex min-h-[220px] w-full min-w-0 flex-col overflow-hidden rounded-card border border-line-strong bg-surface lg:aspect-[4/5] lg:max-w-[400px] lg:justify-self-end"
          >
            <div className="flex min-h-11 items-center justify-between border-b border-line px-4">
              <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-foreground-muted">
                <Terminal className="h-3.5 w-3.5 shrink-0 text-action" aria-hidden="true" />
                <span>profile.ts</span>
              </div>
              <ArrowDownRight className="h-4 w-4 text-foreground-subtle" aria-hidden="true" />
            </div>

            <div className="flex flex-1 flex-col justify-between gap-8 p-5 sm:p-7">
              <div className="select-none font-mono text-[64px] font-bold leading-none text-action sm:text-[88px]">
                AN
              </div>

              <div className="font-mono text-[11px] leading-5 text-foreground-muted sm:text-xs sm:leading-6">
                <div className="text-action">profile {"{"}</div>
                <dl className="mt-1 space-y-0.5 pl-3">
                  {profileRows.map((row) => (
                    <div
                      key={row.label}
                      className="grid min-w-0 grid-cols-[3rem_minmax(0,1fr)] gap-2 sm:grid-cols-[3.5rem_minmax(0,1fr)]"
                    >
                      <dt className="text-foreground-subtle">{row.label}:</dt>
                      <dd className="min-w-0 break-words text-foreground-secondary [overflow-wrap:anywhere]">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-1 text-action">{"}"}</div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
