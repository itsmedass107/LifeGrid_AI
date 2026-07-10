import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Flame, Radio, Siren, Battery, Wind, Thermometer, Cpu, Activity } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { GlassPanel, GlassCard, SectionHeading } from "@/components/ui/GlassPanel";
import { LoadingSkeleton } from "@/components/ui/StatCard";
import { ThreatGauge } from "@/components/ui/ThreatGauge";
import { SeverityBadge, DeviceStatusDot } from "@/components/ui/Badges";
import { fetchDashboardOverview, fetchSystemHealth } from "@/api/resources";
import { useRealtimeStore } from "@/store/realtimeStore";
import { formatDistanceToNow } from "date-fns";

export default function DashboardPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: fetchDashboardOverview,
    refetchInterval: 8000,
  });
  const { data: health } = useQuery({
    queryKey: ["system-health"],
    queryFn: fetchSystemHealth,
    refetchInterval: 6000,
  });

  const liveDevices = useRealtimeStore((s) => s.liveDevices);
  const liveIncidents = useRealtimeStore((s) => s.liveIncidents);
  const threatHistory = useRealtimeStore((s) => s.threatHistory);

  // Refetch overview data whenever a new incident streams in, to keep
  // the "recent incidents" panel in sync without waiting for the poll.
  useEffect(() => {
    if (liveIncidents.length > 0) refetch();
  }, [liveIncidents.length, refetch]);

  const liveScores = Object.values(liveDevices).map((d) => d.reading.threat_score);
  const currentThreat = liveScores.length > 0 ? Math.max(...liveScores) : data?.risk.current_threat_score ?? 0;

  const sparklinePath = buildSparkline(threatHistory.map((h) => h.score));

  return (
    <AppShell title="Mission Control">
      {isLoading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          {/* Hero: AI Fusion Core, large and asymmetrical against a vertical stat rail */}
          <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_1fr] gap-6">
            <GlassPanel className="relative overflow-hidden flex flex-col items-center justify-center py-10 min-h-[380px]">
              <div className="absolute inset-0 grid-backdrop opacity-40 pointer-events-none" />
              <div className="absolute top-5 left-6 text-[10px] font-mono tracking-widest text-text-muted flex items-center gap-1.5">
                <Cpu size={11} className="text-accent-cyan" /> QUALCOMM EDGE AI ENGINE
              </div>
              <ThreatGauge score={currentThreat} size={250} />
              <p className="relative text-xs text-text-muted mt-5 text-center max-w-[280px]">
                Fused in real time across {data?.fleet.total_devices ?? 0} edge devices — sensor data never leaves the building before a decision is made.
              </p>
            </GlassPanel>

            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4 flex-1">
                <HeroStat label="Devices Online" value={`${data?.fleet.online_devices ?? 0}/${data?.fleet.total_devices ?? 0}`} icon={<Radio size={20} />} accent="teal" />
                <HeroStat label="Open Incidents" value={String(data?.incidents.open_count ?? 0)} icon={<Siren size={20} />} accent="red" />
                <HeroStat label="Avg Threat Score" value={(data?.risk.average_threat_score ?? 0).toFixed(1)} icon={<Flame size={20} />} accent="amber" />
                <HeroStat label="NPU Inference" value={`${health?.inference_time_ms.toFixed(1) ?? "—"} ms`} icon={<Activity size={20} />} accent="blue" />
              </div>

              <GlassPanel className="!p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase tracking-widest text-text-muted font-medium">Threat Trend — Live</span>
                  <span className="text-[10px] text-text-muted font-mono">{threatHistory.length} samples</span>
                </div>
                <svg viewBox="0 0 600 90" className="w-full h-24" preserveAspectRatio="none">
                  <g className="grid-backdrop" />
                  <path d={sparklinePath} fill="none" stroke="#FF3D1A" strokeWidth="2" />
                  <path d={`${sparklinePath} L600,90 L0,90 Z`} fill="url(#sparkline-gradient)" opacity="0.3" />
                  <defs>
                    <linearGradient id="sparkline-gradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00FF9C" />
                      <stop offset="100%" stopColor="#FF3D1A" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </GlassPanel>
            </div>
          </div>

          {/* Middle row: Device grid + Incident feed */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassPanel className="lg:col-span-2">
              <SectionHeading title="Live Sensor Feed" subtitle="Fused telemetry from every connected gateway" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
                {data?.devices.map(({ device, latest_reading }) => {
                  const live = liveDevices[device.id];
                  const reading = live?.reading ?? latest_reading;
                  return (
                    <GlassCard key={device.id} className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{device.name}</span>
                        <DeviceStatusDot status={live?.status ?? device.status} />
                      </div>
                      <p className="text-xs text-text-muted -mt-1.5">{device.location}</p>
                      {reading ? (
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <MiniStat icon={<Wind size={12} />} label="Gas" value={`${reading.gas_mq2_ppm.toFixed(0)} ppm`} />
                          <MiniStat icon={<Thermometer size={12} />} label="Temp" value={`${reading.temperature_c.toFixed(1)}°C`} />
                          <MiniStat icon={<Flame size={12} />} label="Threat" value={reading.threat_score.toFixed(0)} warn={reading.threat_score > 50} />
                        </div>
                      ) : (
                        <p className="text-xs text-text-muted">No readings yet</p>
                      )}
                      <div className="flex items-center gap-1.5 text-[10px] text-text-muted mt-1">
                        <Battery size={11} /> {(live?.batteryPct ?? device.battery_pct).toFixed(0)}%
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            </GlassPanel>

            <GlassPanel>
              <SectionHeading
                title="Incident Feed"
                subtitle="Most recent, highest priority first"
                action={<Link to="/incidents" className="text-xs text-accent-blue-soft hover:underline">View all</Link>}
              />
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {(data?.incidents.recent.length ?? 0) === 0 ? (
                  <EmptyState message="No active incidents. All systems nominal." />
                ) : (
                  data?.incidents.recent.map((incident) => (
                    <motion.div
                      key={incident.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="glass-card p-3.5"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <SeverityBadge severity={incident.severity} />
                        <span className="text-[10px] text-text-muted">
                          {formatDistanceToNow(new Date(incident.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm font-medium leading-snug">{incident.title}</p>
                      <p className="text-xs text-text-muted mt-1 line-clamp-2">{incident.ai_summary}</p>
                    </motion.div>
                  ))
                )}
              </div>
            </GlassPanel>
          </div>

          {/* Bottom row: System status strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <SystemChip label="Edge AI Status" value={health?.edge_ai_status ?? "—"} />
            <SystemChip label="Cloud Sync" value={health?.cloud_sync_status ?? "—"} />
            <SystemChip label="Model" value={health?.model_version ?? "—"} mono />
            <SystemChip label="WS Connections" value={String(health?.websocket_connections ?? 0)} />
          </div>
        </div>
      )}
    </AppShell>
  );
}

const accentColorMap: Record<string, string> = {
  blue: "#FF6A3D",
  teal: "#00E676",
  red: "#FF0A3F",
  amber: "#FFB300",
};

function HeroStat({ label, value, icon, accent }: { label: string; value: string; icon: ReactNode; accent: "blue" | "teal" | "red" | "amber" }) {
  const color = accentColorMap[accent];
  return (
    <div className="glass-card p-5 flex flex-col justify-between relative overflow-hidden group">
      <div
        className="absolute -right-4 -top-4 w-16 h-16 rounded-full blur-2xl opacity-25 group-hover:opacity-40 transition-opacity"
        style={{ backgroundColor: color }}
      />
      <div className="flex items-center justify-between relative">
        <span className="text-[10px] uppercase tracking-widest text-text-muted font-medium">{label}</span>
        <span style={{ color }}>{icon}</span>
      </div>
      <span className="relative text-2xl font-display font-semibold text-text-primary tabular-nums mt-3">{value}</span>
    </div>
  );
}

function MiniStat({ icon, label, value, warn }: { icon: ReactNode; label: string; value: string; warn?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center gap-1 text-text-muted">
        {icon}
        <span>{label}</span>
      </div>
      <span className={`font-mono font-medium ${warn ? "text-accent-red" : "text-text-primary"}`}>{value}</span>
    </div>
  );
}

function SystemChip({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="glass-card px-4 py-3 flex items-center justify-between">
      <span className="text-xs text-text-muted">{label}</span>
      <span className={`text-xs font-medium capitalize ${mono ? "font-mono" : ""} text-accent-teal`}>{value}</span>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="w-10 h-10 rounded-full bg-accent-teal/10 flex items-center justify-center mb-3">
        <Siren size={18} className="text-accent-teal" />
      </div>
      <p className="text-xs text-text-muted max-w-[220px]">{message}</p>
    </div>
  );
}

function buildSparkline(values: number[]): string {
  if (values.length === 0) return "M0,90 L600,90";
  const max = Math.max(...values, 100);
  const step = 600 / Math.max(values.length - 1, 1);
  return values
    .map((v, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(90 - (v / max) * 82).toFixed(1)}`)
    .join(" ");
}

function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_1fr] gap-6">
      <LoadingSkeleton className="h-[380px]" />
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <LoadingSkeleton key={i} className="h-28" />)}
        <LoadingSkeleton className="col-span-2 h-28" />
      </div>
    </div>
  );
}
