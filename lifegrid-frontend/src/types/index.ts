export type UserRole = "admin" | "operator" | "viewer";

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  last_login: string | null;
}

export type DeviceStatus = "online" | "offline" | "warning" | "restarting";

export interface Device {
  id: number;
  device_code: string;
  name: string;
  location: string;
  floor: string;
  zone: string;
  pos_x: number;
  pos_y: number;
  status: DeviceStatus;
  battery_pct: number;
  signal_strength: number;
  firmware_version: string;
  last_heartbeat: string;
}

export interface SensorReading {
  gas_mq2_ppm: number;
  gas_mq135_ppm: number;
  temperature_c: number;
  humidity_pct: number;
  flame_detected: number;
  motion_detected: number;
  crowd_distance_cm: number;
  threat_score: number;
  confidence?: number;
  timestamp: string;
}

export type IncidentSeverity = "low" | "medium" | "high" | "critical";
export type IncidentStatus = "open" | "acknowledged" | "responding" | "resolved";
export type IncidentType =
  | "fire" | "smoke" | "gas_leak" | "heat_risk"
  | "motion_risk" | "crowd_risk" | "structural_risk";

export interface ReasoningEntry {
  rule: string;
  sensor: string;
  value: string;
  threshold: string;
  explanation: string;
}

export interface Incident {
  id: number;
  device_id: number;
  incident_type: IncidentType;
  severity: IncidentSeverity;
  status: IncidentStatus;
  title: string;
  ai_summary: string;
  confidence: number;
  reasoning: ReasoningEntry[];
  recommended_action: string;
  assigned_responder: string | null;
  location: string;
  created_at: string;
  resolved_at: string | null;
}

export interface DashboardOverview {
  fleet: {
    total_devices: number;
    online_devices: number;
    offline_devices: number;
  };
  risk: {
    current_threat_score: number;
    average_threat_score: number;
  };
  incidents: {
    open_count: number;
    recent: Incident[];
  };
  devices: {
    device: Device;
    latest_reading: SensorReading | null;
  }[];
}

export interface AnalyticsSummary {
  total_incidents: number;
  resolved_incidents: number;
  avg_response_time_minutes: number;
  fleet_uptime_pct: number;
  incident_frequency: { label: string; count: number }[];
  device_uptime: { label: string; uptime_pct: number }[];
  threat_trend: { label: string; avg_threat_score: number }[];
  incidents_by_severity: Record<string, number>;
  incidents_by_type: Record<string, number>;
}

export interface SystemHealth {
  api_status: string;
  database_status: string;
  edge_ai_status: string;
  cloud_sync_status: string;
  websocket_connections: number;
  inference_time_ms: number;
  cpu_usage_pct: number;
  memory_usage_pct: number;
  model_name: string;
  model_version: string;
}

export interface AuditLogEntry {
  id: number;
  actor_name: string;
  action: string;
  detail: string | null;
  ip_address: string | null;
  created_at: string;
}

// WebSocket message envelope types
export interface WsSensorUpdate {
  type: "sensor_update";
  device_id: number;
  device_code: string;
  reading: SensorReading;
  ai: {
    reasoning: ReasoningEntry[];
    recommended_action: string;
    inference_time_ms: number;
  };
  device_status: {
    battery_pct: number;
    signal_strength: number;
    status: DeviceStatus;
  };
}

export interface WsIncidentCreated {
  type: "incident_created";
  incident: Incident;
}

export interface WsIncidentUpdated {
  type: "incident_updated";
  incident: Partial<Incident> & { id: number };
}

export type WsMessage = WsSensorUpdate | WsIncidentCreated | WsIncidentUpdated;
