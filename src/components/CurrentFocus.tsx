const focusRows = [
  { label: "Learning", value: "Kubernetes, system design, and Go" },
  { label: "Building", value: "A Docker orchestration thesis prototype" },
  { label: "Exploring", value: "Distributed systems and observability" },
  { label: "Availability", value: "Open to backend opportunities", status: true },
];

export default function CurrentFocus() {
  return (
    <div
      className="border-y border-line bg-surface-low py-14 sm:py-16"
      id="focus"
    >
      <div className="mx-auto grid max-w-[1120px] gap-8 px-5 sm:px-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-14 lg:px-6">
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase text-status">
            Right now
          </p>
          <h2 className="text-2xl font-semibold text-foreground sm:text-[28px]">
            Current Focus
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-foreground-muted">
            The systems topics and practical work shaping my current learning.
          </p>
        </div>

        <dl className="border-t border-line">
          {focusRows.map((row) => (
            <div
              key={row.label}
              className="grid gap-1 border-b border-line py-4 sm:grid-cols-[9rem_1fr] sm:gap-5"
            >
              <dt className="text-sm font-semibold text-foreground-secondary">
                {row.label}
              </dt>
              <dd
                className={
                  row.status
                    ? "flex items-center gap-2 text-sm text-status"
                    : "text-sm text-foreground-muted"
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
    </div>
  );
}
