# Parcelkaro

Android peer-to-peer parcel delivery app built with **React Native**, **Expo SDK 58**, **TypeScript (strict)**, **Expo Router**, **Supabase (PKCE)**, **Reanimated**, and **Expo Development Client**.

- **Android Package:** `com.parcelkaro.app`
- **URL Scheme / Auth Callback:** `parcelkaro://auth/callback`
- **Brand Colors:** Purple `#6135D5`, Deep Purple `#4720B6`, Orange Accent `#FF8A00`, Background `#F7F6FC`
- **Complete Technical Guide:** [PARCELKARO_PROJECT_GUIDE.md](PARCELKARO_PROJECT_GUIDE.md)
- **Pre–Play Store Checklist:** [PARCELKARO_RELEASE_CHECKLIST.md](PARCELKARO_RELEASE_CHECKLIST.md)

---

## Project Status (`v21` — Prompt V20 Wizard Fixes & Micro-Interactions)

| Area | Status |
| --- | --- |
| Foundation, Git Backup (`v1`–`v21`), EAS Linked (`eb2475e7-6033-4823-be96-c17b1df80677`) | Complete |
| Native Splash → Branded JS Launch Lifecycle (`onLayout` handoff) | Complete |
| Intro Wizard (9 slides, restrained non-bouncy text fade/rise, reduced-motion aware) | Updated (`v21`) |
| Supabase Auth (Email, Google PKCE, Password Reset, Honest Error States) | Live |
| Global Demo Mode & Fictional Seed Data | Removed (`v18`) |
| Shared Test OTP Service (`123456` in dev/preview ONLY; **disabled in production**) | Updated (`v21`) |
| Searchable 24-City `DEMO MAP` Picker (Google Maps deferred) | Added (`v21`) |
| Micro-Interactions (input valid/error fade, empty-state fade, OTP radial burst) | Added (`v21`) |
| Sender & Traveller Dashboards, Profile Photo Editing & Tablet Responsiveness | Complete (empty states until live DB tables deployed) |
| Payments Screen & Service | Preserved (Razorpay deferred to final milestone) |
| Live Supabase Tables (`profiles`, `trips`, `payments` exist; 7 missing) | Migration proposal ready (`0004`) — NOT executed |
| OpenWA (unofficial WhatsApp automation) | **Not integrated** (use MSG91 or official WhatsApp Business Cloud API later) |
| Local Windows Android Dev Build (`C:/pkcxx` + Ninja `1.13.2`) | Preserved & Working |
| Signed Production `.aab` / Play Store Release | Pending signing keystore & live providers |

---

## Quick Start

### 1. Install Dependencies

Prerequisites: **Node.js LTS** (`v26.15.1` on dev machine), **Git**.

```bash
npm install
```

> **Windows PowerShell:** Use `npm.cmd` and `npx.cmd` if script execution policy blocks `.ps1` shims.

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (`.env` is gitignored — **never** commit it):

```bash
copy .env.example .env
```

Fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. **Never** place `service_role` keys or Google Client Secrets in `.env` or mobile code.

In **Supabase Dashboard → Authentication → URL Configuration**, add:
```text
parcelkaro://auth/callback
```

### 3. Run Development Server (Fast Refresh)

```bash
npx.cmd expo start --dev-client --lan
```

Or double-click **`start-dev.bat`**. Ordinary JS/TS/UI/style edits update via Fast Refresh without rebuilding the APK. (Note: cold launch shows the native `#F7F6FC` splash, then the JS `BrandedSplashScreen` once the bundle finishes downloading.)

Tunnel fallback:
```bash
npx.cmd expo start --dev-client --tunnel
```

---

## Local Android Build (Windows — Preserve CMake/Ninja Fixes!)

- **Java:** Android Studio JBR (OpenJDK `25.0.4.1`)
- **Android SDK:** `%LOCALAPPDATA%\Android\Sdk` (Build Tools `37.0.0`, NDK `27.1.12297006`, CMake `3.22.1`)
- **Ninja:** `1.13.2` via `winget` (resolves Windows 260-char `MAX_PATH` errors)

> **CRITICAL:** Do **not** run `expo prebuild --clean`. `android/build.gradle` and `android/app/build.gradle` contain Windows-specific `C:/pkcxx` staging and Ninja `1.13.2` configuration. `android/gradle.properties` enables R8 minification, release resource shrinking, and disables unused GIF native support.

```powershell
npx.cmd expo run:android
```

Measured sizes (dev build):
- **Debug APK (`app-debug.apk`):** `93.33 MB` (unstripped single-ABI debug libs + debug DEX)
- **`android/` build folder:** `1,192.28 MB` (build cache — never shipped)
- **`C:\pkcxx` CMake cache:** `709.79 MB` (external cache — never shipped)
- **`node_modules/`:** `4,104.56 MB` (dev deps — never shipped)
- **`assets/`:** `6.16 MB`

---

## Git Backup & Restore

Remote: `https://github.com/Mubashir200/parcelkaro.git` (`v<N> (YYYY-MM-DD): <summary>` tags)

```bash
git clone https://github.com/Mubashir200/parcelkaro.git
cd parcelkaro
npm install
copy .env.example .env   # enter saved credentials locally
npx.cmd expo start --dev-client --lan
```

## Validation Commands

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # Expo ESLint check
npm run doctor      # Expo SDK compatibility check
```
