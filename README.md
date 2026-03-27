# CampusRate

CampusRate is a Next.js + Firebase web app where students can browse professors and submit ratings/reviews.

## Tech Stack

- Next.js (App Router) + TypeScript
- TailwindCSS
- Firebase Authentication (Email/Password)
- Firestore

## Features

- Auth: `/login`, `/signup`, shared student login style, and `/portal` placeholder
- Home: professor search, top rated, most reviewed
- Directory: `/professors` with department filter, min rating filter, and sort
- Professor page: `/professor/[id]` with aggregates, histogram, paginated reviews, report review
- New review page: `/review/new?professorId=...` (protected)
- My page: `/me` (protected) with soft delete of own reviews
- Abuse prevention:
  - one active review per user per professor
  - basic profanity replacement (`***`)
  - report review flow to Firestore `reports`

---

## 1) Create Firebase Project

1. Go to Firebase Console and create a project.
2. In **Build > Authentication > Sign-in method**, enable **Email/Password**.
3. In **Build > Firestore Database**, create a Firestore DB (start in test mode, then apply rules below).
4. In **Project Settings > General > Your apps**, add a Web App and copy Firebase config values.

---

## 2) Configure Environment Variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...

# Seed script options (firebase-admin):
# Preferred: set GOOGLE_APPLICATION_CREDENTIALS to local service-account JSON path
GOOGLE_APPLICATION_CREDENTIALS=C:/path/to/serviceAccountKey.json

# Optional alternative: inline service account JSON
# FIREBASE_SERVICE_ACCOUNT_JSON={...}
```

> Note: `GOOGLE_APPLICATION_CREDENTIALS` is required for `scripts/seed.ts` unless you use `FIREBASE_SERVICE_ACCOUNT_JSON`.

---

## 3) Install and Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

---

## 4) Seed Data

Run:

```bash
npx tsx scripts/seed.ts
```

This script inserts:
- 20 professors across multiple departments
- 40–80 realistic reviews
- demo user docs in `users` collection (`demoUser001`...)

---

## 5) Firestore Rules

Rules file is included at `firestore.rules`.

### Publish with Firebase CLI

1. Install Firebase CLI:

```bash
npm install -g firebase-tools
```

2. Login and set project:

```bash
firebase login
firebase use <your-project-id>
```

3. Deploy rules:

```bash
firebase deploy --only firestore:rules
```

Optional (indexes used by this app):

```bash
firebase deploy --only firestore:indexes
```

---

## 6) Demo Login

Option A (recommended): create a demo auth user in Firebase Authentication UI:
- email: `demo@student.com`
- password: `password123`

Option B: use **Continue as Guest** on login page to browse only.

Guests can browse/search/read, but cannot submit reviews or reports.

---

## 7) Required Firestore Collections

This app uses these collections and fields:

- `users`
  - doc id: `uid`
  - `name`, `email`, `createdAt`

- `professors`
  - `name`, `department`, `university`, `createdAt`

- `reviews`
  - `professorId`, `userId`
  - `overallRating`, `difficulty`, `wouldTakeAgain`
  - `courseCode`, `grade`, `tags`, `reviewText`
  - `createdAt`, `updatedAt`, `isDeleted`

- `reports`
  - `reviewId`, `professorId`, `reporterUserId`
  - `reason`, `details`, `createdAt`

Aggregates (avg rating, avg difficulty, would-take-again %, total, histogram) are computed in-app from reviews.

---

## 8) Routes

- `/login`
- `/signup`
- `/portal`
- `/`
- `/professors`
- `/professor/[id]`
- `/review/new?professorId=...`
- `/me`
