from pydantic import BaseModel


class IncidentFrequencyPoint(BaseModel):
    label: str
    count: int


class UptimePoint(BaseModel):
    label: str
    uptime_pct: float


class ThreatTrendPoint(BaseModel):
    label: str
    avg_threat_score: float


class AnalyticsSummary(BaseModel):
    total_incidents: int
    resolved_incidents: int
    avg_response_time_minutes: float
    fleet_uptime_pct: float
    incident_frequency: list[IncidentFrequencyPoint]
    device_uptime: list[UptimePoint]
    threat_trend: list[ThreatTrendPoint]
    incidents_by_severity: dict[str, int]
    incidents_by_type: dict[str, int]


class AuditLogOut(BaseModel):
    id: int
    actor_name: str
    action: str
    detail: str | None
    ip_address: str | None
    created_at: str

    class Config:
        from_attributes = True


class SystemHealth(BaseModel):
    api_status: str
    database_status: str
    edge_ai_status: str
    cloud_sync_status: str
    websocket_connections: int
    inference_time_ms: float
    cpu_usage_pct: float
    memory_usage_pct: float
    model_name: str
    model_version: str
