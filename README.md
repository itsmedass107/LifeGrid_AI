# LifeGrid AI — Edge AI Emergency Intelligence Platform

A single, cohesive full-stack application: React 19 + TypeScript frontend,
FastAPI + SQLite backend, realtime WebSocket telemetry, an explainable
sensor-fusion AI engine, and reference Arduino UNO Q firmware.

Built for the Qualcomm Edge AI Hackathon.

## What this demonstrates

```
Sensors (MQ2, MQ135, DHT22, Flame, PIR, Ultrasonic)
        ↓
Arduino UNO Q  (arduino/lifegrid_uno_q — real firmware, or the built-in
                simulator standing in for it during development/demo)
        ↓
FastAPI backend ingestion  →  SQLite persistence
        ↓
Edge AI Fusion Engine (app/ai/engine.py) — explainable, rule-weighted
scoring. Every threat score is traceable to the exact sensor values and
rule that produced it.
        ↓
WebSocket broadcast (single channel: /ws/live)
        ↓
React dashboard — Mission Control, Incident Center, Device Center,
Digital Twin, Analytics, Admin Console — all update live, no polling
required for realtime data.
```

The core engineering argument: **on-device/edge inference removes the
network round-trip from the safety-critical path.** The simulator and the
Arduino firmware emit the identical JSON schema specifically so that
swapping software simulation for real hardware is a one-file change in
`lifegrid-backend/app/hardware/simulator.py` — nothing downstream (AI
engine, database, WebSocket, frontend) needs to change.

## Project structure

```
Life_Grid/
├── lifegrid-frontend/     React 19 + TS + Vite + Tailwind
├── lifegrid-backend/      FastAPI + SQLAlchemy + SQLite
├── arduino/               Reference UNO Q firmware (.ino)
└── docs/                  This README
```

## Running it

### Backend

```bash
cd npm run lifegrid-backend
python3 -m venv .venv && source .venv/bin/activate   # optional but recommended
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend boots on `http://localhost:8000`. On first run it automatically:
- creates all SQLite tables,
- seeds 3 demo accounts (admin / operator / viewer) and 6 demo devices,
- starts the background sensor simulator, which begins broadcasting live
  telemetry over WebSocket immediately.

Interactive API docs: `http://localhost:8000/docs`

### Frontend

```bash
cd lifegrid-frontend
npm install
npm run dev
```

Frontend boots on `http://localhost:5173` and proxies `/api` and `/ws` to
the backend (see `vite.config.ts`) — no CORS configuration needed for
local development.

### Demo accounts

| Role     | Email                  | Password       |
|----------|-------------------------|----------------|
| Admin    | admin@lifegrid.ai       | Admin@123      |
| Operator | operator@lifegrid.ai    | Operator@123   |
| Viewer   | viewer@lifegrid.ai      | Viewer@123     |

The login screen has one-click buttons to fill these in.

## Using real Arduino UNO Q hardware instead of the simulator

1. Wire the sensors as documented in `arduino/lifegrid_uno_q/lifegrid_uno_q.ino`.
2. Flash the firmware (Arduino IDE, with DHT, ArduinoJson, and Adafruit
   SSD1306/GFX libraries installed).
3. On the backend, replace the call to `generate_reading()` in
   `app/hardware/simulator.py` with a serial reader that parses the JSON
   line the firmware emits each cycle — the field names already match
   `SensorReading` exactly, so no schema changes are needed.
4. Everything downstream (AI engine → DB → WebSocket → frontend) works
   unmodified.

## Explainable AI

`app/ai/engine.py` implements a weighted, rule-based sensor fusion scorer
rather than a black-box model. Each contributing rule (e.g. "MQ2 gas
exceeded threshold X") is recorded and surfaced in the Incident Center's
explainability panel — judges and operators can see exactly why the AI
raised an alert, not just that it did.

## Known constraints (being upfront)

- The sensor simulator generates realistic, physically-plausible synthetic
  data with occasional randomized escalation events (~4% chance per tick
  per device) so the platform has something to react to during a live
  demo without needing physical hardware present.
- `SECRET_KEY` in `app/core/config.py` has a development default — set a
  real value via `.env` (see `.env.example`) before any real deployment.
- This was built and syntax-verified without live network access to
  install npm/pip packages; the actual `npm install` / `pip install`
  steps above are the real verification step and are expected to succeed
  since all dependencies are pinned to stable, compatible versions.
