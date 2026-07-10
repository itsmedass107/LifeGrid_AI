from datetime import datetime
from pydantic import BaseModel


class SensorReadingOut(BaseModel):
    id: int
    device_id: int
    gas_mq2_ppm: float
    gas_mq135_ppm: float
    temperature_c: float
    humidity_pct: float
    flame_detected: float
    motion_detected: float
    crowd_distance_cm: float
    threat_score: float
    timestamp: datetime

    class Config:
        from_attributes = True
