import type { CSSProperties, ReactNode } from "react";
import clsx from "clsx";

export function GlassPanel({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <div className={clsx("glass-panel p-6", className)} style={style}>{children}</div>;
}

export function GlassCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("glass-card p-4", className)}>{children}</div>;
}

export function SectionHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-text-primary">{title}</h2>
        {subtitle && <p className="text-sm text-text-muted mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
