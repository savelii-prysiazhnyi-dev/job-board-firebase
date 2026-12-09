# LinearJobs — Firebase Job Board

A modern full-stack developer job board built with **Vite 8**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Zustand 5**, and **Firebase 13** (Authentication + Cloud Firestore), styled with a Linear-inspired dark workspace UI.

## Features

- **Firebase Authentication:** Email/password registration and login with persistent `onAuthStateChanged` sessions and role-based access (`user` / `admin`).
- **Job Discovery & Filtering:** Filter approved roles by search term, industry, location, and experience level using dynamic Firestore `where()` queries.
- **Full Candidate & Recruiter Workflows:**
  - Create, edit, and delete job postings (`deleteDoc`), review applicants in a modal, and accept/reject candidates.
  - One-click job applications with deterministic duplicate prevention (`{jobId}_{userId}`).
  - Candidate profile editor with bio, portfolio link, and skill tags.
- **Real-Time Notification Subcollections:** Live `onSnapshot` subscriptions on `users/{uid}/notifications` with unread badge counters and atomic batch read updates (`writeBatch`).
- **Admin Moderation:** Approve/reject/delete job postings and approve/suspend/promote users.
- **Vercel Ready:** Includes `vercel.json` with SPA rewrites, `pnpm` build pipeline, and security headers.

## Environment Variables

Copy the example template and fill in your Firebase Web App credentials:

```bash
cp .env.example .env
```

```env
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
```

## Firestore Security Rules

In **Firebase Console → Firestore Database → Rules**, publish:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null && (
        request.auth.uid == userId ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == "admin"
      );

      match /notifications/{notificationId} {
        allow read, update: if request.auth != null && request.auth.uid == userId;
        allow create: if request.auth != null;
      }
    }

    match /jobs/{jobId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && (
        resource.data.postedByUserId == request.auth.uid ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == "admin"
      );
    }

    match /applications/{appId} {
      allow read: if request.auth != null && (
        resource == null ||
        resource.data.userId == request.auth.uid ||
        get(/databases/$(database)/documents/jobs/$(resource.data.jobId)).data.postedByUserId == request.auth.uid
      );
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow update: if request.auth != null &&
        get(/databases/$(database)/documents/jobs/$(resource.data.jobId)).data.postedByUserId == request.auth.uid;
    }
  }
}
```

### Promoting Your First Admin
Register an account in the app, then open **Firestore Database → `users/{your-uid}`** in Firebase Console and change `role` from `"user"` to `"admin"`.

## Local Development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## Deployment (Vercel)

1. Import this repository in Vercel.
2. Add the six `VITE_FIREBASE_*` environment variables in Vercel Project Settings.
3. Deploy — `vercel.json` handles `pnpm`, SPA rewrites, and security headers automatically.
4. Add your `your-app.vercel.app` domain in **Firebase Console → Authentication → Settings → Authorized domains**.
