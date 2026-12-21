# 6. Demo Video Walkthrough Script

**Target Duration:** 4–5 Minutes  
**Resolution:** 1920×1080 (Full HD)  
**Pre-Demo Setup:** Run `npm run seed`, start backend (`npm run dev:server`), start frontend (`npm run dev:client`), and open `http://localhost:5173`.

---

### Scene 1: Editorial Landing Page & Public Expo Directory (0:00 – 0:45)
- **Visual:** Show the EventSphere Home page, highlight the Deep Forest Teal (`#134E4A`), Warm Amber (`#B45309`), and Warm Off-White (`#FAFAF9`) design system and the **Live** Socket.io badge in the navbar. Click **Explore Active Expos** and open **Global Sustainable Infrastructure & CleanTech Expo 2027**.
- **Narration:** *"Welcome to EventSphere Management, an enterprise MERN-stack platform unifying Organizers, Exhibitors, and Attendees. From our public directory, anyone can inspect upcoming trade shows, browse the live interactive exhibition floor plan, search approved exhibitors, and review the full session schedule."*

### Scene 2: Admin / Organizer Console & Analytics (0:45 – 2:00)
- **Visual:** Click **Sign In**, use the **Admin** quick-fill button (`admin@eventsphere.com`), and log in. Walk through **Analytics & Reports** KPIs, session popularity bars, and click **Export Booths CSV**. Switch to **Expos & Floor Plans** to show creating/editing an expo and selecting a booth in the Floor Plan Editor. Switch to **Exhibitor Approvals** and approve the pending application for Expo 2.
- **Narration:** *"Logged in as an Organizer, the Admin Console provides real-time operational visibility—tracking booth occupancy, session popularity, and attendee engagement, with one-click CSV and JSON exports. Organizers can generate modular floor-plan booth grids automatically and review exhibitor applications with instant booth assignment."*

### Scene 3: Exhibitor Portal & Live Booth Reservation (2:00 – 3:05)
- **Visual:** Sign out and sign in as **Exhibitor 2** (`exhibitor2@eventsphere.com`). Show **Applications & Profile** (updating products/services), open **Floor Plan & Booths**, switch to Expo 2, click an available booth tile, and click **Reserve Booth**. Open **Messages & Collaboration** and send a message to Exhibitor 1.
- **Narration:** *"In the Exhibitor Portal, companies submit applications, manage showcased products and booth staff, reserve preferred spaces directly on the interactive floor plan, and collaborate with neighboring exhibitors or organizers via real-time messaging."*

### Scene 4: Attendee Hub, Session Bookmarking & Real-Time Updates (3:05 – 4:15)
- **Visual:** Sign out and sign in as **Attendee 1** (`attendee1@eventsphere.com`). Show **My Expo Passes** with the ticket code (`ES-9821-VIP`), switch to **Schedule & Bookmarks** to bookmark/reserve a session seat, search the **Exhibitor Directory** by keyword (`Microgrid`), click **Contact / Book Meeting** to send an inquiry, and submit a **Feedback & Support** ticket. Show the notification bell incrementing live.
- **Narration:** *"Attendees manage their digital expo passes, bookmark sessions for live schedule notifications, search exhibitors by product or category to schedule booth meetings, and submit feedback directly to organizers."*

### Scene 5: Closing & Architecture Summary (4:15 – 4:40)
- **Visual:** Briefly display the terminal showing `npm run test:server` (8/8 passing) and the `docs/` documentation folder.
- **Narration:** *"Backed by indexed MongoDB schemas, strict JWT role-based access control, Socket.io real-time events, and automated end-to-end tests, EventSphere Management is ready for production deployment. Thank you for watching."*
