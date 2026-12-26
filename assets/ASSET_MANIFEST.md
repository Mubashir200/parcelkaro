# Parcelkaro Asset Manifest

All visual assets are stored locally inside `assets/images/` and loaded via static `require()` imports in `src/constants/assets.ts`. No remote image URLs are used.

Source originals provided by the owner are preserved untouched inside `images/`.

## Brand Assets

| File | Dimensions | Source | Usage |
| --- | --- | --- | --- |
| `assets/images/brand/parcelkaro-logo.png` | 512x512 (transparent) | `images/Stylised Purple Courier Delivery Icon-Photoroom.png` | In-app headers, Sign In / Sign Up logo, splash screen |
| `assets/images/brand/parcelkaro-app-icon.png` | 1024x1024 (white bg) | `images/Stylised Purple Courier Delivery Icon-Photoroom.png` | Launcher app icon (`app.config.ts`) |
| `assets/images/brand/parcelkaro-adaptive-icon.png` | 1024x1024 (transparent, 68% safe zone) | `images/Stylised Purple Courier Delivery Icon-Photoroom.png` | Android adaptive icon foreground |

## Onboarding Illustrations (9 Screens)

| # | File | Dimensions | Source | Screen / Usage |
| --- | --- | --- | --- | --- |
| 1 | `assets/images/onboarding/01-welcome-parcel.png` | 960x640 (transparent) | `images/Purple-Taped Package in Flight.png` | Onboarding 1 — Welcome to Parcelkaro |
| 2 | `assets/images/onboarding/02-how-it-works.png` | 960x640 (transparent) | `images/Purple Route Map with Delivery Box-Photoroom.png` | Onboarding 2 — How it Works |
| 3 | `assets/images/onboarding/03-send-parcel.png` | 960x640 (transparent) | `images/Parcel Tracking Checklist Glow-Photoroom.png` | Onboarding 3 — Send a Parcel & Sender Role Card |
| 4 | `assets/images/onboarding/04-traveller.png` | 960x640 (transparent) | `images/Bearded Traveler Watching Airplane-2.png` | Onboarding 4 — Travel & Earn & Traveller Role Card |
| 5 | `assets/images/onboarding/05-verified-shield.png` | 960x640 (transparent) | `images/Purple Shield Identity Verification-Photoroom.png` | Onboarding 5 — Safe & Verified |
| 6 | `assets/images/onboarding/06-live-tracking.png` | 960x640 (transparent) | `images/In Transit Delivery Map-Photoroom.png` | Onboarding 6 — Real-Time Tracking |
| 7 | `assets/images/onboarding/07-secure-payments.png` | 960x640 (transparent) | `images/Secure Purple Wallet Badge-Photoroom.png` | Onboarding 7 — Secure Payments |
| 8 | `assets/images/onboarding/08-eco-delivery.png` | 960x640 (transparent) | `images/Glowing Earth with Sprouting Leaves-Photoroom.png` | Onboarding 8 — A Greener Choice |
| 9 | `assets/images/onboarding/09-success-badge.png` | 960x640 (transparent) | `images/Glowing Green Checkmark Badge-Photoroom.png` | Onboarding 9 — You're All Set! |

## Feature / Verification Assets

| File | Dimensions | Source | Usage |
| --- | --- | --- | --- |
| `assets/images/otp/otp-phone-lock.png` | 960x640 (transparent) | `images/Purple Smartphone with OTP Lock.png` | Phase 6 Traveller Phone OTP Verification |

## Planned Future Assets (Stages 3–6)

- `assets/images/states/empty-bookings.png` — Empty parcel bookings list
- `assets/images/states/empty-trips.png` — Empty traveller trips list
- `assets/images/kyc/document-verification.png` — Document / selfie KYC prompt
- `assets/images/delivery/delivery-complete.png` — Completed delivery confirmation
