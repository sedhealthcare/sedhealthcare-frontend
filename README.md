# SedHealthcare

Modern healthcare platform with web and mobile apps. Built with React + Capacitor.

- **Live app:** https://sedhealthcare-frontend.vercel.app
- **Pharma login:** https://sedhealthcare-frontend.vercel.app/pharma/login
- **Backend API:** https://sedhealthcare-backend.onrender.com/api
- **Backend repo:** `sedhealthcare-backend`
- **User guide:** [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md)

## Features

- Patient portal (login, doctor search, appointment booking, lab tests, pharmacy)
- Admin dashboard (doctor/appointment/lab/pharmacy management)
- **Pharma Quality (GxP) portal** at `/pharma/login` — batches/eBMR, deviations & CAPA,
  lab/QC, equipment, products, stability, packaging, clinical, regulatory, data import,
  audit trail and master data. See [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md).
- Real-time appointment sync between user and admin
- OTP-based authentication
- Mobile apps for Android and iOS

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS + Framer Motion
- **Mobile**: Capacitor (Android + iOS)
- **Backend**: Express + MongoDB (separate repo: `sedhealthcare-backend`)

## Setup

### Prerequisites
- Node.js 18+
- For Android: Android Studio, Java 21
- For iOS: Xcode, CocoaPods

### Install

```bash
npm install
```

### Run Web (Development)

```bash
npm run dev
```

Visit `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Build Android APK

```bash
npm run build
npx cap sync
cd android
./gradlew assembleDebug
```

APK output: `android/app/build/outputs/apk/debug/app-debug.apk`

### Build for iOS

```bash
npm run build
npx cap sync
cd ios/App
pod install
cd ../..
npx cap open ios
```

Then build/run from Xcode.

## Environment

By default the app calls the backend at `https://sedhealthcare-backend.onrender.com/api` in
production and `http://localhost:5001/api` in local development. In local dev, API calls are
proxied through the Vite dev server, so a single URL serves both the app and the API.

Set this in a `.env` file locally and in the host dashboard in the cloud. **Name and purpose
only — never commit real values; `.env` is gitignored.**

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the backend API (e.g. the Render API URL ending in `/api`). If unset, the app falls back to the defaults above. |

## Deploy (Vercel)

The web app is hosted on Vercel and redeploys when its production branch updates.

1. Merge your reviewed branch into the production branch (`main`).
2. In the Vercel project → **Settings → Environment Variables**, confirm `VITE_API_URL` points
   at the production backend API.
3. Vercel runs `npm run build` and deploys automatically.
4. Verify: open the site, sign in as a patient, and open `/pharma/login`.

The mobile apps (Android/iOS) are built locally (see above) and distributed separately; they are
not part of the Vercel deploy.

## Rollback (Vercel)

1. In the Vercel project → **Deployments**, find the previous good deployment →
   **⋯ → Promote to Production** (instant rollback).
2. Or revert the merge commit on the production branch and let Vercel rebuild.

## License

Private. All rights reserved.
