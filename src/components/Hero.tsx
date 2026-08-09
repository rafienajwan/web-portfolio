import { ArrowRight, Mail, Terminal } from "lucide-react";
import Button from "./Button";

const profileRows = [
  { label: "role", value: '"Backend developer"' },
  { label: "focus", value: '"REST APIs and cloud systems"' },
  { label: "stack", value: '["Go", "Laravel", "Node.js"]' },
  { label: "based", value: '"Surabaya, Indonesia"' },
];

export default function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="w-full pb-0 pt-[68px] sm:pb-10 sm:pt-20 lg:flex lg:min-h-[calc(100svh-8rem)] lg:items-center lg:py-14"
    >
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8 lg:px-6">
        <div className="grid gap-3 sm:gap-7 lg:grid-cols-[minmax(0,1.12fr)_minmax(320px,0.88fr)] lg:items-center lg:gap-12">
          <div className="max-w-[620px]">
            <div className="mb-3 inline-flex min-h-6 items-center gap-2 rounded-full border border-line bg-status-soft px-2.5 py-0.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-status" aria-hidden="true" />
              <span className="text-[11px] font-medium text-status sm:text-xs">
                Open to backend opportunities
              </span>
            </div>

            <h1
              id="hero-title"
              data-hero-title
              className="text-[38px] font-bold leading-[1.05] text-foreground sm:text-5xl lg:text-[56px]"
            >
              Anjas<span className="text-action">.</span>
            </h1>

            <p className="mt-1.5 max-w-[620px] text-[22px] font-semibold leading-[1.2] text-foreground-secondary sm:mt-2 sm:text-3xl">
              Backend APIs and cloud systems.
            </p>

            <p className="mt-2.5 max-w-[540px] text-[13px] leading-5 text-foreground-muted sm:mt-3 sm:text-[15px] sm:leading-6">
              I&apos;m Rafie Najwan Anjasmara, an Informatics graduate with
              experience using Go, Laravel, Node.js, MySQL, and Google Cloud
              Platform.
            </p>

            <div className="mt-3 flex w-full flex-row flex-wrap gap-2 sm:w-auto">
              <Button
                href="#projects"
                variant="primary"
                className="grow basis-full min-[360px]:basis-[132px] sm:grow-0"
              >
                View My Work
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                href="#contact"
                variant="secondary"
                className="grow basis-full min-[360px]:basis-[132px] sm:grow-0"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Get in Touch
              </Button>
            </div>
          </div>

          <aside
            data-hero-profile
            aria-label="Technical profile"
            className="w-full min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-[var(--shadow-action)] lg:max-w-[400px] lg:justify-self-end"
          >
            <div className="flex min-h-9 items-center justify-between border-b border-line px-3 py-2 sm:min-h-10 sm:px-4">
              <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-foreground-secondary">
                <Terminal className="h-3.5 w-3.5 shrink-0 text-action" aria-hidden="true" />
                <span className="truncate">technical-profile.ts</span>
              </div>
              <span className="ms-2 flex items-center gap-1.5 text-[11px] text-status">
                <span className="h-1.5 w-1.5 rounded-full bg-status" aria-hidden="true" />
                available
              </span>
            </div>

            <div className="min-w-0 px-3 py-2 font-mono text-[11px] leading-[17px] text-foreground-muted sm:px-4 sm:py-3.5 sm:text-xs sm:leading-5">
              <div className="text-action">profile {"{"}</div>
              <dl className="mt-1 space-y-0.5 pl-2 sm:pl-3">
                {profileRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid min-w-0 grid-cols-[3.25rem_minmax(0,1fr)] gap-1.5 sm:grid-cols-[3.75rem_minmax(0,1fr)]"
                  >
                    <dt className="text-foreground-subtle">{row.label}:</dt>
                    <dd className="min-w-0 whitespace-normal break-words text-foreground-secondary [overflow-wrap:anywhere]">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-1 text-action">{"}"}</div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
