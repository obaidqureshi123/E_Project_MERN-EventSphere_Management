# 1. Project Overview

## 1.1 Introduction
**EventSphere Management System** is a full-stack enterprise web application built on the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) with **Socket.io** real-time synchronization. It digitizes the end-to-end lifecycle of large-scale trade shows, conventions, and industry expos.

## 1.2 Background
Large exhibitions involve complex coordination across three distinct stakeholder groups: event organizers managing venue floor plans and schedules, exhibitors applying for and operating physical booths, and attendees navigating sessions and exhibitor showcases. Historically, organizations have relied on disconnected spreadsheets, PDFs, email chains, and static websites, causing double-booked booths, delayed schedule updates, and poor post-event analytics.

## 1.3 Problem Statement
Traditional expo management workflows suffer from:
1. **Manual Booth Allocation & Errors:** Lack of live visual floor plans leads to booking conflicts and slow approval turnaround.
2. **Fragmented Communication:** Attendees, exhibitors, and organizers lack a unified, role-aware messaging and inquiry channel.
3. **Stale Event Schedules:** Room or speaker changes fail to reach attendees who planned around printed brochures.
4. **Limited Operational Visibility:** Organizers lack real-time metrics on booth traffic, session popularity, and attendee engagement.

## 1.4 Objectives
- Provide **role-based access control (RBAC)** across Admin/Organizer, Exhibitor, and Attendee portals with JWT authentication, bcrypt hashing, and token-based password recovery.
- Deliver an **interactive 2D exhibition floor plan** where organizers configure modular booth grids, exhibitors reserve preferred spaces, and attendees locate booths in real time.
- Enable **live synchronization** via Socket.io for booth status changes, schedule updates, notifications, and direct messaging.
- Offer **real-time operational analytics** with exportable CSV and JSON reports.
- Enforce **GDPR-aware onboarding** with explicit privacy consent tracking and WCAG-friendly responsive design.

## 1.5 Scope of the System
| Module | Scope Included |
|---|---|
| **Authentication & Security** | Registration with GDPR consent, Login, JWT session persistence, Forgot/Reset Password token flow, RBAC middleware. |
| **Admin / Organizer Portal** | Expo CRUD, automated floor-plan booth grid generation, booth editor, exhibitor application approval/rejection, schedule/session CRUD, analytics dashboard, CSV/JSON report export, feedback resolution. |
| **Exhibitor Portal** | Expo application submission, company/products/staff profile management, interactive booth reservation, organizer & peer messaging, support feedback. |
| **Attendee Interface** | Expo pass registration with unique ticket codes, searchable/filterable exhibitor directory, interactive floor plan browsing, session bookmarking & seat registration, exhibitor inquiry/appointment messaging, feedback submission. |
| **Real-Time & Logging** | Socket.io room-based event broadcasting, Winston & Morgan request/error logging, Express rate-limiting and Helmet security headers. |
