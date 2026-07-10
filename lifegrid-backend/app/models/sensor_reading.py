from datetime import datetime, timezone

from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.database.session import Base


class SensorReading(Base):
    """
    One fused telemetry snapshot from a device: gas (MQ2/MQ135), temperature
    and humidity (DHT22), flame sensor, PIR motion, and ultrasonic distance
    (crowd/occupancy proxy). This is the raw input to the AI engine.
    """
    __tablename__ = "sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(Integer, ForeignKey("devices.id"), nullable=False)

    gas_mq2_ppm = Column(Float, default=0.0)          # smoke / LPG / combustible gas
    gas_mq135_ppm = Column(Float, default=0.0)         # air quality / CO2 equivalent
    temperature_c = Column(Float, default=22.0)
    humidity_pct = Column(Float, default=45.0)
    flame_detected = Column(Float, default=0.0)        # 0-1 confidence
    motion_detected = Column(Float, default=0.0)        # 0-1 confidence (PIR)
    crowd_distance_cm = Column(Float, default=300.0)    # ultrasonic proxy for crowd density

    threat_score = Column(Float, default=0.0)           # AI fused output 0-100
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    device = relationship("Device", back_populates="readings")
