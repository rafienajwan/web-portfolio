"use client";

import { projectOutlines, type ProjectId } from "@/data/projects";
import { projectTranslations, uiCopy } from "@/data/translations";
import { useLocale } from "@/lib/locale";

const tints: Record<ProjectId, string> = {
  medic: "var(--proj-medic-tint)",
  orchestrator: "var(--proj-orchestrator-tint)",
  bitewise: "var(--proj-bitewise-tint)",
  floou: "var(--proj-floou-tint)",
};

/** The project's real system outline, shown until there are captures of it running. */
export default function ProjectPreview({ projectId }: { projectId: ProjectId }) {
  const locale = useLocale();
  const outline = projectOutlines[projectId];
  const text = projectTranslations[locale][projectId];
  const note = text.note ?? outline.note;
  const flow = outline.nodes.map((node) => `${node.role} (${node.tech})`).join(", ");

  return (
    <div
      data-project-preview={projectId}
      role="img"
      aria-label={`${uiCopy[locale].projects.architectureLabel}: ${flow}. ${text.modules.join(", ")}.${note ? ` ${note}.` : ""}`}
      className="rounded-3xl border border-line bg-[var(--surface-panel)] p-5 sm:p-7"
      style={{
        backgroundImage: `radial-gradient(circle at 88% 8%, ${tints[projectId]}, transparent 70%)`,
      }}
    >
      <div aria-hidden="true">
        <ol className="grid gap-y-2.5 sm:grid-cols-3 sm:gap-x-12">
          {outline.nodes.map((node, index) => (
            <li
              key={node.role}
              className="relative grid grid-cols-[5.5rem_1fr] items-baseline sm:block"
            >
              <p className="text-[13px] font-medium text-foreground-muted sm:text-sm">{node.role}</p>
              <p className="font-display text-[17px] font-bold leading-snug tracking-[-0.01em] text-foreground sm:mt-0.5">
                {node.tech}
              </p>
              {index < 2 && (
                <svg
                  viewBox="0 0 40 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="absolute -right-11 top-3 hidden h-6 w-9 text-accent sm:block"
                >
                  <path
                    data-trick={index === 0 ? "draw" : "draw-late"}
                    pathLength={1}
                    d="M3 13.4c10.2-2.6 20.4-3 32.4-1.6M27.6 5.2c2.8 2.2 5.4 4.4 8 6.7c-3.2 1.7-6 3.8-8.6 6.3"
                  />
                </svg>
              )}
            </li>
          ))}
        </ol>

        <p className="mt-4 border-t border-line pt-4 sm:mt-6 text-[13px] leading-relaxed text-foreground-muted sm:text-sm">
          {text.modules.join(", ")}
          {note && <span className="block">{note}</span>}
        </p>
      </div>
    </div>
  );
}
