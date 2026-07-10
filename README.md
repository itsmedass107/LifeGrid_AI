# LifeGrid AI

**LifeGrid AI** is an Edge AI-powered emergency intelligence platform designed to improve safety in schools, colleges, hospitals, laboratories, industries, and public buildings. The system continuously monitors environmental conditions using IoT sensors and uses AI to detect hazards in real time. By combining hardware, edge computing, cloud synchronization, and an interactive dashboard, LifeGrid AI helps reduce emergency response time and provides actionable insights before incidents become critical.

---

## Features

- Real-time monitoring of environmental conditions
- Live dashboard with sensor telemetry and threat analytics
- AI-powered threat score calculation
- Digital Twin visualization of monitored facilities
- Incident management with priority-based alerts
- Device management for connected gateways
- Historical analytics and trend visualization
- Cloud synchronization for remote monitoring
- Edge AI inference with low latency
- Explainable AI recommendations for detected incidents

---

## Hardware

LifeGrid AI supports the following hardware components:

- Arduino UNO R4 WiFi / Qualcomm-supported development board
- MQ2 Gas Sensor
- MQ135 Air Quality Sensor
- Flame Sensor
- DHT22 Temperature and Humidity Sensor
- PIR Motion Sensor

The sensors continuously collect environmental data and transmit it to the backend for AI analysis.

---

## Software Stack

### Frontend

- React
- TypeScript
- Tailwind CSS
- Vite

### Backend

- FastAPI
- Python
- SQLite
- WebSockets

### AI

- Edge AI Threat Engine
- Sensor Fusion
- Explainable AI
- Risk Scoring Model

---

## Project Structure

```
Life_Grid/
│
├── arduino/
├── docs/
├── lifegrid-backend/
├── lifegrid-frontend/
├── LICENSE
└── README.md
```

---

## Installation

### Clone the repository

```bash
git clone https://github.com/itsmedass107/LifeGrid_AI.git

cd Life_Grid
```

### Frontend

```bash
cd lifegrid-frontend

npm install

npm run dev
```

The frontend starts at

```
http://localhost:5173
```

---

### Backend

```bash
cd lifegrid-backend

python -m venv .venv
```

Windows

```bash
.venv\Scripts\activate
```

Linux / macOS

```bash
source .venv/bin/activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

Start the server

```bash
uvicorn app.main:app --reload
```

Backend API

```
http://localhost:8000
```

---

## Usage

### Dashboard

Displays live sensor values, connected devices, threat score, and recent incidents.

### Incident Center

Shows active incidents with severity levels, AI confidence, timestamps, and recommended actions.

### Device Center

Monitors the health and status of all connected gateways and sensors.

### Digital Twin

Provides a real-time visualization of the monitored environment and highlights affected areas.

### Analytics

Displays historical trends, AI performance metrics, and sensor statistics.

### History

Maintains an audit log of previous incidents and system events.

### Settings

Allows configuration of thresholds, alert preferences, and connected devices.

---

## AI Workflow

1. Sensors collect environmental data.
2. Arduino processes the readings.
3. Data is transmitted to the backend.
4. Sensor Fusion combines all readings.
5. AI calculates a Threat Score.
6. Explainable AI generates reasoning.
7. Dashboard updates in real time.
8. Alerts are generated if thresholds are exceeded.

---

## Future Improvements

- Qualcomm AI Hub model deployment
- Snapdragon X Elite AI PC optimization
- Mobile application
- Offline Edge AI inference
- Camera-based smoke and fire detection
- Predictive maintenance
- Multi-building deployment

---

## Demo

Demo screenshots are available inside the **docs/** folder.

---

## Team

Team Name: Code Syndicate

Members

- Nikhil Dass
- Mohamed Abdulla N
- Netra V
- Preethiga A T

---

## License

This project is licensed under the MIT License.

See the LICENSE file for more information.
