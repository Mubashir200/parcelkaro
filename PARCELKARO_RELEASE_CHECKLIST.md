# PARCELKARO — Release Checklist (Pre–Play Store)

Use this checklist before generating a signed production **Android App Bundle (`.aab`)** and submitting **Parcelkaro** (`com.parcelkaro.app`) to Google Play.

> **Current state (v18):** Do **not** submit to Google Play until every `[ ]` item below is verified and completed.

---

## 1. Security & Secrets
- [ ] Rotate the Google Web OAuth Client Secret in Google Cloud Console and store it **only** inside **Supabase Dashboard → Authentication → Providers → Google**.
- [ ] Confirm `.env`, `local.properties`, keystores (`*.jks`, `*.keystore`), and `google-services.json` are gitignored and absent from Git history / archives.
- [ ] Confirm no `service_role` keys, OAuth secrets, Razorpay live secrets, or signing passwords exist anywhere inside `src/`, `app.config.ts`, `eas.json`, or bundle outputs.
- [ ] Confirm `EXPO_PUBLIC_ENABLE_DEMO_MODE=false` in production build profile (`eas.json`).

## 2. Authentication & Deep Links
- [x] Supabase client configured with `flowType: 'pkce'` and `AsyncStorage` session persistence.
- [x] User-facing Demo Mode login removed (`v18`).
- [x] Google Sign-In button uses accurate 4-color `google-g-logo.png`.
- [ ] Confirm `parcelkaro://auth/callback` is listed under **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**.
- [ ] Manually test Email Sign Up (with email confirmation), Email Sign In, Forgot Password recovery link, Google Sign-In, app restart persistence, and explicit Sign Out on a real Android device.

## 3. Supabase Database & Storage (Inspect Existing Tables First!)
> **Inspected live state (2026-12-26, read-only):**
> - **Already exist (HTTP 401 RLS-protected):** `public.profiles`, `public.trips`, `public.payments`
> - **Missing (HTTP 404 PGRST205):** `public.sender_profiles`, `public.traveller_profiles`, `public.parcels`, `public.deliveries`, `public.tracking_events`, `public.notifications`, `public.saved_addresses`
> - **Storage buckets (anon check):** `[]`

- [ ] Inspect existing columns and RLS policies on `public.profiles`, `public.trips`, and `public.payments` in Supabase SQL Editor.
- [ ] Review and approve additive migrations: `0003_avatars_and_rpc_proposal.sql` (private `avatars` bucket + `avatar_path` + atomic `accept_parcel` RPC) and `0004_v18_live_schema_proposal.sql`.
- [ ] Execute approved migrations carefully (zero `DROP` / `TRUNCATE`).
- [ ] Verify RLS prevents: reading other users' private profiles/parcels/addresses, self-approving `traveller_approval_status` / `kyc_status`, and accepting your own parcel.
- [ ] Replace remaining local wizard/profile persistence with full Supabase CRUD & Realtime subscriptions and verify end-to-end with two real test accounts.

## 4. OTP, Maps, KYC & Payments (Intentionally Pending)
- [x] Shared test OTP service (`src/services/otpService.ts`) verified for both Sender & Traveller (`123456` in dev/preview only; **disabled in production**, fail-closed via `extra.appEnv`).
- [ ] **Live SMS OTP Provider:** Connect **MSG91** or **official WhatsApp Business Cloud API** (do **not** use OpenWA). Never ship a fixed OTP bypass in production!
- [ ] **Google Maps Integration:** Replace `DemoLocationPicker` (`DEMO MAP`) with Google Places Autocomplete & Maps SDK when API keys/billing are ready.
- [ ] **Real Traveller KYC Provider:** Connect compliant server-side identity verification; never let client state or test OTP set `approved`.
- [ ] **Real Payment Gateway (Razorpay — Final Milestone):** Implement server-side order creation (Supabase Edge Function), signature verification, webhook reconciliation, escrow/payout ledger, and real receipts.

## 5. Startup, UI & Performance
- [x] Native splash (`#F7F6FC` + `parcelkaro-logo.png`) stays visible until first branded JS layout paints (`src/app/_layout.tsx` `onLayout`, `v18`).
- [x] Duplicate splash overlay removed from `src/app/index.tsx` (`v18`).
- [x] Initialization errors show recovery UI with **Retry** and **Continue to Sign In** (`v18`).
- [x] Automatic fictional seeded data removed from `src/services/demoStore.ts` (`v18`).
- [x] `ParcelCard`, `TripCard`, `DeliveryCard` memoized; `ResponsiveContainer` active for tablets.
- [ ] Optional: compress `assets/images/onboarding/*.png` & `parcelkaro-app-icon.png` (or convert suitable illustrations to WebP) to trim ~1–2 MB further.
- [ ] Verify camera, gallery, location permissions, notifications, Intro Wizard, `DateOfBirthPicker`, `OtpVerifiedCard`, and tablet layout on physical devices.

## 6. Android Release Build & Signing
- [x] R8/ProGuard minification enabled (`android.enableMinifyInReleaseBuilds=true`).
- [x] Release resource shrinking enabled (`android.enableShrinkResourcesInReleaseBuilds=true`, `v18`).
- [x] Unused Fresco GIF native library disabled (`expo.gif.enabled=false`, `v18`).
- [x] Windows MAX_PATH fixes preserved (`C:/pkcxx/...` + Ninja `1.13.2` in `android/build.gradle` & `android/app/build.gradle`).
- [ ] Link existing EAS project ID (`EXPO_PUBLIC_EAS_PROJECT_ID`) or configure a secure production upload keystore (never commit keystore or passwords!).
- [ ] Build signed production `.aab` (`eas build --profile production --platform android`).
- [ ] Test release `.aab` via Google Play **Internal Testing** track (verify R8 didn't strip Reanimated, Worklets, Camera, Supabase, or Navigation classes).
- [ ] Record actual release APK/AAB size and Play Console per-device download size estimate.

## 7. Google Play Compliance & Store Listing
- [ ] Publish live **Privacy Policy** URL and in-app **Account & Data Deletion** flow.
- [ ] Complete Play Console **Data Safety** form (email, name, phone, photos, approximate/precise location).
- [ ] Confirm Android permissions match used features only (`INTERNET`, `CAMERA`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`).
- [ ] Prepare Play Store graphics, screenshots (phone & tablet if enabled), short/full descriptions, and content rating.
- [ ] Bump `version` / `versionCode` in `app.config.ts` and `android/app/build.gradle`.
