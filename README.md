# Smart Wildlife Monitoring System

An independent AI + IoT project under development for wildlife intrusion detection and farm protection.

## Overview

The planned system will use camera input and a YOLO model to identify animals approaching agricultural boundaries, present detections in a monitoring interface, and eventually coordinate safe alerts and farm-protection hardware.

## Problem

Wildlife entering farms can threaten crops, property, animals, and people. Early, reliable classification can help farmers respond more safely and appropriately.

## Proposed System

The future data flow is: camera and YOLO detection → Python backend → REST/WebSocket API → React frontend. IoT and ESP32 integration may later support farm-protection devices. None of these integrations are connected yet.

## Current Development Stage

**Current Stage: Stage 4 software preview**

This version connects the responsive React dashboard to a local FastAPI backend and a trained seven-class YOLO11 model. Users can upload an image, view returned bounding boxes, and save real detections to SQLite. It also includes local operator access, SQLite emergency contacts, a bilingual Tamil/English browser voice preview, a browser warning-sound preview, and a simulated contact-call sequence. The separate deterministic Demo Mode remains available.

Deterrent hardware, live electrical control, production authentication, real notifications, and real phone calls are not connected. The operator-access screen is a local demo session rather than secure authentication. Real Mode provides alert recommendations only.

## Tech Stack

- React 19 and Vite 8
- JavaScript
- Tailwind CSS 4
- React Router
- Lucide React
- Python 3.12, FastAPI, and SQLite
- Ultralytics YOLO11 with local `best.pt` weights

## Current Features

- Responsive sidebar and mobile navigation drawer
- Dashboard summary cards and system status
- Latest detection alert and recent detections table
- Routes and placeholder pages for future features
- Mock data separated from presentation components
- Start/stop live-monitoring simulation with a designed camera placeholder
- Deterministic wild, safe, human, unknown, and low-confidence scenarios
- Centralized safety rules and shared React Context state
- Simulated alert acknowledgement and phone-call progression/failure
- Live Dashboard, History, and Alerts updates
- Demo Mode and Real AI Mode switch
- Real JPG/PNG/WebP image upload and YOLO inference
- Multiple proportional bounding-box overlays
- Backend/model connection status and safe failure state
- SQLite persistence for real detections
- Low-confidence and conflicting-category safety blocking
- Local operator access and logout
- SQLite-backed emergency contact management
- Tamil and English browser voice preview
- Browser-only local warning pattern
- Contact call queue simulation with no external delivery

## Planned Features

Recorded-video detection and a controlled camera feed are the next AI steps. Production authentication and optional telephony-provider integration remain future work; ESP32 and hardware integration remain later work.

## Project Structure

```text
src/
├── components/   Reusable dashboard and layout components
├── context/      Shared monitoring simulation state
├── data/         Stage 1 mock monitoring data
├── hooks/        Shared monitoring context hook
├── pages/        Dashboard and routed placeholder pages
├── services/     FastAPI client
├── utils/        Frontend-only detection safety rules
├── App.jsx       Application layout and routes
├── main.jsx      React entry point
└── index.css     Tailwind theme and global styles

backend/
├── app/          FastAPI routes, YOLO service, and SQLite access
├── models/       Local model location (weights excluded from Git)
├── tests/        Backend API tests
└── requirements.txt
```

## Running Locally

Start the backend from the project root in the first PowerShell window:

```powershell
py -3.12 -m venv backend\.venv
backend\.venv\Scripts\python -m pip install -r backend\requirements.txt
backend\.venv\Scripts\python -m uvicorn app.main:app --app-dir backend --reload --port 8000
```

Then start the frontend in a second PowerShell window:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To verify a production build, run `npm run build`.

Open **Live Monitoring**, switch to **Real AI Mode**, choose an image, and select **Detect Animals**. The first detection may be slower while the model loads. API documentation is available at `http://127.0.0.1:8000/docs`.

## Using the Simulation

Open **Live Monitoring**, select **Start Monitoring**, and use **Simulate Next Detection** to advance through the fixed test sequence. Qualifying detections automatically progress through the simulated call states Queued, Calling, and Completed. Use **Simulate Failed Call** while a call is pending to test failure handling, then **Retry Simulated Call** to restart the automatic sequence. **Reset Simulation** asks for confirmation, stops the session, and restores the original Stage 1 records.

Simulation data is stored in memory, so refreshing the browser also restores the initial records. No real camera permission is requested and no real notification, call, deterrent, or electrical action occurs.
