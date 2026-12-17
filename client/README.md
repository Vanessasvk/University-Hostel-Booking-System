# BHMS Frontend (React + Vite)

The student portal and admin dashboard for the Bani Hostel Management System, built from our Figma designs (screens 01–15).

## Running it

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173.

While the backend is still being built, the app runs on **simulated data** (`VITE_USE_MOCK=true` in `.env`):

- Log in with **any** email and password to open the student portal as Kwame Asante.
- Use an email starting with **admin** (e.g. `admin@banihostel.com`) to open the admin dashboard.

When the Express routes are ready, set `VITE_USE_MOCK=false` and the same pages call the API at `VITE_API_BASE_URL`.

## Where things are

```
src/
  main.jsx               app entry (router + login state)
  App.jsx                every route in one place
  styles/global.css      colours, spacing and shared styles from Figma
  styles/admin.css       admin dashboard layout
  components/
    ui.jsx               Button, Card, Badge, Field, Chips, Toggle, Note, Stars, …
    Icon.jsx             line icons used in the designs
    TabBar.jsx           bottom navigation
    AppLayout.jsx        phone-width page + tab bar
    ProtectedRoute.jsx   sends signed-out users to /login, checks student/admin role
  context/AuthContext.jsx  login, sign-up, logout
  services/
    api.js               axios client (adds the JWT to every request)
    hostelService.js     every data call the pages make
    mockData.js          simulated students, rooms, payments, requests …
  utils/
    penalty.js           late penalty rule (7-day grace, 2% per full week, 10% cap)
    format.js            GH₵ amounts, dates, masked phone numbers
    useAsync.js          loading/error helper for pages
  pages/                 one file per screen (see below)
```

## Screens

| # | Screen | Route | File |
|---|---|---|---|
| 01 | Log in | `/login` | `pages/Login.jsx` |
| 02 | Sign up (4 steps) | `/signup` | `pages/Signup.jsx` |
| 03 | Home | `/home` | `pages/Home.jsx` |
| 04 | Payments | `/payments` | `pages/Payments.jsx` |
| 05 | Book a room | `/rooms` | `pages/Rooms.jsx` |
| 06 | Around Bani | `/around` | `pages/AroundBani.jsx` |
| 07 | Ratings & reviews | `/reviews` | `pages/Reviews.jsx` |
| 08 | Support & complaints | `/support` | `pages/Support.jsx` |
| 09 | Profile | `/profile` | `pages/Profile.jsx` |
| 10 | Choose instalment plan | `/payments/plan` | `pages/InstalmentPlan.jsx` |
| 11 | Instalment schedule | `/payments/instalments` | `pages/InstalmentSchedule.jsx` |
| 12 | Late penalty breakdown | `/payments/penalty/:no` | `pages/PenaltyBreakdown.jsx` |
| 13 | Room change request | `/rooms/change` | `pages/RoomChangeRequest.jsx` |
| 14 | Room change status | `/rooms/change/status` | `pages/RoomChangeStatus.jsx` |
| 15 | Admin dashboard | `/admin` | `pages/admin/AdminDashboard.jsx` |

## API endpoints the frontend expects

These are a proposal. Agree them with the API contract owner and change `services/hostelService.js` if the backend uses different paths. Every path is relative to `VITE_API_BASE_URL` (`/api/v1`).

| Method | Path | Used by |
|---|---|---|
| POST | `/auth/login`, `/auth/register` | Log in, Sign up – return `{ token, user }` |
| GET | `/students/me`, `/students/me/home` | Profile, Home |
| GET | `/rooms?block=&size=&ac=` · POST `/bookings` | Book a room |
| GET | `/payments/me` | Payments |
| GET | `/instalments/options`, `/instalments/me` · POST `/instalments/plan` | Plan, schedule |
| POST | `/instalments/:no/waiver` | Penalty breakdown |
| GET | `/places` · POST `/places/study-room/reserve` | Around Bani |
| GET, POST | `/reviews` | Ratings & reviews |
| GET | `/complaints/me` · POST `/complaints` | Support |
| GET | `/room-changes/options`, `/room-changes/me` · POST `/room-changes` | Room changes |
| GET | `/admin/dashboard` · PATCH `/admin/room-changes/:id` · PUT `/admin/penalty-policy` · POST `/admin/reminders` | Admin |

## Notes

- Everything is mobile-first. Student pages are a phone-width column; the admin dashboard switches to one column on small screens.
- All names, rooms, prices and totals in `mockData.js` are made up for the simulation.
- The late penalty maths in `utils/penalty.js` matches the SRS examples: GH₵ 2,080 paid 36 days late → GH₵ 166.40, capped at GH₵ 208.00.

## New in this update (change requests from the team)

| # | Change | Where |
|---|--------|-------|
| – | Profile now shows the person who is logged in (each account has its own data) | `services/mockDb.js`, `pages/Profile.jsx` |
| 1 | New accounts start clean: no room, no payments, nothing overdue | `mockDb.newStudentRecord` |
| 2 | After sign-up: verify → choose a room → choose a plan → first payment | `Verify.jsx`, `Rooms.jsx`, `InstalmentPlan.jsx`, `PaymentCheckout.jsx` |
| 3 | **Bibi**, a voice assistant on every page (tap the mic, type, or say “Hey Bibi”) | `components/Bibi.jsx`, `utils/bibiBrain.js` |
| 4 | In-app notifications with unread badges | `pages/Notifications.jsx`, `TabBar.jsx`, `Home.jsx` |
| 5 | Only student emails: `@st.ug.edu.gh` (UG) and `@upsamail.edu.gh` (UPSA) | `utils/validation.js` |
| 6 | Weak passwords get a stronger suggestion | `utils/password.js`, `Signup.jsx` |
| 7 | Around Bani places: Call, WhatsApp and Message | `AroundBani.jsx` |
| 8 | New accounts must verify (student ID check + 6-digit email code) | `Verify.jsx`, `ProtectedRoute.jsx` |
| 9 | Study room seats are live and shared; reserve and cancel | `AroundBani.jsx`, `hostelService.js` |
| 10 | Pay with MTN MoMo, Telecel Cash, AirtelTigo Money, Visa/Mastercard or bank transfer | `PaymentCheckout.jsx` |

**Demo logins:** student `kasante@st.ug.edu.gh` / `Bani@2026`, admin `admin@st.ug.edu.gh` / `Admin@2026`.
In demo mode there is no email server, so the verification code is shown on the Verify screen.
Bibi's voice works best in Chrome or Edge; other browsers can type to her.
