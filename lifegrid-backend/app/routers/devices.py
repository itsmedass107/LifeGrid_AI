from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.device import Device, DeviceStatus
from app.models.sensor_reading import SensorReading
from app.models.user import User, UserRole
from app.models.audit_log import AuditLog
from app.core.deps import get_current_user, require_role
from app.schemas.device import DeviceOut, DeviceCreate, DeviceCommand
from app.schemas.sensor import SensorReadingOut

router = APIRouter(prefix="/api/devices", tags=["Devices"])


@router.get("", response_model=list[DeviceOut])
def list_devices(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Device).order_by(Device.id).all()


@router.get("/{device_id}", response_model=DeviceOut)
def get_device(device_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    device = db.query(Device).filter(Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    return device


@router.get("/{device_id}/readings", response_model=list[SensorReadingOut])
def get_device_readings(device_id: int, limit: int = 50, db: Session = Depends(get_db),
                         current_user: User = Depends(get_current_user)):
    readings = (
        db.query(SensorReading)
        .filter(SensorReading.device_id == device_id)
        .order_by(SensorReading.timestamp.desc())
        .limit(limit)
        .all()
    )
    return list(reversed(readings))


@router.post("", response_model=DeviceOut)
def create_device(payload: DeviceCreate, db: Session = Depends(get_db),
                   current_user: User = Depends(require_role(UserRole.admin, UserRole.operator))):
    if db.query(Device).filter(Device.device_code == payload.device_code).first():
        raise HTTPException(status_code=400, detail="Device code already exists")
    device = Device(status=DeviceStatus.online, battery_pct=100.0, signal_strength=100.0, **payload.model_dump())
    db.add(device)
    db.add(AuditLog(user_id=current_user.id, actor_name=current_user.full_name,
                     action="DEVICE_ADDED", detail=f"Added device {payload.device_code}"))
    db.commit()
    db.refresh(device)
    return device


@router.post("/{device_id}/command", response_model=DeviceOut)
def send_command(device_id: int, payload: DeviceCommand, db: Session = Depends(get_db),
                  current_user: User = Depends(require_role(UserRole.admin, UserRole.operator))):
    device = db.query(Device).filter(Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")

    if payload.command == "restart":
        device.status = DeviceStatus.restarting
        device.last_heartbeat = datetime.now(timezone.utc)
    elif payload.command == "ota_update":
        major, minor, patch = device.firmware_version.split(".")
        device.firmware_version = f"{major}.{minor}.{int(patch) + 1}"
        device.status = DeviceStatus.online
    elif payload.command == "calibrate":
        device.status = DeviceStatus.online
    else:
        raise HTTPException(status_code=400, detail="Unknown command")

    db.add(AuditLog(user_id=current_user.id, actor_name=current_user.full_name,
                     action=f"DEVICE_COMMAND_{payload.command.upper()}", detail=f"Device {device.device_code}"))
    db.commit()
    db.refresh(device)
    return device


@router.delete("/{device_id}")
def delete_device(device_id: int, db: Session = Depends(get_db),
                   current_user: User = Depends(require_role(UserRole.admin))):
    device = db.query(Device).filter(Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    db.delete(device)
    db.add(AuditLog(user_id=current_user.id, actor_name=current_user.full_name,
                     action="DEVICE_REMOVED", detail=f"Removed device {device.device_code}"))
    db.commit()
    return {"message": "Device removed"}
