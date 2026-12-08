import { Lock } from "lucide-react";
import type { DisabledIntegrationBoundary } from "@/lib/commerce-lock";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export interface IntegrationReadinessMatrixProps {
  items: readonly DisabledIntegrationBoundary[];
}

/**
 * Shared read-only Integration Readiness Matrix rendered inside `/admin`
 * and `/admin/integrations`, clearly confirming every external integration is
 * DISABLED / NOT APPROVED until written legal and provider clearances exist.
 */
export function IntegrationReadinessMatrix({
  items,
}: IntegrationReadinessMatrixProps) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Card key={item.id} tone="blush">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="warning" icon={<Lock className="h-3.5 w-3.5" />}>
                DISABLED / NOT APPROVED
              </Badge>
              <span className="font-mono text-[11px] font-medium text-[var(--color-ink-secondary)]">
                {item.gateLabel}
              </span>
            </div>
            <h2 className="pt-2 font-serif text-xl font-semibold text-[var(--color-ink-primary)]">
              {item.name}
            </h2>
          </CardHeader>
          <CardBody>
            <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              {item.summary}
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-xs text-[var(--color-ink-primary)]">
              {item.prerequisites.map((req) => (
                <li key={req}>{req}</li>
              ))}
            </ul>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
