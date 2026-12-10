# Job Board

A full-stack job board application built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, **Zustand 5**, and **Firebase 13** (Authentication & Cloud Firestore).

https://github.com/user-attachments/assets/ad29d9b1-5d21-4ea2-9f61-270928d0157d

## Features

- **Authentication & Roles:** Email/password sign-up and login via Firebase Authentication with `user` and `admin` roles.
- **Job Discovery & Filters:** Browse approved job openings and filter by keyword, industry, location, and experience level.
- **Candidate Workflows:** View job details, submit one-click applications (with duplicate protection), track application status, and edit your profile & skills.
- **Recruiter Workflows:** Create, edit, and delete job postings, review applicants in a modal, and accept or reject candidates.
- **Real-Time Notifications:** Live unread badge count and notifications feed powered by Firestore `users/{uid}/notifications` subcollections.
- **Admin Moderation:** Approve, reject, or delete job listings and manage member accounts and roles.

## Prerequisites

- **Node.js** 20+ and **pnpm**
- A **Firebase** project with **Authentication (Email/Password)** and **Cloud Firestore** enabled

## Getting Started

### 1. Install Dependencies

```bash
pnpm install --frozen-lockfile
```

### 2. Configure Environment Variables

Copy the example file and fill in your Firebase Web App credentials (found in **Firebase Console → Project Settings → Your apps → Web**):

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

### 3. Configure Firestore Security Rules

In **Firebase Console → Build → Firestore Database → Rules**, publish the following rules:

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

### 4. Run Locally

```bash
pnpm dev
```

Open `http://localhost:5173`. To grant admin access to an account, update its `role` field from `"user"` to `"admin"` in **Firestore Database → `users/{uid}`**.

## Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start Vite development server |
| `pnpm build` | Type-check and build production bundle |
| `pnpm preview` | Preview the production build locally |
| `pnpm lint` | Run ESLint with zero warnings allowed |
| `pnpm format:check` | Check Prettier formatting |

## Deployment (Vercel)

1. Import the repository into Vercel (`vercel.json` is preconfigured for Vite + `pnpm` + SPA rewrites).
2. Add the six `VITE_FIREBASE_*` environment variables in Vercel Project Settings.
3. Deploy, then add your Vercel domain under **Firebase Console → Authentication → Settings → Authorized domains**.
