# 3. API & Developer Documentation

## 3.1 Folder Structure
```text
d:\E_Project_MERN-EventSphere_Management\
├── package.json
├── README.md
├── docs/
│   ├── 01-project-overview.md
│   ├── 02-system-analysis-and-design.md
│   ├── 03-api-and-developer-docs.md
│   ├── 04-user-documentation.md
│   ├── 05-testing-and-qa-report.md
│   └── 06-demo-video-script.md
├── server/
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   ├── config/          (db.js, env.js, logger.js)
│   ├── controllers/     (auth, expo, booth, application, session, registration, message, feedback, analytics, notification, user)
│   ├── middleware/      (auth.js, role.js, validate.js, errorHandler.js)
│   ├── models/          (User, Expo, Booth, ExhibitorApplication, Session, Registration, Message, Feedback, Notification)
│   ├── routes/          (11 modular Express routers)
│   ├── seed/            (seed.js)
│   ├── tests/           (unit.test.js, api.integration.test.js)
│   └── utils/           (token.js, csvExport.js, socket.js)
└── client/
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── api/client.js
        ├── context/     (AuthContext.jsx, SocketContext.jsx)
        ├── components/  (Navbar, NotificationBell, ProtectedRoute, FloorPlanGrid, MessagingPanel, FeedbackPanel)
        ├── pages/       (Home, Expos, ExpoDetail, Login, Register, ForgotPassword, ResetPassword, AdminDashboard, ExhibitorDashboard, AttendeeDashboard)
        └── styles/      (design-system.css)
```

## 3.2 Environment Variables (`server/.env`)
| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Express & Socket.io HTTP port |
| `NODE_ENV` | `development` | `development`, `production`, or `test` |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/eventsphere` | MongoDB connection string |
| `JWT_SECRET` | — | Secret key for signing JWT Bearer tokens |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin for React client |
| `RESET_TOKEN_EXPIRE_MINUTES` | `30` | Password reset token validity window |

## 3.3 REST API Reference
Base URL: `http://localhost:5000/api` (Protected routes require `Authorization: Bearer <token>`).

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register Attendee or Exhibitor with `gdprAccepted: true` |
| `POST` | `/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/auth/me` | Any Auth | Fetch current user profile |
| `PUT` | `/auth/profile` | Any Auth | Update user profile & marketing consent |
| `POST` | `/auth/forgot-password` | Public | Generate 30-minute reset token |
| `POST` | `/auth/reset-password` | Public | Reset password using token |

Sample `POST /api/auth/register` payload:
```json
{
  "name": "Jordan Blake",
  "email": "jordan@example.com",
  "password": "Password123!",
  "role": "exhibitor",
  "organization": "Apex Grid Systems",
  "gdprAccepted": true
}
```

### Expos & Booths (`/api/expos`, `/api/booths`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/expos` | Public | List expos with live booth/session/attendee counts (`?status=&search=`) |
| `GET` | `/expos/:id` | Public | Get expo details, booths, sessions, and approved exhibitors |
| `POST` | `/expos` | Admin | Create expo and auto-generate modular floor-plan booths |
| `PUT` | `/expos/:id` | Admin | Update expo details |
| `DELETE` | `/expos/:id` | Admin | Delete expo and cascade booths/sessions/applications/registrations |
| `GET` | `/booths/expo/:expoId` | Public | List floor-plan booths for an expo |
| `PUT` | `/booths/:id` | Admin | Update booth size, price, zone, or status |
| `POST` | `/booths/:id/reserve` | Exhibitor | Reserve an available booth for exhibitor's application |
| `POST` | `/booths/:id/visit` | Public | Increment booth traffic visit counter |

### Exhibitor Applications (`/api/applications`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/applications` | Optional Auth | Public/Attendee sees approved exhibitors; Admin sees all; Exhibitor `?scope=mine` sees own |
| `POST` | `/applications` | Exhibitor | Submit expo application with products/services and staff |
| `PUT` | `/applications/:id` | Exhibitor / Admin | Update company showcase profile |
| `PATCH` | `/applications/:id/review` | Admin | Approve/reject application and assign booth (`status`, `assignedBoothId`, `reviewNotes`) |

### Sessions & Registrations (`/api/sessions`, `/api/registrations`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/sessions` | Public | List sessions (`?expoId=&topic=&search=`) |
| `POST` | `/sessions` | Admin | Create schedule session |
| `PUT` | `/sessions/:id` | Admin | Update session and notify bookmarked attendees |
| `DELETE` | `/sessions/:id` | Admin | Delete session |
| `POST` | `/sessions/:id/bookmark` | Any Auth | Toggle session bookmark |
| `POST` | `/sessions/:id/register` | Any Auth | Reserve/release session seat |
| `GET` | `/registrations` | Any Auth | Get my registrations (or expo registrations for Admin) |
| `POST` | `/registrations` | Any Auth | Register for expo and generate unique `ticketCode` |
| `PATCH` | `/registrations/:id/cancel` | Owner / Admin | Cancel expo pass |

### Messaging, Feedback, Notifications & Analytics
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/messages` | Any Auth | Retrieve user's inbox/sent messages |
| `POST` | `/messages` | Any Auth | Send real-time message (`recipientId`, `subject`, `body`, `appointmentDate`) |
| `PATCH` | `/messages/:id/read` | Recipient / Admin | Mark message read |
| `GET` | `/feedback` | Any Auth | Get own feedback tickets (Admin gets all) |
| `POST` | `/feedback` | Any Auth | Submit feedback/support ticket |
| `PATCH` | `/feedback/:id` | Admin | Update ticket status and `adminResponse` |
| `GET` | `/notifications` | Any Auth | Fetch live notifications and unread count |
| `PATCH` | `/notifications/read-all` | Any Auth | Mark all notifications read |
| `GET` | `/analytics/overview` | Admin | Aggregated KPIs, session popularity, booth traffic, feedback rating |
| `GET` | `/analytics/export` | Admin | Export report (`?type=sessions|booths|attendees&format=csv|json`) |

## 3.4 Socket.io Real-Time Events
- **Client → Server:** `expo:join (expoId)`, `expo:leave (expoId)`
- **Server → Client:** `booth:updated`, `schedule:updated`, `application:reviewed`, `registration:updated`, `message:new`, `notification:new`
