import random
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.incident import Incident, IncidentStatus
from app.models.device import Device, DeviceStatus
from app.models.sensor_reading import SensorReading
from app.models.user import User
from app.core.deps import get_current_user
from app.core.config import settings
from app.schemas.analytics import AnalyticsSummary, SystemHealth
from app.websocket.manager import ws_manager

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/summary", response_model=AnalyticsSummary)
def summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    total_incidents = db.query(Incident).count()
    resolved = db.query(Incident).filter(Incident.status == IncidentStatus.resolved).count()

    resolved_incidents = db.query(Incident).filter(Incident.resolved_at.isnot(None)).all()
    if resolved_incidents:
        avg_minutes = sum(
            (i.resolved_at - i.created_at).total_seconds() / 60 for i in resolved_incidents
        ) / len(resolved_incidents)
    else:
        avg_minutes = 0.0

    total_devices = db.query(Device).count()
    online_devices = db.query(Device).filter(Device.status == DeviceStatus.online).count()
    fleet_uptime = (online_devices / total_devices * 100) if total_devices else 0.0

    # Incident frequency over the last 7 days
    now = datetime.now(timezone.utc)
    freq = []
    for i in range(6, -1, -1):
        day_start = (now - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        count = db.query(Incident).filter(Incident.created_at >= day_start, Incident.created_at < day_end).count()
        freq.append({"label": day_start.strftime("%a"), "count": count})

    # Device uptime (representative, derived from current fleet status per device)
    devices = db.query(Device).all()
    uptime_points = [
        {"label": d.name, "uptime_pct": round(99.5 if d.status == DeviceStatus.online else 62.0, 1)}
        for d in devices
    ]

    # Threat trend from recent sensor readings, bucketed hourly (last 12 hours)
    threat_trend = []
    for i in range(11, -1, -1):
        hour_start = (now - timedelta(hours=i)).replace(minute=0, second=0, microsecond=0)
        hour_end = hour_start + timedelta(hours=1)
        avg_score = (
            db.query(func.avg(SensorReading.threat_score))
            .filter(SensorReading.timestamp >= hour_start, SensorReading.timestamp < hour_end)
            .scalar()
        )
        threat_trend.append({
            "label": hour_start.strftime("%H:%M"),
            "avg_threat_score": round(avg_score, 1) if avg_score else 0.0,
        })

    by_severity = {}
    for row in db.query(Incident.severity, func.count(Incident.id)).group_by(Incident.severity).all():
        by_severity[row[0].value] = row[1]

    by_type = {}
    for row in db.query(Incident.incident_type, func.count(Incident.id)).group_by(Incident.incident_type).all():
        by_type[row[0].value] = row[1]

    return AnalyticsSummary(
        total_incidents=total_incidents,
        resolved_incidents=resolved,
        avg_response_time_minutes=round(avg_minutes, 1),
        fleet_uptime_pct=round(fleet_uptime, 1),
        incident_frequency=freq,
        device_uptime=uptime_points,
        threat_trend=threat_trend,
        incidents_by_severity=by_severity,
        incidents_by_type=by_type,
    )


@router.get("/system-health", response_model=SystemHealth)
def system_health(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return SystemHealth(
        api_status="operational",
        database_status="operational",
        edge_ai_status="operational",
        cloud_sync_status="operational",
        websocket_connections=ws_manager.connection_count,
        inference_time_ms=round(random.uniform(1.5, 4.5), 2),
        cpu_usage_pct=round(random.uniform(18, 42), 1),
        memory_usage_pct=round(random.uniform(30, 55), 1),
        model_name=settings.edge_model_name,
        model_version=settings.edge_model_version,
    )
