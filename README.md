# Baaydar — Bike & Scooter Rental App

![Baaydar app](assets/app-mockup.webp)

**Baaydar** is a bike, trottinette and scooter rental application for small rental shops: clients choose a ride, insert their date and time, authenticate at validation, and receive a QR code to show at the shop. Shop managers follow bookings, revenue and live rental locations from a web dashboard.

![Rides](assets/products.webp)

Source code for Abdelaziz's Baaydar bike / trottinette / scooter rental app: QR confirmation, PDF booking download, pickup shop location, off-peak discounts, dark + French by default (language/theme changed only in Profil), Arabic/French/English.

## Monorepo
- `apps/mobile` — React Native + Expo + TypeScript (iOS/Android client)
- `apps/api` — Node.js + NestJS + TypeScript, PostgreSQL + Prisma, Socket.IO, QR generation
- `apps/admin` — React + TypeScript shop dashboard (revenue, bookings, live rental locations)
- `packages/shared` — shared types, 45-ride catalogue, i18n AR/FR/EN, theme, discount slots

## Validated features implemented
Ton ride (45 rides, pagination 15/page, search, favorites with heart at the card's top-right, filter options hidden by default behind the Filtres button, categories Vélos / Trottinettes / Scooters), quantity capped at availability with + disabled and “Max atteint”, product detail gallery (multiple images + video) with a short readable “Ajouter et continuer” button, Horaire with **no default date/time** (“Insérer une date et une heure” → “Modifier”), one single HH:MM picker (hours + minutes together, 5-minute steps, past dates/times disabled, date shown once), server-defined off-peak discounts (-20% / -30%), Validation with QR booking code (BAAYDAR- prefix) and a “Confirmée” badge that never covers the details, downloadable PDF with QR + order details, pickup shop location with Maps link in booking/confirmation/detail/PDF, payment at shop, free helmets included, cancel confirmation popup, Mes réservations ticket, essential-only Profil (account, Mes réservations, Favoris, Réglages language/theme, logout), footer Accueil / Favoris / Profil, flat “baaydar” logo (lime double “aa” + lime trait), opaque logo-only header, dark + French by default, instant AR/FR/EN with RTL for Arabic, fonts Archivo Black / Roboto Slab / Cairo / Jersey 15 accent, black + lime design.

## Backend
Prisma models: Shop (name, address, city, latitude, longitude, mapsUrl, phone), User, Product, DiscountSlot, Booking, BookingItem, LocationPing. REST: `GET /products?page&search&category`, `POST /bookings` (availability + discount + QR), `GET /bookings`, `GET /bookings/:id`, `PATCH /bookings/:id/cancel`, `GET /discount-slots`. Socket.IO `location` events only during an active rental with client consent, stopping at return (no GPS in the bike; phone location, last known position if phone is off).

## Setup
```bash
cp .env.example .env   # fill DATABASE_URL etc. - never commit real secrets
npm install
npm -w @bike/api run prisma:generate
npm -w @bike/api run prisma:migrate
npm -w @bike/api run seed
npm run dev:api        # NestJS API
npm run dev:mobile     # Expo - scan QR with Expo Go / run emulator
npm run dev:admin      # shop dashboard
```
Load fonts in mobile with `expo-font` (Archivo Black, Roboto Slab, Cairo Light/ExtraBold, Jersey 15) before production release.

## Roadmap
Connect mobile screens to the live API, host product media/video, add push notifications, store builds (EAS), and end-to-end tests on real devices.

## Firebase Authentication
Auth appears **only at the last Validation step and only if the user is not connected** (instead of name/phone only): sign up with **name, phone, email, password**, sign in with email/password, or **Continue with Google**. If already connected, no form is shown — only a user summary with logout. Session persists on device (AsyncStorage). Mobile sends the Firebase ID token to the API as `Authorization: Bearer <idToken>`; NestJS `FirebaseAuthGuard` verifies it with Firebase Admin and upserts the user (`name`, `phone`, `email`, `firebaseUid` in Prisma).

### Setup (real keys needed from the project owner)
1. Firebase Console → create project → Authentication → enable **Email/Password** and **Google** providers.
2. Add a Web app, copy its config into `.env` as `EXPO_PUBLIC_FIREBASE_*` (see `.env.example`). Never commit real secrets/service-account keys.
3. Google sign-in: create OAuth client IDs (Expo / iOS / Android / Web) in Google Cloud/Firebase, add the Expo auth-session redirect URI, fill `EXPO_PUBLIC_GOOGLE_*_CLIENT_ID`. For store builds use a dev build/EAS (Google sign-in does not fully work in Expo Go with custom schemes).
4. Backend: Firebase Console → Project settings → Service accounts → generate key, set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` on the server only, and `AUTH_REQUIRED=true` in production.
5. Until keys are set, mobile runs a clearly-labelled dev fallback (local profile only) so the booking flow can be tested; it is not real authentication.
