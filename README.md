# Map-Based Dating App

A premium location-based dating platform with Swipe, Map, and Shake discovery features, combined with real-time chat and date booking.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB
- Redis

### Quick Start with Docker
```bash
docker-compose up --build
```

### Manual Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   - Copy `apps/backend/.env.example` to `apps/backend/.env`
   - Set your `MONGODB_URI` and `JWT_SECRET`

3. **Run Development Mode**
   ```bash
   # Backend
   npm run dev:backend
   
   # Frontend
   npm run dev:frontend
   ```

## 🛠️ Features
- **Swipe Discovery**: Tinder-style interface with Framer Motion animations.
- **Map View**: Discover nearby users on an interactive Leaflet map.
- **Shake Discovery**: Shake to find random nearby users.
- **Real-time Chat**: Messaging powered by Socket.io.
- **Date Planner**: Book restaurants/hotels directly in the chat.

## 🏗️ Architecture
- Monorepo structure using NPM Workspaces.
- **Backend**: Node.js, Express, MongoDB, Redis.
- **Frontend**: React, Vite, Zustand, TailwindCSS.
- **Testing**: Jest & Supertest.
- **Containerization**: Docker & Docker Compose.
