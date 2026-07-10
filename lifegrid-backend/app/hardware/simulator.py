"""
Sensor simulator: generates physically plausible telemetry for each seeded
device on a fixed interval, in the exact schema the real Arduino UNO Q
firmware emits over serial (see /arduino/lifegrid_uno_q/lifegrid_uno_q.ino).

Swapping this for a real serial reader is a one-file change: replace
`generate_reading()` with a parser over the UART/USB stream and everything
downstream (AI engine, DB writes, WebSocket broadcast) is untouched. That
boundary is deliberate — it's what makes this "Edge AI" story credible.
"""
import asyncio
import random
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.database.session import SessionLocal
from app.models.device import Device, DeviceStatus
from app.models.sensor_reading import SensorReading
from app.models.incident import Incident, IncidentSeverity, IncidentStatus, IncidentType
from app.ai.engine import run_inference
from app.websocket.manager import ws_manager
from app.core.config import settings

# Per-device simulation state so readings drift realistically instead of
# being pure random noise every tick.
_device_state: dict[int, dict] = {}

# Small chance per tick per device of an escalating "event" (fire drill /
# real hackathon demo trigger) so the platform has something to react to.
EVENT_CHANCE = 0.04
EVENT_DURATION_TICKS = 6


def _baseline_state():
    return {
        "gas_mq2_ppm": random.uniform(40, 90),
        "gas_mq135_ppm": random.uniform(150, 250),
        "temperature_c": random.uniform(21, 26),
        "humidity_pct": random.uniform(35, 55),
        "flame_detected": 0.0,
        "motion_detected": random.uniform(0, 0.3),
        "crowd_distance_cm": random.uniform(150, 400),
        "event_ticks_remaining": 0,
    }


def _drift(value, lo, hi, step):
    value += random.uniform(-step, step)
    return max(lo, min(hi, value))


def generate_reading(device_id: int) -> dict:
    state = _device_state.setdefault(device_id, _baseline_state())

    if state["event_ticks_remaining"] <= 0 and random.random() < EVENT_CHANCE:
        state["event_ticks_remaining"] = EVENT_DURATION_TICKS

    if state["event_ticks_remaining"] > 0:
        # Escalating event: ramp gas/flame/temperature up over the event window
        state["gas_mq2_ppm"] = min(650, state["gas_mq2_ppm"] + random.uniform(60, 140))
        state["gas_mq135_ppm"] = min(750, state["gas_mq135_ppm"] + random.uniform(30, 80))
        state["temperature_c"] = min(75, state["temperature_c"] + random.uniform(2, 6))
        state["flame_detected"] = min(1.0, state["flame_detected"] + random.uniform(0.15, 0.35))
        state["motion_detected"] = min(1.0, state["motion_detected"] + random.uniform(0.1, 0.3))
        state["event_ticks_remaining"] -= 1
    else:
        # Normal drift back toward baseline
        state["gas_mq2_ppm"] = _drift(state["gas_mq2_ppm"], 30, 120, 8)
        state["gas_mq135_ppm"] = _drift(state["gas_mq135_ppm"], 120, 280, 10)
        state["temperature_c"] = _drift(state["temperature_c"], 20, 28, 0.4)
        state["flame_detected"] = max(0.0, state["flame_detected"] - 0.25)
        state["motion_detected"] = _drift(state["motion_detected"], 0, 0.4, 0.15)
        state["crowd_distance_cm"] = _drift(state["crowd_distance_cm"], 60, 450, 30)

    state["humidity_pct"] = _drift(state["humidity_pct"], 30, 65, 1.5)

    return {
        "gas_mq2_ppm": round(state["gas_mq2_ppm"], 1),
        "gas_mq135_ppm": round(state["gas_mq135_ppm"], 1),
        "temperature_c": round(state["temperature_c"], 1),
        "humidity_pct": round(state["humidity_pct"], 1),
        "flame_detected": round(state["flame_detected"], 2),
        "motion_detected": round(state["motion_detected"], 2),
        "crowd_distance_cm": round(state["crowd_distance_cm"], 1),
    }


async def simulation_loop():
    if not settings.simulator_enabled:
        return
    while True:
        try:
            await _tick()
        except Exception as e:  # never let one bad tick kill the loop
            print(f"[simulator] tick error: {e}")
        await asyncio.sleep(settings.simulator_interval_seconds)


async def _tick():
    db: Session = SessionLocal()
    try:
        devices = db.query(Device).all()
        for device in devices:
            if device.status == DeviceStatus.offline:
                continue

            raw = generate_reading(device.id)
            result = run_inference(raw)

            reading = SensorReading(
                device_id=device.id,
                threat_score=result.threat_score,
                **raw,
            )
            db.add(reading)

            device.last_heartbeat = datetime.now(timezone.utc)
            device.battery_pct = max(5.0, device.battery_pct - random.uniform(0, 0.05))
            device.signal_strength = max(40.0, min(100.0, device.signal_strength + random.uniform(-2, 2)))

            new_incident = None
            if result.incident_type and result.threat_score >= 25:
                # Avoid spamming duplicate incidents: only create if no open
                # incident of the same type exists for this device.
                existing = (
                    db.query(Incident)
                    .filter(
                        Incident.device_id == device.id,
                        Incident.incident_type == result.incident_type,
                        Incident.status.in_([IncidentStatus.open, IncidentStatus.acknowledged, IncidentStatus.responding]),
                    )
                    .first()
                )
                if not existing:
                    new_incident = Incident(
                        device_id=device.id,
                        incident_type=IncidentType(result.incident_type),
                        severity=IncidentSeverity(result.severity),
                        status=IncidentStatus.open,
                        title=f"{result.incident_type.replace('_', ' ').title()} detected — {device.name}",
                        ai_summary=(
                            f"Edge AI fusion engine flagged {result.incident_type.replace('_', ' ')} "
                            f"with {result.confidence:.0f}% confidence at {device.location}."
                        ),
                        confidence=result.confidence,
                        reasoning=result.reasoning,
                        recommended_action=result.recommended_action,
                        location=device.location,
                    )
                    db.add(new_incident)

            db.commit()
            db.refresh(reading)
            if new_incident:
                db.refresh(new_incident)

            payload = {
                "type": "sensor_update",
                "device_id": device.id,
                "device_code": device.device_code,
                "reading": {
                    "gas_mq2_ppm": raw["gas_mq2_ppm"],
                    "gas_mq135_ppm": raw["gas_mq135_ppm"],
                    "temperature_c": raw["temperature_c"],
                    "humidity_pct": raw["humidity_pct"],
                    "flame_detected": raw["flame_detected"],
                    "motion_detected": raw["motion_detected"],
                    "crowd_distance_cm": raw["crowd_distance_cm"],
                    "threat_score": result.threat_score,
                    "confidence": result.confidence,
                    "timestamp": reading.timestamp.isoformat(),
                },
                "ai": {
                    "reasoning": result.reasoning,
                    "recommended_action": result.recommended_action,
                    "inference_time_ms": result.inference_time_ms,
                },
                "device_status": {
                    "battery_pct": round(device.battery_pct, 1),
                    "signal_strength": round(device.signal_strength, 1),
                    "status": device.status.value,
                },
            }
            await ws_manager.broadcast(payload)

            if new_incident:
                await ws_manager.broadcast({
                    "type": "incident_created",
                    "incident": {
                        "id": new_incident.id,
                        "device_id": new_incident.device_id,
                        "incident_type": new_incident.incident_type.value,
                        "severity": new_incident.severity.value,
                        "status": new_incident.status.value,
                        "title": new_incident.title,
                        "ai_summary": new_incident.ai_summary,
                        "confidence": new_incident.confidence,
                        "reasoning": new_incident.reasoning,
                        "recommended_action": new_incident.recommended_action,
                        "location": new_incident.location,
                        "created_at": new_incident.created_at.isoformat(),
                    },
                })
    finally:
        db.close()
