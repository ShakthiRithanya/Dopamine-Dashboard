# Smart Digital Dopamine Dashboard

A Chrome extension and web dashboard to track mindless scrolling, estimate dopamine spikes, and provide soft nudges to improve digital wellbeing.

## Project Structure

- **`extension/`**: Chrome Extension (Manifest V3, React, TypeScript). Tracks time and scroll events.
- **`backend/`**: Node.js + Express + TypeScript API. Handles data storage and analysis.
- **`dashboard/`**: React + Tailwind CSS Web App. Visualizes usage data and insights.

## Prerequisites

- Node.js (v16+)
- Docker (for PostgreSQL)

## Setup Instructions

### 1. Database
Run the PostgreSQL database using Docker:
```bash
docker-compose up -d
```

### 2. Backend
```bash
cd backend
npm install
npm run dev
```
Server runs at `http://localhost:3000`.

### 3. Dashboard (Web App)
```bash
cd dashboard
npm install
npm run dev
```
Dashboard runs at `http://localhost:5173`.

### 4. Chrome Extension
1. Go to `extension/` directory.
2. Install dependencies: `npm install`.
3. Build the extension: `npm run build` (Note: You may need to add `"build": "vite build"` to package.json scripts first).
4. Open Chrome and go to `chrome://extensions`.
5. Enable "Developer mode".
6. Click "Load unpacked" and select the `extension/dist` folder.

## Privacy & Security

- **Local-First Design**: Raw data processing happens locally where possible.
- **No Content Logging**: We only track domains/URLs and time statistics. No page content, keystrokes, or sensitive input is recorded.
- **Local Mode**: The system is designed to support a "Local Only" mode where data never leaves your device (implementation pending).

## Roadmap

1. **Scaffold & Infrastructure** (Completed): Project structure, DB, and basic servers.
2. **Core Tracking**: Implement tab focus and scroll tracking in Extension.
3. **Data Ingestion**: Create `/api/track` endpoint to receive data batches.
4. **Dopamine Score**: Implement the scoring heuristic based on scroll intensity and site category.
5. **Dashboard Visualization**: Charts for daily usage and dopamine spikes.
6. **Nudges**: Browser notifications for high dopamine activity.
7. **ML Integration**: Simple model to predict user state based on behavioral patterns.

## Development

- **Extension**: Uses Vite to build Popup and Options pages. Background and Content scripts are compiled as entry points.
- **Backend API**: located at `src/index.ts`.
- **Dashboard**: Standard Vite + React app.
