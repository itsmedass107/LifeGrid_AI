import type { ReactNode } from "react";
import clsx from "clsx";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  trend?: { value: string; positive: boolean };
  accent?: "blue" | "teal" | "red" | "amber";
}

const accentMap = {
  blue: "text-accent-blue-soft",
  teal: "text-accent-teal",
  red: "text-accent-red",
  amber: "text-accent-amber",
};

export function StatCard({ label, value, icon, trend, accent = "blue" }: StatCardProps) {
  return (
    <div className="glass-card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wide text-text-muted font-medium">{label}</span>
        {icon && <span className={clsx("opacity-80", accentMap[accent])}>{icon}</span>}
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-display font-semibold text-text-primary tabular-nums">{value}</span>
        {trend && (
          <span className={clsx("text-xs font-mono", trend.positive ? "text-accent-teal" : "text-accent-red")}>
            {trend.positive ? "▲" : "▼"} {trend.value}
          </span>
        )}
      </div>
    </div>
  );
}

export function LoadingSkeleton({ className }: { className?: string }) {
  return <div className={clsx("shimmer bg-white/[0.03] rounded-lg", className)} />;
}
