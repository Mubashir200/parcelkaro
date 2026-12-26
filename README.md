# Parcelkaro

Android peer-to-peer parcel delivery app built with **React Native**, **Expo SDK 58**, **TypeScript (strict)**, **Expo Router**, **Supabase (PKCE)**, **Reanimated**, and **Expo Development Client**.

- **Android Package:** `com.parcelkaro.app`
- **URL Scheme / Auth Callback:** `parcelkaro://auth/callback`
- **Brand Colors:** Purple `#6135D5`, Deep Purple `#4720B6`, Orange Accent `#FF8A00`, Background `#F7F6FC`
- **Complete Architecture Guide:** See [PARCELKARO_PROJECT_GUIDE.md](PARCELKARO_PROJECT_GUIDE.md) for full folder structure, 31-route map, database schema proposals, Demo vs Live matrix, Windows build fixes, APK size audit, and roadmap.

---

## Project Status

| Area | Status |
| --- | --- |
| Foundation, Git Backup (`v1`–`v17`), Dev Client & Assets | Complete |
| 9-Screen Intro Wizard & Branded Native/JS Launch Splash | Complete |
| Supabase Auth (Email, Google PKCE, Password Reset, Isolated Demo Mode) | Complete |
| Sender Setup Wizard (7 steps) + Dashboard + 9-Step Booking + Track + Profile | Complete |
| Traveller Setup (8 steps) + Demo KYC (8 steps) + Dashboard + Trips + Delivery OTP Flow | Complete |
| Editable Synced Profile Avatar (Private Storage in Live / Local in Demo) | Complete |
| Notifications, Saved Addresses, Support, Demo Payments & Admin Foundation | Complete |
| UI Polish (`DateOfBirthPicker`, `OtpVerifiedCard`, Tablet Responsiveness, Memoized Cards) | Complete |
| Local Windows Android Dev Build (`BUILD SUCCESSFUL` on `emulator-5554`) | Complete |
| Real Payment Gateway (Razorpay) | Deferred (final milestone) |

> **Demo vs Live Mode:** Demo Mode uses local AsyncStorage (`@parcelkaro/demo_store_v1`) and explicitly labels simulated OTP, KYC, tracking, and payments. Demo data is never written to Supabase.

---

## Quick Start

### 1. Install Dependencies

Prerequisites: **Node.js LTS** (`v26.15.1` on dev machine), **Git**.

```bash
npm install
```

> **Windows PowerShell:** If `.ps1` execution is disabled, run `npm.cmd` and `npx.cmd` instead.

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (`.env` is gitignored — **never** commit it):

```bash
copy .env.example .env
```

Fill in your public Supabase values (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). **Never** put `service_role` keys or Google Client Secrets in `.env` or mobile code.

In **Supabase Dashboard → Authentication → URL Configuration**, add:
```text
parcelkaro://auth/callback
```

SQL migrations in `supabase/migrations/` (`0001`, `0002`, `0003`) are **proposals ready for review** — they have **not** been executed against production automatically.

### 3. Start Development Server (Fast Refresh)

```bash
npx.cmd expo start --dev-client --lan
```

Or double-click **`start-dev.bat`**. Ordinary UI, TypeScript, style, navigation, and local image edits update immediately via Fast Refresh without rebuilding the APK.

If LAN fails, use tunnel mode:
```bash
npx.cmd expo start --dev-client --tunnel
```

---

## Local Android Build (Windows — Preserving CMake/Ninja Fixes)

Tested toolchain:
- **Java:** Android Studio JBR (OpenJDK `25.0.4.1`)
- **Android SDK:** `%LOCALAPPDATA%\Android\Sdk` (Build Tools `37.0.0`, NDK `27.1.12297006`, CMake `3.22.1`)
- **Ninja:** `1.13.2` installed via `winget` (resolves Windows 260-char `MAX_PATH` failures)

> **IMPORTANT:** Do **not** run `expo prebuild --clean`. The local `android/build.gradle` and `android/app/build.gradle` files contain Windows-specific CMake staging (`C:/pkcxx/...`) and Ninja `1.13.2` wiring required for OneDrive/Windows builds. See Section K of [PARCELKARO_PROJECT_GUIDE.md](PARCELKARO_PROJECT_GUIDE.md).

Build and launch on a connected Android emulator or device:

```powershell
npx.cmd expo run:android
```

Measured sizes (dev build):
- **Debug APK (`app-debug.apk`):** `93.33 MB` (unstripped single-ABI debug libraries + debug DEX)
- **`android/` build folder:** `1,192.28 MB` (build intermediates/cache — not shipped)
- **`C:\pkcxx` CMake cache:** `709.79 MB` (external cache — not shipped)
- **`node_modules/`:** `4,104.56 MB` (dev dependencies — not shipped)
- **`assets/`:** `6.16 MB`

For Google Play distribution, use a signed **Android App Bundle (`.aab`)** via `eas.json` (`production` profile).

---

## Git Backup & Restore

Remote: `https://github.com/Mubashir200/parcelkaro.git`

Every commit follows the mandatory versioned tag convention:
```text
v<N> (YYYY-MM-DD): <short summary>
```

Restore on a new machine:
```bash
git clone https://github.com/Mubashir200/parcelkaro.git
cd parcelkaro
npm install
copy .env.example .env   # enter saved credentials locally
npx.cmd expo start --dev-client --lan
```

---

## Validation Commands

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # Expo ESLint check
npm run doctor      # Expo SDK compatibility check (20/20 passed)
```

For full asset mapping see [assets/ASSET_MANIFEST.md](assets/ASSET_MANIFEST.md).
