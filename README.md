# Smart Wildlife Monitoring System

An independent AI + IoT project under development for wildlife intrusion detection and farm protection.

## Overview

The planned system will use camera input and a YOLO model to identify animals approaching agricultural boundaries, present detections in a monitoring interface, and eventually coordinate safe alerts and farm-protection hardware.

## Problem

Wildlife entering farms can threaten crops, property, animals, and people. Early, reliable classification can help farmers respond more safely and appropriately.

## Proposed System

The future data flow is: camera and YOLO detection → Python backend → REST/WebSocket API → React frontend. IoT and ESP32 integration may later support farm-protection devices. None of these integrations are connected yet.

## Current Development Stage

**Current Stage: Frontend Stage 2**

This version adds an in-memory, deterministic monitoring simulation to the responsive React dashboard. The camera feed, AI detections, alerts, and phone calls are simulated. Deterrent hardware is not connected, and no real electrical control exists. There is no backend, ML model, database, authentication, or external notification service.

## Tech Stack

- React 19 and Vite 8
- JavaScript
- Tailwind CSS 4
- React Router
- Lucide React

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

## Planned Features

Real camera monitoring, YOLO bounding boxes, backend-generated detections, saved images, analytics, backend connectivity, and ESP32/IoT status are planned for later stages.

## Project Structure

```text
src/
├── components/   Reusable dashboard and layout components
├── context/      Shared monitoring simulation state
├── data/         Stage 1 mock monitoring data
├── hooks/        Shared monitoring context hook
├── pages/        Dashboard and routed placeholder pages
├── services/     Future backend API boundary
├── utils/        Frontend-only detection safety rules
├── App.jsx       Application layout and routes
├── main.jsx      React entry point
└── index.css     Tailwind theme and global styles
```

## Running Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To verify a production build, run `npm run build`.

## Using the Simulation

Open **Live Monitoring**, select **Start Monitoring**, and use **Simulate Next Detection** to advance through the fixed test sequence. Qualifying detections automatically progress through the simulated call states Queued, Calling, and Completed. Use **Simulate Failed Call** while a call is pending to test failure handling, then **Retry Simulated Call** to restart the automatic sequence. **Reset Simulation** asks for confirmation, stops the session, and restores the original Stage 1 records.

Simulation data is stored in memory, so refreshing the browser also restores the initial records. No real camera permission is requested and no real notification, call, deterrent, or electrical action occurs.
