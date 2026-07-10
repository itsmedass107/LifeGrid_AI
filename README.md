# LifeGrid AI

**LifeGrid AI** is an Edge AI-powered emergency intelligence platform designed to improve safety inside educational institutions, offices, hospitals, laboratories, industries, and smart buildings.

The platform continuously monitors environmental conditions using multiple IoT sensors and applies real-time AI-based sensor fusion to identify potential emergencies such as gas leaks, fire outbreaks, abnormal temperatures, poor air quality, and unauthorized human movement.

Instead of relying only on cloud processing, LifeGrid AI performs the majority of inference locally on Qualcomm AI-enabled devices, allowing emergency situations to be detected within milliseconds while reducing latency and maintaining reliability even during network interruptions.

The system also provides a modern Mission Control dashboard where administrators can monitor live devices, manage incidents, visualize buildings through a Digital Twin, and analyze historical data for better decision-making.

---

## Features

- Real-time emergency monitoring using multiple environmental sensors
- AI-powered Sensor Fusion for accurate threat detection
- Dynamic Threat Score generated using multiple sensor inputs
- Interactive Mission Control Dashboard
- Digital Twin visualization for building monitoring
- Live Incident Management System
- Device health monitoring and diagnostics
- Historical analytics and trend visualization
- Edge AI inference using Qualcomm AI PC
- Mobile emergency notifications using Snapdragon devices
- Cloud synchronization for analytics and long-term storage
- Explainable AI output for transparent decision making

---

## System Architecture

```
Sensors
(MQ2, MQ135, Flame, PIR, DHT22)

        │

Arduino UNO Q

        │

Qualcomm AI PC
(Edge AI Inference)

        │

Sensor Fusion Engine

        │

Threat Score Generation

        │

FastAPI Backend

        │

Mission Control Dashboard

        │
 ┌──────────────┬───────────────┬──────────────┐
 │              │               │              │
Device Center Incident Center Digital Twin Analytics
 │
 │
Snapdragon Mobile Alerts

        │

Qualcomm Cloud AI
```

---

## Dashboard Modules

- Mission Control Dashboard
- Incident Center
- Device Center
- Digital Twin
- Analytics
- History
- Admin Console
- Settings

---

## Technology Stack

### Frontend

- React
- TypeScript
- Tailwind CSS
- Framer Motion
- React Query
- Zustand

### Backend

- Python
- FastAPI
- SQLite
- WebSocket
- REST API

### Hardware

- Arduino UNO Q
- MQ2 Gas Sensor
- MQ135 Air Quality Sensor
- Flame Sensor
- PIR Motion Sensor
- DHT22 Temperature & Humidity Sensor

### AI

- Sensor Fusion
- Threat Score Engine
- Explainable AI
- Edge AI Inference

---

## Qualcomm Technologies Used

### Qualcomm AI PC

Runs the AI inference engine locally to perform sensor fusion and emergency prediction with minimal latency.

### Arduino UNO Q

Collects real-time environmental sensor data and streams it to the inference engine.

### Snapdragon Mobile Platform

Receives emergency alerts and allows responders to monitor incidents remotely.

### Qualcomm Cloud AI

Stores historical analytics, synchronizes reports, and supports future AI model improvements.

---

## Installation

### Clone the repository

```bash
git clone https://github.com/<your-username>/LifeGrid-AI.git
cd LifeGrid-AI
```

### Install Frontend

```bash
cd lifegrid-frontend
npm install
```

### Install Backend

```bash
cd ../lifegrid-backend
pip install -r requirements.txt
```

---

## Running the Project

### Start Backend

```bash
uvicorn app.main:app --reload
```

### Start Frontend

```bash
cd ../lifegrid-frontend
npm run dev
```

The application will be available at:

```
http://localhost:5173
```

---

## Usage

### Dashboard

Monitor all connected devices and view the current AI-generated Threat Score.

### Incident Center

View active incidents, assign priorities, acknowledge emergencies, and track response status.

### Device Center

Monitor sensor health, connectivity, battery status, and telemetry from all deployed devices.

### Digital Twin

Visualize the monitored building in an interactive 2.5D model and identify the exact location of emergencies.

### Analytics

Analyze historical incidents, AI predictions, and environmental trends.

### History

Review completed incidents and generate reports.

---

## Project Structure

```
LifeGrid-AI
│
├── arduino
├── docs
├── lifegrid-backend
├── lifegrid-frontend
├── README.md
├── LICENSE
└── requirements.txt
```

---

## Future Improvements

- On-device TinyML model optimization
- Offline emergency response mode
- Voice-assisted emergency alerts
- Multi-building deployment
- Predictive maintenance for IoT devices
- Drone-assisted emergency monitoring
- Wearable integration for first responders

---

## License

MIT License
