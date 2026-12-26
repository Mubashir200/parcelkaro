import type { Href } from 'expo-router';

/**
 * Canonical Expo Router runtime paths.
 *
 * IMPORTANT: Directory index routes (`src/app/sender/index.tsx` and
 * `src/app/traveller/index.tsx`) resolve at runtime to `/sender` and
 * `/traveller` (Expo Router strips `index` in `getReactNavigationConfig`).
 * Always import dashboard routes from here instead of hardcoding `/index`.
 */
export const ROUTES = {
  root: '/' as Href,
  onboarding: '/onboarding' as Href,
  auth: '/auth' as Href,
  signup: '/auth/signup' as Href,
  authCallback: '/auth/callback' as Href,
  resetPassword: '/auth/reset-password' as Href,
  roleSelection: '/role-selection' as Href,
  stageStatus: '/stage-status' as Href,
  senderSetup: '/sender-setup' as Href,
  senderHome: '/sender' as Href,
  senderBook: '/sender/book' as Href,
  senderParcels: '/sender/parcels' as Href,
  senderTrack: '/sender/track' as Href,
  senderProfile: '/sender/profile' as Href,
  travellerSetup: '/traveller-setup' as Href,
  travellerKyc: '/traveller-kyc' as Href,
  travellerHome: '/traveller' as Href,
  travellerTrips: '/traveller/trips' as Href,
  travellerAddTrip: '/traveller/add-trip' as Href,
  travellerFindParcels: '/traveller/find-parcels' as Href,
  travellerParcelDetails: '/traveller/parcel-details' as Href,
  travellerDeliveries: '/traveller/deliveries' as Href,
  travellerDeliveryFlow: '/traveller/delivery-flow' as Href,
  travellerEarnings: '/traveller/earnings' as Href,
  travellerProfile: '/traveller/profile' as Href,
  notifications: '/notifications' as Href,
  payments: '/payments' as Href,
  savedAddresses: '/saved-addresses' as Href,
  support: '/support' as Href,
  admin: '/admin' as Href,
} as const;
