import type { ReactElement, ReactNode } from "react";
import {
  Activity,
  Apple,
  ArrowRight,
  Check,
  HeartPulse,
  PackageCheck,
  Route,
  Server,
  ShoppingCart,
  Sprout,
  Stethoscope,
  Store,
  Truck,
  Utensils,
} from "lucide-react";
import type { ProjectId } from "@/data/projects";

interface ProjectPreviewProps {
  projectId: ProjectId;
}

type PreviewLayout =
  | "nutrition-dashboard"
  | "order-flow"
  | "vendor-catalog"
  | "controller-workers";

interface PreviewShellProps {
  children: ReactNode;
  label: string;
  layout: PreviewLayout;
  projectId: ProjectId;
}

function PreviewShell({
  children,
  label,
  layout,
  projectId,
}: PreviewShellProps) {
  return (
    <div
      className="aspect-video w-full overflow-hidden bg-surface-low text-foreground-secondary leading-tight"
      data-preview-layout={layout}
      data-project-preview={projectId}
      role="img"
      aria-label={label}
    >
      <div className="h-full w-full p-2.5 sm:p-3" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

function BiteWisePreview() {
  const meals = [
    { label: "Breakfast", state: "Logged", Icon: Check },
    { label: "Lunch", state: "Planned", Icon: Utensils },
    { label: "Dinner", state: "Next", Icon: Apple },
  ];

  return (
    <PreviewShell
      projectId="bitewise"
      layout="nutrition-dashboard"
      label="Illustrative BiteWise nutrition dashboard showing a daily meal plan and routine progress."
    >
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-control bg-action-soft text-action">
              <Apple className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="whitespace-nowrap text-[11px] font-semibold text-foreground sm:text-xs">
                BiteWise
              </p>
              <p className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                Nutrition planner
              </p>
            </div>
          </div>
          <span
            className="shrink-0 whitespace-nowrap text-[11px] font-medium text-foreground-muted sm:text-xs"
            data-preview-caption
          >
            Concept preview
          </span>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[1.15fr_0.85fr] gap-2 pt-2 sm:gap-3 sm:pt-3">
          <div className="min-w-0 rounded-card border border-line bg-surface p-1.5 sm:p-2">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="whitespace-nowrap text-[11px] font-semibold text-foreground sm:text-xs">
                Meal plan
              </p>
              <Utensils className="size-3 shrink-0 text-project-cyan" />
            </div>
            <ul className="space-y-1 sm:space-y-1.5">
              {meals.map(({ label, state, Icon }) => (
                <li
                  key={label}
                  className="flex min-w-0 items-center justify-between gap-1.5 border-t border-line pt-1 sm:pt-1.5"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Icon className="size-2.5 shrink-0 text-action sm:size-3" />
                    <span className="whitespace-nowrap text-[11px] text-foreground-secondary sm:text-xs">
                      {label}
                    </span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                    {state}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5 sm:gap-2">
            <div className="min-h-0 flex-1 rounded-card border border-line bg-surface p-1.5 sm:p-2">
              <p className="whitespace-nowrap text-[11px] font-semibold text-foreground sm:text-xs">
                Routine progress
              </p>
              <div className="mt-2 flex gap-1" aria-label="Daily routine stages">
                <span className="h-1.5 flex-1 rounded-control bg-status" />
                <span className="h-1.5 flex-1 rounded-control bg-action" />
                <span className="h-1.5 flex-1 rounded-control bg-surface-strong" />
              </div>
              <div className="mt-1 flex justify-between gap-1 text-[11px] text-foreground-muted sm:text-xs">
                <span>Plan</span>
                <span>Log</span>
                <span>Review</span>
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-1.5 rounded-card border border-action-border bg-action-soft p-1.5 sm:p-2">
              <Activity className="size-3 shrink-0 text-action" />
              <div className="min-w-0">
                <p className="whitespace-nowrap text-[11px] font-medium text-foreground sm:text-xs">
                  Review queue
                </p>
                <p className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                  Entries ready
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function FloouPreview() {
  const flow = [
    { label: "Cart", Icon: ShoppingCart },
    { label: "Checkout", Icon: Sprout },
    { label: "Packed", Icon: PackageCheck },
    { label: "Delivery", Icon: Truck },
  ];

  return (
    <PreviewShell
      projectId="floou"
      layout="order-flow"
      label="Illustrative Floou plant e-commerce order flow from cart through delivery."
    >
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-control bg-status-soft text-status">
              <Sprout className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="whitespace-nowrap text-[11px] font-semibold text-foreground sm:text-xs">
                Floou orders
              </p>
              <p className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                Plant commerce
              </p>
            </div>
          </div>
          <span
            className="shrink-0 whitespace-nowrap text-[11px] font-medium text-foreground-muted sm:text-xs"
            data-preview-caption
          >
            Concept preview
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-between pt-2 sm:pt-3">
          <div className="grid grid-cols-4 items-center gap-0.5 min-[360px]:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
            {flow.map(({ label, Icon }, index) => (
              <div className="contents" key={label}>
                <div className="flex min-w-0 flex-col items-center gap-1 rounded-card border border-line bg-surface px-1 py-1.5 sm:py-2">
                  <Icon
                    className={`size-3.5 ${index < 2 ? "text-status" : "text-project-blue"}`}
                  />
                  <span className="w-full whitespace-nowrap text-center text-[11px] font-medium text-foreground-secondary sm:text-xs">
                    {label}
                  </span>
                </div>
                {index < flow.length - 1 && (
                  <ArrowRight className="hidden size-2.5 shrink-0 text-foreground-subtle min-[360px]:block" />
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="min-w-0 border-l-2 border-status pl-2">
              <p className="whitespace-nowrap text-[11px] font-medium text-foreground sm:text-xs">
                Stock reserved
              </p>
              <p className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                Stock rules
              </p>
            </div>
            <div className="min-w-0 border-l-2 border-project-blue pl-2">
              <p className="whitespace-nowrap text-[11px] font-medium text-foreground sm:text-xs">
                Order queued
              </p>
              <p className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                Notify customer
              </p>
            </div>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function MedicPreview() {
  return (
    <PreviewShell
      projectId="medic"
      layout="vendor-catalog"
      label="Illustrative Medic multi-vendor marketplace showing catalog items and vendor order routing."
    >
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-control bg-project-cyan text-action-contrast">
              <Store className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="whitespace-nowrap text-[11px] font-semibold text-foreground sm:text-xs">
                Medic market
              </p>
              <p className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                Vendor catalog
              </p>
            </div>
          </div>
          <span
            className="shrink-0 whitespace-nowrap text-[11px] font-medium text-foreground-muted sm:text-xs"
            data-preview-caption
          >
            Concept preview
          </span>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[0.72fr_1.28fr] gap-2 pt-2 sm:gap-3 sm:pt-3">
          <div className="min-w-0 border-r border-line pr-2 sm:pr-3">
            <p className="whitespace-nowrap text-[11px] font-semibold text-foreground sm:text-xs">
              Vendors
            </p>
            <ul className="mt-2 space-y-1.5">
              <li className="whitespace-nowrap rounded-control bg-action-soft px-1.5 py-0.5 text-[11px] text-action sm:text-xs">
                Atlas Medical
              </li>
              <li className="whitespace-nowrap px-1.5 py-0.5 text-[11px] text-foreground-muted sm:text-xs">
                Care Supply
              </li>
              <li className="whitespace-nowrap px-1.5 py-0.5 text-[11px] text-foreground-muted sm:text-xs">
                Health Works
              </li>
            </ul>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5 sm:gap-2">
            <div className="grid min-h-0 flex-1 grid-cols-2 gap-2">
              <div className="min-w-0 rounded-card border border-line bg-surface p-1.5 sm:p-2">
                <Stethoscope className="size-3 text-project-cyan" />
                <p className="mt-1 whitespace-nowrap text-[11px] font-medium text-foreground sm:text-xs">
                  Diagnostics
                </p>
                <p className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                  Atlas
                </p>
              </div>
              <div className="min-w-0 rounded-card border border-line bg-surface p-1.5 sm:p-2">
                <HeartPulse className="size-3 text-action" />
                <p className="mt-1 whitespace-nowrap text-[11px] font-medium text-foreground sm:text-xs">
                  Monitor
                </p>
                <p className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                  Care Supply
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-center justify-between gap-2 border-t border-line pt-1.5 sm:pt-2">
              <div className="min-w-0">
                <p className="whitespace-nowrap text-[11px] font-medium text-foreground sm:text-xs">
                  Vendor routing
                </p>
                <p className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                  Split by vendor
                </p>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-control bg-status-soft px-1.5 py-0.5 text-[11px] font-medium text-status sm:text-xs">
                Prepared
              </span>
            </div>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function OrchestratorPreview() {
  const workers = [
    { name: "node-01", state: "heartbeat" },
    { name: "node-02", state: "ready" },
    { name: "node-03", state: "routed" },
  ];

  return (
    <PreviewShell
      projectId="orchestrator"
      layout="controller-workers"
      label="Illustrative orchestration console showing a controller routing services to workers with heartbeat states."
    >
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-control bg-project-blue text-action-contrast">
              <Route className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="whitespace-nowrap text-[11px] font-semibold text-foreground sm:text-xs">
                Orchestrator
              </p>
              <p className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                Control plane
              </p>
            </div>
          </div>
          <span
            className="shrink-0 whitespace-nowrap text-[11px] font-medium text-foreground-muted sm:text-xs"
            data-preview-caption
          >
            Concept preview
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col pt-2 sm:pt-3">
          <div className="mx-auto flex w-3/5 min-w-0 items-center justify-center gap-1.5 rounded-card border border-action-border bg-action-soft px-2 py-1 sm:gap-2 sm:py-1.5">
            <Server className="size-3 shrink-0 text-action" />
            <span className="whitespace-nowrap text-[11px] font-semibold text-foreground sm:text-xs">
              Controller
            </span>
            <span className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
              route / restart
            </span>
          </div>

          <div className="mx-auto h-3 w-px bg-line-strong" />
          <div className="h-px w-full bg-line-strong" />

          <div className="grid min-h-0 flex-1 grid-cols-3 gap-2 pt-2">
            {workers.map((worker, index) => (
              <div
                key={worker.name}
                className="flex min-w-0 flex-col justify-between rounded-card border border-line bg-surface p-1.5 sm:p-2"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <Server
                    className={`size-3 shrink-0 ${index === 2 ? "text-project-cyan" : "text-project-blue"}`}
                  />
                  <span className="whitespace-nowrap text-[11px] font-medium text-foreground sm:text-xs">
                    {worker.name}
                  </span>
                </div>
                <div className="mt-1.5 flex min-w-0 items-center gap-1">
                  <span className="size-1.5 shrink-0 rounded-full bg-status" />
                  <span className="whitespace-nowrap text-[11px] text-foreground-muted sm:text-xs">
                    {worker.state}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

export default function ProjectPreview({ projectId }: ProjectPreviewProps) {
  const Preview = previewComponents[projectId];

  return <Preview />;
}

const previewComponents: Record<ProjectId, () => ReactElement> = {
  bitewise: BiteWisePreview,
  floou: FloouPreview,
  medic: MedicPreview,
  orchestrator: OrchestratorPreview,
};
