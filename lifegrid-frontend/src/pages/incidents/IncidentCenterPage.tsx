import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Brain, CheckCircle2, Download } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SeverityBadge, IncidentStatusBadge } from "@/components/ui/Badges";
import { fetchIncidents, updateIncident } from "@/api/resources";
import type { Incident, IncidentStatus, IncidentSeverity } from "@/types";
import { format, formatDistanceToNow } from "date-fns";

const STATUS_OPTIONS: (IncidentStatus | "all")[] = ["all", "open", "acknowledged", "responding", "resolved"];
const SEVERITY_OPTIONS: (IncidentSeverity | "all")[] = ["all", "low", "medium", "high", "critical"];

export default function IncidentCenterPage() {
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | "all">("all");
  const [severityFilter, setSeverityFilter] = useState<IncidentSeverity | "all">("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Incident | null>(null);
  const queryClient = useQueryClient();

  const { data: incidents, isLoading } = useQuery({
    queryKey: ["incidents", statusFilter, severityFilter, search],
    queryFn: () =>
      fetchIncidents({
        status: statusFilter === "all" ? undefined : statusFilter,
        severity: severityFilter === "all" ? undefined : severityFilter,
        search: search || undefined,
      }),
    refetchInterval: 6000,
  });

  async function handleStatusChange(incident: Incident, status: IncidentStatus) {
    await updateIncident(incident.id, { status });
    queryClient.invalidateQueries({ queryKey: ["incidents"] });
    setSelected((prev) => (prev && prev.id === incident.id ? { ...prev, status } : prev));
  }

  function exportCsv() {
    if (!incidents || incidents.length === 0) return;
    const header = ["ID", "Title", "Type", "Severity", "Status", "Location", "Confidence", "Created"];
    const rows = incidents.map((i) => [
      i.id, i.title, i.incident_type, i.severity, i.status, i.location, `${i.confidence}%`,
      format(new Date(i.created_at), "yyyy-MM-dd HH:mm"),
    ]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lifegrid-incidents.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell title="Incident Center">
      <div className="space-y-5">
        <GlassPanel className="!p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title or location…"
                className="w-full bg-base-800 border border-border-subtle rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-accent-blue transition-colors"
              />
            </div>

            <FilterPills options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
            <FilterPills options={SEVERITY_OPTIONS} value={severityFilter} onChange={setSeverityFilter} />

            <button
              onClick={exportCsv}
              className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-border-subtle hover:border-accent-blue/40 hover:bg-accent-blue/5 transition-colors ml-auto"
            >
              <Download size={13} /> Export
            </button>
          </div>
        </GlassPanel>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
          <div className={`space-y-3 ${selected ? "xl:col-span-3" : "xl:col-span-5"}`}>
            {isLoading && <p className="text-sm text-text-muted">Loading incidents…</p>}
            {!isLoading && incidents?.length === 0 && (
              <GlassPanel className="text-center py-14">
                <p className="text-sm text-text-muted">No incidents match your filters.</p>
              </GlassPanel>
            )}
            {incidents?.map((incident) => (
              <motion.button
                key={incident.id}
                layout
                onClick={() => setSelected(incident)}
                className={`w-full text-left glass-card p-4 transition-colors ${selected?.id === incident.id ? "border-accent-blue/50" : "hover:border-accent-blue/20"}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={incident.severity} />
                    <IncidentStatusBadge status={incident.status} />
                  </div>
                  <span className="text-[11px] text-text-muted">
                    {formatDistanceToNow(new Date(incident.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-sm font-medium">{incident.title}</p>
                <p className="text-xs text-text-muted mt-1">{incident.location} · {incident.confidence.toFixed(0)}% confidence</p>
              </motion.button>
            ))}
          </div>

          <AnimatePresence>
            {selected && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="xl:col-span-2"
              >
                <GlassPanel className="sticky top-24">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={selected.severity} />
                      <IncidentStatusBadge status={selected.status} />
                    </div>
                    <button onClick={() => setSelected(null)} className="text-text-muted hover:text-text-primary">
                      <X size={16} />
                    </button>
                  </div>

                  <h3 className="font-display font-semibold text-base mb-1">{selected.title}</h3>
                  <p className="text-xs text-text-muted mb-4">{selected.location} · {format(new Date(selected.created_at), "MMM d, HH:mm")}</p>

                  <p className="text-sm text-text-secondary leading-relaxed mb-4">{selected.ai_summary}</p>

                  <div className="glass-card p-4 mb-4">
                    <div className="flex items-center gap-1.5 mb-3 text-accent-blue-soft">
                      <Brain size={14} />
                      <span className="text-xs font-medium uppercase tracking-wide">AI Explainability</span>
                    </div>
                    <div className="space-y-2.5">
                      {selected.reasoning.length === 0 ? (
                        <p className="text-xs text-text-muted">No individual sensor rules exceeded threshold — score derived from combined fusion.</p>
                      ) : (
                        selected.reasoning.map((r, i) => (
                          <div key={i} className="text-xs border-l-2 border-accent-blue/40 pl-3">
                            <p className="font-medium text-text-primary">{r.sensor}</p>
                            <p className="text-text-muted">{r.explanation}</p>
                            <p className="font-mono text-[10px] text-accent-amber mt-0.5">{r.value} (threshold {r.threshold})</p>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-border-subtle">
                      <p className="text-[10px] uppercase tracking-wide text-text-muted mb-1">Recommended Action</p>
                      <p className="text-xs text-text-primary">{selected.recommended_action}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs text-text-muted mb-1">Update status</p>
                    <div className="flex flex-wrap gap-2">
                      {(["acknowledged", "responding", "resolved"] as IncidentStatus[]).map((s) => (
                        <button
                          key={s}
                          onClick={() => handleStatusChange(selected, s)}
                          disabled={selected.status === s}
                          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border-subtle hover:border-accent-teal/40 hover:bg-accent-teal/5 disabled:opacity-40 transition-colors capitalize"
                        >
                          <CheckCircle2 size={12} /> {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </GlassPanel>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </AppShell>
  );
}

function FilterPills<T extends string>({ options, value, onChange }: { options: T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex items-center gap-1 bg-base-800 rounded-lg p-1 border border-border-subtle">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={`text-xs px-2.5 py-1.5 rounded-md capitalize transition-colors ${
            value === opt ? "bg-accent-blue text-white" : "text-text-muted hover:text-text-primary"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
