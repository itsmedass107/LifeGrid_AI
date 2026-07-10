import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { GlassPanel, SectionHeading } from "@/components/ui/GlassPanel";
import { SeverityBadge, IncidentStatusBadge } from "@/components/ui/Badges";
import { LoadingSkeleton } from "@/components/ui/StatCard";
import { fetchIncidents } from "@/api/resources";
import { format } from "date-fns";

export default function HistoryPage() {
  const [search, setSearch] = useState("");
  const { data: incidents, isLoading } = useQuery({
    queryKey: ["history-incidents"],
    queryFn: () => fetchIncidents(),
    refetchInterval: 20000,
  });

  const filtered = (incidents ?? []).filter((i) =>
    !search || i.title.toLowerCase().includes(search.toLowerCase()) || i.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell title="History">
      <div className="space-y-5">
        <SectionHeading title="Incident & Decision History" subtitle="Full replay timeline of AI-flagged events across the facility" />

        <GlassPanel className="!p-4">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search history…"
              className="w-full bg-base-800 border border-border-subtle rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-accent-blue transition-colors"
            />
          </div>
        </GlassPanel>

        <GlassPanel>
          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <LoadingSkeleton key={i} className="h-16" />)}</div>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-10">No historical records match your search.</p>
          ) : (
            <div className="relative pl-6 space-y-6">
              <div className="absolute left-[7px] top-1 bottom-1 w-px bg-border-strong" />
              {filtered.map((incident) => (
                <div key={incident.id} className="relative">
                  <span className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-base-950 border-2 border-accent-blue" />
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-text-muted">{format(new Date(incident.created_at), "MMM d, yyyy · HH:mm")}</span>
                    <SeverityBadge severity={incident.severity} />
                    <IncidentStatusBadge status={incident.status} />
                  </div>
                  <p className="text-sm font-medium">{incident.title}</p>
                  <p className="text-xs text-text-muted mt-0.5">{incident.location} · {incident.confidence.toFixed(0)}% AI confidence · {incident.recommended_action}</p>
                </div>
              ))}
            </div>
          )}
        </GlassPanel>
      </div>
    </AppShell>
  );
}
