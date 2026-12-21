# 2. System Analysis & Design

## 2.1 Functional Specifications
1. **User Authentication & Role Management:** Support for `admin`, `exhibitor`, and `attendee` roles; password hashing via `bcryptjs`; password recovery via cryptographic SHA-256 hashed reset tokens (`resetPasswordToken`, `resetPasswordExpire`).
2. **Expo & Floor Plan Management:** Admins create expos with configurable floor-plan grid dimensions (`rows × cols`), automatically generating numbered booths (`A1`, `A2`, ...) across zones (`North Pavilion`, `Central Atrium`, `East Tech Wing`, `South Showcase`) and booth tiers (`Island 6x6m`, `Corner 4x4m`, `Standard 3x3m`, `Startup Pod`).
3. **Exhibitor Workflow:** Exhibitors submit applications with company metadata, products/services, compliance document links, and booth staff; reserve an available booth; and await Admin approval, which transitions the booth to `occupied` and notifies the exhibitor in real time.
4. **Schedule & Session Engine:** Admins create/update/delete sessions. Updating a session automatically persists notifications and emits Socket.io events to all bookmarked/registered attendees.
5. **Messaging & Feedback:** Unified inbox supporting `attendee-exhibitor`, `exhibitor-admin`, and `exhibitor-exhibitor` conversations, plus a structured feedback/support ticket pipeline (`open` → `in-review` → `resolved`).
6. **Analytics & Export:** Real-time MongoDB aggregation over registrations, booth occupancy, booth visit counts, session bookmarks/seats, and feedback ratings, exportable as RFC-4180 CSV or JSON.

## 2.2 Non-Functional Specifications
- **Performance & Scale:** Indexed MongoDB collections (`email`, `expo+boothNumber`, `expo+exhibitor`, `expo+startTime`, `recipient+isRead`) keep standard API queries within 10–150 ms under normal load (well below the 1–2 second target). Express `app.js` is stateless and horizontally scalable; Socket.io can be paired with a Redis adapter for multi-node deployments.
- **Security & Privacy:** Helmet HTTP headers, CORS restricted to `CLIENT_URL`, Express rate limiting (`500 req / 15 min` per IP on `/api`), `bcryptjs` salted password hashing, JWT Bearer tokens, strict RBAC middleware (`authorize(...)`), and explicit `gdprConsent` timestamps on registration.
- **Reliability & Automated Backup Strategy (99% Uptime):**
  - Structured error handling via `AppError` and centralized Express error middleware (`server/middleware/errorHandler.js`) prevents unhandled crashes from terminating requests.
  - Automated daily MongoDB backup schedule (recommended via `mongodump` cron/Task Scheduler):
    ```bash
    mongodump --uri="mongodb://127.0.0.1:27017/eventsphere" --out="/backups/eventsphere-$(date +%F)" --gzip
    ```
    Retain 7 daily, 4 weekly, and 3 monthly snapshots with restore verification (`mongorestore --gzip`).
- **Usability & Accessibility:** Editorial corporate design system (`#134E4A` Deep Forest Teal, `#0F766E` Refined Teal, `#B45309` Warm Amber, `#FAFAF9` Warm Off-White) with `1px solid #E2E8F0` borders, visible focus rings, skip-to-content link, semantic landmarks, and responsive CSS grids across Chrome, Edge, Firefox, and Safari.
- **Monitoring & QA:** Morgan HTTP request logs streamed into Winston (`server/logs/combined.log` and `server/logs/error.log`), plus automated `node --test` + `supertest` unit and E2E integration tests.

## 2.3 Hardware & Software Requirements
| Layer | Minimum Spec (per Aptech Brief) | Recommended Production / Development Spec |
|---|---|---|
| **Hardware** | Pentium 166+, 128 MB RAM+ | Quad-core CPU, 8 GB+ RAM, 10 GB free SSD |
| **Operating System** | Windows 2000 Server+ | Windows 10/11, Windows Server 2019+, or Linux |
| **Runtime & DB** | Node.js, MongoDB | Node.js v20/v22 LTS, MongoDB Community 7.0+ |
| **Browser** | Modern HTML5 browser | Chrome, Edge, Firefox, Safari (latest 2 versions) |

## 2.4 System Architecture Diagram
```
+-------------------------------------------------------------------+
|                   React 18 + Vite SPA (Client)                    |
|  - Public Explorer & Interactive Floor Plan                       |
|  - Admin Console | Exhibitor Portal | Attendee Hub                |
|  - Axios REST Client (/api/*) + Socket.io Client (WebSockets)     |
+---------------------------------+---------------------------------+
                                  | HTTPS / WebSocket
                                  v
+-------------------------------------------------------------------+
|            Node.js + Express.js + Socket.io Server                |
|  Middleware: Helmet -> CORS -> RateLimit -> Morgan -> JWT/RBAC    |
|  Controllers: Auth, Expo, Booth, Application, Session, Reg,       |
|               Message, Feedback, Analytics, Notification, User    |
|  Logger: Winston (logs/combined.log, logs/error.log)              |
+---------------------------------+---------------------------------+
                                  | Mongoose ODM (Indexed Queries)
                                  v
+-------------------------------------------------------------------+
|                   MongoDB Database (eventsphere)                  |
|  Collections: users, expos, booths, exhibitorapplications,        |
|               sessions, registrations, messages, feedbacks,       |
|               notifications                                       |
+-------------------------------------------------------------------+
```

## 2.5 Database Schema & Relationships (MongoDB Collections)
1. **`users`**: `_id`, `name`, `email` (unique), `password` (bcrypt), `role` (`admin|exhibitor|attendee`), `organization`, `phone`, `jobTitle`, `gdprConsent { accepted, marketingOptIn, consentedAt }`, `resetPasswordToken`, `resetPasswordExpire`.
2. **`expos`**: `_id`, `title`, `theme`, `location`, `venueHall`, `description`, `startDate`, `endDate`, `status`, `floorPlan { rows, cols, notes }`, `capacity`, `organizer` → `users._id`.
3. **`booths`**: `_id`, `expo` → `expos._id`, `boothNumber` (unique per expo), `zone`, `row`, `col`, `size`, `price`, `amenities[]`, `status` (`available|reserved|occupied|maintenance`), `exhibitor` → `users._id`, `application` → `exhibitorapplications._id`, `visitCount`.
4. **`exhibitorapplications`**: `_id`, `expo` → `expos._id`, `exhibitor` → `users._id` (unique per expo), `companyName`, `category`, `description`, `productsServices[]`, `documents[]`, `staffMembers[]`, `preferredBooth` → `booths._id`, `assignedBooth` → `booths._id`, `status` (`pending|approved|rejected`), `reviewNotes`.
5. **`sessions`**: `_id`, `expo` → `expos._id`, `title`, `description`, `speaker`, `speakerRole`, `topic`, `track`, `location`, `startTime`, `endTime`, `capacity`, `bookmarkedBy[]` → `users._id`, `registeredBy[]` → `users._id`.
6. **`registrations`**: `_id`, `expo` → `expos._id`, `attendee` → `users._id` (unique per expo), `ticketCode` (unique), `passType`, `status`, `gdprConsent`.
7. **`messages`**: `_id`, `expo` → `expos._id`, `sender` → `users._id`, `recipient` → `users._id`, `subject`, `body`, `threadType`, `appointmentDate`, `isRead`.
8. **`feedbacks`**: `_id`, `expo` → `expos._id`, `user` → `users._id`, `category`, `rating`, `subject`, `message`, `status`, `adminResponse`.
9. **`notifications`**: `_id`, `user` → `users._id`, `expo` → `expos._id`, `title`, `message`, `type`, `isRead`.
