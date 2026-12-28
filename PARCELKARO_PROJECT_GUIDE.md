# PARCELKARO — Complete Project & Architecture Guide

> **Purpose:** This document is a complete, accurate engineering handoff for reviewing, debugging, extending, and deploying **Parcelkaro** without having to reconstruct architecture decisions or rediscover Windows build fixes. It contains **zero credentials, API keys, or secrets**.

---

## A. Project Overview

- **Application Name:** Parcelkaro
- **Purpose:** Peer-to-peer parcel delivery mobile application connecting **Senders** with **Travellers** already travelling along inter-city routes.
- **Android Package Name:** `com.parcelkaro.app`
- **URL Scheme:** `parcelkaro`
- **Auth Callback Deep Link:** `parcelkaro://auth/callback`
- **Repository:** `https://github.com/Mubashir200/parcelkaro.git` (`main` branch, tags `v1`–`v17`)
- **Current Status (`v18`):** All 7 core phases, routing fixes, Supabase PKCE/OAuth, profile photo editing, Traveller dashboard redesign, native→JS splash `onLayout` handoff fix, **Demo Mode & fictional seed-data removal**, live schema read-only inspection, Windows CMake/Ninja fixes, R8 + release resource shrinking + GIF-off config, and release checklist are complete. **Preserved as requested:** current OTP wizard UI (SMS provider pending) and payment UI/service (Razorpay deferred to final milestone).

### Technology Stack (Pinned Versions from `package.json`)

| Package | Version | Role |
| --- | --- | --- |
| `expo` | `~58.1.5` | Managed/prebuild framework & CLI |
| `react` / `react-dom` | `19.3.0` | UI runtime (pinned to match `bundledNativeModules.json`) |
| `react-native` | `0.88.2` | Native mobile runtime |
| `typescript` | `~6.0.3` | Strict mode (`strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch`) |
| `expo-router` | `~58.1.2` | File-based navigation with `typedRoutes` |
| `react-native-reanimated` | `4.7.1` | Animations (paired with `react-native-worklets` `0.13.3`) |
| `react-native-gesture-handler` | `~3.3.0` | Gestures & drawer/sheet interactions |
| `react-native-safe-area-context` | `~5.11.1` | Edge-to-edge & notch safe-area insets |
| `react-native-screens` | `~4.31.0` | Native navigation screens |
| `@supabase/supabase-js` | `^2.121.0` | Supabase Auth, Postgres & Storage client |
| `@react-native-async-storage/async-storage` | `2.2.0` | Persistent local storage & Supabase session storage |
| `expo-dev-client` | `~58.0.23` | Custom development client with Fast Refresh |
| `expo-splash-screen` | `~58.0.16` | Branded native splash screen |
| `expo-web-browser` | `~58.1.0` | Browser-based Google OAuth PKCE flow |
| `expo-linking` | `~58.0.18` | Deep-link handling |
| `expo-camera` | `~58.0.15` | Parcel photos, delivery evidence, KYC selfie preview |
| `expo-image-picker` | `~58.0.10` | Gallery image selection |
| `expo-location` | `~58.0.24` | Foreground location foundation |
| `expo-font` | `~58.0.12` | Icon font loading |
| `@expo/vector-icons` | `^15.0.2` | Ionicons vector icon set |
| `eslint` / `eslint-config-expo` | `^9.39.0` / `~58.0.4` | Linting rules |

### Brand Design Tokens (`src/theme/tokens.ts`)

| Token | Value | Usage |
| --- | --- | --- |
| `Colors.primaryPurple` | `#6135D5` | Primary actions, active tabs, headings accent |
| `Colors.deepPurple` | `#4720B6` | Gradients, shadows, strong emphasis |
| `Colors.orangeAccent` | `#FF8A00` | Supporting brand accent |
| `Colors.lightLavender` | `#F2EDFF` | Soft chips, icon backdrops, Skip pill |
| `Colors.background` | `#F7F6FC` | App screen background & native splash |
| `Colors.white` | `#FFFFFF` | Cards, inputs, modals |
| `Colors.mainText` | `#15152C` | Primary body & heading text |
| `Colors.secondaryText` | `#68677E` | Descriptions & metadata |
| `Colors.success` | `#20B957` | Verified & delivered states |

---

## B. Complete Folder Structure

```text
PercelKaro/
├── app.config.ts                # Dynamic Expo SDK 58 config (splash, permissions, scheme, dev updates)
├── eas.json                     # EAS Build profiles (development APK, preview APK, production AAB)
├── eslint.config.js             # ESLint flat config
├── package.json                 # Dependencies & npm scripts
├── package-lock.json            # Exact dependency lockfile
├── tsconfig.json                # Strict TS config with @/* and @assets/* path aliases
├── start-dev.bat                # Windows shortcut for `npx expo start --dev-client --lan`
├── .env.example                 # Sanitized env var template (no secrets)
├── .gitignore                   # Excludes node_modules, .expo, /android, /ios, .env, keystores, APK/AAB
├── README.md                    # Quick-start setup, Windows build & Git backup instructions
├── PARCELKARO_PROJECT_GUIDE.md  # This document
├── android/                     # Gitignored native project (HOLDING Windows CMake/Ninja fixes!)
│   ├── build.gradle             # Redirects subproject CMake buildStagingDirectory to C:/pkcxx/<short>
│   └── app/build.gradle         # Sets C:/pkcxx/app + wires winget Ninja 1.13.2
├── assets/
│   ├── ASSET_MANIFEST.md        # Filename-to-screen mapping
│   └── images/
│       ├── brand/               # parcelkaro-logo.png, parcelkaro-app-icon.png, parcelkaro-adaptive-icon.png, google-g-logo.png
│       ├── onboarding/          # 01-welcome-parcel.png .. 09-success-badge.png (9 separate PNGs)
│       └── otp/                 # otp-phone-lock.png
├── images/                      # Untouched raw source artwork (14.13 MB, NOT bundled into APK)
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_profiles.sql         # Starter profiles table + RLS (NOT executed)
│   │   ├── 0002_full_schema_proposal.sql     # Additive full schema proposal (NOT executed)
│   │   └── 0003_avatars_and_rpc_proposal.sql # avatar_path + private avatars bucket + accept_parcel RPC (NOT executed)
│   └── functions/.gitkeep       # Reserved for future Supabase Edge Functions
└── src/
    ├── app/                     # 31 Expo Router screen files + 3 _layout.tsx files
    ├── components/              # 36 reusable UI components + index.ts barrel export
    ├── constants/               # assets.ts, config.ts, domain.ts, onboarding.ts, routes.ts, storage.ts
    ├── contexts/                # AppContext.tsx (auth/session/mode/role), ParcelkaroDataContext.tsx (store/avatar/flows)
    ├── hooks/                   # Reserved for custom hooks
    ├── lib/supabase.ts          # Singleton PKCE Supabase client with AsyncStorage persistence
    ├── services/                # auth, avatar, demoStore, location, media, notification, payment, pricing, realtime, storage
    ├── theme/tokens.ts          # Colors, Spacing, Radius, Typography, Shadows
    ├── types/                   # app.ts (auth/session/profile), models.ts (domain entities)
    └── utils/validation.ts      # Email, phone, password, address & form validators
```

### Key Reusable Components (`src/components/`)

- **Core UI Kit:** `AppButton`, `AppInput`, `AppHeader`, `AppCard`, `AppModal`, `ConfirmationModal`, `ChipSelector`, `ToggleRow`, `StatusBadge`, `SkeletonCard`, `LoadingState`, `ErrorState`, `EmptyState`, `DevModeBanner`, `BottomNavBar`, `ResponsiveContainer`.
- **Onboarding & Splash:** `BrandedSplashScreen`, `OnboardingPagination`, `ProgressHeader`.
- **Authentication & Profile:** `GoogleAuthButton` (accurate 4-color `google-g-logo.png`), `ProfileAvatar`, `ProfilePhotoSheet`, `EditProfileModal`.
- **Wizards & Verification:** `DateOfBirthPicker` (cross-platform Year/Month/Day modal, blocks future dates, displays `09 Jul 2005`, stores `YYYY-MM-DD`, zero native deps), `DateTimeField`, `OtpInput`, `OtpVerifiedCard` (animated green tick, masked phone, Demo badge, duplicate-verify guard), `UploadCard`, `AddressForm`.
- **Domain Cards & Maps:** `ParcelCard` (`React.memo`), `TripCard` (`React.memo`), `DeliveryCard` (`React.memo`), `PriceSummaryCard`, `RouteMapCard` (SVG-free simulated route visualization), `TrackingTimeline`, `NotificationItem`.

---

## C. Navigation Architecture

All canonical routes live in `src/constants/routes.ts`. **Always import routes from `ROUTES.*`** — never hardcode `/sender/index` or `/traveller/index`, because Expo Router strips `index` in `getReactNavigationConfig.js` and throws `Unmatched Route`.

Root `_layout.tsx` uses automatic route discovery (no redundant manual `<Stack.Screen>` declarations, which previously caused extraneous-route warnings).

### Complete Route Inventory (31 screen files + 3 layouts)

| Route Path | File | Purpose |
| --- | --- | --- |
| `/` | `src/app/index.tsx` | Smart launch gatekeeper (waits for hydration, routes to Onboarding / Auth / Role / Sender / Traveller) |
| `+not-found` | `src/app/+not-found.tsx` | Friendly fallback for unknown URLs |
| `/onboarding` | `src/app/onboarding.tsx` | 9-screen Intro Wizard (swipe, Next/Back, Skip pill, animated dots, reduced motion) |
| `/auth` | `src/app/auth/index.tsx` | Sign In (Email, Google OAuth, Forgot Password, Demo Mode) |
| `/auth/signup` | `src/app/auth/signup.tsx` | Create Account (Email, Google OAuth, Demo Mode) |
| `/auth/callback` | `src/app/auth/callback.tsx` | OAuth PKCE code exchange & password-recovery deep-link handler |
| `/auth/reset-password` | `src/app/auth/reset-password.tsx` | New password form after clicking Supabase recovery email |
| `/role-selection` | `src/app/role-selection.tsx` | Choose Sender or Traveller (preserves both profiles independently) |
| `/stage-status` | `src/app/stage-status.tsx` | Informational milestone status screen |
| `/sender-setup` | `src/app/sender-setup.tsx` | 7-step Sender Account Setup Wizard (with `DateOfBirthPicker` & `OtpVerifiedCard`) |
| `/sender` | `src/app/sender/index.tsx` | Sender Dashboard (Home tab, wrapped in `ResponsiveContainer`) |
| `/sender/book` | `src/app/sender/book.tsx` | 9-step Parcel Booking Wizard |
| `/sender/parcels` | `src/app/sender/parcels.tsx` | Sender's bookings list, filters & cancellation |
| `/sender/track` | `src/app/sender/track.tsx` | Tracking timeline & simulated route map |
| `/sender/profile` | `src/app/sender/profile.tsx` | Sender profile, editable avatar, saved addresses, role switch, sign out |
| `/traveller-setup` | `src/app/traveller-setup.tsx` | 8-step Traveller Registration Wizard (with `OtpVerifiedCard`) |
| `/traveller-kyc` | `src/app/traveller-kyc.tsx` | 8-step Simulated Traveller KYC Wizard (with `DateOfBirthPicker`) |
| `/traveller` | `src/app/traveller/index.tsx` | Traveller Dashboard (redesigned, wrapped in `ResponsiveContainer`) |
| `/traveller/trips` | `src/app/traveller/trips.tsx` | Published trips management |
| `/traveller/add-trip` | `src/app/traveller/add-trip.tsx` | 8-step Trip Creation Wizard |
| `/traveller/find-parcels` | `src/app/traveller/find-parcels.tsx` | Browse & filter available parcel requests |
| `/traveller/parcel-details` | `src/app/traveller/parcel-details.tsx` | Inspect parcel, accept or decline delivery |
| `/traveller/deliveries` | `src/app/traveller/deliveries.tsx` | Active & completed deliveries |
| `/traveller/delivery-flow` | `src/app/traveller/delivery-flow.tsx` | 8-step Pickup → Transit → Delivery OTP flow |
| `/traveller/earnings` | `src/app/traveller/earnings.tsx` | Demo earnings breakdown & payout history |
| `/traveller/profile` | `src/app/traveller/profile.tsx` | Traveller profile, editable avatar, KYC badge, availability, role switch |
| `/notifications` | `src/app/notifications.tsx` | Role-scoped notifications & mark-all-read |
| `/payments` | `src/app/payments.tsx` | Simulated payment history & receipts (Demo only) |
| `/saved-addresses` | `src/app/saved-addresses.tsx` | Manage Sender default & saved addresses |
| `/support` | `src/app/support.tsx` | Help, FAQs & Demo data reset trigger |
| `/admin` | `src/app/admin.tsx` | Admin overview foundation (**strictly Demo-only**) |

### Primary Navigation Flows

- **First-time user:** `/` → `/onboarding` (9 slides) → `/auth` or `/auth/signup` → `/role-selection`
- **Sender:** `/role-selection` → `/sender-setup` (if incomplete) → `/sender` (returning completed Sender skips wizard)
- **Traveller:** `/role-selection` → `/traveller-setup` → `/traveller-kyc` (if incomplete) → `/traveller`
- **Explicit Sign Out:** Clears live or demo session and resets `onboardingCompleted = false` (without calling `AsyncStorage.clear()`), returning user to onboarding Screen 1.

---

## D. Authentication & Session Architecture

- **Supabase Client (`src/lib/supabase.ts`):**
  - Configured with `AsyncStorage`, `autoRefreshToken: true`, `persistSession: true`, `detectSessionInUrl: false`, and **`flowType: 'pkce'`**.
  - Uses `react-native-url-polyfill/auto`.
  - Gracefully returns `null` when `.env` credentials are missing or contain placeholders (`isPlaceholderValue` guard in `src/constants/config.ts`).
- **Email Sign Up / Sign In:** Real Supabase Auth via `src/services/authService.ts`. Profile auto-fetched/created without duplicates.
- **Google OAuth (PKCE Browser Flow):**
  - Triggered from `GoogleAuthButton` on both Sign In and Create Account.
  - Uses `expo-web-browser` + `supabase.auth.signInWithOAuth({ provider: 'google', ... })` with `prompt: 'select_account'`.
  - Redirects to `parcelkaro://auth/callback`, handled by `src/app/auth/callback.tsx` with double-exchange deduplication guards (`isOAuthBrowserActive`, `processedAuthCodes`).
  - **Security:** Google Web Client Secret is **never** placed in the mobile app or `.env`. It belongs exclusively inside **Supabase Dashboard → Authentication → Sign In / Providers → Google**.
  - Verified Google Authorized Redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`.
  - Required Supabase Additional Redirect URL: `parcelkaro://auth/callback`.
  - Android Client ID is **not required** by the browser-based Supabase PKCE flow.
- **Password Recovery:** Forgot Password sends Supabase recovery email → deep link callback → `/auth/reset-password`.
- **Live vs Demo Isolation:** `AppContext` guarantees a Live Supabase session immediately clears any Demo session so the two modes never mix.
- **Launch Screen:** `BrandedSplashScreen` shows the Parcelkaro logo, `"Your Parcel. Your Journey."`, `"Preparing your journey..."`, `"Getting everything ready for you."`, animated dots, and an **8-second timeout recovery** so users never get stuck.

---

## E. Sender Features

1. **Sender Setup Wizard (`src/app/sender-setup.tsx`, 7 steps):** Welcome, Personal Info (with `DateOfBirthPicker`), Phone Verification (`OtpVerifiedCard` shown only after OTP succeeds; Demo OTP code `123456` labeled simulated), Default Address, Preferences, Review & Finish. Saves completion flag per user without affecting Traveller profile.
2. **Sender Dashboard (`src/app/sender/index.tsx`):** Greeting with synced `ProfileAvatar`, active parcel summary, quick actions (Book Parcel, Track, My Parcels, Addresses), recent bookings (`ParcelCard` memoized), Demo Mode indicator when in Demo.
3. **Parcel Booking (`src/app/sender/book.tsx`, 9 steps):** Pickup address, Destination address, Recipient details, Category & description, Weight/dimensions/fragile toggle, Photos (camera/gallery preview), Timing & instructions, Price breakdown (`pricingService.ts`), Review & confirm. Includes idempotent `clientToken` guard against double taps.
4. **My Parcels (`src/app/sender/parcels.tsx`):** Filter by status, view details, cancel pending bookings.
5. **Tracking (`src/app/sender/track.tsx`):** Simulated route progress (`RouteMapCard`) + event log (`TrackingTimeline`).
6. **Profile (`src/app/sender/profile.tsx`):** Editable profile (`EditProfileModal`), editable avatar (`ProfilePhotoSheet` → private `avatars` bucket in Live or AsyncStorage URI in Demo), saved addresses, payments, notifications, support, role switch, sign out.

---

## F. Traveller Features

1. **Traveller Setup Wizard (`src/app/traveller-setup.tsx`, 8 steps):** Personal details, Phone Verification (`OtpVerifiedCard`), Travel mode & vehicle, Capacity, Service areas, Home address, Preferences, Review.
2. **Traveller Demo KYC Wizard (`src/app/traveller-kyc.tsx`, 8 steps):** Explicitly labeled **DEMO / SIMULATION**. Uses `DateOfBirthPicker` for sample DOB, simulated document preview cards (`UploadCard`), selfie preview, and never collects real Aadhaar numbers or sends documents to production.
3. **Traveller Dashboard (`src/app/traveller/index.tsx`):** Redesigned hero header with synced `ProfileAvatar`, KYC badge, availability toggle (blocked in Live until server-side KYC approval), stats summary, quick actions, active deliveries (`DeliveryCard`), recent trips (`TripCard`).
4. **Trips & Add Trip (`trips.tsx`, `add-trip.tsx`):** 8-step trip creation validating `arrival > departure`, city coordinates, distance calculation (`locationService.ts`), capacity & accepted categories.
5. **Find Parcels & Parcel Details (`find-parcels.tsx`, `parcel-details.tsx`):** Browse pending bookings, decline or accept (prevents duplicate assignment; Live acceptance blocked until server-side KYC approval & `accept_parcel` RPC).
6. **Deliveries & Delivery Flow (`deliveries.tsx`, `delivery-flow.tsx`):** 8-step state machine: `matched → pickup_pending → picked_up (Demo OTP) → in_transit → arrived → delivered (Demo OTP)`. Emits tracking events and notifications to both roles.
7. **Earnings & Profile (`earnings.tsx`, `profile.tsx`):** Demo payout totals & history, editable avatar synced with Sender profile, KYC status, role switching.

---

## G. Demo Removal & Honest Live Status (`v18`)

User-facing **Demo Mode** and automatic fictional sample seeding were **removed in `v18`**:

- Removed **"Continue in Demo Mode"** button, fake login flow, and `startDemoSession()` from `SignInScreen` / `AppContext`.
- Disabled `ENV_CONFIG.enableDemoMode` (`false`).
- Stripped automatic fictional data seeding (`Meera Nair`, `Rohan Sharma`, `Ananya Verma`, `Vikram Joshi`, `Arjun Reddy`, `Riya Kulkarni`, `PK-DEMO-*`, `TR-DEMO-*`, `DEMO-01-XX-1234`, `DEMO_TRAVELLER_MATCHES`) from `demoStore.ts`, `domain.ts`, and dashboards.
- Added selective cleanup in `loadDemoStore()` (never calls `AsyncStorage.clear()`) to drop legacy pre-`v18` seeded records while preserving real user setup progress.
- Removed user-facing Demo banners, Reset Demo buttons, and Demo Admin preview (`src/app/admin.tsx` now strictly shows Restricted Area).
- Replaced silent profile-fetch fallbacks in `authService.ts` with `fetchUserProfileWithStatus()` exposing `loadedFromDb` and honest error messages.
- **Intentionally retained internal code:**
  - `src/services/demoStore.ts` (renamed/repurposed internally as an **empty** local store for wizard setup progress & saved addresses; zero fictional seeds).
  - `src/services/paymentService.ts` & `src/app/payments.tsx` & `PriceSummaryCard.tsx` (preserved per request until Razorpay milestone).
  - `DEMO_OTP_CODE` & Sender/Traveller OTP wizard steps (`OtpInput`, `OtpVerifiedCard`) (preserved per request until real SMS OTP provider is connected; **must not** be treated as real SMS verification in production).
  - `src/services/realtimeService.ts` (internal event bus retained until Supabase Realtime channels are wired).
  - `src/components/DevModeBanner.tsx` (kept in component library for optional dev-only debug headers).

| Feature | Current Status (`v18`) |
| --- | --- |
| Email/Password Auth, Google PKCE, Password Reset | **Live** (Supabase Auth) |
| Profile Fetch / Edit & Private Avatar Upload | **Live** (requires `profiles` columns / `avatars` bucket from `0003`) |
| Sender & Traveller Setup Wizards | **Working** (local progress scoped to authenticated UID) |
| Phone OTP Verification | **Preserved UI** (real SMS OTP provider pending) |
| Traveller KYC Verification | **Pending** (real server-side KYC required before live delivery eligibility) |
| Parcels, Trips, Deliveries, Tracking, Notifications | **Empty honest state** until missing Supabase tables (`0004`) are approved & wired |
| Payments & Payouts | **Preserved UI** (Razorpay integration deferred to final milestone) |
| Admin Dashboard | **Restricted** (not exposed in mobile app) |

---

## H. Database Architecture (Actual Inspected State)

### Live Project Inspection (Read-Only, `2026-12-26`)

- `GET /auth/v1/settings` → HTTP `200` (`email: true`, `google: true`, `phone: true`, `disableSignup: false`, `mailerAutoconfirm: false`).
- **Tables that ALREADY EXIST (HTTP `401` anon / RLS-protected):** `public.profiles`, `public.trips`, `public.payments`.
- **Tables MISSING (HTTP `404` / `PGRST205`):** `public.sender_profiles`, `public.traveller_profiles`, `public.parcels`, `public.deliveries`, `public.tracking_events`, `public.notifications`, `public.saved_addresses`.
- `GET /storage/v1/bucket` → HTTP `200`, `body=[]` (no public buckets exposed; confirm private `avatars` bucket in Dashboard).
- `GET /auth/v1/authorize?provider=google&redirect_to=parcelkaro://auth/callback` → HTTP `302` to `accounts.google.com` matching configured Web Client ID.
- **No SQL migrations in `supabase/migrations/` have been executed against production.**

### Prepared SQL Migrations (Review & Approve Explicitly Before Running)

1. **`supabase/migrations/0001_initial_profiles.sql`** — Original starter `profiles` DDL (note: `public.profiles` already exists in production — inspect columns/policies first!).
2. **`supabase/migrations/0002_full_schema_proposal.sql`** — Earlier schema proposal (superseded by `0004`).
3. **`supabase/migrations/0003_avatars_and_rpc_proposal.sql`** — Adds nullable `avatar_path` to `public.profiles`, creates private `avatars` Storage bucket (5 MB, jpeg/png/webp) with folder-scoped `<auth.uid()>/` RLS, and defines atomic `public.accept_parcel(p_parcel_id uuid)` RPC.
4. **`supabase/migrations/0004_v18_live_schema_proposal.sql`** — *(v18, PROPOSAL ONLY)* Additive migration matching the actual read-only inspection (`sender_profiles`, `traveller_profiles`, `saved_addresses`, `parcels`, `deliveries`, `tracking_events`, `notifications`, indexes, and per-user RLS policies). Does **not** recreate or modify existing `public.trips` or `public.payments`.

---

## I. Services & State Management

| File | Responsibility |
| --- | --- |
| `src/contexts/AppContext.tsx` | Single source of truth for onboarding flag, `liveSession`, `liveProfile`, `demoSession`, `selectedRole`, `appMode`, `signOut`, `selectRole`, `completeOnboarding` |
| `src/contexts/ParcelkaroDataContext.tsx` | Shared store for Sender/Traveller profiles, synced avatar URI, parcels, trips, deliveries, tracking events, notifications, payments, Demo reset |
| `src/services/authService.ts` | Supabase Email/Password, Google PKCE OAuth, password recovery, profile fetch/upsert, role persistence |
| `src/services/avatarService.ts` | Live private Supabase Storage upload/signed URL/delete + Demo local AsyncStorage URI |
| `src/services/storageService.ts` | Typed AsyncStorage helpers (never calls `AsyncStorage.clear()`) |
| `src/services/demoStore.ts` | Seeded Demo store load/save/reset |
| `src/services/pricingService.ts` | Distance + weight + fragile parcel fare & traveller payout estimator |
| `src/services/locationService.ts` | Haversine distance & foreground location permission helper |
| `src/services/mediaService.ts` | Camera / gallery picker wrappers with graceful permission handling |
| `src/services/notificationService.ts` | Builds typed role-scoped notifications |
| `src/services/paymentService.ts` | Simulated payment state helper (placeholder until Razorpay milestone) |
| `src/services/realtimeService.ts` | Local event bus for instant cross-role updates in Demo Mode |

### AsyncStorage Keys (`src/constants/storage.ts`)

- `@parcelkaro/onboarding_completed_v1`
- `@parcelkaro/demo_session_v1`
- `@parcelkaro/selected_role_v1_<userId>`
- `@parcelkaro/demo_store_v1`
- `@parcelkaro/live_local_profile_v1_<userId>`
- `@parcelkaro/demo_avatar_uri_v1`

---

## J. Environment Configuration (Placeholders Only)

Copy `.env.example` to `.env` locally (never commit `.env`).

| Variable | Required | Purpose |
| --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Yes (Live) | Supabase project URL (`https://<project-ref>.supabase.co`) |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes (Live) | Supabase publishable/anon key (**never** `service_role`) |
| `EXPO_PUBLIC_GOOGLE_OAUTH_ENABLED` | Optional | `true` enables Google Sign-In button |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Optional | Public Google Web OAuth Client ID (paired with secret stored **only** in Supabase Dashboard) |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | Optional | Public Android OAuth Client ID (not needed for browser PKCE flow) |
| `EXPO_PUBLIC_EAS_PROJECT_ID` | Optional | Existing Parcelkaro EAS project ID for cloud builds/updates |
| `EXPO_PUBLIC_ENABLE_DEMO_MODE` | Yes | `true` in dev/preview; `false` in production |

`eas.json` sets `APP_ENV=development` (disables OTA auto-check in `app.config.ts`), `APP_ENV=preview`, and `APP_ENV=production` (sets `EXPO_PUBLIC_ENABLE_DEMO_MODE=false` and builds Android App Bundle `.aab`).

---

## K. Android Build Instructions & Windows Fixes

### Verified Local Toolchain

- **Node.js LTS:** `v26.15.1` (`C:\Program Files\nodejs` — use `npm.cmd` / `npx.cmd` in PowerShell if script execution policy blocks `.ps1`)
- **Java:** Android Studio JBR (OpenJDK `25.0.4.1`, `C:\Program Files\Android\Android Studio\jbr`)
- **Android SDK:** `%LOCALAPPDATA%\Android\Sdk` (Build Tools `37.0.0`, NDK `27.1.12297006`, CMake `3.22.1`)
- **Modern Ninja:** **`1.13.2`** installed via `winget` at `%LOCALAPPDATA%\Microsoft\WinGet\Packages\Ninja-build.Ninja_Microsoft.Winget.Source_8wekyb3d8bbwe\ninja.exe`
- **Emulator AVD:** `Medium_Phone_API_37.0(AVD) - 17` (`emulator-5554`)

### Critical Windows MAX_PATH Build Fixes (DO NOT OVERWRITE!)

Because the project lives under OneDrive (`C:\Users\mubas\OneDrive\Desktop\PercelKaro`), default CMake object directories exceeded Windows' 260-character `MAX_PATH` (up to 313 chars for `RNGestureHandlerDetectorShadowNode.cpp.o`), and Android SDK's bundled Ninja `1.10.2` lacked Windows long-path support.

**Two gitignored files hold the working fix — do NOT run `expo prebuild --clean`:**

1. **`android/build.gradle`** redirects every library subproject's CMake `buildStagingDirectory` to `C:/pkcxx/<short-name>` on Windows.
2. **`android/app/build.gradle`** redirects `:app`'s `buildStagingDirectory` to `C:/pkcxx/app` and passes `-DCMAKE_MAKE_PROGRAM=<winget ninja 1.13.2>` to CMake.

> If you ever regenerate `android/` on Windows, copy those two Groovy blocks back before running Gradle. The sanitized `Parcelkaro-Source-Review.zip` includes `android/build.gradle` and `android/app/build.gradle` so reviewers can inspect them.

### Everyday Commands

```powershell
# 1. Start Metro with Fast Refresh (use for 95% of UI/JS/TS/asset edits — NO rebuild needed)
npx.cmd expo start --dev-client --lan
# (or double-click start-dev.bat)

# Tunnel fallback if LAN/firewall blocks port 8081:
npx.cmd expo start --dev-client --tunnel

# 2. Local Android native build (ONLY needed after adding native packages, changing app.config.ts plugins/splash/permissions):
npx.cmd expo run:android

# 3. Validation checks:
npx.cmd tsc --noEmit
npx.cmd eslint src app.config.ts
npx.cmd expo-doctor
```

### APK & Storage Size Audit (Actual Measured Sizes)

| Item | Measured Size | Notes |
| --- | --- | --- |
| **`android/app/build/outputs/apk/debug/app-debug.apk`** | **`93.33 MB`** | Single-ABI debug dev APK (NOT 1 GB) |
| `lib/` inside debug APK | `63.31 MB` | 28 `.so` files with unstripped debug symbols (`libreactnative.so` 22.15 MB, `libreanimated.so` 8.56 MB, `libbarhopper_v3.so` 5.64 MB from `expo-camera` ML Kit, `libworklets.so` 5.15 MB, `libhermesvm.so` 4.15 MB, `libreact_codegen_rnscreens.so` 3.71 MB, `libappmodules.so` 2.93 MB) |
| Debug DEX (`classes.dex`–`classes10.dex`) | `~59.7 MB` uncompressed | Debug metadata + unminified JS/Java |
| `res/` + `resources.arsc` + `assets/` inside APK | `7.62 MB` | `res/` 5.27 MB, `resources.arsc` 1.49 MB, `assets/` 0.86 MB |
| `android/` directory (entire build folder) | **`1,192.28 MB`** | Gradle intermediates & build cache (`android/app/build`: 1,181.90 MB) — NOT shipped to users |
| `C:\pkcxx` (CMake/Ninja staging cache) | **`709.79 MB`** | External Windows native build cache — NOT shipped to users |
| `node_modules/` | **`4,104.56 MB`** | Dev dependencies — NOT shipped to users |
| `assets/` | **`6.16 MB`** | All 14 PNGs (`parcelkaro-app-icon.png` 1,080.7 KB, adaptive icon 638.2 KB, 9 onboarding PNGs 299–581 KB, `otp-phone-lock.png` 452.4 KB, `parcelkaro-logo.png` 311.1 KB, `google-g-logo.png` 4.3 KB) |
| `images/` (raw originals, not bundled) | **`14.13 MB`** | Original source artwork kept outside bundle |
| `src/` | **`0.47 MB`** | Application TypeScript/TSX source |

*Release APK / Play Store `.aab` note:* A signed release APK/AAB was **not** generated in this pass because production signing keystore and `EXPO_PUBLIC_EAS_PROJECT_ID` are not yet configured. Google Play App Bundles strip debug symbols and deliver per-ABI splits; enabling `android.enableMinifyInReleaseBuilds=true` and `android.enableShrinkResourcesInReleaseBuilds=true` during production builds further shrinks download size significantly.

---

## L. Testing, Known Issues & Bugs Fixed

### Automated Checks Run (`v17`)
- `tsc --noEmit` — passed (`0` errors)
- `eslint src app.config.ts` — passed (`0` errors)
- `expo-doctor` — **20/20 checks passed**
- Android Hermes bundle export (`expo export --platform android`) — passed (`1830` modules, `5.1 MB` `.hbc`, `39` assets)
- Static audit: `0` `/sender/index` or `/traveller/index` hardcoded routes, `0` undefined `Colors.*` references, `0` secrets in source/config, `0` web-only `useAnimatedStyle` dependency arrays

### Notable Bugs Discovered & Fixed (`v1`–`v17`)
- `v6`: Fixed `[Reanimated] Invalid color value: "rgba(NaN, NaN, NaN, NaN)"` in `OnboardingPagination.tsx` (moved `withTiming` out of `interpolateColor` into `useSharedValue`).
- `v11`: Fixed `Unmatched Route (parcelkaro:///)` using canonical `ROUTES` (`'/sender'`, `'/traveller'`); removed redundant root `<Stack.Screen>` tags eliminating extraneous-route warnings; fixed Reanimated web-only deps warning in `ProgressHeader.tsx`; added `+not-found.tsx`.
- `v14`: Replaced inaccurate red Ionicon with accurate 4-color `google-g-logo.png`; added `BrandedSplashScreen`.
- `v15`: Enabled `flowType: 'pkce'`, OAuth callback deduplication, `prompt: 'select_account'`.
- `v16`: Configured SDK 58 `expo-splash-screen` plugin and dev-only `updates.enabled: false` (`APP_ENV=development`).
- Local Android build: Fixed Windows `MAX_PATH` Ninja/CMake crash via `C:/pkcxx` + Ninja `1.13.2`.
- `v17`: Tightened Intro Wizard spacing across all 9 slides; replaced raw `YYYY-MM-DD` DOB text input with `DateOfBirthPicker`; added reusable animated `OtpVerifiedCard` for Sender & Traveller OTP flows; added `ResponsiveContainer` for tablets (`maxWidth: 640` at width ≥ 680 px); memoized `ParcelCard`, `TripCard`, `DeliveryCard`; polished Skip pill.

### Known Limitations & Manual Actions Remaining
1. **Rotate Google Web Client Secret:** If previously pasted outside Supabase, regenerate it in Google Cloud Console and store it **only** in Supabase Dashboard → Authentication → Providers → Google.
2. **Verify Supabase Redirect URL:** Ensure `parcelkaro://auth/callback` is saved under Authentication → URL Configuration → Redirect URLs.
3. **Approve & Apply SQL Migrations:** Review `0001`, `0002`, and `0003` before running against production Supabase.
4. **Live Data Wiring:** Wire `ParcelkaroDataContext` to Supabase tables/Storage/Realtime after migrations are approved and RLS policies finalized.
5. **SMS OTP Provider & Real KYC Provider:** Live phone OTP and real identity verification require external providers (Demo Mode simulations are clearly labeled).
6. **Production Signing & EAS Linking:** Fill `EXPO_PUBLIC_EAS_PROJECT_ID` to build signed release `.aab` via EAS.
7. **Image Size Opportunity:** Onboarding & icon PNGs total `6.16 MB` (source folder) — optional WebP/PNG compression later can trim ~1–2 MB from asset downloads without visible loss.
8. **Manual Emulator Re-check:** Verify the `v17` Intro Wizard spacing, `DateOfBirthPicker` modal, `OtpVerifiedCard` flow, and tablet layout on the emulator.

---

### Shared Test OTP Service (`src/services/otpService.ts`) — `v21`
- Used identically by **both** `sender-setup.tsx` and `traveller-setup.tsx` (Step 3).
- Reads `Constants.expoConfig?.extra?.appEnv` (set in `app.config.ts`), `EXPO_PUBLIC_APP_ENV`, and `APP_ENV`; **fails closed to `'production'`** in non-`__DEV__` builds when unset.
- **Development / Preview:** Accepts test code `123456` with explicit label **`TEST MODE — No SMS sent`**. Never claims an SMS was sent, never claims real phone ownership, and **never** grants Traveller KYC approval.
- **Production (`!__DEV__ && appEnv === 'production'`):** Test OTP is **completely disabled** and rejects `123456`.
- **OpenWA decision:** Unofficial WhatsApp automation (OpenWA) is **intentionally rejected** due to ban/account restriction risk and lack of official auth SLA. Future live OTP integration should use **MSG91** or the **official WhatsApp Business Cloud API**.

### Demo Map & Searchable City Picker (`src/components/DemoLocationPicker.tsx`) — `v21`
- 24 searchable Indian cities (`CITY_PRESETS` in `src/constants/domain.ts`) with PIN prefix and approximate coordinates.
- Displays a clearly labelled **`DEMO MAP`** preview via `RouteMapCard` — no fake live GPS, no fake traffic, no unnecessary location permission prompts.
- Unblocks Sender Setup, Traveller Setup, Parcel Booking, and Add Trip wizards while Google Maps SDK credentials remain deferred.

### Micro-Interactions (`v21`)
- Smooth restrained Intro Wizard text animation (removed `.springify()` bounce; replaced with 240ms cubic fade + 6–8px rise respecting `reducedMotion`).
- `AppInput`: subtle focus feedback, optional `valid` checkmark, and `FadeIn` error text.
- `EmptyState`: subtle fade + 6px rise respecting `reducedMotion`.
- `OtpVerifiedCard`: lightweight 6-dot Reanimated radial completion burst (disabled under `reducedMotion`).

## M. Future Roadmap (Post-Handoff)

1. **Supabase Schema & RLS Rollout** — Review existing DB, add granular per-user RLS to `0002`, apply `0001`–`0003`.
2. **Live CRUD & Realtime** — Connect Live Mode parcel bookings, trips, tracking events, notifications, and atomic `accept_parcel` RPC.
3. **Live Phone OTP & Real KYC Provider** — Integrate SMS OTP (Supabase Phone Auth / Twilio / MSG91) and compliant KYC verification.
4. **Maps & Background Location** — Add interactive native maps (`react-native-maps` / MapLibre) and foreground/background live GPS tracking for active deliveries.
5. **Push Notifications** — Expo Notifications / FCM for parcel match, pickup, transit, and delivery events.
6. **Real Payment Gateway (Final Milestone — Deferred)** — Integrate Razorpay server-side order creation (Supabase Edge Function), signature verification, escrow/payout ledger, and webhook handling.
7. **Production Release Hardening** — Signed keystore, ProGuard/R8 (`enableMinifyInReleaseBuilds`, `enableShrinkResourcesInReleaseBuilds`), `EXPO_PUBLIC_ENABLE_DEMO_MODE=false`, Play Store `.aab` via EAS Build, privacy policy & data deletion flow.
