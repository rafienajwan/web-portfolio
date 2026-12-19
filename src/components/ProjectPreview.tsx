import { projectOutlines, type ProjectId } from "@/data/projects";

interface ProjectPreviewProps {
  projectId: ProjectId;
  kind?: string;
}

export default function ProjectPreview({ projectId, kind }: ProjectPreviewProps) {
  const outline = projectOutlines[projectId];
  const flow = outline.nodes.map((node) => `${node.role} (${node.tech})`).join(", then ");
  const label = `System outline: ${flow}. Covers ${outline.modules.join(", ")}.${
    outline.note ? ` ${outline.note}.` : ""
  }`;

  return (
    <div
      className="w-full"
      data-preview-layout={`system-${projectId}`}
      data-project-preview={projectId}
      role="img"
      aria-label={label}
    >
      <div className="flex flex-col justify-between gap-3" aria-hidden="true">
        <span
          data-preview-caption
          className="text-[13px] font-semibold text-foreground-muted sm:text-sm"
        >
          System architecture{kind ? ` · ${kind}` : ""}
        </span>

        <ol className="grid border-y border-line sm:grid-cols-3">
          {outline.nodes.map((node, index) => (
            <li
              key={node.role}
              className={`py-2.5 sm:py-3 ${
                index > 0 ? "border-t border-line sm:border-t-0 sm:border-l sm:pl-4" : ""
              } ${index < 2 ? "sm:pr-4" : ""}`}
            >
              <div className="flex items-center justify-between gap-2 sm:block">
                <p
                  className={`text-[13px] font-semibold sm:text-sm ${
                    index === 1 ? "text-accent" : "text-foreground-muted"
                  }`}
                >
                  {node.role}
                </p>
                <p className="mt-0 text-[15px] font-semibold leading-snug text-foreground sm:mt-0.5 sm:text-base">
                  {node.tech}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <p className="text-[13px] leading-relaxed text-foreground-muted sm:text-sm">
          {outline.modules.join(" · ")}
        </p>
        {outline.note && (
          <p className="text-[13px] leading-relaxed text-foreground-muted sm:text-sm">
            {outline.note}
          </p>
        )}
      </div>
    </div>
  );
}
