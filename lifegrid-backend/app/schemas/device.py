from datetime import datetime
from pydantic import BaseModel

from app.models.device import DeviceStatus


class DeviceOut(BaseModel):
    id: int
    device_code: str
    name: str
    location: str
    floor: str
    zone: str
    pos_x: float
    pos_y: float
    status: DeviceStatus
    battery_pct: float
    signal_strength: float
    firmware_version: str
    last_heartbeat: datetime

    class Config:
        from_attributes = True


class DeviceCreate(BaseModel):
    device_code: str
    name: str
    location: str
    floor: str = "1"
    zone: str = "A"
    pos_x: float = 50.0
    pos_y: float = 50.0


class DeviceCommand(BaseModel):
    command: str  # "restart" | "ota_update" | "calibrate"
