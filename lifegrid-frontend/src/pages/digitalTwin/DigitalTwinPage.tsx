import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { DoorOpen, Flame } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { GlassPanel, SectionHeading } from "@/components/ui/GlassPanel";
import { fetchDevices } from "@/api/resources";
import { useRealtimeStore } from "@/store/realtimeStore";
import type { Device } from "@/types";

const FLOORS = ["0", "1", "2"];

function statusColor(threat: number | undefined): string {
  if (threat === undefined) return "#5C726A";
  if (threat >= 75) return "#FF0A3F";
  if (threat >= 50) return "#FFB300";
  if (threat >= 25) return "#00FF9C";
  return "#00E676";
}

export default function DigitalTwinPage() {
  const { data: devices } = useQuery({ queryKey: ["devices"], queryFn: fetchDevices, refetchInterval: 10000 });
  const liveDevices = useRealtimeStore((s) => s.liveDevices);
  const [floor, setFloor] = useState("1");
  const [selected, setSelected] = useState<Device | null>(null);

  const floorDevices = useMemo(
    () => (devices ?? []).filter((d) => d.floor === floor),
    [devices, floor]
  );

  const criticalZones = floorDevices.filter((d) => (liveDevices[d.id]?.reading.threat_score ?? 0) >= 75);

  return (
    <AppShell title="Building Digital Twin">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <SectionHeading title="Interactive Facility Map" subtitle="Live sensor markers and evacuation-relevant zones" />
          <div className="flex items-center gap-1 bg-base-800 rounded-lg p-1 border border-border-subtle">
            {FLOORS.map((f) => (
              <button
                key={f}
                onClick={() => setFloor(f)}
                className={`text-xs px-3.5 py-1.5 rounded-md transition-colors ${
                  floor === f ? "bg-accent-blue text-white" : "text-text-muted hover:text-text-primary"
                }`}
              >
                Floor {f}
              </button>
            ))}
          </div>
        </div>

        {criticalZones.length > 0 && (
          <div className="flex items-center gap-2 bg-accent-red/10 border border-accent-red/30 rounded-lg px-4 py-2.5 text-xs text-accent-red">
            <Flame size={14} />
            Critical threat detected in {criticalZones.length} zone(s) on this floor — evacuation may be required.
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <GlassPanel className="xl:col-span-2 relative overflow-hidden" style={{ minHeight: 480 }}>
            <div className="relative w-full aspect-[4/3] rounded-xl bg-base-800/60 border border-border-subtle overflow-hidden">
              {/* Floor plan grid backdrop */}
              <svg className="absolute inset-0 w-full h-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M40 0H0V40" fill="none" stroke="white" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>

              {/* Simplified structural outline */}
              <div className="absolute inset-6 border-2 border-dashed border-white/10 rounded-lg" />
              <div className="absolute left-1/2 top-6 bottom-6 border-l border-dashed border-white/10" />
              <div className="absolute top-1/2 left-6 right-6 border-t border-dashed border-white/10" />

              {/* Egress markers */}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 text-[10px] text-accent-teal">
                <DoorOpen size={12} /> Main Exit
              </div>

              {floorDevices.map((device) => {
                const live = liveDevices[device.id];
                const threat = live?.reading.threat_score;
                const color = statusColor(threat);
                return (
                  <button
                    key={device.id}
                    onClick={() => setSelected(device)}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group"
                    style={{ left: `${device.pos_x}%`, top: `${device.pos_y}%` }}
                  >
                    {threat !== undefined && threat >= 50 && (
                      <motion.span
                        className="absolute inset-0 rounded-full"
                        style={{ backgroundColor: color }}
                        animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                      />
                    )}
                    <span
                      className="relative block w-4 h-4 rounded-full border-2 border-base-950"
                      style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }}
                    />
                    <span className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] bg-base-900/90 border border-border-subtle rounded px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {device.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4 mt-4 text-[11px] text-text-muted">
              <LegendDot color="#00E676" label="Normal" />
              <LegendDot color="#00FF9C" label="Elevated" />
              <LegendDot color="#FFB300" label="Warning" />
              <LegendDot color="#FF0A3F" label="Critical" />
            </div>
          </GlassPanel>

          <GlassPanel>
            <SectionHeading title="Zone Detail" />
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div key={selected.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  <div>
                    <p className="text-sm font-medium">{selected.name}</p>
                    <p className="text-xs text-text-muted">{selected.location} · Zone {selected.zone}</p>
                  </div>
                  {liveDevices[selected.id]?.reading ? (
                    <div className="glass-card p-3 space-y-2 text-xs">
                      <Row label="Threat Score" value={liveDevices[selected.id].reading.threat_score.toFixed(0)} />
                      <Row label="Gas (MQ2)" value={`${liveDevices[selected.id].reading.gas_mq2_ppm.toFixed(0)} ppm`} />
                      <Row label="Temperature" value={`${liveDevices[selected.id].reading.temperature_c.toFixed(1)}°C`} />
                      <Row label="Motion" value={`${(liveDevices[selected.id].reading.motion_detected * 100).toFixed(0)}%`} />
                    </div>
                  ) : (
                    <p className="text-xs text-text-muted">Waiting for live telemetry…</p>
                  )}
                </motion.div>
              ) : (
                <p className="text-xs text-text-muted">Select a marker on the map to inspect its live readings.</p>
              )}
            </AnimatePresence>
          </GlassPanel>
        </div>
      </div>
    </AppShell>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-text-muted">{label}</span>
      <span className="font-mono text-text-primary">{value}</span>
    </div>
  );
}
