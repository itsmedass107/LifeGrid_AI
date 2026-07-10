import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { RotateCw, UploadCloud, Wrench, Battery, Signal, Cpu } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { GlassPanel, SectionHeading } from "@/components/ui/GlassPanel";
import { DeviceStatusDot } from "@/components/ui/Badges";
import { LoadingSkeleton } from "@/components/ui/StatCard";
import { fetchDevices, sendDeviceCommand } from "@/api/resources";
import { useRealtimeStore } from "@/store/realtimeStore";
import { useAuthStore } from "@/store/authStore";
import { formatDistanceToNow } from "date-fns";
import type { Device } from "@/types";

export default function DeviceCenterPage() {
  const { data: devices, isLoading } = useQuery({ queryKey: ["devices"], queryFn: fetchDevices, refetchInterval: 10000 });
  const liveDevices = useRealtimeStore((s) => s.liveDevices);
  const role = useAuthStore((s) => s.user?.role);
  const canControl = role === "admin" || role === "operator";
  const queryClient = useQueryClient();
  const [pendingCommand, setPendingCommand] = useState<{ id: number; command: string } | null>(null);

  async function runCommand(device: Device, command: "restart" | "ota_update" | "calibrate") {
    setPendingCommand({ id: device.id, command });
    try {
      await sendDeviceCommand(device.id, command);
      queryClient.invalidateQueries({ queryKey: ["devices"] });
    } finally {
      setTimeout(() => setPendingCommand(null), 800);
    }
  }

  return (
    <AppShell title="Device Center">
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <LoadingSkeleton key={i} className="h-56" />)}
        </div>
      ) : (
        <div className="space-y-6">
          <SectionHeading
            title="Arduino UNO Q Fleet"
            subtitle={`${devices?.length ?? 0} gateways deployed across the facility`}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {devices?.map((device) => {
              const live = liveDevices[device.id];
              const status = live?.status ?? device.status;
              const battery = live?.batteryPct ?? device.battery_pct;
              const signal = live?.signalStrength ?? device.signal_strength;
              const isPending = pendingCommand?.id === device.id;

              return (
                <motion.div key={device.id} layout className="glass-panel p-5">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-lg bg-accent-blue/10 flex items-center justify-center">
                        <Cpu size={16} className="text-accent-blue-soft" />
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-none">{device.name}</p>
                        <p className="text-[10px] text-text-muted font-mono mt-1">{device.device_code}</p>
                      </div>
                    </div>
                    <DeviceStatusDot status={status} />
                  </div>

                  <p className="text-xs text-text-muted mt-3">{device.location} · Floor {device.floor} · Zone {device.zone}</p>

                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <MetricBar icon={<Battery size={12} />} label="Battery" value={battery} warn={battery < 20} />
                    <MetricBar icon={<Signal size={12} />} label="Signal" value={signal} warn={signal < 50} />
                  </div>

                  {live?.reading && (
                    <div className="mt-3 pt-3 border-t border-border-subtle grid grid-cols-3 gap-2 text-[11px]">
                      <span className="text-text-muted">Gas <span className="text-text-primary font-mono">{live.reading.gas_mq2_ppm.toFixed(0)}</span></span>
                      <span className="text-text-muted">Temp <span className="text-text-primary font-mono">{live.reading.temperature_c.toFixed(1)}°</span></span>
                      <span className="text-text-muted">Threat <span className={`font-mono ${live.reading.threat_score > 50 ? "text-accent-red" : "text-text-primary"}`}>{live.reading.threat_score.toFixed(0)}</span></span>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-border-subtle">
                    <div className="text-[10px] text-text-muted">
                      <p>Firmware v{device.firmware_version}</p>
                      <p>Heartbeat {formatDistanceToNow(new Date(device.last_heartbeat), { addSuffix: true })}</p>
                    </div>
                    {canControl && (
                      <div className="flex gap-1.5">
                        <IconButton title="Restart" onClick={() => runCommand(device, "restart")} loading={isPending && pendingCommand?.command === "restart"}>
                          <RotateCw size={13} />
                        </IconButton>
                        <IconButton title="OTA Update" onClick={() => runCommand(device, "ota_update")} loading={isPending && pendingCommand?.command === "ota_update"}>
                          <UploadCloud size={13} />
                        </IconButton>
                        <IconButton title="Calibrate" onClick={() => runCommand(device, "calibrate")} loading={isPending && pendingCommand?.command === "calibrate"}>
                          <Wrench size={13} />
                        </IconButton>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </AppShell>
  );
}

function MetricBar({ icon, label, value, warn }: { icon: ReactNode; label: string; value: number; warn?: boolean }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] mb-1">
        <span className="flex items-center gap-1 text-text-muted">{icon} {label}</span>
        <span className={`font-mono ${warn ? "text-accent-red" : "text-text-primary"}`}>{value.toFixed(0)}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div
          className={`h-full rounded-full ${warn ? "bg-accent-red" : "bg-accent-teal"}`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

function IconButton({ children, title, onClick, loading }: { children: ReactNode; title: string; onClick: () => void; loading?: boolean }) {
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={loading}
      className="w-7 h-7 rounded-md border border-border-subtle hover:border-accent-blue/40 hover:bg-accent-blue/10 flex items-center justify-center text-text-muted hover:text-accent-blue-soft transition-colors disabled:opacity-40"
    >
      <span className={loading ? "animate-spin" : ""}>{children}</span>
    </button>
  );
}
