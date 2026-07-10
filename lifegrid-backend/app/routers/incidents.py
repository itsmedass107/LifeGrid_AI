from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.incident import Incident, IncidentStatus, IncidentSeverity, IncidentType
from app.models.user import User
from app.models.audit_log import AuditLog
from app.core.deps import get_current_user
from app.schemas.incident import IncidentOut, IncidentUpdate
from app.websocket.manager import ws_manager

router = APIRouter(prefix="/api/incidents", tags=["Incidents"])


@router.get("", response_model=list[IncidentOut])
def list_incidents(
    status_filter: IncidentStatus | None = Query(None, alias="status"),
    severity: IncidentSeverity | None = None,
    incident_type: IncidentType | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Incident)
    if status_filter:
        q = q.filter(Incident.status == status_filter)
    if severity:
        q = q.filter(Incident.severity == severity)
    if incident_type:
        q = q.filter(Incident.incident_type == incident_type)
    if search:
        like = f"%{search}%"
        q = q.filter((Incident.title.ilike(like)) | (Incident.location.ilike(like)))
    return q.order_by(Incident.created_at.desc()).all()


@router.get("/{incident_id}", response_model=IncidentOut)
def get_incident(incident_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    return incident


@router.patch("/{incident_id}", response_model=IncidentOut)
async def update_incident(incident_id: int, payload: IncidentUpdate, db: Session = Depends(get_db),
                           current_user: User = Depends(get_current_user)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    if payload.status is not None:
        incident.status = payload.status
        if payload.status == IncidentStatus.resolved:
            incident.resolved_at = datetime.now(timezone.utc)
    if payload.assigned_responder is not None:
        incident.assigned_responder = payload.assigned_responder

    db.add(AuditLog(user_id=current_user.id, actor_name=current_user.full_name,
                     action="INCIDENT_UPDATED", detail=f"Incident #{incident.id} -> {incident.status.value}"))
    db.commit()
    db.refresh(incident)

    await ws_manager.broadcast({
        "type": "incident_updated",
        "incident": {
            "id": incident.id,
            "status": incident.status.value,
            "assigned_responder": incident.assigned_responder,
            "resolved_at": incident.resolved_at.isoformat() if incident.resolved_at else None,
        },
    })
    return incident
