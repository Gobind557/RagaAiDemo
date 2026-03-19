# RagaAi Health (B2B Healthcare SaaS UI Demo)

React + TypeScript single-page app that demonstrates:

- Firebase Authentication (login/logout + session persistence)
- B2B-style dashboard, analytics, and patient management UI
- Zustand state management (domain entities + UI preferences)
- Service-worker powered local notifications (click opens `/patients`)



## Tech

- React + TypeScript
- React Router (route-level code splitting)
- Zustand (auth + patient domain/UI state)
- Firebase Auth
- Local notifications via `public/service-worker.js`

## Setup

### 1) Install

```bash
npm install
```

### 2) Firebase env vars

This app uses **real Firebase Authentication**. Create a Firebase project and enable Email/Password sign-in.

Set the following Vite environment variables (e.g. in your shell or hosting environment):

```bash
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

> Note: Service Worker local notifications require HTTPS (or `localhost`).

### 3) Run locally

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Deployment Notes (Vercel / Netlify)

### Service Worker requirements

- The service worker file is served from the site root: `/service-worker.js`
- Local notifications require a **secure context** (HTTPS or `localhost`)
- This project registers the SW in `src/main.tsx` and triggers notifications from the `Dashboard` via `NotificationTester`

If you deploy to a static host:

- Ensure the build output is served as a SPA (fallback to `index.html` for client routes like `/patients`).
- Verify that `/service-worker.js` returns `200` from the deployed site.

## How to verify the notification demo

1. Open the deployed app
2. Sign in
3. Go to the **Dashboard**
4. Click **Trigger Alert**
5. A notification should appear
6. Clicking the notification opens `/patients`

## Patient module UX

The Patient page supports:

- Grid view and list view
- Search by name, MRN, condition, or status
- Persisted `viewMode` preference across refreshes/sessions

For demo/testing error UI states:

- `/patients?error=patients` shows a simulated error banner
- `/analytics?error=analytics` shows a simulated error banner

## Differentiation Points (Why this stands out)

- Domain model separation: `src/entities/` keeps typed business entities (patients) reusable across features
- Production-style Zustand stores: `src/features/auth/auth.store.ts` for auth state and `src/entities/patient/patient.store.ts` for patient UI preferences
- Firebase session persistence: the auth listener is initialized once in `src/main.tsx` using `onAuthStateChanged`, so refreshes keep you logged in
- UX polish: consistent UI states (loading skeletons, empty states, and error banners) across pages
- Performance awareness: lazy-loaded route components via `src/app/AppRouter.tsx` with `React.lazy` + `Suspense`
- Real “demoable” notifications: `public/service-worker.js` + `src/features/notifications/NotificationTester.tsx` shows a working service-worker notification flow that clicks through to `/patients`

## Architecture Design Notes 

### Entities vs Features separation

I separated business entities from user-interaction logic to keep domain models reusable across features:

- `src/entities/patient/*`: patient types, mock dataset, and the persisted patient UI state (`viewMode`)
- `src/features/auth/*`: authentication interactions and Zustand auth store
- `src/features/notifications/*`: notification interaction/testing UI

This boundary makes it straightforward to add more modules (e.g., billing, scheduling, care teams) without coupling patient domain code to UI workflows.

### Session handling and auth gate

Session persistence is handled with a single Firebase listener:

- `onAuthStateChanged` is registered once in `src/main.tsx`
- `RequireAuth` uses the Zustand `authChecked` flag to avoid premature redirects while the initial session is being resolved

### Patient UI state

The patient module demonstrates real-world UX concerns:

- Grid/list preference is stored in Zustand with `persist` in `src/entities/patient/patient.store.ts`
- UI state is driven by the store, so the same preference remains consistent across navigation and refresh

### Service worker notification flow

The notification demo is intentionally structured to be robust and interview-friendly:

- Client sends a message only when the service worker is ready to receive it (`navigator.serviceWorker.controller?.postMessage` fallback to `registration.active`)
- Notification click opens the intended route via `notificationclick` in `public/service-worker.js`

## Performance and Best Practices

- Route-level code splitting: `src/app/AppRouter.tsx` uses `React.lazy` + `Suspense` for faster initial load and smaller bundles
- State subscription discipline: Zustand selectors are used in components (auth/patients) to reduce unnecessary re-renders
- Memoization: patient cards and rows are `memo`’d in `src/pages/PatientDetailsPage.tsx` to prevent churn when unrelated state changes
- Perceived performance: loading skeletons are implemented for patient/analytics experiences even though the data is mocked
- Consistent UI primitives: shared components in `src/shared/ui/*` keep interaction and styling predictable as the app grows

## Overall Scalability and Thinking

- Clear boundaries enable growth: new entities can live in `src/entities/*`, while new user workflows can be added under `src/features/*` without reorganizing the whole app
- Typed domain models: patient data is typed (`src/entities/patient/patient.types.ts`), which reduces integration bugs when real APIs are added later
- Micro-frontend readiness: the module boundaries (entities/features/pages) mirror how you would later split and federate modules (keeping route-level boundaries as natural integration points)
- Deployment practicality: the service worker is hosted from the root (`/service-worker.js`) and the README documents the HTTPS/SPA routing constraints needed to make notifications work in production

## Architecture Notes (for interview discussion)

Folder boundaries keep the domain reusable:

- `src/entities/` holds core business models (e.g. `patient/`)
- `src/features/` holds interactions (e.g. `auth/`, `notifications/`)
- `src/pages/` holds route-level pages (login/dashboard/analytics/patients)

Route-level code splitting is implemented via `React.lazy` in `src/app/AppRouter.tsx`.