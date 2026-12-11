# Software Requirements Specification (SRS)
## Bani Hostel Management System (BHMS) — Version 1.0.0

| Field | Value |
|---|---|
| Document version | 1.0.0 |
| Product release | v1.0.0 |
| Team | Group 5 |
| Course | DCIT 321 — Software Evolution (Option A1) |
| Repository | https://github.com/Vanessasvk/University-Hostel-Booking-System |
| Product Leader | Epaphras Asiedu |
| Author | Aham Adomah Elienam Tsorblewu (Data & Documentation Lead) |
| Date | 2026-12-10 |

---

## 1. Introduction

### 1.1 Purpose
This SRS defines the functional and non-functional requirements for **version 1.0.0** of the Bani Hostel Management System (BHMS). It is the authoritative reference for what the v1.0.0 release must deliver, and it establishes the documented baseline that later releases (v1.0.1 patch and the v2.0.0 modernisation) will evolve from.

### 1.2 Scope
BHMS v1.0.0 is a MERN-stack web application that lets University of Ghana students living in Bani Hall:

- Register and authenticate with their 8-digit UG student ID.
- Browse a catalog of Bani Hall rooms across Blocks A–D.
- Book a bed and pay the **mandatory 100% lump-sum fee** (room price + GHS 150 JCR dues + 5% utility surcharge).
- View their active booking and receipt reference.
- Allow an administrator to view a basic tabular ledger of students, occupied rooms, and payments.

**Out of scope for v1.0.0** (deferred to v2.0.0 modernisation): instalment plans, late-payment penalties, room change requests, ratings and reviews, the "Around Bani" services catalog, and the analytics admin dashboard.

### 1.3 Definitions

| Term | Meaning |
|---|---|
| **Lump-sum payment** | v1.0.0 policy requiring 100% of the fee at booking time. |
| **JCR dues** | Junior Common Room dues — a flat GHS 150 charge per booking. |
| **Utility surcharge** | 5% of the base room price, rounded to the nearest cedi. |
| **Stay type** | `REGULAR_SEMESTER` or `VACATION_STAY`. |
| **Receipt reference** | Unique booking receipt in the form `BHMS-<YEAR>-<NNNN>`. |
| **Monorepo** | Single Git repository containing `server/` and `client/`. |

---

## 2. Overall Description

### 2.1 Product Perspective
BHMS is a fresh v1.0.0 greenfield build structured as a monorepo:

- `server/` — Node.js + Express + MongoDB (Mongoose).
- `client/` — React + Vite.
- `scripts/` — operational scripts (database seeding).
- `docs/` — specifications and team governance.

### 2.2 User Classes

| Class | Description | Capabilities in v1.0.0 |
|---|---|---|
| **Student** | An enrolled UG student staying in Bani Hall. | Register, log in, view profile, browse rooms, book a bed, view own booking/receipt. |
| **Admin** | Hall administration staff. | Log in, view the basic ledger (students, occupied rooms, payments). |

### 2.3 Operating Environment
- MongoDB (local or Atlas).
- Node.js ≥ 18.
- Modern browser.
- Base URL for API: `http://localhost:5000/api/v1`.

### 2.4 Design Constraints
- UG student IDs must be **exactly 8 digits**.
- Passwords must be at least 8 characters.
- All authenticated routes require `Authorization: Bearer <jwt_token>`.
- Content type for API calls: `application/json`.

### 2.5 Assumptions and Dependencies
- MongoDB is reachable at startup; the server exits if the connection fails.
- The default password for seeded test accounts is documented for QA only.
- The v1.0.0 lump-sum model is a deliberate simplification that v2.0.0 will replace with instalments + late penalties.

---

## 3. Functional Requirements

### FR-01 — Student Registration
**Endpoint:** `POST /api/v1/auth/register` (Public)

The system SHALL create a student account given:
- `studentId` (8 digits), `firstName`, `lastName`, `email`, `phone` (10 digits starting with 0), `password` (≥8 chars), `gender` (`Male`/`Female`), `stayType` (`REGULAR_SEMESTER`/`VACATION_STAY`).

The system SHALL:
- Reject duplicate `studentId` or `email`.
- Hash the password using bcrypt cost factor 12 before storage.
- Return a JWT and the sanitized user profile (never the password).
- Assign `role: "student"` by default.

### FR-02 — Login
**Endpoint:** `POST /api/v1/auth/login` (Public)

The system SHALL authenticate using `studentId` + `password` and return a JWT with the same shape as registration.

### FR-03 — View Own Profile
**Endpoint:** `GET /api/v1/auth/me` (Protected — student or admin)

Returns the currently authenticated user's sanitized profile.

### FR-04 — Browse Room Catalog
**Endpoint:** `GET /api/v1/rooms` (Public)

Returns Bani Hall rooms. Optional query filters:
- `block` (e.g. `Block A`)
- `capacityType` (`1-in-1` | `2-in-1` | `4-in-1`)
- `hasAC` (`true` | `false`)

Response SHALL include `count` and an array of room objects with `block`, `roomNumber`, `genderRestriction`, `capacityType`, `totalBeds`, `occupiedBeds`, `hasAC`, `isEnsuite`, `pricePerSemester`, `status`.

### FR-05 — Create Room (Admin)
**Endpoint:** `POST /api/v1/rooms` (Protected — admin only)

Adds a new room to the catalog with the same fields (minus `_id`, `occupiedBeds`, `status`, which the server derives).

### FR-06 — Lump-Sum Booking
**Endpoint:** `POST /api/v1/bookings` (Protected — student only)

The system SHALL:
- Validate the room exists, is not `FULL` or `MAINTENANCE`, and matches the student's gender restriction.
- Compute totals as:
  - `jcrDues = 150`
  - `utilitySurcharge = round(pricePerSemester × 0.05)`
  - `totalAmountPaid = pricePerSemester + jcrDues + utilitySurcharge`
- Increment `occupiedBeds` on the room.
- Set room `status = "FULL"` when `occupiedBeds == totalBeds`.
- Generate a unique `receiptRef` in the form `BHMS-<YEAR>-<NNNN>`.
- Persist the booking with `paymentStatus: "PAID"` and `paymentMethod` from the request.

### FR-07 — View Own Booking
**Endpoint:** `GET /api/v1/bookings/me` (Protected — student only)

Returns the logged-in student's active booking and receipt, or `null` if unbooked.

### FR-08 — Admin Ledger Overview
**Endpoint:** `GET /api/v1/admin/overview` (Protected — admin only)

Returns:
- `summary`: `totalStudents`, `totalBeds`, `occupiedBeds`, `totalRevenueCollected`.
- `bookings`: array with `receiptRef`, `student`, `room`, `totalAmountPaid`, `paymentStatus`, `createdAt`.

### FR-09 — Database Seeding
A script `scripts/seed.js` SHALL populate the database with:
- Rooms across Blocks A–D covering `1-in-1`, `2-in-1`, and `4-in-1` capacities.
- Sample students (regular and vacation) including one admin account.
- Sample paid bookings with receipts.

---

## 4. Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-01 | Passwords are never returned in any API response. |
| NFR-02 | JWT authentication on all protected routes. |
| NFR-03 | Input validation rejects malformed `studentId`, `phone`, and `email`. |
| NFR-04 | Monetary values are stored as integers (cedis). |
| NFR-05 | The 5% utility surcharge is rounded with `Math.round` to prevent float drift. |
| NFR-06 | No double-booking: a room cannot exceed `totalBeds`. |
| NFR-07 | Server startup fails fast if MongoDB is unreachable. |
| NFR-08 | Static analysis: ESLint with a complexity threshold. |

---

## 5. Data Model (as implemented in `Student.js`)

### 5.1 Student

| Field | Type | Required | Notes |
|---|---|---|---|
| `firstName` | String | Yes | |
| `lastName` | String | Yes | |
| `studentId` | String | Yes | 8 digits, unique |
| `email` | String | Yes | lowercase, unique |
| `phone` | String | Yes | 10 digits, must start with 0 |
| `dob` | Date | No | |
| `gender` | String | No | `Male` \| `Female` (title case) |
| `institution` | String | No | default `University of Ghana` |
| `programme` | String | No | |
| `level` | Number | No | 100–600 |
| `stayType` | String | Yes | `REGULAR_SEMESTER` \| `VACATION_STAY` |
| `guardian` | Object | No | `{ name, phone, relation }` |
| `role` | String | Yes | `student` \| `admin` (lowercase) |
| `password` | String | Yes | bcrypt-hashed (cost 12), never selected by default |
| `passwordChangedAt` | Date | No | |
| `createdAt`/`updatedAt` | Date | Auto | timestamps |

### 5.2 Room
_(To be confirmed when `Room.js` is populated; field names per API Contract §2.)_

### 5.3 Booking
_(To be confirmed when `Booking.js` is populated; field names per API Contract §3.)_

---

## 6. API Summary

| # | Method | Path | Auth | Purpose |
|---|---|---|---|---|
| 1 | POST | `/api/v1/auth/register` | Public | Register a student |
| 2 | POST | `/api/v1/auth/login` | Public | Log in |
| 3 | GET | `/api/v1/auth/me` | Student / Admin | Current profile |
| 4 | GET | `/api/v1/rooms` | Public | Browse rooms |
| 5 | POST | `/api/v1/rooms` | Admin | Create a room |
| 6 | POST | `/api/v1/bookings` | Student | Lump-sum booking |
| 7 | GET | `/api/v1/bookings/me` | Student | Own booking |
| 8 | GET | `/api/v1/admin/overview` | Admin | Admin ledger |

### Standard error response
```json
{ "success": false, "message": "Human-readable explanation" }
```

---

## 7. Business Rules

| ID | Rule |
|---|---|
| BR-01 | v1.0.0 requires 100% lump-sum payment at booking time. |
| BR-02 | JCR dues are a fixed GHS 150 per booking. |
| BR-03 | The 5% utility surcharge is rounded to the nearest cedi. |
| BR-04 | Room allocation must respect gender restrictions. |
| BR-05 | A room transitions to `FULL` when `occupiedBeds == totalBeds`. |
| BR-06 | Receipt references are unique and formatted `BHMS-<YEAR>-<NNNN>`. |



---

## 8. Known Limitations and v2.0.0 Backlog

The following are explicitly deferred to v2.0.0 (Option A1 modernisation):

1. Instalment payment plans.
2. Late-payment penalty (7-day grace, then 2% per full week late, capped at 10%).
3. Room change requests and status tracking.
4. Ratings and reviews (with anonymous posting).
5. "Around Bani" services catalog (food, salons, study room, laundry, mini-mart).
6. Analytics-based admin dashboard.
7. Refactoring of the monolithic `bookingController.js` (documented coupling smell).

### 8.1 Documented deviations between this SRS and the earlier API Contract

| Item | API Contract | Implemented `Student.js` | Resolution |
|---|---|---|---|
| Name | `fullName` | `firstName` + `lastName` | Controllers must map to `fullName` in responses. |
| Gender | `MALE` / `FEMALE` | `Male` / `Female` | Controllers must normalize on output. |
| Role | `STUDENT` / `ADMIN` | `student` / `admin` | Controllers must uppercase on output. |

These deviations are deliberate — v1.0.0 ships the schema, and controller-level response transformation is a follow-up task owned by the Auth and Admin UI leads.

---

## 9. Traceability Matrix

| FR | Endpoint | Owner |
|---|---|---|
| FR-01 | `POST /auth/register` | Enock |
| FR-02 | `POST /auth/login` | Enock |
| FR-03 | `GET /auth/me` | Enock |
| FR-04 | `GET /rooms` | Solomon |
| FR-05 | `POST /rooms` | Solomon |
| FR-06 | `POST /bookings` | Solomon |
| FR-07 | `GET /bookings/me` | Solomon |
| FR-08 | `GET /admin/overview` | Nana Akosua |
| FR-09 | `scripts/seed.js` | Aham Adomah Elienam Tsorblewu |

---

## 10. Sign-off

| Role | Name |
|---|---|
| Product Leader | Epaphras Asiedu |
| Data & Documentation Lead | Aham Adomah Elienam Tsorblewu |
| QA Lead | Michelle Nana Abena Asantewaa Sarfo |