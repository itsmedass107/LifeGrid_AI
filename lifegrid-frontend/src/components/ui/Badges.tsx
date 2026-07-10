import clsx from "clsx";
import type { IncidentSeverity, IncidentStatus, DeviceStatus } from "@/types";

const severityStyles: Record<IncidentSeverity, string> = {
  low: "bg-accent-teal/10 text-accent-teal border-accent-teal/30",
  medium: "bg-accent-amber/10 text-accent-amber border-accent-amber/30",
  high: "bg-accent-blue-soft/10 text-accent-blue-soft border-accent-blue-soft/30",
  critical: "bg-accent-red/10 text-accent-red border-accent-red/30",
};

export function SeverityBadge({ severity }: { severity: IncidentSeverity }) {
  return (
    <span className={clsx("px-2.5 py-1 rounded-full text-xs font-medium border font-mono uppercase tracking-wide", severityStyles[severity])}>
      {severity}
    </span>
  );
}

const statusStyles: Record<IncidentStatus, string> = {
  open: "bg-accent-red/10 text-accent-red border-accent-red/30",
  acknowledged: "bg-accent-amber/10 text-accent-amber border-accent-amber/30",
  responding: "bg-accent-blue/10 text-accent-blue-soft border-accent-blue/30",
  resolved: "bg-accent-teal/10 text-accent-teal border-accent-teal/30",
};

export function IncidentStatusBadge({ status }: { status: IncidentStatus }) {
  return (
    <span className={clsx("px-2.5 py-1 rounded-full text-xs font-medium border capitalize", statusStyles[status])}>
      {status}
    </span>
  );
}

const deviceStatusStyles: Record<DeviceStatus, { dot: string; text: string }> = {
  online: { dot: "bg-accent-teal shadow-glow-teal", text: "text-accent-teal" },
  offline: { dot: "bg-text-muted", text: "text-text-muted" },
  warning: { dot: "bg-accent-amber", text: "text-accent-amber" },
  restarting: { dot: "bg-accent-blue-soft animate-pulse", text: "text-accent-blue-soft" },
};

export function DeviceStatusDot({ status }: { status: DeviceStatus }) {
  const style = deviceStatusStyles[status];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={clsx("w-2 h-2 rounded-full", style.dot)} />
      <span className={clsx("text-xs font-medium capitalize", style.text)}>{status}</span>
    </span>
  );
}
