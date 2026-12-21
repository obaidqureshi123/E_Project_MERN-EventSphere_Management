# 4. User Documentation

## 4.1 Getting Started
1. Open the EventSphere web application in your browser (`http://localhost:5173`).
2. Click **Sign In** (or **Register** to create a new Attendee or Exhibitor account with GDPR privacy consent).
3. You may also use the **Quick Fill Demo Accounts** buttons on the Sign-In page (`Password123!` for all seeded accounts).

---

## 4.2 Role-Wise User Guides

### A. Admin / Organizer Guide (`admin@eventsphere.com`)
1. **Analytics & Reports:** View live KPIs (active expos, attendee passes, booth occupancy, pending applications, average rating), Session Popularity bars, and Booth Traffic tables. Click **Export Sessions CSV**, **Export Booths CSV**, or **Export Attendees JSON** in the header to download reports.
2. **Expos & Floor Plans:** Create a new expo by filling in title, theme, location, dates, and floor dimensions (`Rows × Cols`). EventSphere automatically generates the numbered booth grid. Click **Floor Plan** next to any expo to edit individual booth pricing, zones, sizes, or maintenance status.
3. **Exhibitor Approvals:** Open **Exhibitor Approvals** to review incoming applications, inspect submitted products/documents, enter review notes, and click **Approve** or **Reject**. Approving automatically finalizes the exhibitor's booth as `occupied`.
4. **Schedule & Sessions:** Create, edit, or delete sessions. Editing a session automatically pushes real-time notifications to attendees who bookmarked it.
5. **Messages & Feedback:** Reply to exhibitor support inquiries and resolve user feedback tickets with official organizer responses.

### B. Exhibitor Guide (`exhibitor1@eventsphere.com`)
1. **Applications & Profile:** Select an active expo, submit your company details, industry category, showcased products/services, and staff names. Update your profile and website anytime from **My Expo Applications**.
2. **Floor Plan & Booths:** Switch to **Floor Plan & Booths**, choose your target expo, click any **Available** booth tile, and click **Reserve Booth** to hold your space.
3. **Messages & Collaboration:** Use **Messages & Collaboration** to coordinate freight/logistics with Admins or partner with fellow Exhibitors.
4. **Support & Feedback:** Submit technical issues or badge requests directly to the Admin team.

### C. Attendee Guide (`attendee1@eventsphere.com`)
1. **My Expo Passes:** Register for any published expo to receive a unique digital `ticketCode` and inspect its interactive floor plan.
2. **Schedule & Bookmarks:** Browse all sessions, click **Bookmark** to save sessions into **My Bookmarked Sessions** for real-time reminders, or click **Reserve Seat** to claim capacity-tracked workshop seating.
3. **Exhibitor Directory:** Filter participating companies by category or search by product/keyword, view their assigned booth number, and click **Contact / Book Meeting** to message the exhibitor with an appointment slot.
4. **Feedback & Support:** Rate your expo experience and submit suggestions or issues.

---

## 4.3 Frequently Asked Questions (FAQs)
- **Q: Why does a booth show `Reserved` instead of `Occupied`?**
  *A:* An exhibitor has selected a preferred booth while their application is still `pending`. Once an Admin clicks **Approve**, it updates to `occupied` in real time.
- **Q: How do I recover a forgotten password?**
  *A:* Click **Forgot password?** on the Sign-In page, enter your email to generate a 30-minute recovery token, and follow the link to set a new password.
- **Q: How do I know real-time updates are active?**
  *A:* Look for the **Live** badge in the top navigation bar, indicating an active Socket.io connection.

## 4.4 Troubleshooting
| Symptom | Cause | Resolution |
|---|---|---|
| `Live` badge shows `Offline` | Backend server not running on port `5000` | Start backend with `npm run dev:server` |
| Login returns `Invalid email or password` | Database not seeded yet | Run `npm run seed` from the project root |
| `MongoDB connection failed` | MongoDB Windows service stopped | Start `MongoDB` service or verify `MONGO_URI` in `server/.env` |
