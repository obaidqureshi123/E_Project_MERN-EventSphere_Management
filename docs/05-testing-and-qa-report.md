# 5. Testing & QA Report

## 5.1 Test Plan
- **Test Runner:** Node.js built-in test runner (`node --test tests/*.test.js`) with **Supertest** for HTTP API assertions and **Vite** (`vite build`) for frontend bundle verification.
- **Isolation:** Integration tests run against an isolated database (`mongodb://127.0.0.1:27017/eventsphere_test`) which is cleaned before and after execution.
- **Scope Covered:** Utility unit tests, Health Check, Registration/Login/Password Recovery, RBAC enforcement, Expo & Floor-Plan Booth CRUD, Exhibitor Application & Approval workflow, Schedule CRUD & Bookmarking, Real-Time Messaging, Feedback, Analytics Aggregation & CSV Export, and React Production Build.

## 5.2 Executed Test Cases & Results
| Test ID | Module | Test Case Description | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| `TC-01` | System Health | `GET /api/health` returns service status | HTTP `200`, `success: true` | HTTP `200`, `success: true` (267.5 ms) | **PASS** |
| `TC-02` | Authentication | Register Exhibitor & Attendee (GDPR consent), Login Admin, Forgot & Reset Password, Re-login with new password | HTTP `201` / `200`, valid JWTs issued, old password invalidated | All assertions passed (622.9 ms) | **PASS** |
| `TC-03` | RBAC & Expo CRUD | Attendee blocked (`403`) from `POST /api/expos`; Admin creates expo (`2x3` floor plan) and auto-generates 6 booths | Attendee gets `403`; Admin gets `201` with `boothsCount: 6` | Exact match; 6 booths verified (68.2 ms) | **PASS** |
| `TC-04` | Exhibitor & Booths | Exhibitor applies, reserves Booth `A1` (`reserved`), Admin approves and assigns `A1` | Application `approved`, booth linked | Exact match (92.3 ms) | **PASS** |
| `TC-05` | Schedule & Passes | Admin creates session, Attendee registers for expo pass (`ticketCode`), Attendee bookmarks session | Session created (`201`), pass generated, `bookmarked: true` | Exact match (34.7 ms) | **PASS** |
| `TC-06` | Messaging, Feedback & Analytics | Attendee messages Exhibitor, submits Feedback, Admin fetches Analytics overview and exports Booths CSV | `totalExpos: 1`, `totalRegistrations: 1`, valid CSV text | Exact match (115.8 ms) | **PASS** |
| `TC-07` | Unit: CSV Export | `toCsv()` escapes embedded quotes and commas per RFC-4180 | Properly quoted CSV rows | Exact match (1.4 ms) | **PASS** |
| `TC-08` | Unit: JWT Sign | `signToken()` embeds `id`, `role`, and `email` claims verifiable with `JWT_SECRET` | Decoded claims match input | Exact match (6.7 ms) | **PASS** |
| `TC-09` | Frontend Build | `npm run build --prefix client` (Vite 6.4.6) compiles all JSX modules and CSS | Zero build errors, `dist/` produced | 1689 modules transformed, built in 3.36s | **PASS** |

## 5.3 Summary Metrics
- **Automated Backend Tests:** 8 / 8 Passed (0 Failed, 0 Skipped)
- **Frontend Production Build:** Passed (`dist/assets/index-DeQwKEwS.js` 375.55 kB, `dist/assets/index-CeON3_s0.css` 9.23 kB)
