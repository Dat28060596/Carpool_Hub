# 🚗 Carpool - Carpool Matching Platform

> **Đi chung, tiết kiệm hơn** - Find riders going your way, split costs fairly

A peer-to-peer carpool matching app for Vietnam where riders find each other for shared trips and fairly split costs, integrating with existing ride services (Grab, Be, Xanh SM).

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🌟 Key Features

### For Riders

- 📍 **Smart Matching** - Find others going the same direction within 500m
- 💰 **Save 20-40%** - Split costs fairly with co-riders
- 🛡️ **Safety First** - SOS, share ride link, masked calling
- 📱 **Real-time Tracking** - Live GPS updates during trip

### Compliance (Vietnam Regulations)

- ✅ **Decree 10/2020** - Pre-trip info sheet (operator, driver, fare, hotline)
- ✅ **Decree 13/2023** - Explicit consent for location & data processing

## 📂 Project Structure

```
car_pool/
├── 📁 Backend (Express + Prisma + PostgreSQL)
│   ├── src/
│   │   ├── server.ts              # Entry point
│   │   ├── routes/                # API routes
│   │   │   ├── auth.routes.ts     # Phone OTP login
│   │   │   ├── trips.routes.ts    # Trip CRUD
│   │   │   ├── matches.routes.ts  # Matching & booking
│   │   │   └── users.routes.ts    # Profile & consent
│   │   └── services/
│   │       ├── matching.service.ts  # Batch matching algorithm
│   │       ├── pricing.service.ts   # Vietnam fare calculation
│   │       └── realtime.service.ts  # WebSocket handlers
│   └── prisma/
│       └── schema.prisma          # Database schema
│
└── 📁 frontend/ (Next.js 14)
    └── src/
        ├── app/
        │   ├── page.tsx           # Home screen
        │   ├── request/           # Trip request flow
        │   ├── matching/          # Finding riders screen
        │   └── trip/[id]/         # In-trip tracking
        └── components/
            ├── MapView.tsx        # Leaflet map
            └── ConsentModal.tsx   # Decree 13 consent
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Setup Backend

```bash
# Navigate to project root
cd car_pool

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL="postgresql://user:password@localhost:5432/carpool_vietnam"

# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Start development server
npm run dev
```

Backend runs on `http://localhost:3001`

### 2. Setup Frontend

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on `http://localhost:3000`

## 📱 App Flow

```
Home Screen
    ↓
"Where to?" → Request Page
    ↓
Set Pickup → Set Destination → Review & Confirm
    ↓
Matching Screen (Finding riders...)
    ↓
Match Found! → Confirm
    ↓
Pre-trip Sheet (Decree 10 compliance)
    ↓
In-Trip View (Live tracking, co-riders, stops)
    ↓
Complete → Rate & Receipt
```

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/request-otp` - Request SMS OTP
- `POST /api/auth/verify-otp` - Verify OTP & login/register
- `GET /api/auth/me` - Get current user

### Trips

- `POST /api/trips` - Create trip request
- `GET /api/trips` - Get my trips
- `GET /api/trips/:id` - Get trip details
- `POST /api/trips/:id/cancel` - Cancel trip
- `GET /api/trips/:id/fare` - Get fare breakdown

### Matches

- `GET /api/matches` - Get available matches
- `POST /api/matches/:id/join` - Join a match group
- `POST /api/matches/:id/book-ride` - Generate Grab/Be link

### WebSocket Events

- `match_found` - New match available
- `route_update` - Route changed
- `driver_location` - Real-time driver position

## 🔒 Safety Features

| Feature | Description |
|---------|-------------|
| **Pre-trip Sheet** | Shows operator, driver, plate, itinerary, fare before trip starts |
| **Masked Calling** | Contact driver without revealing phone number |
| **Share Ride** | Send tracking link to trusted contacts |
| **SOS Button** | Emergency alert to contacts & support |
| **Consent Modal** | Explicit opt-in for location tracking |

## 🛠️ Tech Stack

- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL + Prisma ORM
- **Real-time**: Socket.io WebSocket
- **Frontend**: Next.js 14, React 18
- **Maps**: Leaflet + OpenStreetMap
- **State**: Zustand, React Query

## 📋 Matching Algorithm

The matching engine runs every 60 seconds and:

1. Groups pending trips by **pickup proximity** (within 500m)
2. Filters by **direction similarity** (within 30°)
3. Respects **capacity constraints** (max 4 riders/trip)
4. Optimizes **stop order** for efficient routing
5. Notifies matched riders via WebSocket

## 🇻🇳 Vietnam Compliance

### Decree 10/2020 (Taxi Operations)

- ✅ Display operator name/logo
- ✅ Show driver full name & license plate
- ✅ Show itinerary, distance, total fare
- ✅ Provide feedback hotline

### Decree 13/2023 (Personal Data Protection)

- ✅ Explicit consent checkboxes
- ✅ Separate opt-in for location, profiling, marketing
- ✅ User can modify consents anytime

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file

---

**Built with ❤️ for Vietnam's commuters**


