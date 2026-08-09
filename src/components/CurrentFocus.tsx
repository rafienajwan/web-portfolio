import SectionContainer from "./SectionContainer";
import SectionHeading from "./SectionHeading";

const focusRows = [
  { label: "Learning", value: "Kubernetes, system design, and Go" },
  { label: "Building", value: "A Docker orchestration thesis prototype" },
  { label: "Exploring", value: "Distributed systems and observability" },
  { label: "Availability", value: "Open to backend opportunities", status: true },
];

export default function CurrentFocus() {
  return (
    <SectionContainer className="pb-12 sm:pb-14 lg:pb-16">
      <SectionHeading
        index="01"
        eyebrow="Right now"
        title="Focused on backend systems."
        subtitle="The practical work and systems topics shaping what I am learning and building now."
      />

      <div className="grid gap-9 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-12 lg:grid-cols-[5rem_minmax(0,0.72fr)_minmax(0,1.28fr)]">
        <span className="hidden font-mono text-xs text-foreground-subtle lg:block">
          NOW
        </span>
        <p className="max-w-md text-xl font-semibold leading-snug text-foreground-secondary sm:text-2xl">
          Learning the infrastructure behind dependable API delivery, then
          applying it in small, testable systems.
        </p>

        <dl data-focus-region className="border-t border-line">
          {focusRows.map((row) => (
            <div
              key={row.label}
              data-focus-row
              className="grid gap-1 border-b border-line py-4 sm:grid-cols-[8rem_1fr] sm:gap-5"
            >
              <dt className="text-xs font-semibold uppercase text-foreground-subtle">
                {row.label}
              </dt>
              <dd
                className={
                  row.status
                    ? "flex items-center gap-2 text-sm font-medium text-status"
                    : "text-sm text-foreground-secondary"
                }
              >
                {row.status && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-status"
                  />
                )}
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </SectionContainer>
  );
}
