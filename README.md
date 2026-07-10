# LifeGrid AI

LifeGrid AI is an Edge AI-based emergency monitoring platform that helps detect hazards such as gas leaks, fire, high temperature, poor air quality, and human movement inside buildings.

The system collects data from multiple sensors connected to an Arduino, processes the data using AI, and displays the results on a real-time dashboard. The platform also provides incident management, device monitoring, analytics, and a Digital Twin view to help responders make faster decisions.

---

## Features

- Live sensor monitoring
- AI-based Threat Score
- Real-time dashboard
- Incident management
- Device monitoring
- Digital Twin visualization
- Historical analytics
- Edge AI processing
- Cloud synchronization
- Explainable AI

---

## Hardware Used

- Arduino UNO R4 WiFi
- MQ2 Gas Sensor
- MQ135 Air Quality Sensor
- Flame Sensor
- DHT22 Temperature & Humidity Sensor
- PIR Motion Sensor

---

## Software Used

### Frontend

- React
- TypeScript
- Tailwind CSS
- Vite

### Backend

- FastAPI
- Python
- SQLite
- WebSocket

---

## Project Structure

```
Life_Grid
│
├── arduino
├── docs
├── lifegrid-backend
├── lifegrid-frontend
├── LICENSE
└── README.md
```

---

## Installation

Clone the repository

```bash
git clone https://github.com/itsmedass107/LifeGrid_AI.git
```

Go to the project folder

```bash
cd Life_Grid
```

---

## Backend

Open a terminal and run

```bash
cd Life_Grid\lifegrid-backend

pip install -r requirements.txt

python -m uvicorn app.main:app --reload
```

Backend runs on

```
http://localhost:8000
```

---

## Frontend

Open another terminal and run

```bash
cd Life_Grid\lifegrid-frontend

npm install

npm run dev
```

Frontend runs on

```
http://localhost:5173
```

---

## Usage

### Dashboard

View live sensor values, AI Threat Score, and system status.

### Incident Center

Monitor active incidents and emergency alerts.

### Device Center

Check the status of connected devices and sensors.

### Digital Twin

Visualize the monitored building and incident locations.

### Analytics

View historical sensor data and incident trends.

### History

Access previous incidents and activity logs.

### Settings

Configure the application and connected devices.

---

## AI Workflow

1. Sensors collect environmental data.
2. Arduino sends the data to the backend.
3. AI analyzes the sensor readings.
4. A Threat Score is generated.
5. The dashboard updates in real time.
6. Alerts are created when required.

---

## Future Improvements

- Mobile application
- Offline Edge AI
- Camera-based fire detection
- Multi-building support
- Predictive maintenance

---

## License

This project is licensed under the MIT License.
