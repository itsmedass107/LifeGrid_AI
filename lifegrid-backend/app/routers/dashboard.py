from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.device import Device, DeviceStatus
from app.models.incident import Incident, IncidentStatus
from app.models.sensor_reading import SensorReading
from app.models.user import User
from app.core.deps import get_current_user
from app.schemas.device import DeviceOut
from app.schemas.incident import IncidentOut

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/overview")
def overview(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    devices = db.query(Device).order_by(Device.id).all()
    online = sum(1 for d in devices if d.status == DeviceStatus.online)

    open_incidents = (
        db.query(Incident)
        .filter(Incident.status.in_([IncidentStatus.open, IncidentStatus.acknowledged, IncidentStatus.responding]))
        .order_by(Incident.created_at.desc())
        .limit(10)
        .all()
    )

    avg_threat = db.query(func.avg(SensorReading.threat_score)).scalar() or 0.0
    max_recent_threat = (
        db.query(func.max(SensorReading.threat_score))
        .order_by(SensorReading.timestamp.desc())
        .scalar() or 0.0
    )

    latest_per_device = []
    for d in devices:
        latest = (
            db.query(SensorReading)
            .filter(SensorReading.device_id == d.id)
            .order_by(SensorReading.timestamp.desc())
            .first()
        )
        latest_per_device.append({
            "device": DeviceOut.model_validate(d).model_dump(mode="json"),
            "latest_reading": {
                "gas_mq2_ppm": latest.gas_mq2_ppm,
                "gas_mq135_ppm": latest.gas_mq135_ppm,
                "temperature_c": latest.temperature_c,
                "humidity_pct": latest.humidity_pct,
                "flame_detected": latest.flame_detected,
                "motion_detected": latest.motion_detected,
                "crowd_distance_cm": latest.crowd_distance_cm,
                "threat_score": latest.threat_score,
                "timestamp": latest.timestamp.isoformat(),
            } if latest else None,
        })

    return {
        "fleet": {
            "total_devices": len(devices),
            "online_devices": online,
            "offline_devices": len(devices) - online,
        },
        "risk": {
            "current_threat_score": round(max_recent_threat, 1),
            "average_threat_score": round(avg_threat, 1),
        },
        "incidents": {
            "open_count": len(open_incidents),
            "recent": [IncidentOut.model_validate(i).model_dump(mode="json") for i in open_incidents],
        },
        "devices": latest_per_device,
    }
