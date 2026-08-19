# Smart Wildlife Monitoring System

An independent AI + IoT project under development for wildlife intrusion detection and farm protection.

## Overview

The planned system will use camera input and a YOLO model to identify animals approaching agricultural boundaries, present detections in a monitoring interface, and eventually coordinate safe alerts and farm-protection hardware.

## Problem

Wildlife entering farms can threaten crops, property, animals, and people. Early, reliable classification can help farmers respond more safely and appropriately.

## Proposed System

The future data flow is: camera and YOLO detection → Python backend → REST/WebSocket API → React frontend. IoT and ESP32 integration may later support farm-protection devices. None of these integrations are connected yet.

## Current Development Stage

**Current Stage: Frontend Stage 1**

This version is a responsive React dashboard driven entirely by mock data. It includes no backend, ML model, camera, database, authentication, notifications, or hardware controls.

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

## Planned Features

Live camera monitoring, YOLO bounding boxes, real-time detections, human safety override, saved images, detection history, alerts, analytics, backend connectivity, and ESP32/IoT status are planned for later stages.

## Project Structure

```text
src/
├── components/   Reusable dashboard and layout components
├── data/         Stage 1 mock monitoring data
├── pages/        Dashboard and routed placeholder pages
├── services/     Future backend API boundary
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
