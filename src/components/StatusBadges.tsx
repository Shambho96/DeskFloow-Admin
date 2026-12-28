import { Badge } from "./ui/badge";
import type { ZimmerStackMode } from "../types/admin";

export function ZimmerStackBadge({
  mode,
  isLive,
  propertyId,
}: {
  mode: ZimmerStackMode;
  isLive: boolean;
  propertyId: number | null;
}) {
  if (!propertyId || mode === "NOT_PROVISIONED") {
    return (
      <Badge variant="secondary">
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground shrink-0" />
        Not Provisioned
      </Badge>
    );
  }

  if (mode === "SANDBOX") {
    return (
      <Badge variant="warning" className="tabular-nums">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
        ZS #{propertyId} · Sandbox
      </Badge>
    );
  }

  if (isLive) {
    return (
      <Badge variant="success" className="tabular-nums">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
        ZS #{propertyId} · Live
      </Badge>
    );
  }

  return (
    <Badge variant="info" className="tabular-nums">
      <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
      ZS #{propertyId} · Onboarding
    </Badge>
  );
}

export function WhatsAppBadge({
  configured,
  provider,
}: {
  configured: boolean;
  provider?: string;
}) {
  if (!configured) {
    return <Badge variant="destructive">WhatsApp Pending</Badge>;
  }

  return (
    <Badge variant="success">
      {provider === "META_CLOUD" ? "Meta Cloud API" : "AiSensy Active"}
    </Badge>
  );
}
