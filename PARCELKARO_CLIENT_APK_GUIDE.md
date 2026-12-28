# PARCELKARO — Standalone Client APK & Supabase Persistence Guide (`v19`)

Use this guide to build a **standalone Android APK** (no Metro, no Expo Go, no Dev Client launcher, no PC required) that you can share via WhatsApp or Google Drive, and to track the exact status of real Supabase persistence across all 10 app features.

---

## 1. Standalone Preview Profile (`eas.json`)

The `preview` profile is configured for client testing without overwriting `development` or `production`:

```json
"preview": {
  "developmentClient": false,
  "distribution": "internal",
  "android": {
    "buildType": "apk"
  },
  "env": {
    "APP_ENV": "preview",
    "EXPO_PUBLIC_ENABLE_DEMO_MODE": "false"
  }
}
```

- **Package Name:** `com.parcelkaro.app`
- **Version / versionCode:** `1.0.0` / `1`
- **URL Scheme / Auth Callback:** `parcelkaro://auth/callback`
- **OTA Updates in Preview:** Disabled (`updates.enabled: false`) in `app.config.ts` so the APK boots straight into the embedded JS bundle with no remote update stall.
- **Dev Environment Preserved:** `expo-dev-client` stays installed for local Fast Refresh (`development` profile and `start-dev.bat` untouched).
- **Windows Build Fixes Preserved:** `android/build.gradle` (`C:/pkcxx/<short>`) and `android/app/build.gradle` (`C:/pkcxx/app` + Ninja `1.13.2`) untouched.

---

## 2. Why the Cloud APK Was NOT Auto-Built in V19

Live checks confirmed two manual blockers that require your Expo account:
1. **EAS CLI is logged out** (`npx.cmd eas-cli@latest whoami` → `Not logged in`).
2. **`EXPO_PUBLIC_EAS_PROJECT_ID` is empty** in your local `.env`, so no EAS project is linked yet.

Per your instructions, **no duplicate EAS project was created** and **no cloud build was started** before login and project linkage.

---

## 3. Exact Steps to Build & Download the Client APK (EAS Cloud)

Run these commands in PowerShell from `C:\Users\mubas\OneDrive\Desktop\PercelKaro`:

### Step 1 — Log in to your existing Expo / EAS account
```powershell
npx.cmd eas-cli@latest login
```

### Step 2 — Link your existing Parcelkaro EAS project (do NOT create a duplicate!)
Find your existing Parcelkaro Project ID at `https://expo.dev` → your account → Projects → Parcelkaro, then add it locally to `.env`:
```env
EXPO_PUBLIC_EAS_PROJECT_ID=<your-existing-project-id>
```
*(Or if no project exists yet in your Expo account, run `npx.cmd eas-cli@latest init` once.)*

### Step 3 — Register public environment variables in EAS Cloud
> **Critical:** `.env` is gitignored, so EAS Cloud builds **cannot** see your local `.env` file automatically. Without these variables set in EAS, the standalone APK will not connect to Supabase or Google Login!

Run once (or set them in **expo.dev → Project → Environment Variables**, Environment: `preview`):
```powershell
npx.cmd eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value "<your-url>" --visibility plaintext
npx.cmd eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value "<your-publishable-key>" --visibility plaintext
npx.cmd eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_GOOGLE_OAUTH_ENABLED --value "true" --visibility plaintext
npx.cmd eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID --value "<your-web-client-id>" --visibility plaintext
npx.cmd eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID --value "<your-android-client-id>" --visibility plaintext
npx.cmd eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_ENABLE_DEMO_MODE --value "false" --visibility plaintext
```
**NEVER** add a Supabase `service_role` key or Google Web Client Secret (`GOCSPX-...`) to EAS or the mobile app.

### Step 4 — Build the Standalone Client APK
```powershell
npx.cmd eas-cli@latest build --profile preview --platform android
```
- Uses **EAS-managed Android signing credentials** (keystore generated & stored securely by Expo servers — never committed to Git).
- Runs completely in the cloud; does not require your local emulator or PC.
- When finished, EAS prints a direct **download link** and QR code for the `.apk` file.

---

## 4. Client Installation Instructions (WhatsApp / Google Drive)

1. Download the generated `.apk` from the EAS build link and send it via WhatsApp, Google Drive, or email.
2. On the client's Android phone:
   - Tap the downloaded `.apk`.
   - If prompted, tap **Settings → Allow from this source** (for WhatsApp / Drive / Chrome).
   - Tap **Install**.
3. Open **Parcelkaro**:
   - No Metro server, no Expo Go, no computer, and no developer URL is required.
   - Connects directly to Supabase over the internet.

---

## 5. Honest 10-Point Supabase Live Data Persistence Audit

Audited directly against `src/` imports and live read-only REST probes (`2026-12-26`). **Nothing below is claimed "Live" unless the actual Supabase query exists in code and the table exists on the project.**

| # | Feature | Code Wired to Supabase? | Live DB Table Exists? | Status |
| --- | --- | --- | --- | --- |
| 1 | **User Profiles & Profile Photos** | **YES** — `profiles` SELECT (`phone`, `avatar_path` + `42703` fallback added in `v19`), UPDATE (`full_name`, `phone`, `avatar_path`, `role`); `storage.avatars` upload / signed URL / remove | `public.profiles`: **YES** (HTTP 401 RLS-protected). `avatars` bucket: **unconfirmed** (`[]` anon) | **Profiles Live** *(verify `phone`/`avatar_path` columns & `avatars` bucket from `0003`)* |
| 2 | **Sender Profile & Onboarding** | **NO** — wizard progress stored locally in AsyncStorage scoped to auth UID | `public.sender_profiles`: **MISSING** (HTTP 404 `PGRST205`) | **Pending** (migration `0004` + CRUD wiring) |
| 3 | **Traveller Profile & Preferences** | **NO** — wizard progress stored locally in AsyncStorage scoped to auth UID | `public.traveller_profiles`: **MISSING** (HTTP 404 `PGRST205`) | **Pending** (migration `0004` + CRUD wiring) |
| 4 | **Saved Addresses** | **NO** — saved locally in AsyncStorage scoped to auth UID | `public.saved_addresses`: **MISSING** (HTTP 404 `PGRST205`) | **Pending** (migration `0004` + CRUD wiring) |
| 5 | **Parcel Bookings & Parcel Photos** | **NO** — read-only probe only; booking blocked in Live until table exists | `public.parcels`: **MISSING** (HTTP 404 `PGRST205`); no parcel-photos bucket | **Pending** (migration `0004` + storage bucket + CRUD wiring) |
| 6 | **Traveller Trips & Capacity** | **NO** — publish blocked in Live until schema verified | `public.trips`: **EXISTS** (HTTP 401 RLS-protected — **columns not inspected yet**) | **Pending** (inspect existing `trips` columns/RLS, then wire CRUD) |
| 7 | **Parcel Acceptance & Delivery Assignment** | **NO** — blocked in Live until KYC approval & atomic RPC | `public.deliveries`: **MISSING** (HTTP 404 `PGRST205`); `accept_parcel` RPC not applied | **Pending** (migrations `0003` + `0004` + RPC wiring) |
| 8 | **Tracking Events & Delivery Status** | **NO** | `public.tracking_events`: **MISSING** (HTTP 404 `PGRST205`) | **Pending** (migration `0004` + Realtime wiring) |
| 9 | **Notifications** | **NO** — read-only probe only | `public.notifications`: **MISSING** (HTTP 404 `PGRST205`) | **Pending** (migration `0004` + CRUD/Realtime wiring) |
| 10 | **Payment Records** | **NO** — preserved UI/service; Razorpay deferred | `public.payments`: **EXISTS** (HTTP 401 RLS-protected — **columns not inspected yet**) | **Deferred** (final milestone: Razorpay + Edge Function) |

### Also Pending (External Providers)
- **Live SMS OTP Provider:** Both Sender and Traveller wizards currently share `src/services/otpService.ts` using test OTP `123456` in **development & preview builds only** (`TEST MODE — No SMS sent`). In **production builds**, test OTP is completely disabled. OpenWA is **not** used. Future official options: **MSG91** or **official WhatsApp Business Cloud API**.
- **Google Maps SDK / Places Autocomplete:** Deferred. Wizards currently use `DemoLocationPicker` (`DEMO MAP` + 24 searchable Indian cities, no fake live GPS or traffic) so client testing is never blocked.
- **Real Traveller KYC Provider:** Clients remain unverified until server-side KYC approval exists. Test OTP never grants KYC approval.
- **Real Payment Gateway (Razorpay):** Deferred to the final milestone.
- **Google Sign-In Secret Rotation:** Rotate the previously pasted Web Client Secret and store it **only** inside Supabase Dashboard → Authentication → Providers → Google. Verify `parcelkaro://auth/callback` is listed in Supabase Redirect URLs.

---

## 6. Two-Account Verification Checklist (After Migrations Approved)

Once `0003` and `0004` are approved/applied and CRUD is wired:
1. Sign up **Account A** (Sender) and **Account B** (Traveller) on two devices (or sign out/in).
2. Account A creates a saved address, profile photo, and parcel booking → force-close app → reopen → confirm data reloads from Supabase.
3. Log out and sign back in on a second phone → confirm Account A's data persists across devices.
4. Confirm Account B **cannot** read or modify Account A's private profile, addresses, or cancel Account A's parcel.
5. Confirm Account B cannot self-approve `traveller_approval_status` or `kyc_status` and cannot accept a parcel until server-approved.
