# EventSphere Management System

**Enterprise Expo & Trade Show Management Platform — MERN Stack (`MongoDB`, `Express.js`, `React.js`, `Node.js`) + `Socket.io`**

EventSphere Management unites **Organizers (Admins)**, **Exhibitors**, and **Attendees** on a single responsive, real-time platform featuring interactive exhibition floor plans, booth reservation and approval workflows, live session scheduling, exhibitor discovery, real-time messaging, and exportable operational analytics.

---

## Quick Start

### Prerequisites
- **Node.js**: v18+ (tested on v22.14.0)
- **npm**: v9+ (tested on v11.6.0)
- **MongoDB**: Local MongoDB Community Server (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env` (already configured for local development) and `client/.env.example` to `client/.env` if customizing ports:
- `PORT=5000`
- `MONGO_URI=mongodb://127.0.0.1:27017/eventsphere`
- `JWT_SECRET=eventsphere_dev_jwt_secret_key_2026_secure`
- `CLIENT_URL=http://localhost:5173`

### 3. Seed Sample Data & Demo Accounts
```bash
npm run seed
```

#### Seeded Demo Accounts (Password for all: `Password123!`)
| Role | Email | Password |
|---|---|---|
| **Admin / Organizer** | `admin@eventsphere.com` | `Password123!` |
| **Exhibitor 1** | `exhibitor1@eventsphere.com` | `Password123!` |
| **Exhibitor 2** | `exhibitor2@eventsphere.com` | `Password123!` |
| **Attendee 1** | `attendee1@eventsphere.com` | `Password123!` |
| **Attendee 2** | `attendee2@eventsphere.com` | `Password123!` |

### 4. Run Backend & Frontend
```bash
# Terminal 1 — Start Express + Socket.io API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Start React + Vite Frontend (http://localhost:5173)
npm run dev:client
```

### 5. Run Tests & Production Build
```bash
# Run unit & end-to-end API integration tests (isolated eventsphere_test DB)
npm run test:server

# Build React production bundle
npm run build:client
```

---

## Documentation Index (Aptech eProject Deliverables)

1. [Project Overview](docs/01-project-overview.md) — Introduction, Objectives, Problem Statement, Background, and Scope.
2. [System Analysis & Design](docs/02-system-analysis-and-design.md) — Functional/Non-Functional Specs, Hardware/Software Requirements, Architecture, MongoDB Schema, and Backup Strategy.
3. [API & Developer Docs](docs/03-api-and-developer-docs.md) — Folder Structure, Environment Variables, Full REST API Reference with Sample Payloads, and Local Setup Guide.
4. [User Documentation](docs/04-user-documentation.md) — Step-by-Step Guides for Admin, Exhibitor, and Attendee Portals, FAQs, and Troubleshooting.
5. [Testing & QA Report](docs/05-testing-and-qa-report.md) — Structured Test Plan and Verified Test Cases Table.
6. [Demo Video Script](docs/06-demo-video-script.md) — Shot-by-Shot Narration Script for Recording the Complete Walkthrough.
