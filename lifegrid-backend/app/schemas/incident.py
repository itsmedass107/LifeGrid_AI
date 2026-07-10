from datetime import datetime
from typing import Any
from pydantic import BaseModel

from app.models.incident import IncidentSeverity, IncidentStatus, IncidentType


class IncidentOut(BaseModel):
    id: int
    device_id: int
    incident_type: IncidentType
    severity: IncidentSeverity
    status: IncidentStatus
    title: str
    ai_summary: str
    confidence: float
    reasoning: Any
    recommended_action: str
    assigned_responder: str | None
    location: str
    created_at: datetime
    resolved_at: datetime | None

    class Config:
        from_attributes = True


class IncidentUpdate(BaseModel):
    status: IncidentStatus | None = None
    assigned_responder: str | None = None
