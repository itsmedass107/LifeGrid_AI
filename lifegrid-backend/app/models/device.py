import enum
from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, DateTime, Enum, Float
from sqlalchemy.orm import relationship

from app.database.session import Base


class DeviceStatus(str, enum.Enum):
    online = "online"
    offline = "offline"
    warning = "warning"
    restarting = "restarting"


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    device_code = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    location = Column(String, nullable=False)
    floor = Column(String, nullable=False, default="1")
    zone = Column(String, nullable=False, default="A")
    pos_x = Column(Float, default=50.0)  # percentage position on digital twin floor plan
    pos_y = Column(Float, default=50.0)

    status = Column(Enum(DeviceStatus), default=DeviceStatus.online)
    battery_pct = Column(Float, default=100.0)
    signal_strength = Column(Float, default=95.0)
    firmware_version = Column(String, default="2.3.1")

    last_heartbeat = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    readings = relationship("SensorReading", back_populates="device", cascade="all, delete-orphan")
