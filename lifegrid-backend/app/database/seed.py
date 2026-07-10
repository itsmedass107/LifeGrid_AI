"""
Idempotent seed: runs on every startup, only inserts if tables are empty.
Gives the app real, sensible demo data immediately after clone + install,
with zero manual setup — required for judges to see something the moment
`uvicorn app.main:app --reload` finishes booting.
"""
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.user import User, UserRole
from app.models.device import Device, DeviceStatus
from app.models.audit_log import AuditLog
from app.core.security import hash_password


DEMO_USERS = [
    dict(full_name="Aditi Rao", email="admin@lifegrid.ai", password="Admin@123", role=UserRole.admin),
    dict(full_name="Rohan Mehta", email="operator@lifegrid.ai", password="Operator@123", role=UserRole.operator),
    dict(full_name="Priya Nair", email="viewer@lifegrid.ai", password="Viewer@123", role=UserRole.viewer),
]

DEMO_DEVICES = [
    dict(device_code="LG-UNO-001", name="Gateway Alpha", location="Main Lobby", floor="1", zone="A", pos_x=20, pos_y=30),
    dict(device_code="LG-UNO-002", name="Gateway Bravo", location="Server Room", floor="1", zone="B", pos_x=70, pos_y=25),
    dict(device_code="LG-UNO-003", name="Gateway Charlie", location="Cafeteria", floor="2", zone="A", pos_x=35, pos_y=65),
    dict(device_code="LG-UNO-004", name="Gateway Delta", location="Lecture Hall 2B", floor="2", zone="C", pos_x=80, pos_y=70),
    dict(device_code="LG-UNO-005", name="Gateway Echo", location="Loading Dock", floor="0", zone="D", pos_x=15, pos_y=85),
    dict(device_code="LG-UNO-006", name="Gateway Foxtrot", location="East Corridor", floor="1", zone="C", pos_x=55, pos_y=45),
]


def run_seed(db: Session):
    if db.query(User).count() == 0:
        for u in DEMO_USERS:
            db.add(User(
                full_name=u["full_name"],
                email=u["email"],
                hashed_password=hash_password(u["password"]),
                role=u["role"],
            ))
        db.commit()

    if db.query(Device).count() == 0:
        for d in DEMO_DEVICES:
            db.add(Device(status=DeviceStatus.online, battery_pct=100.0, signal_strength=98.0, **d))
        db.commit()

    if db.query(AuditLog).count() == 0:
        db.add(AuditLog(
            actor_name="System",
            action="SYSTEM_INITIALIZED",
            detail="LifeGrid AI platform initialized with demo fleet and accounts.",
            ip_address="127.0.0.1",
        ))
        db.commit()
