# System Monitoring Dashboard

A real-time dashboard for monitoring CPU, memory, disk usage, uptime, and system information.

## System Architecture

```mermaid
flowchart TD
 A[User Browser] --> B[React Dashboard]
 B -->|Fetch every 3 seconds| C[Express API]
 C -->|GET /api/metrics| D[systeminformation Package]
 D --> E[CPU Metrics]
 D --> F[Memory Metrics]
 D --> G[Disk Metrics]
 D --> H[OS and Hardware Details]
 E --> C
 F --> C
 G --> C
 H --> C
 C -->|JSON Response| B
 I[Docker Multi-Stage Build] --> J[React Production Build]
 J --> C
 C --> K[Port 5000]
```

## Technology Stack
- Frontend: React and Vite
- Backend: Node.js and Express
- System Metrics: systeminformation
- Containerization: Docker Multi-Stage Build

## Features
- Live CPU, memory, and disk monitoring
- Automatic refresh every 3 seconds
- System uptime and hardware information
- Warning and critical status indicators
- Docker-based deployment

## API
- GET /api/metrics — Returns system metrics and hardware information.

## Run Locally
Frontend: `npm install && npm run dev`

Backend: `cd server && npm install && node server.js`

Express server runs on port 5000.
