import { apiClient } from "@/api/client";
import type {
  DashboardOverview, Device, SensorReading, Incident, IncidentStatus,
  AnalyticsSummary, SystemHealth, AuditLogEntry, User, UserRole,
} from "@/types";

export async function fetchDashboardOverview(): Promise<DashboardOverview> {
  const res = await apiClient.get<DashboardOverview>("/dashboard/overview");
  return res.data;
}

export async function fetchDevices(): Promise<Device[]> {
  const res = await apiClient.get<Device[]>("/devices");
  return res.data;
}

export async function fetchDeviceReadings(deviceId: number, limit = 50): Promise<SensorReading[]> {
  const res = await apiClient.get<SensorReading[]>(`/devices/${deviceId}/readings`, { params: { limit } });
  return res.data;
}

export async function sendDeviceCommand(deviceId: number, command: "restart" | "ota_update" | "calibrate"): Promise<Device> {
  const res = await apiClient.post<Device>(`/devices/${deviceId}/command`, { command });
  return res.data;
}

export async function fetchIncidents(params?: {
  status?: IncidentStatus; severity?: string; incident_type?: string; search?: string;
}): Promise<Incident[]> {
  const res = await apiClient.get<Incident[]>("/incidents", { params });
  return res.data;
}

export async function updateIncident(id: number, payload: { status?: IncidentStatus; assigned_responder?: string }): Promise<Incident> {
  const res = await apiClient.patch<Incident>(`/incidents/${id}`, payload);
  return res.data;
}

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  const res = await apiClient.get<AnalyticsSummary>("/analytics/summary");
  return res.data;
}

export async function fetchSystemHealth(): Promise<SystemHealth> {
  const res = await apiClient.get<SystemHealth>("/analytics/system-health");
  return res.data;
}

export async function fetchUsers(): Promise<User[]> {
  const res = await apiClient.get<User[]>("/admin/users");
  return res.data;
}

export async function createUser(payload: { full_name: string; email: string; password: string; role: UserRole }): Promise<User> {
  const res = await apiClient.post<User>("/admin/users", payload);
  return res.data;
}

export async function updateUserRole(userId: number, role: UserRole): Promise<User> {
  const res = await apiClient.patch<User>(`/admin/users/${userId}/role`, null, { params: { role } });
  return res.data;
}

export async function toggleUserActive(userId: number): Promise<User> {
  const res = await apiClient.patch<User>(`/admin/users/${userId}/deactivate`);
  return res.data;
}

export async function fetchAuditLogs(limit = 100): Promise<AuditLogEntry[]> {
  const res = await apiClient.get<AuditLogEntry[]>("/admin/audit-logs", { params: { limit } });
  return res.data;
}
