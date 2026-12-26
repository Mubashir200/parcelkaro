# Parcelkaro

Android peer-to-peer parcel delivery app rebuilt from scratch with **React Native**, **Expo SDK 58**, **TypeScript (strict)**, **Expo Router**, **Supabase**, and **Expo Development Client**.

- **Android Package:** `com.parcelkaro.app`
- **URL Scheme / Auth Callback:** `parcelkaro://auth/callback`
- **Primary Brand Colors:** Purple `#6135D5`, Deep Purple `#4720B6`, Orange Accent `#FF8A00`, Background `#F7F6FC`

---

## Project Status

| Stage | Scope | Status |
| --- | --- | --- |
| Stage 0 | Project foundation, Git backup, Expo Dev Client, asset plan | Complete |
| Stage 1 | Brand assets & 9-screen Intro Wizard | Complete |
| Stage 2 | Sign In, Create Account, Supabase Auth, Callback & Role Selection | Complete |
| Stage 3 | Sender Account Setup Wizard | Planned |
| Stage 4 | Traveller Account Setup, OTP & KYC Wizard | Planned |
| Stage 5 | Sender Dashboard & Parcel Booking | Planned |
| Stage 6 | Traveller Dashboard & Delivery Workflow | Planned |
| Stage 7 | Maps, GPS & Supabase Realtime | Planned |
| Stage 8 | Payments, Admin, Security Audit & Production | Planned |

---

## Project Structure

```text
src/
  app/            # Expo Router screens (_layout, index, onboarding, auth/, role-selection, stage-status)
  components/     # Reusable UI components (AppButton, AppInput, AppCard, AppHeader, AppModal, etc.)
  constants/      # Assets manifest, onboarding slides, config & storage keys
  contexts/       # AppContext (onboarding, live Supabase session, isolated demo session, role)
  hooks/          # Shared React hooks (upcoming stages)
  lib/            # Supabase client initialization
  services/       # authService & storageService (kept separate from UI)
  theme/          # Design tokens (colors, spacing, radius, typography, shadows)
  types/          # Strict TypeScript definitions
  utils/          # Validation and auth error formatting
assets/
  images/
    brand/        # parcelkaro-logo.png, parcelkaro-app-icon.png, parcelkaro-adaptive-icon.png
    onboarding/   # 01-welcome-parcel.png through 09-success-badge.png
    otp/          # otp-phone-lock.png
supabase/
  migrations/     # 0001_initial_profiles.sql (starter schema + RLS, apply when project linked)
  functions/      # Edge Functions (upcoming stages)
images/           # Original untouched source artwork provided by owner
```

See [assets/ASSET_MANIFEST.md](assets/ASSET_MANIFEST.md) for full asset mapping.

---

## 1. Install Dependencies

Prerequisites:
- **Node.js LTS** (installed on this machine: `v26.15.1`)
- **Git** (`git --version`)

```bash
npm install
```

> **Windows PowerShell note:** If PowerShell blocks `npm` or `npx` because script execution is disabled, run `npm.cmd` / `npx.cmd` instead (or use Command Prompt / `start-dev.bat`).

---

## 2. Configure Environment Variables

Copy `.env.example` to `.env` (`.env` is gitignored and must **never** be committed):

```bash
copy .env.example .env
```

Fill in:

- `EXPO_PUBLIC_SUPABASE_URL` — your Supabase project URL (`https://<project-ref>.supabase.co`)
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — your Supabase **publishable / anon** key (**never** put `service_role` or secret keys in the mobile app)
- `EXPO_PUBLIC_GOOGLE_OAUTH_ENABLED` — keep `false` until Google OAuth provider & redirect URI (`parcelkaro://auth/callback`) are configured in Supabase
- `EXPO_PUBLIC_ENABLE_DEMO_MODE` — `true` for development/testing; set to `false` in production builds

Apply the starter SQL migration in `supabase/migrations/0001_initial_profiles.sql` via your Supabase SQL Editor or `supabase db push` once your project is linked.

In Supabase Auth → URL Configuration, add redirect URL:
```text
parcelkaro://auth/callback
```

---

## 3. Run the App (Development Mode + Fast Refresh)

Start the Metro bundler for your installed Development Build:

```bash
npx expo start --dev-client --lan
```

Or double-click **`start-dev.bat`** on Windows.

- Ordinary edits to **TypeScript, JavaScript, components, styles, layouts, and local imported images** update immediately via **Fast Refresh** — **no APK rebuild required**.

### Tunnel Fallback (if LAN fails)

If hotel/college/office Wi-Fi isolates devices or Windows Firewall blocks port `8081`:

```bash
npx expo start --dev-client --tunnel
```

---

## 4. Connect an Android Phone (OnePlus 13s)

1. Connect your Windows laptop and **OnePlus 13s** to the **same Wi-Fi network**.
2. Install the **Parcelkaro Development Build APK** once (see section 5 below).
3. Run `start-dev.bat` (or `npx expo start --dev-client --lan`).
4. Open the **Parcelkaro** app on your phone and scan the terminal QR code (or tap the server URL listed inside the Dev Client launcher).
5. If you close the app later: simply open the installed Parcelkaro app again and reconnect to the running Metro server URL — no reinstall needed.

### Troubleshooting Wi-Fi, Firewall & Metro
- **Windows Defender Firewall prompt:** Allow Node.js on **Private networks**.
- **Network profile:** Set your Wi-Fi to **Private** (not Public) in Windows Settings.
- **Connection timeout on phone:** Try `npx expo start --dev-client --tunnel`.
- **Stale bundle or asset cache:** Run `npx expo start --dev-client --lan --clear`.
- **Check project health:** Run `npm run doctor`.

---

## 5. Create ONE Development Build APK (EAS)

This project already includes `expo-dev-client` and `eas.json` (`development` profile builds an installable internal APK).

To link your existing Expo account / Parcelkaro project (do **not** create a duplicate if one already exists):

```bash
npx eas-cli login
npx eas-cli project:init   # Only if linking to a new/existing EAS project ID
```

Set `EXPO_PUBLIC_EAS_PROJECT_ID` in your environment (or add `extra.eas.projectId` in `app.config.ts`) to match your existing Parcelkaro EAS project ID.

Build the single initial Development APK:

```bash
npx eas-cli build --profile development --platform android
```

Download and install the generated APK on your OnePlus 13s.

### When DO you need a new Development Build APK?
- Adding or removing native modules
- Upgrading native libraries or Expo SDK
- Changing Android permissions in `app.config.ts`
- Changing Expo config plugins, app icon, package ID, or URL scheme

### When do you NOT need a new APK?
- Editing screens, components, styles, navigation, TypeScript logic, Supabase queries, or local imported images. Just save and Fast Refresh updates your phone!

---

## 6. Git Backup & Restore Procedure

**Never rely only on local disk or OneDrive as your sole source-code backup.**

### Versioned Commit Convention (Mandatory)

Every Git backup commit follows this format, tagged sequentially, and pushed to `origin main`:

```text
v<number> (YYYY-MM-DD): <short summary>
```

Current history:
- `v1` (`2026-12-26`) — Stage 0: Expo SDK 58 project, dev client, Git & docs
- `v2` (`2026-12-26`) — Stage 1: Brand assets, UI kit & 9-screen intro wizard
- `v3` (`2026-12-26`) — Stage 2: Supabase auth, deep-link callback, demo isolation & role selection
- `v4` (`2026-12-26`) — Env placeholder guard & EAS project ID slot
- `v5` (`2026-12-26`) — Connected GitHub remote & versioned backup convention

### Push to the private GitHub repository
Remote: `https://github.com/Mubashir200/parcelkaro.git`

```bash
git push origin main --tags
```

Commit after every completed change using:
```bash
git add -A
git commit -m "v6 (YYYY-MM-DD): <summary>"
git tag -a v6 -m "v6 (YYYY-MM-DD): <summary>"
git push origin main --tags
```

### Restore on a fresh PC / new SSD
1. Install Node.js LTS and Git.
2. Clone your private repository:
   ```bash
   git clone https://github.com/<your-username>/parcelkaro.git
   cd parcelkaro
   ```
3. Install exact dependencies:
   ```bash
   npm install
   ```
4. Recreate `.env` from `.env.example` using your saved Supabase credentials.
5. Start development:
   ```bash
   npx expo start --dev-client --lan
   ```

---

## Validation Scripts

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # Expo ESLint check
npm run doctor      # Expo SDK compatibility check
```
