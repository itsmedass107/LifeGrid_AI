/*
  LifeGrid AI — Arduino UNO Q Edge Gateway Firmware
  ==================================================
  Reads fused telemetry from the onboard sensor array and emits one JSON
  line per cycle over USB serial, in the EXACT schema expected by
  lifegrid-backend/app/hardware/simulator.py::generate_reading().

  This is the real hardware counterpart to the software simulator used
  during development/demo. Swapping the simulator for this stream on the
  backend is a one-file change (see simulator.py header comment) — no
  changes needed anywhere else in the stack.

  Wiring (default pins, adjust to your build):
    MQ2   (combustible gas / smoke) -> A0
    MQ135 (air quality)              -> A1
    DHT22 (temp/humidity)            -> D2
    Flame sensor (digital)           -> D3
    PIR motion sensor                -> D4
    Ultrasonic HC-SR04  TRIG / ECHO  -> D5 / D6
    OLED (I2C SSD1306)               -> SDA/SCL
    Relay (fire suppression trigger) -> D7
    Buzzer                           -> D8
    Status LED                       -> D9

  Libraries required (Arduino Library Manager):
    - DHT sensor library (Adafruit)
    - Adafruit SSD1306 + Adafruit GFX (for OLED status display)
    - ArduinoJson (for serial payload construction)
*/

#include <DHT.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// ---------- Pin configuration ----------
#define PIN_MQ2         A0
#define PIN_MQ135       A1
#define PIN_DHT22       2
#define PIN_FLAME       3
#define PIN_PIR         4
#define PIN_TRIG        5
#define PIN_ECHO        6
#define PIN_RELAY       7
#define PIN_BUZZER      8
#define PIN_STATUS_LED  9

#define DHT_TYPE DHT22
#define OLED_WIDTH  128
#define OLED_HEIGHT 64

// ---------- Device identity ----------
// Must match a `device_code` seeded in lifegrid-backend/app/database/seed.py
// (or one registered via POST /api/devices) for backend correlation.
const char* DEVICE_CODE = "LG-UNO-001";

// ---------- Timing ----------
const unsigned long SAMPLE_INTERVAL_MS = 2000;
unsigned long lastSampleTime = 0;

DHT dht(PIN_DHT22, DHT_TYPE);
Adafruit_SSD1306 display(OLED_WIDTH, OLED_HEIGHT, &Wire, -1);

// ---------- Calibration ----------
// MQ-series sensors output analog voltage proportional to gas concentration;
// these are simplified linear approximations suitable for relative
// threat-scoring (not laboratory-grade ppm calibration).
float readGasPpm(int pin, float slope, float offset) {
  int raw = analogRead(pin);           // 0-1023
  float voltage = raw * (5.0 / 1023.0);
  float ppm = max(0.0f, voltage * slope + offset);
  return ppm;
}

float readUltrasonicCm() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);

  long duration = pulseIn(PIN_ECHO, HIGH, 30000UL); // 30ms timeout ~5m range
  if (duration == 0) return 400.0;                   // no echo = treat as far/no obstruction
  return (duration * 0.0343) / 2.0;                  // speed of sound cm/us
}

void setup() {
  Serial.begin(115200);
  dht.begin();

  pinMode(PIN_FLAME, INPUT);
  pinMode(PIN_PIR, INPUT);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  pinMode(PIN_RELAY, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_STATUS_LED, OUTPUT);

  digitalWrite(PIN_RELAY, LOW);
  digitalWrite(PIN_BUZZER, LOW);

  if (display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    display.clearDisplay();
    display.setTextSize(1);
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(0, 0);
    display.println("LifeGrid AI Gateway");
    display.println(DEVICE_CODE);
    display.println("Booting sensor array...");
    display.display();
  }

  digitalWrite(PIN_STATUS_LED, HIGH); // solid = online
}

void loop() {
  unsigned long now = millis();
  if (now - lastSampleTime < SAMPLE_INTERVAL_MS) return;
  lastSampleTime = now;

  float gasMq2 = readGasPpm(PIN_MQ2, 140.0, 20.0);
  float gasMq135 = readGasPpm(PIN_MQ135, 180.0, 60.0);
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  bool flame = digitalRead(PIN_FLAME) == LOW; // most flame modules are active-LOW
  bool motion = digitalRead(PIN_PIR) == HIGH;
  float distanceCm = readUltrasonicCm();

  if (isnan(temperature)) temperature = 22.0; // DHT22 read failure fallback
  if (isnan(humidity)) humidity = 45.0;

  // Local safety interlock: if flame is directly detected, trigger the
  // relay (e.g. suppression system / alarm) immediately at the edge,
  // without waiting on a network round-trip to the backend. This is the
  // actual "why edge AI matters" argument made real in code.
  if (flame) {
    digitalWrite(PIN_RELAY, HIGH);
    digitalWrite(PIN_BUZZER, HIGH);
  } else {
    digitalWrite(PIN_RELAY, LOW);
    digitalWrite(PIN_BUZZER, LOW);
  }

  // Build JSON payload matching SensorReading schema fields exactly.
  StaticJsonDocument<256> doc;
  doc["device_code"] = DEVICE_CODE;
  doc["gas_mq2_ppm"] = gasMq2;
  doc["gas_mq135_ppm"] = gasMq135;
  doc["temperature_c"] = temperature;
  doc["humidity_pct"] = humidity;
  doc["flame_detected"] = flame ? 1.0 : 0.0;
  doc["motion_detected"] = motion ? 1.0 : 0.0;
  doc["crowd_distance_cm"] = distanceCm;

  serializeJson(doc, Serial);
  Serial.println();

  updateDisplay(gasMq2, temperature, flame, motion, distanceCm);
}

void updateDisplay(float gas, float temp, bool flame, bool motion, float distanceCm) {
  display.clearDisplay();
  display.setCursor(0, 0);
  display.println(DEVICE_CODE);
  display.print("Gas: "); display.print(gas, 0); display.println(" ppm");
  display.print("Temp: "); display.print(temp, 1); display.println(" C");
  display.print("Flame: "); display.println(flame ? "DETECTED" : "clear");
  display.print("Motion: "); display.println(motion ? "yes" : "no");
  display.print("Range: "); display.print(distanceCm, 0); display.println(" cm");
  display.display();
}
