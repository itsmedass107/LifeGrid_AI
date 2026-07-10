import enum
from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, DateTime, Enum, Float, ForeignKey, JSON
from sqlalchemy.orm import relationship

from app.database.session import Base


class IncidentSeverity(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class IncidentStatus(str, enum.Enum):
    open = "open"
    acknowledged = "acknowledged"
    responding = "responding"
    resolved = "resolved"


class IncidentType(str, enum.Enum):
    fire = "fire"
    smoke = "smoke"
    gas_leak = "gas_leak"
    heat_risk = "heat_risk"
    motion_risk = "motion_risk"
    crowd_risk = "crowd_risk"
    structural_risk = "structural_risk"


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(Integer, ForeignKey("devices.id"), nullable=False)

    incident_type = Column(Enum(IncidentType), nullable=False)
    severity = Column(Enum(IncidentSeverity), nullable=False)
    status = Column(Enum(IncidentStatus), default=IncidentStatus.open)

    title = Column(String, nullable=False)
    ai_summary = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)  # 0-100

    # Explainability: which sensor values triggered this, and what rule fired.
    # Stored as JSON so the frontend can render a structured "why" panel.
    reasoning = Column(JSON, nullable=False)
    recommended_action = Column(String, nullable=False)

    assigned_responder = Column(String, nullable=True)
    location = Column(String, nullable=False)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    resolved_at = Column(DateTime, nullable=True)

    device = relationship("Device")
