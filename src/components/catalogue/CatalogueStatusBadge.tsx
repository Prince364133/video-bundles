import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  FileText,
  Scale,
  Server,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { getPublicationStatusMeta } from "@/lib/catalogue-governance";
import type { PublicationStatus } from "@/types/catalogue";

export function CatalogueStatusBadge({
  status,
}: {
  status: PublicationStatus;
}) {
  const meta = getPublicationStatusMeta(status);

  let Icon = FileText;
  if (status === "UNDER_REVIEW") Icon = Clock;
  else if (status === "LEGAL_REVIEW") Icon = Scale;
  else if (status === "PROVIDER_REVIEW") Icon = Server;
  else if (status === "APPROVED") Icon = CheckCircle2;
  else if (status === "REJECTED" || status === "REMOVED") Icon = Ban;
  else if (status === "SUSPENDED") Icon = AlertTriangle;

  return (
    <Badge
      tone={meta.tone}
      icon={<Icon className="h-3.5 w-3.5" />}
    >
      {meta.label}
    </Badge>
  );
}
