import { workAreas } from "@/data/workAreas";

export default function WorkAreas() {
  return (
    <div className="bg-surface-low">
      <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8 sm:py-14 lg:px-0 lg:py-16">
        <div className="grid gap-4 border-b border-line pb-7 sm:grid-cols-[5rem_minmax(0,1fr)] sm:items-end">
          <p className="font-mono text-xs font-semibold text-project-cyan">
            STACK /
          </p>
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.72fr)] lg:items-end lg:gap-12">
            <h3 className="text-2xl font-semibold text-foreground sm:text-3xl">
              Tools, grouped by use.
            </h3>
            <p className="max-w-xl text-sm leading-relaxed text-foreground-muted lg:justify-self-end">
              Languages, frameworks, data tools, and delivery infrastructure
              used across the roles and public projects on this page.
            </p>
          </div>
        </div>

        <ul data-stack-region className="grid sm:grid-cols-2">
          {workAreas.map((area, index) => (
            <li
              key={area.id}
              data-stack-group
              className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-b border-line py-6 sm:gap-5 sm:pr-8 sm:odd:border-r sm:even:pl-8"
            >
              <span className="font-mono text-[11px] text-foreground-subtle">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h4 className="text-sm font-semibold text-foreground">
                  {area.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                  {area.tags.join(", ")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
