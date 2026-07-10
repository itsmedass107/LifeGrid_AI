import { create } from "zustand";
import type { SensorReading, Incident, ReasoningEntry, DeviceStatus } from "@/types";

export interface LiveDeviceState {
  deviceId: number;
  deviceCode: string;
  reading: SensorReading;
  reasoning: ReasoningEntry[];
  recommendedAction: string;
  inferenceTimeMs: number;
  batteryPct: number;
  signalStrength: number;
  status: DeviceStatus;
}

interface RealtimeState {
  connected: boolean;
  liveDevices: Record<number, LiveDeviceState>;
  liveIncidents: Incident[];
  threatHistory: { t: number; score: number }[];
  setConnected: (connected: boolean) => void;
  applySensorUpdate: (msg: {
    device_id: number;
    device_code: string;
    reading: SensorReading;
    ai: { reasoning: ReasoningEntry[]; recommended_action: string; inference_time_ms: number };
    device_status: { battery_pct: number; signal_strength: number; status: DeviceStatus };
  }) => void;
  addIncident: (incident: Incident) => void;
  patchIncident: (incident: Partial<Incident> & { id: number }) => void;
}

const MAX_HISTORY = 60;

export const useRealtimeStore = create<RealtimeState>((set, get) => ({
  connected: false,
  liveDevices: {},
  liveIncidents: [],
  threatHistory: [],

  setConnected: (connected) => set({ connected }),

  applySensorUpdate: (msg) => {
    const current = get();
    const nextDevices = {
      ...current.liveDevices,
      [msg.device_id]: {
        deviceId: msg.device_id,
        deviceCode: msg.device_code,
        reading: msg.reading,
        reasoning: msg.ai.reasoning,
        recommendedAction: msg.ai.recommended_action,
        inferenceTimeMs: msg.ai.inference_time_ms,
        batteryPct: msg.device_status.battery_pct,
        signalStrength: msg.device_status.signal_strength,
        status: msg.device_status.status,
      },
    };

    const maxScore = Math.max(...Object.values(nextDevices).map((d) => d.reading.threat_score), 0);
    const history = [...current.threatHistory, { t: Date.now(), score: maxScore }].slice(-MAX_HISTORY);

    set({ liveDevices: nextDevices, threatHistory: history });
  },

  addIncident: (incident) => {
    set((state) => ({ liveIncidents: [incident, ...state.liveIncidents].slice(0, 50) }));
  },

  patchIncident: (patch) => {
    set((state) => ({
      liveIncidents: state.liveIncidents.map((i) => (i.id === patch.id ? { ...i, ...patch } : i)),
    }));
  },
}));
