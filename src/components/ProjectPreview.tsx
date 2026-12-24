"use client";

import {
  Box,
  Cloud,
  Cpu,
  Database,
  Globe,
  Layers,
  Server,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { projectOutlines, type ProjectId } from "@/data/projects";
import { projectTranslations, uiCopy } from "@/data/translations";
import { useLocale } from "@/lib/locale";

interface ProjectPreviewProps {
  projectId: ProjectId;
  kind?: string;
  animateFlow?: boolean;
  compact?: boolean;
  stacked?: boolean;
}

const projectThemes: Record<
  ProjectId,
  {
    tintVar: string;
    icons: [LucideIcon, LucideIcon, LucideIcon];
  }
> = {
  medic: {
    tintVar: "var(--proj-medic-tint)",
    icons: [Globe, Layers, Database],
  },
  orchestrator: {
    tintVar: "var(--proj-orchestrator-tint)",
    icons: [Cpu, Server, Box],
  },
  bitewise: {
    tintVar: "var(--proj-bitewise-tint)",
    icons: [Smartphone, Server, Cloud],
  },
  floou: {
    tintVar: "var(--proj-floou-tint)",
    icons: [Globe, Server, Database],
  },
};

export default function ProjectPreview({
  projectId,
  kind,
  animateFlow = true,
  compact = false,
  stacked = false,
}: ProjectPreviewProps) {
  const locale = useLocale();
  const outline = projectOutlines[projectId];
  const translated = projectTranslations[locale][projectId];
  const theme = projectThemes[projectId];
  const archLabel = uiCopy[locale].projects.architectureLabel;
  const displayKind = kind ?? translated.kind;
  const displayModules = translated.modules;
  const displayNote = translated.note ?? outline.note;

  const flow = outline.nodes.map((node) => `${node.role} (${node.tech})`).join(", then ");
  const label = `System outline: ${flow}. Covers ${displayModules.join(", ")}.${
    displayNote ? ` ${displayNote}.` : ""
  }`;

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-center ${
        compact ? "" : "p-5 sm:p-6"
      }`}
      style={
        compact
          ? undefined
          : {
              background: `radial-gradient(circle at 88% 12%, ${theme.tintVar}, transparent 68%)`,
            }
      }
      data-preview-layout={`system-${projectId}`}
      data-project-preview={projectId}
      role="img"
      aria-label={label}
    >
      <div className="relative z-10 flex flex-col justify-between gap-3.5" aria-hidden="true">
        <span
          data-preview-caption
          className="text-[13px] font-semibold text-foreground-muted sm:text-sm"
        >
          {archLabel}
          {displayKind ? ` · ${displayKind}` : ""}
        </span>

        <div className="relative">
          {/* Animated pulse embedded cleanly on the top border edge (zero floating double line) */}
          {animateFlow && (
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] overflow-hidden">
              <div
                data-flow-beam
                className="h-full w-1/3 rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, var(--accent-text), transparent)",
                }}
              />
            </div>
          )}

          <ol
            className={`grid border-y border-line ${
              stacked ? "grid-cols-1" : "sm:grid-cols-3"
            }`}
          >
            {outline.nodes.map((node, index) => {
              const Icon = theme.icons[index];
              return (
                <li
                  key={node.role}
                  className={`group/node py-3 transition-colors duration-200 ease-out hover:bg-[var(--accent-soft)]/35 ${
                    stacked
                      ? index > 0
                        ? "border-t border-line"
                        : ""
                      : `sm:py-3.5 ${
                          index > 0
                            ? "border-t border-line sm:border-t-0 sm:border-l sm:pl-4"
                            : ""
                        } ${index < 2 ? "sm:pr-4" : ""}`
                  }`}
                >
                  <div
                    className={`flex items-center justify-between gap-3 ${
                      stacked ? "" : "sm:block"
                    }`}
                  >
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span
                        data-node-icon={animateFlow ? "alive" : "idle"}
                        style={
                          animateFlow
                            ? { animationDelay: `${index * 920}ms` }
                            : undefined
                        }
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line transition-colors duration-200 ${
                          index === 1
                            ? "bg-[var(--accent-soft)] text-accent"
                            : "bg-[var(--glass-elevated)] text-foreground-secondary"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <p
                        className={`text-[13px] font-semibold sm:text-sm ${
                          index === 1 ? "text-accent" : "text-foreground-muted"
                        }`}
                      >
                        {node.role}
                      </p>
                    </div>
                    <p
                      className={`text-[15px] font-semibold leading-snug text-foreground sm:text-base ${
                        stacked ? "text-right" : "mt-0 sm:mt-1.5"
                      }`}
                    >
                      {node.tech}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <p className="text-[13px] leading-relaxed text-foreground-muted sm:text-sm">
          {displayModules.join(" · ")}
        </p>
        {displayNote && (
          <p className="text-[13px] leading-relaxed text-foreground-muted sm:text-sm">
            {displayNote}
          </p>
        )}
      </div>
    </div>
  );
}
